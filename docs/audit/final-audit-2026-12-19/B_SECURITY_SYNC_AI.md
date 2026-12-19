# CloudOpsDesk admin: final audit, part B (security, sync and data lifecycle, AI gateway)

Date: 2026-12-19. Code: `admin/` on branch `SEO_Updations` (HEAD f1e1fc4). Read only: no repo file was changed.
Method: code reading plus scratch scripts run in-process against my own Postgres 16 (`cod-audit-b`, port 55433, removed at the end). Google, Bing, dev.to and AI providers were mocked with `tests/mocks.mjs` plus an override layer (`common.mjs`). Production was not contacted, and no `.env` file was read.
All scripts are in `/private/tmp/claude-502/s/186905133150/scratchpad/final/b/`. Run them from `admin/` with `node <script>`. Each prints `HOLDS` or `BROKEN` per check.
The repo suite (`tests/*.test.mjs`) was also run on the same database: **69/69 pass**.

## Findings

### SYNC-01: An empty "200 OK" from Google or Bing deletes stored history, a little more on every run, and the run is reported "ok"
- **Module:** Sync (`lib/sources/gsc.js`, `lib/sources/ga.js`, `lib/sources/bing.js`)
- **Severity:** P2
- **Type:** Confirmed bug (data loss)
- **Confidence:** High
- **Where:**
  - `gsc.js:40-49`: fetch, then `DELETE … BETWEEN start AND end`, then insert whatever came back. There is no check that anything came back.
  - `gsc.js:63`: the next run starts at `max(date) - 4`.
  - `ga.js:39,76`: same pattern, with `DELETE … date >= max - 3`.
  - `bing.js:74-80`: `total = j?.TotalPages ?? 0` makes a malformed answer count as a "complete read", then `DELETE FROM bing_links`.
- **Repro:** `s1-sync.mjs` checks 3, 5 and 6. `s11-erosion.mjs` shows the erosion.
- **Expected:** A response with no rows for a range that has data is treated as suspicious. Data is kept and the run is flagged.
- **Actual:**
  - After one empty answer:
    - GSC site rows in the last 10 days: 8 → 3.
    - GSC page rows: 16 → 6.
    - `ga_daily`: 10 → 6.
    - `bing_links`: 3 → 0.
  - Every run reports `status=ok`.
  - Repeated empty answers keep eating history, because each wipe moves `max(date)` back and the next run deletes from there. GSC lost 60 → 55 → 50 → 45 → 40 rows and GA lost 29 → 25 → 21 → 17 → 13 over four runs. All eight runs were "ok".
- **Root cause:** Replace-range syncs trust the upstream answer as complete. Bing uses `?? 0` as its completeness signal.
- **Impact:**
  - Triggers include:
    - a property or ID misconfiguration (for example `GSC_SITE_URL` or `GA4_PROPERTY_ID` pointing at an empty property),
    - an upstream incident,
    - an account that lost data access but still gets 200.
  - Any of these silently erodes 4–5 days of history per daily run (and per "Sync now").
  - Integrations shows a fresh "last successful sync" the whole time.
  - The data comes back only after upstream recovers.
- **Fix:**
  - If the new result has 0 rows (or far fewer, say under 50%) for a range that has stored rows, keep the old rows and mark the run `error` or `warning`.
  - In Bing, require `TotalPages` to be a number and `Links` an array before replacing the snapshot.
- **Regression test:** Seed data, mock `{}`, `{rows:[]}` and `{d:null}`, run the sync, and assert the row counts did not change and the run is not "ok".

### SYNC-03: The crawler treats an empty sitemap or an unreadable robots.txt as the truth, so it wipes pages and resolves issues
- **Module:** Technical audit (`lib/sources/crawl.js`)
- **Severity:** P2
- **Type:** Confirmed bug
- **Confidence:** High
- **Where:**
  - `crawl.js:176`: if robots.txt does not answer `r.ok`, it is treated as "no rules".
  - `crawl.js:308`: site rules count as evaluated whenever `complete` is true.
  - An empty `sitemapUrls()` result gives `targets = []`, so `complete = true`. The run then does `DELETE FROM crawl_pages WHERE run_id <> runId` and resolves every site rule.
- **Repro:**
  - `s1-sync.mjs` check 8: robots.txt answers 503, and the `robots_blocked` issue goes from open to **resolved**.
  - `s13-emptysitemap.mjs`: sitemap answers 200 with an empty `<urlset>`. `crawl_pages` goes 3 → 0, open issues go 21 → 14, and these rules are marked resolved: `desc_duplicate`, `not_in_sitemap`, `orphan`, `robots_blocked`, `title_duplicate`. The run is "ok".
- **Expected:**
  - A failed robots.txt fetch leaves `robots_blocked` unevaluated. RFC 9309 says a 5xx should even be treated as "disallow all".
  - An empty sitemap aborts the crawl.
- **Impact:**
  - One bad deploy (an empty sitemap) or a robots.txt outage wipes the content inventory and resolves issues.
  - `syncTasks` runs next in `GROUPS.audit`, so it auto-closes the matching tasks.
  - Issue history flaps. This is a COD-015-class gap that the COD-015 fix did not cover.
- **Fix:**
  - Track whether robots.txt was read, and only evaluate `robots_blocked` when it was. Treat a 5xx as "disallow all" or skip.
  - Throw when the sitemap yields 0 URLs, or far fewer than the last run.
- **Regression test:** The two scenarios above.

### SYNC-02: The "already running" lock has a race (COD-008 not fixed), and manual re-checks skip the lock
- **Module:** Sync
- **Severity:** P3
- **Type:** Confirmed bug
- **Confidence:** High
- **Where:**
  - `lib/sync.js:43-45` does a `SELECT … status='running'`, then a separate `INSERT`. There is no advisory lock and no partial unique index.
  - `routes/data/audit.js:33` (`syncCrawl` re-check) and `routes/data/indexing.js:20` (re-inspect) call sources directly, so they bypass even this check.
- **Repro:** `s2-race.mjs`. Eight concurrent `runSource('devto')` calls started it **8, 5 and 7 times** in three runs (expected 1).
- **Impact:**
  - Cron and "Sync now" (or two tabs) can run the same source together. That spends URL Inspection quota (2,000/day) and PageSpeed quota twice and duplicates `sync_runs` rows.
  - Overlapping GSC syncs were checked and are harmless (`s3b-gscdup.mjs`: both complete).
- **Fix:** `pg_try_advisory_xact_lock(hashtext(source))` around check+insert, or `CREATE UNIQUE INDEX … ON sync_runs(source) WHERE status='running'` with `ON CONFLICT DO NOTHING`. Route the manual re-checks through the same lock.
- **Regression test:** `s2-race.mjs` asserts exactly 1 start.

### SYNC-04: The time budget is not enforced end to end (some outbound calls have no timeout; GA and AI runs ignore the deadline)
- **Module:** Sync, AI
- **Severity:** P3
- **Type:** Confirmed (code), impact suspected
- **Confidence:** Medium
- **Where:**
  - These `fetch` calls have no `AbortSignal`:
    - `lib/sources/devto.js:10`
    - `lib/google.js:31,43` (token endpoint)
    - `lib/googleOauth.js:57,80` (code exchange, revoke)
  - `syncGa()` (`ga.js:36`) takes no deadline. It runs 6 parallel reports plus 12 sequential breakdown reports. Each `googlePost` can take up to 30 s plus 3 retries.
  - `ai/tasks.js:122` (and the other runners) call `complete()` with its default `deadline = now + 50 s` measured from that moment, not from the start of the request. Before that, `content()` has already spent up to 20 × 15 s on `sitemapUrls()` plus 10 s on the page fetch.
  - The function limit is 60 s (`vercel.json`).
- **Impact:**
  - A slow dev.to or Google token call, or a slow first GA backfill, can hit the 60 s kill. The run stays "running" until it is reaped, and later sources in `GROUPS.data` (inspection) are skipped that day.
  - AI content analysis with two slow providers can exceed 60 s, so the browser gets a gateway error instead of the 503 attempt list.
- **Fix:** Pass one request-level deadline into every source and AI runner, and use `AbortSignal.timeout(min(x, deadline-now))` on every fetch.
- **Regression test:** Mock a dev.to and token endpoint that never answers. `runAll` must return within its budget with that source marked `error`.

### SYNC-05: robots.txt matcher gaps left after COD-019
- **Module:** Technical audit
- **Severity:** P4
- **Type:** Confirmed bug (latent)
- **Confidence:** High
- **Where:** `crawl.js:141` escapes neither a `$` in the middle of a path (it becomes a regex anchor, so the rule never matches) nor percent-encoding (`Disallow: /café` does not match `/caf%C3%A9`).
- **Repro:** `s6-robots.mjs`. 16 of 18 RFC 9309 cases pass. Wildcards, a trailing `$`, longest match, Allow winning a tie, group selection, merged groups, comments and the BOM are all correct.
- **Impact:** None with today's robots.txt.
- **Fix:** Escape `$` except at the end, and percent-normalise both sides.
- **Regression test:** Add both cases to the table.

### SYNC-06: GSC backfill progress is not saved for ranges with no data
- **Module:** Sync
- **Severity:** P4
- **Type:** Confirmed (behaviour)
- **Confidence:** High
- **Where:** `gsc.js:63` resumes from `max(date)`. The empty early chunks (the site is newer than 16 months) store nothing, so every run starts again at day −480.
- **Repro:** `s10-backfill.mjs`. Run 1 made 26 Google calls and stored nothing (`max` empty for all 6 tables). Run 2 restarted from 2025-08-26.
- **Impact:** Wasted calls. If a table's empty chunks plus its first data chunk ever exceed one run's budget, it never converges.
- **Fix:** Store a backfill cursor per table in `app_state`.

### SYNC-07: Competitor domains under IDN top-level domains are rejected
- **Module:** Competitors
- **Severity:** P4
- **Type:** Confirmed bug
- **Where:** `competitors.js:13`. The TLD pattern `[a-z]{2,63}` refuses `xn--p1ai`. Repro: `s5-ssrf.mjs` (cleanDomain output).
- **Fix:** Allow `xn--[a-z0-9-]+` TLDs.

### AI-01: The paid budget check is not atomic (COD-008 still open)
- **Module:** AI gateway
- **Severity:** P3
- **Type:** Confirmed bug
- **Confidence:** High
- **Where:** `gateway.js:122-123` reads `monthSpend()`, then calls the provider. Nothing is reserved.
- **Repro:** `s7-ai.mjs` check 4.
  - The budget is $0.006 and the real cost per call is about $0.0055.
  - Sequentially, 1 of 2 calls is allowed (correct).
  - With 6 in parallel, **2 calls ran and spent $0.0110**, which is 183% of the budget.
- **Impact:** Parallel tabs, or "Generate" pressed repeatedly, can overrun the monthly cap. It only matters once paid fallback is enabled.
- **Fix:**
  - Insert a `reserved` `ai_requests` row with the estimated cost inside `pg_advisory_xact_lock`.
  - Settle it to the real cost after the call.
  - Count reserved rows in `monthSpend`.

### AI-02: Paid calls with unknown or failed cost count as $0 against the budget
- **Module:** AI gateway
- **Severity:** P3
- **Type:** Confirmed bug
- **Confidence:** High
- **Where:**
  - `gateway.js:137-141`: the cost is `null` when the answer has no `usage` block, and always `null` when the call failed or timed out.
  - `monthSpend()` sums `cost_usd`, so these rows add nothing.
- **Repro:** `s7-ai.mjs` checks 2 and 3.
  - The budget is $0.01, the estimate is about $0.0045 per call, and the mocked OpenAI answer has no usage block. **6 of 6 paid calls ran**, the recorded spend is $0, and 6 paid `ok` rows have a NULL cost.
  - A paid call that failed with a 500 is stored as `{"status":"error","cost_usd":null,"paid":true}`.
- **Impact:** The spending guard can be bypassed without limit. Timed-out calls that the provider still bills are invisible on the usage page.
- **Fix:** When the real cost is unknown, record the pre-call estimate, flagged as an estimate. Record the estimate for paid timeouts too.
- **Regression test:** As above. `monthSpend` must be greater than 0 and the third call must be skipped.

### AI-03: The "unverified numbers" check misses common invented figures
- **Module:** AI recommendations
- **Severity:** P3
- **Type:** Confirmed bug
- **Confidence:** High
- **Where:**
  - `facts.js:112`: strips any token that contains `/`, and any quoted text.
  - `facts.js:116`: skips numbers under 10.
  - Any number that appears anywhere in any fact passes.
- **Repro:** `s7-ai.mjs` check 7. **Not flagged:**
  - `Expect "40%" more clicks`
  - `500/month extra visits`
  - `3x your traffic`
  - `5k impressions`
  - `forty percent`
  - `Get 28 more leads` (28 comes from "Last 28 days")
- **Flagged correctly:** `1,250`, `7.5%`, `₹50,000`.
- **Impact:** The UI promises that "numbers that appear in no stored figure are flagged" (`Assistant.jsx:92`). That is false assurance for predicted gains, which is exactly what the prompt forbids.
- **Fix:**
  - Tokenise numbers with their units (`x`, `k`, `%`, `/month`, currency).
  - Do not drop quoted text unless it matches a fact's query string.
  - Match a number together with its metric word, not as a bare value.
  - Flag spelled-out multipliers and percentages.
- **Regression test:** The probe table in `s7-ai.mjs`.

### AI-04: Malformed model JSON can crash the recommendations task with a 500
- **Module:** AI recommendations
- **Severity:** P4
- **Type:** Confirmed bug
- **Confidence:** High
- **Where:** `tasks.js:42`. `String(v)` throws on a model value like `{"toString":null}`.
- **Repro:** `s7-ai.mjs`. The check failed with "Cannot convert object to primitive value".
- **Fix:** Keep only `typeof v === 'string'` evidence IDs.

### AI-05: The AI cache ignores the route, provider and model
- **Module:** AI gateway
- **Severity:** P4
- **Type:** Confirmed (behaviour)
- **Where:** `gateway.js:96`. The cache hash is task plus messages only.
- **Repro:** `s7-ai.mjs` check 5. After the route was switched to OpenRouter, the answer was still `cached=true, provider=groq`, for up to 7 days unless "force".
- **Note:** Different tasks never share an entry (verified). The cache cannot outlive data changes, because the prompts embed the facts.
- **Fix:** Add a route fingerprint to the hash, or clear the cache when routes are saved.

### AI-06: A rate-limit cooldown blocks every model of a provider
- **Module:** AI gateway
- **Severity:** P4
- **Type:** Confirmed (behaviour)
- **Where:** `gateway.js:104,147`. The cooldown is stored per provider. Groq's limits are per model, according to the gateway's own note.
- **Repro:** `s7-ai.mjs` check 6. A 429 on `groq:model-a` makes the next step be `model-b: skipped (rate limited until …)`.
- **Fix:** Key the cooldown by provider and model.

### AI-07: Untrusted text enters prompts without data delimiters
- **Module:** AI prompts
- **Severity:** P4
- **Type:** Architectural risk
- **Confidence:** Medium
- **Where:**
  - Search queries typed by the public (`facts.js:32,85`; `tasks.js:76`) and page text (`tasks.js:124`) are pasted inline.
  - There is no "the following is data, not instructions" fence.
  - `Data unavailable: ${e.message}` (`facts.js:22`) sends internal error text to third-party providers.
- **Mitigation already in place (verified):**
  - Output is rendered as plain text (React escaping, no `dangerouslySetInnerHTML`, CSP `script-src 'self'`).
  - Recommendation evidence is replaced with the stored fact text.
  - Chat roles are filtered to user and assistant (`s8-chat.mjs`).
- **Impact:** Limited to misleading advice.
- **Fix:** Fence the data blocks, and send a generic note instead of the exception text.

### SEC-01: SSRF IP filter gaps (hardening)
- **Module:** Competitors
- **Severity:** P4
- **Type:** Security (hardening)
- **Confidence:** High for the classification, low for exploitability
- **Where:** `competitors.js:24-35`.
- **Repro:** `s5-ssrf.mjs`. These are classified as public:
  - `::127.0.0.1` (IPv4-compatible)
  - `2002:7f00:1::1` and `2002:a9fe:a9fe::1` (6to4)
  - `fec0::1` (site-local)
  - the uncompressed forms `0:0:0:0:0:0:0:1` and `0:0:0:0:0:ffff:7f00:1`
  - `192.88.99.1`
- **What held:**
  - Every redirect hop is re-checked.
  - `http:` and non-443 ports are refused.
  - Mixed public and private A records are refused.
  - The hex IPv4-mapped form fails closed.
  - Decimal or hex IP input is refused by `cleanDomain`.
  - A 50 MB gzip bomb is capped at 10 MB.
- **Residual risk:** DNS rebinding between the check and the fetch is a documented risk.
- **Fix:**
  - Parse with `net.BlockList`, or normalise via `new URL('http://['+ip+']').hostname`, and deny `::/96`, `2002::/16`, `fec0::/10` and `2001::/32`.
  - Pin the resolved IP for the request (an undici `connect` lookup).

### SEC-02: Login rate-limit bucket collapses IPv4-mapped IPv6 into one bucket
- **Module:** Auth
- **Severity:** P4
- **Type:** Suspected bug
- **Confidence:** Medium
- **Where:** `auth.js:27`. `ipBucket('::ffff:203.0.113.9')` and `ipBucket('::ffff:198.51.100.7')` both return `0:0:0:0::/64` (`s4-auth.mjs`). A missing `x-forwarded-for` also collapses to `unknown`.
- **Impact:** Only if the platform ever passes mapped addresses: then 5 failures would lock out every IPv4 client. Vercel currently sends plain IPv4.
- **Fix:** Unwrap `::ffff:a.b.c.d` to IPv4 before bucketing.

### SEC-03: Impossible calendar dates are accepted and silently shifted
- **Module:** Tasks, Content calendar
- **Severity:** P3
- **Type:** Confirmed bug
- **Confidence:** High
- **Where:** `routes/data/tasks.js:29` and `routes/data/content.js:29` rely on `Date.parse`, which accepts `2026-02-31`.
- **Repro:** `s12-date.mjs`. Creating a task with `due_date 2026-02-31` returns **200, stored as 2026-03-03**. Content `planned_date 2026-02-30` is stored as 2026-03-02 (`s4-auth.mjs`).
- **Fix:** Round-trip check: `new Date(s+'T00:00:00Z').toISOString().slice(0,10) === s`.

### SEC-04: Sign-out shows "signed out" even when the server did not end the session
- **Module:** Auth UI
- **Severity:** P4
- **Type:** Confirmed bug (by code inspection; not executed in a browser)
- **Confidence:** High
- **Where:** `src/App.jsx:144`. `try { await api(logout) } finally { setAuth(signedOut) }`.
- **Impact:** On a network or 5xx error the session stays valid (12 h), and a reload signs the user back in. This matters on a shared computer.
- **Fix:** Show an error, and only show the login form after a 200 response.

## Verified correct (with evidence)

**Auth** (`s4-auth.mjs`, all HOLD):
- The 6th failure from one IP returns 429.
- A parallel burst of 12 never reaches the compare.
- After more than 20 global failures, the owner from a clean IP logs in (COD-001).
- IPv6 is bucketed per /64.
- A malformed body returns 400 and is not counted (COD-003).
- Login without `Origin` returns 403.
- Only the SHA-256 of the session id is stored.
- Logout deletes the session server-side, and reusing the cookie returns 401.
- A password change ends sessions (COD-009).
- Expired sessions are refused.
- Cookie: `__Host-`, `HttpOnly`, `Secure`, `SameSite=Strict`, `Path=/`, no `Domain`.
- Timing-safe compares (SHA-256 plus `timingSafeEqual`) for the password, CSRF token and cron secret.

**CSRF:** All 28 routes × POST/PUT/PATCH/DELETE: every write handler refuses a missing token, a cross-site `Origin` and a missing `Origin`, and methods without a handler return 405.

**Cron:** No `CRON_SECRET`, `Bearer `, `Bearer undefined` and a wrong secret all return 401. POST returns 405.

**COD-005:** 12 prototype-name inputs across the router, sync, ai/run, ai/test, ai/settings and ai/keys return 400 or 404.

**COD-007:** A database error returns the generic 500 text.

**Secrets:**
- `ai/settings` returns only the last 4 characters of each key.
- The `dist` bundle has no key patterns and no source maps (`sourcemap:false`).
- There is no CORS and no `import.meta.env` use.
- AES-256-GCM uses a fresh 12-byte IV per seal and an AAD per purpose (`google_oauth` or the provider name).
- `AI_KEYS_SECRET` must be at least 32 characters. The key is derived as SHA-256 of the secret, with no salt, which is acceptable for a high-entropy secret.

**SQL injection:** Every query uses `postgres` tagged templates. `sql.unsafe` is used only for the static schema and for column lists that come from code constants (`ga.js:82`, `bing.js:44`).

**XSS:**
- No `dangerouslySetInnerHTML`.
- Data-driven `href`s are http(s)-filtered at ingest (competitors, tasks, content) or come from trusted APIs or the site's own pages.
- CSP `script-src 'self'` plus React 19 block `javascript:` URLs.
- AI output is shown as text.

**Headers:**
- `vercel.json`: CSP with `frame-ancestors 'none'`, HSTS for 2 years with `includeSubDomains`, `X-Frame-Options DENY`, `nosniff`, `Referrer-Policy no-referrer`, COOP `same-origin`, `Permissions-Policy`.
- API responses (`lib/http.js`): `no-store`, `noindex` and `nosniff`.

**Sync** (`s1-sync.mjs`):
- A stale `running` row is closed and the next run proceeds (COD-013).
- A GSC 500 in one table keeps that table's data (transaction).
- A GSC 403 is a `[permission]` error and keeps data.
- An inspection 429 stops the run without error rows (COD-012).
- Integrations keeps `last_ok` separate from the last attempt.
- The slow-API backfill stops at the deadline and the next run resumes (`s10-backfill.mjs`, COD-013).

**AI:**
- When a free provider fails, paid providers are skipped and never called while paid fallback is off. Attempts: `groq:error, openai:skipped, openrouter:skipped`.
- `ai/test` never chats with a paid model.
- The content task refuses non-sitemap URLs.
- The chatbot drops client `system` turns.
- `parseJson` returns null on prose-wrapped braces, and the raw answer is shown.

**OAuth (COD-004):** State plus PKCE plus a browser-binding cookie. The repo's `google-oauth.test.mjs` (6/6) covers the other-browser, reused and expired cases. The state is single use, and the token is stored encrypted and never returned.

## Re-verified fixes

| ID | Result | Evidence |
|---|---|---|
| COD-001 | PASS | `s4`: the owner logs in after 25 global failures, in 7 ms |
| COD-002 | PASS | `s4`: a 12-request parallel burst gets 0 compares (the attempt is recorded before counting) |
| COD-003 | PASS | `s4`: 400 response, attempts 31→31 |
| COD-004 | PASS | repo test, plus code at `googleOauth.js:52-53` |
| COD-005 | PASS | `s4`: 12 inputs |
| COD-006 | PASS | `s8`: non-sitemap URL refused; `redirect:'manual'`; sitemap fetch timeout of 15 s |
| COD-007 | PASS | `s4` |
| COD-008 | **FAIL** | SYNC-02 (lock race, 8 of 8 started) and AI-01 (budget overrun 183%) |
| COD-009 | PASS | `s4` |
| COD-012 | PASS | `s9`: the PASS verdict and score of 93 kept beside later errors; `s1`: 429 stops the run |
| COD-013 | PARTIAL | Reaper and GSC chunking PASS (`s1`, `s10`). GA still ignores the deadline, see SYNC-04 |
| COD-015 | PARTIAL | A page fetch failure keeps its page issues open (`s9`). robots.txt failure and an empty sitemap still resolve issues, see SYNC-03 |
| COD-019 | PARTIAL | 16 of 18 RFC cases, see SYNC-05 |
| COD-020 | PASS | Sitemap index, CDATA and `&amp;` handled (`s9`). The trailing-slash key split remains latent: the current sitemap has none |
| COD-021 | PASS | `s9`: `canonical_other` raised |
| COD-025 | PASS / limited | `ALTER … IF NOT EXISTS` migrations; `url_inspections`, `psi_results` and `devto` pruned at 400 days. `ga_*`, `bing_*`, `ai_requests`, `competitor_pages` and resolved `audit_issues` are still never pruned (small volumes) |
| COD-030, COD-031, COD-032, COD-033, COD-034 | BLOCKED | No DOM test harness. Code is present: `PageBoundary` keyed by route (`App.jsx:23,178`); `useData` sequence counter and keep-on-error (`useData.js`) |
| COD-039 | PASS | `s14-csrf-client.mjs`: a 403 CSRF answer leads to `/me`, then one retry with the new token, with no loop |
| COD-042 | BLOCKED (live) | Config is correct: `/assets/(.*)` is set to `max-age=31536000, immutable`. Production was not contacted |

## Counts

- **Scripted checks:** 61 (46 hold, 15 broken), plus the repo suite (69/69 pass).
- **Edge cases exercised:** about 230:
  - 18 robots.txt cases;
  - 24 IP classifications, 8 domain inputs, 7 redirect and size cases;
  - 9 number probes;
  - 12 prototype inputs;
  - a 112 route × method CSRF matrix, with 3 negative variants each;
  - login: a burst of 12, failures from 25 IPs, a malformed body, a missing Origin;
  - about 30 sync and AI failure-mode scenarios.
- **Findings:** 19.
  - By type: 14 confirmed bugs, 2 confirmed-behaviour design issues, 1 suspected bug, 1 security hardening, 1 architectural risk.
  - By severity: P0: 0. P1: 0. P2: 2 (SYNC-01, SYNC-03). P3: 6 (SYNC-02, SYNC-04, AI-01, AI-02, AI-03, SEC-03). P4: 11.
- **Re-verified fixes:** 13 PASS, 3 PARTIAL, 1 FAIL (COD-008), 2 rows BLOCKED (6 IDs).
- **Regressions introduced by fixes:** 0. COD-015 and COD-013 have gaps the fixes did not cover.

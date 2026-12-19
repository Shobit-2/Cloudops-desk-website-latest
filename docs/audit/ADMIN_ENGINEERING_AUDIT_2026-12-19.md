# CloudOpsDesk SEO Command Center: Engineering Audit

**Date:** 19 Dec 2026.
**Target:** https://admin.cloudopsdesk.in. https://cloudopsdesk.in/admin answers with a 308 redirect to it.
**Code:** `admin/` at commit `cb33475` on `SEO_Updations`.
**Mode:** audit only. No code, configuration, environment or database record was changed by this audit.

## How this audit was done

| Method | What it covered | Evidence |
|---|---|---|
| **Live black-box (API)** | unauthenticated sweep of all 18 routes × GET/POST; router path tricks; exposed files; CORS; security headers; cron auth; login validation; cookie flags; CSRF; SSRF guards; input validation; logout replay; session fixation; secret markers in responses and in the JS bundle; source maps; latency of every endpoint | `scratchpad/sec.mjs`, `sec2.mjs`, `perf.mjs` output, summarised below |
| **Live UI (Chrome, logged in)** | all 11 pages at 1440, 768 and 390 px: load time, API calls, overflow, NaN/undefined text, error states; sorting; rapid period switching; refresh; Back; mobile menu; keyboard Tab order; behaviour after logout | screenshots in `scratchpad/audit/*.png` |
| **Data cross-checks (live)** | GSC daily totals against Google's own export (`Performance-on-Search-2026-12-13.xlsx`); totals against device, country and date breakdowns; GA totals against source and page breakdowns; 24 h views | summarised in section 6 |
| **Code review** | three independent read-only reviews (security, data correctness, frontend), each finding re-checked against the code before inclusion | file:line references below |

**Deliberately not done:**
- brute-force or lockout testing, because it would lock out the owner;
- clicking Sync, Re-check, Ignore, Connect/Disconnect, Test connection or AI actions on production, because they write data or spend quota;
- denial of service;
- any test that needs Vercel or Neon console access.

**Side effects of the audit itself:**
- The test logins created and deleted their own sessions.
- Three login attempts with malformed or wrong input were recorded as failed attempts (see COD-003). They expire after 15 minutes.

---

## 1. Executive summary

The admin app is in good shape for a single-owner internal tool.

**Security**
- No Critical or High security issue was found.
- Every data and write route requires a session.
- CSRF protection is correct.
- Secrets never reach the browser.
- SQL is fully parameterised.
- Headers are strict.

**Performance**
- Since the region fix, every endpoint answers in 0.12–0.7 s (Traffic up to 1.6 s, because it calls Google live).

**Data**
- Search Console data is genuine: it matches Google's export exactly, day by day, and every breakdown sums to the site total.

**The real problems are data-presentation correctness and resilience, not security:**
1. **Comparisons are biased.**
   - The current period ends on a partial day, so every "vs previous" figure is too low (COD-010).
   - The previous period is often only partly covered, so deltas are inflated or show "new" (COD-011, COD-037).
2. **Failed checks hide good data.** A failed URL Inspection or PageSpeed call replaces the last good result, and Google's quota limit (429) does not stop the inspection worker (COD-012).
3. **Some failures are invisible.**
   - Overview says "Nothing flagged" when its data failed to load (COD-030).
   - A sync killed by the time limit stays "running" forever (COD-013).
   - Several stale-state UI bugs exist (COD-028, 029, 032, 033).
4. **One availability risk:** anyone can lock the owner out of login with 20 bad attempts per 15 minutes (COD-001).

**Totals**

| Critical | High | Medium | Low | Informational | Total |
|---|---|---|---|---|---|
| 0 | 6 | 18 | 18 | 7 | 49 |

---

## 2. Functionality inventory

| Area | Feature | Status | Notes |
|---|---|---|---|
| Auth | Login, logout, 12 h session, CSRF, rate limit | Works (tested live) | See COD-001/002/003/009 |
| Overview | KPIs, attention list, top pages, charts | Works | COD-030, COD-026 |
| Search performance | 24 h / 7 d–12 mo, KPIs, chart, pages/searches tables, country/device/page/search filters, CSV | Works | Live totals verified against Google's export. COD-010/011/016/018/037 |
| Opportunities | 7 finders, thresholds shown | Works | 17/1/0 live results. COD-017, COD-028 |
| Indexing | URL Inspection status, crawler status, re-check, GSC links | Works | 67 of 95 inspected so far. COD-012 |
| Technical audit | Own crawler (31 rules), PageSpeed, ignore/reopen, re-check | Works | 95 pages, 0 issues, PSI 100. COD-015/019 |
| Traffic & leads | GA KPIs, realtime, platforms, pages, 24 h | Works | COD-010/016/022 |
| dev.to | Article snapshot | Works | 1 article, matches the public API. COD-027 |
| AI assistant / usage / providers | Chat, keyword groups, content analysis, usage, routes, keys | Loads | Not exercised (no AI calls, per brief). COD-035/036 |
| Integrations | Google account (OAuth), sources, sync buttons | Works | COD-013 |
| **Not implemented** | GA country/device breakdown, landing pages (uses page path), channel-grouping by GA's default channel group, UTM reporting | n/a | Feature gaps, not bugs. Listed for completeness |

---

## 3. Confirmed bug register

Each entry gives:
- **Sev:** severity.
- **Conf:** confidence. **C-live** = observed on production; **C-code** = guaranteed by the code path; **S** = strongly suspected; **V** = needs verification.
- **P:** priority.

### High

**COD-010: The current period ends on a partial day, so every comparison is biased downward**
- **Module:** Search, Traffic, Overview, Opportunities.
- **Sev / Conf / P:** High / C-live (GA), C-code (GSC) / P1.
- **Environment:** `GET /api/data/traffic?days=7`.
- **Steps:** at 14:00 IST, open Traffic → 7 d.
- **Actual:**
  - The window is 13–19 Dec, and 19 Dec holds about 14 hours of data. The current 7 days are compared with 7 full days, which shows roughly a 10% drop when nothing changed.
  - GSC syncs with `dataState: 'all'`, which includes fresh partial data for the latest Pacific day.
- **Expected:** windows end on the last complete day.
- **Root cause:** `lib/sources/ga.js:40` (`endDate: 'today'`); `lib/sources/gsc.js:15` (`dataState:'all'` up to today); `lib/queries.js` `window()` ends at `max(date)` with no completeness check. The comment at `queries.js:2` says the opposite of what the code does.
- **Impact:** the owner sees false drops in sessions, leads and clicks every day.
- **Fix:**
  - Windowed views end at the last complete day: yesterday in the property time zone for GA, and for GSC the day before `metadata.first_incomplete_date`.
  - Keep fresh data only for the 24 h view.
- **Regression test:** seed a partial last day and assert the window end is the day before.

**COD-011: The previous period is only partly covered, but the delta is still shown**
- **Module:** Search, Traffic, Opportunities.
- **Sev / Conf / P:** High / C-code (C-live for the "no previous" case) / P1.
- **Steps:** Search → 12 mo; or any period whose previous window predates the data.
- **Actual:**
  - GSC keeps about 480 days, so 12 mo compares 365 days with about 120 days and shows large positive deltas.
  - `hasPrev` (`queries.js:126`) only checks that some data exists before `prevStart`.
  - The UI warns only when the previous period has zero days.
- **Expected:** suppress or flag the delta when `previous.days < days`.
- **Fix:** return coverage for both periods, show "partial comparison" or hide the delta, and disable 12-month comparison for GSC.
- **Regression test:** seed 400 days, request `days=365`, and assert the delta is null or flagged.

**COD-012: A failed URL Inspection or PageSpeed check hides the last good result; the quota limit (429) does not stop the worker**
- **Module:** Indexing, Technical audit.
- **Sev / Conf / P:** High / C-code / P1.
- **Root cause:**
  - `lib/sources/inspection.js:41-44` inserts an error row for every failure, and only `permission` stops the worker.
  - The read model (`queries.js` `DISTINCT ON (url) … ORDER BY checked_at DESC`) then treats that error row as the current status.
  - The same applies to PageSpeed (`pagespeed.js:52`).
- **Scenario:** the daily quota of 2,000 is reached (429). Each queued URL burns about 7 s of retries and writes an error row. Pages that were "Indexed" now show "Check failed", and because their `checked_at` is fresh they are not retried soon.
- **Fix:**
  - Stop on `rate_limit`.
  - Read the latest *successful* row and show the latest error separately.
  - Order the queue by last success.
- **Regression test:** URL B is OK, then returns 429; assert B still shows its earlier verdict.

**COD-028: Opportunities tabs share one table, so sort, search and page carry over**
- **Module:** Opportunities.
- **Sev / Conf / P:** High / C-code / P2.
- **Root cause:** `src/pages/Opportunities.jsx:57,58,61`: the Close to page 1, Low click rate and Competing pages tables render in the same slot with no `key`, so React reuses one Table and its state.
- **Actual:**
  - "Low click rate" keeps the previous tab's sort instead of "missed clicks".
  - A search term or page number carries over and can show "No rows" while the tab says (N).
- **Fix:** `key={tab}` on every Table.
- **Regression test:** a component test that switches tabs and asserts the initial sort.

**COD-029: Table page number is not reset when rows change**
- **Module:** every table.
- **Sev / Conf / P:** High / C-code / P2.
- **Root cause:** `src/components/ui.jsx:86,100-101`.
- **Steps:** Search → Pages → page 5 → switch to 7 d or apply a filter.
- **Actual:** "No rows." next to "N rows", or "Page 5 of 2".
- **Fix:** reset or clamp the page when `rows` or the search text change.

**COD-030: Overview says "Nothing flagged" when its data failed to load**
- **Module:** Overview.
- **Sev / Conf / P:** High / C-code / P1.
- **Root cause:** `src/pages/Overview.jsx:53,71-72`. `attention()` skips sources that are null, so errors look like "all good". The traffic and audit loading states are not part of the gate.
- **Impact:** an outage reads as a healthy site.
- **Fix:** when any source has an error, show "Could not check X"; wait for every source before concluding.

### Medium

| ID | Title | Module | Conf | P | Root cause / evidence | Fix |
|---|---|---|---|---|---|---|
| COD-001 | Anyone can lock the owner out of login | Auth | C-code | P1 | `lib/auth.js:14,43-48`: 20 failures in 15 min block **all** logins, checked before the password. About 4 IPs can keep the owner out indefinitely. `confirmPassword` (AI keys) is blocked too | Check the password first; never block a correct password. Use growing delays instead of a hard global block. Bucket IPv6 by /64 |
| COD-013 | A sync killed by the time limit stays "running" forever; GSC/GA ignore the deadline | Sync | C-code | P1 | `lib/sync.js:22-55`: no reaper for `sync_runs`. `gsc.js`/`ga.js` never read `deadline`; a first GSC backfill (480 days × 5 tables) can exceed 60 s and be killed. GSC returns date-grouped rows in date order, so resuming from `max(date)-4` makes holes unlikely (rated Low) | Mark `running` rows older than 2 min as timed out. Backfill in 30-day chunks with deadline checks |
| COD-014 | GSC re-sync never removes rows Google stopped returning | Search data | C-code | P2 | `gsc.js` upserts only (GA correctly deletes then inserts). Provisional page/query rows that disappear later stay forever and inflate tables | In one transaction per table, delete the re-synced date range after the full fetch, then insert |
| COD-015 | Crawler resolves issues it did not re-check | Technical audit | C-code | P2 | `crawl.js:177,210-225,277-279`: a page fetch timeout, or link targets skipped by the 400-link cap or the deadline, mark that page's open issues "resolved". They reopen the next day, so history flaps and "Fixed in 30 days" is wrong | Resolve only rules actually evaluated this run (successful 200 fetch; link targets actually checked) |
| COD-016 | Users summed across days and hours in breakdowns | Traffic | C-code | P2 | `queries.js:191-201`, `live24.js:130-135`: `sum(users)` per source/page/hour. One visitor on 5 days counts as 5 | Query GA without the date dimension for breakdown users, or drop the users column |
| COD-017 | `LIMIT 2000` sorted by current impressions drops "lost" rows | Search, Opportunities | C-code (latent) | P3 | `queries.js:96-97`. Rows that exist only in the previous period sort last. Matters once a period has more than 2,000 queries | Order by `greatest(cur, prev)`, or query lost rows separately |
| COD-018 | Page-only filter understates totals | Search | C-code | P2 | `queries.js:42-44` uses page × query rows, which exclude anonymised searches (most clicks on this site: 16 of 85 attributed). KPIs disagree with the Pages tab | With only a page filter, use `gsc_page_daily` |
| COD-019 | robots.txt matcher ignores wildcards, `$`, Allow precedence and group selection | Technical audit | C-code (latent) | P3 | `crawl.js:117-129`. `Disallow: /*?` would flag every page as blocked (error); `Allow` under `Disallow: /` is ignored. Not triggered by today's robots.txt | Implement RFC 9309 matching, with table-driven tests |
| COD-023 | Missing days are not filled; charts space points by index | Charts | C-code | P2 | `queries.js` series without `generate_series`; `ui.jsx:144`. GSC data starts 6 Dec, yet "28 d" draws 13 points across the full width. No y-axis; series use separate scales | Fill dates server-side (null for unknown, 0 for known-empty). Add y ticks |
| COD-031 | No error boundary | App | C-code (trigger S) | P2 | Nothing catches render errors. AI JSON fields rendered unchecked (`Assistant.jsx:57-59,80-84,112-121`) can throw "Objects are not valid as a React child" and blank the app | Error boundary around `<Page>`. Coerce AI fields to strings server-side |
| COD-032 | `useData` race on reload | All pages | C-code | P2 | `useData.js:8-19`: responses from `reload()` are never cancelled, so a slow older response can overwrite a newer one | Request counter or `AbortController` |
| COD-033 | A failed refresh wipes good data, and in Search also the filters | All pages | C-code | P2 | `useData.js:14` sets `data:null`. A filtered Search error removes the Filters UI; "Try again" repeats the same bad filter | Keep the previous data on error, show an inline banner, keep Filters mounted |
| COD-034 | Inconsistent reload behaviour | Indexing, Traffic, dev.to, Integrations, Opportunities, AI pages | C-code | P2 | Some pages unmount on reload (losing table state and the Integrations result messages); others keep stale numbers with no indicator while a new period loads | One pattern: keep data, show the progress bar, dim stale content |
| COD-035 | AI Settings throws away unsaved route edits | AI providers | C-code | P2 | `AiSettings.jsx:83` resets routes after every reload (Test connection, save key or price) | Track a dirty state; don't overwrite while dirty |
| COD-036 | Assistant chat state bugs | AI assistant | C-code | P3 | `Assistant.jsx:132-162`: "New chat" during a request restores the old chat. A failed send leaves a dangling user turn. Switching tabs loses results, and getting them back means paying for the AI calls again | Track the request id or abort; drop failed turns; lift state up |
| COD-037 | Delta shows "new" when the previous period is unavailable | KPIs | C-code | P2 | `ui.jsx:18` `cur && !prev` is true when `prev == null`. On this site's 28 d views (no previous data), KPIs say "new" instead of "no comparison" | Show "new" only when `prev === 0`; show "no comparison" when null |
| COD-039 | Session and auth edge cases | App | C-code (cross-tab S) | P2 | `App.jsx:83,94`: blank white screen while `/api/auth/me` runs (seen as about 3 s on a cold database). Any non-401 failure of `/me` shows the Login form. Signing in from another tab replaces the cookie, so this tab's CSRF token fails with 403, which is labelled "Permission missing" | Loading state for `/me`; show the error for 5xx; on a 403 CSRF error, fetch `/me` again and retry once |
| COD-041 | Accessibility gaps | UI | C-code / C-live | P2 | Sortable `<th onClick>` not keyboard operable (`ui.jsx:116`); selected period, metric and tab shown by colour only (no `aria-pressed`/`aria-selected` on some); tablists without tabpanels or arrow keys; header tooltips clipped by `overflow-x:auto`; mobile menu has no `aria-expanded`, Escape or focus trap and its off-canvas links stay tabbable; chart is mouse-only with no data alternative; `--faint #94a3b8` text is about 2.6:1 contrast. Live Tab order: period buttons → Sign out → `?` tips, with nav links not in the first 12 stops (V) | Buttons in sortable headers; aria states; `inert` on the closed menu; chart table alternative; darker faint colour |

### Low

| ID | Title | Module | Conf | P | Detail | Fix |
|---|---|---|---|---|---|---|
| COD-002 | Parallel login requests bypass the rate limit | Auth | C-code | P3 | `auth.js:43-53`: count, then insert, not atomic. Practical risk is tiny with the current 32-character random password | Atomic counter or advisory lock |
| COD-003 | Malformed login bodies count as failed logins | Auth | C-live | P3 | `routes/auth/login.js:6` turns bad or oversized JSON into `{}`, which is recorded as a failure (observed: two malformed probes answered "Wrong user name or password") | Return 400 without recording |
| COD-004 | Google OAuth callback is not bound to the browser session | Google auth | C-code | P3 | `googleOauth.js:37-44`, `routes/google/callback.js`. A consent URL leaked within 10 minutes lets someone else's Google account be connected (account swap) | Bind the state to the session hash, or use a short-lived SameSite=Lax nonce cookie |
| COD-005 | Object-map lookups accept prototype keys | AI routes, sync | C-code | P3 | `routes/ai/keys.js:13`, `ai/test.js:15`, `ai/run.js:11`, `routes/sync.js:12`, `ai/settings.js:33-49`. `provider=constructor` stores junk or causes 500s (needs a session and CSRF) | `Object.hasOwn` or `Map` |
| COD-006 | Fetch targets not host-checked; sitemap fetch has no timeout | AI content, crawler, inspection | C-code | P3 | `ai/tasks.js:104-106` uses `startsWith('https://cloudopsdesk.in')` after following redirects (`cloudopsdesk.in.evil.com` would pass). `sitemapUrls()` trusts every `<loc>` and has no timeout | Compare `new URL().host`; use `redirect:'manual'`; add `AbortSignal.timeout` |
| COD-007 | Upstream and database error text returned to the browser | Several routes | C-code | P3 | `ai/settings.js:44`, `ai/run.js:17`, `data/indexing.js:23`, `data/search.js:13`, `data/traffic.js:12`. Behind a session; no secrets found in these paths | Typed validation errors; generic message otherwise |
| COD-008 | No locks or throttles on expensive actions; paid budget check not atomic | Sync, crawl, AI | C-code | P3 | A manual "Sync all" can overlap the cron (double Inspection/PageSpeed quota); overlapping crawls race on issues; parallel paid AI calls can exceed the budget | `pg_try_advisory_lock` per source; reserve the cost before the call |
| COD-009 | Changing ADMIN_PASSWORD does not end existing sessions | Auth | C-code | P3 | Sessions stay valid up to 12 h; no idle timeout; no "sign out everywhere" | Store a password fingerprint per session; add sign-out-all |
| COD-020 | Sitemap index unsupported; Inspection and crawler URL keys normalised differently | Indexing | C-code (latent) | P3 | `inspection.js:14` regex parsing (child sitemaps would be treated as pages; `&amp;` not decoded). The crawler strips trailing slash and www; Inspection does not, so one URL could split into two rows | XML parsing with index support; one shared `normalize()` |
| COD-021 | Canonical normalisation hides www or trailing-slash mismatches | Technical audit | C-code | P3 | `crawl.js:63-64,190` treat those variants as "self" | Compare exactly; flag variants as a notice |
| COD-022 | Leads can drop out of breakdowns; leads are events, not people | Traffic | C-code | P3 | `ga.js:57-58`, `live24.js:131`. A double-click on WhatsApp counts 2 | Join leads independently; label "lead clicks" |
| COD-024 | 24 h view includes the partial current hour | Traffic 24 h | C-code | P3 | `live24.js:111`. The GSC hourly request has no pagination beyond 25k rows | End at the last full hour, or label it; paginate |
| COD-025 | Unbounded tables; no migrations | Database | C-code (latent) | P3 | `url_inspections` and `devto_daily` are never pruned. The schema is `CREATE TABLE IF NOT EXISTS` only, so a future added column will never reach existing tables | Retention jobs; versioned `ALTER … ADD COLUMN IF NOT EXISTS` |
| COD-026 | Overview pairs GSC and GA KPIs whose windows end on different days, without labels | Overview | C-code | P3 | GSC lags 2–3 days | Show the date range per card group |
| COD-027 | dev.to "7 days ago" needs an exact snapshot date | dev.to | C-code | P3 | `queries.js:268`: a missed day means null | Nearest snapshot ≤ 7 days ago |
| COD-038 | CSV export turns negative numbers into text | Export | C-code | P3 | `lib.js:51` prefixes `'` to `-0.25`. No BOM (Excel garbles non-ASCII); `\r` not quoted | Skip numeric values; add BOM; quote `\r` |
| COD-040 | Minor UI correctness | Several | C-code | P3 | Indexing KPI shows "Not inspected" **or** "Check failed", never both; two columns both labelled "Page"; concurrent re-checks clear each other's busy state; Traffic shows "Nobody on the site" next to a realtime error; Overview "Indexed" counts uninspected URLs as not indexed; Overview top pages hides errors; filter text over 200 chars silently ignored; filters and tabs not in the URL; 24 h hidden on pages that fall back to 7 d; "Saved answers" mislabelled; action messages never clear; price save can send NaN; Table memo ineffective | Individually small |
| COD-042 | Hashed JS/CSS served with `max-age=0` | Performance | C-live | P3 | `/assets/index-*.js` → `public, max-age=0, must-revalidate`, so every visit revalidates 318 KB | `Cache-Control: public, max-age=31536000, immutable` for `/assets/*` |

---

## 4. Potential bugs and risks (needs verification or latent)

| ID | Item | What is needed to verify |
|---|---|---|
| INFO-1 | **Preview deployments.** If the production env vars are also set for Preview, every branch deploy on `*.vercel.app` is a full copy of the admin with production data | Vercel → cloudopsdesk-admin → Settings → Environment Variables (scope) and Deployment Protection |
| INFO-2 | **`x-forwarded-for` trust.** Rate limiting keys on the first `x-forwarded-for` value; Vercel documents that it overwrites this header, but that was not verified | Prefer `x-real-ip` / `x-vercel-forwarded-for`; one test request to confirm |
| INFO-3 | **Prompt injection.** Search queries and crawled page text go into LLM prompts. Low impact: the model has no tools and output is rendered as text | Optional: delimit untrusted data |
| INFO-4 | **Encryption key.** `sha256(AI_KEYS_SECRET)` with no key id or rotation path, and duplicated cipher code. The current secret is 64 random hex characters | Add key versioning; single `secretbox` |
| INFO-5 | **Minor header gaps.** CSP allows `style-src 'unsafe-inline'`; no COOP; static files carry `Access-Control-Allow-Origin: *` (Vercel default; static files only, no data) | Tighten when convenient |
| INFO-6 | **Bundle.** One 318 KB (97 KB gzip) chunk; all pages eager; Overview makes 5 requests per visit with no client cache | Lazy-load the AI pages; short client cache |
| INFO-7 | **Cold database.** The first request after idle took 3.1–4.1 s (Neon free tier wakes up). The connection pool (`max: 5` per instance) could exhaust Neon's limits under many instances if the non-pooled URL is used | Confirm `DATABASE_URL` uses Neon's `-pooler` host |

---

## 5. Security findings (summary)

**Passed live:**
- **Unauthenticated access:** all 16 data/write routes return 401 or 405; `auth/me` reveals only `signedIn:false`.
- **Cron:** rejects missing, empty or wrong Bearer tokens.
- **Paths and files:** `/.env`, `/.git/config`, `/package.json`, source files and `__path` traversal all return 404.
- **CORS:** none on the API.
- **Cookie:** `__Host-` with `HttpOnly; Secure; SameSite=Strict; Max-Age=43200`.
- **CSRF:** a missing token or a foreign Origin gives 403.
- **Logout:** the old cookie is rejected afterwards (401).
- **Session fixation:** a cookie value sent before login is not adopted; a new id is issued.
- **SSRF guards:** Indexing re-check rejects non-site URLs; audit re-check accepts sitemap URLs only.
- **Input validation:** invalid `days`, `country`, `device` and oversized filters are ignored safely; LIKE wildcards are matched literally.
- **Secrets:** no secret values in any API response or in the JS bundle. The bundle contains only env variable *names* in help text. No source maps.
- **Headers:** strict CSP, HSTS, XFO DENY, nosniff, no-referrer and noindex on the HTML and the API.
- **robots.txt:** `Disallow: /`, but it is not relied on for protection; authentication is enforced server-side.

**Findings:** COD-001 (Medium), COD-002 to 009 (Low), INFO-1 to 5.

---

## 6. Data accuracy findings (summary)

**Verified correct (live):**

| Check | Result |
|---|---|
| GSC daily clicks / impressions / position, 6–11 Dec, against Google's export | exact match on every day |
| 7 d and 28 d: Σ daily = total; Σ devices = total; Σ countries = total | all equal (45/3,221 and 85/5,410) |
| GA: Σ daily sessions = total; leads by day / source / page = total; page views by page = total | all equal |
| CTR = Σclicks/Σimpressions; position impression-weighted | correct by code |
| 24 h GSC (hour, `hourly_all`) and GA (`dateHour`, Asia/Calcutta, +5:30 alignment) | real data returned; buckets aligned |

**Legitimate differences (not bugs):**
- Searches sum to 16 of 85 clicks, because Google hides rare searches.
- Pages sum to slightly more impressions than the site (5,496 vs 5,410), because Google counts page impressions per URL.
- GA Google sessions (26) are far below GSC clicks (85), because GA counts only consented visitors.
- GA sessions by source total 82 vs 81 overall, because GA counts a session in each source it touches.

**Incorrect or biased:** COD-010, 011, 012, 014, 015, 016, 017, 018, 022, 023, 037.

---

## 7. API and integration findings

| Integration | Status | Findings |
|---|---|---|
| **Search Console** | Working (OAuth, cloudopsdesk@gmail.com). Pagination 25k; retries on 429/5xx with backoff | COD-010, 011, 013, 014, 018 |
| **GA4** | Working; transactional delete + insert; realtime live | COD-010, 016, 022 |
| **URL Inspection** | Working; 67 of 95 inspected | COD-012, 020 |
| **PageSpeed** | Working; 31 pages tested so far | COD-012 |
| **dev.to** | Working; matches the public API | COD-027 |
| **Own crawler** | Working; 95 pages, 0 issues | COD-015, 019, 021 |
| **AI providers** | Loads; not exercised by this audit | COD-005, 008, 035, 036 |

**Timeouts:**
- Google calls retry with backoff, but have no per-request timeout.
- The sitemap fetch has no timeout (COD-006).
- The function limit is 60 s.

**Untested on live:** Google 403/429/500 and malformed responses were tested only with mocks (the test suite covers 403 and PageSpeed bad key). They were not induced on production.

---

## 8. Performance findings (measured live, region `sin1`)

| Endpoint | Time |
|---|---|
| auth/me, integrations, indexing, opportunities, devto | 0.12–0.15 s |
| search (28 d) | 0.14–0.20 s |
| audit | 0.19–0.21 s |
| ai/settings | 0.24–0.26 s |
| traffic (28 d), dominated by the live Google realtime call | 0.7–1.6 s |
| 24 h views (live Google) | 0.55–1.7 s |
| everything in parallel | 2.2 s |
| first request after idle (cold database) | about 3–4 s |

- Page loads in the browser: 0.3–0.6 s for most pages; Overview 0.7–1.9 s; Traffic 0.9–1.9 s.
- No duplicate API calls observed: 1 per page, 5 on Overview.
- No layout overflow at 1440, 768 or 390 px.
- No `NaN`, `undefined` or "Invalid Date" text found on any page.

**Findings:** COD-042, INFO-6, INFO-7. Before the region fix (same day), the same endpoints took 1.1–6.4 s.

---

## 9. UX findings

**Observed live:**
- All pages render at all three widths.
- The mobile menu opens and closes on navigation.
- Refresh keeps the route and period.
- Back works.
- Rapid period switching ends on the last selection.
- Sorting a numeric column orders correctly.
- After logout the app shows the login screen.

**Findings:** COD-028, 029, 030, 031, 033, 034, 035, 036, 037, 039, 040, 041.

The most user-visible are:
- **COD-030:** a false "Nothing flagged".
- **COD-037:** "new" instead of "no comparison".
- **COD-023:** charts squeezing 13 days across a 28-day axis.
- **COD-011 and 010:** misleading deltas.

---

## 10. Missing test coverage

The API suite has 38 tests, plus mocks; there are no frontend tests. Missing:
- **Data windows:**
  - a partial last day (COD-010);
  - a partly covered previous period (COD-011);
  - a GSC re-sync that removes rows (COD-014);
  - more than 2,000 rows with lost queries (COD-017);
  - non-additive users (COD-016).
- **Failure handling:**
  - Inspection 429 and error rows hiding good results (COD-012);
  - a sync killed mid-pagination and the `running` reaper (COD-013);
  - a crawler fetch failure, or link targets skipped by the deadline, resolving issues (COD-015).
- **Parsers:** robots.txt wildcard, `$` and `Allow` cases (COD-019); sitemap index (COD-020).
- **Auth:**
  - login lockout semantics with a correct password after 20 failures (COD-001);
  - malformed body handling (COD-003);
  - prototype-key inputs (COD-005).
- **Frontend (none exist):**
  - Table state on tab or row change (COD-028, 029);
  - `useData` race (COD-032);
  - Overview error-state attention list (COD-030);
  - Delta semantics (COD-037);
  - CSV numbers (COD-038);
  - an error boundary (COD-031).
- **End-to-end (none):** a scripted browser smoke test of all pages (like the one used in this audit) in CI.

---

## 11. Prioritised remediation roadmap

**P0: Critical security or production failure.** None.

**P1: wrong business data or broken availability. Do first.**
1. COD-010: end windows on the last complete day.
2. COD-011 and COD-037: coverage-aware comparisons; "no comparison" instead of "new".
3. COD-012: stop on 429; keep the last good inspection or PageSpeed result.
4. COD-030: Overview must report failures, not "Nothing flagged".
5. COD-001: never block a correct password; use progressive delay.
6. COD-013: reap stuck runs; chunked GSC backfill with deadline checks.

**P2: reliability and important UX.**
- COD-014, 015, 016, 018, 023
- COD-028, 029, 031, 032, 033, 034, 035, 039
- COD-041 (keyboard-operable sorting, aria states, menu `inert`, contrast)

**P3: minor bugs and latent risks.**
- COD-002 to 009, 017, 019 to 022, 024 to 027, 036, 038, 040, 042

**P4: optional enhancements.**
- INFO-1 to 7
- GA country/device/landing-page/default-channel reports
- URL-synced filters and tabs
- Lazy-loaded AI pages
- A frontend test harness and a CI browser smoke test

---

## 12. Overall assessment (evidence-based, no scores)

**Production readiness:** fit for its purpose (a single-owner internal tool) once the P1 items are fixed. The P1 items are about trustworthy numbers and visible failures, not crashes.

**Security maturity:** good. Defence in depth:
- server-side auth on every route;
- CSRF and same-origin checks;
- `__Host-` cookies;
- hashed session ids;
- constant-time comparisons;
- parameterised SQL;
- encrypted tokens;
- strict CSP;
- no secret exposure (verified live and in code).

The only meaningful weakness is the global login lockout (COD-001).

**Data reliability:**
- **Raw data:** accurate, verified against Google's own export.
- **Derived comparisons:** biased by partial-day windows and partly covered previous periods.
- **Robustness:** failed checks can overwrite good status.

**Integration reliability:** all six integrations work live. Failure modes still to harden: quota (429), timeouts, provisional data clean-up, stuck runs.

**Maintainability:**
- Small dependency surface: `postgres`, `react`, `react-dom`.
- Clear module layout.
- A good API test suite with mocks.
- Gaps: no migrations (COD-025); no frontend tests; a duplicated cipher implementation.

**Performance:** good after the region fix. The remaining cost is live Google calls and the cold database start.

**UX quality:** clear labelling of data sources and limitations, consistent states, responsive at all tested sizes. Weak spots: stale table state, error-state handling on Overview, and keyboard/screen-reader access.

**Finding count:** 0 Critical · 6 High · 18 Medium · 18 Low · 7 Informational = **49** (deduplicated across the three reviews and the live tests).

---

## 13. Remediation status (branch `admin-audit-fixes`, same day)

Verified by 48 API tests (10 new, in `admin/tests/audit-fixes.test.mjs`) and a browser check of all pages. Not yet verified on production: that happens after merge and deploy.

**Fixed**

| ID | How |
|---|---|
| COD-001, 002 | Per-network limit (IPv6 /64). The attempt is recorded before the password is compared. Failures elsewhere only slow later failures down and never block the right password |
| COD-003 | Bad bodies return 400 and are not counted |
| COD-005 | Own-property lookups |
| COD-006 | Content fetch does not follow redirects; sitemap URLs filtered by host; timeouts on sitemap and Google calls |
| COD-007 | Non-Google errors return a generic message |
| COD-009 | Password change ends sessions (`pw_tag`). Idle timeout not added |
| COD-010 | GA to yesterday; GSC final data only |
| COD-011, 037 | Comparison only with full previous coverage; "no earlier data to compare" |
| COD-012 | Last good result kept, latest failure shown beside it; 429 stops inspection |
| COD-013 | Stale runs closed after 2 minutes; chunked GSC backfill within the deadline |
| COD-014 | Re-synced GSC range replaced in one transaction |
| COD-015 | Only re-evaluated rules resolve |
| COD-016 | Summed users removed from breakdowns |
| COD-017 | Rows ordered by the larger of both periods |
| COD-018 | Page-only filter uses `gsc_page_daily` |
| COD-019 | RFC 9309 matcher |
| COD-020 | Sitemap index, entities and CDATA handled. Inspection and crawler URL normalisation still differ (no effect on today's sitemap) |
| COD-021 | Exact canonical comparison |
| COD-023 | Missing days filled; line gaps; scale label per series |
| COD-025 | First migrations; `url_inspections` and `devto_daily` pruned |
| COD-027 | Nearest snapshot 7–10 days old |
| COD-028, 029 | Keyed tables; page reset and clamp |
| COD-030 | Failed sources listed; every source gated |
| COD-031 | Error boundary; AI fields rendered as text; server shaping hardened |
| COD-032, 033, 034 | Request sequencing; data kept on refresh failure; one refresh pattern |
| COD-035, 036 | Dirty-state guard; chat request ids, failed turn removed, tabs stay mounted |
| COD-038 | Numbers unprefixed; BOM; `\r` quoted |
| COD-039 | "Connecting…" state; server errors shown as such; CSRF refresh and one retry |
| COD-004 | Consent flow bound to the starting browser |
| COD-008 | A running source is not started twice. The paid-AI budget reservation is still not atomic |
| COD-042, INFO-5 (part) | Immutable `/assets/*` caching; COOP |

**Partly fixed**

- **COD-040:**
  - Fixed: Indexing KPIs, "Page check" label, concurrent re-checks, realtime empty state, Overview indexed denominator, Overview error panels, price validation.
  - Open: filter text over 200 characters, filters/tabs in the URL, the 24 h choice on other pages, the "Saved answers" label, clearing action messages, Table memo.
- **COD-041:**
  - Fixed: keyboard sorting, `aria-pressed`, header tips, mobile menu, contrast, focus and title on route change.
  - Open: chart data alternative, arrow keys in tab lists.

**Open**

- COD-022 (leads in breakdowns)
- COD-024 (partial current hour)
- COD-026 (per-card date labels)
- INFO-1 (Preview environment variables, needs the Vercel console)
- INFO-2, 3, 4, 6, 7

**Behaviour change to expect after deploy:**
- Every open session ends once, so sign in again.
- The next daily sync replaces the stored partial days.
- Views whose previous period started before the first stored day show "no earlier data to compare". For Search Console that is until history reaches back far enough (data starts 6 Dec 2026).

### 13.1 Follow-up (branch `admin-audit-leftovers`)

| ID | How |
|---|---|
| COD-022 | Lead-only rows kept when a lead's source or page had no session or view that day (sync and 24 h view); lead tips say leads are counted per click |
| COD-024 | GA 24 h view ends with the last complete hour; Search Console hourly rows paginated |
| COD-026 | Overview cards show the dates each source covers |
| COD-040 (rest) | Filters and tabs kept in the page address (Search, Opportunities, Assistant); filter inputs limited to 200 characters; note when 24 h falls back to 7 days; "Answers kept for reuse" label; action messages clear themselves; Table sorting no longer reruns on every parent render |
| COD-041 (rest) | Arrow keys, Home and End in every tab list (one Tab stop); every chart has a "Show as table" alternative |

Still open: INFO-1 (Preview environment variables, needs the Vercel console) and INFO-2, 3, 4, 6, 7.

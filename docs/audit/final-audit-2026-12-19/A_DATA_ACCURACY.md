# CloudOpsDesk SEO Command Center: data accuracy audit (19 Dec 2026)

Scope: `admin/lib/{queries,live24,reports,keywords,content,trafficMore,bingData}.js`, `lib/sources/{gsc,ga,bing}.js`, `lib/ai/{facts,tasks}.js`, and the UI code that computes or orders numbers (`src/lib.js`, `src/components/ui.jsx`, the Overview, Search, Keywords, Reports, TrafficMore and Content pages).
Inputs: the live JSON snapshots in `../snap/`, the GSC export `cloudopsdesk.in-Performance-on-Search-2026-12-13.xlsx` (repo root, read-only), and the local docker Postgres only. No repo file was modified. Production and Google were never contacted.

Scripts (all in this folder):
- `s1_search.py`: search KPI vs series vs breakdown reconciliation for 7, 28, 90, 180 and 365 days.
- `s2_kw.mjs`: keyword groups recomputed from the Search queries table using the app's own regexes.
- `edge.mjs` (log: `edge.log`): 40 local edge-case checks. 32 pass, 8 fail; the fails are the findings below.
- `gadims_hole.mjs`: a GA breakdown hole after a partial sync failure.
- `regex.mjs`: SQL operator-regex escaping.
- Existing suite: `npm test` gives 69/69 pass (`suite.log`).

Run any script with: `DATABASE_URL=postgres://postgres:test@localhost:55432/admin node <script>`

---

## Findings

### DA-01: Comparisons are built from current-period keys only, so anything that disappeared drops out of "previous"
- **Module:** Keyword tracking (group totals), Reports (channels), AI facts (keyword groups)
- **Severity:** P1
- **Type:** Confirmed bug (data accuracy)
- **Confidence:** High
- **Repro:**
  - `keywords.js:48-58,75`: `rows` comes from `cur` only. A group's `prev_clicks` and `prev_impressions` are summed over those rows, so searches that had impressions only in the previous period are left out.
  - Local test `edge.mjs` check `DA-kw-prev` seeds "devops training" (10 impressions a day for 14 days) and "devops job support" (40 a day, previous 7 days only). The DevOps group shows **prev_impressions 70 (true 350)** and **prev_clicks 7 (true 21)**, so the UI shows a 0 % change instead of a −80 % drop.
  - `reports.js:108-110`: `withPrev` maps `cur` only. Live snapshot `data_report_type_week.json` (week of 14 Dec, compared with 7–11 Dec): channel `prev_sessions` add up to **34**, but the report's own GA previous total is **38**. The missing 4 are Paid Search 2, AI Assistant 1 and Unassigned 1, which had no sessions this week and are not listed at all.
- **Expected:** The previous total covers every key that matched in the previous period. Channels that fell to 0 are listed with 0 now.
- **Actual:** Previous totals are too low, so growth is overstated and declines are hidden.
- **Root cause:** A left join from current to previous, where a full outer join is needed. `grouped()` in queries.js already does this correctly.
- **Impact:** Goes live as soon as a window becomes comparable. The 7-day keyword view turns comparable about 21 Dec, when data reaches 19 Dec. The wrong group deltas are also passed to the AI as facts (`facts.js`, keyword groups section).
- **Fix:** Build the group rows from the union of the `cur` and `prev` queries, with current values 0 for keys found only in the previous period, but count only keys with current impressions in "queries". In reports, full-join the previous channels.
- **Regression test:** Seed a query that exists only in the previous period. Assert that the group's `prev_impressions` equals the SQL sum over the previous window for all queries matching the group regex, and that a channel present only in the previous period appears with `sessions: 0`.

### DA-02: The "Search contains" filter counts impressions per page, not per search
- **Module:** Search performance
- **Severity:** P2
- **Type:** Confirmed bug (data accuracy)
- **Confidence:** High
- **Repro:**
  - `queries.js:62-63`: any query filter reads `gsc_page_query_daily`.
  - Snapshot `data_search_days_28_query_devops.json`: KPI impressions **556**. The unfiltered Searches table (`gsc_query_daily`) gives **553** for the same 87 searches. Per-search differences:
    - "azure devops solutions certification": 12 vs 11
    - "devops 24 7 support": 7 vs 6
    - "devops": impressions 3 vs 2, position **4.3 vs 2.0**
  - Local test (`edge.mjs` check `DA-query-filter`): one search shown with 2 pages gives filter KPI **140 impressions, position 6.0**. The Searches table gives **70, position 3.0**.
- **Expected:** With only a query filter, totals and the Searches tab match the unfiltered Searches row. Google counts one impression per result page "by property".
- **Actual:** Impressions are double-counted whenever two site pages appear for the search. Position becomes the average over pages, not the best position.
- **Root cause:** The same pattern COD-018 fixed for the page filter, left unfixed for the query filter.
- **Fix:** With a query filter and no page filter, read totals, series and the Searches tab from `gsc_query_daily`. Keep page × query only for the Pages tab, and label it "page-level".
- **Regression test:** Search one query on two pages. Assert that the filter KPI equals the `gsc_query_daily` sum.

### DA-03: With no comparison, Search tables still contain rows that exist only in the hidden previous period
- **Module:** Search performance (Pages and Searches tables, CSV export)
- **Severity:** P2
- **Type:** Confirmed bug
- **Confidence:** High
- **Repro:**
  - Snapshot `data_search_days_7.json` (comparable false): **104 of 460** Searches rows and **1 of 89** Pages rows (`/nodejs-job-support`) have every value null. Their only data was in 4–10 Dec, which is hidden because that period is not fully covered.
  - Server order is also by the hidden previous impressions: "selenium interview questions" (20) comes before "associate cloud engineer" (35).
  - Local `edge.mjs` check `DA-empty-rows(not comparable)` reproduces it.
- **Expected:** Rows with no current data are dropped when previous values are withheld.
- **Actual:** About 23 % of the 7-day table is blank rows. They sink to the bottom and are exported to CSV as empty lines. The 7-day searches count looks like 460 instead of 356.
- **Root cause:** `queries.js:94` (`withoutPrev`) nulls the previous fields but keeps the rows that `grouped()` returned from the full outer join.
- **Fix:** When `!w.comparable`, filter `r.impressions != null` (or skip the previous CTE altogether).
- **Regression test:** A non-comparable window with a query only in the previous period. Assert that it is absent from `queries`.

### DA-04: "Top N" lists take the first rows of a list ordered by max(current, previous)
- **Module:** Overview ("Top pages in Google (by impressions)"), AI facts and AI keyword grouping
- **Severity:** P3
- **Type:** Confirmed bug
- **Confidence:** High
- **Repro:**
  - `Overview.jsx:115` uses `s.pages.filter(p => p.impressions).slice(0, 8)`, and `BarList` does not sort. Snapshot 7 d shows `/blog/java-spring-boot-interview-questions` (147) above `/blog/selenium-interview-questions` (156).
  - Once comparable, a page that fell from 500 to 5 impressions would rank first in "top by impressions".
  - The same slicing is in `facts.js:29,32` (top 15 pages and searches given to the AI) and `tasks.js:76,79` (200 searches and 60 pages).
- **Expected:** Top N by current impressions.
- **Root cause:** The COD-017 ordering (needed for the `LIMIT`) leaks into consumers that assume current order.
- **Fix:** Sort by `impressions` descending before slicing in these consumers, or return the current-ordered list separately.
- **Regression test:** Assert that the Overview top list is sorted descending by current impressions.

### DA-05: The operator-search regex loses its backslash inside the SQL template, so wrong searches are excluded
- **Module:** Content inventory (top search and "main search in title" check), Content ideas (gaps), AI facts
- **Severity:** P2
- **Type:** Confirmed bug
- **Confidence:** High
- **Repro:**
  - `content.js:113` and `:184` contain `query !~ '[":]|(^|\s)-[a-z]'` inside a JS template literal. The cooked string sent to Postgres is `[":]|(^|s)-[a-z]` (printed by `regex.mjs`).
  - Results (SQL vs the app's own JS `OPERATOR`):

    | Search | SQL | JS |
    |---|---|---|
    | "devops -jobs" (operator) | kept | excluded |
    | "aws-devops" (real search) | excluded | kept |
    | "class-a" (real search) | excluded | kept |

    In general, any real search with "s-" followed by a letter is dropped, for example "devops-engineer" or "cross-browser".
  - Live 90-day data: 1 real search is wrongly excluded today ("our cross-browser regression suite …"). The impact will grow with hyphenated searches.
- **Expected:** The same rule as `keywords.js` `OPERATOR` and the rule the page states.
- **Root cause:** JS template literal escape processing (`\s` becomes `s`). The `postgres` tag receives the cooked strings.
- **Fix:** Write `\\s`, or use `[[:space:]]`, or pass the pattern as a parameter. Add a test that compares the SQL and JS results on a fixture list.
- **Regression test:** `regex.mjs` turned into a unit test.

### DA-06: A GA breakdown that fails for more than 3 days keeps a permanent hole while shown as "available"
- **Module:** Traffic breakdowns (channel, country, device, landing), Reports channels, Funnel
- **Severity:** P2
- **Type:** Confirmed bug (reliability and data accuracy)
- **Confidence:** High
- **Repro:**
  - `ga.js:106-107`: every breakdown starts at `max(date) of ga_dim_daily − 3`, taken over all dims.
  - `gadims_hole.mjs`: delete 7 days of "landing" (simulating a 5xx on 7 runs while the other dims succeeded), then sync again. Landing has **4 of 7 days, 48 sessions**; channel has **84**. `available.landing` is still true.
- **Expected:** Each breakdown re-syncs from its own last stored day, so breakdowns add up to the totals.
- **Root cause:** A shared start date across independently failing dims.
- **Fix:** Use `max(date) WHERE dim = ${dim}` per breakdown, or record the failed date range and retry it.
- **Regression test:** As in the script; assert that every dim's session sum equals `ga_daily` for the window.

### DA-07: The AI content review is told "previous 0" when there is no comparison
- **Module:** AI SEO analyst (content review)
- **Severity:** P2
- **Type:** Confirmed bug (data accuracy, null shown as zero)
- **Confidence:** High
- **Repro:** `tasks.js:121`: `(previous ${row.prev_impressions ?? 0})`. Today every 28-day window is non-comparable, so `prev_impressions` is null and every content review prompt states "previous 0".
- **Expected:** "no previous period to compare".
- **Impact:** The model is invited to report growth from zero, which breaks the "missing data is never zero" rule.
- **Fix:** Emit the previous figure only when it is not null, as `facts.js` `prev()` already does.
- **Regression test:** Mock search with `prev_impressions: null` and assert the prompt has no "previous 0".

### DA-08: Comparability is decided from a different table than the one being compared
- **Module:** Traffic breakdowns (per dim), Reports channels, Search country/device filter
- **Severity:** P3
- **Type:** Confirmed bug (latent)
- **Confidence:** High
- **Repro (local, `edge.mjs`):**
  - `DA-dim-prev`: method "whatsapp" stored from 10 Jan, with a 7-day window whose previous period is 1–7 Jan. Because `ga_dim_daily` as a whole covers it, `prev_leads` = **0**, which reads as "new" or growth.
  - `DA-report-channel-prev`: `ga_daily` covers the previous week but `ga_dim_daily` does not. Channel `prev_sessions` = **0** with `compared.ga = true` (`reports.js:64`).
  - `search()` segment mode uses `gsc_site_daily` coverage for `gsc_segment_daily`.
- **Where it can occur:** Custom dims registered later (GA never backfills them), a breakdown table added or backfilled after the daily table, or DA-06.
- **Live status:** No visible effect now; all of these tables start 6 or 7 Dec.
- **Fix:** Compute `first` per dim and per table and pass it to the comparability test.
- **Regression test:** The two edge checks above.

### DA-09: The 24-hour Traffic view does not add up: platform sessions 7 vs KPI sessions 5
- **Module:** Traffic (Last 24 hours)
- **Severity:** P3
- **Type:** Data accuracy issue
- **Confidence:** High on the inconsistency, Medium on the cause
- **Repro:** Snapshot `data_traffic_days_1.json`: `current.sessions` = 5 and the series sum is 5, but `platforms[].sessions` add up to 7. Leads (3) and page views (20) do match.
- **Root cause (probable):** GA4 session counts per hour × source are not additive. A session spanning hours or sources is counted in each, and GA uses approximate distinct counts. The stored daily views happen to reconcile (78 = 78).
- **Fix:** State on the 24-hour page that platform sessions can exceed the total, or derive both from the same report (hour × source) so they add up.
- **Regression test:** Mock hourly rows where the source report sums more than the total, and assert that the note is shown.

### DA-10: Search page and URL handling: the page filter matches the scheme and host, and URL variants look like duplicate rows
- **Module:** Search performance
- **Severity:** P3
- **Type:** UX / data presentation
- **Confidence:** High
- **Repro:**
  - `queries.js:65`: `page ILIKE '%v%'` runs against the full URL. Searching "cloudopsdesk", "https", "in" or "/" matches every page. Local `page-filter-host`: 700 of 700 impressions. Snapshot `data_search_days_28_page___query_job.json`: page "/" acts as no page filter.
  - The Pages table renders `path(key)`, so `https://cloudopsdesk.in/` (39 impressions) and `http://cloudopsdesk.in/` (1) show as two "/" rows.
  - With text filters, `current.days` is "days with matching rows", but the note reads "Google has data for 11 of these 28 days" (Google had 12).
- **Fix:** Match the filter on the path. Show the scheme or host when variants exist. Word the note as "matching rows on N days".

### DA-11: Content inventory shows "unavailable" for pages with zero traffic in a covered window
- **Module:** Content inventory
- **Severity:** P3
- **Type:** UX / data semantics
- **Confidence:** High
- **Repro:** `content.js:161`: `views: v ? v.views : null`, and the same for clicks and impressions. In `data_content.json`, 49 of 95 pages have `views: null` and 7 have `impressions: null`, although both GA and GSC cover the window. The UI shows "–" ("unavailable") and the AI facts say "no impressions".
- **Expected:** 0 when the source window exists. Null only when the source has no data, i.e. `gw` or `aw` is null.
- **Also:** `byPath(idx)` (`content.js:138`) overwrites URL Inspection results for URL variants. The last variant in sort order wins.

### DA-12: Window logic trusts `max(date)` and `min(date)` blindly (future rows, holes)
- **Module:** All period views (`queries.js:16-21` `window()`)
- **Severity:** P3
- **Type:** Architectural risk
- **Confidence:** High on behaviour, Low on likelihood
- **Repro (`edge.mjs`):**
  - `future-row`: one `gsc_site_daily` row dated today + 30 moves every window to end on 18 Jan 2027. KPI = 1 impression, with 6 "zero" days filled in.
  - `DA-gap-prev`: a previous period with 2 of 7 stored days still counts as comparable. Previous 200 vs current 700 shows +250 %.
- **Live status:** The current syncs can produce neither. GSC rows are limited to dates up to today, GA to yesterday, and missing days in GSC/GA are true zero days. The risk is from Bing weekly dates, manual imports, or a partly failed backfill (the GSC per-table deadline can leave page and query tables a few days behind the site table).
- **Fix:** Cap the end at `today()`. Make `comparable` require `previous.days === days` for daily tables, or have the sync record coverage.

### DA-13: The Bing "latest crawl" is limited to the site-traffic window
- **Module:** Bing
- **Severity:** P4
- **Type:** UX
- **Confidence:** High
- **Repro:** `bingData.js:34` filters crawl rows to `w.end`. Snapshot Bing `latestCrawl` = 17 Dec, while Backlinks `crawlInLinks` = 18 Dec for the same table.
- **Fix:** Read the latest crawl without the window filter.

### DA-14: A 12-month comparison can never be shown
- **Module:** Search, Traffic
- **Severity:** P4
- **Type:** Improvement
- **Confidence:** High
- **Repro:** `gsc.js:35` keeps 500 days and GA backfills 365, but a 365-day comparison needs 730 days. The page says "no comparison yet", which implies one will come.
- **Fix:** Keep 731+ days, or say that 12-month comparisons are not available.

### DA-15: Mixed calendar time zones
- **Module:** Funnel, Overview, Reports
- **Severity:** P4
- **Type:** Data accuracy note
- **Confidence:** High
- **Details:**
  - GSC days are Pacific time, GA days are IST (property `Asia/Calcutta`), and the server's `today()` and DB timestamps are UTC.
  - The funnel says "the same N days in both sources", but the days are offset by 13.5 hours.
  - Report "in progress" and the task created/completed counts use UTC day bounds (`reports.js:93-97`), so an IST user's Monday 00:00–05:30 falls in the previous week.
- **Fix:** Disclose the time zones. Use the business time zone for task and report day bounds.

---

## Verified correct (independent recomputation)

**Search Console (7, 28, 90, 180, 365 days)**
- KPI clicks, impressions, CTR and position equal the sum and impression-weighted average of the daily series, to full float precision (`s1_search.py`).
  - 28 d: 83 / 5122 / 1.620 % / 19.2058.
  - 7 d: 56 / 3604 / 22.1931.
- CTR = clicks ÷ impressions everywhere checked.
- Country and device breakdowns add up exactly to the site totals (5122 and 83), as do the filtered ind/MOBILE segments (series = KPI).
- Pages tab total (5196) is higher than site total (5122), and the Searches tab (2100) is lower. Both are legitimate: impressions are counted per page, and Google hides rare searches. The UI note states it.
- Daily rows 6–11 Dec match Google's own export (`…Performance-on-Search-2026-12-13.xlsx`) exactly: 26, 94, 396, 530, 472, 671 impressions and 0, 1, 5, 10, 11, 13 clicks. The export's device totals (2189) equal the sum of those days. This confirms Pacific-date alignment and final-data-only sync.
- 28, 90, 180 and 365 days give identical KPIs, row sets and `comparable:false` (data starts 6 Dec).
  - 7 d `previous.days = 5` and comparable false. Correct: 4–5 Dec are not covered.
- Days before the first stored day are null (16 days in 28 d), and there is no zero before 6 Dec.

**Page filter (COD-018)**
- "devops": KPI 557 = Pages tab sum 557, read from `gsc_page_daily`.

**Keyword groups (7 and 28 days)**
- All 14 groups, brand and "not in any group" were recomputed from the Searches table with the app's regexes and the operator exclusion. Search count, impressions, clicks, weighted position and weekly sums all match (`s2_kw.mjs`).
- The "don't add groups up" note is present.

**Analytics (7, 28, 90 days)**
- Sessions, engaged sessions, new users, page views and leads in the KPIs equal the series sums.
- Platform sessions, engaged sessions and leads equal the KPIs (78, 48, 9).
- Pages views and leads equal the KPIs (239, 9).
- Channel, country, device and landing sessions and leads all equal the GA totals (78 and 9; 40 and 4 for 7 d).
- Method and service leads equal total leads (9).

**Funnel**
- Steps come from the right sources and dates. Ratios are only shown between same-source steps (`SAME_SOURCE`).
- `complete:false` for 28 d (GSC 6 Dec, GA 7 Dec) and true for 7 d.
- Organic 20 vs channel 21 is explained by different end dates (17 vs 18 Dec).

**Reports**
- Week of 7 Dec: GSC 53 / 3252 and GA 58 sessions / 6 leads / 185 views equal the series sums.
- Week of 14 Dec: GSC 30 / 1844 vs previous 7–10 Dec 27 / 1492, and GA 20 vs previous 7–11 Dec 38. Like-for-like cut, 4 vs 4 days and 5 vs 5 days.
- Week of 30 Nov shows only 6 Dec (26 impressions) and no GA.
- Month and quarter have no comparison (correct).

**Content inventory**
- GSC per path equals the Search Pages table merged by path for all 88 paths, including `http://cloudopsdesk.in/` merged into "/".
- GA per path equals the Traffic pages for all paths. `/careers` (2 views) is absent because it is not in the sitemap: legitimate.
- `failing` counts are correct, and no operator search appears as a top search.

**Opportunities and ideas**
- Non-comparable windows return null for declining, rising, fresh and lost (no false "new").
- The striking-distance and low-CTR thresholds hold on the snapshot rows.

**Bing**
- Position averages ignore null positions (`FILTER`).
- Previous is null when not comparable, and the series is null before the first day.

**Dates**
- Leap day 2028-02-29, the year boundary, month and quarter boundaries, and the March vs February cut clamp all pass (`edge.mjs`).
- IST and LA DST hour conversion pass, including the 2026-11-01 duplicated hour and the 2026-03-08 skipped hour.

---

## Re-verified fixes

| Item | Result | Evidence |
|---|---|---|
| COD-010 GA to yesterday; GSC final data only | PASS | `edge.mjs`: all 16 GA reports `endDate:'yesterday'`, `ga_daily` max = yesterday; GSC bodies have no `dataState` (default final); GSC export matches stored days |
| COD-011 / COD-037 comparison only with full coverage; "no earlier data" not "new" | PASS | Snapshots: every non-comparable view has `previous` all null; `ui.jsx:19-21,32`; Opportunities shows `null` finders. Limitation: see DA-12 (holes) and DA-08 (wrong table) |
| COD-014 re-synced GSC range replaced | PASS | `edge.mjs` COD-014: a dropped query is removed inside the re-synced range (10 → 0 rows); older days are kept by design |
| COD-016 no summed users in breakdowns | PASS | No `users` in platforms, pages or KPI totals; daily series users only |
| COD-017 LIMIT ordered by the larger of both periods | PASS | 2,101 keys: the lost key with previous 500 is kept in 2000 rows. Side effects: DA-03, DA-04 |
| COD-018 page-only filter uses `gsc_page_daily` | PASS | Snapshot 557 = 557; local 350/7. Same issue remains for the query filter: DA-02 |
| COD-022 lead-only rows kept | PASS | Daily = source = page leads (30); platforms = KPI. The 24-hour view leads also match (3) |
| COD-023 missing days filled; null before first day | PASS, with residual | Zero for a known empty day, null CTR/position, null before first. Residual P4: `LineChart` still scales each series separately with no y-axis (legend shows "top of chart") |
| COD-026 date range per Overview card | PASS | `Overview.jsx:64-67` `rangeOf` on GSC and GA cards |
| COD-027 dev.to nearest snapshot 7–10 days | PASS | 8-day-old snapshot used (80); 11-day-old → null |
| Reports like-for-like previous range | PASS | Live week of 14 Dec (4/4 and 5/5 days); local month, leap February and clamp cases |
| Funnel ratios only within the same source | PASS | `TrafficMore.jsx` `SAME_SOURCE` |
| Content `keyOf` adds URL variants | PASS | http, www, trailing slash, `?utm` and `#frag` merged; weighted position exact (10.591); GA `/a` + `/a/` = 24. Case variants are not merged (acceptable) |
| `QUERY_MIN_IMPR` | PASS | No check judged under 10 impressions in the live inventory |
| Operator-search exclusion in content.js | **FAIL** | DA-05 (SQL regex cooked to `(^|s)-`) |

**Regressions introduced by fixes:** 2.
- DA-03 and DA-04 come from the COD-017 FULL JOIN and ordering, and from the COD-011 `withoutPrev` path.
- DA-02 is an incomplete fix: the COD-018 pattern was not applied to the query filter.

---

## Counts
- **Checks run:** 132
  - 40 local edge checks
  - 1 GA hole simulation
  - 7 regex cases
  - about 84 snapshot reconciliations (search 5 windows × 8, keywords 2 × 17, traffic 3 × 4, dims 6 × 2, reports 5, content 4, funnel 2, xlsx 1)
  - plus 69/69 in the existing suite
- **Edge cases tested:** 24
  - leap day, year boundary, month/quarter/week cross-year
  - March vs February clamp, February vs January lengths
  - empty and partial-coverage periods, previous with a hole, data starting mid-window
  - future-dated row, zero-impression day, missing day
  - DST spring and fall, IST hours
  - URL variants (6 kinds), more than 2,000 rows
  - lost query, lost channel, late custom dim, late breakdown table
  - failed-breakdown hole, query on 2 pages, host-matching page filter, regex escaping
- **Findings:** 15 (DA-01 to DA-15)
  - By severity: P0 0 · P1 1 · P2 5 · P3 6 · P4 3
  - By type: confirmed bugs 8 · data accuracy issues 2 · UX 3 · architectural 1 · improvement 1
  - Suspected (not proven live): none. The latent ones (DA-08, DA-12) are proven locally.
- **Re-verified fixes:** 15 items, 14 PASS, 1 FAIL

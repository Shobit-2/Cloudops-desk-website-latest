// Indexing table: Google-account-aware links, and the URL Inspection API's occasional "URL is unknown to Google"
// answer for a URL Google reported as discovered before. Google is mocked (mocks.mjs).
import { test, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { installMocks, mockState } from './mocks.mjs';
import { googleLink } from '../src/lib.js';

installMocks();
const S = 'https://cloudopsdesk.in';
let sql;
const row = (url, verdict, coverage, hoursAgo) => ({ url, in_sitemap: true, verdict, coverage, checked_at: new Date(Date.now() - hoursAgo * 3600_000) });

before(async () => {
  const { db, ensureSchema } = await import('../lib/db.js');
  sql = db();
  await sql`DROP SCHEMA public CASCADE`; await sql`CREATE SCHEMA public`;
  await ensureSchema();
});
beforeEach(async () => { await sql`TRUNCATE url_inspections, sync_runs, google_oauth`; mockState.inspectionCalls = []; });
after(async () => { await sql.end(); });

test('links open Search Console in the connected Google account', () => {
  const base = 'https://search.google.com/search-console?resource_id=sc-domain%3Acloudopsdesk.in';
  assert.equal(googleLink(base, 'owner@example.com'), `${base}&authuser=owner%40example.com`);
  assert.equal(googleLink(base, null), base, 'no account connected: link unchanged');
});

test('indexing data names the connected account (behind sign-in), never the token', async () => {
  const { indexing } = await import('../lib/queries.js');
  assert.equal((await indexing()).googleAccount, null);
  await sql`INSERT INTO google_oauth (id, email, scopes, ciphertext, iv, tag) VALUES (1, 'owner@example.com', '', 'x', 'x', 'x')`;
  const d = await indexing();
  assert.equal(d.googleAccount, 'owner@example.com');
  assert.ok(!JSON.stringify(d).includes('ciphertext'));
});

test('"URL is unknown to Google" after "Discovered" stays not indexed and shows the last known state', async () => {
  const { indexing } = await import('../lib/queries.js');
  await sql`INSERT INTO url_inspections ${sql([
    row(`${S}/full-stack-job-support`, 'NEUTRAL', 'Discovered - currently not indexed', 30),
    row(`${S}/full-stack-job-support`, 'NEUTRAL', 'URL is unknown to Google', 2),
    row(`${S}/was-indexed`, 'PASS', 'Submitted and indexed', 30), // indexed before: an "unknown" now is not masked
    row(`${S}/was-indexed`, 'NEUTRAL', 'URL is unknown to Google', 2),
    row(`${S}/brand-new`, 'NEUTRAL', 'URL is unknown to Google', 2), // no earlier state: shown as Google says
  ])}`;
  const urls = (await indexing()).urls;
  const fs = urls.find((u) => u.url === `${S}/full-stack-job-support`);
  assert.equal(fs.api_unknown, true);
  assert.equal(fs.coverage, 'Unknown (API), last seen: Discovered - currently not indexed');
  assert.equal(fs.last_seen, 'Discovered - currently not indexed');
  assert.ok(fs.verdict && fs.verdict !== 'PASS', 'counted under Not indexed');
  for (const u of ['was-indexed', 'brand-new']) {
    const x = urls.find((r) => r.url === `${S}/${u}`);
    assert.equal(x.api_unknown, undefined); assert.equal(x.coverage, 'URL is unknown to Google');
  }
});

test('such a URL is re-checked first on the next run, even by the catch-up run', async () => {
  const { inspectionQueue } = await import('../lib/sources/inspection.js');
  const h = new Map([[`${S}/a`, { okAt: 1000 }], [`${S}/b`, { okAt: 3000, apiUnknown: true }]]);
  assert.deepEqual(inspectionQueue([`${S}/a`, `${S}/b`], h), [`${S}/b`, `${S}/a`]);
  assert.deepEqual(inspectionQueue([`${S}/a`, `${S}/b`], h, { now: 4000, freshMs: 5000 }), [`${S}/b`], 'not skipped as recently checked');

  // The mocked sitemap has /, /job-support and /salesforce-job-support, all checked an hour ago.
  await sql`INSERT INTO url_inspections ${sql([
    row(`${S}/`, 'PASS', 'Submitted and indexed', 1),
    row(`${S}/salesforce-job-support`, 'NEUTRAL', 'Discovered - currently not indexed', 1),
    row(`${S}/job-support`, 'NEUTRAL', 'Discovered - currently not indexed', 30),
    row(`${S}/job-support`, 'NEUTRAL', 'URL is unknown to Google', 1),
  ])}`;
  const { runSource } = await import('../lib/sync.js');
  const r = await runSource('inspection', 'catch-up', Date.now() + 50_000);
  assert.deepEqual(mockState.inspectionCalls, [`${S}/job-support`], r.detail);
  const { indexing } = await import('../lib/queries.js');
  const js = (await indexing()).urls.find((u) => u.url === `${S}/job-support`);
  assert.equal(js.verdict, 'PASS', 'the re-check replaced the API "unknown" answer'); assert.equal(js.api_unknown, undefined);
});

// Voucher marketplace: pricing maths, catalogue admin, import, public catalogue/enquiry and the enquiry CRM.
// Uses the local test Postgres (see api.test.mjs). Test data only; nothing touches production.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { installMocks } from './mocks.mjs';
installMocks();

const ORIGIN = 'https://admin.cloudopsdesk.in';
const SITE = 'https://cloudopsdesk.in';
const call = async (file, method, { body, cookie, csrf, origin = ORIGIN, query = '', ip = '203.0.113.20' } = {}) => {
  const mod = await import('../api/router.js');
  const h = new Headers({ 'x-forwarded-for': ip });
  if (origin) h.set('origin', origin);
  if (cookie) h.set('cookie', cookie);
  if (csrf) h.set('x-csrf-token', csrf);
  if (body) h.set('content-type', 'application/json');
  const r = await mod[method](new Request(`${ORIGIN}/api/${file}${query}`, { method, headers: h, body: body ? JSON.stringify(body) : undefined }));
  return { status: r.status, headers: r.headers, body: await r.json().catch(() => null) };
};

let sql, cookie, csrf;
const admin = (action, body = {}) => call('data/vouchers', 'POST', { cookie, csrf, body: { action, ...body } });
const crm = (action, body = {}) => call('data/enquiries', 'POST', { cookie, csrf, body: { action, ...body } });
const enquire = (body, opts = {}) => call('public/enquiry', 'POST', { origin: SITE, body: { consent: true, ...body }, ...opts });

before(async () => {
  const { db, ensureSchema } = await import('../lib/db.js');
  sql = db();
  await sql`DROP SCHEMA public CASCADE`; await sql`CREATE SCHEMA public`;
  await ensureSchema();
  const r = await call('auth/login', 'POST', { body: { username: 'admin', password: 'correct-horse-battery' } });
  cookie = r.headers.get('set-cookie').split(';')[0]; csrf = r.body.csrf;
});
after(async () => { await sql.end(); });

test('discount maths: exact formula, rounded down, nothing shown for missing or invalid prices', async () => {
  const { discount, parsePrice, cleanPrice } = await import('../lib/vouchers.js');
  assert.deepEqual(discount(15000, 12000), { savings: 3000, discountPct: 20 });
  assert.deepEqual(discount(100, 66.67), { savings: 33.33, discountPct: 33 }, '33.33% shows as 33%, never rounded up');
  assert.deepEqual(discount(100, 99.5), { savings: 0.5, discountPct: null }, 'under 1%: savings only, no badge');
  for (const [o, s] of [[null, 100], [100, null], [100, 100], [100, 120], [0, 50], [-5, 2], ['x', 1]]) assert.deepEqual(discount(o, s), { savings: null, discountPct: null }, `${o}/${s}`);
  assert.equal(parsePrice('₹12,500'), 12500); assert.equal(parsePrice('$150.5'), 150.5); assert.equal(parsePrice(''), null); assert.ok(Number.isNaN(parsePrice('12k')));
  assert.match(cleanPrice({ currency: 'INR', original: 100, selling: 120 }).error, /above the original/);
  assert.match(cleanPrice({ currency: 'EUR', selling: 1 }).error, /Currency/);
  assert.match(cleanPrice({ currency: 'INR', selling: 1, valid_until: '2026-02-30' }).error, /real date/);
  assert.deepEqual(cleanPrice({ currency: 'INR', original: '15,000.4', selling: '11999.6' }).value, { currency: 'INR', original: 15000, selling: 12000, valid_until: null });
});

test('seeded categories, providers and packages; voucher admin needs a session and CSRF', async () => {
  assert.equal((await call('data/vouchers', 'GET')).status, 401);
  assert.equal((await call('data/vouchers', 'POST', { cookie, body: { action: 'save_settings', settings: {} } })).status, 403);
  const r = await call('data/vouchers', 'GET', { cookie });
  assert.equal(r.status, 200);
  assert.equal(r.body.categories.length, 7);
  assert.ok(r.body.providers.some((p) => p.slug === 'aws'));
  assert.deepEqual(r.body.packages.map((p) => p.service), ['voucher', 'preparation', 'bundle', 'custom']);
  assert.equal(r.body.vouchers.length, 0, 'no vouchers or prices are invented');
});

let aws, cloud;
test('create, edit and validate a voucher with INR and USD prices', async () => {
  const L = (await call('data/vouchers', 'GET', { cookie })).body;
  aws = L.providers.find((p) => p.slug === 'aws').id; cloud = L.categories.find((c) => c.slug === 'cloud').id;
  const bad = await admin('save_voucher', { voucher: { name: 'X', provider_id: aws, prices: [{ currency: 'INR', original: 100, selling: 150 }] } });
  assert.equal(bad.status, 400); assert.match(bad.body.error, /above the original/);
  const r = await admin('save_voucher', { voucher: { name: 'Test Cloud Associate', exam_code: 'TST-C01', provider_id: aws, category_id: cloud, availability: 'available',
    description: 'Test voucher.', prices: [{ currency: 'INR', original: 15000, selling: 12000 }, { currency: 'USD', original: 150, selling: 129 }] } });
  assert.equal(r.status, 200); assert.equal(r.body.slug, 'test-cloud-associate');
  const dup = await admin('save_voucher', { voucher: { name: 'Another name', exam_code: 'tst-c01', provider_id: aws } });
  assert.equal(dup.status, 409, 'same provider + exam code (any case) is a duplicate');
  const same = await admin('save_voucher', { voucher: { name: 'Test Cloud Associate', exam_code: 'TST-C02', provider_id: aws } });
  assert.equal(same.body.slug, 'test-cloud-associate-tst-c02', 'slug clash falls back to name + exam code');
  const v = (await call('data/vouchers', 'GET', { cookie })).body.vouchers.find((x) => x.slug === 'test-cloud-associate');
  assert.deepEqual(v.prices.find((p) => p.currency === 'INR'), { currency: 'INR', original: 15000, selling: 12000, valid_until: null, expired: false, savings: 3000, discountPct: 20 });
  // Editing only the USD price keeps INR when prices are not sent; sending prices replaces the set.
  assert.equal((await admin('save_voucher', { id: v.id, voucher: { short_description: 'Short.' } })).status, 200);
  assert.equal((await call('data/vouchers', 'GET', { cookie })).body.vouchers.find((x) => x.id === v.id).prices.length, 2);
});

test('bulk pricing: preview first, skips rows it cannot apply to, never above the original', async () => {
  const L = (await call('data/vouchers', 'GET', { cookie })).body;
  const ids = L.vouchers.map((v) => v.id);
  const pv = await admin('bulk_price', { ids, currency: 'INR', mode: 'discount_pct', value: 25, preview: true });
  assert.equal(pv.body.changes.length, 1); assert.equal(pv.body.changes[0].after.selling, 11250);
  assert.equal(pv.body.skipped.length, 1, 'the voucher without an INR price is skipped');
  const [{ selling }] = await sql`SELECT selling FROM voucher_prices WHERE currency = 'INR'`;
  assert.equal(Number(selling), 12000, 'preview saves nothing');
  const up = await admin('bulk_price', { ids, currency: 'INR', mode: 'selling_pct', value: 30 });
  assert.equal(up.body.updated, 0); assert.match(up.body.skipped.find((s) => s.reason.includes('above')).reason, /above the original/);
  assert.equal((await admin('bulk_price', { ids, currency: 'INR', mode: 'discount_pct', value: 25 })).body.updated, 1);
  assert.equal(Number((await sql`SELECT selling FROM voucher_prices WHERE currency = 'INR'`)[0].selling), 11250);
});

test('import: preview reports every problem, commit creates, skips existing unless asked, never blanks fields', async () => {
  const rows = [
    { Provider: 'AWS', Category: 'Cloud Computing', 'Certification Name': 'Imported One', 'Exam Code': 'IMP-001', 'Original Price': '₹10,000', 'Selling Price': '8,500', Currency: 'INR', Availability: 'On Request', 'Active Status': 'Yes' },
    { Provider: 'AWS', 'Certification Name': 'Imported One', 'Exam Code': 'IMP-001', 'Original Price': '120', 'Selling Price': '99', Currency: 'USD' },
    { Provider: 'New Vendor', Category: 'Brand New Category', 'Certification Name': 'Vendor Cert', 'Selling Price': '5000', Currency: 'INR' },
    { Provider: 'AWS', 'Certification Name': 'Bad Price', 'Original Price': '100', 'Selling Price': '200', Currency: 'INR' },
    { Provider: '', 'Certification Name': 'No Provider' },
    { Provider: 'AWS', 'Certification Name': 'Odd', Availability: 'maybe', 'Selling Price': '10' },
    { Provider: 'AWS', 'Certification Name': 'Imported One', 'Exam Code': 'IMP-001', 'Selling Price': '8000', Currency: 'INR' },
    { Provider: 'AWS', 'Certification Name': 'Test Cloud Associate', 'Exam Code': 'TST-C01', Description: '' },
  ];
  const pv = await admin('import_preview', { rows });
  assert.equal(pv.status, 200);
  const act = pv.body.rows.map((r) => r.action);
  assert.deepEqual(act, ['create', 'create', 'create', 'error', 'error', 'error', 'error', 'unchanged']);
  assert.match(pv.body.rows[2].warnings.join(' '), /New provider "New Vendor"/);
  assert.match(pv.body.rows[3].errors.join(' '), /above the original/);
  assert.match(pv.body.rows[4].errors.join(' '), /Provider is missing/);
  assert.match(pv.body.rows[5].errors.join(' '), /Availability "maybe"/); assert.match(pv.body.rows[5].errors.join(' '), /Currency is missing/);
  assert.match(pv.body.rows[6].errors.join(' '), /Duplicate of row 2/);
  assert.equal((await sql`SELECT count(*)::int AS n FROM vouchers`)[0].n, 2, 'preview writes nothing');

  const c = await admin('import_commit', { rows });
  const rep = c.body.report;
  assert.equal(rep.created.length, 2); assert.equal(rep.updated.length, 1, 'USD row adds to the voucher created by row 2');
  assert.equal(rep.failed.length, 4); assert.equal(rep.skipped.length, 1);
  const imp = await sql`SELECT v.slug, p.currency, p.original, p.selling FROM vouchers v JOIN voucher_prices p ON p.voucher_id = v.id WHERE v.exam_code = 'IMP-001' ORDER BY currency`;
  assert.deepEqual(imp.map((r) => [r.currency, Number(r.original), Number(r.selling)]), [['INR', 10000, 8500], ['USD', 120, 99]]);
  assert.equal((await sql`SELECT count(*)::int AS n FROM cert_providers WHERE name = 'New Vendor'`)[0].n, 1);

  // Re-import with a changed price: skipped unless "update existing"; blank description keeps the stored one.
  const again = [{ Provider: 'AWS', 'Certification Name': 'Imported One', 'Exam Code': 'IMP-001', 'Selling Price': '8000', 'Original Price': '10000', Currency: 'INR', Description: '' }];
  assert.equal((await admin('import_commit', { rows: again })).body.report.skipped.length, 1);
  assert.equal(Number((await sql`SELECT selling FROM voucher_prices p JOIN vouchers v ON v.id = p.voucher_id WHERE v.exam_code = 'IMP-001' AND currency = 'INR'`)[0].selling), 8500);
  await sql`UPDATE vouchers SET description = 'Kept' WHERE exam_code = 'IMP-001'`;
  assert.equal((await admin('import_commit', { rows: again, updateExisting: true })).body.report.updated.length, 1);
  const [after] = await sql`SELECT v.description, p.selling FROM vouchers v JOIN voucher_prices p ON p.voucher_id = v.id WHERE v.exam_code = 'IMP-001' AND currency = 'INR'`;
  assert.equal(Number(after.selling), 8000); assert.equal(after.description, 'Kept');
});

test('public catalogue: CORS for the site only, active vouchers, current prices, no enquiry counts', async () => {
  const L = (await call('data/vouchers', 'GET', { cookie })).body;
  const hidden = L.vouchers.find((v) => v.slug === 'test-cloud-associate-tst-c02');
  await admin('set_active', { ids: [hidden.id], active: false });
  await sql`UPDATE voucher_prices SET valid_until = '2020-01-01' WHERE currency = 'USD' AND voucher_id = (SELECT id FROM vouchers WHERE exam_code = 'IMP-001')`;
  await sql`UPDATE vouchers SET region = 'India' WHERE exam_code = 'IMP-001'`;
  const r = await call('public/catalogue', 'GET', { origin: SITE });
  assert.equal(r.status, 200);
  assert.equal(r.headers.get('access-control-allow-origin'), SITE);
  assert.match(r.headers.get('cache-control'), /public/);
  const slugs = r.body.vouchers.map((v) => v.slug);
  assert.ok(!slugs.includes('test-cloud-associate-tst-c02'), 'inactive voucher hidden');
  const imp = r.body.vouchers.find((v) => v.examCode === 'IMP-001');
  assert.deepEqual(imp.prices.map((p) => p.currency), ['INR'], 'expired USD price hidden');
  assert.deepEqual(imp.prices[0], { currency: 'INR', original: 10000, selling: 8000, savings: 2000, discountPct: 20, validUntil: null });
  assert.equal(imp.terms, undefined, 'listing leaves long texts out');
  assert.equal(/"(enquiries|n|count)":/.test(JSON.stringify(r.body)), false, 'no enquiry counts in the public data');
  assert.equal(r.body.settings.whatsapp, '919509100704');
  const evil = await call('public/catalogue', 'GET', { origin: 'https://evil.example' });
  assert.equal(evil.headers.get('access-control-allow-origin'), null);
  const one = await call('public/catalogue', 'GET', { origin: SITE, query: '?slug=test-cloud-associate' });
  assert.equal(one.body.vouchers.length, 1); assert.equal(one.body.vouchers[0].description, 'Test voucher.');
  assert.equal((await call('public/catalogue', 'GET', { origin: SITE, query: '?slug=test-cloud-associate-tst-c02' })).status, 404);
  assert.equal((await call('public/catalogue', 'GET', { origin: SITE, query: '?slug=../x' })).status, 404);
  const build = await call('public/catalogue', 'GET', { query: '?full=1&fresh=123' });
  assert.equal(build.status, 200);
  assert.equal(build.headers.get('cache-control'), 'no-store', 'website build data is never cached, so Publish sees the latest change');
  assert.equal(build.body.vouchers.find((v) => v.examCode === 'IMP-001').terms !== undefined, true, 'full data carries long texts');
  assert.equal(JSON.stringify([r.body, one.body, build.body]).includes('"region"'), false, 'the internal region note is never published (we sell worldwide)');
  const pre = await call('public/enquiry', 'OPTIONS', { origin: SITE });
  assert.equal(pre.status, 204); assert.match(pre.headers.get('access-control-allow-methods'), /POST/);
});

test('public enquiry endpoint is off by default: 410 Gone, nothing saved', async () => {
  delete process.env.PUBLIC_ENQUIRY_ENABLED;
  const r = await enquire({ name: 'Asha K', phone: '9876543210' });
  assert.equal(r.status, 410); assert.match(r.body.error, /WhatsApp/);
  assert.equal((await sql`SELECT count(*)::int AS n FROM enquiries`)[0].n, 0);
});

test('public enquiry (when re-enabled): validation, consent, honeypot, dedupe, price snapshot, rate limit', async () => {
  process.env.PUBLIC_ENQUIRY_ENABLED = '1';
  assert.equal((await enquire({ name: 'Asha', phone: '9876543210' }, { origin: 'https://evil.example' })).status, 403);
  const cases = [
    [{ name: '', phone: '9876543210' }, 'name'], [{ name: 'Asha K', phone: '12345' }, 'phone'], [{ name: 'Asha K', phone: '5876543210' }, 'phone'],
    [{ name: 'Asha K', phone: '9876543210', email: 'nope@' }, 'email'], [{ name: 'Asha K', phone: '9876543210', consent: false }, 'consent'],
    [{ name: 'Asha K', phone: '9876543210', service: 'payment' }, 'service'],
  ];
  for (const [b, field] of cases) { const r = await enquire(b); assert.equal(r.status, 400, JSON.stringify(b)); assert.equal(r.body.field, field); }
  const bot = await enquire({ name: 'Bot', phone: '9876543210', website: 'http://spam' });
  assert.equal(bot.status, 200); assert.equal((await sql`SELECT count(*)::int AS n FROM enquiries`)[0].n, 0, 'honeypot saves nothing');

  const ok = await enquire({ name: 'Asha K', phone: '+91 98765 43210', email: 'Asha@Example.com', voucher: 'test-cloud-associate', service: 'bundle', source: '/vouchers/test-cloud-associate' });
  assert.equal(ok.status, 201); assert.match(ok.body.ref, /^COD-[2-9A-HJKMNP-Z]{6}$/);
  const [e] = await sql`SELECT * FROM enquiries WHERE ref = ${ok.body.ref}`;
  assert.equal(e.phone, '919876543210'); assert.equal(e.email, 'asha@example.com'); assert.equal(e.certification, 'Test Cloud Associate'); assert.equal(e.exam_code, 'TST-C01');
  assert.equal(e.shown_price, '₹11,250 / $129'); assert.equal(e.status, 'new'); assert.equal(e.progress, 1);
  assert.equal(e.consent_text, 'I agree to receive exam voucher pricing, certification updates and consultation details on WhatsApp or email.');
  assert.ok(e.ip_hash && !e.ip_hash.includes('203.0.113'), 'only a salted hash of the network is kept');
  const twice = await enquire({ name: 'Asha K', phone: '9876543210', voucher: 'test-cloud-associate', service: 'bundle' });
  assert.equal(twice.body.ref, ok.body.ref, 'same person, voucher and service within a day: same reference');
  const other = await enquire({ name: 'Asha K', phone: '9876543210', certification: 'Something else' });
  assert.notEqual(other.body.ref, ok.body.ref);
  assert.equal((await sql`SELECT count(*)::int AS n FROM customers`)[0].n, 1, 'one customer per phone');
  // 5 per network per hour.
  for (let i = 0; i < 3; i++) assert.equal((await enquire({ name: `P ${i}`, phone: `98000000${10 + i}`, certification: 'x' })).status, 201);
  const lim = await enquire({ name: 'P 9', phone: '9800000099', certification: 'x' });
  assert.equal(lim.status, 429); assert.match(lim.body.error, /WhatsApp/);
  assert.equal((await enquire({ name: 'P 9', phone: '9800000099', certification: 'x' }, { ip: '198.51.100.7' })).status, 201, 'another network is not blocked');
});

test('CRM: metrics, status/assign/follow-up/progress/notes with history; converted only by an admin', async () => {
  assert.equal((await call('data/enquiries', 'GET')).status, 401);
  await admin('save_settings', { settings: { team: ['Ravi', 'Meera'], whatsapp: '+91 95091 00704', popupDelaySeconds: 20 } });
  const d = (await call('data/enquiries', 'GET', { cookie })).body;
  assert.equal(d.metrics.total, 6); assert.equal(d.metrics.new, 6); assert.equal(d.metrics.converted, 0); assert.equal(d.metrics.conversion, 0);
  assert.equal(d.metrics.topServices[0].label, 'Voucher + Preparation Support');
  assert.deepEqual(d.team, ['Ravi', 'Meera']);
  const e = d.enquiries.find((x) => x.exam_code === 'TST-C01');
  assert.equal((await crm('update', { id: e.id, update: { assigned_to: 'Stranger' } })).status, 400, 'assign only to team members');
  assert.equal((await crm('update', { id: e.id, update: { follow_up_on: '2027-02-30' } })).status, 400);
  assert.equal((await crm('update', { id: e.id, update: { status: 'paid' } })).status, 400);
  const u = await crm('update', { id: e.id, update: { status: 'converted', assigned_to: 'Ravi', follow_up_on: '2027-01-05', progress: 3, note: 'Quoted on WhatsApp.' } });
  assert.equal(u.status, 200); assert.deepEqual(u.body.changed.sort(), ['assigned_to', 'follow_up_on', 'progress', 'status']);
  const d2 = (await call('data/enquiries', 'GET', { cookie })).body;
  const e2 = d2.enquiries.find((x) => x.id === e.id);
  assert.equal(e2.status, 'converted'); assert.equal(e2.follow_up_on, '2027-01-05');
  assert.deepEqual(e2.history.map((h) => h.kind), ['created', 'status', 'assigned', 'follow_up', 'progress', 'note']);
  assert.match(e2.history.find((h) => h.kind === 'progress').detail, /Pricing Confirmed/);
  assert.equal(d2.metrics.converted, 1); assert.ok(Math.abs(d2.metrics.conversion - 1 / 6) < 1e-9);
  const cust = d2.customers.find((c) => c.phone === '919876543210');
  assert.equal(cust.enquiries, 2); assert.equal(cust.converted, true); assert.equal(cust.assigned_to, 'Ravi');
  assert.equal((await crm('customer_notes', { id: cust.id, notes: 'Prefers evening calls.' })).status, 200);
  const pub = (await call('public/catalogue', 'GET', { origin: SITE })).body;
  assert.equal(pub.settings.whatsapp, '919509100704'); assert.equal(pub.settings.popupDelaySeconds, 20);
});

test('USD from INR: live rate by default (cached, fallback source, last good rate), fixed rate, or entered per voucher', async () => {
  const { mockState } = await import('./mocks.mjs');
  const pubCat = async () => (await call('public/catalogue', 'GET', { origin: SITE })).body;
  // Live (default): today's rate, stored USD prices left out for vouchers with an INR price (the site converts).
  let pub = await pubCat();
  assert.equal(pub.settings.inrPerUsd, 93.53); assert.equal(pub.settings.usdConverted, true);
  const tc = pub.vouchers.find((v) => v.examCode === 'TST-C01');
  assert.deepEqual(tc.prices.map((p) => p.currency), ['INR'], 'stored USD price ignored while USD is calculated');
  // Cached for 6 hours: no second fetch.
  const calls = mockState.fxCalls.length;
  await pubCat(); assert.equal(mockState.fxCalls.length, calls);
  // Forced refresh with the first source down: second source used.
  mockState.fx.frankfurter = 'error';
  const r = await admin('refresh_fx');
  assert.equal(r.status, 200); assert.equal(r.body.fx.rate, 93.77); assert.equal(r.body.fx.source, 'ExchangeRate-API');
  // Both down: refresh reports it, the last good rate stays in use.
  mockState.fx.erapi = 'error';
  assert.equal((await admin('refresh_fx')).status, 502);
  assert.equal((await pubCat()).settings.inrPerUsd, 93.77);
  const L = (await call('data/vouchers', 'GET', { cookie })).body;
  assert.equal(L.fx.rate, 93.77); assert.equal(L.settings.usdMode, 'live');
  // A silly rate from a source is rejected.
  mockState.fx.frankfurter = 9999; mockState.fx.erapi = 'error';
  assert.equal((await admin('refresh_fx')).status, 502);
  mockState.fx.frankfurter = 93.53; mockState.fx.erapi = 93.77;
  // Fixed rate.
  assert.equal((await admin('save_settings', { settings: { inrPerUsd: 5 } })).status, 400);
  assert.equal((await admin('save_settings', { settings: { inrPerUsd: 'abc' } })).status, 400);
  assert.equal((await admin('save_settings', { settings: { usdMode: 'crypto' } })).status, 400);
  assert.equal((await admin('save_settings', { settings: { usdMode: 'fixed', inrPerUsd: 86.456 } })).status, 200);
  pub = await pubCat();
  assert.equal(pub.settings.inrPerUsd, 86.46); assert.equal(pub.settings.usdConverted, true);
  // Entered per voucher: stored USD prices published, rate only for gaps.
  assert.equal((await admin('save_settings', { settings: { usdMode: 'manual', inrPerUsd: 0 } })).status, 200);
  pub = await pubCat();
  assert.equal(pub.settings.usdConverted, false); assert.equal(pub.settings.inrPerUsd, 0);
  assert.deepEqual(pub.vouchers.find((v) => v.examCode === 'TST-C01').prices.map((p) => p.currency), ['INR', 'USD']);
  await admin('save_settings', { settings: { usdMode: 'live', inrPerUsd: 85 } });
  assert.equal(pub.vouchers.find((v) => v.slug === 'test-cloud-associate').popularRank, 1);
});

test('delete rules and publish without a deploy hook', async () => {
  const L = (await call('data/vouchers', 'GET', { cookie })).body;
  const v = L.vouchers.find((x) => x.slug === 'test-cloud-associate');
  const del = await admin('delete_voucher', { id: v.id });
  assert.equal(del.status, 409, 'vouchers with enquiries are not deleted by accident');
  assert.equal((await admin('delete_provider', { id: aws })).status, 409);
  const pub = await admin('publish');
  assert.equal(pub.status, 400); assert.match(pub.body.error, /SITE_DEPLOY_HOOK_URL/);
  assert.ok(L.publish.changedAt, 'changes are tracked for "publish"');
  assert.equal((await admin('drop_tables')).status, 400);
});

// Voucher catalogue admin. GET: vouchers (active and inactive) with prices, providers, categories, packages, settings
// and publish state. POST { action, ... }: see the handlers below. Every change marks the catalogue as changed; the
// website picks up prices within a minute, and "publish" rebuilds it so new pages and structured data follow.
import { usdInrRate } from '../../fx.js';
import { requireSession } from '../../auth.js';
import { db, ensureSchema } from '../../db.js';
import { fail, json, readJson, safe } from '../../http.js';
import { AVAILABILITY, CURRENCIES, SERVICES, cleanSettings, cleanVoucher, discount, freeSlug, getSettings, roundPrice, setPrices, slugify, touchCatalogue } from '../../vouchers.js';
import { COLUMNS, MAX_ROWS, commitImport, previewImport } from '../../voucherImport.js';

const id = (v) => (Number.isSafeInteger(Number(v)) && Number(v) > 0 ? Number(v) : null);
const str = (v, max) => (v == null || v === '' ? null : String(v).trim().slice(0, max) || null);

async function listing(sql) {
  const [vouchers, prices, providers, categories, packages, settings, state, enquiries] = await Promise.all([
    sql`SELECT v.*, p.name AS provider_name, c.name AS category_name FROM vouchers v JOIN cert_providers p ON p.id = v.provider_id LEFT JOIN cert_categories c ON c.id = v.category_id ORDER BY v.updated_at DESC`,
    sql`SELECT voucher_id, currency, original, selling, valid_until::text, updated_at FROM voucher_prices`,
    sql`SELECT p.*, (SELECT count(*)::int FROM vouchers v WHERE v.provider_id = p.id) AS vouchers FROM cert_providers p ORDER BY p.sort, p.name`,
    sql`SELECT c.*, (SELECT count(*)::int FROM vouchers v WHERE v.category_id = c.id) AS vouchers FROM cert_categories c ORDER BY c.sort, c.name`,
    sql`SELECT * FROM support_packages ORDER BY sort, name`,
    getSettings(sql),
    sql`SELECT key, value, updated_at FROM app_state WHERE key IN ('catalogue_changed', 'catalogue_published')`,
    sql`SELECT voucher_id, count(*)::int AS n FROM enquiries WHERE voucher_id IS NOT NULL GROUP BY voucher_id`,
  ]);
  const today = new Date().toISOString().slice(0, 10);
  const pr = new Map();
  for (const p of prices) {
    const o = p.original == null ? null : Number(p.original), s = Number(p.selling);
    const row = { currency: p.currency, original: o, selling: s, valid_until: p.valid_until, expired: Boolean(p.valid_until && p.valid_until < today), ...discount(o, s) };
    if (!pr.has(p.voucher_id)) pr.set(p.voucher_id, []);
    pr.get(p.voucher_id).push(row);
  }
  const enq = new Map(enquiries.map((e) => [e.voucher_id, e.n]));
  const st = Object.fromEntries(state.map((s) => [s.key, s.value]));
  return {
    vouchers: vouchers.map((v) => ({ ...v, prices: pr.get(v.id) || [], enquiries: enq.get(v.id) || 0 })),
    providers, categories, packages, settings,
    fx: await usdInrRate(sql).catch(() => null),
    publish: { changedAt: st.catalogue_changed || null, publishedAt: st.catalogue_published || null, hookConfigured: Boolean(process.env.SITE_DEPLOY_HOOK_URL) },
    options: { availability: AVAILABILITY, currencies: CURRENCIES, services: SERVICES, importColumns: COLUMNS.map(([field, header]) => ({ field, header })) },
  };
}

// name/slug/sort/active (+ website_url for providers) for providers and categories.
function cleanNamed(x, { url = false } = {}) {
  if (!x || typeof x !== 'object') return { error: 'Missing data.' };
  const name = str(x.name, 80);
  if (!name) return { error: 'Name is required (up to 80 characters).' };
  const slug = x.slug ? String(x.slug).trim() : slugify(name);
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 60) return { error: 'Slug: lowercase letters, digits and hyphens.' };
  const out = { name, slug, sort: Number.isInteger(Number(x.sort)) ? Number(x.sort) : 0, active: x.active !== false };
  if (url) {
    const u = str(x.website_url, 300);
    if (u) { try { const p = new URL(u); if (!/^https?:$/.test(p.protocol)) throw 0; } catch { return { error: 'Website must be a full http(s) URL.' }; } }
    out.website_url = u;
  }
  return { value: out };
}

function cleanPackage(x) {
  if (!x || typeof x !== 'object') return { error: 'Missing package.' };
  const name = str(x.name, 80);
  if (!name) return { error: 'Package name is required.' };
  if (!Object.hasOwn(SERVICES, x.service)) return { error: 'Pick which enquiry option the package belongs to.' };
  const inclusions = Array.isArray(x.inclusions) ? x.inclusions.map((s) => str(s, 120)).filter(Boolean) : [];
  if (inclusions.length > 30) return { error: 'Up to 30 inclusions.' };
  const slug = x.slug ? String(x.slug).trim() : slugify(name);
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return { error: 'Slug: lowercase letters, digits and hyphens.' };
  return { value: { name, slug, service: x.service, summary: str(x.summary, 400), inclusions, price_note: str(x.price_note, 200), sort: Number.isInteger(Number(x.sort)) ? Number(x.sort) : 0, active: x.active !== false } };
}

// Bulk pricing for the selected vouchers in one currency. Rows the change can't apply to are skipped with a reason.
//  discount_pct: selling = original × (1 − value/100)        (needs an original price)
//  selling_pct:  selling changes by value % (−10 = 10% cheaper), capped at the original price
//  original_pct: original changes by value %
export function bulkPrices(rows, { mode, value, currency }) {
  const v = Number(value);
  const out = [], skipped = [];
  for (const r of rows) {
    const p = r.prices.find((x) => x.currency === currency);
    if (!p) { skipped.push({ id: r.id, name: r.name, reason: `no ${currency} price` }); continue; }
    let original = p.original, selling = p.selling;
    if (mode === 'discount_pct') {
      if (original == null) { skipped.push({ id: r.id, name: r.name, reason: 'no original price' }); continue; }
      selling = roundPrice(original * (1 - v / 100), currency);
    } else if (mode === 'selling_pct') selling = roundPrice(selling * (1 + v / 100), currency);
    else if (mode === 'original_pct') {
      if (original == null) { skipped.push({ id: r.id, name: r.name, reason: 'no original price' }); continue; }
      original = roundPrice(original * (1 + v / 100), currency);
    }
    if (!(selling > 0)) { skipped.push({ id: r.id, name: r.name, reason: 'price would be 0 or less' }); continue; }
    if (original != null && selling > original) { skipped.push({ id: r.id, name: r.name, reason: `selling price ${selling} would be above the original ${original}` }); continue; }
    out.push({ id: r.id, name: r.name, currency, before: { original: p.original, selling: p.selling }, after: { original, selling, valid_until: p.valid_until } });
  }
  return { changes: out, skipped };
}

const ACTIONS = {
  async save_voucher(sql, b) {
    const vid = b.id == null ? null : id(b.id);
    if (b.id != null && !vid) return fail(400, 'Invalid voucher.');
    const c = cleanVoucher(b.voucher, { creating: !vid });
    if (c.error) return fail(400, c.error);
    const v = c.value;
    try {
      const result = await sql.begin(async (tx) => {
        let row;
        if (vid) {
          if (v.slug) { const [taken] = await tx`SELECT id FROM vouchers WHERE slug = ${v.slug} AND id <> ${vid}`; if (taken) return { error: `Slug ${v.slug} is used by another voucher.` }; }
          const set = Object.fromEntries(Object.entries(v).filter(([k, x]) => !(k === 'slug' && !x)));
          [row] = await tx`UPDATE vouchers SET ${tx({ ...set, updated_at: new Date() })} WHERE id = ${vid} RETURNING id, slug`;
          if (!row) return { error: 'Voucher not found.', status: 404 };
        } else {
          const slug = v.slug || await freeSlug(tx, v.name, { examCode: v.exam_code });
          if (v.slug) { const [taken] = await tx`SELECT id FROM vouchers WHERE slug = ${v.slug}`; if (taken) return { error: `Slug ${v.slug} is already used.` }; }
          [row] = await tx`INSERT INTO vouchers ${tx({ ...v, slug })} RETURNING id, slug`;
        }
        if (c.prices) await setPrices(tx, row.id, c.prices);
        await touchCatalogue(tx);
        return { row };
      });
      if (result.error) return fail(result.status || 400, result.error);
      return json({ ok: true, id: result.row.id, slug: result.row.slug });
    } catch (e) {
      if (e.code === '23505') return fail(409, 'This provider already has a voucher with that exam code.');
      if (e.code === '23503') return fail(400, 'Unknown provider or category.');
      throw e;
    }
  },
  // Deletes only vouchers no enquiry points to; otherwise deactivate (keeps the CRM history readable).
  async delete_voucher(sql, b) {
    const vid = id(b.id);
    if (!vid) return fail(400, 'Invalid voucher.');
    const [{ n }] = await sql`SELECT count(*)::int AS n FROM enquiries WHERE voucher_id = ${vid}`;
    if (n && !b.force) return fail(409, `${n} enquir${n === 1 ? 'y refers' : 'ies refer'} to this voucher. Deactivate it instead, or confirm deleting.`);
    const [row] = await sql`DELETE FROM vouchers WHERE id = ${vid} RETURNING id`;
    if (!row) return fail(404, 'Voucher not found.');
    await touchCatalogue(sql);
    return json({ ok: true });
  },
  async set_active(sql, b) {
    const ids = Array.isArray(b.ids) ? b.ids.map(id).filter(Boolean) : [];
    if (!ids.length || ids.length > 5000) return fail(400, 'Select vouchers first.');
    const patch = {};
    if ('active' in b) patch.active = b.active === true;
    if ('featured' in b) patch.featured = b.featured === true;
    if ('availability' in b) { if (!Object.hasOwn(AVAILABILITY, b.availability)) return fail(400, 'Unknown availability.'); patch.availability = b.availability; }
    if (!Object.keys(patch).length) return fail(400, 'Nothing to change.');
    const rows = await sql`UPDATE vouchers SET ${sql({ ...patch, updated_at: new Date() })} WHERE id = ANY(${ids}) RETURNING id`;
    await touchCatalogue(sql);
    return json({ ok: true, updated: rows.length });
  },
  // preview: true returns the before/after list without saving.
  async bulk_price(sql, b) {
    const ids = Array.isArray(b.ids) ? b.ids.map(id).filter(Boolean) : [];
    if (!ids.length || ids.length > 5000) return fail(400, 'Select vouchers first.');
    if (!CURRENCIES.includes(b.currency)) return fail(400, 'Pick a currency.');
    if (!['discount_pct', 'selling_pct', 'original_pct'].includes(b.mode)) return fail(400, 'Unknown change.');
    const v = Number(b.value);
    if (!Number.isFinite(v) || (b.mode === 'discount_pct' ? v < 0 || v >= 100 : v <= -100 || v > 1000)) return fail(400, b.mode === 'discount_pct' ? 'Discount: 0 to 99%.' : 'Change: more than −100%.');
    const vouchers = await sql`SELECT id, name FROM vouchers WHERE id = ANY(${ids})`;
    const prices = await sql`SELECT voucher_id, currency, original, selling, valid_until::text FROM voucher_prices WHERE voucher_id = ANY(${ids})`;
    const rows = vouchers.map((x) => ({ ...x, prices: prices.filter((p) => p.voucher_id === x.id).map((p) => ({ ...p, original: p.original == null ? null : Number(p.original), selling: Number(p.selling) })) }));
    const r = bulkPrices(rows, { mode: b.mode, value: v, currency: b.currency });
    if (b.preview) return json({ ok: true, preview: true, ...r });
    await sql.begin(async (tx) => {
      for (const c of r.changes) await tx`UPDATE voucher_prices SET original = ${c.after.original}, selling = ${c.after.selling}, updated_at = now() WHERE voucher_id = ${c.id} AND currency = ${c.currency}`;
      if (r.changes.length) { await tx`UPDATE vouchers SET updated_at = now() WHERE id = ANY(${r.changes.map((c) => c.id)})`; await touchCatalogue(tx); }
    });
    return json({ ok: true, updated: r.changes.length, skipped: r.skipped });
  },
  async import_preview(sql, b) {
    if (!Array.isArray(b.rows) || !b.rows.length) return fail(400, 'The file has no rows.');
    if (b.rows.length > MAX_ROWS) return fail(400, `Up to ${MAX_ROWS} rows per import.`);
    return json({ ok: true, ...(await previewImport(sql, b.rows)) });
  },
  async import_commit(sql, b) {
    if (!Array.isArray(b.rows) || !b.rows.length) return fail(400, 'The file has no rows.');
    if (b.rows.length > MAX_ROWS) return fail(400, `Up to ${MAX_ROWS} rows per import.`);
    return json({ ok: true, report: await commitImport(sql, b.rows, { updateExisting: b.updateExisting === true }) });
  },
  async save_provider(sql, b) { return saveNamed(sql, 'cert_providers', b, { url: true }); },
  async save_category(sql, b) { return saveNamed(sql, 'cert_categories', b); },
  async delete_provider(sql, b) {
    const pid = id(b.id); if (!pid) return fail(400, 'Invalid provider.');
    const [{ n }] = await sql`SELECT count(*)::int AS n FROM vouchers WHERE provider_id = ${pid}`;
    if (n) return fail(409, `${n} voucher(s) use this provider. Move or delete them first, or deactivate the provider.`);
    await sql`DELETE FROM cert_providers WHERE id = ${pid}`; await touchCatalogue(sql);
    return json({ ok: true });
  },
  async delete_category(sql, b) {
    const cid = id(b.id); if (!cid) return fail(400, 'Invalid category.');
    await sql`DELETE FROM cert_categories WHERE id = ${cid}`; await touchCatalogue(sql); // vouchers keep existing, uncategorised
    return json({ ok: true });
  },
  async save_package(sql, b) {
    const c = cleanPackage(b.package);
    if (c.error) return fail(400, c.error);
    const pid = b.id == null ? null : id(b.id);
    try {
      const [row] = pid
        ? await sql`UPDATE support_packages SET ${sql({ ...c.value, updated_at: new Date() })} WHERE id = ${pid} RETURNING id`
        : await sql`INSERT INTO support_packages ${sql(c.value)} RETURNING id`;
      if (!row) return fail(404, 'Package not found.');
      await touchCatalogue(sql);
      return json({ ok: true, id: row.id });
    } catch (e) { if (e.code === '23505') return fail(409, 'Another package has that slug.'); throw e; }
  },
  async delete_package(sql, b) {
    const pid = id(b.id); if (!pid) return fail(400, 'Invalid package.');
    await sql`DELETE FROM support_packages WHERE id = ${pid}`; await touchCatalogue(sql);
    return json({ ok: true });
  },
  async save_settings(sql, b) {
    const c = cleanSettings(b.settings);
    if (c.error) return fail(400, c.error);
    const next = { ...(await getSettings(sql)), ...c.value };
    await sql`INSERT INTO app_state (key, value, updated_at) VALUES ('voucher_settings', ${sql.json(next)}, now()) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()`;
    return json({ ok: true, settings: next });
  },
  // Fetch today's dollar rate now instead of waiting for the 6-hourly refresh.
  async refresh_fx(sql) {
    const fx = await usdInrRate(sql, { force: true });
    if (!fx || fx.stale) return fail(502, 'Could not fetch the exchange rate right now; the last good rate stays in use.');
    return json({ ok: true, fx });
  },
  // Rebuilds the website through its Vercel deploy hook (SITE_DEPLOY_HOOK_URL), so new voucher pages are created,
  // removed ones disappear and structured-data prices match. The URL stays on the server.
  async publish(sql) {
    const hook = process.env.SITE_DEPLOY_HOOK_URL;
    if (!hook) return fail(400, 'Publishing is not set up: create a Deploy Hook for the website project in Vercel (Settings → Git → Deploy Hooks, branch SEO_Updations) and save it as SITE_DEPLOY_HOOK_URL in this admin project.');
    let u; try { u = new URL(hook); } catch { return fail(500, 'SITE_DEPLOY_HOOK_URL is not a valid URL.'); }
    if (u.protocol !== 'https:' || u.hostname !== 'api.vercel.com') return fail(500, 'SITE_DEPLOY_HOOK_URL must be a https://api.vercel.com deploy hook.');
    const r = await fetch(u, { method: 'POST', signal: AbortSignal.timeout(15000) }).catch((e) => ({ ok: false, status: 0, statusText: e.message }));
    if (!r.ok) return fail(502, `Vercel did not start the build (${r.status || 'no answer'}). Try again in a minute.`);
    await sql`INSERT INTO app_state (key, value, updated_at) VALUES ('catalogue_published', to_jsonb(now()), now()) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()`;
    return json({ ok: true, detail: 'Website build started. New pages are live in about 2 minutes.' });
  },
};

async function saveNamed(sql, table, b, opts) {
  const c = cleanNamed(b.item, opts);
  if (c.error) return fail(400, c.error);
  const rid = b.id == null ? null : id(b.id);
  try {
    const [row] = rid
      ? await sql`UPDATE ${sql(table)} SET ${sql({ ...c.value, updated_at: new Date() })} WHERE id = ${rid} RETURNING id`
      : await sql`INSERT INTO ${sql(table)} ${sql(c.value)} RETURNING id`;
    if (!row) return fail(404, 'Not found.');
    await touchCatalogue(sql);
    return json({ ok: true, id: row.id });
  } catch (e) { if (e.code === '23505') return fail(409, 'That slug is already used.'); throw e; }
}

export const GET = safe(async (request) => {
  const s = await requireSession(request);
  if (s instanceof Response) return s;
  await ensureSchema();
  return json(await listing(db()));
});

export const POST = safe(async (request) => {
  const s = await requireSession(request, { write: true });
  if (s instanceof Response) return s;
  const body = await readJson(request, 4 * 1024 * 1024); // imports carry up to 2,000 rows
  if (typeof body.action !== 'string' || !Object.hasOwn(ACTIONS, body.action)) return fail(400, 'Unknown action.');
  await ensureSchema();
  return ACTIONS[body.action](db(), body);
});

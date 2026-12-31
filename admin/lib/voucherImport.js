// Bulk import of the voucher catalogue (CSV or Excel, parsed in the browser into rows of { header: value }).
// preview: checks every row and says what would happen; nothing is written.
// commit: checks again (the preview is not trusted) and applies. Existing vouchers are only changed when
// updateExisting is set, and a blank cell never clears a stored value.
import { AVAILABILITY, cleanPrice, cleanVoucher, freeSlug, slugify, touchCatalogue } from './vouchers.js';

export const MAX_ROWS = 2000;
export const COLUMNS = [
  // [field, header in the template, accepted aliases]
  ['provider', 'Provider', ['provider name', 'vendor']],
  ['category', 'Category', []],
  ['name', 'Certification Name', ['certification', 'name', 'voucher', 'title']],
  ['exam_code', 'Exam Code', ['code', 'exam']],
  ['description', 'Description', ['full description']],
  ['original', 'Original Price', ['original', 'mrp', 'list price']],
  ['selling', 'Selling Price', ['selling', 'price', 'our price', 'discounted price', 'cloudopsdesk price']],
  ['currency', 'Currency', []],
  ['region', 'Country', ['country/region', 'region', 'country applicability']],
  ['validity', 'Validity', ['voucher validity']],
  ['delivery', 'Delivery Timeline', ['delivery', 'delivery time']],
  ['availability', 'Availability', []],
  ['official_url', 'Product URL', ['official url', 'official certification url', 'url']],
  ['active', 'Active Status', ['active', 'status']],
  // optional extras
  ['short_description', 'Short Description', []],
  ['slug', 'Slug', []],
  ['featured', 'Featured', []],
  ['terms', 'Terms', ['terms and conditions']],
  ['refund', 'Refund Conditions', ['refund', 'refund policy']],
  ['valid_until', 'Price Valid Until', ['valid until', 'offer ends']],
];
const norm = (h) => String(h || '').toLowerCase().replace(/[*:]/g, '').replace(/\s+/g, ' ').trim();
const HEADER = new Map();
for (const [field, header, aliases] of COLUMNS) for (const h of [header, ...aliases]) HEADER.set(norm(h), field);

const AVAIL_WORDS = { available: 'available', 'in stock': 'available', confirmed: 'available', limited: 'limited', 'limited availability': 'limited', 'on request': 'on_request', 'on_request': 'on_request', request: 'on_request', unavailable: 'unavailable', 'temporarily unavailable': 'unavailable', 'out of stock': 'unavailable' };
const YES = new Set(['yes', 'y', 'true', '1', 'active']);
const NO = new Set(['no', 'n', 'false', '0', 'inactive']);

// Maps one sheet row to { fields, problems }.
export function mapRow(raw) {
  const f = {};
  const unknown = [];
  for (const [h, v] of Object.entries(raw || {})) {
    const field = HEADER.get(norm(h));
    if (!field) { if (String(v ?? '').trim()) unknown.push(h); continue; }
    const s = v == null ? '' : typeof v === 'number' ? v : String(v).trim();
    if (s !== '') f[field] = s;
  }
  return { f, unknown };
}

const bool = (v) => { const s = String(v).toLowerCase().trim(); return YES.has(s) ? true : NO.has(s) ? false : undefined; };

// Everything needed to resolve providers/categories/existing vouchers in one go.
async function lookups(sql) {
  const [providers, categories, vouchers, prices] = await Promise.all([
    sql`SELECT id, slug, name FROM cert_providers`,
    sql`SELECT id, slug, name FROM cert_categories`,
    sql`SELECT * FROM vouchers`,
    sql`SELECT voucher_id, currency, original, selling, valid_until::text FROM voucher_prices`,
  ]);
  const byName = (list) => { const m = new Map(); for (const x of list) { m.set(x.name.toLowerCase(), x); m.set(x.slug, x); } return m; };
  return { providers: byName(providers), categories: byName(categories), vouchers, prices };
}

const findVoucher = (L, providerId, f) => {
  if (f.slug) { const v = L.vouchers.find((x) => x.slug === f.slug); if (v) return v; }
  if (providerId && f.exam_code) return L.vouchers.find((x) => x.provider_id === providerId && x.exam_code?.toLowerCase() === String(f.exam_code).toLowerCase());
  if (providerId) return L.vouchers.find((x) => x.provider_id === providerId && !x.exam_code && x.name.toLowerCase() === String(f.name || '').toLowerCase());
  return undefined;
};

// Checks one row. Returns { action: create|update|unchanged|error, errors[], warnings[], changes[], voucher, price, ... }.
function checkRow(L, raw, seen) {
  const { f, unknown } = mapRow(raw);
  const errors = [], warnings = [];
  if (unknown.length) warnings.push(`Ignored column(s): ${unknown.join(', ')}`);
  if (!f.provider) errors.push('Provider is missing.');
  if (!f.name) errors.push('Certification Name is missing.');
  const provider = f.provider ? L.providers.get(String(f.provider).toLowerCase()) || L.providers.get(slugify(f.provider)) : null;
  if (f.provider && !provider) warnings.push(`New provider "${f.provider}" will be created.`);
  const category = f.category ? L.categories.get(String(f.category).toLowerCase()) || L.categories.get(slugify(f.category)) : null;
  if (f.category && !category) warnings.push(`New category "${f.category}" will be created.`);

  const v = {};
  for (const k of ['name', 'exam_code', 'description', 'short_description', 'region', 'validity', 'delivery', 'official_url', 'terms', 'refund', 'slug']) if (k in f) v[k] = String(f[k]);
  if ('availability' in f) {
    const a = AVAIL_WORDS[String(f.availability).toLowerCase()];
    if (!a) errors.push(`Availability "${f.availability}" is not one of: ${Object.values(AVAILABILITY).join(', ')}.`); else v.availability = a;
  }
  for (const k of ['active', 'featured']) if (k in f) {
    const b = bool(f[k]);
    if (b === undefined) errors.push(`${k === 'active' ? 'Active Status' : 'Featured'} "${f[k]}" must be Yes or No (or Active/Inactive).`); else v[k] = b;
  }
  const c = cleanVoucher({ ...v, provider_id: provider?.id || 1 }, {});
  if (c.error) errors.push(c.error);

  let price = null;
  const hasPrice = f.selling != null || f.original != null;
  if (hasPrice) {
    const currency = String(f.currency || '').toUpperCase();
    if (!currency) errors.push('Currency is missing (INR or USD) for the prices in this row.');
    else {
      if (f.selling == null) errors.push('Selling Price is missing (an original price alone cannot be shown).');
      const p = cleanPrice({ currency, original: f.original, selling: f.selling, valid_until: f.valid_until });
      if (p.error) { if (f.selling != null) errors.push(p.error); } else price = p.value;
    }
  } else if (f.currency) warnings.push('Currency given but no prices: the voucher will show "Request price".');

  const existing = provider ? findVoucher(L, provider.id, f) : undefined;
  const key = `${slugify(f.provider)}|${String(f.exam_code || f.slug || f.name || '').toLowerCase()}|${price?.currency || ''}`;
  if (seen.has(key)) errors.push(`Duplicate of row ${seen.get(key)} (same provider, exam code and currency).`);

  const changes = [];
  if (existing) {
    for (const [k, val] of Object.entries(c.value || {})) {
      if (k === 'provider_id' || k === 'slug' || val == null) continue;
      if (String(existing[k] ?? '') !== String(val)) changes.push(k);
    }
    if (category && existing.category_id !== category.id) changes.push('category');
    if (price) {
      const old = L.prices.find((p) => p.voucher_id === existing.id && p.currency === price.currency);
      if (!old || Number(old.selling) !== price.selling || num(old.original) !== price.original || (old.valid_until || null) !== price.valid_until) changes.push(`${price.currency} price`);
    }
  }
  const action = errors.length ? 'error' : !existing ? 'create' : changes.length ? 'update' : 'unchanged';
  return { action, errors, warnings, changes, f, voucher: c.value, price, provider, category, existing, key };
}
const num = (v) => (v == null ? null : Number(v));

export async function previewImport(sql, rows) {
  const L = await lookups(sql);
  const seen = new Map();
  const out = rows.map((raw, i) => {
    const r = checkRow(L, raw, seen);
    if (!r.errors.some((e) => e.startsWith('Duplicate'))) seen.set(r.key, i + 2);
    return { row: i + 2, action: r.action, name: r.f.name || null, provider: r.f.provider || null, examCode: r.f.exam_code || null,
      price: r.price, errors: r.errors, warnings: r.warnings, changes: r.changes, existingSlug: r.existing?.slug || null };
  });
  const count = (a) => out.filter((r) => r.action === a).length;
  return { rows: out, summary: { total: out.length, create: count('create'), update: count('update'), unchanged: count('unchanged'), error: count('error') } };
}

// Applies the import in one transaction. Returns the report: created, updated, skipped (unchanged, or existing when
// updateExisting is off) and failed rows with reasons.
export async function commitImport(sql, rows, { updateExisting = false } = {}) {
  return sql.begin(async (tx) => {
    const L = await lookups(tx);
    const seen = new Map();
    const report = { created: [], updated: [], skipped: [], failed: [] };
    const createdIds = new Set(); // vouchers created by this file: later rows (another currency) may add to them
    for (let i = 0; i < rows.length; i++) {
      const rowNo = i + 2;
      const r = checkRow(L, rows[i], seen);
      if (r.action === 'error') { report.failed.push({ row: rowNo, name: r.f.name || null, errors: r.errors }); continue; }
      seen.set(r.key, rowNo);
      if (r.action === 'unchanged') { report.skipped.push({ row: rowNo, name: r.f.name, reason: 'No changes' }); continue; }
      if (r.action === 'update' && !updateExisting && !createdIds.has(r.existing.id)) { report.skipped.push({ row: rowNo, name: r.f.name, reason: `Exists (${r.existing.slug}); updating existing vouchers was not selected` }); continue; }
      let provider = r.provider;
      if (!provider) {
        [provider] = await tx`INSERT INTO cert_providers (slug, name) VALUES (${slugify(r.f.provider) || `provider-${Date.now()}`}, ${String(r.f.provider).trim()})
          ON CONFLICT (slug) DO UPDATE SET slug = EXCLUDED.slug RETURNING id, slug, name`;
        L.providers.set(provider.name.toLowerCase(), provider); L.providers.set(provider.slug, provider);
      }
      let category = r.category;
      if (!category && r.f.category) {
        [category] = await tx`INSERT INTO cert_categories (slug, name) VALUES (${slugify(r.f.category)}, ${String(r.f.category).trim()})
          ON CONFLICT (slug) DO UPDATE SET slug = EXCLUDED.slug RETURNING id, slug, name`;
        L.categories.set(category.name.toLowerCase(), category); L.categories.set(category.slug, category);
      }
      const fields = Object.fromEntries(Object.entries(r.voucher).filter(([k, v]) => k !== 'provider_id' && k !== 'slug' && v != null));
      let id;
      if (r.existing && r.action === 'update') {
        id = r.existing.id;
        const set = { ...fields, ...(category ? { category_id: category.id } : {}), updated_at: new Date() };
        await tx`UPDATE vouchers SET ${tx(set)} WHERE id = ${id}`;
        report.updated.push({ row: rowNo, name: r.f.name, slug: r.existing.slug, changes: r.changes, ...(createdIds.has(id) ? { note: 'created by an earlier row in this file' } : {}) });
      } else {
        // A new provider can't have existing vouchers, but a row could match one created earlier in this file.
        const again = findVoucher(L, provider.id, r.f);
        if (again) { report.skipped.push({ row: rowNo, name: r.f.name, reason: `Same voucher as an earlier row (${again.slug})` }); continue; }
        const slug = r.voucher.slug && !L.vouchers.some((x) => x.slug === r.voucher.slug) ? r.voucher.slug : await freeSlug(tx, r.f.name, { examCode: r.f.exam_code });
        const [row] = await tx`INSERT INTO vouchers ${tx({ ...fields, slug, provider_id: provider.id, category_id: category?.id ?? null })} RETURNING *`;
        id = row.id;
        createdIds.add(id);
        L.vouchers.push(row);
        report.created.push({ row: rowNo, name: r.f.name, slug });
      }
      if (r.price) {
        await tx`INSERT INTO voucher_prices (voucher_id, currency, original, selling, valid_until, updated_at)
          VALUES (${id}, ${r.price.currency}, ${r.price.original}, ${r.price.selling}, ${r.price.valid_until}, now())
          ON CONFLICT (voucher_id, currency) DO UPDATE SET original = EXCLUDED.original, selling = EXCLUDED.selling, valid_until = EXCLUDED.valid_until, updated_at = now()`;
        L.prices = L.prices.filter((p) => !(p.voucher_id === id && p.currency === r.price.currency)).concat([{ voucher_id: id, ...r.price }]);
      }
    }
    if (report.created.length || report.updated.length) await touchCatalogue(tx);
    return report;
  });
}

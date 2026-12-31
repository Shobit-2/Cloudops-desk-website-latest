// Voucher marketplace: validation, pricing and the catalogue the public site reads.
// Prices only ever come from the admin (form, bulk edit or import). A discount is shown only when both prices are
// valid and the selling price is below the original; nothing is estimated.
import { usdRateFor } from './fx.js';
import { db, ensureSchema } from './db.js';
import { getCareers, publicCareers } from './careers.js';

export const CURRENCIES = ['INR', 'USD'];
export const AVAILABILITY = { available: 'Available', limited: 'Limited Availability', on_request: 'On Request', unavailable: 'Temporarily Unavailable' };
export const SERVICES = { voucher: 'Exam Voucher Only', preparation: 'Certification Preparation', bundle: 'Voucher + Preparation Support', custom: 'Customized Support' };

export const slugify = (s) => String(s || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
  .replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80).replace(/-+$/, '');

// INR in whole rupees, USD in cents.
export const roundPrice = (v, currency) => (currency === 'INR' ? Math.round(v) : Math.round(v * 100) / 100);

// { savings, discountPct } or nulls when the data can't support a discount. discountPct is rounded down to a whole
// percent so the badge never claims more than the real saving.
export function discount(original, selling) {
  const o = original == null ? null : Number(original);
  const s = selling == null ? null : Number(selling);
  if (!(o > 0) || !(s > 0) || !Number.isFinite(o) || !Number.isFinite(s) || s >= o) return { savings: null, discountPct: null };
  const savings = Math.round((o - s) * 100) / 100;
  const pct = Math.floor(((o - s) / o) * 100 + 1e-9);
  return { savings, discountPct: pct >= 1 ? pct : null };
}

// Parse a price cell: "₹12,500", "12500.00", "$150" -> number. '' / null -> null. Anything else -> NaN.
export function parsePrice(v) {
  if (v == null) return null;
  if (typeof v === 'number') return Number.isFinite(v) ? v : NaN;
  const s = String(v).trim().replace(/^(?:INR|USD|Rs\.?|₹|\$)\s*/i, '').replace(/,/g, '').trim();
  if (!s) return null;
  return /^\d+(\.\d{1,2})?$/.test(s) ? Number(s) : NaN;
}

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const realDate = (s) => DATE.test(s) && !Number.isNaN(Date.parse(`${s}T00:00:00Z`)) && new Date(`${s}T00:00:00Z`).toISOString().slice(0, 10) === s;

// Checks one price; returns { error } or { value: { currency, original, selling, valid_until } }.
export function cleanPrice(p) {
  if (!p || typeof p !== 'object') return { error: 'Missing price.' };
  const currency = String(p.currency || '').toUpperCase();
  if (!CURRENCIES.includes(currency)) return { error: `Currency must be ${CURRENCIES.join(' or ')}.` };
  const selling = parsePrice(p.selling);
  const original = parsePrice(p.original);
  if (selling == null) return { error: `${currency}: selling price is required.` };
  if (Number.isNaN(selling) || selling <= 0) return { error: `${currency}: selling price must be a number above 0.` };
  if (Number.isNaN(original) || (original != null && original <= 0)) return { error: `${currency}: original price must be a number above 0, or empty.` };
  if (original != null && selling > original) return { error: `${currency}: selling price ${selling} is above the original price ${original}.` };
  if (selling > 1e9 || (original ?? 0) > 1e9) return { error: `${currency}: price too large.` };
  const vu = p.valid_until ? String(p.valid_until).slice(0, 10) : null;
  if (vu && !realDate(vu)) return { error: `${currency}: "valid until" must be a real date (YYYY-MM-DD).` };
  return { value: { currency, original: original == null ? null : roundPrice(original, currency), selling: roundPrice(selling, currency), valid_until: vu } };
}

const text = (v, max, label) => {
  if (v == null || v === '') return { value: null };
  if (typeof v !== 'string' && typeof v !== 'number') return { error: `${label}: expected text.` };
  const s = String(v).trim();
  if (s.length > max) return { error: `${label}: up to ${max.toLocaleString('en')} characters.` };
  return { value: s || null };
};
const url = (v, label) => {
  if (v == null || v === '') return { value: null };
  let u; try { u = new URL(String(v).trim()); } catch { return { error: `${label} must be a full URL (https://…).` }; }
  if (!/^https?:$/.test(u.protocol) || String(v).length > 500) return { error: `${label} must be an http(s) URL.` };
  return { value: u.href };
};

const FIELDS = {
  name: (v) => (typeof v === 'string' && v.trim() && v.trim().length <= 160 ? { value: v.trim() } : { error: 'Certification name is required (up to 160 characters).' }),
  exam_code: (v) => {
    const t = text(v, 40, 'Exam code'); if (t.error || !t.value) return t;
    return /^[A-Za-z0-9][A-Za-z0-9 ._/()+-]*$/.test(t.value) ? t : { error: 'Exam code: letters, digits and - . _ / only.' };
  },
  short_description: (v) => text(v, 300, 'Short description'),
  description: (v) => text(v, 8000, 'Description'),
  region: (v) => text(v, 120, 'Country/region'),
  validity: (v) => text(v, 200, 'Validity'),
  delivery: (v) => text(v, 200, 'Delivery timeline'),
  terms: (v) => text(v, 4000, 'Terms and conditions'),
  refund: (v) => text(v, 2000, 'Refund conditions'),
  seo_title: (v) => text(v, 70, 'SEO title'),
  seo_description: (v) => text(v, 170, 'SEO description'),
  official_url: (v) => url(v, 'Official certification URL'),
  image_url: (v) => url(v, 'Image URL'),
  availability: (v) => (Object.hasOwn(AVAILABILITY, v) ? { value: v } : { error: 'Unknown availability.' }),
  featured: (v) => ({ value: v === true }),
  active: (v) => ({ value: v !== false }),
  provider_id: (v) => (Number.isSafeInteger(Number(v)) && Number(v) > 0 ? { value: Number(v) } : { error: 'Pick a provider.' }),
  category_id: (v) => (v == null || v === '' ? { value: null } : Number.isSafeInteger(Number(v)) && Number(v) > 0 ? { value: Number(v) } : { error: 'Unknown category.' }),
  slug: (v) => {
    if (v == null || v === '') return { value: null };
    const s = String(v).trim();
    return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s) && s.length <= 80 ? { value: s } : { error: 'Slug: lowercase letters, digits and hyphens.' };
  },
};

// Validates the fields that were sent. creating: name and provider are required.
export function cleanVoucher(v, { creating = false } = {}) {
  if (!v || typeof v !== 'object') return { error: 'Missing voucher.' };
  const out = {};
  for (const [k, check] of Object.entries(FIELDS)) {
    if (!(k in v) && !(creating && (k === 'name' || k === 'provider_id'))) continue;
    const r = check(v[k]);
    if (r.error) return { error: r.error };
    out[k] = r.value;
  }
  let prices;
  if ('prices' in v) {
    if (!Array.isArray(v.prices) || v.prices.length > CURRENCIES.length) return { error: 'Invalid prices.' };
    prices = [];
    for (const p of v.prices) {
      const r = cleanPrice(p);
      if (r.error) return { error: r.error };
      if (prices.some((x) => x.currency === r.value.currency)) return { error: `Two ${r.value.currency} prices.` };
      prices.push(r.value);
    }
  }
  return { value: out, prices };
}

// A free slug based on `base` (adds the exam code, then -2, -3 … if taken by another voucher).
export async function freeSlug(sql, base, { examCode, exceptId = 0 } = {}) {
  const tries = [slugify(base)];
  if (examCode) tries.push(slugify(`${base} ${examCode}`));
  for (const t of tries) {
    if (!t) continue;
    const [x] = await sql`SELECT id FROM vouchers WHERE slug = ${t} AND id <> ${exceptId}`;
    if (!x) return t;
  }
  const root = tries.at(-1) || 'voucher';
  for (let i = 2; i < 1000; i++) {
    const t = `${root}-${i}`;
    const [x] = await sql`SELECT id FROM vouchers WHERE slug = ${t} AND id <> ${exceptId}`;
    if (!x) return t;
  }
  throw new Error('No free slug');
}

export async function setPrices(sql, voucherId, prices) {
  const keep = prices.map((p) => p.currency);
  await sql`DELETE FROM voucher_prices WHERE voucher_id = ${voucherId} AND NOT (currency = ANY(${keep}))`;
  for (const p of prices) {
    await sql`INSERT INTO voucher_prices (voucher_id, currency, original, selling, valid_until, updated_at)
      VALUES (${voucherId}, ${p.currency}, ${p.original}, ${p.selling}, ${p.valid_until}, now())
      ON CONFLICT (voucher_id, currency) DO UPDATE SET original = EXCLUDED.original, selling = EXCLUDED.selling, valid_until = EXCLUDED.valid_until, updated_at = now()`;
  }
}

// Marks the catalogue as changed since the last publish to the website.
export const touchCatalogue = (sql) => sql`INSERT INTO app_state (key, value, updated_at) VALUES ('catalogue_changed', to_jsonb(now()), now())
  ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()`;

// ---- settings shown on the website (WhatsApp number, enquiry popup) ----
// usdMode: how USD prices are made. live = INR / today's exchange rate (lib/fx.js); fixed = INR / inrPerUsd;
// manual = USD prices entered per voucher (inrPerUsd only fills vouchers that have none, marked approx.; 0 = off).
export const USD_MODES = ['live', 'fixed', 'manual'];
export const SETTINGS_DEFAULT = { whatsapp: '919509100704', popupDelaySeconds: 0, usdMode: 'live', inrPerUsd: 85, team: [] };
export async function getSettings(sql = db()) {
  const [row] = await sql`SELECT value FROM app_state WHERE key = 'voucher_settings'`;
  return { ...SETTINGS_DEFAULT, ...(row?.value || {}) };
}
export function cleanSettings(s) {
  if (!s || typeof s !== 'object') return { error: 'Missing settings.' };
  const out = {};
  if ('whatsapp' in s) {
    const d = String(s.whatsapp || '').replace(/[\s()+-]/g, '');
    if (!/^[1-9]\d{7,14}$/.test(d)) return { error: 'WhatsApp number: digits with country code, e.g. 919876543210.' };
    out.whatsapp = d;
  }
  if ('popupDelaySeconds' in s) {
    const n = Number(s.popupDelaySeconds);
    if (!Number.isInteger(n) || n < 0 || n > 600) return { error: 'Popup delay: 0 (off) to 600 seconds.' };
    out.popupDelaySeconds = n;
  }
  if ('usdMode' in s) {
    if (!USD_MODES.includes(s.usdMode)) return { error: 'USD prices: live, fixed or manual.' };
    out.usdMode = s.usdMode;
  }
  if ('inrPerUsd' in s) {
    const n = Number(s.inrPerUsd);
    if (!Number.isFinite(n) || (n !== 0 && (n < 10 || n > 500))) return { error: 'Rupees per US dollar: 0 (off) or between 10 and 500.' };
    out.inrPerUsd = Math.round(n * 100) / 100;
  }
  if ('team' in s) {
    if (!Array.isArray(s.team) || s.team.length > 50) return { error: 'Team: up to 50 names.' };
    const team = [...new Set(s.team.map((t) => String(t || '').trim()).filter(Boolean))];
    if (team.some((t) => t.length > 60)) return { error: 'Team names: up to 60 characters.' };
    out.team = team;
  }
  return { value: out };
}

// ---- public catalogue ----
const num = (v) => (v == null ? null : Number(v));
function priceOut(p) {
  const original = num(p.original), selling = num(p.selling);
  return { currency: p.currency, original, selling, ...discount(original, selling), validUntil: p.valid_until || null };
}

// What the website shows: active vouchers with active providers, prices not past their date, packages and settings.
// full: include long texts (terms, refund, description) for the site build; the live listing leaves them out.
export async function publicCatalogue({ full = false, slug = null } = {}) {
  await ensureSchema();
  const sql = db();
  const today = new Date().toISOString().slice(0, 10);
  const [categories, providers, vouchers, prices, popular, packages, settings, careers] = await Promise.all([
    sql`SELECT slug, name FROM cert_categories WHERE active ORDER BY sort, name`,
    sql`SELECT slug, name, website_url FROM cert_providers WHERE active ORDER BY sort, name`,
    sql`SELECT v.*, p.slug AS provider_slug, p.name AS provider_name, c.slug AS category_slug, c.name AS category_name
        FROM vouchers v JOIN cert_providers p ON p.id = v.provider_id AND p.active
        LEFT JOIN cert_categories c ON c.id = v.category_id AND c.active
        WHERE v.active ${slug ? sql`AND v.slug = ${slug}` : sql``} ORDER BY v.name`,
    sql`SELECT voucher_id, currency, original, selling, valid_until::text FROM voucher_prices WHERE valid_until IS NULL OR valid_until >= ${today}`,
    // "Most popular" = enquiries in the last 90 days; only the rank is published, never the counts.
    sql`SELECT voucher_id, count(*)::int AS n FROM enquiries WHERE voucher_id IS NOT NULL AND created_at > now() - interval '90 days' GROUP BY voucher_id`,
    sql`SELECT slug, name, service, summary, inclusions, price_note FROM support_packages WHERE active ORDER BY sort, name`,
    getSettings(sql),
    slug ? null : getCareers(sql),
  ]);
  // live/fixed: USD is always INR / rate (worked out on the website), so stored USD prices are left out for vouchers
  // that have an INR price. manual: stored USD prices are published as entered.
  const { rate } = await usdRateFor(settings, sql);
  const converted = settings.usdMode !== 'manual';
  const withInr = new Set(prices.filter((p) => p.currency === 'INR').map((p) => p.voucher_id));
  const byVoucher = new Map();
  for (const p of prices) {
    if (converted && p.currency === 'USD' && withInr.has(p.voucher_id)) continue;
    if (!byVoucher.has(p.voucher_id)) byVoucher.set(p.voucher_id, []);
    byVoucher.get(p.voucher_id).push(priceOut(p));
  }
  const rank = new Map([...popular].sort((a, b) => b.n - a.n).map((r, i) => [r.voucher_id, i + 1]));
  const out = vouchers.map((v) => ({
    slug: v.slug, name: v.name, examCode: v.exam_code,
    provider: { slug: v.provider_slug, name: v.provider_name },
    category: v.category_slug ? { slug: v.category_slug, name: v.category_name } : null,
    shortDescription: v.short_description, region: v.region, validity: v.validity, delivery: v.delivery,
    availability: v.availability, featured: v.featured, imageUrl: v.image_url, officialUrl: v.official_url,
    prices: (byVoucher.get(v.id) || []).sort((a, b) => CURRENCIES.indexOf(a.currency) - CURRENCIES.indexOf(b.currency)),
    popularRank: rank.get(v.id) ?? null,
    createdAt: v.created_at, updatedAt: v.updated_at,
    ...(full || slug ? { description: v.description, terms: v.terms, refund: v.refund, seoTitle: v.seo_title, seoDescription: v.seo_description } : {}),
  }));
  return {
    generatedAt: new Date().toISOString(),
    settings: { whatsapp: settings.whatsapp, popupDelaySeconds: settings.popupDelaySeconds, inrPerUsd: rate, usdConverted: converted },
    categories, providers: providers.map((p) => ({ slug: p.slug, name: p.name, websiteUrl: p.website_url })),
    packages: packages.map((p) => ({ slug: p.slug, name: p.name, service: p.service, summary: p.summary, inclusions: p.inclusions, priceNote: p.price_note })),
    vouchers: out,
    // Job openings for /careers (the listing and the build; one voucher's page doesn't need them).
    ...(careers ? { careers: publicCareers(careers) } : {}),
  };
}

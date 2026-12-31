// Certification voucher catalogue. The admin (admin.cloudopsdesk.in) is the only source of vouchers and prices:
// - at build time scripts/prerender.mjs fetches the catalogue, renders /vouchers and every voucher page from it and
//   embeds the data the page needs (<script id="cod-catalogue">) so the browser starts from the same data;
// - in the browser the pages then fetch the live catalogue, so a price change shows within about a minute.
// Nothing here invents a price, discount or availability.
import { useEffect, useState } from 'react';
import { siteLinkGroups } from './siteLinks';

export type Currency = 'INR' | 'USD';
export type Availability = 'available' | 'limited' | 'on_request' | 'unavailable';
export type Service = 'voucher' | 'preparation' | 'bundle' | 'custom';

// converted: a USD price worked out here from the INR price (see withApproxUsd); approx: the same, but shown as an
// estimate ("≈") because the admin uses per-voucher USD prices. Neither is sent to search engines.
export interface VoucherPrice { currency: Currency; original: number | null; selling: number; savings: number | null; discountPct: number | null; validUntil: string | null; approx?: boolean; converted?: boolean }
export interface Voucher {
  slug: string; name: string; examCode: string | null;
  provider: { slug: string; name: string }; category: { slug: string; name: string } | null;
  shortDescription: string | null; region: string | null; validity: string | null; delivery: string | null;
  availability: Availability; featured: boolean; imageUrl: string | null; officialUrl: string | null;
  prices: VoucherPrice[]; popularRank: number | null; createdAt: string; updatedAt: string;
  description?: string | null; terms?: string | null; refund?: string | null; seoTitle?: string | null; seoDescription?: string | null;
}
export interface SupportPackage { slug: string; name: string; service: Service; summary: string | null; inclusions: string[]; priceNote: string | null }
export interface Catalogue {
  generatedAt: string;
  settings: { whatsapp: string; popupDelaySeconds: number; inrPerUsd?: number; usdConverted?: boolean };
  categories: { slug: string; name: string }[];
  providers: { slug: string; name: string; websiteUrl: string | null }[];
  packages: SupportPackage[];
  vouchers: Voucher[];
}

export const VOUCHER_API = (import.meta as unknown as { env?: Record<string, string | undefined> }).env?.VITE_VOUCHER_API || 'https://admin.cloudopsdesk.in/api/public';
export const DEFAULT_WHATSAPP = '919509100704';
export const AVAILABILITY_LABEL: Record<Availability, string> = { available: 'Available', limited: 'Limited Availability', on_request: 'On Request', unavailable: 'Temporarily Unavailable' };
export const SERVICE_LABEL: Record<Service, string> = { voucher: 'Exam Voucher Only', preparation: 'Certification Preparation', bundle: 'Voucher + Preparation Support', custom: 'Customized Support' };
export const DISCLAIMER = 'Displayed prices and discounts are indicative and subject to voucher availability, regional applicability, certification-provider terms and final confirmation by CloudOpsDesk. Contact our team for the latest quotation.';
// A voucher page goes to search engines only with a real description; shorter ones are shown but noindex.
export const MIN_INDEX_DESCRIPTION = 400;

export const EMPTY_CATALOGUE: Catalogue = { generatedAt: '', settings: { whatsapp: DEFAULT_WHATSAPP, popupDelaySeconds: 0 }, categories: [], providers: [], packages: [], vouchers: [] };

// Server (prerender): the full catalogue set on globalThis. Browser: the subset embedded in the page.
export function initialCatalogue(): Catalogue {
  const g = globalThis as unknown as { __COD_CATALOGUE__?: Catalogue };
  if (g.__COD_CATALOGUE__) return g.__COD_CATALOGUE__;
  if (typeof document !== 'undefined') {
    const el = document.getElementById('cod-catalogue');
    if (el?.textContent) {
      try { g.__COD_CATALOGUE__ = JSON.parse(el.textContent) as Catalogue; return g.__COD_CATALOGUE__; } catch { /* fall through */ }
    }
  }
  return EMPTY_CATALOGUE;
}

// USD prices for vouchers that only have an INR price: INR / the rupees-per-dollar rate from the admin (today's
// exchange rate, or a fixed one), rounded to whole dollars. When the admin calculates all USD prices this way
// (usdConverted) they are shown as normal prices; otherwise they are estimates marked "≈ … (approx.)".
// The discount % stays the INR one (the exact formula on real prices).
// Idempotent: vouchers that already have a USD price (real or estimated) are left alone. Rate 0 turns it off.
export const DEFAULT_INR_PER_USD = 85;
export function withApproxUsd(c: Catalogue): Catalogue {
  const rate = c.settings?.inrPerUsd ?? DEFAULT_INR_PER_USD;
  if (!(rate > 0)) return c;
  const conv = (n: number) => Math.max(1, Math.round(n / rate));
  return {
    ...c,
    vouchers: c.vouchers.map((v) => {
      const inr = v.prices.find((p) => p.currency === 'INR');
      if (!inr || v.prices.some((p) => p.currency === 'USD')) return v;
      const selling = conv(inr.selling);
      const original = inr.original != null && inr.original > inr.selling ? conv(inr.original) : null;
      const savings = original != null && original > selling ? original - selling : null;
      const usd: VoucherPrice = { currency: 'USD', original: savings != null ? original : null, selling, savings, discountPct: savings != null ? inr.discountPct : null, validUntil: inr.validUntil, converted: true, ...(c.settings?.usdConverted ? {} : { approx: true }) };
      return { ...v, prices: [...v.prices, usd] };
    }),
  };
}

export const isIndexable = (v: Voucher) => (v.description || '').trim().length >= MIN_INDEX_DESCRIPTION;

// Related: same category first, then same provider; featured and popular ahead; stable order by name.
export function relatedVouchers(v: Voucher, all: Voucher[], n = 6): Voucher[] {
  const score = (x: Voucher) => (x.category?.slug && x.category.slug === v.category?.slug ? 2 : 0) + (x.provider.slug === v.provider.slug ? 1 : 0);
  return all.filter((x) => x.slug !== v.slug && score(x) > 0)
    .sort((a, b) => score(b) - score(a) || Number(b.featured) - Number(a.featured) || (a.popularRank ?? 1e9) - (b.popularRank ?? 1e9) || a.name.localeCompare(b.name))
    .slice(0, n);
}

// Our own certification preparation page for a voucher, if there is one (matched on exam code or all words of its
// name), from the Certifications links in data/siteLinks.ts. Voucher pages link to it; it links back to the voucher.
const STOP = new Set(['certification', 'training', 'the', 'and', 'of', 'kubernetes']);
const words = (s: string) => s.toLowerCase().replace(/[^a-z0-9-]+/g, ' ').split(' ').filter((w) => w && !STOP.has(w));
export function prepPageFor(v: Voucher): { label: string; path: string } | null {
  const name = new Set(words(`${v.name} ${v.examCode || ''}`));
  const certs = (siteLinkGroups.find((g) => g.hub === '/certification-guidance')?.links || []).filter((l) => !['/certification-guidance', '/certification-support', '/vouchers'].includes(l.path));
  return certs.find((l) => (v.examCode && l.label.toUpperCase().includes(v.examCode.toUpperCase())) || words(l.label).every((w) => name.has(w))) || null;
}

// Social preview and product image for a voucher, generated at build time by scripts/voucher-images.mjs.
// The file name carries a hash of what the image shows, so a renamed voucher gets a fresh image (and fresh caches).
// No price on the image: prices change without a rebuild, the image would go stale.
export const VOUCHER_IMAGE_VERSION = 1;
export function voucherImagePath(v: Pick<Voucher, 'slug' | 'name' | 'examCode' | 'provider' | 'category'>) {
  const key = JSON.stringify([VOUCHER_IMAGE_VERSION, v.name, v.examCode, v.provider.name, v.category?.name || null]);
  let h = 0x811c9dc5;
  for (let i = 0; i < key.length; i++) { h ^= key.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return `/vouchers/img/${v.slug}-${h.toString(16).padStart(8, '0')}.png`;
}

// What prerender embeds for a route: the listing for /vouchers; the voucher, its related vouchers and the packages
// for a voucher page; for a certification preparation page, the vouchers that match it (shown as a link box).
// Long texts are left out except for the voucher page's own voucher.
export function catalogueFor(path: string, full: Catalogue): Catalogue {
  const strip = ({ description, terms, refund, seoTitle, seoDescription, ...rest }: Voucher) => rest as Voucher; // eslint-disable-line @typescript-eslint/no-unused-vars
  if (path === '/vouchers') return withApproxUsd({ ...full, vouchers: full.vouchers.map(strip) });
  if (!path.startsWith('/vouchers/')) return withApproxUsd({ ...full, packages: [], vouchers: full.vouchers.filter((v) => prepPageFor(v)?.path === path).map(strip) });
  const slug = path.replace(/^\/vouchers\//, '');
  const v = full.vouchers.find((x) => x.slug === slug);
  if (!v) return { ...full, vouchers: [] };
  return withApproxUsd({ ...full, vouchers: [v, ...relatedVouchers(v, full.vouchers).map(strip)] });
}

// ---- live data ----
async function fetchJson<T>(url: string): Promise<T> {
  const r = await fetch(url, { headers: { accept: 'application/json' } });
  if (!r.ok) throw Object.assign(new Error(`HTTP ${r.status}`), { status: r.status });
  return r.json() as Promise<T>;
}

// Starts from the embedded data, then replaces it with the live catalogue. A failed refresh keeps the embedded data.
export function useLiveCatalogue(): { catalogue: Catalogue; live: boolean } {
  // catalogueFor: the server holds the full catalogue, the browser the embedded subset; both render the same subset.
  const [state, setState] = useState(() => ({ catalogue: catalogueFor('/vouchers', initialCatalogue()), live: false }));
  useEffect(() => {
    let off = false;
    fetchJson<Catalogue>(`${VOUCHER_API}/catalogue`).then((c) => { if (!off) setState({ catalogue: withApproxUsd(c), live: true }); }, () => {});
    return () => { off = true; };
  }, []);
  return state;
}

// One voucher with its long texts, live. status: 'ok' | 'loading' | 'missing'.
// all: every voucher (for the enquiry form's certification list) once the live listing has loaded.
export function useLiveVoucher(slug: string): { catalogue: Catalogue; voucher: Voucher | null; all: Voucher[] | null; status: 'ok' | 'loading' | 'missing' } {
  const [state, setState] = useState(() => {
    const c = catalogueFor(`/vouchers/${slug}`, initialCatalogue());
    const v = c.vouchers.find((x) => x.slug === slug) || null;
    return { catalogue: c, voucher: v, all: null as Voucher[] | null, status: (v ? 'ok' : 'loading') as 'ok' | 'loading' | 'missing' };
  });
  useEffect(() => {
    let off = false;
    const base = initialCatalogue();
    Promise.all([fetchJson<Catalogue>(`${VOUCHER_API}/catalogue?slug=${encodeURIComponent(slug)}`), fetchJson<Catalogue>(`${VOUCHER_API}/catalogue`).catch(() => null)]).then(([one, list]) => {
      if (off) return;
      const v = one.vouchers[0] || null;
      const all = list?.vouchers || base.vouchers;
      // The voucher shown comes from the converted catalogue, so it carries the calculated USD price.
      const cat = withApproxUsd({ ...(list || one), vouchers: v ? [v, ...relatedVouchers(v, all)] : [] });
      setState({ catalogue: cat, voucher: v ? cat.vouchers[0] : null, all: list?.vouchers || null, status: v ? 'ok' : 'missing' });
    }, (e: { status?: number }) => { if (!off) setState((s) => (e.status === 404 ? { ...s, voucher: null, status: 'missing' } : s.voucher ? s : { ...s, status: 'missing' })); });
    return () => { off = true; };
  }, [slug]);
  return state;
}

// ---- formatting and pricing ----
export const money = (v: number | null | undefined, c: Currency) => (v == null ? '' : `${c === 'INR' ? '₹' : '$'}${v.toLocaleString(c === 'INR' ? 'en-IN' : 'en-US', { maximumFractionDigits: 2, minimumFractionDigits: Number.isInteger(v) ? 0 : 2 })}`);

// The price to show for a currency, falling back to the other currency when the voucher has no price in it.
// "₹8,075", or "≈ $95" for an estimate.
export const priceText = (p: VoucherPrice, v: number | null = p.selling) => `${p.approx ? '≈ ' : ''}${money(v, p.currency)}`;

export const priceFor = (v: Voucher, c: Currency): VoucherPrice | null => v.prices.find((p) => p.currency === c) || v.prices[0] || null;

export const examLabel = (v: Voucher) => `${v.name}${v.examCode ? ` (${v.examCode})` : ''}`;

export function voucherTitle(v: Voucher) {
  if (v.seoTitle) return v.seoTitle;
  const tries = [`${examLabel(v)} Exam Voucher | CloudOpsDesk`, `${examLabel(v)} Exam Voucher`, `${v.name} Exam Voucher`, `${v.name} Voucher`];
  return tries.find((t) => t.length <= 60) || tries[tries.length - 1].slice(0, 60);
}
export function voucherDescription(v: Voucher) {
  if (v.seoDescription) return v.seoDescription;
  const d = `Get the ${examLabel(v)} exam voucher at a discounted price from CloudOpsDesk, with help booking your exam and optional preparation support. Ask for today's price.`;
  if (d.length <= 160) return d;
  const s = `Get the ${examLabel(v)} exam voucher at a discounted price from CloudOpsDesk, with exam booking help.`;
  return s.length <= 160 ? s : `${s.slice(0, 157)}…`;
}

// WhatsApp click-to-chat (official wa.me link). The visitor reviews the message and sends it themselves.
export function whatsappUrl(number: string, o: { voucher?: Voucher | null; currency?: Currency; service?: Service | null; callback?: boolean; note?: string } = {}) {
  const lines = ['Hello CloudOpsDesk,', ''];
  if (o.voucher) {
    lines.push(`I am interested in the ${examLabel(o.voucher)} voucher.`);
    const p = priceFor(o.voucher, o.currency || 'INR');
    if (p) lines.push(`Price shown on your website: ${priceText(p)}${p.approx ? ' (approx. USD)' : ''}.`);
  } else lines.push(o.note || 'I am interested in an IT certification exam voucher.');
  if (o.service) lines.push(`Support needed: ${SERVICE_LABEL[o.service]}.`);
  if (o.callback) lines.push('Please call me back on this number.');
  lines.push('', 'Please share the latest discounted price, availability and certification support details.');
  return `https://wa.me/${number || DEFAULT_WHATSAPP}?text=${encodeURIComponent(lines.join('\n'))}`;
}

// Product structured data only when there is a real selling price; availability only when it is a firm state.
export function productSchema(v: Voucher, url: string) {
  const p = priceFor(v, 'INR');
  if (!p) return null;
  const availability = { available: 'https://schema.org/InStock', limited: 'https://schema.org/LimitedAvailability', unavailable: 'https://schema.org/OutOfStock' }[v.availability as 'available' | 'limited' | 'unavailable'];
  return {
    '@context': 'https://schema.org', '@type': 'Product',
    image: v.imageUrl || `https://cloudopsdesk.in${voucherImagePath(v)}`,
    name: `${examLabel(v)} Exam Voucher`,
    description: v.shortDescription || voucherDescription(v),
    ...(v.examCode ? { sku: v.examCode, mpn: v.examCode } : {}),
    brand: { '@type': 'Brand', name: v.provider.name },
    category: v.category?.name || 'IT certification exam voucher',
    url,
    offers: v.prices.filter((x) => !x.approx && !x.converted).map((x) => ({
      '@type': 'Offer', url, priceCurrency: x.currency, price: x.selling.toFixed(2),
      ...(x.validUntil ? { priceValidUntil: x.validUntil } : {}),
      ...(availability ? { availability } : {}),
      seller: { '@type': 'Organization', name: 'CloudOpsDesk', url: 'https://cloudopsdesk.in' },
    })),
  };
}

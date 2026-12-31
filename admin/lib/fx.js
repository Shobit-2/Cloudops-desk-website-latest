// Today's US dollar -> Indian rupee rate, for USD prices calculated from INR.
// Free sources with no API key and no cost: Frankfurter (European Central Bank reference rates, updated each working
// day) and, if that fails, open.er-api.com (ExchangeRate-API open access, updated daily). Fetched server-side at most
// every 6 hours and kept in app_state; if both fail, the last good rate stays in use.
import { db } from './db.js';

const KEY = 'fx_usd_inr';
const MAX_AGE_MS = 6 * 3600 * 1000;
const SOURCES = [
  { name: 'European Central Bank (via Frankfurter)', url: 'https://api.frankfurter.dev/v1/latest?base=USD&symbols=INR', read: (j) => ({ rate: j?.rates?.INR, date: j?.date }) },
  { name: 'ExchangeRate-API', url: 'https://open.er-api.com/v6/latest/USD', read: (j) => ({ rate: j?.result === 'success' ? j?.rates?.INR : null, date: j?.time_last_update_utc ? new Date(j.time_last_update_utc).toISOString().slice(0, 10) : null }) },
];
const sane = (r) => typeof r === 'number' && Number.isFinite(r) && r >= 40 && r <= 250;

export async function fetchUsdInr() {
  for (const s of SOURCES) {
    try {
      const r = await fetch(s.url, { signal: AbortSignal.timeout(3000), headers: { accept: 'application/json' } });
      if (!r.ok) continue;
      const { rate, date } = s.read(await r.json());
      if (sane(rate)) return { rate: Math.round(rate * 100) / 100, date: date || null, source: s.name, fetchedAt: new Date().toISOString() };
    } catch { /* try the next source */ }
  }
  return null;
}

// { rate, date, source, fetchedAt, stale } or null when no rate has ever been fetched.
export async function usdInrRate(sql = db(), { force = false } = {}) {
  const [row] = await sql`SELECT value FROM app_state WHERE key = ${KEY}`;
  const stored = row?.value || null;
  if (!force && stored && Date.now() - new Date(stored.fetchedAt).getTime() < MAX_AGE_MS) return { ...stored, stale: false };
  const fresh = await fetchUsdInr();
  if (fresh) {
    await sql`INSERT INTO app_state (key, value, updated_at) VALUES (${KEY}, ${sql.json(fresh)}, now()) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()`;
    return { ...fresh, stale: false };
  }
  if (stored) console.error('[admin] fx: rate sources failed; using the last good rate');
  return stored ? { ...stored, stale: true } : null;
}

// The rate the website uses for USD prices, per the usdMode setting:
//   live   - today's rate (falls back to the fixed rate if no rate could ever be fetched)
//   fixed  - the fixed rate set in the admin
//   manual - USD prices entered per voucher; the fixed rate only fills vouchers with no USD price ("approx.")
export async function usdRateFor(settings, sql = db()) {
  if (settings.usdMode === 'live') {
    const fx = await usdInrRate(sql).catch(() => null);
    if (fx) return { rate: fx.rate, fx };
  }
  return { rate: settings.inrPerUsd, fx: null };
}

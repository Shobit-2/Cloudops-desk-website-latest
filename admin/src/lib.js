// API client and formatting helpers. The CSRF token is kept in memory only.
let csrf = null;
export const setCsrf = (t) => { csrf = t; };

export class HttpError extends Error {
  constructor(status, message, body) { super(message); this.status = status; this.body = body; }
}

export async function api(path, opts = {}, retried = false) {
  const { method = 'GET', body } = opts;
  const r = await fetch(path, {
    method,
    credentials: 'same-origin',
    cache: 'no-store',
    headers: { ...(body ? { 'content-type': 'application/json' } : {}), ...(method !== 'GET' && csrf ? { 'x-csrf-token': csrf } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const j = await r.json().catch(() => ({}));
  if (r.status === 401 && path !== '/api/auth/login') window.dispatchEvent(new Event('admin:signed-out'));
  // Signing in from another tab replaces the session (and its CSRF token): fetch the current token and retry once.
  if (r.status === 403 && /CSRF/.test(j.error || '') && !retried && method !== 'GET') {
    const me = await fetch('/api/auth/me', { credentials: 'same-origin', cache: 'no-store' }).then((x) => x.json()).catch(() => ({}));
    if (me.csrf && me.csrf !== csrf) { csrf = me.csrf; return api(path, opts, true); }
  }
  if (!r.ok) throw new HttpError(r.status, j.error || `HTTP ${r.status}`, j);
  return j;
}

// Page state kept in the address after the route (#/search?tab=queries&country=ind), so refresh, Back and shared
// links keep filters and tabs. replaceState does not fire hashchange, so the page is not reloaded.
export const hashParams = () => new URLSearchParams(window.location.hash.split('?')[1] || '');
export function setHashParams(updates) {
  const [route] = window.location.hash.split('?');
  const q = hashParams();
  for (const [k, v] of Object.entries(updates)) { if (v) q.set(k, v); else q.delete(k); }
  const qs = q.toString();
  window.history.replaceState(window.history.state, '', `${route || '#/'}${qs ? `?${qs}` : ''}`);
}

// null/undefined means "unavailable" and is shown as an en dash, never as 0.
const nf = new Intl.NumberFormat('en-IN');
export const num = (v) => (v == null || Number.isNaN(v) ? '–' : nf.format(Math.round(v)));
export const pct = (v, d = 1) => (v == null || Number.isNaN(v) ? '–' : `${(v * 100).toFixed(d)}%`);
export const pos = (v) => (v == null ? '–' : Number(v).toFixed(1));
export const date = (v) => (v ? new Date(v).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '–');
export const dateTime = (v) => (v ? new Date(v).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '–');
export const shortDay = (iso) => (String(iso).length > 10
  ? new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
  : new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' }));
export const ago = (v) => {
  if (!v) return 'never';
  const m = Math.round((Date.now() - new Date(v).getTime()) / 60000);
  if (m < 2) return 'just now';
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 48) return `${h} h ago`;
  return `${Math.round(h / 24)} days ago`;
};
export const path = (u) => { try { const p = new URL(u).pathname; return p || '/'; } catch { return u; } };

// Relative change. Returns null when there is no comparable previous value.
export const change = (cur, prev) => (cur == null || prev == null || prev === 0 ? null : (cur - prev) / prev);

export function toCsv(columns, rows) {
  const esc = (v) => {
    // Averages such as position come from SQL with full float precision; 4 decimals keeps CTR fractions exact enough.
    if (typeof v === 'number' && !Number.isInteger(v)) v = Math.round(v * 1e4) / 1e4;
    const s = v == null ? '' : String(v);
    // Prefix text that starts with formula characters so spreadsheets don't execute it. Plain numbers such as -0.25
    // are left alone so they stay numbers (audit COD-038).
    const safe = typeof v !== 'number' && !/^-?\d+(\.\d+)?$/.test(s) && /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
    return /[",\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
  };
  // Leading BOM so Excel reads the file as UTF-8 (non-English searches stay readable).
  return '\uFEFF' + [columns.map((c) => esc(c.label)).join(','), ...rows.map((r) => columns.map((c) => esc(c.csv ? c.csv(r) : r[c.key])).join(','))].join('\n');
}

export function download(name, text) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

// Search Console reports countries as ISO 3166 alpha-3; browsers name countries from alpha-2.
const A3 = { ind: 'IN', usa: 'US', gbr: 'GB', can: 'CA', aus: 'AU', are: 'AE', sau: 'SA', qat: 'QA', kwt: 'KW', omn: 'OM', bhr: 'BH', sgp: 'SG', mys: 'MY', deu: 'DE', fra: 'FR', nld: 'NL', irl: 'IE', bel: 'BE', che: 'CH', swe: 'SE', nor: 'NO', dnk: 'DK', fin: 'FI', pol: 'PL', esp: 'ES', ita: 'IT', prt: 'PT', nzl: 'NZ', zaf: 'ZA', nga: 'NG', ken: 'KE', egy: 'EG', pak: 'PK', bgd: 'BD', lka: 'LK', npl: 'NP', phl: 'PH', idn: 'ID', tha: 'TH', vnm: 'VN', jpn: 'JP', kor: 'KR', chn: 'CN', hkg: 'HK', twn: 'TW', bra: 'BR', mex: 'MX', arg: 'AR', tur: 'TR', isr: 'IL', rus: 'RU', ukr: 'UA' };
let regionNames;
export const countryName = (code) => {
  if (!code || code === 'zzz') return 'Unknown';
  try { regionNames ||= new Intl.DisplayNames(['en'], { type: 'region' }); return A3[code] ? regionNames.of(A3[code]) : code.toUpperCase(); } catch { return code.toUpperCase(); }
};
export const deviceName = (d) => ({ DESKTOP: 'Desktop', MOBILE: 'Mobile', TABLET: 'Tablet' })[d] || d;

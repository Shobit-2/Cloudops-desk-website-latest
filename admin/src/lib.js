// API client and formatting helpers. The CSRF token is kept in memory only.
let csrf = null;
export const setCsrf = (t) => { csrf = t; };

export class HttpError extends Error {
  constructor(status, message, body) { super(message); this.status = status; this.body = body; }
}

export async function api(path, { method = 'GET', body } = {}) {
  const r = await fetch(path, {
    method,
    credentials: 'same-origin',
    cache: 'no-store',
    headers: { ...(body ? { 'content-type': 'application/json' } : {}), ...(method !== 'GET' && csrf ? { 'x-csrf-token': csrf } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const j = await r.json().catch(() => ({}));
  if (r.status === 401 && path !== '/api/auth/login') window.dispatchEvent(new Event('admin:signed-out'));
  if (!r.ok) throw new HttpError(r.status, j.error || `HTTP ${r.status}`, j);
  return j;
}

// null/undefined means "unavailable" and is shown as an en dash, never as 0.
const nf = new Intl.NumberFormat('en-IN');
export const num = (v) => (v == null || Number.isNaN(v) ? '–' : nf.format(Math.round(v)));
export const pct = (v, d = 1) => (v == null || Number.isNaN(v) ? '–' : `${(v * 100).toFixed(d)}%`);
export const pos = (v) => (v == null ? '–' : Number(v).toFixed(1));
export const date = (v) => (v ? new Date(v).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '–');
export const dateTime = (v) => (v ? new Date(v).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '–');
export const shortDay = (iso) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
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
    const s = v == null ? '' : String(v);
    // Prefix cells that start with formula characters so spreadsheets don't execute them.
    const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
    return /[",\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
  };
  return [columns.map((c) => esc(c.label)).join(','), ...rows.map((r) => columns.map((c) => esc(c.csv ? c.csv(r) : r[c.key])).join(','))].join('\n');
}

export function download(name, text) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

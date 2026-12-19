export const isoDay = (d) => new Date(d).toISOString().slice(0, 10);
export const addDays = (d, n) => isoDay(new Date(new Date(d).getTime() + n * 864e5));
export const today = () => isoDay(Date.now());
// A real calendar day in YYYY-MM-DD: Date.parse accepts 2026-02-31 and rolls it over to March (audit SEC-03).
export const isRealDate = (s) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s)
  && !Number.isNaN(Date.parse(`${s}T00:00:00Z`)) && new Date(`${s}T00:00:00Z`).toISOString().slice(0, 10) === s;

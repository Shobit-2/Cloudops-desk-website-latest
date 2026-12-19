export const isoDay = (d) => new Date(d).toISOString().slice(0, 10);
export const addDays = (d, n) => isoDay(new Date(new Date(d).getTime() + n * 864e5));
export const today = () => isoDay(Date.now());

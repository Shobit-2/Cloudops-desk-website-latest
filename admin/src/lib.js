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
// Every ISO 3166-1 country (plus Kosovo, XKK), as 'alpha3' + 'alpha2' pairs.
const A3 = Object.fromEntries((
  'afgAF alaAX albAL dzaDZ asmAS andAD agoAO aiaAI ataAQ atgAG argAR armAM abwAW ausAU autAT azeAZ bhsBS bhrBH bgdBD brbBB blrBY belBE blzBZ benBJ '+
  'bmuBM btnBT bolBO besBQ bihBA bwaBW bvtBV braBR iotIO brnBN bgrBG bfaBF bdiBI cpvCV khmKH cmrCM canCA cymKY cafCF tcdTD chlCL chnCN cxrCX cckCC '+
  'colCO comKM cogCG codCD cokCK criCR civCI hrvHR cubCU cuwCW cypCY czeCZ dnkDK djiDJ dmaDM domDO ecuEC egyEG slvSV gnqGQ eriER estEE swzSZ ethET '+
  'flkFK froFO fjiFJ finFI fraFR gufGF pyfPF atfTF gabGA gmbGM geoGE deuDE ghaGH gibGI grcGR grlGL grdGD glpGP gumGU gtmGT ggyGG ginGN gnbGW guyGY '+
  'htiHT hmdHM vatVA hndHN hkgHK hunHU islIS indIN idnID irnIR irqIQ irlIE imnIM isrIL itaIT jamJM jpnJP jeyJE jorJO kazKZ kenKE kirKI prkKP korKR '+
  'kwtKW kgzKG laoLA lvaLV lbnLB lsoLS lbrLR lbyLY lieLI ltuLT luxLU macMO mdgMG mwiMW mysMY mdvMV mliML mltMT mhlMH mtqMQ mrtMR musMU mytYT mexMX '+
  'fsmFM mdaMD mcoMC mngMN mneME msrMS marMA mozMZ mmrMM namNA nruNR nplNP nldNL nclNC nzlNZ nicNI nerNE ngaNG niuNU nfkNF mkdMK mnpMP norNO omnOM '+
  'pakPK plwPW psePS panPA pngPG pryPY perPE phlPH pcnPN polPL prtPT priPR qatQA reuRE rouRO rusRU rwaRW blmBL shnSH knaKN lcaLC mafMF spmPM vctVC '+
  'wsmWS smrSM stpST sauSA senSN srbRS sycSC sleSL sgpSG sxmSX svkSK svnSI slbSB somSO zafZA sgsGS ssdSS espES lkaLK sdnSD surSR sjmSJ sweSE cheCH '+
  'syrSY twnTW tjkTJ tzaTZ thaTH tlsTL tgoTG tklTK tonTO ttoTT tunTN turTR tkmTM tcaTC tuvTV ugaUG ukrUA areAE gbrGB usaUS umiUM uryUY uzbUZ vutVU '+
  'venVE vnmVN vgbVG virVI wlfWF eshEH yemYE zmbZM zweZW xkkXK'
).split(' ').map((p) => [p.slice(0, 3), p.slice(3).toUpperCase()]));
let regionNames;
export const countryName = (code) => {
  if (!code || code === 'zzz') return 'Unknown';
  try { regionNames ||= new Intl.DisplayNames(['en'], { type: 'region' }); return A3[code] ? regionNames.of(A3[code]) : code.toUpperCase(); } catch { return code.toUpperCase(); }
};
export const deviceName = (d) => ({ DESKTOP: 'Desktop', MOBILE: 'Mobile', TABLET: 'Tablet' })[d] || d;

// "1 click", "2 clicks", with the number formatted for display.
const ONE = { searches: 'search', leads: 'lead', clicks: 'click', impressions: 'impression', sessions: 'session', pages: 'page', views: 'view',
  issues: 'issue', tasks: 'task', links: 'link', words: 'word', articles: 'article', findings: 'finding', visitors: 'visitor', errors: 'error', warnings: 'warning' };
export const plural = (n, word) => `${num(n)} ${Number(n) === 1 ? ONE[word] || word : word}`;

// Links into Google's own tools (Search Console, Analytics). authuser= opens them in the Google account that has
// access (the one connected under Integrations) instead of the browser's first signed-in account.
export function googleLink(url, account) {
  if (!account) return url;
  const u = new URL(url);
  u.searchParams.set('authuser', account);
  return u.toString();
}

// Overview "low click rate" card: pages with 100+ impressions and under 1% clicks. Only pages ranking about 15 or
// better are shown where people actually see the result, so a better title and description can help. Below that the
// low click rate comes from the position, so those pages need content and links rather than new wording.
export const LOW_CTR = { minImpr: 100, maxCtr: 0.01, titleMaxPos: 15 };
export function lowCtrPages(pages) {
  const low = (pages || []).filter((p) => p.impressions >= LOW_CTR.minImpr && p.ctr != null && p.ctr < LOW_CTR.maxCtr);
  return {
    fixTitle: low.filter((p) => p.position != null && p.position <= LOW_CTR.titleMaxPos),
    rankTooLow: low.filter((p) => p.position == null || p.position > LOW_CTR.titleMaxPos),
  };
}

// Overview "lost impressions" card. A page that keeps its position but gets fewer impressions only had fewer searches
// that week (common on a young site); only a page that also dropped LOSING.minPosDrop+ places lost ranking.
// A page with no impressions now (position unknown) counts as dropped. Previous impressions below LOSING.minPrev are
// too few to compare.
export const LOSING = { minPrev: 30, maxRatio: 0.7, minPosDrop: 3 };
export function losingPages(pages) {
  return (pages || []).filter((p) => p.prev_impressions >= LOSING.minPrev && (p.impressions ?? 0) < p.prev_impressions * LOSING.maxRatio
    && (p.position == null || (p.prev_position != null && p.position - p.prev_position >= LOSING.minPosDrop)));
}

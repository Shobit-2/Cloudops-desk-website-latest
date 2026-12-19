// Password-protected Search Console dashboard, served at /admin (rewrite in vercel.json).
//
//   GET /admin                 -> dashboard page (HTML)
//   GET /admin?view=data&days= -> clicks/impressions per page and per search query (JSON)
//   GET /admin?view=index      -> Google index status of every sitemap URL (JSON, uses URL Inspection quota)
//   GET /admin?view=social&days= -> Google Analytics traffic by platform, dev.to, YouTube and Facebook stats (JSON)
//
// Environment variables (Vercel → Project → Settings → Environment Variables):
//   ADMIN_PASSWORD   required; the dashboard refuses to run without it
//   ADMIN_USER       optional, default "admin"
//   GSC_CLIENT_EMAIL service account e-mail (added as a user in Search Console)
//   GSC_PRIVATE_KEY  service account private key (the "private_key" value from the JSON key file)
//   GSC_SITE_URL     Search Console property, e.g. "sc-domain:cloudopsdesk.in" or "https://cloudopsdesk.in/"
// Optional, each panel shows "not connected" until set:
//   GA4_PROPERTY_ID  numeric Google Analytics 4 property ID (service account added to GA as Viewer)
//   DEVTO_API_KEY    dev.to API key (read)
//   YOUTUBE_API_KEY  Google Cloud API key with YouTube Data API v3 enabled; YOUTUBE_HANDLE (default @cloudopsdesk)
//   FB_PAGE_ID, FB_PAGE_TOKEN  Facebook Page ID and a Page access token (pages_read_engagement); FB_GRAPH_VERSION (default v23.0)
//
// No dependencies: Google auth is a signed JWT exchanged for an access token.

import crypto from 'node:crypto';

const SITE = 'https://cloudopsdesk.in';
const SCOPE = 'https://www.googleapis.com/auth/webmasters.readonly https://www.googleapis.com/auth/analytics.readonly';
const INDEX_TTL_MS = 6 * 60 * 60 * 1000;

const noStore = {
  'cache-control': 'private, no-store, max-age=0',
  'x-robots-tag': 'noindex, nofollow',
  'referrer-policy': 'no-referrer',
};

// ---------- auth ----------
const sha = (s) => crypto.createHash('sha256').update(String(s)).digest();
const safeEqual = (a, b) => crypto.timingSafeEqual(sha(a), sha(b));

function authorised(request) {
  const header = request.headers.get('authorization') || '';
  if (!header.startsWith('Basic ')) return false;
  const decoded = Buffer.from(header.slice(6), 'base64').toString('utf8');
  const i = decoded.indexOf(':');
  if (i < 0) return false;
  const user = decoded.slice(0, i);
  const pass = decoded.slice(i + 1);
  // Evaluate both comparisons so timing does not reveal which one failed.
  const okUser = safeEqual(user, process.env.ADMIN_USER || 'admin');
  const okPass = safeEqual(pass, process.env.ADMIN_PASSWORD);
  return okUser && okPass;
}

// ---------- Google ----------
let token = null;
async function accessToken() {
  if (token && token.exp > Date.now() + 60_000) return token.value;
  const email = process.env.GSC_CLIENT_EMAIL;
  const key = (process.env.GSC_PRIVATE_KEY || '').replace(/\\n/g, '\n');
  if (!email || !key) throw new Error('GSC_CLIENT_EMAIL / GSC_PRIVATE_KEY not set');
  const now = Math.floor(Date.now() / 1000);
  const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
  const unsigned = `${b64({ alg: 'RS256', typ: 'JWT' })}.${b64({ iss: email, scope: SCOPE, aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600 })}`;
  const signature = crypto.createSign('RSA-SHA256').update(unsigned).sign(key).toString('base64url');
  const r = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: `${unsigned}.${signature}` }),
  });
  const j = await r.json();
  if (!r.ok) throw new Error(`Google auth failed: ${j.error_description || j.error || r.status}`);
  token = { value: j.access_token, exp: Date.now() + j.expires_in * 1000 };
  return token.value;
}

async function google(url, body, label = 'Search Console API') {
  const r = await fetch(url, {
    method: 'POST',
    headers: { authorization: `Bearer ${await accessToken()}`, 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`${label} ${r.status}: ${j.error?.message || 'error'}`);
  return j;
}

const siteUrl = () => {
  const s = process.env.GSC_SITE_URL;
  if (!s) throw new Error('GSC_SITE_URL not set');
  return s;
};

const day = (d) => d.toISOString().slice(0, 10);
function range(days, offsetDays = 0) {
  const end = new Date(Date.now() - offsetDays * 864e5);
  const start = new Date(end.getTime() - (days - 1) * 864e5);
  return { startDate: day(start), endDate: day(end) };
}

async function analytics(dimension, days, offset = 0) {
  const j = await google(
    `https://searchconsole.googleapis.com/webmasters/v3/sites/${encodeURIComponent(siteUrl())}/searchAnalytics/query`,
    { ...range(days, offset), dimensions: [dimension], rowLimit: 1000, dataState: 'all' },
  );
  return (j.rows || []).map((r) => ({ key: r.keys[0], clicks: r.clicks, impressions: r.impressions, ctr: r.ctr, position: r.position }));
}

async function sitemapUrls() {
  const r = await fetch(`${SITE}/sitemap.xml`);
  const xml = await r.text();
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
}

const norm = (u) => u.replace(/\/$/, '') || u;

async function dataView(days) {
  const [pages, prevPages, queries, urls] = await Promise.all([
    analytics('page', days),
    analytics('page', days, days),
    analytics('query', days),
    sitemapUrls(),
  ]);
  const prev = new Map(prevPages.map((p) => [norm(p.key), p]));
  const seen = new Set(pages.map((p) => norm(p.key)));
  return {
    range: range(days),
    pages: pages.map((p) => ({ ...p, prevImpressions: prev.get(norm(p.key))?.impressions ?? 0, prevClicks: prev.get(norm(p.key))?.clicks ?? 0 })),
    queries,
    notAppearing: urls.filter((u) => !seen.has(norm(u))),
    sitemapCount: urls.length,
  };
}

let indexCache = null;
async function indexView(refresh) {
  if (!refresh && indexCache && Date.now() - indexCache.at < INDEX_TTL_MS) return indexCache.data;
  const urls = await sitemapUrls();
  const out = [];
  let i = 0;
  const worker = async () => {
    while (i < urls.length) {
      const url = urls[i++];
      try {
        const j = await google('https://searchconsole.googleapis.com/v1/urlInspection/index:inspect', { inspectionUrl: url, siteUrl: siteUrl() });
        const s = j.inspectionResult?.indexStatusResult || {};
        out.push({ url, verdict: s.verdict, coverage: s.coverageState, lastCrawl: s.lastCrawlTime || null, googleCanonical: s.googleCanonical || null });
      } catch (e) {
        out.push({ url, verdict: 'ERROR', coverage: e.message, lastCrawl: null });
      }
    }
  };
  await Promise.all(Array.from({ length: 8 }, worker));
  const data = { checkedAt: new Date().toISOString(), results: out };
  indexCache = { at: Date.now(), data };
  return data;
}

// ---------- other platforms ----------
const PLATFORMS = [
  ['LinkedIn', /linkedin|lnkd\.in/i],
  ['Facebook', /facebook|^fb$|^m\.facebook|fb\.com/i],
  ['dev.to', /dev\.to/i],
  ['Hashnode', /hashnode/i],
  ['Quora', /quora/i],
  ['YouTube', /youtube|youtu\.be/i],
  ['WhatsApp', /whatsapp|wa\.me/i],
  ['ChatGPT / AI', /chatgpt|openai|perplexity|claude\.ai|gemini|copilot/i],
  ['Google search', /^google$/i],
  ['Bing', /^bing$/i],
  ['Direct', /^\(direct\)$/i],
];
const platformOf = (source) => (PLATFORMS.find(([, re]) => re.test(source)) || ['Other'])[0];

async function ga(days) {
  const id = process.env.GA4_PROPERTY_ID;
  if (!id) return { configured: false };
  const base = `https://analyticsdata.googleapis.com/v1beta/properties/${encodeURIComponent(id)}`;
  const dateRanges = [{ startDate: `${days}daysAgo`, endDate: 'today' }];
  const rows = (j) => j.rows || [];
  const [bySource, byDay, byPage, realtime] = await Promise.all([
    google(`${base}:runReport`, { dateRanges, dimensions: [{ name: 'sessionSource' }], metrics: [{ name: 'sessions' }, { name: 'activeUsers' }, { name: 'engagedSessions' }], limit: 250 }, 'Google Analytics'),
    google(`${base}:runReport`, { dateRanges, dimensions: [{ name: 'date' }], metrics: [{ name: 'activeUsers' }, { name: 'sessions' }], orderBys: [{ dimension: { dimensionName: 'date' } }] }, 'Google Analytics'),
    google(`${base}:runReport`, { dateRanges, dimensions: [{ name: 'pagePath' }], metrics: [{ name: 'screenPageViews' }, { name: 'activeUsers' }], limit: 50, orderBys: [{ metric: { metricName: 'screenPageViews' }, desc: true }] }, 'Google Analytics'),
    google(`${base}:runRealtimeReport`, { dimensions: [{ name: 'unifiedScreenName' }], metrics: [{ name: 'activeUsers' }], limit: 20 }, 'Google Analytics'),
  ]);
  const num = (r, i) => Number(r.metricValues[i].value);
  const platforms = new Map();
  for (const r of rows(bySource)) {
    const source = r.dimensionValues[0].value;
    const name = platformOf(source);
    const p = platforms.get(name) || { platform: name, sessions: 0, users: 0, engaged: 0, sources: [] };
    p.sessions += num(r, 0); p.users += num(r, 1); p.engaged += num(r, 2); p.sources.push(source);
    platforms.set(name, p);
  }
  return {
    configured: true,
    platforms: [...platforms.values()].sort((a, b) => b.sessions - a.sessions),
    daily: rows(byDay).map((r) => ({ date: r.dimensionValues[0].value, users: num(r, 0), sessions: num(r, 1) })),
    pages: rows(byPage).map((r) => ({ path: r.dimensionValues[0].value, views: num(r, 0), users: num(r, 1) })),
    realtime: { users: rows(realtime).reduce((a, r) => a + num(r, 0), 0), screens: rows(realtime).map((r) => ({ name: r.dimensionValues[0].value, users: num(r, 0) })) },
  };
}

async function getJson(url, headers = {}, label = 'API') {
  const r = await fetch(url, { headers: { 'user-agent': 'cloudopsdesk-admin/1.0', ...headers } });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`${label} ${r.status}: ${j.error?.message || j.error || 'error'}`);
  return j;
}

async function devto() {
  const key = process.env.DEVTO_API_KEY;
  if (!key) return { configured: false };
  const list = await getJson('https://dev.to/api/articles/me/all?per_page=100', { 'api-key': key, accept: 'application/vnd.forem.api-v1+json' }, 'dev.to');
  return {
    configured: true,
    articles: list.map((a) => ({ title: a.title, url: a.url, published: a.published, publishedAt: a.published_at, views: a.page_views_count ?? 0, reactions: a.public_reactions_count ?? a.positive_reactions_count ?? 0, comments: a.comments_count ?? 0 })),
  };
}

async function youtube() {
  const key = process.env.YOUTUBE_API_KEY;
  if (!key) return { configured: false };
  const yt = (path, q) => getJson(`https://www.googleapis.com/youtube/v3/${path}?${new URLSearchParams({ ...q, key })}`, {}, 'YouTube');
  const ch = (await yt('channels', { part: 'snippet,statistics,contentDetails', forHandle: process.env.YOUTUBE_HANDLE || '@cloudopsdesk' })).items?.[0];
  if (!ch) throw new Error('YouTube channel not found');
  const uploads = ch.contentDetails.relatedPlaylists.uploads;
  const ids = (await yt('playlistItems', { part: 'contentDetails', playlistId: uploads, maxResults: '50' })).items?.map((i) => i.contentDetails.videoId) || [];
  const vids = ids.length ? (await yt('videos', { part: 'snippet,statistics', id: ids.join(',') })).items : [];
  const s = ch.statistics;
  return {
    configured: true,
    channel: { title: ch.snippet.title, subscribers: s.hiddenSubscriberCount ? null : Number(s.subscriberCount), views: Number(s.viewCount), videos: Number(s.videoCount) },
    videos: vids.map((v) => ({ title: v.snippet.title, url: `https://www.youtube.com/watch?v=${v.id}`, publishedAt: v.snippet.publishedAt, views: Number(v.statistics.viewCount || 0), likes: Number(v.statistics.likeCount || 0), comments: Number(v.statistics.commentCount || 0) })),
  };
}

async function facebook() {
  const id = process.env.FB_PAGE_ID, token = process.env.FB_PAGE_TOKEN;
  if (!id || !token) return { configured: false };
  const v = process.env.FB_GRAPH_VERSION || 'v23.0';
  const fb = (path, fields, extra = {}) => getJson(`https://graph.facebook.com/${v}/${path}?${new URLSearchParams({ fields, access_token: token, ...extra })}`, {}, 'Facebook');
  const page = await fb(encodeURIComponent(id), 'name,followers_count,fan_count,link');
  const posts = await fb(`${encodeURIComponent(id)}/posts`, 'message,created_time,permalink_url,shares,reactions.summary(total_count).limit(0),comments.summary(total_count).limit(0)', { limit: '25' });
  return {
    configured: true,
    page: { name: page.name, followers: page.followers_count ?? null, likes: page.fan_count ?? null, url: page.link },
    posts: (posts.data || []).map((p) => ({ text: (p.message || '').slice(0, 120), url: p.permalink_url, createdAt: p.created_time, reactions: p.reactions?.summary?.total_count ?? 0, comments: p.comments?.summary?.total_count ?? 0, shares: p.shares?.count ?? 0 })),
  };
}

const NOT_CONNECTED = [
  { platform: 'LinkedIn', reason: 'LinkedIn only gives page statistics to apps it has approved (Community Management API). Visitors from LinkedIn are counted under Google Analytics.' },
  { platform: 'Hashnode', reason: 'The Hashnode API needs a paid Pro plan. Visitors from Hashnode are counted under Google Analytics.' },
  { platform: 'Quora', reason: 'Quora has no API. Visitors from Quora are counted under Google Analytics.' },
  { platform: 'Google Business Profile', reason: 'Needs a verified profile and Google approval for the Business Profile API.' },
];

let socialCache = new Map();
async function socialView(days) {
  const hit = socialCache.get(days);
  if (hit && Date.now() - hit.at < 10 * 60 * 1000) return hit.data;
  const settle = async (fn) => { try { return await fn(); } catch (e) { return { configured: true, error: e.message }; } };
  const [gaData, devtoData, youtubeData, facebookData] = await Promise.all([settle(() => ga(days)), settle(devto), settle(youtube), settle(facebook)]);
  const data = { days, fetchedAt: new Date().toISOString(), ga: gaData, devto: devtoData, youtube: youtubeData, facebook: facebookData, notConnected: NOT_CONNECTED };
  socialCache.set(days, { at: Date.now(), data });
  return data;
}

// ---------- handler ----------
export async function GET(request) {
  if (!process.env.ADMIN_PASSWORD) {
    return new Response('Dashboard not configured: set ADMIN_PASSWORD.', { status: 503, headers: noStore });
  }
  if (!authorised(request)) {
    await new Promise((r) => setTimeout(r, 800));
    return new Response('Authentication required.', {
      status: 401,
      headers: { ...noStore, 'www-authenticate': 'Basic realm="CloudOpsDesk admin", charset="UTF-8"' },
    });
  }
  const url = new URL(request.url);
  const view = url.searchParams.get('view');
  try {
    if (view === 'data') {
      const days = [7, 28, 90].includes(Number(url.searchParams.get('days'))) ? Number(url.searchParams.get('days')) : 28;
      return Response.json(await dataView(days), { headers: noStore });
    }
    if (view === 'social') {
      const days = [7, 28, 90].includes(Number(url.searchParams.get('days'))) ? Number(url.searchParams.get('days')) : 28;
      return Response.json(await socialView(days), { headers: noStore });
    }
    if (view === 'index') {
      return Response.json(await indexView(url.searchParams.get('refresh') === '1'), { headers: noStore });
    }
  } catch (e) {
    return Response.json({ error: e.message }, { status: 502, headers: noStore });
  }
  return new Response(PAGE, { headers: { ...noStore, 'content-type': 'text/html; charset=utf-8' } });
}

// ---------- page ----------
const PAGE = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow"><title>CloudOpsDesk · Dashboard</title>
<style>
:root{--b:#e2e8f0;--t:#0f172a;--m:#475569;--a:#0369a1;--g:#15803d;--r:#b91c1c}
*{box-sizing:border-box}body{margin:0;font:14px/1.45 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:var(--t);background:#f8fafc}
header{background:#0f172a;color:#fff;padding:14px 20px;display:flex;gap:16px;align-items:center;flex-wrap:wrap}
header h1{font-size:17px;margin:0;flex:1}select,button{font:inherit;padding:6px 10px;border-radius:8px;border:1px solid var(--b);background:#fff;color:var(--t);cursor:pointer}
main{max-width:1200px;margin:0 auto;padding:20px}
.tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;margin-bottom:20px}
.tile{background:#fff;border:1px solid var(--b);border-radius:12px;padding:14px}.tile b{display:block;font-size:22px}.tile span{color:var(--m);font-size:12px}
section{background:#fff;border:1px solid var(--b);border-radius:12px;padding:16px;margin-bottom:20px;overflow-x:auto}
h2{font-size:16px;margin:0 0 4px}p.note{color:var(--m);margin:0 0 12px;font-size:13px}
table{border-collapse:collapse;width:100%;min-width:640px}th,td{text-align:left;padding:7px 8px;border-bottom:1px solid var(--b);white-space:nowrap}
td:first-child{white-space:normal;word-break:break-all}th{cursor:pointer;user-select:none;color:var(--m);font-weight:600;font-size:12px;text-transform:uppercase}
th.num,td.num{text-align:right}a{color:var(--a)}.up{color:var(--g)}.down{color:var(--r)}
.pill{display:inline-block;padding:1px 8px;border-radius:999px;font-size:12px;font-weight:600}.ok{background:#dcfce7;color:#166534}.no{background:#fee2e2;color:#991b1b}.unk{background:#f1f5f9;color:#334155}
.bars{display:flex;align-items:flex-end;gap:2px;height:90px;margin:8px 0 4px}.bars div{flex:1;background:#7dd3fc;min-height:1px;border-radius:2px 2px 0 0}
h3{font-size:14px;margin:18px 0 6px}.live{display:inline-block;width:8px;height:8px;border-radius:50%;background:#16a34a;margin-right:6px}
.err{background:#fef2f2;border:1px solid #fecaca;color:#991b1b;padding:12px;border-radius:8px}
</style></head><body>
<header><h1>CloudOpsDesk · Dashboard</h1>
<label>Period <select id="days"><option value="7">Last 7 days</option><option value="28" selected>Last 28 days</option><option value="90">Last 90 days</option></select></label></header>
<main>
<div id="status" class="note">Loading…</div>
<div class="tiles" id="tiles"></div>
<section><h2>Activity across platforms</h2><p class="note" id="socialNote">Loading…</p><div class="tiles" id="ptiles"></div>
<h3>Website visitors by platform (Google Analytics)</h3><p class="note">Sessions on cloudopsdesk.in grouped by where the visitor came from, including LinkedIn, Quora and Hashnode, which have no usable API. Only visitors who accept cookies are counted.</p><div id="traffic"></div>
<h3>Daily visitors</h3><div id="daily"></div>
<h3>Most viewed pages (Google Analytics)</h3><div id="gapages"></div>
<h3>dev.to articles</h3><div id="devto"></div>
<div id="ytWrap" hidden><h3>YouTube videos</h3><div id="youtube"></div></div>
<div id="fbWrap" hidden><h3>Facebook posts</h3><div id="facebook"></div></div>
<h3>Not connected</h3><div id="notconn"></div></section>
<section><h2>Google Search: pages</h2><p class="note">Sorted by impressions (how often the page was shown in Google). Click a column to sort. "Change" compares with the previous period of the same length.</p><div id="pages"></div></section>
<section><h2>Google Search: searches</h2><p class="note">What people searched for when they saw the site. Google hides very rare searches for privacy.</p><div id="queries"></div></section>
<section><h2>Pages with no impressions</h2><p class="note">In the sitemap, but not shown in Google in this period. Usually not indexed yet, or indexed but not ranking.</p><div id="missing"></div></section>
<section><h2>Index status</h2><p class="note">Google's own answer per URL (URL Inspection API). Uses daily quota (2,000/day), so it runs only when you click. Results are kept for 6 hours.</p>
<button id="checkIndex">Check index status</button> <button id="refreshIndex" hidden>Re-check now</button><div id="index" style="margin-top:12px"></div></section>
</main>
<script>
const $=s=>document.querySelector(s);
const el=(t,attrs={},...kids)=>{const e=document.createElement(t);for(const[k,v]of Object.entries(attrs))k==='class'?e.className=v:e.setAttribute(k,v);for(const k of kids)e.append(k instanceof Node?k:document.createTextNode(String(k)));return e};
const n=x=>Math.round(x).toLocaleString('en-IN');const pct=x=>(x*100).toFixed(1)+'%';const pos=x=>x.toFixed(1);
const path=u=>{try{return new URL(u).pathname||'/'}catch{return u}};
function change(cur,prev){if(!prev)return el('span',{class:'up'},cur?'new':'');const d=cur-prev;const p=Math.round(d/prev*100);return el('span',{class:d>=0?'up':'down'},(d>=0?'+':'')+p+'%')}
function table(target,cols,rows,sortKey,desc=true){
  let key=sortKey,dir=desc;
  const draw=()=>{rows.sort((a,b)=>{const x=a[key],y=b[key];return (typeof x==='string'?x.localeCompare(y):x-y)*(dir?-1:1)});
    const thead=el('tr',{},...cols.map(c=>{const th=el('th',{class:c.num?'num':''},c.label+(c.key===key?(dir?' ▼':' ▲'):''));th.onclick=()=>{dir=key===c.key?!dir:c.key!=='key';key=c.key;draw()};return th}));
    const body=rows.map(r=>el('tr',{},...cols.map(c=>el('td',{class:c.num?'num':''},c.render?c.render(r):r[c.key]))));
    target.replaceChildren(el('table',{},el('thead',{},thead),el('tbody',{},...body)));
    if(!rows.length)target.replaceChildren(el('p',{class:'note'},'No data.'))};
  draw();
}
let indexMap=new Map();
function pill(v){if(!v)return el('span',{class:'pill unk'},'not checked');return el('span',{class:'pill '+(v==='PASS'?'ok':v==='ERROR'?'unk':'no')},v==='PASS'?'Indexed':v==='ERROR'?'error':'Not indexed')}
let lastData=null;
function render(d){
  lastData=d;
  const t=d.pages.reduce((a,p)=>({c:a.c+p.clicks,i:a.i+p.impressions}),{c:0,i:0});
  const avgPos=d.pages.length?d.pages.reduce((a,p)=>a+p.position*p.impressions,0)/Math.max(t.i,1):0;
  const idx=[...indexMap.values()];
  $('#tiles').replaceChildren(...[[n(t.c),'Clicks'],[n(t.i),'Impressions'],[t.i?pct(t.c/t.i):'–','Click rate'],[avgPos?pos(avgPos):'–','Avg position (by impressions)'],[d.pages.length+' / '+d.sitemapCount,'Pages shown in Google / in sitemap'],[idx.length?idx.filter(x=>x.verdict==='PASS').length+' / '+idx.length:'–','Indexed (last check)']].map(([v,l])=>el('div',{class:'tile'},el('b',{},v),el('span',{},l))));
  table($('#pages'),[
    {key:'key',label:'Page',render:r=>el('a',{href:r.key,target:'_blank',rel:'noopener'},path(r.key))},
    {key:'impressions',label:'Impressions',num:1,render:r=>n(r.impressions)},
    {key:'clicks',label:'Clicks',num:1,render:r=>n(r.clicks)},
    {key:'ctr',label:'Click rate',num:1,render:r=>pct(r.ctr)},
    {key:'position',label:'Avg position',num:1,render:r=>pos(r.position)},
    {key:'chg',label:'Change',num:1,render:r=>change(r.impressions,r.prevImpressions)},
    {key:'key',label:'Index',render:r=>pill(indexMap.get(r.key.replace(/\\/$/,''))?.verdict)},
  ],d.pages.map(p=>({...p,chg:p.prevImpressions?(p.impressions-p.prevImpressions)/p.prevImpressions:Infinity})),'impressions');
  table($('#queries'),[
    {key:'key',label:'Search'},
    {key:'impressions',label:'Impressions',num:1,render:r=>n(r.impressions)},
    {key:'clicks',label:'Clicks',num:1,render:r=>n(r.clicks)},
    {key:'ctr',label:'Click rate',num:1,render:r=>pct(r.ctr)},
    {key:'position',label:'Avg position',num:1,render:r=>pos(r.position)},
  ],d.queries.slice(),'impressions');
  $('#missing').replaceChildren(d.notAppearing.length?el('ul',{},...d.notAppearing.map(u=>el('li',{},el('a',{href:u,target:'_blank',rel:'noopener'},path(u)),' ',pill(indexMap.get(u.replace(/\\/$/,''))?.verdict)))):el('p',{class:'note'},'Every sitemap page was shown at least once.'));
}
async function get(q){const r=await fetch('/admin?'+q,{credentials:'same-origin',cache:'no-store'});const j=await r.json().catch(()=>({error:'HTTP '+r.status}));if(!r.ok||j.error)throw new Error(j.error||('HTTP '+r.status));return j}
const notSet=(name,how)=>el('p',{class:'note'},name+' not connected yet: '+how+' (see docs/ADMIN_DASHBOARD.md).');
const errBox=(name,e)=>el('div',{class:'err'},name+': '+e);
function block(target,d,name,how,fn){if(!d.configured)return target.replaceChildren(notSet(name,how));if(d.error)return target.replaceChildren(errBox(name,d.error));fn()}
function renderSocial(s){
  const tiles=[];
  const g=s.ga;
  if(g.configured&&!g.error){
    tiles.push([el('span',{},el('i',{class:'live'}),n(g.realtime.users)),'On the site now (last 30 min)']);
    tiles.push([n(g.daily.reduce((a,x)=>a+x.users,0)),'Website visitors, '+s.days+' days (sum of daily)']);
    for(const name of ['LinkedIn','Facebook','dev.to','Hashnode','Quora','YouTube']){const p=g.platforms.find(x=>x.platform===name);tiles.push([n(p?p.sessions:0),'Visits from '+name])}
  }
  if(s.devto.configured&&!s.devto.error){const a=s.devto.articles.filter(x=>x.published);tiles.push([n(a.reduce((t,x)=>t+x.views,0)),'dev.to views ('+a.length+' articles)'])}
  if(s.youtube.configured&&!s.youtube.error){const c=s.youtube.channel;tiles.push([c.subscribers==null?'hidden':n(c.subscribers),'YouTube subscribers']);tiles.push([n(c.views),'YouTube views'])}
  if(s.facebook.configured&&!s.facebook.error){const f=s.facebook.page;tiles.push([f.followers==null?'–':n(f.followers),'Facebook followers'])}
  $('#ptiles').replaceChildren(...tiles.map(([v,l])=>el('div',{class:'tile'},el('b',{},v),el('span',{},l))));
  $('#socialNote').textContent='Fetched '+new Date(s.fetchedAt).toLocaleString('en-IN')+' (refreshed at most every 10 minutes).';
  block($('#traffic'),g,'Google Analytics','set GA4_PROPERTY_ID and add the service account to Analytics',()=>{
    table($('#traffic'),[{key:'platform',label:'Platform'},{key:'sessions',label:'Visits',num:1,render:r=>n(r.sessions)},{key:'users',label:'Visitors',num:1,render:r=>n(r.users)},{key:'eng',label:'Engaged visits',num:1,render:r=>r.sessions?pct(r.engaged/r.sessions):'–'},{key:'src',label:'Sources',render:r=>r.sources.slice(0,4).join(', ')+(r.sources.length>4?' …':'')}],g.platforms.map(p=>({...p,eng:p.sessions?p.engaged/p.sessions:0,src:p.sources.join()})),'sessions');
    const max=Math.max(1,...g.daily.map(x=>x.users));
    $('#daily').replaceChildren(el('div',{class:'bars'},...g.daily.map(x=>{const b=el('div',{title:x.date.slice(6)+'/'+x.date.slice(4,6)+': '+x.users+' visitors'});b.style.height=(x.users/max*100)+'%';return b})),el('p',{class:'note'},g.daily.length?g.daily[0].date.replace(/(\\d{4})(\\d\\d)(\\d\\d)/,'$3/$2')+' → '+g.daily.at(-1).date.replace(/(\\d{4})(\\d\\d)(\\d\\d)/,'$3/$2')+' · peak '+max+' visitors/day':'No data.'));
    table($('#gapages'),[{key:'path',label:'Page',render:r=>el('a',{href:'https://cloudopsdesk.in'+r.path,target:'_blank',rel:'noopener'},r.path)},{key:'views',label:'Views',num:1,render:r=>n(r.views)},{key:'users',label:'Visitors',num:1,render:r=>n(r.users)}],g.pages.slice(),'views');
  });
  if(!(g.configured&&!g.error)){$('#daily').replaceChildren();$('#gapages').replaceChildren()}
  block($('#devto'),s.devto,'dev.to','set DEVTO_API_KEY',()=>table($('#devto'),[{key:'title',label:'Article',render:r=>el('a',{href:r.url,target:'_blank',rel:'noopener'},r.title+(r.published?'':' (draft)'))},{key:'views',label:'Views',num:1,render:r=>n(r.views)},{key:'reactions',label:'Reactions',num:1,render:r=>n(r.reactions)},{key:'comments',label:'Comments',num:1,render:r=>n(r.comments)},{key:'publishedAt',label:'Published',render:r=>r.publishedAt?r.publishedAt.slice(0,10):'–'}],s.devto.articles.slice(),'views'));
  $('#ytWrap').hidden=!s.youtube.configured;$('#fbWrap').hidden=!s.facebook.configured;
  block($('#youtube'),s.youtube,'YouTube','set YOUTUBE_API_KEY',()=>table($('#youtube'),[{key:'title',label:'Video',render:r=>el('a',{href:r.url,target:'_blank',rel:'noopener'},r.title)},{key:'views',label:'Views',num:1,render:r=>n(r.views)},{key:'likes',label:'Likes',num:1,render:r=>n(r.likes)},{key:'comments',label:'Comments',num:1,render:r=>n(r.comments)},{key:'publishedAt',label:'Published',render:r=>r.publishedAt.slice(0,10)}],s.youtube.videos.slice(),'views'));
  block($('#facebook'),s.facebook,'Facebook','set FB_PAGE_ID and FB_PAGE_TOKEN',()=>table($('#facebook'),[{key:'text',label:'Post',render:r=>el('a',{href:r.url,target:'_blank',rel:'noopener'},r.text||'(no text)')},{key:'reactions',label:'Reactions',num:1,render:r=>n(r.reactions)},{key:'comments',label:'Comments',num:1,render:r=>n(r.comments)},{key:'shares',label:'Shares',num:1,render:r=>n(r.shares)},{key:'createdAt',label:'Posted',render:r=>r.createdAt.slice(0,10)}],s.facebook.posts.slice(),'createdAt'));
  const planned=[...(s.youtube.configured?[]:[{platform:'YouTube',reason:'Planned for later. Visitors from YouTube are counted under Google Analytics.'}]),...(s.facebook.configured?[]:[{platform:'Facebook',reason:'Planned for later. Visitors from Facebook are counted under Google Analytics.'}])];
  $('#notconn').replaceChildren(el('ul',{},...[...s.notConnected,...planned].map(x=>el('li',{},el('b',{},x.platform+': '),x.reason))));
}
async function loadSocial(){try{renderSocial(await get('view=social&days='+$('#days').value))}catch(e){$('#socialNote').replaceChildren(errBox('Platforms',e.message))}}
async function load(){
  loadSocial();
  $('#status').textContent='Loading…';
  try{const d=await get('view=data&days='+$('#days').value);render(d);$('#status').textContent='Period '+d.range.startDate+' to '+d.range.endDate+'. Latest days are provisional and fill in over 2–3 days.'}
  catch(e){$('#status').replaceChildren(el('div',{class:'err'},'Could not load Search Console data: '+e.message))}
}
async function checkIndex(refresh){
  $('#index').textContent='Checking every sitemap URL with Google (about 20–40 seconds)…';
  try{const d=await get('view=index'+(refresh?'&refresh=1':''));indexMap=new Map(d.results.map(r=>[r.url.replace(/\\/$/,''),r]));
    table($('#index'),[
      {key:'url',label:'Page',render:r=>el('a',{href:r.url,target:'_blank',rel:'noopener'},path(r.url))},
      {key:'verdict',label:'Status',render:r=>pill(r.verdict)},
      {key:'coverage',label:"Google's reason"},
      {key:'lastCrawl',label:'Last crawled',render:r=>r.lastCrawl?r.lastCrawl.slice(0,10):'never'},
    ],d.results.slice(),'verdict',false);
    $('#index').prepend(el('p',{class:'note'},'Checked '+new Date(d.checkedAt).toLocaleString('en-IN')+'. '+d.results.filter(r=>r.verdict==='PASS').length+' of '+d.results.length+' indexed.'));
    $('#refreshIndex').hidden=false; if(lastData)render(lastData);
  }catch(e){$('#index').replaceChildren(el('div',{class:'err'},'Index check failed: '+e.message))}
}
$('#days').onchange=load;$('#checkIndex').onclick=()=>checkIndex(false);$('#refreshIndex').onclick=()=>checkIndex(true);
load();
</script></body></html>`;

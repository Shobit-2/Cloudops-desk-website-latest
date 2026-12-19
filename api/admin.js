// Password-protected Search Console dashboard, served at /admin (rewrite in vercel.json).
//
//   GET /admin                 -> dashboard page (HTML)
//   GET /admin?view=data&days= -> clicks/impressions per page and per search query (JSON)
//   GET /admin?view=index      -> Google index status of every sitemap URL (JSON, uses URL Inspection quota)
//
// Environment variables (Vercel → Project → Settings → Environment Variables):
//   ADMIN_PASSWORD   required; the dashboard refuses to run without it
//   ADMIN_USER       optional, default "admin"
//   GSC_CLIENT_EMAIL service account e-mail (added as a user in Search Console)
//   GSC_PRIVATE_KEY  service account private key (the "private_key" value from the JSON key file)
//   GSC_SITE_URL     Search Console property, e.g. "sc-domain:cloudopsdesk.in" or "https://cloudopsdesk.in/"
//
// No dependencies: Google auth is a signed JWT exchanged for an access token.

import crypto from 'node:crypto';

const SITE = 'https://cloudopsdesk.in';
const SCOPE = 'https://www.googleapis.com/auth/webmasters.readonly';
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

async function google(url, body) {
  const r = await fetch(url, {
    method: 'POST',
    headers: { authorization: `Bearer ${await accessToken()}`, 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`Search Console API ${r.status}: ${j.error?.message || 'error'}`);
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
<meta name="robots" content="noindex,nofollow"><title>CloudOpsDesk · Search dashboard</title>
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
.err{background:#fef2f2;border:1px solid #fecaca;color:#991b1b;padding:12px;border-radius:8px}
</style></head><body>
<header><h1>CloudOpsDesk · Google Search dashboard</h1>
<label>Period <select id="days"><option value="7">Last 7 days</option><option value="28" selected>Last 28 days</option><option value="90">Last 90 days</option></select></label></header>
<main>
<div id="status" class="note">Loading…</div>
<div class="tiles" id="tiles"></div>
<section><h2>Pages</h2><p class="note">Sorted by impressions (how often the page was shown in Google). Click a column to sort. "Change" compares with the previous period of the same length.</p><div id="pages"></div></section>
<section><h2>Searches</h2><p class="note">What people searched for when they saw the site. Google hides very rare searches for privacy.</p><div id="queries"></div></section>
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
async function load(){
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

// Phase 6: competitors. The owner adds competitor domains by hand; once a day their public sitemaps are read to list
// their pages and spot new ones. Only robots.txt and sitemap files are fetched (no page crawling, no paid data), with
// a clear user agent, size and time limits, and no requests to private networks.
import dns from 'node:dns/promises';
import net from 'node:net';
import zlib from 'node:zlib';
import { db, ensureSchema } from './db.js';

export const LIMITS = { competitors: 20, sitemaps: 25, urlsPerCompetitor: 20_000, bytes: 10 * 1024 * 1024, timeoutMs: 10_000, redirects: 3 };
const UA = 'CloudOpsDesk-SEO-Monitor/1.0 (+https://cloudopsdesk.in; sitemap check once a day)';

// ---------- Safe fetch (server-side requests to owner-supplied domains) ----------
const HOST = /^(?=.{1,253}$)([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/;
export function cleanDomain(input) {
  let s = String(input || '').trim().toLowerCase();
  if (!s) return { error: 'Enter a domain, e.g. example.com.' };
  if (/^[a-z]+:\/\//.test(s)) { try { s = new URL(s).hostname; } catch { return { error: 'Not a valid domain.' }; } }
  s = s.replace(/\/.*$/, '').replace(/\.$/, '');
  if (!HOST.test(s) || net.isIP(s)) return { error: 'Enter a public domain name (not an IP address), e.g. example.com.' };
  return { domain: s };
}

// Private, loopback, link-local, CGNAT, multicast and reserved ranges are refused (SSRF protection).
export function isPublicIp(ip) {
  if (net.isIPv4(ip)) {
    const [a, b] = ip.split('.').map(Number);
    return !(a === 0 || a === 10 || a === 127 || (a === 100 && b >= 64 && b <= 127) || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31)
      || (a === 192 && b === 168) || (a === 192 && b === 0) || (a === 198 && (b === 18 || b === 19)) || a >= 224);
  }
  if (net.isIPv6(ip)) {
    const x = ip.toLowerCase();
    if (x.startsWith('::ffff:')) return isPublicIp(x.slice(7));
    return !(x === '::' || x === '::1' || /^f[cd]/.test(x) || /^fe[89ab]/.test(x) || x.startsWith('ff') || x.startsWith('64:ff9b') || x.startsWith('2001:db8'));
  }
  return false;
}

// Tests swap the resolver (their domains don't exist); production always uses the system resolver.
let resolve = (h) => dns.lookup(h, { all: true, verbatim: true });
export const setResolverForTests = (fn) => { resolve = fn; };
async function assertPublicHost(hostname) {
  const addrs = await resolve(hostname);
  if (!addrs.length || addrs.some((a) => !isPublicIp(a.address))) throw new Error(`${hostname} does not resolve to a public address`);
}

// https only; every redirect hop is checked again; the body is capped. (A DNS change between the check and the
// request is a residual risk; only logged-in admins can add domains.)
export async function safeFetch(url, { maxBytes = LIMITS.bytes } = {}) {
  let u = new URL(url);
  for (let hop = 0; hop <= LIMITS.redirects; hop++) {
    if (u.protocol !== 'https:' || (u.port && u.port !== '443')) throw new Error(`refused non-https URL ${u.origin}`);
    await assertPublicHost(u.hostname);
    const r = await fetch(u, { redirect: 'manual', headers: { 'user-agent': UA, accept: 'application/xml,text/xml,text/plain,*/*' }, signal: AbortSignal.timeout(LIMITS.timeoutMs) });
    if (r.status >= 300 && r.status < 400 && r.headers.get('location')) { u = new URL(r.headers.get('location'), u); await r.body?.cancel(); continue; }
    if (!r.ok) { await r.body?.cancel(); return { status: r.status, url: u.href, body: null }; }
    const chunks = []; let size = 0;
    for await (const c of r.body) { size += c.length; if (size > maxBytes) throw new Error(`${u.pathname} is larger than ${maxBytes / 1048576} MB`); chunks.push(c); }
    let buf = Buffer.concat(chunks);
    if (buf[0] === 0x1f && buf[1] === 0x8b) buf = zlib.gunzipSync(buf, { maxOutputLength: maxBytes });
    return { status: r.status, url: u.href, body: buf.toString('utf8') };
  }
  throw new Error('too many redirects');
}

// ---------- Sitemaps ----------
const text = (s) => s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").trim();
export function parseSitemapEntries(xml) {
  const index = /<sitemapindex[\s>]/i.test(xml);
  const blocks = [...xml.matchAll(index ? /<sitemap>([\s\S]*?)<\/sitemap>/gi : /<url>([\s\S]*?)<\/url>/gi)].map((m) => m[1]);
  const entries = blocks.map((b) => {
    const loc = b.match(/<loc>([\s\S]*?)<\/loc>/i); const lm = b.match(/<lastmod>([\s\S]*?)<\/lastmod>/i);
    const d = lm ? text(lm[1]).slice(0, 10) : null;
    return { loc: loc ? text(loc[1]) : null, lastmod: d && /^\d{4}-\d{2}-\d{2}$/.test(d) ? d : null };
  }).filter((e) => e.loc);
  return { index, entries };
}

async function discoverSitemaps(domain) {
  const found = [];
  const robots = await safeFetch(`https://${domain}/robots.txt`, { maxBytes: 512 * 1024 }).catch(() => null);
  if (robots?.body) for (const m of robots.body.matchAll(/^\s*sitemap:\s*(\S+)/gim)) found.push(m[1]);
  return found.length ? found : [`https://${domain}/sitemap.xml`, `https://${domain}/sitemap_index.xml`];
}

// Pages listed in a competitor's sitemaps (only http(s) URLs on that domain or its subdomains).
export async function competitorPages(domain) {
  const ownHost = (h) => h === domain || h.endsWith(`.${domain}`) || `www.${h}` === domain || h === `www.${domain}`;
  const queue = await discoverSitemaps(domain), seen = new Set(), pages = new Map(), notes = [];
  while (queue.length && seen.size < LIMITS.sitemaps && pages.size < LIMITS.urlsPerCompetitor) {
    const file = queue.shift();
    if (seen.has(file)) continue;
    seen.add(file);
    let r;
    try { r = await safeFetch(file); } catch (e) { notes.push(`${file}: ${e.message}`); continue; }
    if (!r.body) { notes.push(`${new URL(file).pathname} returned ${r.status}`); continue; }
    const { index, entries } = parseSitemapEntries(r.body);
    for (const e of entries) {
      let u; try { u = new URL(e.loc); } catch { continue; }
      if (!/^https?:$/.test(u.protocol) || !ownHost(u.hostname)) continue;
      if (index) queue.push(u.href);
      else if (pages.size < LIMITS.urlsPerCompetitor) pages.set(u.href, e.lastmod);
    }
  }
  if (!pages.size) throw new Error(notes[0] ? `no pages found (${notes[0]})` : 'no sitemap pages found');
  return { pages, sitemaps: seen.size, notes, truncated: pages.size >= LIMITS.urlsPerCompetitor };
}

// ---------- Daily sync ----------
// The first successful check is the baseline: its pages are "existing", not "new". Pages that disappear are kept
// with last_seen, so a removed page shows as removed rather than vanishing.
export async function syncCompetitors({ deadline = Date.now() + 50_000 } = {}) {
  await ensureSchema();
  const sql = db();
  const list = await sql`SELECT id, domain, baseline_at FROM competitors ORDER BY checked_at NULLS FIRST, id`;
  if (!list.length) return { rows: 0, detail: 'No competitors added yet' };
  let rows = 0, ok = 0, failed = 0, skipped = 0, fresh = 0;
  for (const c of list) {
    if (Date.now() > deadline - 12_000) { skipped++; continue; }
    try {
      const { pages, sitemaps, truncated } = await competitorPages(c.domain);
      const today = new Date().toISOString().slice(0, 10);
      const values = [...pages].map(([url, lastmod]) => ({ competitor_id: c.id, url, lastmod, first_seen: today, last_seen: today }));
      await sql.begin(async (tx) => {
        const before = await tx`SELECT count(*)::int AS n FROM competitor_pages WHERE competitor_id = ${c.id} AND first_seen = ${today}`;
        for (let i = 0; i < values.length; i += 1000) {
          await tx`INSERT INTO competitor_pages ${tx(values.slice(i, i + 1000), 'competitor_id', 'url', 'lastmod', 'first_seen', 'last_seen')}
            ON CONFLICT (competitor_id, url) DO UPDATE SET lastmod = EXCLUDED.lastmod, last_seen = EXCLUDED.last_seen`;
        }
        const after = await tx`SELECT count(*)::int AS n FROM competitor_pages WHERE competitor_id = ${c.id} AND first_seen = ${today}`;
        if (c.baseline_at) fresh += after[0].n - before[0].n;
        await tx`UPDATE competitors SET checked_at = now(), ok_at = now(), last_error = NULL, sitemaps = ${sitemaps}, truncated = ${truncated},
          baseline_at = coalesce(baseline_at, now()) WHERE id = ${c.id}`;
      });
      rows += values.length; ok++;
    } catch (e) {
      failed++;
      await sql`UPDATE competitors SET checked_at = now(), last_error = ${String(e.message).slice(0, 300)} WHERE id = ${c.id}`;
    }
  }
  return { rows, detail: `${ok} checked, ${failed} failed${skipped ? `, ${skipped} left for the next run` : ''}, ${fresh} new pages` };
}

// ---------- Read model ----------
export async function competitorOverview(days = 30) {
  await ensureSchema();
  const sql = db();
  const [list, recent] = await Promise.all([
    // pages / removed are measured against the last successful check (ok_at), so a failed check removes nothing.
    sql`SELECT c.id, c.domain, c.name, c.notes, c.created_at, c.checked_at, c.ok_at, c.baseline_at, c.last_error, c.sitemaps, c.truncated,
        count(p.url) FILTER (WHERE p.last_seen >= c.ok_at::date)::int AS pages,
        count(p.url) FILTER (WHERE p.first_seen > c.baseline_at::date AND p.first_seen > current_date - ${days}::int)::int AS new_pages,
        count(p.url) FILTER (WHERE p.last_seen < c.ok_at::date)::int AS removed
      FROM competitors c LEFT JOIN competitor_pages p ON p.competitor_id = c.id GROUP BY c.id ORDER BY c.name NULLS LAST, c.domain`,
    sql`SELECT p.competitor_id, p.url, p.lastmod::text, p.first_seen::text FROM competitor_pages p JOIN competitors c ON c.id = p.competitor_id
      WHERE p.first_seen > c.baseline_at::date AND p.first_seen > current_date - ${days}::int ORDER BY p.first_seen DESC, p.url LIMIT 2000`,
  ]);
  return { days, competitors: list, newPages: recent, limits: LIMITS };
}

// Recently updated pages for one competitor, by sitemap lastmod (as the competitor reports it).
export async function competitorPagesList(id) {
  return db()`SELECT url, lastmod::text, first_seen::text, last_seen::text FROM competitor_pages WHERE competitor_id = ${id}
    ORDER BY lastmod DESC NULLS LAST, first_seen DESC LIMIT 5000`;
}

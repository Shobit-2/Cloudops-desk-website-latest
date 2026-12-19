#!/usr/bin/env node
// Cross-post Markdown articles from docs/syndication/ to dev.to and Hashnode.
//
//   node --env-file=.env scripts/crosspost.mjs [--publish] [--dry-run] [--only devto|hashnode] <file.md> [...]
//
// - Keys come from env: DEVTO_API_KEY, HASHNODE_TOKEN (keep them in .env, which is git-ignored).
// - Without --publish, dev.to gets a draft (front matter `published: false` is respected). Hashnode has
//   no draft step in this script, so it is only posted with --publish.
// - A post is skipped on a platform if an article with the same canonical URL or title already exists.
// - The canonical URL must point to https://cloudopsdesk.in, or the file is rejected.
// - Hashnode's publishPost can be very slow and may not return the post, so after sending it the script
//   polls the publication until the post shows up.
// - Since May 2026 the Hashnode GraphQL API requires a Pro plan on the publication.

import fs from 'node:fs';

const args = process.argv.slice(2);
const flag = (f) => args.includes(f);
const only = args.includes('--only') ? args[args.indexOf('--only') + 1] : null;
const files = args.filter((a, i) => !a.startsWith('--') && args[i - 1] !== '--only');
const PUBLISH = flag('--publish');
const DRY = flag('--dry-run');

const DEVTO = 'https://dev.to/api';
const HASHNODE_GQL = process.env.HASHNODE_GQL_URL || 'https://gql.hashnode.com';
const HASHNODE_HOST = process.env.HASHNODE_HOST || 'cloudopsdesk.hashnode.dev';
const UA = 'cloudopsdesk-crosspost/1.0';

if (!files.length) {
  console.error('Usage: node --env-file=.env scripts/crosspost.mjs [--publish] [--dry-run] [--only devto|hashnode] <file.md> [...]');
  process.exit(1);
}

const norm = (s) => (s || '').trim().replace(/\/+$/, '').toLowerCase();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function parse(file) {
  const raw = fs.readFileSync(file, 'utf8');
  const m = raw.match(/^---\n([\s\S]*?)\n---\n/);
  if (!m) throw new Error(`${file}: no front matter`);
  const fm = {};
  for (const line of m[1].split('\n')) {
    const kv = line.match(/^(\w+):\s*(.*)$/);
    if (!kv) continue;
    let v = kv[2].trim();
    if (v.startsWith("'") && v.endsWith("'")) v = v.slice(1, -1).replace(/''/g, "'");
    else if (v.startsWith('"') && v.endsWith('"')) v = v.slice(1, -1);
    fm[kv[1]] = v;
  }
  for (const k of ['title', 'canonical_url', 'tags']) if (!fm[k]) throw new Error(`${file}: front matter missing ${k}`);
  if (!/^https:\/\/cloudopsdesk\.in\//.test(fm.canonical_url)) throw new Error(`${file}: canonical_url must be on https://cloudopsdesk.in`);
  return {
    file,
    raw,
    body: raw.slice(m[0].length).trim(),
    title: fm.title,
    canonical: fm.canonical_url,
    cover: fm.cover_image,
    tags: fm.tags.split(',').map((t) => t.trim()).filter(Boolean).slice(0, 4),
  };
}

// ---------- dev.to ----------
const devtoHeaders = () => ({
  'api-key': process.env.DEVTO_API_KEY,
  accept: 'application/vnd.forem.api-v1+json',
  'content-type': 'application/json',
  'user-agent': UA,
});

async function devtoExisting() {
  const all = [];
  for (let page = 1; ; page++) {
    const r = await fetch(`${DEVTO}/articles/me/all?per_page=100&page=${page}`, { headers: devtoHeaders() });
    if (!r.ok) throw new Error(`dev.to list failed: ${r.status} ${await r.text()}`);
    const batch = await r.json();
    all.push(...batch);
    if (batch.length < 100) return all;
  }
}

async function devto(post, existing) {
  const hit = existing.find((a) => norm(a.canonical_url) === norm(post.canonical) || norm(a.title) === norm(post.title));
  if (hit) return console.log(`  dev.to: skip, already exists (id ${hit.id}, ${hit.published ? 'published' : 'draft'}) ${hit.url || ''}`);
  let md = post.raw;
  if (PUBLISH) md = md.replace(/^published:\s*false\s*$/m, 'published: true');
  const willPublish = /^published:\s*true\s*$/m.test(md);
  if (DRY) return console.log(`  dev.to: would create (${willPublish ? 'published' : 'draft'})`);
  const r = await fetch(`${DEVTO}/articles`, { method: 'POST', headers: devtoHeaders(), body: JSON.stringify({ article: { body_markdown: md } }) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`dev.to create failed: ${r.status} ${JSON.stringify(j)}`);
  // Verify instead of trusting the response.
  const v = await (await fetch(`${DEVTO}/articles/me/all?per_page=100`, { headers: devtoHeaders() })).json();
  const ok = v.find((a) => a.id === j.id);
  if (!ok) throw new Error(`dev.to: created id ${j.id} but it is not listed on the account`);
  if (norm(ok.canonical_url) !== norm(post.canonical)) console.warn(`  dev.to: WARNING canonical is ${ok.canonical_url}`);
  console.log(`  dev.to: created id ${ok.id} (${ok.published ? 'published' : 'draft'}) ${ok.url}`);
}

// ---------- Hashnode ----------
async function gql(query, variables, timeoutMs = 60_000) {
  const r = await fetch(HASHNODE_GQL, {
    method: 'POST',
    redirect: 'manual',
    signal: AbortSignal.timeout(timeoutMs),
    headers: { 'content-type': 'application/json', authorization: process.env.HASHNODE_TOKEN, 'user-agent': UA },
    body: JSON.stringify({ query, variables }),
  });
  const text = await r.text();
  if (r.status >= 300 && r.status < 400) {
    throw new Error(`Hashnode API redirected (${r.status} → ${r.headers.get('location')}). Since May 2026 the Hashnode GraphQL API needs a Pro plan on the publication; upgrade under Blog dashboard → Billing, or post on Hashnode by hand.`);
  }
  let j;
  try { j = JSON.parse(text); } catch { throw new Error(`Hashnode returned non-JSON (${r.status}): ${text.slice(0, 200)}`); }
  if (j.errors?.length) throw new Error(`Hashnode: ${j.errors.map((e) => e.message).join('; ')}`);
  return j.data;
}

async function hashnodeContext() {
  const d = await gql(`query($host:String!){ publication(host:$host){ id } }`, { host: HASHNODE_HOST });
  if (!d.publication) throw new Error(`Hashnode publication ${HASHNODE_HOST} not found`);
  return d.publication.id;
}

async function hashnodePosts() {
  const out = [];
  let after = null;
  for (;;) {
    const d = await gql(
      `query($host:String!,$after:String){ publication(host:$host){ posts(first:50, after:$after){ edges{ node{ id title url canonicalUrl } } pageInfo{ hasNextPage endCursor } } } }`,
      { host: HASHNODE_HOST, after },
    );
    const p = d.publication.posts;
    out.push(...p.edges.map((e) => e.node));
    if (!p.pageInfo.hasNextPage) return out;
    after = p.pageInfo.endCursor;
  }
}

const findPost = (list, post) => list.find((p) => norm(p.canonicalUrl) === norm(post.canonical) || norm(p.title) === norm(post.title));

async function hashnode(post, pubId, existing) {
  const hit = findPost(existing, post);
  if (hit) return console.log(`  hashnode: skip, already exists ${hit.url}`);
  if (!PUBLISH) return console.log('  hashnode: not posted (no draft step; run with --publish)');
  if (DRY) return console.log('  hashnode: would publish');
  const input = {
    publicationId: pubId,
    title: post.title,
    contentMarkdown: post.body,
    originalArticleURL: post.canonical,
    tags: post.tags.map((t) => ({ slug: t, name: t })),
    ...(post.cover ? { coverImageOptions: { coverImageURL: post.cover } } : {}),
  };
  console.log('  hashnode: publishing (this can take several minutes)...');
  try {
    const d = await gql(`mutation($input:PublishPostInput!){ publishPost(input:$input){ post{ id url } } }`, { input }, 10 * 60_000);
    if (d?.publishPost?.post?.url) console.log(`  hashnode: response says ${d.publishPost.post.url}`);
  } catch (e) {
    if (!/timeout|aborted/i.test(String(e))) throw e;
    console.log('  hashnode: request timed out; checking whether the post went up anyway');
  }
  for (let i = 0; i < 20; i++) {
    const found = findPost(await hashnodePosts(), post);
    if (found) {
      if (norm(found.canonicalUrl) !== norm(post.canonical)) console.warn(`  hashnode: WARNING canonical is ${found.canonicalUrl}`);
      return console.log(`  hashnode: verified ${found.url}`);
    }
    await sleep(30_000);
  }
  throw new Error('hashnode: post not found on the publication after 10 minutes; check the dashboard before retrying');
}

// ---------- main ----------
const posts = files.map(parse);
let failed = false;

let devtoList = null;
if (only !== 'hashnode') {
  if (!process.env.DEVTO_API_KEY) { console.error('DEVTO_API_KEY not set'); failed = true; }
  else devtoList = await devtoExisting().catch((e) => { console.error(String(e)); failed = true; return null; });
}
let hn = null;
if (only !== 'devto') {
  if (!process.env.HASHNODE_TOKEN) { console.error('HASHNODE_TOKEN not set'); failed = true; }
  else {
    try { hn = { pubId: await hashnodeContext(), list: await hashnodePosts() }; }
    catch (e) { console.error(`Hashnode unavailable: ${e.message}`); failed = true; }
  }
}

for (const post of posts) {
  console.log(`${post.file}: "${post.title}"`);
  if (devtoList) await devto(post, devtoList).catch((e) => { console.error(`  ${e.message}`); failed = true; });
  if (hn) await hashnode(post, hn.pubId, hn.list).catch((e) => { console.error(`  ${e.message}`); failed = true; });
}
process.exit(failed ? 1 : 0);

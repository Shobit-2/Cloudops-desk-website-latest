// Notify IndexNow search engines (Bing, Yandex, Seznam, Naver...) that pages changed.
// Run after a production deploy, once the key file is live:
//   node scripts/indexnow.mjs                 -> every URL in the live sitemap
//   node scripts/indexnow.mjs /a /blog/b ...  -> only these paths
// The key below must match public/<key>.txt, which is served at https://cloudopsdesk.in/<key>.txt.
const HOST = 'cloudopsdesk.in';
const KEY = '81044102e012914c7eb2aaac9703caf4';
const ORIGIN = `https://${HOST}`;

const keyRes = await fetch(`${ORIGIN}/${KEY}.txt`);
if (!keyRes.ok || (await keyRes.text()).trim() !== KEY) {
  console.error(`Key file ${ORIGIN}/${KEY}.txt is not live yet (or does not match). Deploy first.`);
  process.exit(1);
}

let urls = process.argv.slice(2).map((p) => (p.startsWith('http') ? p : ORIGIN + (p.startsWith('/') ? p : `/${p}`)));
if (!urls.length) {
  const xml = await (await fetch(`${ORIGIN}/sitemap.xml`)).text();
  urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
}

const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `${ORIGIN}/${KEY}.txt`, urlList: urls }),
});
// 200 = accepted, 202 = accepted, key validation pending. Anything else is an error.
console.log(`IndexNow: ${res.status} ${res.statusText} for ${urls.length} URL(s)`);
if (res.status !== 200 && res.status !== 202) {
  console.error(await res.text());
  process.exit(1);
}

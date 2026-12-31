// GET /api/public/catalogue            the live listing (prices, availability, packages, WhatsApp number)
// GET /api/public/catalogue?slug=x     one voucher with its long texts
// GET /api/public/catalogue?full=1     everything, for the website build (prerendered pages and the sitemap)
// Public and read-only: only active vouchers and current prices; enquiry counts are never included.
import { publicCatalogue } from '../../vouchers.js';
import { corsHeaders, preflight } from './cors.js';

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export async function GET(request) {
  const q = new URL(request.url).searchParams;
  const slug = q.get('slug');
  const headers = { ...corsHeaders(request, 'GET'), 'content-type': 'application/json; charset=utf-8' };
  if (slug != null && (!SLUG.test(slug) || slug.length > 80)) return new Response(JSON.stringify({ error: 'Unknown voucher.' }), { status: 404, headers: { ...headers, 'cache-control': 'no-store' } });
  try {
    const data = await publicCatalogue({ full: q.get('full') === '1', slug });
    if (slug && !data.vouchers.length) return new Response(JSON.stringify({ error: 'Unknown voucher.' }), { status: 404, headers: { ...headers, 'cache-control': 'public, max-age=30' } });
    // full=1 is the website build: never cached, so a Publish right after a change builds from current data.
    // The browser listing keeps a short cache: a price change shows on the site within about a minute.
    const cache = q.get('full') === '1' ? 'no-store' : 'public, max-age=30, s-maxage=60, stale-while-revalidate=300';
    return new Response(JSON.stringify(data), { status: 200, headers: { ...headers, 'cache-control': cache } });
  } catch (e) {
    console.error(`[admin] public/catalogue: ${e.message}`);
    return new Response(JSON.stringify({ error: 'Catalogue unavailable.' }), { status: 503, headers: { ...headers, 'cache-control': 'no-store' } });
  }
}
export const OPTIONS = preflight('GET');

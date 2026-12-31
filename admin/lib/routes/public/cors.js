// CORS for the two public endpoints the website (cloudopsdesk.in) calls from the browser. Only the site's own origins
// are allowed; PUBLIC_SITE_ORIGINS (comma-separated) adds more, e.g. a local preview.
const SITE_ORIGINS = ['https://cloudopsdesk.in', 'https://www.cloudopsdesk.in'];
export const allowedOrigins = () => [...SITE_ORIGINS, ...String(process.env.PUBLIC_SITE_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean)];
export const originAllowed = (request) => allowedOrigins().includes(request.headers.get('origin') || '');

export function corsHeaders(request, methods) {
  const origin = request.headers.get('origin');
  const h = { vary: 'Origin', 'x-content-type-options': 'nosniff', 'x-robots-tag': 'noindex' };
  if (origin && allowedOrigins().includes(origin)) {
    Object.assign(h, { 'access-control-allow-origin': origin, 'access-control-allow-methods': methods, 'access-control-allow-headers': 'content-type', 'access-control-max-age': '600' });
  }
  return h;
}

export const preflight = (methods) => (request) => new Response(null, { status: originAllowed(request) ? 204 : 403, headers: corsHeaders(request, methods) });

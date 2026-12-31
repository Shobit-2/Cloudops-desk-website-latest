// One 1200x630 PNG per voucher for social previews (WhatsApp, LinkedIn, X) and the Product structured data image.
// Drawn from an SVG with @resvg/resvg-js; fonts are Poppins (SIL Open Font License, scripts/assets/fonts/OFL.txt).
// Our own design only: no provider logos (they are their owners' trademarks), and no price (it would go stale).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Resvg } from '@resvg/resvg-js';

const here = path.dirname(fileURLToPath(import.meta.url));
const FONTS = ['Poppins-ExtraBold.ttf', 'Poppins-Medium.ttf'].map((f) => path.join(here, 'assets', 'fonts', f));

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// Greedy word wrap by an average character width (Poppins ExtraBold is about 0.62 em per character).
function wrap(text, size, width, maxLines) {
  const per = Math.max(8, Math.floor(width / (size * 0.62)));
  const lines = [];
  let line = '';
  for (const w of String(text).split(/\s+/)) {
    if (!line) line = w;
    else if ((line + ' ' + w).length <= per) line += ' ' + w;
    else { lines.push(line); line = w; }
  }
  if (line) lines.push(line);
  if (lines.length > maxLines) { lines.length = maxLines; lines[maxLines - 1] = lines[maxLines - 1].replace(/\s*\S*$/, '') + '…'; }
  return lines;
}

function svgFor(v, logoDataUri) {
  // Size the name to fit: 2 lines at 64px, otherwise 3 lines at 54px.
  let size = 64, lines = wrap(v.name, 64, 1040, 2);
  if (lines.at(-1).endsWith('…')) { size = 54; lines = wrap(v.name, 54, 1040, 3); }
  const top = 250;
  const nameSvg = lines.map((l, i) => `<text x="80" y="${top + i * size * 1.18}" font-weight="800" font-size="${size}" fill="#ffffff">${esc(l)}</text>`).join('');
  const after = top + (lines.length - 1) * size * 1.18 + 70;
  const code = v.examCode ? `<rect x="80" y="${after - 40}" rx="12" width="${v.examCode.length * 26 + 48}" height="58" fill="#ffffff" fill-opacity="0.12"/><text x="104" y="${after}" font-weight="800" font-size="36" fill="#7dd3fc" letter-spacing="2">${esc(v.examCode)}</text>` : '';
  const kicker = `${v.provider.name}${v.category ? ` · ${v.category.name}` : ''}`.toUpperCase();
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0b1730"/><stop offset="0.6" stop-color="#0c2a4d"/><stop offset="1" stop-color="#075985"/></linearGradient>
    <radialGradient id="glow" cx="0.85" cy="0.1" r="0.6"><stop offset="0" stop-color="#38bdf8" stop-opacity="0.35"/><stop offset="1" stop-color="#38bdf8" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)"/><rect width="1200" height="630" fill="url(#glow)"/>
  ${logoDataUri ? `<image x="80" y="56" width="64" height="64" xlink:href="${logoDataUri}"/>` : ''}
  <text x="${logoDataUri ? 160 : 80}" y="101" font-weight="800" font-size="34" fill="#ffffff">CloudOps<tspan fill="#38bdf8">Desk</tspan></text>
  <rect x="860" y="60" rx="24" width="260" height="52" fill="#10b981"/><text x="990" y="95" text-anchor="middle" font-weight="800" font-size="24" fill="#ffffff" letter-spacing="1">EXAM VOUCHER</text>
  <text x="80" y="${top - size - 6}" font-weight="500" font-size="26" fill="#93c5fd" letter-spacing="2">${esc(kicker.slice(0, 60))}</text>
  ${nameSvg}
  ${code}
  <text x="80" y="560" font-weight="500" font-size="28" fill="#e2e8f0">Discounted price · confirmed on WhatsApp</text>
  <text x="1120" y="560" text-anchor="end" font-weight="800" font-size="28" fill="#38bdf8">cloudopsdesk.in</text>
</svg>`;
}

// Writes dist/<imagePath> for each voucher; returns the paths written.
export function writeVoucherImages(vouchers, { dist, imagePath, logoFile }) {
  const logo = logoFile && fs.existsSync(logoFile) ? `data:image/png;base64,${fs.readFileSync(logoFile).toString('base64')}` : null;
  const written = [];
  for (const v of vouchers) {
    if (v.imageUrl) continue; // the admin set its own image
    const rel = imagePath(v);
    const out = path.join(dist, rel);
    fs.mkdirSync(path.dirname(out), { recursive: true });
    const png = new Resvg(svgFor(v, logo), { fitTo: { mode: 'width', value: 1200 }, font: { fontFiles: FONTS, loadSystemFonts: false, defaultFontFamily: 'Poppins' } }).render().asPng();
    fs.writeFileSync(out, png);
    written.push(rel);
  }
  return written;
}

// Reads the first sheet of a CSV or Excel (.xlsx) file in the browser into rows of { header: value }.
// No library: .xlsx is a zip of XML files, unpacked with the browser's DecompressionStream.

export function parseCsv(text) {
  text = text.replace(/^\uFEFF/, '');
  const first = text.split(/\r?\n/, 1)[0] || '';
  const delim = [',', ';', '\t'].map((d) => [d, first.split(d).length]).sort((a, b) => b[1] - a[1])[0][0];
  const rows = [];
  let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) {
      if (ch === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += ch;
    } else if (ch === '"' && cell === '') q = true;
    else if (ch === delim) { row.push(cell); cell = ''; }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(cell); rows.push(row); row = []; cell = '';
    } else cell += ch;
  }
  if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
  return toObjects(rows);
}

function toObjects(rows) {
  const nonEmpty = rows.filter((r) => r.some((c) => String(c ?? '').trim() !== ''));
  if (!nonEmpty.length) return { headers: [], rows: [] };
  const headers = nonEmpty[0].map((h) => String(h ?? '').trim());
  return {
    headers,
    rows: nonEmpty.slice(1).map((r) => Object.fromEntries(headers.map((h, i) => [h, r[i] ?? '']).filter(([h]) => h))),
  };
}

// ---- xlsx ----
async function inflate(bytes) {
  const ds = new DecompressionStream('deflate-raw');
  const out = new Response(new Blob([bytes]).stream().pipeThrough(ds));
  return new Uint8Array(await out.arrayBuffer());
}

async function unzip(buf) {
  const u8 = new Uint8Array(buf);
  const dv = new DataView(buf);
  let eocd = -1;
  for (let i = u8.length - 22; i >= Math.max(0, u8.length - 65557); i--) if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
  if (eocd < 0) throw new Error('Not an Excel (.xlsx) file.');
  const count = dv.getUint16(eocd + 10, true);
  let p = dv.getUint32(eocd + 16, true);
  const files = new Map();
  const dec = new TextDecoder();
  for (let n = 0; n < count; n++) {
    if (dv.getUint32(p, true) !== 0x02014b50) throw new Error('Damaged Excel file.');
    const method = dv.getUint16(p + 10, true), size = dv.getUint32(p + 20, true);
    const nameLen = dv.getUint16(p + 28, true), extraLen = dv.getUint16(p + 30, true), commentLen = dv.getUint16(p + 32, true);
    const local = dv.getUint32(p + 42, true);
    const name = dec.decode(u8.subarray(p + 46, p + 46 + nameLen));
    files.set(name, { method, size, local });
    p += 46 + nameLen + extraLen + commentLen;
  }
  return async (name) => {
    const f = files.get(name);
    if (!f) return null;
    const start = f.local + 30 + dv.getUint16(f.local + 26, true) + dv.getUint16(f.local + 28, true);
    const data = u8.subarray(start, start + f.size);
    const raw = f.method === 0 ? data : f.method === 8 ? await inflate(data) : null;
    if (!raw) throw new Error('Unsupported compression in the Excel file.');
    return dec.decode(raw);
  };
}

const xml = (s) => new DOMParser().parseFromString(s, 'application/xml');
const byTag = (node, tag) => Array.from(node.getElementsByTagNameNS('*', tag));
const colIndex = (ref) => { let n = 0; for (const ch of ref.replace(/\d+$/, '')) n = n * 26 + (ch.charCodeAt(0) - 64); return n - 1; };

export async function parseXlsx(buf) {
  const read = await unzip(buf);
  const wb = xml((await read('xl/workbook.xml')) || '');
  const sheet = byTag(wb, 'sheet')[0];
  if (!sheet) throw new Error('The Excel file has no sheets.');
  const rid = sheet.getAttribute('r:id') || sheet.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id');
  const rels = xml((await read('xl/_rels/workbook.xml.rels')) || '<x/>');
  const target = byTag(rels, 'Relationship').find((r) => r.getAttribute('Id') === rid)?.getAttribute('Target') || 'worksheets/sheet1.xml';
  const path = target.startsWith('/') ? target.slice(1) : `xl/${target.replace(/^\.\//, '')}`;
  const sstText = await read('xl/sharedStrings.xml');
  const strings = sstText ? byTag(xml(sstText), 'si').map((si) => byTag(si, 't').map((t) => t.textContent).join('')) : [];
  const ws = xml((await read(path)) || '');
  const rows = byTag(ws, 'row').map((r) => {
    const out = [];
    for (const c of byTag(r, 'c')) {
      const t = c.getAttribute('t');
      const v = byTag(c, 'v')[0]?.textContent ?? '';
      const val = t === 's' ? strings[Number(v)] ?? '' : t === 'inlineStr' ? byTag(c, 't').map((x) => x.textContent).join('') : t === 'b' ? (v === '1' ? 'Yes' : 'No') : v;
      out[colIndex(c.getAttribute('r') || 'A1')] = val;
    }
    return Array.from(out, (x) => x ?? '');
  });
  return toObjects(rows);
}

// Excel stores dates as days since 1899-12-30.
export const excelDate = (v) => (/^\d{5}(\.\d+)?$/.test(String(v)) ? new Date(Date.UTC(1899, 11, 30) + Math.floor(Number(v)) * 864e5).toISOString().slice(0, 10) : v);

export async function readSheet(file) {
  if (file.size > 5 * 1024 * 1024) throw new Error('File too large (5 MB max).');
  if (/\.xlsx$/i.test(file.name)) return parseXlsx(await file.arrayBuffer());
  if (/\.xls$/i.test(file.name)) throw new Error('Old .xls files are not supported: save as .xlsx or CSV.');
  return parseCsv(await file.text());
}

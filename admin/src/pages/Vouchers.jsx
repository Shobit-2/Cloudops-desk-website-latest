import { useMemo, useState } from 'react';
import { useData, useFlash } from '../useData.js';
import { api, ago, dateTime, download, hashParams, setHashParams, toCsv } from '../lib.js';
import { Empty, ErrorState, Kpi, Loading, Panel, Refreshing, TabList, Table } from '../components/ui.jsx';
import { excelDate, readSheet } from '../sheet.js';

const TABS = [
  { id: 'catalogue', label: 'Voucher catalogue' }, { id: 'import', label: 'Bulk import' },
  { id: 'providers', label: 'Providers & categories' }, { id: 'packages', label: 'Support packages' }, { id: 'settings', label: 'Website settings' },
];
const SITE = 'https://cloudopsdesk.in';
const money = (v, c) => (v == null ? '–' : `${c === 'INR' ? '₹' : '$'}${Number(v).toLocaleString(c === 'INR' ? 'en-IN' : 'en-US', { maximumFractionDigits: 2 })}`);
const AVAIL_PILL = { available: 'good', limited: 'warn', on_request: 'neutral', unavailable: 'bad' };
const post = (action, body = {}) => api('/api/data/vouchers', { method: 'POST', body: { action, ...body } });

// Same rule as the server (lib/vouchers.js): shown only when both prices are valid and selling < original; rounded down.
export function discountOf(original, selling) {
  const o = Number(original), s = Number(selling);
  if (!(o > 0) || !(s > 0) || s >= o) return null;
  const pct = Math.floor(((o - s) / o) * 100 + 1e-9);
  return { savings: Math.round((o - s) * 100) / 100, pct: pct >= 1 ? pct : null };
}

// "31 Dec 2026, 9:52 pm IST (just now)": the full date and time in India time, plus how long ago.
const stamp = (v) => `${new Date(v).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true })} IST (${ago(v)})`;

export function PublishBar({ publish, onDone, children }) {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useFlash(20000);
  const pending = publish.changedAt && (!publish.publishedAt || new Date(publish.changedAt) > new Date(publish.publishedAt));
  const go = async () => {
    setBusy(true);
    try { const r = await post('publish'); setMsg(r.detail); onDone(); } catch (e) { setMsg(e.message); } finally { setBusy(false); }
  };
  return (
    <div className={`note ${pending ? 'warn' : ''}`} style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap', marginBottom: 12 }}>
      <span style={{ flex: 1 }}>
        {children || <>Prices, availability and packages show on the website within about a minute. New or renamed vouchers get their own page,
        and search engines see the new prices, after <b>Publish to website</b> (rebuilds the site, about 2 minutes).</>}
        {' '}{pending ? <b>Catalogue changed {stamp(publish.changedAt)}; not yet published.</b> : publish.publishedAt ? <>Last published <b>{stamp(publish.publishedAt)}</b>.</> : <>Not published yet.</>}
        {!publish.hookConfigured && <> Publishing needs SITE_DEPLOY_HOOK_URL set in this admin project.</>}
      </span>
      {msg && <span role="status">{msg}</span>}
      <button className="btn small primary" disabled={busy} onClick={go}>{busy ? 'Starting…' : 'Publish to website'}</button>
    </div>
  );
}

const BLANK = { name: '', exam_code: '', provider_id: '', category_id: '', short_description: '', description: '', region: '', validity: '', delivery: '', availability: 'on_request', terms: '', refund: '', official_url: '', image_url: '', seo_title: '', seo_description: '', slug: '', featured: false, active: true };
const blankPrices = (cur) => Object.fromEntries(cur.map((c) => [c, { original: '', selling: '', valid_until: '' }]));

function VoucherForm({ data, voucher, onClose, onSaved }) {
  const cur = data.options.currencies;
  const [v, setV] = useState(() => (voucher ? Object.fromEntries(Object.keys(BLANK).map((k) => [k, voucher[k] ?? BLANK[k]])) : { ...BLANK }));
  const [prices, setPrices] = useState(() => {
    const p = blankPrices(cur);
    for (const x of voucher?.prices || []) p[x.currency] = { original: x.original ?? '', selling: x.selling ?? '', valid_until: x.valid_until || '' };
    return p;
  });
  const [err, setErr] = useState(null);
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setV({ ...v, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  const setP = (c, k) => (e) => setPrices({ ...prices, [c]: { ...prices[c], [k]: e.target.value } });
  const save = async (e) => {
    e.preventDefault(); setErr(null); setBusy(true);
    const ps = cur.filter((c) => prices[c].selling !== '' || prices[c].original !== '').map((c) => ({ currency: c, ...prices[c] }));
    try {
      const r = await post('save_voucher', { id: voucher?.id, voucher: { ...v, provider_id: Number(v.provider_id), category_id: v.category_id ? Number(v.category_id) : null, slug: v.slug || null, prices: ps } });
      onSaved(`Saved ${v.name} (/vouchers/${r.slug}).`);
    } catch (x) { setErr(x.message); } finally { setBusy(false); }
  };
  const field = (k, label, props = {}) => (
    <label className="vf">{label}<input className="input" value={v[k]} onChange={set(k)} {...props} /></label>
  );
  const area = (k, label, rows = 3, max) => (
    <label className="vf full">{label}{max && <small className="note"> {v[k].length}/{max}</small>}<textarea className="input" rows={rows} value={v[k]} onChange={set(k)} maxLength={max} /></label>
  );
  return (
    <Panel title={voucher ? `Edit: ${voucher.name}` : 'New voucher'} actions={<button className="btn small" onClick={onClose}>Close</button>}>
      <form className="vform" onSubmit={save}>
        {field('name', 'Certification name *', { required: true, maxLength: 160 })}
        {field('exam_code', 'Exam code', { maxLength: 40, placeholder: 'As published by the provider' })}
        <label className="vf">Provider *<select className="input" value={v.provider_id} onChange={set('provider_id')} required>
          <option value="">Choose…</option>{data.providers.map((p) => <option key={p.id} value={p.id}>{p.name}{p.active ? '' : ' (inactive)'}</option>)}</select></label>
        <label className="vf">Category<select className="input" value={v.category_id ?? ''} onChange={set('category_id')}>
          <option value="">None</option>{data.categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
        <label className="vf">Availability<select className="input" value={v.availability} onChange={set('availability')}>
          {Object.entries(data.options.availability).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>
        {field('region', 'Region note (internal, not shown on the website)', { placeholder: 'e.g. Supplier stock for India only', maxLength: 120 })}
        {field('validity', 'Voucher validity', { placeholder: 'As stated by the provider/supplier', maxLength: 200 })}
        {field('delivery', 'Delivery timeline', { placeholder: 'e.g. After supplier confirmation', maxLength: 200 })}
        {field('official_url', 'Official certification URL', { type: 'url', maxLength: 500 })}
        {field('image_url', 'Image URL (optional)', { type: 'url', maxLength: 500 })}
        <fieldset className="vf full prices">
          <legend>Prices (leave a currency empty for "Request price"){data.settings.usdMode !== 'manual' && <> · USD is calculated from INR (Website settings), so the USD row here is not used</>}</legend>
          {cur.map((c) => {
            const d = discountOf(prices[c].original, prices[c].selling);
            const expired = prices[c].valid_until && prices[c].valid_until < new Date().toISOString().slice(0, 10);
            return (
              <div key={c} className="price-row">
                <b>{c}</b>
                <input className="input small" inputMode="decimal" placeholder="Original" aria-label={`${c} original price`} value={prices[c].original} onChange={setP(c, 'original')} />
                <input className="input small" inputMode="decimal" placeholder="Selling" aria-label={`${c} selling price`} value={prices[c].selling} onChange={setP(c, 'selling')} />
                <input className="input small" type="date" aria-label={`${c} price valid until`} title="Price valid until (optional)" value={prices[c].valid_until} onChange={setP(c, 'valid_until')} />
                <span className="note">{expired && <b style={{ color: 'var(--bad)' }}>Expired, not shown on the website. </b>}{d ? `Save ${money(d.savings, c)}${d.pct ? ` (${d.pct}%)` : ''}` : prices[c].selling && prices[c].original && Number(prices[c].selling) > Number(prices[c].original) ? <span style={{ color: 'var(--bad)' }}>selling is above original</span> : 'no discount shown'}</span>
              </div>
            );
          })}
        </fieldset>
        {area('short_description', 'Short description (cards)', 2, 300)}
        {area('description', 'Full description (voucher page; 400+ characters to be indexed by search engines)', 6, 8000)}
        {area('terms', 'Terms and conditions', 3, 4000)}
        {area('refund', 'Refund conditions', 2, 2000)}
        {field('seo_title', `SEO title (${v.seo_title.length}/60, optional)`, { maxLength: 70 })}
        {field('seo_description', `SEO description (${v.seo_description.length}/160, optional)`, { maxLength: 170 })}
        {field('slug', 'Page address /vouchers/…', { placeholder: 'auto from name', pattern: '[a-z0-9]+(-[a-z0-9]+)*' })}
        <label className="vf check"><input type="checkbox" checked={v.featured} onChange={set('featured')} /> Featured</label>
        <label className="vf check"><input type="checkbox" checked={v.active} onChange={set('active')} /> Active (shown on the website)</label>
        <div className="vf full" style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
          <button className="btn primary" disabled={busy}>{busy ? 'Saving…' : 'Save voucher'}</button>
          {err && <span className="note" role="alert" style={{ color: 'var(--bad)' }}>{err}</span>}
          {voucher?.slug && <a className="note" href={`${SITE}/vouchers/${voucher.slug}`} target="_blank" rel="noopener noreferrer">View on website</a>}
        </div>
      </form>
    </Panel>
  );
}

function BulkBar({ ids, data, onDone }) {
  const [mode, setMode] = useState('discount_pct');
  const [currency, setCurrency] = useState('INR');
  const [value, setValue] = useState('');
  const [preview, setPreview] = useState(null);
  const [msg, setMsg] = useFlash(15000);
  const run = async (apply) => {
    try {
      const r = await post('bulk_price', { ids, mode, currency, value: Number(value), preview: !apply });
      if (apply) { setPreview(null); setMsg(`Updated ${r.updated} price(s)${r.skipped.length ? `, skipped ${r.skipped.length}` : ''}.`); onDone(); } else setPreview(r);
    } catch (e) { setMsg(e.message); }
  };
  const flag = async (patch, label) => {
    try { const r = await post('set_active', { ids, ...patch }); setMsg(`${label}: ${r.updated} voucher(s).`); onDone(); } catch (e) { setMsg(e.message); }
  };
  return (
    <div className="bulk">
      <b>{ids.length} selected</b>
      <button className="btn small" onClick={() => flag({ active: true }, 'Activated')}>Activate</button>
      <button className="btn small" onClick={() => flag({ active: false }, 'Deactivated')}>Deactivate</button>
      <select className="input small" aria-label="Set availability" value="" onChange={(e) => e.target.value && flag({ availability: e.target.value }, data.options.availability[e.target.value])}>
        <option value="">Set availability…</option>{Object.entries(data.options.availability).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
      </select>
      <span className="sep" />
      <select className="input small" aria-label="Price change" value={mode} onChange={(e) => { setMode(e.target.value); setPreview(null); }}>
        <option value="discount_pct">Set discount % (from original)</option>
        <option value="selling_pct">Change selling price by %</option>
        <option value="original_pct">Change original price by %</option>
      </select>
      <select className="input small" aria-label="Currency" value={currency} onChange={(e) => { setCurrency(e.target.value); setPreview(null); }}>{data.options.currencies.map((c) => <option key={c}>{c}</option>)}</select>
      <input className="input small" style={{ width: 80, minWidth: 0 }} inputMode="decimal" aria-label="Percent" placeholder="%" value={value} onChange={(e) => { setValue(e.target.value); setPreview(null); }} />
      <button className="btn small" disabled={value === ''} onClick={() => run(false)}>Preview</button>
      {msg && <span className="note" role="status">{msg}</span>}
      {preview && (
        <div className="bulk-preview">
          <p className="note">{preview.changes.length} change(s){preview.skipped.length ? `; ${preview.skipped.length} skipped: ${preview.skipped.slice(0, 5).map((s) => `${s.name} (${s.reason})`).join('; ')}${preview.skipped.length > 5 ? ` and ${preview.skipped.length - 5} more` : ''}` : ''}.</p>
          <ul className="note">{preview.changes.slice(0, 10).map((c) => <li key={c.id}>{c.name}: {money(c.before.original, currency)} / {money(c.before.selling, currency)} → {money(c.after.original, currency)} / {money(c.after.selling, currency)}</li>)}</ul>
          <button className="btn small primary" disabled={!preview.changes.length} onClick={() => run(true)}>Apply {preview.changes.length} change(s)</button>
        </div>
      )}
    </div>
  );
}

// Export in the import template's columns (one row per voucher and currency), so an export can be edited and re-imported.
function exportRows(data) {
  const H = Object.fromEntries(data.options.importColumns.map((c) => [c.field, c.header]));
  const avail = data.options.availability;
  const rows = [];
  for (const v of data.vouchers) {
    const base = { provider: v.provider_name, category: v.category_name, name: v.name, exam_code: v.exam_code, description: v.description, region: v.region, validity: v.validity,
      delivery: v.delivery, availability: avail[v.availability], official_url: v.official_url, active: v.active ? 'Yes' : 'No', short_description: v.short_description, slug: v.slug,
      featured: v.featured ? 'Yes' : 'No', terms: v.terms, refund: v.refund };
    if (!v.prices.length) rows.push(base);
    for (const p of v.prices) rows.push({ ...base, currency: p.currency, original: p.original, selling: p.selling, valid_until: p.valid_until });
  }
  return toCsv(Object.entries(H).map(([key, label]) => ({ key, label })), rows);
}

function Catalogue({ data, reload }) {
  const [editing, setEditing] = useState(null); // null | 'new' | voucher
  const [sel, setSel] = useState(() => new Set());
  const [filter, setFilter] = useState({ provider: '', category: '', state: '' });
  const [msg, setMsg] = useFlash();
  const rows = useMemo(() => data.vouchers.filter((v) => (!filter.provider || String(v.provider_id) === filter.provider)
    && (!filter.category || String(v.category_id) === filter.category)
    && (!filter.state || (filter.state === 'active' ? v.active : filter.state === 'inactive' ? !v.active : filter.state === 'noprice' ? !v.prices.length : filter.state === 'thin' ? (v.description || '').length < 400 : v.featured)))
    .map((v) => ({ ...v, inr: v.prices.find((p) => p.currency === 'INR'), usd: v.prices.find((p) => p.currency === 'USD') })), [data, filter]);
  const toggle = (id) => setSel((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const allOn = rows.length > 0 && rows.every((r) => sel.has(r.id));
  const remove = async (v) => {
    if (!window.confirm(`Delete ${v.name}? Deactivating keeps it out of the website but keeps its history.`)) return;
    try { await post('delete_voucher', { id: v.id }); setMsg('Deleted.'); reload(); }
    catch (e) {
      if (e.status === 409 && window.confirm(`${e.message}\n\nDelete anyway? Enquiries keep the certification name.`)) { await post('delete_voucher', { id: v.id, force: true }); setMsg('Deleted.'); reload(); }
      else setMsg(e.message);
    }
  };
  const priceCell = (p, c) => (!p ? <span className="muted">request</span> : (
    <span title={p.valid_until ? `Valid until ${p.valid_until}` : undefined} style={p.expired ? { textDecoration: 'line-through', color: 'var(--muted)' } : undefined}>
      {p.original != null && p.original > p.selling && <s className="muted">{money(p.original, c)}</s>} {money(p.selling, c)}
    </span>));
  const counts = { total: data.vouchers.length, active: data.vouchers.filter((v) => v.active).length, priced: data.vouchers.filter((v) => v.prices.length).length, thin: data.vouchers.filter((v) => v.active && (v.description || '').length < 400).length };
  return (
    <>
      <div className="grid kpis">
        <Kpi label="Vouchers" value={String(counts.total)} />
        <Kpi label="Active on website" value={String(counts.active)} />
        <Kpi label="With a price" value={String(counts.priced)} tip="The rest show &quot;Request price&quot;." />
        <Kpi label="Not indexed (short description)" value={String(counts.thin)} tip="Active vouchers with a full description under 400 characters are shown but kept out of search engines, so the site has no thin pages." />
      </div>
      {editing && <div style={{ marginTop: 16 }}><VoucherForm key={editing === 'new' ? 'new' : editing.id} data={data} voucher={editing === 'new' ? null : editing} onClose={() => setEditing(null)} onSaved={(m) => { setMsg(m); setEditing(null); reload(); }} /></div>}
      <div style={{ marginTop: 16 }}>
        <Panel pad={false} title="Vouchers" actions={<>
          {msg && <span className="note" role="status">{msg}</span>}
          <select className="input small" aria-label="Provider" value={filter.provider} onChange={(e) => setFilter({ ...filter, provider: e.target.value })}><option value="">All providers</option>{data.providers.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
          <select className="input small" aria-label="Category" value={filter.category} onChange={(e) => setFilter({ ...filter, category: e.target.value })}><option value="">All categories</option>{data.categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
          <select className="input small" aria-label="Show" value={filter.state} onChange={(e) => setFilter({ ...filter, state: e.target.value })}>
            <option value="">All</option><option value="active">Active</option><option value="inactive">Inactive</option><option value="featured">Featured</option><option value="noprice">No price</option><option value="thin">Short description</option></select>
          <button className="btn small" onClick={() => download('voucher-catalogue.csv', exportRows(data))}>Export catalogue</button>
          <button className="btn small primary" onClick={() => setEditing('new')}>New voucher</button>
        </>}>
          {sel.size > 0 && <BulkBar ids={[...sel]} data={data} onDone={() => { reload(); }} />}
          {!data.vouchers.length ? <Empty title="No vouchers yet">Add one with "New voucher", or upload your price list under Bulk import.</Empty> : (
            <Table rows={rows} searchKeys={['name', 'exam_code', 'provider_name', 'slug']} initialSort={{ key: 'name', dir: 'asc' }} columns={[
              { key: 'sel', label: <input type="checkbox" aria-label="Select all shown" checked={allOn} onChange={() => setSel(allOn ? new Set() : new Set(rows.map((r) => r.id)))} />, sortable: false, noCsv: true,
                render: (v) => <input type="checkbox" aria-label={`Select ${v.name}`} checked={sel.has(v.id)} onChange={() => toggle(v.id)} /> },
              { key: 'name', label: 'Certification', wrap: true, sortValue: (v) => v.name.toLowerCase(), render: (v) => (
                <div><b>{v.name}</b>{v.exam_code && <span className="pill neutral" style={{ marginLeft: 6 }}>{v.exam_code}</span>}{v.featured && <span className="pill brand" style={{ marginLeft: 6 }}>featured</span>}
                  <div className="note">/vouchers/{v.slug}{(v.description || '').length < 400 && v.active ? ' · not indexed (short description)' : ''}</div></div>) },
              { key: 'provider_name', label: 'Provider' },
              { key: 'category_name', label: 'Category' },
              { key: 'inr', label: 'INR', sortValue: (v) => v.inr?.selling ?? null, render: (v) => priceCell(v.inr, 'INR'), csv: (v) => v.inr?.selling },
              { key: 'usd', label: 'USD', sortValue: (v) => v.usd?.selling ?? null, render: (v) => priceCell(v.usd, 'USD'), csv: (v) => v.usd?.selling },
              { key: 'disc', label: 'Discount', num: true, sortValue: (v) => Math.max(v.inr?.discountPct ?? -1, v.usd?.discountPct ?? -1), render: (v) => [v.inr, v.usd].filter((p) => p?.discountPct).map((p) => `${p.discountPct}% ${p.currency}`).join(' · ') || '–' },
              { key: 'availability', label: 'Availability', render: (v) => <span className={`pill ${AVAIL_PILL[v.availability]}`}>{data.options.availability[v.availability]}</span> },
              { key: 'active', label: 'Status', sortValue: (v) => (v.active ? 1 : 0), render: (v) => (v.active ? <span className="pill good">active</span> : <span className="pill neutral">inactive</span>) },
              { key: 'enquiries', label: 'Enquiries', num: true },
              { key: 'updated_at', label: 'Updated', sortValue: (v) => new Date(v.updated_at).getTime(), render: (v) => <span title={dateTime(v.updated_at)}>{ago(v.updated_at)}</span> },
              { key: 'act', label: '', sortable: false, noCsv: true, render: (v) => <span style={{ display: 'inline-flex', gap: 4 }}>
                <button className="btn small" onClick={() => setEditing(v)}>Edit</button><button className="btn small" onClick={() => remove(v)} aria-label={`Delete ${v.name}`}>Delete</button></span> },
            ]} />)}
        </Panel>
      </div>
    </>
  );
}

function Import({ data, reload }) {
  const [file, setFile] = useState(null);
  const [rows, setRows] = useState(null);
  const [preview, setPreview] = useState(null);
  const [report, setReport] = useState(null);
  const [update, setUpdate] = useState(false);
  const [err, setErr] = useState(null);
  const [busy, setBusy] = useState(false);
  const cols = data.options.importColumns;
  const template = () => download('voucher-import-template.csv', `\uFEFF${cols.map((c) => c.header).join(',')}\n`);
  const pick = async (e) => {
    const f = e.target.files?.[0]; if (!f) return;
    setErr(null); setPreview(null); setReport(null); setFile(f.name); setBusy(true);
    try {
      const sheet = await readSheet(f);
      if (!sheet.rows.length) throw new Error('No rows found under the header row.');
      const r = sheet.rows.map((row) => Object.fromEntries(Object.entries(row).map(([k, v]) => [k, /valid until|offer ends/i.test(k) ? excelDate(v) : v])));
      setRows(r);
      setPreview(await post('import_preview', { rows: r }));
    } catch (x) { setErr(x.message); setRows(null); } finally { setBusy(false); e.target.value = ''; }
  };
  const commit = async () => {
    setBusy(true); setErr(null);
    try { const r = await post('import_commit', { rows, updateExisting: update }); setReport(r.report); setPreview(null); reload(); }
    catch (x) { setErr(x.message); } finally { setBusy(false); }
  };
  const ACTION = { create: ['good', 'new'], update: ['warn', 'update'], unchanged: ['neutral', 'no change'], error: ['bad', 'error'] };
  return (
    <>
      <Panel title="Upload your voucher price list (CSV or Excel .xlsx)">
        <p className="note">Columns (first row = headers): {cols.slice(0, 14).map((c) => c.header).join(', ')}. Optional: {cols.slice(14).map((c) => c.header).join(', ')}.
          Prices as plain numbers (₹ and commas are fine); Currency INR or USD; one row per currency. Availability: {Object.values(data.options.availability).join(', ')}. Active Status / Featured: Yes or No.
          A voucher is matched by provider + exam code (or slug). Blank cells never clear stored values. Nothing is saved until you press Import.</p>
        <div style={{ display: 'flex', gap: 8, marginTop: 10, alignItems: 'center', flexWrap: 'wrap' }}>
          <button className="btn small" onClick={template}>Download template (CSV)</button>
          <label className="btn small primary" style={{ cursor: 'pointer' }}>{busy && !preview ? 'Reading…' : 'Choose file…'}<input type="file" accept=".csv,.xlsx,text/csv" onChange={pick} hidden /></label>
          {file && <span className="note">{file}</span>}
          {err && <span className="note" role="alert" style={{ color: 'var(--bad)' }}>{err}</span>}
        </div>
      </Panel>
      {preview && (
        <Panel pad={false} title={`Preview: ${preview.summary.total} rows · ${preview.summary.create} new · ${preview.summary.update} changed · ${preview.summary.unchanged} unchanged · ${preview.summary.error} with errors`} actions={<>
          <label className="note"><input type="checkbox" checked={update} onChange={(e) => setUpdate(e.target.checked)} /> Update existing vouchers ({preview.summary.update})</label>
          <button className="btn small primary" disabled={busy || !(preview.summary.create + (update ? preview.summary.update : 0))} onClick={commit}>{busy ? 'Importing…' : 'Import'}</button>
        </>}>
          <Table rows={preview.rows.map((r) => ({ ...r, key: r.row }))} csvName="import-preview" initialSort={{ key: 'row', dir: 'asc' }} searchKeys={['name', 'provider', 'examCode']} columns={[
            { key: 'row', label: 'Row', num: true },
            { key: 'action', label: 'Result', render: (r) => <span className={`pill ${ACTION[r.action][0]}`}>{ACTION[r.action][1]}</span> },
            { key: 'name', label: 'Certification', wrap: true, render: (r) => <>{r.name || '–'} {r.examCode && <span className="pill neutral">{r.examCode}</span>}<div className="note">{r.provider}</div></> },
            { key: 'price', label: 'Price', render: (r) => (r.price ? <>{r.price.original != null && <s className="muted">{money(r.price.original, r.price.currency)}</s>} {money(r.price.selling, r.price.currency)}</> : '–'), csv: (r) => r.price ? `${r.price.currency} ${r.price.selling}` : '' },
            { key: 'msgs', label: 'Notes', wrap: true, sortable: false, csv: (r) => [...r.errors, ...r.warnings, ...(r.changes.length ? [`changes: ${r.changes.join(', ')}`] : [])].join(' | '), render: (r) => <div className="note">
              {r.errors.map((e) => <div key={e} style={{ color: 'var(--bad)' }}>{e}</div>)}{r.warnings.map((w) => <div key={w}>{w}</div>)}
              {r.changes.length > 0 && <div>Changes: {r.changes.join(', ')}{r.existingSlug ? ` (/vouchers/${r.existingSlug})` : ''}</div>}</div> },
          ]} />
        </Panel>
      )}
      {report && (
        <Panel title={`Import report: ${report.created.length} created · ${report.updated.length} updated · ${report.skipped.length} skipped · ${report.failed.length} failed`}>
          {['failed', 'skipped', 'updated', 'created'].filter((k) => report[k].length).map((k) => (
            <details key={k} open={k === 'failed'}><summary><b>{k[0].toUpperCase() + k.slice(1)} ({report[k].length})</b></summary>
              <ul className="note">{report[k].map((r) => <li key={`${k}${r.row}`}>Row {r.row}: {r.name || '–'}{r.slug ? ` → /vouchers/${r.slug}` : ''}{r.reason ? `: ${r.reason}` : ''}{r.errors ? `: ${r.errors.join(' ')}` : ''}{r.changes ? ` (${r.changes.join(', ')})` : ''}</li>)}</ul>
            </details>))}
          <button className="btn small" style={{ marginTop: 8 }} onClick={() => download('import-report.csv', toCsv([{ key: 'kind', label: 'Result' }, { key: 'row', label: 'Row' }, { key: 'name', label: 'Certification' }, { key: 'info', label: 'Detail' }],
            ['created', 'updated', 'skipped', 'failed'].flatMap((k) => report[k].map((r) => ({ kind: k, row: r.row, name: r.name, info: r.reason || r.errors?.join(' ') || r.slug || '' })))))}>Download report</button>
        </Panel>
      )}
    </>
  );
}

function NamedList({ title, items, kind, url = false, reload }) {
  const [edit, setEdit] = useState(null);
  const [msg, setMsg] = useFlash();
  const save = async (e) => {
    e.preventDefault();
    try { await post(`save_${kind}`, { id: edit.id, item: edit }); setEdit(null); setMsg('Saved.'); reload(); } catch (x) { setMsg(x.message); }
  };
  const del = async (x) => {
    if (!window.confirm(`Delete ${x.name}?`)) return;
    try { await post(`delete_${kind}`, { id: x.id }); setMsg('Deleted.'); reload(); } catch (e2) { setMsg(e2.message); }
  };
  return (
    <Panel title={title} actions={<>{msg && <span className="note" role="status">{msg}</span>}<button className="btn small primary" onClick={() => setEdit({ name: '', slug: '', sort: 0, active: true, website_url: '' })}>Add</button></>}>
      {edit && (
        <form className="taskform" onSubmit={save} style={{ marginBottom: 12 }}>
          <input className="input grow" placeholder="Name" aria-label="Name" value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} required maxLength={80} />
          <input className="input" placeholder="slug (auto)" aria-label="Slug" value={edit.slug} onChange={(e) => setEdit({ ...edit, slug: e.target.value })} />
          {url && <input className="input grow" placeholder="Official website (optional)" aria-label="Website" value={edit.website_url || ''} onChange={(e) => setEdit({ ...edit, website_url: e.target.value })} />}
          <input className="input small" style={{ width: 70, minWidth: 0 }} type="number" aria-label="Order" title="Order" value={edit.sort} onChange={(e) => setEdit({ ...edit, sort: e.target.value })} />
          <label className="note"><input type="checkbox" checked={edit.active} onChange={(e) => setEdit({ ...edit, active: e.target.checked })} /> Active</label>
          <button className="btn small primary">Save</button><button type="button" className="btn small" onClick={() => setEdit(null)}>Cancel</button>
        </form>
      )}
      <table className="plain"><tbody>{items.map((x) => (
        <tr key={x.id}><td><b>{x.name}</b> <span className="note">{x.slug}</span> {!x.active && <span className="pill neutral">inactive</span>}</td>
          <td className="num note">{x.vouchers} voucher(s)</td>
          <td style={{ textAlign: 'right' }}><button className="btn small" onClick={() => setEdit({ ...x, website_url: x.website_url || '' })}>Edit</button> <button className="btn small" onClick={() => del(x)}>Delete</button></td></tr>))}</tbody></table>
    </Panel>
  );
}

function Packages({ data, reload }) {
  const [edit, setEdit] = useState(null);
  const [msg, setMsg] = useFlash();
  const save = async (e) => {
    e.preventDefault();
    try { await post('save_package', { id: edit.id, package: { ...edit, inclusions: edit.inclusionsText.split('\n') } }); setEdit(null); setMsg('Saved.'); reload(); } catch (x) { setMsg(x.message); }
  };
  const del = async (p) => { if (!window.confirm(`Delete ${p.name}?`)) return; try { await post('delete_package', { id: p.id }); reload(); } catch (e) { setMsg(e.message); } };
  const open = (p) => setEdit({ ...p, summary: p.summary || '', price_note: p.price_note || '', inclusionsText: (p.inclusions || []).join('\n') });
  return (
    <Panel title="Certification support packages (shown on /vouchers and voucher pages)" actions={<>{msg && <span className="note" role="status">{msg}</span>}
      <button className="btn small primary" onClick={() => open({ name: '', slug: '', service: 'preparation', summary: '', inclusions: [], price_note: '', sort: 0, active: true })}>Add package</button></>}>
      <p className="note" style={{ marginBottom: 10 }}>Describe only what the team really provides. No pass guarantees, and nothing that breaks exam rules (no proxy exams or exam dumps).</p>
      {edit && (
        <form className="vform" onSubmit={save} style={{ marginBottom: 16 }}>
          <label className="vf">Name<input className="input" value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} required maxLength={80} /></label>
          <label className="vf">Enquiry option<select className="input" value={edit.service} onChange={(e) => setEdit({ ...edit, service: e.target.value })}>{Object.entries(data.options.services).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>
          <label className="vf full">Summary<textarea className="input" rows={2} maxLength={400} value={edit.summary} onChange={(e) => setEdit({ ...edit, summary: e.target.value })} /></label>
          <label className="vf full">Inclusions (one per line)<textarea className="input" rows={5} value={edit.inclusionsText} onChange={(e) => setEdit({ ...edit, inclusionsText: e.target.value })} /></label>
          <label className="vf">Pricing information (optional)<input className="input" maxLength={200} placeholder="e.g. Quoted per certification" value={edit.price_note} onChange={(e) => setEdit({ ...edit, price_note: e.target.value })} /></label>
          <label className="vf">Order<input className="input" type="number" value={edit.sort} onChange={(e) => setEdit({ ...edit, sort: e.target.value })} /></label>
          <label className="vf check"><input type="checkbox" checked={edit.active} onChange={(e) => setEdit({ ...edit, active: e.target.checked })} /> Active</label>
          <div className="vf full"><button className="btn small primary">Save package</button> <button type="button" className="btn small" onClick={() => setEdit(null)}>Cancel</button></div>
        </form>
      )}
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))' }}>
        {data.packages.map((p) => (
          <div key={p.id} className="panel panel-b">
            <b>{p.name}</b> {!p.active && <span className="pill neutral">inactive</span>}<div className="note">{data.options.services[p.service]}</div>
            <p className="note">{p.summary}</p><ul className="note">{p.inclusions.map((i) => <li key={i}>{i}</li>)}</ul>
            {p.price_note && <p className="note"><b>{p.price_note}</b></p>}
            <button className="btn small" onClick={() => open(p)}>Edit</button> <button className="btn small" onClick={() => del(p)}>Delete</button>
          </div>))}
      </div>
    </Panel>
  );
}

const USD_MODE_LABEL = {
  live: "Calculated from INR at today's exchange rate (updates automatically)",
  fixed: 'Calculated from INR at a fixed rate I set',
  manual: 'Entered per voucher (fixed rate only fills vouchers with no USD price, marked approx.)',
};

function Settings({ data, reload }) {
  const [s, setS] = useState({ whatsapp: data.settings.whatsapp, usdMode: data.settings.usdMode || 'live', inrPerUsd: data.settings.inrPerUsd, team: data.settings.team.join('\n') });
  const [msg, setMsg] = useFlash();
  const [busy, setBusy] = useState(false);
  const save = async (e) => {
    e.preventDefault();
    try { await post('save_settings', { settings: { whatsapp: s.whatsapp, usdMode: s.usdMode, inrPerUsd: Number(s.inrPerUsd), team: s.team.split('\n') } }); setMsg('Saved. The website uses the new settings within a minute; press Publish to website to update the pre-built pages.'); reload(); }
    catch (x) { setMsg(x.message); }
  };
  const refresh = async () => {
    setBusy(true);
    try { await post('refresh_fx'); setMsg('Exchange rate updated.'); reload(); } catch (x) { setMsg(x.message); } finally { setBusy(false); }
  };
  const fx = data.fx;
  return (
    <Panel title="Website settings">
      <form className="vform" onSubmit={save}>
        <label className="vf">Business WhatsApp number (digits with country code)<input className="input" value={s.whatsapp} onChange={(e) => setS({ ...s, whatsapp: e.target.value })} required /></label>
        <label className="vf">USD prices on the website
          <select className="input" value={s.usdMode} onChange={(e) => setS({ ...s, usdMode: e.target.value })}>
            {Object.entries(USD_MODE_LABEL).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
          </select></label>
        <div className="vf full note">
          {fx
            ? <>Today&apos;s rate: <b>₹{fx.rate} per $1</b> ({fx.source}{fx.date ? `, ${fx.date}` : ''}; checked {ago(fx.fetchedAt)}{fx.stale ? '; sources unreachable, using the last good rate' : ''}).</>
            : <>Today&apos;s rate has not been fetched yet.</>}
          {' '}<button type="button" className="btn small" disabled={busy} onClick={refresh}>{busy ? 'Checking…' : 'Check rate now'}</button>
          {s.usdMode === 'live' && <> Every USD price = INR price ÷ this rate, rounded to whole dollars, refreshed every 6 hours. You only edit INR prices.</>}
        </div>
        <label className="vf">{s.usdMode === 'fixed' ? 'Fixed rate: rupees per $1' : 'Fallback rate: rupees per $1 (used if today\'s rate is unavailable; 0 = off)'}
          <input className="input" type="number" min={0} max={500} step="0.01" value={s.inrPerUsd} onChange={(e) => setS({ ...s, inrPerUsd: e.target.value })} /></label>
        <label className="vf full">Team members who can be assigned enquiries (one per line)<textarea className="input" rows={4} value={s.team} onChange={(e) => setS({ ...s, team: e.target.value })} /></label>
        <p className="note vf full">Calculated USD prices are shown on the website as normal prices; the discount % is the INR one. They are not sent to Google, because the rate changes daily; Google gets the INR price. While USD is calculated, USD prices entered on vouchers are ignored.</p>
        <div className="vf full"><button className="btn small primary">Save settings</button> {msg && <span className="note" role="status">{msg}</span>}</div>
      </form>
    </Panel>
  );
}

export default function Vouchers() {
  const { data, loading, error, refreshError, reload } = useData('/api/data/vouchers');
  const [tab, setTabState] = useState(() => (TABS.some((t) => t.id === hashParams().get('tab')) ? hashParams().get('tab') : 'catalogue'));
  const setTab = (t) => { setTabState(t); setHashParams({ tab: t === 'catalogue' ? null : t }); };
  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (loading && !data) return <section className="panel"><Loading rows={6} label="voucher catalogue" /></section>;
  return (
    <>
      <Refreshing loading={loading} error={refreshError} onRetry={reload} />
      <PublishBar publish={data.publish} onDone={reload} />
      <TabList label="Voucher sections" items={TABS} value={tab} onChange={setTab} style={{ marginBottom: 16 }} />
      {tab === 'catalogue' && <Catalogue data={data} reload={reload} />}
      {tab === 'import' && <Import data={data} reload={reload} />}
      {tab === 'providers' && <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))' }}>
        <NamedList title="Certification providers" items={data.providers} kind="provider" url reload={reload} />
        <NamedList title="Categories" items={data.categories} kind="category" reload={reload} /></div>}
      {tab === 'packages' && <Packages data={data} reload={reload} />}
      {tab === 'settings' && <Settings data={data} reload={reload} />}
    </>
  );
}

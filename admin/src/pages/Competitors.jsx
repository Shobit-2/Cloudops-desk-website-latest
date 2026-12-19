import { useState } from 'react';
import { useData, useFlash } from '../useData.js';
import { ago, api, date, num, shortDay } from '../lib.js';
import { ErrorState, Empty, Loading, Panel, Refreshing, Source, Table } from '../components/ui.jsx';

const BLANK = { domain: '', name: '', notes: '' };
const host = (u) => { try { return new URL(u).pathname || '/'; } catch { return u; } };

function Pages({ id }) {
  const { data, loading, error } = useData(`/api/data/competitors?id=${id}`);
  if (error) return <ErrorState error={error} />;
  if (loading && !data) return <Loading rows={3} label="pages" />;
  return (
    <Table rows={data.pages.map((p) => ({ ...p, key: p.url }))} csvName={`competitor-${id}-pages`} searchKeys={['url']} initialSort={{ key: 'lastmod', dir: 'desc' }} pageSize={25} columns={[
      { key: 'url', label: 'Page', wrap: true, render: (p) => <a href={p.url} target="_blank" rel="noopener noreferrer">{host(p.url)}</a> },
      { key: 'lastmod', label: 'Updated (sitemap)', render: (p) => (p.lastmod ? shortDay(p.lastmod) : '–'), tip: 'The date the competitor gives in its sitemap; not every site keeps it accurate.' },
      { key: 'first_seen', label: 'First seen', render: (p) => shortDay(p.first_seen) },
      { key: 'last_seen', label: 'Last seen', render: (p) => shortDay(p.last_seen) },
    ]} />
  );
}

export default function Competitors() {
  const { data, loading, error, refreshError, reload } = useData('/api/data/competitors');
  const [form, setForm] = useState(BLANK);
  const [open, setOpen] = useState(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useFlash();
  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (loading && !data) return <section className="panel"><Loading rows={5} label="competitors" /></section>;
  const post = async (body, done) => {
    try { const r = await api('/api/data/competitors', { method: 'POST', body }); if (done) setMsg(typeof done === 'function' ? done(r) : done); reload(); return true; }
    catch (e) { setMsg(e.message); return false; }
  };
  const add = async (e) => { e.preventDefault(); setBusy(true); if (await post({ action: 'create', competitor: form }, 'Added. Its sitemap is read on the next check.')) setForm(BLANK); setBusy(false); };
  const check = async () => { setBusy(true); await post({ action: 'check' }, (r) => (r.status === 'ok' ? `Checked: ${r.detail}.` : `Check ${r.status}: ${r.detail || ''}`)); setBusy(false); };
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const byId = new Map(data.competitors.map((c) => [c.id, c]));
  return (
    <>
      <Refreshing loading={loading} error={refreshError} onRetry={reload} />
      <p className="note" style={{ marginBottom: 12 }}>
        Competitors you add here have their public sitemaps read once a day (only robots.txt and sitemap files, no other pages) to show the pages they
        publish and remove. The first check is the starting point; pages found after it count as new. Their traffic, rankings and keywords are not
        available from free sources and are not estimated.
      </p>
      <Panel title="Add a competitor" actions={msg && <span className="note" role="status">{msg}</span>}>
        <form className="taskform" onSubmit={add}>
          <input className="input grow" placeholder="Domain, e.g. example.com" aria-label="Domain" value={form.domain} onChange={set('domain')} maxLength={253} required />
          <input className="input grow" placeholder="Name (optional)" aria-label="Name" value={form.name} onChange={set('name')} maxLength={100} />
          <input className="input grow" placeholder="Notes (optional)" aria-label="Notes" value={form.notes} onChange={set('notes')} maxLength={2000} />
          <button className="btn primary small" disabled={busy || !form.domain.trim()}>Add</button>
        </form>
      </Panel>
      <div style={{ marginTop: 16 }}>
        <Panel pad={false} title={`Competitors (${data.competitors.length} of ${data.limits.competitors})`} actions={<>
          <Source name="Competitor sitemaps" />
          <button className="btn small" disabled={busy || !data.competitors.length} onClick={check}>{busy ? 'Checking…' : 'Check now'}</button>
        </>}>
          {data.competitors.length ? (
            <Table rows={data.competitors.map((c) => ({ ...c, key: c.id }))} csvName="competitors" initialSort={{ key: 'new_pages', dir: 'desc' }} columns={[
              { key: 'domain', label: 'Competitor', wrap: true, render: (c) => <>
                <b>{c.name || c.domain}</b> {c.name && <span className="note">{c.domain}</span>}
                {c.notes && <div className="note">{c.notes}</div>}
                {c.last_error && <div className="note" style={{ color: 'var(--bad)' }}>Last check failed: {c.last_error}</div>}
              </> },
              { key: 'pages', label: 'Pages in sitemap', num: true, render: (c) => (c.ok_at ? <>{num(c.pages)}{c.truncated && <span className="note"> (first {num(data.limits.urlsPerCompetitor)})</span>}</> : '–') },
              { key: 'new_pages', label: `New (${data.days} days)`, num: true, render: (c) => (c.baseline_at ? num(c.new_pages) : '–'), tip: 'Pages that appeared after the first check.' },
              { key: 'removed', label: 'Removed', num: true, render: (c) => (c.ok_at ? num(c.removed) : '–'), tip: 'Pages no longer in the sitemap at the last successful check.' },
              { key: 'ok_at', label: 'Last checked', render: (c) => (c.checked_at ? <span title={date(c.checked_at)}>{ago(c.checked_at)}</span> : 'not yet'), sortValue: (c) => (c.checked_at ? Date.parse(c.checked_at) : 0) },
              { key: 'act', label: '', sortable: false, noCsv: true, render: (c) => <span style={{ display: 'inline-flex', gap: 6 }}>
                <button className="btn small" aria-expanded={open === c.id} onClick={() => setOpen(open === c.id ? null : c.id)}>{open === c.id ? 'Hide pages' : 'Pages'}</button>
                <button className="btn small" onClick={() => window.confirm(`Remove ${c.domain} and its stored pages?`) && post({ action: 'delete', id: c.id }, 'Removed.')}>Remove</button>
              </span> },
            ]} />
          ) : <Empty title="No competitors yet">Add one above.</Empty>}
        </Panel>
      </div>
      {open && byId.get(open) && (
        <div style={{ marginTop: 16 }}><Panel pad={false} title={`Pages: ${byId.get(open).name || byId.get(open).domain}`}><Pages id={open} /></Panel></div>
      )}
      <div style={{ marginTop: 16 }}>
        <Panel pad={false} title={`New competitor pages (${data.days} days)`} actions={<Source name="Competitor sitemaps" />}>
          {data.newPages.length ? (
            <Table rows={data.newPages.map((p) => ({ ...p, key: p.url, who: byId.get(p.competitor_id)?.name || byId.get(p.competitor_id)?.domain }))} csvName="competitor-new-pages" searchKeys={['url', 'who']} initialSort={{ key: 'first_seen', dir: 'desc' }} columns={[
              { key: 'who', label: 'Competitor' },
              { key: 'url', label: 'Page', wrap: true, render: (p) => <a href={p.url} target="_blank" rel="noopener noreferrer">{host(p.url)}</a> },
              { key: 'first_seen', label: 'First seen', render: (p) => shortDay(p.first_seen) },
              { key: 'lastmod', label: 'Updated (sitemap)', render: (p) => (p.lastmod ? shortDay(p.lastmod) : '–') },
            ]} />
          ) : <Empty title="No new pages yet">New pages show up from the second daily check on.</Empty>}
        </Panel>
      </div>
    </>
  );
}

import { useState } from 'react';
import { useData, useFlash } from '../useData.js';
import { api, ago, dateTime, num, path } from '../lib.js';
import { ErrorState, Empty, Kpi, Loading, Panel, Source, Table, Tip, Refreshing, TabList } from '../components/ui.jsx';

const SEV = { error: 'bad', warning: 'warn', notice: 'neutral' };
const SEV_ORDER = { error: 0, warning: 1, notice: 2 };
const ms = (v) => (v == null ? '–' : v >= 1000 ? `${(v / 1000).toFixed(1)} s` : `${v} ms`);
const scorePill = (s) => (s == null ? '–' : <span className={`pill ${s >= 90 ? 'good' : s >= 50 ? 'warn' : 'bad'}`}>{s}</span>);
const yes = (v, good = true) => (v == null ? '–' : <span className={`pill ${v === good ? 'good' : 'bad'}`}>{v ? 'yes' : 'no'}</span>);
const count = (n, one) => (n == null ? '' : n > 1 ? <span className="pill bad" style={{ marginLeft: 6 }}>{n} {one}s</span> : n === 0 ? <span className="pill bad" style={{ marginLeft: 6 }}>none</span> : null);

// Everything the crawler read on one page, so it is visible why each check passed or failed (audit CR-13).
function PageDetails({ p, issues, rules, onClose }) {
  const rows = [
    ['URL fetched', p.fetch_url || p.url],
    ['HTTP status', p.error ? `failed: ${p.error}` : `${p.status ?? '–'}${p.redirect_to ? ` → ${p.redirect_to}` : ''}`],
    ['Response time / size', `${ms(p.ms)} · ${p.bytes == null ? '–' : `${num(Math.round(p.bytes / 1024))} KB`}`],
    ['Title', <>{p.title || '–'}{p.title && <span className="note"> ({p.title.length} chars)</span>}{count(p.title_count, 'tag')}</>],
    ['Meta description', <>{p.description || '–'}{p.description && <span className="note"> ({p.description.length} chars)</span>}{count(p.desc_count, 'tag')}</>],
    ['Canonical', <>{p.canonical || '–'}{count(p.canonical_count, 'tag')}</>],
    ['Robots meta', p.robots || '– (none: indexable)'],
    ['X-Robots-Tag header', p.x_robots || '–'],
    ['Mobile viewport tag', yes(p.viewport)],
    ['<html lang>', p.lang || <span className="pill bad">missing</span>],
    ['og:image', yes(p.og_image)],
    ['H1', <>{p.h1 || '–'} <span className="note">({p.h1_count ?? '–'} H1)</span></>],
    ['Words in main content', num(p.words)],
    ['Images', p.images == null ? '–' : `${p.images} · ${p.images_no_alt} without alt · ${p.images_no_size} without width/height · ${p.external_images ?? 0} hosted elsewhere`],
    ['Structured data', `${p.schema_types?.length ? p.schema_types.join(', ') : 'none'}${p.schema_errors ? ` · ${p.schema_errors} block(s) do not parse` : ''}`],
    ['Links', `${p.internal_links ?? '–'} internal, ${p.external_links ?? '–'} external out · ${p.content_inlinks ?? '–'} in from main content (${p.inlinks ?? '–'} incl. menus)`],
    ['Sitemap lastmod', p.lastmod || '–'],
    ['Checked', dateTime(p.checked_at)],
  ];
  return (
    <Panel title={`Page details: ${path(p.url)}`} actions={<button className="btn small" onClick={onClose}>Close</button>}>
      <table className="kv"><tbody>{rows.map(([k, v]) => <tr key={k}><th style={{ textAlign: 'left', paddingRight: 16, whiteSpace: 'nowrap' }}>{k}</th><td style={{ wordBreak: 'break-word' }}>{v}</td></tr>)}</tbody></table>
      <h4 style={{ marginTop: 14 }}>Open issues on this page</h4>
      {issues.length ? <ul>{issues.map((i) => <li key={i.key}><span className={`pill ${SEV[i.severity]}`}>{i.severity}</span> {rules[i.rule]?.title || i.rule}{i.detail ? `: ${i.detail}` : ''}</li>)}</ul> : <p className="note">None: every check passed.</p>}
    </Panel>
  );
}

export default function Audit() {
  const { data, loading, error, refreshError, reload } = useData('/api/data/audit');
  const [view, setView] = useState('open');
  const [busy, setBusy] = useState(null);
  const [msg, setMsg] = useFlash();
  const [detailUrl, setDetailUrl] = useState(null);
  const act = async (label, fn) => {
    setBusy(label); setMsg(null);
    try { setMsg(await fn()); reload(); } catch (e) { setMsg(`Failed: ${e.message}`); } finally { setBusy(null); }
  };
  const runAudit = () => act('run', async () => { const r = await api('/api/sync?source=crawl', { method: 'POST' }); return `Audit finished: ${r.results[0].detail || r.results[0].status}`; });
  const recheck = (url) => act(url, async () => { const r = await api('/api/data/audit', { method: 'POST', body: { action: 'recheck', url } }); return `Re-checked ${path(url)}: ${r.detail}`; });
  const setStatus = (key, action) => act(key, async () => { await api('/api/data/audit', { method: 'POST', body: { action, key } }); return action === 'ignore' ? 'Issue ignored.' : 'Issue reopened.'; });

  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (loading && !data) return <section className="panel"><Loading rows={8} label="the audit results" /></section>;
  const runBtn = <button className="btn primary small" disabled={!!busy} onClick={runAudit}>{busy === 'run' ? 'Crawling…' : 'Run audit now'}</button>;
  if (!data.lastRun) return <section className="panel"><Empty title="No audit yet">The crawler checks every sitemap page like a search engine does. It runs daily; start the first one now.<div style={{ marginTop: 12 }}>{runBtn}</div></Empty></section>;

  const { summary: s, rules } = data;
  const openByUrl = data.issues.filter((i) => i.status === 'open').reduce((m, i) => m.set(i.url, (m.get(i.url) || 0) + 1), new Map());
  const psiByUrl = new Map(data.psi.map((p) => [p.url, p]));
  const issues = data.issues.filter((i) => i.status === view).map((i) => ({ ...i, title: rules[i.rule]?.title || i.rule, fix: rules[i.rule]?.fix }));
  const byRule = Object.values(data.issues.filter((i) => i.status === 'open').reduce((m, i) => {
    m[i.rule] ||= { rule: i.rule, severity: i.severity, title: rules[i.rule]?.title || i.rule, fix: rules[i.rule]?.fix, pages: 0 };
    m[i.rule].pages++; return m;
  }, {})).sort((a, b) => SEV_ORDER[a.severity] - SEV_ORDER[b.severity] || b.pages - a.pages);
  const detailPage = detailUrl ? data.pages.find((p) => p.url === detailUrl) : null;
  const psiScores = data.psi.filter((p) => p.score != null);
  const avgPsi = psiScores.length ? Math.round(psiScores.reduce((a, p) => a + p.score, 0) / psiScores.length) : null;

  return (
    <>
      <Refreshing loading={loading} error={refreshError} onRetry={reload} />
      <div className="ai-meta" style={{ marginBottom: 14 }}>
        <span>Last full crawl <b>{dateTime(data.lastRun.finished_at || data.lastRun.started_at)}</b> ({ago(data.lastRun.finished_at || data.lastRun.started_at)}): {data.lastRun.detail}</span>
        {runBtn}
        {msg && <span className="note" role="status">{msg}</span>}
      </div>
      <div className="grid kpis">
        <Kpi label="Pages without errors" value={s.pages ? `${s.healthy} / ${s.pages}` : '–'} source={<Source name="Own crawler" />} tip="Sitemap pages with no open error-level issue." />
        <Kpi label="Errors" value={num(s.open.error)} source={<Source name="Own crawler" />} tip="Problems that stop indexing or break the page for visitors." />
        <Kpi label="Warnings" value={num(s.open.warning)} source={<Source name="Own crawler" />} tip="Problems likely to cost rankings or clicks." />
        <Kpi label="Notices" value={num(s.open.notice)} source={<Source name="Own crawler" />} tip="Worth a look; not urgent." />
        <Kpi label="Fixed in 30 days" value={num(s.resolved30d)} source={<Source name="Own crawler" />} tip="Issues that a later crawl no longer found." />
        <Kpi label="Mobile PageSpeed (avg)" value={avgPsi == null ? '–' : `${avgPsi}`} source={<Source name="PageSpeed Insights" />} tip={psiScores.length ? `Average Lighthouse performance score of ${psiScores.length} tested pages.` : 'Needs PAGESPEED_API_KEY. See Integrations.'} />
      </div>

      <div style={{ marginTop: 16 }}>
        <Panel pad={false} title="Open issues by type">
          {byRule.length ? <Table rows={byRule.map((r) => ({ ...r, key: r.rule }))} initialSort={{ key: 'severity', dir: 'asc' }} columns={[
            { key: 'severity', label: 'Severity', sortValue: (r) => SEV_ORDER[r.severity], render: (r) => <span className={`pill ${SEV[r.severity]}`}>{r.severity}</span> },
            { key: 'title', label: 'Issue', wrap: true },
            { key: 'pages', label: 'Pages', num: true },
            { key: 'fix', label: 'How to fix', wrap: true },
          ]} /> : <Empty title="No open issues">Every check passed on the last crawl.</Empty>}
        </Panel>
      </div>

      <div style={{ marginTop: 16 }}>
        <Panel pad={false} title="Issues" actions={
          <TabList label="Issue status" items={['open', 'ignored', 'resolved'].map((v) => ({ id: v, label: v[0].toUpperCase() + v.slice(1) }))} value={view} onChange={setView} />}>
          <Table key={view} rows={issues} csvName={`audit-${view}`} searchKeys={['url', 'title', 'detail']} initialSort={{ key: 'severity', dir: 'asc' }} empty={view === 'open' ? 'No open issues.' : 'None.'} columns={[
            { key: 'severity', label: 'Severity', sortValue: (i) => SEV_ORDER[i.severity], render: (i) => <span className={`pill ${SEV[i.severity]}`}>{i.severity}</span> },
            { key: 'title', label: 'Issue', wrap: true, render: (i) => <>{i.title} {i.fix && <Tip text={i.fix} />}</> },
            { key: 'url', label: 'Page', wrap: true, render: (i) => <a href={i.url} target="_blank" rel="noopener noreferrer">{path(i.url)}</a> },
            { key: 'detail', label: 'Detail', wrap: true, render: (i) => i.detail || '–' },
            { key: 'first_seen', label: view === 'resolved' ? 'Fixed' : 'Since', render: (i) => ago(view === 'resolved' ? i.resolved_at : i.first_seen), sortValue: (i) => new Date(view === 'resolved' ? i.resolved_at : i.first_seen).getTime() },
            { key: 'actions', label: '', sortable: false, noCsv: true, render: (i) => (
              <span style={{ display: 'inline-flex', gap: 6 }}>
                {view !== 'resolved' && <button className="btn small" disabled={!!busy} onClick={() => setStatus(i.key, view === 'ignored' ? 'reopen' : 'ignore')}>{view === 'ignored' ? 'Reopen' : 'Ignore'}</button>}
                {data.pages.some((p) => p.url === i.url && p.in_sitemap) && <button className="btn small" disabled={!!busy} onClick={() => recheck(i.url)}>{busy === i.url ? 'Checking…' : 'Re-check'}</button>}
              </span>) },
          ]} />
        </Panel>
      </div>

      <div style={{ marginTop: 16 }}>
        <Panel pad={false} title="Pages">
          <Table rows={data.pages.filter((p) => p.in_sitemap).map((p) => ({ ...p, key: p.url, issues: openByUrl.get(p.url) || 0, psi: psiByUrl.get(p.url) }))} csvName="audit-pages" searchKeys={['url', 'title']} initialSort={{ key: 'issues', dir: 'desc' }} columns={[
            { key: 'url', label: 'Page', wrap: true, render: (p) => <a href={p.url} target="_blank" rel="noopener noreferrer">{path(p.url)}</a> },
            { key: 'status', label: 'HTTP', render: (p) => <span className={`pill ${p.status === 200 ? 'good' : 'bad'}`}>{p.status ?? 'failed'}</span> },
            { key: 'issues', label: 'Open issues', num: true },
            { key: 'title', label: 'Title', wrap: true, sortValue: (p) => p.title?.length ?? null, render: (p) => (p.title ? <>{p.title} <span className="note">({p.title.length})</span></> : '–') },
            { key: 'desc', label: 'Description', num: true, sortValue: (p) => p.description?.length ?? null, render: (p) => (p.description ? `${p.description.length} chars` : '–'), csv: (p) => p.description || '' },
            { key: 'words', label: 'Words', num: true, tip: 'Words in the main content (the <main> element, or the page without its header, menus and footer).', render: (p) => num(p.words) },
            { key: 'content_inlinks', label: 'Links in', num: true, tip: 'Pages linking to this one from their main content. The menu and footer are not counted (they link to the same pages from every page); the number in brackets includes them.', render: (p) => (p.content_inlinks == null ? '–' : <>{num(p.content_inlinks)} <span className="muted">({num(p.inlinks)})</span></>), csv: (p) => p.content_inlinks },
            { key: 'schema', label: 'Structured data', wrap: true, sortValue: (p) => p.schema_types?.length ?? 0, render: (p) => (p.schema_types?.length ? p.schema_types.join(', ') : '–'), csv: (p) => (p.schema_types || []).join(' ') },
            { key: 'ms', label: 'Response', num: true, render: (p) => ms(p.ms) },
            { key: 'psi', label: 'PageSpeed', num: true, sortValue: (p) => p.psi?.score ?? null, render: (p) => scorePill(p.psi?.score), csv: (p) => p.psi?.score ?? '' },
            { key: 'actions', label: '', sortable: false, noCsv: true, render: (p) => (
              <span style={{ display: 'inline-flex', gap: 6 }}>
                <button className="btn small" onClick={() => setDetailUrl(detailUrl === p.url ? null : p.url)} aria-expanded={detailUrl === p.url}>Details</button>
                <button className="btn small" disabled={!!busy} onClick={() => recheck(p.url)}>{busy === p.url ? 'Checking…' : 'Re-check'}</button>
              </span>) },
          ]} />
        </Panel>
      </div>
      {detailPage && <div style={{ marginTop: 16 }}><PageDetails p={detailPage} rules={rules} issues={data.issues.filter((i) => i.status === 'open' && i.url === detailPage.url)} onClose={() => setDetailUrl(null)} /></div>}

      <div style={{ marginTop: 16 }}>
        <Panel pad={false} title="PageSpeed (mobile)">
          {data.psi.length ? <Table rows={data.psi.map((p) => ({ ...p, key: p.url }))} csvName="pagespeed" searchKeys={['url']} initialSort={{ key: 'score', dir: 'asc' }} columns={[
            { key: 'url', label: 'Page', wrap: true, render: (p) => <a href={`https://pagespeed.web.dev/analysis?url=${encodeURIComponent(p.url)}`} target="_blank" rel="noopener noreferrer">{path(p.url)}</a> },
            { key: 'score', label: 'Score', num: true, render: (p) => (p.error ? <span className="pill neutral" title={p.error}>failed</span> : <>{scorePill(p.score)}{p.last_error && <span className="pill neutral" title={`Latest test failed: ${p.last_error}`} style={{ marginLeft: 4 }}>!</span>}</>) },
            { key: 'lcp_ms', label: 'LCP (lab)', num: true, tip: 'Largest Contentful Paint. Good: under 2.5 s.', render: (p) => ms(p.lcp_ms) },
            { key: 'cls', label: 'CLS (lab)', num: true, tip: 'Cumulative Layout Shift. Good: under 0.1.', render: (p) => (p.cls == null ? '–' : p.cls.toFixed(3)) },
            { key: 'tbt_ms', label: 'TBT (lab)', num: true, tip: 'Total Blocking Time, the lab stand-in for INP. Good: under 200 ms.', render: (p) => ms(p.tbt_ms) },
            { key: 'field', label: 'Real users (CrUX)', wrap: true, tip: 'Core Web Vitals from real Chrome users, only when Google has enough visits to this page.', sortValue: (p) => p.field_lcp_ms, render: (p) => (p.field_category ? `${p.field_category} · LCP ${ms(p.field_lcp_ms)} · INP ${ms(p.field_inp_ms)} · CLS ${p.field_cls?.toFixed(2) ?? '–'}` : 'not enough data'), csv: (p) => p.field_category || '' },
            { key: 'checked_at', label: 'Tested', render: (p) => ago(p.checked_at), sortValue: (p) => new Date(p.checked_at).getTime() },
          ]} /> : <Empty title="No PageSpeed tests yet">Add PAGESPEED_API_KEY in Vercel; then a few pages are tested every day. See <a href="#/integrations">Integrations</a>.</Empty>}
        </Panel>
      </div>
    </>
  );
}

import { useState } from 'react';
import { useData, useFlash } from '../useData.js';
import { api, hashParams, num, pos, path, setHashParams, shortDay } from '../lib.js';
import { ErrorState, Empty, Loading, Panel, Refreshing, Source, TabList, Table, VerdictPill } from '../components/ui.jsx';

const STATUS = { idea: 'Idea', planned: 'Planned', writing: 'Writing', review: 'Review', published: 'Published', optimize: 'Optimization required' };
const TABS = [{ id: 'inventory', label: 'Inventory' }, { id: 'ideas', label: 'Ideas from searches' }, { id: 'calendar', label: 'Calendar' }];
const pageLink = (url) => <a href={url} target="_blank" rel="noopener noreferrer">{path(url)}</a>;

// Shared "add" helper: a suggestion becomes a task or a calendar item once (origin_key), never twice.
function useAdd(reload) {
  const [msg, setMsg] = useFlash();
  const add = async (kind, payload, done) => {
    try {
      await api(kind === 'task' ? '/api/data/tasks' : '/api/data/content', { method: 'POST', body: { action: 'create', [kind === 'task' ? 'task' : 'item']: payload } });
      setMsg(done); reload?.();
    } catch (e) { setMsg(e.status === 409 ? 'Already added.' : `Not added: ${e.message}`); }
  };
  return [msg, add];
}

function Inventory() {
  const { data, loading, error, refreshError, reload } = useData('/api/data/content?view=inventory');
  const [msg, add] = useAdd();
  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (loading && !data) return <section className="panel"><Loading rows={6} label="the content inventory" /></section>;
  if (!data.pages.length) return <section className="panel"><Empty title="No pages yet">The inventory lists sitemap pages found by the site crawler. Run the technical audit from <a href="#/audit">Technical audit</a>.</Empty></section>;
  const { gsc, ga } = data.window;
  const taskFor = (p) => {
    const bad = p.checks.filter((c) => c.ok === false);
    add('task', {
      title: `Improve ${p.path}: ${bad.map((c) => c.label.toLowerCase()).join(', ')}`.slice(0, 200),
      detail: bad.map((c) => `- ${c.label}: ${c.detail}`).join('\n'), url: p.url, origin_key: `check:${p.url}`,
    }, `Task added for ${p.path}.`);
  };
  return (
    <>
      <Refreshing loading={loading} error={refreshError} onRetry={reload} />
      <p className="note" style={{ marginBottom: 12 }}>
        Every sitemap page with its real figures: Search Console {gsc ? `${shortDay(gsc.start)} – ${shortDay(gsc.end)}` : '(no data yet)'}, Analytics {ga ? `${shortDay(ga.start)} – ${shortDay(ga.end)}` : '(no data yet)'}, the latest crawl and Google's index status.
        Checks are pass/fail rules on that data; a check without the data it needs shows "–" and is not counted. There is no overall score.
      </p>
      <Panel pad={false} title="Pages" actions={msg && <span className="note" role="status">{msg}</span>}>
        <Table rows={data.pages.map((p) => ({ ...p, key: p.url }))} csvName="content-inventory" searchKeys={['path', 'title', 'top_query']} initialSort={{ key: 'impressions', dir: 'desc' }} columns={[
          { key: 'path', label: 'Page', wrap: true, render: (p) => <>{pageLink(p.url)}<div className="note">{p.title || 'no title'}</div></> },
          { key: 'impressions', label: 'Impressions', num: true, render: (p) => num(p.impressions), tip: 'Search Console, last 28 days.' },
          { key: 'clicks', label: 'Clicks', num: true, render: (p) => num(p.clicks) },
          { key: 'position', label: 'Position', num: true, render: (p) => pos(p.position) },
          { key: 'top_query', label: 'Top search', wrap: true, render: (p) => p.top_query || '–', tip: 'The search with the most impressions for this page. Rare searches are hidden by Google.' },
          { key: 'views', label: 'Views', num: true, render: (p) => num(p.views), tip: 'Analytics page views, last 28 days (consented visitors only).' },
          { key: 'leads', label: 'Leads', num: true, render: (p) => num(p.leads) },
          { key: 'verdict', label: 'Index', render: (p) => <VerdictPill verdict={p.verdict} />, sortValue: (p) => (p.verdict === 'PASS' ? 1 : p.verdict ? 0 : null) },
          { key: 'open_issues', label: 'Issues', num: true, render: (p) => (p.open_issues ? <a href="#/audit">{p.open_issues}</a> : '0'), tip: 'Open technical-audit issues on this page.' },
          { key: 'failing', label: 'Checks', wrap: true, sortValue: (p) => p.failing, csv: (p) => p.checks.filter((c) => c.ok === false).map((c) => c.label).join('; '), render: (p) => (
            <details>
              <summary>{p.failing ? <span className="pill warn">{p.failing} to fix</span> : <span className="pill good">all passed</span>}</summary>
              <ul className="checks">{p.checks.map((c) => (
                <li key={c.id}><span className={`pill ${c.ok === true ? 'good' : c.ok === false ? 'bad' : 'neutral'}`}>{c.ok === true ? 'pass' : c.ok === false ? 'fix' : '–'}</span> {c.label} <span className="note">({c.detail})</span></li>))}
              </ul>
            </details>) },
          { key: 'act', label: '', sortable: false, noCsv: true, render: (p) => (p.failing ? <button className="btn small" onClick={() => taskFor(p)}>Add task</button> : null) },
        ]} />
      </Panel>
    </>
  );
}

function Ideas() {
  const { data, loading, error, refreshError, reload } = useData('/api/data/content?view=ideas');
  const [msg, add] = useAdd(reload);
  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (loading && !data) return <section className="panel"><Loading rows={6} label="content ideas" /></section>;
  if (data.empty) return <section className="panel"><Empty title="No Search Console data yet">Ideas come from real searches. They appear after the first sync; see <a href="#/integrations">Integrations</a>.</Empty></section>;
  const r = data.rules;
  const added = <span className="pill good">added</span>;
  const both = (row, title, query) => (row.added ? added : (
    <span style={{ display: 'inline-flex', gap: 6 }}>
      <button className="btn small" onClick={() => add('item', { title, target_query: query, origin_key: row.origin_key }, `"${title}" added to the calendar.`)}>Add to calendar</button>
      <button className="btn small" onClick={() => add('task', { title, detail: `Search: "${query}" (${row.impressions} impressions, position ${pos(row.position)}).`, origin_key: row.origin_key }, 'Task added.')}>Add task</button>
    </span>));
  const searchCols = (extra = []) => [
    { key: 'query', label: 'Search', wrap: true },
    { key: 'impressions', label: 'Impressions', num: true, render: (x) => num(x.impressions) },
    { key: 'position', label: 'Position', num: true, render: (x) => pos(x.position) },
    ...extra,
  ];
  return (
    <>
      <Refreshing loading={loading} error={refreshError} onRetry={reload} />
      <p className="note" style={{ marginBottom: 12 }}>Ideas found with fixed rules on your real Search Console data ({shortDay(data.window.start)} – {shortDay(data.window.end)}). No search volumes are estimated. Adding an idea creates a calendar item or a task; nothing is published.</p>
      {msg && <p className="note" role="status" style={{ marginBottom: 8 }}>{msg}</p>}
      <Panel pad={false} title={`Searches no page answers well (${data.gaps.length})`} actions={<Source name="Search Console" />}>
        <p className="note" style={{ padding: '10px 16px 0', margin: 0 }}>{r.gap.minImpr}+ impressions in {r.gap.days} days, and the best page averages below position {r.gap.worseThan}. A new page, or a section on an existing one, could answer them.</p>
        <Table rows={data.gaps.map((x) => ({ ...x, key: x.query }))} csvName="content-gaps" searchKeys={['query']} initialSort={{ key: 'impressions', dir: 'desc' }} empty="None right now." columns={searchCols([
          { key: 'best_page', label: 'Best page now', wrap: true, render: (x) => (x.best_page ? <>{pageLink(x.best_page)} <span className="note">pos {pos(x.best_position)}</span></> : <span className="note">none reported</span>) },
          { key: 'act', label: '', sortable: false, noCsv: true, render: (x) => both(x, `New content: ${x.query}`, x.query) },
        ])} />
      </Panel>
      <div style={{ marginTop: 16 }}>
        <Panel pad={false} title={`New searches${data.fresh ? ` (${data.fresh.length})` : ''}`} actions={<Source name="Search Console" />}>
          <p className="note" style={{ padding: '10px 16px 0', margin: 0 }}>Searches with impressions in the last {r.newDays} days and none in the {r.newDays} days before.</p>
          {data.fresh == null || !data.hasPrev28
            ? <Empty title="Not enough history yet">Needs Search Console data for the previous {r.newDays} days too.</Empty>
            : <Table rows={data.fresh.map((x) => ({ ...x, key: x.query }))} csvName="new-searches" searchKeys={['query']} initialSort={{ key: 'impressions', dir: 'desc' }} empty="None right now." columns={searchCols([
              { key: 'act', label: '', sortable: false, noCsv: true, render: (x) => both(x, `Cover: ${x.query}`, x.query) },
            ])} />}
        </Panel>
      </div>
      <div style={{ marginTop: 16 }}>
        <Panel pad={false} title={`Pages to refresh${data.refresh ? ` (${data.refresh.length})` : ''}`} actions={<Source name="Search Console" />}>
          <p className="note" style={{ padding: '10px 16px 0', margin: 0 }}>Pages whose impressions fell {r.refreshPct * 100}%+ against the previous {r.refreshDays} days (from {r.refreshMinImpr}+ impressions). Added as "Optimization required".</p>
          {data.refresh == null || !data.hasPrev90
            ? <Empty title="Not enough history yet">Needs Search Console data for the previous {r.refreshDays} days too.</Empty>
            : <Table rows={data.refresh.map((x) => ({ ...x, key: x.page }))} csvName="pages-to-refresh" searchKeys={['page']} initialSort={{ key: 'prev_impressions', dir: 'desc' }} empty="None right now." columns={[
              { key: 'page', label: 'Page', wrap: true, render: (x) => pageLink(x.page) },
              { key: 'prev_impressions', label: 'Impressions before', num: true, render: (x) => num(x.prev_impressions) },
              { key: 'impressions', label: 'Impressions now', num: true, render: (x) => num(x.impressions) },
              { key: 'act', label: '', sortable: false, noCsv: true, render: (x) => (x.added ? added
                : <button className="btn small" onClick={() => add('item', { title: `Refresh ${path(x.page)}`, url: x.page, status: 'optimize', origin_key: x.origin_key }, `Refresh of ${path(x.page)} added to the calendar.`)}>Add to calendar</button>) },
            ]} />}
        </Panel>
      </div>
    </>
  );
}

const BLANK = { title: '', target_query: '', url: '', status: 'idea', planned_date: '', notes: '' };
function Calendar() {
  const { data, loading, error, refreshError, reload } = useData('/api/data/content?view=calendar');
  const [item, setItem] = useState(BLANK);
  const [msg, setMsg] = useFlash();
  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (loading && !data) return <section className="panel"><Loading rows={6} label="the content calendar" /></section>;
  const post = async (body, done) => {
    try { await api('/api/data/content', { method: 'POST', body }); if (done) setMsg(done); reload(); return true; }
    catch (e) { setMsg(`Not saved: ${e.message}`); return false; }
  };
  const create = async (e) => { e.preventDefault(); if (await post({ action: 'create', item }, 'Added.')) setItem(BLANK); };
  const set = (k) => (e) => setItem({ ...item, [k]: e.target.value });
  const today = new Date().toISOString().slice(0, 10);
  return (
    <>
      <Refreshing loading={loading} error={refreshError} onRetry={reload} />
      <Panel title="Add to the calendar" actions={msg && <span className="note" role="status">{msg}</span>}>
        <form className="taskform" onSubmit={create}>
          <input className="input grow" placeholder="Working title" aria-label="Title" value={item.title} onChange={set('title')} maxLength={200} required />
          <input className="input grow" placeholder="Target search (optional)" aria-label="Target search" value={item.target_query} onChange={set('target_query')} maxLength={200} />
          <input className="input grow" placeholder="Page URL (optional)" aria-label="Page URL" value={item.url} onChange={set('url')} maxLength={500} />
          <select className="input" aria-label="Status" value={item.status} onChange={set('status')}>{Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
          <input className="input" type="date" aria-label="Planned date" value={item.planned_date} onChange={set('planned_date')} />
          <textarea className="input full" rows={2} placeholder="Notes (optional)" aria-label="Notes" value={item.notes} onChange={set('notes')} maxLength={4000} />
          <button className="btn primary small" disabled={!item.title.trim()}>Add</button>
        </form>
      </Panel>
      <div className="board" style={{ marginTop: 16 }}>
        {data.statuses.map((st) => {
          const items = data.items.filter((i) => i.status === st);
          return (
            <section key={st} className="panel board-col" aria-label={STATUS[st]}>
              <div className="panel-h"><h2>{STATUS[st]}</h2><span className="note">{items.length}</span></div>
              <div className="board-cards">
                {items.length === 0 && <p className="note" style={{ margin: 8 }}>Nothing here.</p>}
                {items.map((i) => (
                  <article key={i.id} className="card">
                    <b>{i.title}</b>
                    {i.target_query && <div className="note">Search: {i.target_query}</div>}
                    {i.url && <div className="note">{pageLink(i.url)}</div>}
                    {i.planned_date && <div className="note">{shortDay(i.planned_date)}{i.planned_date < today && !['published'].includes(i.status) && <> <span className="pill bad">past date</span></>}</div>}
                    {i.notes && <details><summary className="note">Notes</summary><div className="note pre">{i.notes}</div></details>}
                    <div className="card-actions">
                      <select className="input small" aria-label={`Status of ${i.title}`} value={i.status} onChange={(e) => post({ action: 'update', id: i.id, item: { status: e.target.value } })}>
                        {Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                      </select>
                      <input className="input small" type="date" aria-label={`Planned date of ${i.title}`} value={i.planned_date || ''} onChange={(e) => post({ action: 'update', id: i.id, item: { planned_date: e.target.value || null } })} />
                      <button className="btn small" onClick={() => window.confirm(`Delete "${i.title}"?`) && post({ action: 'delete', id: i.id }, 'Deleted.')} aria-label={`Delete ${i.title}`}>Delete</button>
                    </div>
                  </article>))}
              </div>
            </section>
          );
        })}
      </div>
    </>
  );
}

export default function Content() {
  const [tab, setTabState] = useState(() => (TABS.some((t) => t.id === hashParams().get('tab')) ? hashParams().get('tab') : 'inventory'));
  const setTab = (t) => { setTabState(t); setHashParams({ tab: t === 'inventory' ? null : t }); };
  const Body = { inventory: Inventory, ideas: Ideas, calendar: Calendar }[tab];
  return (
    <>
      <TabList label="Content" style={{ marginBottom: 16 }} items={TABS} value={tab} onChange={setTab} />
      <div role="tabpanel"><Body /></div>
    </>
  );
}

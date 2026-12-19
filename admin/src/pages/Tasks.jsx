import { useState } from 'react';
import { useData, useFlash } from '../useData.js';
import { api, ago, date, hashParams, path, setHashParams } from '../lib.js';
import { ErrorState, Empty, Kpi, Loading, Panel, Refreshing, Source, TabList, Table } from '../components/ui.jsx';

export const STATUS_LABEL = { backlog: 'Backlog', todo: 'To do', in_progress: 'In progress', done: 'Completed' };
const PRIORITY_LABEL = { high: 'High', medium: 'Medium', low: 'Low' };
const PRIORITY_PILL = { high: 'bad', medium: 'warn', low: 'neutral' };
const SOURCE_LABEL = { manual: 'Manual', audit: 'Technical audit', indexing: 'Indexing', idea: 'Content idea', check: 'Page check', ai: 'AI recommendation' };
const VIEWS = [{ id: 'open', label: 'Open' }, { id: 'overdue', label: 'Overdue' }, { id: 'done', label: 'Completed' }, { id: 'all', label: 'All' }];
const BLANK = { title: '', priority: 'medium', due_date: '', url: '', detail: '' };

function NewTask({ onSaved }) {
  const [t, setT] = useState(BLANK);
  const [err, setErr] = useState(null);
  const [busy, setBusy] = useState(false);
  const save = async (e) => {
    e.preventDefault(); setErr(null); setBusy(true);
    try { await api('/api/data/tasks', { method: 'POST', body: { action: 'create', task: t } }); setT(BLANK); onSaved('Task added.'); }
    catch (x) { setErr(x.message); }
    finally { setBusy(false); }
  };
  const set = (k) => (e) => setT({ ...t, [k]: e.target.value });
  return (
    <form className="taskform" onSubmit={save}>
      <input className="input grow" placeholder="What needs doing?" aria-label="Task" value={t.title} onChange={set('title')} maxLength={200} required />
      <select className="input" aria-label="Priority" value={t.priority} onChange={set('priority')}>{Object.entries(PRIORITY_LABEL).map(([k, v]) => <option key={k} value={k}>{v} priority</option>)}</select>
      <input className="input" type="date" aria-label="Due date" value={t.due_date} onChange={set('due_date')} />
      <input className="input grow" placeholder="Link (optional)" aria-label="Link" value={t.url} onChange={set('url')} maxLength={500} />
      <textarea className="input full" placeholder="Details (optional)" aria-label="Details" rows={2} value={t.detail} onChange={set('detail')} maxLength={4000} />
      <button className="btn primary small" disabled={busy || !t.title.trim()}>{busy ? 'Adding…' : 'Add task'}</button>
      {err && <span className="note" role="alert" style={{ color: 'var(--bad)' }}>{err}</span>}
    </form>
  );
}

export default function Tasks() {
  const { data, loading, error, refreshError, reload } = useData('/api/data/tasks');
  const [view, setViewState] = useState(() => (VIEWS.some((v) => v.id === hashParams().get('view')) ? hashParams().get('view') : 'open'));
  const [msg, setMsg] = useFlash();
  const [busy, setBusy] = useState(false);
  const setView = (v) => { setViewState(v); setHashParams({ view: v === 'open' ? null : v }); };
  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (loading && !data) return <section className="panel"><Loading rows={6} label="tasks" /></section>;

  const { tasks, counts, today } = data;
  const update = async (id, task) => {
    try { await api('/api/data/tasks', { method: 'POST', body: { action: 'update', id, task } }); reload(); }
    catch (e) { setMsg(`Not saved: ${e.message}`); }
  };
  const remove = async (id) => {
    if (!window.confirm('Delete this task?')) return;
    try { await api('/api/data/tasks', { method: 'POST', body: { action: 'delete', id } }); setMsg('Task deleted.'); reload(); }
    catch (e) { setMsg(e.message); }
  };
  const refresh = async () => {
    setBusy(true);
    try { const r = await api('/api/data/tasks', { method: 'POST', body: { action: 'refresh' } }); setMsg(`Updated from findings: ${r.detail}.`); reload(); }
    catch (e) { setMsg(`Update failed: ${e.message}`); }
    finally { setBusy(false); }
  };
  const overdue = (t) => t.status !== 'done' && t.due_date && t.due_date < today;
  const rows = tasks.filter((t) => (view === 'open' ? t.status !== 'done' : view === 'overdue' ? overdue(t) : view === 'done' ? t.status === 'done' : true))
    .map((t) => ({ ...t, key: t.id, prio: { high: 0, medium: 1, low: 2 }[t.priority], stat: Object.keys(STATUS_LABEL).indexOf(t.status) }));

  return (
    <>
      <Refreshing loading={loading} error={refreshError} onRetry={reload} />
      <div className="grid kpis">
        <Kpi label="Open tasks" value={String(counts.open)} source={<Source name="Task list" />} tip="Backlog, To do and In progress." />
        <Kpi label="Overdue" value={String(counts.overdue)} source={<Source name="Task list" />} tip="Open tasks whose due date has passed." />
        <Kpi label="Due in 7 days" value={String(counts.dueWeek)} source={<Source name="Task list" />} />
        <Kpi label="Completed (30 days)" value={String(counts.done30)} source={<Source name="Task list" />} tip="Includes tasks closed automatically because their finding disappeared." />
      </div>
      <div style={{ marginTop: 16 }}>
        <Panel title="New task"><NewTask onSaved={(m) => { setMsg(m); reload(); }} /></Panel>
      </div>
      <div style={{ marginTop: 16 }}>
        <Panel pad={false} title="Tasks" actions={<>
          {msg && <span className="note" role="status">{msg}</span>}
          <button className="btn small" disabled={busy} onClick={refresh} title="Turn the latest technical-audit and indexing findings into tasks now. The daily audit does this too.">{busy ? 'Updating…' : 'Update from findings'}</button>
          <TabList label="Task view" items={VIEWS.map((v) => ({ ...v, label: v.id === 'overdue' && counts.overdue ? `${v.label} (${counts.overdue})` : v.label }))} value={view} onChange={setView} />
        </>}>
          <p className="note" style={{ padding: '10px 16px 0', margin: 0 }}>
            Automatic tasks come from technical-audit errors and warnings (one per rule) and pages Google has not indexed. They close themselves when the finding is gone and reopen if it returns. Nothing on the website is changed from here.
          </p>
          {rows.length === 0 && view === 'open' && !tasks.length
            ? <Empty title="No tasks yet">Add one above, or use "Update from findings".</Empty>
            : <Table key={view} rows={rows} csvName={`tasks-${view}`} searchKeys={['title', 'detail', 'url']} initialSort={{ key: 'prio', dir: 'asc' }} empty={view === 'overdue' ? 'Nothing overdue.' : 'No tasks here.'} columns={[
              { key: 'title', label: 'Task', wrap: true, sortValue: (t) => t.title.toLowerCase(), csv: (t) => t.title, render: (t) => (
                <div className="task">
                  <b>{t.title}</b> <span className="pill neutral">{SOURCE_LABEL[t.source] || t.source}</span>
                  {t.auto_closed && <span className="pill good" title="The finding is no longer in the latest data">closed automatically</span>}
                  {t.status === 'done' && !t.auto_closed && t.finding_open && <span className="pill warn" title="Marked completed, but the latest data still shows the finding">still found in data</span>}
                  {t.url && <div className="note"><a href={t.url} target="_blank" rel="noopener noreferrer">{t.url.startsWith('https://cloudopsdesk.in') ? path(t.url) : t.url}</a></div>}
                  {t.detail && <details><summary className="note">Details</summary><div className="note pre">{t.detail}</div></details>}
                </div>) },
              { key: 'prio', label: 'Priority', num: false, csv: (t) => t.priority, render: (t) => (
                <select className={`input small pill-select ${PRIORITY_PILL[t.priority]}`} aria-label="Priority" value={t.priority} onChange={(e) => update(t.id, { priority: e.target.value })}>
                  {Object.entries(PRIORITY_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>) },
              { key: 'stat', label: 'Status', csv: (t) => STATUS_LABEL[t.status], render: (t) => (
                <select className="input small" aria-label="Status" value={t.status} onChange={(e) => update(t.id, { status: e.target.value })}>
                  {Object.entries(STATUS_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>) },
              { key: 'due_date', label: 'Due', csv: (t) => t.due_date || '', render: (t) => (
                <span style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}>
                  <input className="input small" type="date" aria-label="Due date" value={t.due_date || ''} onChange={(e) => update(t.id, { due_date: e.target.value || null })} />
                  {overdue(t) && <span className="pill bad">overdue</span>}
                </span>) },
              { key: 'updated_at', label: 'Updated', render: (t) => <span title={date(t.updated_at)}>{ago(t.updated_at)}</span>, sortValue: (t) => new Date(t.updated_at).getTime(), csv: (t) => t.updated_at },
              { key: 'actions', label: '', sortable: false, noCsv: true, render: (t) => (['audit', 'indexing'].includes(t.source) ? null
                : <button className="btn small" onClick={() => remove(t.id)} aria-label={`Delete ${t.title}`}>Delete</button>) },
            ]} />}
        </Panel>
      </div>
    </>
  );
}

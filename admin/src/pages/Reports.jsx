import { useState } from 'react';
import { useData } from '../useData.js';
import { date, download, hashParams, num, path, pct, pos, setHashParams, shortDay, toCsv } from '../lib.js';
import { Delta, ErrorState, Empty, Kpi, Loading, Panel, Refreshing, Source, TabList, Table } from '../components/ui.jsx';

const TYPES = [{ id: 'week', label: 'Weekly' }, { id: 'month', label: 'Monthly' }, { id: 'quarter', label: 'Quarterly' }];
const ctr = (t) => (t && t.impressions ? t.clicks / t.impressions : null);
const eng = (t) => (t && t.sessions ? t.engaged / t.sessions : null);

// One flat CSV for the whole report: section, item, metric, value, previous.
function reportCsv(r) {
  const out = [];
  const add = (section, item, metric, value, previous) => out.push({ section, item, metric, value, previous });
  const s = r.search, t = r.traffic;
  if (s) {
    for (const k of ['clicks', 'impressions']) add('Search', 'Total', k, s.current[k], s.previous?.[k]);
    add('Search', 'Total', 'ctr', ctr(s.current), ctr(s.previous)); add('Search', 'Total', 'position', s.current.position, s.previous?.position);
  }
  if (t) for (const k of ['sessions', 'engaged', 'new_users', 'page_views', 'leads']) add('Traffic', 'Total', k, t.current[k], t.previous?.[k]);
  for (const c of r.channels || []) { add('Channels', c.key, 'sessions', c.sessions, c.prev_sessions); add('Channels', c.key, 'leads', c.leads, c.prev_leads); }
  for (const [sec, rows] of [['Top searches', r.topQueries], ['Top pages', r.topPages]]) {
    for (const q of rows || []) for (const k of ['clicks', 'impressions', 'position']) add(sec, q.key, k, q[k], q[`prev_${k}`]);
  }
  for (const k of ['created', 'completed', 'auto_closed', 'open_now', 'overdue_now']) add('Tasks', 'Tasks', k, r.work[k], null);
  for (const [k, v] of Object.entries(r.now.indexing)) add('Now', 'Index status', k, v, null);
  for (const [k, v] of Object.entries(r.now.audit)) add('Now', 'Open audit issues', k, v, null);
  const cols = ['section', 'item', 'metric', 'value', 'previous'].map((k) => ({ key: k, label: k }));
  return toCsv(cols, out);
}

const Cover = ({ c, name }) => (!c.has ? <p className="note warn">No {name} data for this period.</p>
  : !c.complete ? <p className="note">{name}: data covers {shortDay(c.from)} – {shortDay(c.to)} only (partial period).</p> : null);

function TopTable({ rows, kind, compared }) {
  return (
    <Table rows={rows.map((r) => ({ ...r }))} pageSize={20} initialSort={{ key: 'impressions', dir: 'desc' }} columns={[
      { key: 'key', label: kind === 'page' ? 'Page' : 'Search', wrap: true, render: (r) => (kind === 'page' ? path(r.key) : r.key) },
      { key: 'clicks', label: 'Clicks', num: true, render: (r) => <>{num(r.clicks)} {compared && <Delta cur={r.clicks} prev={r.prev_clicks} />}</> },
      { key: 'impressions', label: 'Impressions', num: true, render: (r) => <>{num(r.impressions)} {compared && <Delta cur={r.impressions} prev={r.prev_impressions} />}</> },
      { key: 'position', label: 'Avg. position', num: true, render: (r) => <>{pos(r.position)} {compared && <Delta cur={r.position} prev={r.prev_position} invert format="abs" />}</> },
    ]} />
  );
}

export default function Reports() {
  const [type, setTypeState] = useState(() => (TYPES.some((t) => t.id === hashParams().get('type')) ? hashParams().get('type') : 'week'));
  const [start, setStartState] = useState(() => hashParams().get('start') || '');
  const setType = (t) => { setTypeState(t); setStartState(''); setHashParams({ type: t, start: null }); };
  const setStart = (s) => { setStartState(s); setHashParams({ start: s }); };
  const { data, loading, error, refreshError, reload } = useData(`/api/data/report?type=${type}${start ? `&start=${start}` : ''}`);
  const head = <TabList label="Report type" style={{ marginBottom: 16 }} items={TYPES} value={type} onChange={setType} className="seg no-print" />;
  if (error) return <>{head}<ErrorState error={error} onRetry={start ? () => setStart('') : reload} /></>;
  if (loading && !data) return <>{head}<section className="panel"><Loading rows={6} label="the report" /></section></>;
  if (!data.report) return <>{head}<section className="panel"><Empty title="No data to report yet" /></section></>;
  const r = data.report;
  const period = data.periods.find((p) => p.start === r.start);
  const s = r.search, t = r.traffic;
  return (
    <>
      <Refreshing loading={loading} error={refreshError} onRetry={reload} />
      {head}
      <div className="filters no-print">
        <label className="note" htmlFor="rp-period">Period</label>
        <select id="rp-period" className="input" value={r.start} onChange={(e) => setStart(e.target.value)}>
          {data.periods.map((p) => <option key={p.start} value={p.start}>{p.label}{p.inProgress ? ' (so far)' : ''}</option>)}
        </select>
        <button className="btn small" onClick={() => download(`cloudopsdesk-seo-report-${r.type}-${r.start}.csv`, reportCsv(r))}>Export CSV</button>
        <button className="btn small" onClick={() => window.print()} title="Opens the print dialog: choose 'Save as PDF'.">Print / save as PDF</button>
      </div>
      <div className="report">
        <h2 className="report-title">CloudOpsDesk SEO report: {r.label}{period?.inProgress ? ' (so far)' : ''}</h2>
        <p className="note">{shortDay(r.start)} – {shortDay(r.end)}, compared with {r.label_prev}. Generated {date(new Date())}. Actual data from Google Search Console and Google Analytics (consented visitors only).</p>
        {period?.inProgress && <p className="note warn">This period is still in progress.</p>}

        <h3 className="section-title">Google Search</h3>
        <Cover c={r.coverage.gsc} name="Search Console" />
        {s && <>
          {!r.compared.gsc ? <p className="note">No comparison: Search Console data doesn't cover the previous period.</p>
            : r.prevRange.gsc.cut && <p className="note">Like for like: compared with the first {r.prevRange.gsc.days} days of the previous period ({shortDay(r.prevRange.gsc.start)} – {shortDay(r.prevRange.gsc.end)}), because Search Console data for this period ends {shortDay(r.coverage.gsc.to)}.</p>}
          <div className="grid kpis">
            <Kpi label="Clicks" value={num(s.current.clicks)} cur={s.current.clicks} prev={s.previous ? s.previous.clicks : null} source={<Source name="Search Console" />} />
            <Kpi label="Impressions" value={num(s.current.impressions)} cur={s.current.impressions} prev={s.previous ? s.previous.impressions : null} source={<Source name="Search Console" />} />
            <Kpi label="CTR" value={pct(ctr(s.current))} cur={ctr(s.current)} prev={s.previous ? ctr(s.previous) : null} source={<Source name="Search Console" />} />
            <Kpi label="Avg. position" value={pos(s.current.position)} cur={s.current.position} prev={s.previous ? s.previous.position : null} invert deltaFormat="abs" source={<Source name="Search Console" />} />
          </div>
          <div className="grid two" style={{ marginTop: 16 }}>
            <Panel pad={false} title="Top searches"><TopTable rows={r.topQueries} kind="query" compared={r.compared.gsc} /></Panel>
            <Panel pad={false} title="Top pages"><TopTable rows={r.topPages} kind="page" compared={r.compared.gsc} /></Panel>
          </div>
        </>}

        <h3 className="section-title">Traffic and leads</h3>
        <Cover c={r.coverage.ga} name="Analytics" />
        {t && <>
          {!r.compared.ga ? <p className="note">No comparison: Analytics data doesn't cover the previous period.</p>
            : r.prevRange.ga.cut && <p className="note">Like for like: compared with the first {r.prevRange.ga.days} days of the previous period ({shortDay(r.prevRange.ga.start)} – {shortDay(r.prevRange.ga.end)}), because Analytics data for this period ends {shortDay(r.coverage.ga.to)}.</p>}
          <div className="grid kpis">
            <Kpi label="Sessions" value={num(t.current.sessions)} cur={t.current.sessions} prev={t.previous ? t.previous.sessions : null} source={<Source name="Analytics" />} />
            <Kpi label="Engagement rate" value={pct(eng(t.current))} cur={eng(t.current)} prev={t.previous ? eng(t.previous) : null} source={<Source name="Analytics" />} />
            <Kpi label="New visitors" value={num(t.current.new_users)} cur={t.current.new_users} prev={t.previous ? t.previous.new_users : null} source={<Source name="Analytics" />} />
            <Kpi label="Leads" value={num(t.current.leads)} cur={t.current.leads} prev={t.previous ? t.previous.leads : null} source={<Source name="Analytics" />} tip="generate_lead events (WhatsApp, email, phone and quote-form clicks)." />
          </div>
          {r.channels?.length ? (
            <div style={{ marginTop: 16 }}><Panel pad={false} title="Channels">
              <Table rows={r.channels} pageSize={20} initialSort={{ key: 'sessions', dir: 'desc' }} columns={[
                { key: 'key', label: 'Channel' },
                { key: 'sessions', label: 'Sessions', num: true, render: (c) => <>{num(c.sessions)} {r.compared.channels && <Delta cur={c.sessions} prev={c.prev_sessions} />}</> },
                { key: 'leads', label: 'Leads', num: true, render: (c) => <>{num(c.leads)} {r.compared.channels && <Delta cur={c.leads} prev={c.prev_leads} />}</> },
              ]} />
            </Panel></div>) : <p className="note">Channel breakdown starts with the first Analytics sync after this update.</p>}
        </>}

        <h3 className="section-title">Work done</h3>
        <div className="grid kpis">
          <Kpi label="Tasks completed" value={num(r.work.completed)} source={<Source name="Task list" />} tip={`${r.work.auto_closed} of them closed automatically because the finding disappeared.`} />
          <Kpi label="Tasks created" value={num(r.work.created)} source={<Source name="Task list" />} />
          <Kpi label="Open now" value={num(r.work.open_now)} source={<Source name="Task list" />} />
          <Kpi label="Overdue now" value={num(r.work.overdue_now)} source={<Source name="Task list" />} />
        </div>
        <Panel title="Content marked Published in this period">
          {r.work.published.length ? <ul className="checks">{r.work.published.map((c) => <li key={c.title + c.updated_at}>{c.title}{c.url ? <> · <a href={c.url} target="_blank" rel="noopener noreferrer">{path(c.url)}</a></> : null} <span className="note">({date(c.updated_at)})</span></li>)}</ul>
            : <p className="note" style={{ margin: 0 }}>None.</p>}
        </Panel>

        <h3 className="section-title">Current status (not historical)</h3>
        <p className="note">Index checks and audit issues keep no history, so these are today's figures, whatever the period.</p>
        <div className="grid kpis">
          <Kpi label="Pages indexed" value={r.now.inspected ? num(r.now.indexing.PASS ?? 0) : '–'} source={<Source name="URL Inspection" />} tip="Latest check per page." />
          <Kpi label="Checked, not indexed" value={r.now.inspected ? num(Object.entries(r.now.indexing).filter(([k]) => k !== 'PASS').reduce((a, [, v]) => a + v, 0)) : '–'} source={<Source name="URL Inspection" />} />
          <Kpi label="Open audit errors" value={r.now.crawled ? num(r.now.audit.error ?? 0) : '–'} source={<Source name="Site crawler" />} />
          <Kpi label="Open audit warnings" value={r.now.crawled ? num(r.now.audit.warning ?? 0) : '–'} source={<Source name="Site crawler" />} />
        </div>
      </div>
    </>
  );
}

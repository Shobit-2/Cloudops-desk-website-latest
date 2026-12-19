import { useState } from 'react';
import { useData } from '../useData.js';
import { num, pct, pos, path, shortDay } from '../lib.js';
import { Delta, ErrorState, Empty, Kpi, LineChart, Loading, Panel, Source, Table } from '../components/ui.jsx';

const metricCols = (keyLabel, keyRender, keySearchUrl) => [
  { key: 'key', label: keyLabel, wrap: true, render: keyRender, csv: (r) => r.key },
  { key: 'impressions', label: 'Impressions', num: true, render: (r) => num(r.impressions) },
  { key: 'imp_change', label: 'Change', num: true, sortValue: (r) => (r.prev_impressions ? ((r.impressions ?? 0) - r.prev_impressions) / r.prev_impressions : null), render: (r) => <Delta cur={r.impressions ?? 0} prev={r.prev_impressions} />, csv: (r) => (r.prev_impressions ? (((r.impressions ?? 0) - r.prev_impressions) / r.prev_impressions).toFixed(3) : ''), tip: 'Impressions compared with the previous period of the same length.' },
  { key: 'clicks', label: 'Clicks', num: true, render: (r) => num(r.clicks) },
  { key: 'ctr', label: 'CTR', num: true, render: (r) => pct(r.ctr) },
  { key: 'position', label: 'Position', num: true, render: (r) => pos(r.position), tip: 'Average position, weighted by impressions. Lower is better.' },
  { key: 'pos_change', label: 'Pos. change', num: true, sortValue: (r) => (r.position != null && r.prev_position != null ? r.prev_position - r.position : null), render: (r) => <Delta cur={r.position} prev={r.prev_position} invert format="abs" />, csv: (r) => (r.position != null && r.prev_position != null ? (r.position - r.prev_position).toFixed(1) : '') },
  ...(keySearchUrl ? [{ key: 'open', label: '', sortable: false, noCsv: true, render: keySearchUrl }] : []),
];

export default function Search({ days, tab: initialTab }) {
  const { data, loading, error, reload } = useData(`/api/data/search?days=${days}`);
  const [tab, setTab] = useState(initialTab === 'queries' ? 'queries' : 'pages');
  const [metric, setMetric] = useState('both');
  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (loading) return <section className="panel"><Loading rows={6} /></section>;
  if (data.empty) return <section className="panel"><Empty title="No Search Console data yet">Data appears after the first successful sync. Check <a href="#/integrations">Integrations</a>.</Empty></section>;
  const { current: c, previous: p, window: w } = data;
  const series = metric === 'clicks' ? [{ key: 'clicks', label: 'Clicks', color: '#0f172a' }]
    : metric === 'impressions' ? [{ key: 'impressions', label: 'Impressions', color: '#0ea5e9' }]
      : [{ key: 'impressions', label: 'Impressions', color: '#0ea5e9' }, { key: 'clicks', label: 'Clicks', color: '#0f172a' }];
  const rows = (tab === 'pages' ? data.pages : data.queries).map((r) => ({ ...r, key: r.key }));
  return (
    <>
      <p className="note" style={{ marginBottom: 12 }}>
        {shortDay(w.start)} – {shortDay(w.end)} compared with {shortDay(w.prevStart)} – {shortDay(w.prevEnd)}. Google data lags 2–3 days and the latest days are provisional. Very rare searches are hidden by Google for privacy, so search totals are lower than page totals.
      </p>
      <div className="grid kpis">
        <Kpi label="Clicks" value={num(c.clicks)} cur={c.clicks} prev={p.clicks} source={<Source name="Search Console" />} />
        <Kpi label="Impressions" value={num(c.impressions)} cur={c.impressions} prev={p.impressions} source={<Source name="Search Console" />} />
        <Kpi label="CTR" value={pct(c.ctr)} cur={c.ctr} prev={p.ctr} source={<Source name="Search Console" />} />
        <Kpi label="Average position" value={pos(c.position)} cur={c.position} prev={p.position} invert deltaFormat="abs" source={<Source name="Search Console" />} />
      </div>
      <div style={{ marginTop: 16 }}>
        <Panel title="Performance over time" actions={
          <div className="seg" role="group" aria-label="Chart metric">
            {['both', 'clicks', 'impressions'].map((m) => <button key={m} className={metric === m ? 'on' : ''} onClick={() => setMetric(m)}>{m === 'both' ? 'Both' : m[0].toUpperCase() + m.slice(1)}</button>)}
          </div>}>
          <LineChart data={data.series} series={series} />
        </Panel>
      </div>
      <div style={{ marginTop: 16 }}>
        <Panel pad={false} title={tab === 'pages' ? 'Pages' : 'Searches'} actions={
          <div className="seg" role="tablist">
            <button role="tab" aria-selected={tab === 'pages'} className={tab === 'pages' ? 'on' : ''} onClick={() => setTab('pages')}>Pages</button>
            <button role="tab" aria-selected={tab === 'queries'} className={tab === 'queries' ? 'on' : ''} onClick={() => setTab('queries')}>Searches</button>
          </div>}>
          <Table key={tab} rows={rows} csvName={`gsc-${tab}-${days}d`} searchKeys={['key']} initialSort={{ key: 'impressions', dir: 'desc' }}
            columns={tab === 'pages'
              ? metricCols('Page', (r) => <a href={r.key} target="_blank" rel="noopener noreferrer">{path(r.key)}</a>)
              : metricCols('Search', (r) => r.key, (r) => <a className="btn small" href={`https://www.google.com/search?q=${encodeURIComponent(r.key)}`} target="_blank" rel="noopener noreferrer">Google it</a>)} />
        </Panel>
      </div>
    </>
  );
}

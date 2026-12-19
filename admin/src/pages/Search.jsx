import { useEffect, useRef, useState } from 'react';
import { useData } from '../useData.js';
import { countryName, deviceName, hashParams, num, pct, pos, path, setHashParams, shortDay, plural } from '../lib.js';
import { BarList, Delta, ErrorState, Empty, Kpi, LineChart, Loading, Panel, Source, Table, Refreshing, TabList } from '../components/ui.jsx';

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

const EMPTY = { country: '', device: '', page: '', query: '' };

function Filters({ value, onChange, countries, devices }) {
  const [text, setText] = useState({ page: value.page, query: value.query });
  useEffect(() => { const t = setTimeout(() => { if (text.page !== value.page || text.query !== value.query) onChange({ ...value, ...text, ...(text.page || text.query ? { country: '', device: '' } : {}) }); }, 500); return () => clearTimeout(t); }, [text]); // eslint-disable-line react-hooks/exhaustive-deps
  const textOn = Boolean(value.page || value.query);
  const seg = (k, v) => { setText({ page: '', query: '' }); onChange({ ...value, page: '', query: '', [k]: v }); };
  const active = Object.values(value).some(Boolean);
  return (
    <div className="filters">
      <select className="input" aria-label="Country" value={value.country} onChange={(e) => seg('country', e.target.value)}>
        <option value="">All countries</option>
        {countries.map((c) => <option key={c.key} value={c.key}>{countryName(c.key)}</option>)}
      </select>
      <select className="input" aria-label="Device" value={value.device} onChange={(e) => seg('device', e.target.value)}>
        <option value="">All devices</option>
        {devices.map((d) => <option key={d.key} value={d.key}>{deviceName(d.key)}</option>)}
      </select>
      <input className="input" aria-label="Page contains" maxLength={200} placeholder="Page path contains…" value={text.page} onChange={(e) => setText({ ...text, page: e.target.value })} />
      <input className="input" aria-label="Search contains" maxLength={200} placeholder="Search contains…" value={text.query} onChange={(e) => setText({ ...text, query: e.target.value })} />
      {active && <button className="btn small" onClick={() => { setText({ page: '', query: '' }); onChange(EMPTY); }}>Clear filters</button>}
      {textOn && <span className="note">Page and search filters use only searches Google reports; country and device filters are cleared.</span>}
    </div>
  );
}

export default function Search({ days, tab: initialTab }) {
  // Filters live in the page address (refresh, Back and shared links keep them).
  const [f, setFState] = useState(() => {
    const q = hashParams(); const t = (k) => (q.get(k) || '').slice(0, 200);
    return { country: /^[a-z]{3}$/.test(q.get('country') || '') ? q.get('country') : '', device: ['DESKTOP', 'MOBILE', 'TABLET'].includes(q.get('device')) ? q.get('device') : '', page: t('page'), query: t('query') };
  });
  const setF = (v) => { setFState(v); setHashParams(v); };
  const qs = new URLSearchParams({ days, ...Object.fromEntries(Object.entries(f).filter(([, v]) => v)) }).toString();
  const { data, loading, error, refreshError, reload } = useData(`/api/data/search?${qs}`);
  const [tab, setTab] = useState(initialTab === 'queries' ? 'queries' : 'pages');
  const [metric, setMetric] = useState('both');
  const lists = useRef({ countries: [], devices: [] });
  if (data?.countries) lists.current = { countries: data.countries, devices: data.devices };
  // A failed filtered request keeps the filters on screen, so the filter can be changed or cleared (audit COD-033).
  if (error) return <>{Object.values(f).some(Boolean) && <Filters value={f} onChange={setF} {...lists.current} />}<ErrorState error={error} onRetry={reload} /></>;
  if (loading && !data) return <section className="panel"><Loading rows={6} label="Search Console data" live={days === 1} /></section>;
  if (data.live24Error) return <ErrorState error={{ message: `Last 24 hours: ${data.live24Error}`, status: data.kind === 'permission' ? 403 : 500 }} onRetry={reload} />;
  if (data.empty) return <section className="panel"><Empty title="No Search Console data yet">Data appears after the first successful sync. Check <a href="#/integrations">Integrations</a>.</Empty></section>;
  const { current: c, previous: p, window: w } = data;
  const series = metric === 'clicks' ? [{ key: 'clicks', label: 'Clicks', color: '#0f172a' }]
    : metric === 'impressions' ? [{ key: 'impressions', label: 'Impressions', color: '#0ea5e9' }]
      : [{ key: 'impressions', label: 'Impressions', color: '#0ea5e9' }, { key: 'clicks', label: 'Clicks', color: '#0f172a' }];
  const rows = data.mode === 'segment' ? [] : (tab === 'pages' ? data.pages : data.queries).map((r) => ({ ...r, key: r.key }));
  const filterLabel = data.mode === 'segment' ? [f.country && countryName(f.country), f.device && deviceName(f.device)].filter(Boolean).join(', ')
    : data.mode === 'text' ? [f.page && `page contains "${f.page}"`, f.query && `search contains "${f.query}"`].filter(Boolean).join(', ') : null;
  return (
    <>
      <Refreshing loading={loading} error={refreshError} onRetry={reload} />
      {data.hourly ? (
        <p className="note" style={{ marginBottom: 12 }}>
          Last 24 hours by the hour: {shortDay(w.start)} – {shortDay(w.end)} (your time), compared with the 24 hours before. Read live from Google, not stored. Hourly figures are provisional and the most recent hours are usually incomplete{data.firstIncompleteHour ? ` (from ${shortDay(data.firstIncompleteHour)})` : ''}; Google reports search data with a delay of a few hours. Country, device, page and search filters are available for 7 days and longer.
        </p>
      ) : (<>
      <Filters value={f} onChange={setF} countries={data.countries} devices={data.devices} />
      <p className="note" style={{ marginBottom: 12 }}>
        {filterLabel && <><b>Filtered: {filterLabel}.</b> </>}{c.days != null && c.days < days && <><b>{data.mode === 'all' ? `Google has data for ${c.days} of these ${days} days.` : `Matching rows on ${c.days} of these ${days} days.`}</b> </>}{shortDay(w.start)} – {shortDay(w.end)}{w.comparable ? <> compared with {shortDay(w.prevStart)} – {shortDay(w.prevEnd)}</> : <>; <b>no comparison yet</b>: stored data starts {shortDay(w.first)}, so the previous {days} days are not fully covered{days === 365 && ' (a 12-month comparison needs two full years of stored Search Console data)'}</>}. Complete days only: Google's data ends 2–3 days ago. Very rare searches are hidden by Google for privacy, so search totals are lower than page totals.{data.basis?.totals === 'page × search' && <> <b>With both a page and a search filter, totals add up page × search rows: a search that showed two of your pages counts twice.</b></>}
      </p>
      </>)}
      <div className="grid kpis">
        <Kpi label="Clicks" value={num(c.clicks)} cur={c.clicks} prev={p.clicks} source={<Source name="Search Console" />} />
        <Kpi label="Impressions" value={num(c.impressions)} cur={c.impressions} prev={p.impressions} source={<Source name="Search Console" />} />
        <Kpi label="CTR" value={pct(c.ctr)} cur={c.ctr} prev={p.ctr} source={<Source name="Search Console" />} />
        <Kpi label="Average position" value={pos(c.position)} cur={c.position} prev={p.position} invert deltaFormat="abs" source={<Source name="Search Console" />} />
      </div>
      <div style={{ marginTop: 16 }}>
        <Panel title={data.hourly ? 'Performance by hour' : 'Performance over time'} actions={
          <div className="seg" role="group" aria-label="Chart metric">
            {['both', 'clicks', 'impressions'].map((m) => <button key={m} className={metric === m ? 'on' : ''} onClick={() => setMetric(m)}>{m === 'both' ? 'Both' : m[0].toUpperCase() + m.slice(1)}</button>)}
          </div>}>
          <LineChart data={data.series} series={series} />
        </Panel>
      </div>
      {data.mode === 'all' && (data.countries.length || data.devices.length) ? (
        <div className="two-col" style={{ marginTop: 16 }}>
          <Panel title="Countries" actions={<Source name="Search Console" />}>
            {data.countries.length ? <BarList items={data.countries.slice(0, 10)} value={(r) => r.impressions} label={(r) => `${countryName(r.key)} · ${plural(r.clicks, 'clicks')}`} /> : <Empty title="No data" />}
          </Panel>
          <Panel title="Devices" actions={<Source name="Search Console" />}>
            {data.devices.length ? <BarList items={data.devices} value={(r) => r.impressions} label={(r) => `${deviceName(r.key)} · ${plural(r.clicks, 'clicks')} · pos. ${pos(r.position)}`} /> : <Empty title="No data" />}
          </Panel>
        </div>) : null}
      {data.mode === 'segment' ? (
        <p className="note" style={{ marginTop: 16 }}>Page and search tables are not split by country or device. Clear the country and device filters to see them, or filter by page or search instead.</p>
      ) : (
      <div style={{ marginTop: 16 }}>
        <Panel pad={false} title={tab === 'pages' && data.basis?.pages === 'page × search' ? 'Pages (page-level: one count per page shown)' : tab === 'pages' ? 'Pages' : 'Searches'} actions={
          <TabList label="Table" items={[{ id: 'pages', label: 'Pages' }, { id: 'queries', label: 'Searches' }]} value={tab} onChange={(k) => { setTab(k); setHashParams({ tab: k }); }} />}>
          <Table key={tab} rows={rows} csvName={`gsc-${tab}-${days}d`} searchKeys={['key']} initialSort={{ key: 'impressions', dir: 'desc' }}
            columns={tab === 'pages'
              ? metricCols('Page', (r) => <><a href={r.key} target="_blank" rel="noopener noreferrer">{path(r.key)}</a>{r.variants?.length > 1 && <span className="note" title={r.variants.join('\n')}> ({r.variants.length} URL variants added up)</span>}</>)
              : metricCols('Search', (r) => r.key, (r) => <a className="btn small" href={`https://www.google.com/search?q=${encodeURIComponent(r.key)}`} target="_blank" rel="noopener noreferrer">Google it</a>)} />
        </Panel>
      </div>)}
    </>
  );
}

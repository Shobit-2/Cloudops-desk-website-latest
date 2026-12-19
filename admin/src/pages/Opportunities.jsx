import { useState } from 'react';
import { useData } from '../useData.js';
import { hashParams, num, pct, pos, path, setHashParams, shortDay } from '../lib.js';
import { Delta, ErrorState, Empty, Kpi, Loading, Panel, Source, Table, Refreshing, TabList } from '../components/ui.jsx';

const pageLink = (url) => <a href={url} target="_blank" rel="noopener noreferrer">{path(url)}</a>;
const googleIt = (q) => <a className="btn small" href={`https://www.google.com/search?q=${encodeURIComponent(q)}`} target="_blank" rel="noopener noreferrer">Google it</a>;
const pairCols = [
  { key: 'query', label: 'Search', wrap: true },
  { key: 'page', label: 'Page', wrap: true, render: (r) => pageLink(r.page) },
  { key: 'impressions', label: 'Impressions', num: true, render: (r) => num(r.impressions) },
  { key: 'clicks', label: 'Clicks', num: true, render: (r) => num(r.clicks) },
  { key: 'ctr', label: 'CTR', num: true, render: (r) => pct(r.ctr) },
  { key: 'position', label: 'Position', num: true, render: (r) => pos(r.position) },
];
const changeCols = (label, render) => [
  { key: 'key', label, wrap: true, render: (r) => render(r.key), csv: (r) => r.key },
  { key: 'prev_impressions', label: 'Impressions before', num: true, render: (r) => num(r.prev_impressions ?? 0) },
  { key: 'impressions', label: 'Impressions now', num: true, render: (r) => num(r.impressions ?? 0) },
  { key: 'change', label: 'Change', num: true, render: (r) => (r.prev_impressions ? <Delta cur={r.impressions ?? 0} prev={r.prev_impressions} /> : 'new') },
  { key: 'clicks', label: 'Clicks now', num: true, render: (r) => num(r.clicks ?? 0) },
  { key: 'position', label: 'Position now', num: true, render: (r) => pos(r.position) },
  { key: 'prev_position', label: 'Position before', num: true, render: (r) => pos(r.prev_position) },
];

const OPP_TABS = ['striking', 'lowCtr', 'cannibal', 'declining', 'rising', 'fresh', 'lost'];

export default function Opportunities({ days }) {
  const { data, loading, error, refreshError, reload } = useData(`/api/data/opportunities?days=${days}`);
  // Tab and scope live in the page address, so refresh, Back and shared links keep them.
  const [tab, setTab] = useState(() => (OPP_TABS.includes(hashParams().get('tab')) ? hashParams().get('tab') : 'striking'));
  const [scope, setScopeState] = useState(() => (hashParams().get('scope') === 'pages' ? 'pages' : 'queries'));
  const pickTab = (k) => { setTab(k); setHashParams({ tab: k }); };
  const setScope = (v) => { setScopeState(v); setHashParams({ scope: v === 'pages' ? 'pages' : null }); };
  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (loading && !data) return <section className="panel"><Loading rows={6} label="opportunities" /></section>;
  if (data.empty) return <section className="panel"><Empty title="No Search Console data yet">Opportunities are found in Search Console data. It appears after the first successful sync; see <a href="#/integrations">Integrations</a>.</Empty></section>;
  const t = data.thresholds; const w = data.window;
  const noHistory = 'Needs Search Console data for the previous period too. It fills in on its own as the daily sync collects history.';
  const count = (v) => (v == null ? '–' : num(v.length));
  const TABS = [
    { id: 'striking', label: 'Close to page 1', n: data.striking.length,
      about: `Search + page pairs at average position ${Math.ceil(t.striking.from)}–${Math.floor(t.striking.to)} with ${t.striking.minImpr}+ impressions. Usually the quickest wins: improve the page for that search and link to it from related pages.` },
    { id: 'lowCtr', label: 'Low click rate', n: data.lowCtr.length,
      about: `Searches in the top ${t.lowCtr.maxPos} with ${t.lowCtr.minImpr}+ impressions whose click rate is under ${t.lowCtr.ratio * 100}% of your other searches at a similar position (needs ${t.lowCtr.minPeerImpr}+ impressions to compare with). Fix: a clearer title and description for that search. "Missed clicks" is an estimate.` },
    { id: 'cannibal', label: 'Competing pages', n: data.cannibal.length,
      about: `Searches where 2 or more of your pages each get ${t.cannibal.share * 100}%+ of the impressions (${t.cannibal.pageImpr}+ each, ${t.cannibal.minImpr}+ total). Google may be unsure which to show. Fix: make one page the clear answer and link to it from the other, or merge them. Not always a problem: check whether the pages serve different intents.` },
    { id: 'declining', label: 'Falling', n: data.declining[scope] == null ? null : data.declining[scope].length,
      about: `Impressions down ${t.change.pct * 100}%+ against the previous ${days} days (from ${t.change.minImpr}+). Check the Indexing and Technical audit pages for that URL first, then whether competitors' results changed.` },
    { id: 'rising', label: 'Rising', n: data.rising[scope] == null ? null : data.rising[scope].length,
      about: `Impressions up ${t.change.pct * 100}%+ against the previous ${days} days (to ${t.change.minImpr}+). Worth supporting with internal links and fresh content.` },
    { id: 'fresh', label: 'New searches', n: data.fresh == null ? null : data.fresh.length,
      about: `Searches with ${t.fresh.minImpr}+ impressions now and none in the previous ${days} days. Ideas for content you have not written yet.` },
    { id: 'lost', label: 'Lost searches', n: data.lost == null ? null : data.lost.length,
      about: `Searches with ${t.lost.minImpr}+ impressions in the previous ${days} days and none now.` },
  ];
  const cur = TABS.find((x) => x.id === tab);
  const needsHistory = ['declining', 'rising', 'fresh', 'lost'].includes(tab) && !data.hasPrev;

  let table;
  if (needsHistory) table = <Empty title="Not enough history yet">{noHistory}</Empty>;
  else if (tab === 'striking') table = <Table key={tab} rows={data.striking.map((r) => ({ ...r, key: r.page + r.query }))} csvName={`close-to-page-1-${days}d`} searchKeys={['query', 'page']} initialSort={{ key: 'impressions', dir: 'desc' }} empty="Nothing in positions 5–20 with enough impressions." columns={[...pairCols, { key: 'g', label: '', sortable: false, noCsv: true, render: (r) => googleIt(r.query) }]} />;
  else if (tab === 'lowCtr') table = <Table key={tab} rows={data.lowCtr.map((r) => ({ ...r, key: r.page + r.query }))} csvName={`low-ctr-${days}d`} searchKeys={['query', 'page']} initialSort={{ key: 'missed_clicks', dir: 'desc' }} empty="No search stands out with a low click rate." columns={[...pairCols,
    { key: 'peer_ctr', label: 'Similar searches', num: true, tip: 'Click rate of your other searches at the same position range (actual).', render: (r) => `${pct(r.peer_ctr)} at ${r.bucket}` },
    { key: 'missed_clicks', label: 'Missed clicks', num: true, tip: 'Estimate: impressions × similar searches’ click rate − actual clicks.', render: (r) => <span title="estimate">~{num(r.missed_clicks)}</span> }]} />;
  else if (tab === 'cannibal') table = <Table key={tab} rows={data.cannibal.map((r) => ({ ...r, key: r.query, n: r.pages.length }))} csvName={`competing-pages-${days}d`} searchKeys={['query']} initialSort={{ key: 'impressions', dir: 'desc' }} empty="No search is split between your pages." columns={[
    { key: 'query', label: 'Search', wrap: true },
    { key: 'impressions', label: 'Impressions', num: true, render: (r) => num(r.impressions) },
    { key: 'pages', label: 'Pages competing', wrap: true, sortValue: (r) => r.n, render: (r) => <div style={{ display: 'grid', gap: 4 }}>{r.pages.map((p) => <span key={p.page}>{pageLink(p.page)} <span className="note">{num(p.impressions)} impr. · pos. {pos(p.position)} · {num(p.clicks)} clicks</span></span>)}</div>, csv: (r) => r.pages.map((p) => `${p.page} (${p.impressions} impr, pos ${p.position.toFixed(1)})`).join(' | ') },
    { key: 'g', label: '', sortable: false, noCsv: true, render: (r) => googleIt(r.query) }]} />;
  else if (tab === 'declining' || tab === 'rising') {
    const rows = data[tab][scope];
    table = <Table key={tab + scope} rows={rows.map((r) => ({ ...r }))} csvName={`${tab}-${scope}-${days}d`} searchKeys={['key']} initialSort={{ key: 'change', dir: tab === 'declining' ? 'asc' : 'desc' }} empty={tab === 'declining' ? 'Nothing is falling by that much.' : 'Nothing is rising by that much.'} columns={changeCols(scope === 'pages' ? 'Page' : 'Search', scope === 'pages' ? pageLink : (k) => k)} />;
  } else {
    const rows = data[tab];
    table = <Table key={tab} rows={rows} csvName={`${tab}-searches-${days}d`} searchKeys={['key']} initialSort={{ key: tab === 'fresh' ? 'impressions' : 'prev_impressions', dir: 'desc' }} empty="None." columns={[
      { key: 'key', label: 'Search', wrap: true },
      { key: tab === 'fresh' ? 'impressions' : 'prev_impressions', label: tab === 'fresh' ? 'Impressions now' : 'Impressions before', num: true, render: (r) => num(tab === 'fresh' ? r.impressions : r.prev_impressions) },
      { key: tab === 'fresh' ? 'position' : 'prev_position', label: tab === 'fresh' ? 'Position now' : 'Position before', num: true, render: (r) => pos(tab === 'fresh' ? r.position : r.prev_position) },
      { key: 'g', label: '', sortable: false, noCsv: true, render: (r) => googleIt(r.key) }]} />;
  }

  return (
    <>
      <Refreshing loading={loading} error={refreshError} onRetry={reload} />
      <p className="note" style={{ marginBottom: 12 }}>
        {shortDay(w.start)} – {shortDay(w.end)}{data.hasPrev ? `, compared with ${shortDay(w.prevStart)} – ${shortDay(w.prevEnd)}` : ''}. Found with fixed rules on your real Search Console data. Searches Google keeps private are not included.
      </p>
      <div className="grid kpis">
        <Kpi label="Close to page 1" value={num(data.striking.length)} source={<Source name="Search Console" />} tip={TABS[0].about} />
        <Kpi label="Low click rate" value={num(data.lowCtr.length)} source={<Source name="Search Console" />} tip={TABS[1].about} />
        <Kpi label="Competing pages" value={num(data.cannibal.length)} source={<Source name="Search Console" />} tip={TABS[2].about} />
        <Kpi label="Falling pages" value={count(data.declining.pages)} source={<Source name="Search Console" />} tip={data.hasPrev ? TABS[3].about : noHistory} />
      </div>
      <div style={{ marginTop: 16 }}>
        <Panel pad={false} title={cur.label} actions={
          <TabList className="seg wrap" label="Opportunity type" items={TABS.map((x) => ({ id: x.id, label: `${x.label}${x.n != null ? ` (${x.n})` : ''}` }))} value={tab} onChange={pickTab} />}>
          <div style={{ padding: '12px 16px 0', display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
            <p className="note" style={{ flex: '1 1 320px' }}>{cur.about}</p>
            {(tab === 'declining' || tab === 'rising') && data.hasPrev && (
              <div className="seg" role="group" aria-label="Pages or searches">
                <button className={scope === 'queries' ? 'on' : ''} onClick={() => setScope('queries')}>Searches</button>
                <button className={scope === 'pages' ? 'on' : ''} onClick={() => setScope('pages')}>Pages</button>
              </div>)}
          </div>
          {table}
        </Panel>
      </div>
    </>
  );
}

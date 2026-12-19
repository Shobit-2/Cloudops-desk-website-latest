import { useData } from '../useData.js';
import { num, path, pct, pos, shortDay, plural } from '../lib.js';
import { ErrorState, Empty, Kpi, LineChart, Loading, Panel, Refreshing, Source, Table } from '../components/ui.jsx';

export const BingSetup = () => (
  <section className="panel"><Empty title="Bing Webmaster Tools is not connected">
    It's free. In <a href="https://www.bing.com/webmasters" target="_blank" rel="noopener noreferrer">Bing Webmaster Tools</a>: add and verify cloudopsdesk.in
    (importing from Google Search Console is quickest) → Settings → API access → API key → Generate. Then add it in Vercel as
    <code> BING_WEBMASTER_API_KEY</code> (project cloudopsdesk-admin, Production) and redeploy. Data appears after the next daily sync, or use Sync now in <a href="#/integrations">Integrations</a>.
  </Empty></section>
);

export default function Bing({ days }) {
  const { data, loading, error, refreshError, reload } = useData(`/api/data/bing?days=${days}`);
  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (loading && !data) return <section className="panel"><Loading rows={6} label="Bing data" /></section>;
  if (data.empty) return data.configured ? <section className="panel"><Empty title="No Bing data yet">It appears after the next sync. See <a href="#/integrations">Integrations</a>.</Empty></section> : <BingSetup />;
  const { current: c, previous: p, window: w, latestCrawl: lc } = data;
  const src = <Source name="Bing Webmaster" />;
  return (
    <>
      <Refreshing loading={loading} error={refreshError} onRetry={reload} />
      <p className="note" style={{ marginBottom: 12 }}>
        {shortDay(w.start)} – {shortDay(w.end)}{w.comparable ? ` compared with the previous ${days} days` : <>; <b>no comparison yet</b> (Bing data starts {shortDay(w.first)})</>}.
        Actual Bing data (Bing search, plus other Microsoft surfaces Bing counts, such as Copilot). Bing updates search and page details weekly.
      </p>
      <div className="grid kpis">
        <Kpi label="Clicks" value={num(c.clicks)} cur={c.clicks} prev={p ? p.clicks : null} source={src} />
        <Kpi label="Impressions" value={num(c.impressions)} cur={c.impressions} prev={p ? p.impressions : null} source={src} />
        <Kpi label="CTR" value={pct(c.ctr)} cur={c.ctr} prev={p ? p.ctr : null} source={src} />
        <Kpi label="Pages in Bing's index" value={lc?.in_index == null ? '–' : num(lc.in_index)} source={src} tip={lc ? `Crawl stats for ${shortDay(lc.date)}.` : 'No crawl stats yet.'} />
      </div>
      <div className="grid two" style={{ marginTop: 16 }}>
        <Panel title="Daily clicks and impressions"><LineChart data={data.series} series={[{ key: 'impressions', label: 'Impressions', color: '#0ea5e9' }, { key: 'clicks', label: 'Clicks', color: '#15803d' }]} /></Panel>
        <Panel title="Crawling">
          {data.crawl.length ? <>
            <LineChart height={160} data={data.crawl} series={[{ key: 'crawled', label: 'Pages crawled', color: '#7c3aed' }, { key: 'errors', label: 'Crawl errors', color: '#dc2626' }]} />
            {lc && <p className="note">Latest ({shortDay(lc.date)}): {num(lc.crawled)} crawled, {plural(lc.errors, 'errors')} ({num(lc.code_4xx)} 4xx, {num(lc.code_5xx)} 5xx), {num(lc.blocked_robots)} blocked by robots.txt.</p>}
          </> : <Empty title="No crawl stats yet" />}
        </Panel>
      </div>
      <div style={{ marginTop: 16 }}>
        <Panel pad={false} title="Searches on Bing" actions={src}>
          {data.queriesRange && <p className="note" style={{ padding: '12px 16px 0' }}>Bing gives these by week: weeks dated {shortDay(data.queriesRange.start)} – {shortDay(data.queriesRange.end)}.</p>}
          <Table rows={data.queries.map((r) => ({ ...r }))} csvName={`bing-searches-${days}d`} searchKeys={['key']} initialSort={{ key: 'impressions', dir: 'desc' }} columns={[
            { key: 'key', label: 'Search', wrap: true },
            { key: 'impressions', label: 'Impressions', num: true, render: (r) => num(r.impressions) },
            { key: 'clicks', label: 'Clicks', num: true, render: (r) => num(r.clicks) },
            { key: 'position', label: 'Avg. position', num: true, render: (r) => pos(r.position) },
          ]} />
        </Panel>
      </div>
      <div style={{ marginTop: 16 }}>
        <Panel pad={false} title="Pages on Bing" actions={src}>
          {data.pagesRange && <p className="note" style={{ padding: '12px 16px 0' }}>Bing gives these by week: weeks dated {shortDay(data.pagesRange.start)} – {shortDay(data.pagesRange.end)}.</p>}
          <Table rows={data.pages.map((r) => ({ ...r }))} csvName={`bing-pages-${days}d`} searchKeys={['key']} initialSort={{ key: 'impressions', dir: 'desc' }} columns={[
            { key: 'key', label: 'Page', wrap: true, render: (r) => <a href={r.key} target="_blank" rel="noopener noreferrer">{path(r.key)}</a> },
            { key: 'impressions', label: 'Impressions', num: true, render: (r) => num(r.impressions) },
            { key: 'clicks', label: 'Clicks', num: true, render: (r) => num(r.clicks) },
            { key: 'position', label: 'Avg. position', num: true, render: (r) => pos(r.position) },
          ]} />
        </Panel>
      </div>
    </>
  );
}

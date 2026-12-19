import { useData } from '../useData.js';
import { ago, num, path, shortDay } from '../lib.js';
import { ErrorState, Empty, Kpi, Loading, Panel, Refreshing, Source, Table } from '../components/ui.jsx';
import { BingSetup } from './Bing.jsx';

export default function Backlinks() {
  const { data, loading, error, refreshError, reload } = useData('/api/data/bing?view=links');
  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (loading && !data) return <section className="panel"><Loading rows={5} label="inbound links" /></section>;
  if (!data.configured && !data.linkedPages) return <BingSetup />;
  const src = <Source name="Bing Webmaster" />;
  return (
    <>
      <Refreshing loading={loading} error={refreshError} onRetry={reload} />
      <p className="note warn" style={{ marginBottom: 12 }}>
        <b>Partial data.</b> These are the links to cloudopsdesk.in that Bing has found. No free source has a complete backlink index, and Google's
        Links report has no API. A full index (new and lost links, referring domains, anchors) needs a paid provider: costs are compared in
        <code> docs/admin/PAID_DATA_PROVIDERS.md</code> and nothing is connected without approval.
      </p>
      <div className="grid kpis">
        <Kpi label="Inbound links (Bing)" value={data.total == null ? '–' : num(data.total)} source={src} tip="Sum of links Bing reports for each page of the site." />
        <Kpi label="Pages with links" value={data.linkedPages ? num(data.linkedPages) : '–'} source={src} />
        <Kpi label="In-links in crawl stats" value={data.crawlInLinks ? num(data.crawlInLinks.in_links) : '–'} source={src} tip={data.crawlInLinks ? `Bing crawl stats, ${shortDay(data.crawlInLinks.date)}. Counted differently from the per-page list.` : 'No crawl stats yet.'} />
        <Kpi label="Last updated" value={data.syncedAt ? ago(data.syncedAt) : '–'} source={src} />
      </div>
      <div style={{ marginTop: 16 }}>
        <Panel pad={false} title="Linked pages" actions={src}>
          {data.links.length ? (
            <Table rows={data.links.map((r) => ({ ...r, key: r.url }))} csvName="bing-inbound-links" searchKeys={['url']} initialSort={{ key: 'count', dir: 'desc' }} columns={[
              { key: 'url', label: 'Page on cloudopsdesk.in', wrap: true, render: (r) => <a href={r.url} target="_blank" rel="noopener noreferrer">{path(r.url)}</a> },
              { key: 'count', label: 'Inbound links', num: true, render: (r) => num(r.count) },
            ]} />
          ) : <Empty title="Bing reports no inbound links yet" />}
        </Panel>
      </div>
    </>
  );
}

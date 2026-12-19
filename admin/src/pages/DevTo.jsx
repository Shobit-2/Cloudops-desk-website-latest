import { useData } from '../useData.js';
import { date, num } from '../lib.js';
import { Delta, ErrorState, Empty, Kpi, Loading, Panel, Source, Table, Refreshing } from '../components/ui.jsx';

export default function DevTo() {
  const { data, loading, error, refreshError, reload } = useData('/api/data/devto');
  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (loading && !data) return <section className="panel"><Loading rows={4} label="dev.to articles" /></section>;
  if (data.empty) return <section className="panel"><Empty title="No dev.to data yet">Runs after the first sync. Check <a href="#/integrations">Integrations</a>.</Empty></section>;
  const published = data.articles.filter((a) => a.published);
  const sum = (k) => (published.some((a) => a[k] != null) ? published.reduce((t, a) => t + (a[k] ?? 0), 0) : null);
  return (
    <>
      <Refreshing loading={loading} error={refreshError} onRetry={reload} />
      <div className="grid kpis">
        <Kpi label="Published articles" value={num(published.length)} source={<Source name="dev.to" />} />
        <Kpi label="Total views" value={num(sum('views'))} source={<Source name="dev.to" />} tip="dev.to page views, as reported to the author." />
        <Kpi label="Reactions" value={num(sum('reactions'))} source={<Source name="dev.to" />} />
        <Kpi label="Comments" value={num(sum('comments'))} source={<Source name="dev.to" />} />
      </div>
      <div style={{ marginTop: 16 }}>
        <Panel pad={false} title={`Articles (snapshot of ${date(data.date)})`}>
          <Table rows={data.articles.map((a) => ({ ...a, key: a.article_id }))} csvName="devto-articles" searchKeys={['title']} initialSort={{ key: 'views', dir: 'desc' }} columns={[
            { key: 'title', label: 'Article', wrap: true, render: (a) => <><a href={a.url} target="_blank" rel="noopener noreferrer">{a.title}</a>{!a.published && <> <span className="pill neutral">draft</span></>}</> },
            { key: 'views', label: 'Views', num: true, render: (a) => num(a.views) },
            { key: 'wk', label: 'Last 7 days', num: true, sortValue: (a) => (a.views != null && a.views_7d_ago != null ? a.views - a.views_7d_ago : null), render: (a) => (a.views_7d_ago == null ? '–' : <>+{num(a.views - a.views_7d_ago)} <Delta cur={a.views} prev={a.views_7d_ago} /></>), tip: 'Views added since the snapshot 7 days ago.' },
            { key: 'reactions', label: 'Reactions', num: true, render: (a) => num(a.reactions) },
            { key: 'comments', label: 'Comments', num: true, render: (a) => num(a.comments) },
            { key: 'published_at', label: 'Published', render: (a) => date(a.published_at), sortValue: (a) => (a.published_at ? new Date(a.published_at).getTime() : null) },
          ]} />
        </Panel>
      </div>
    </>
  );
}

import { useState } from 'react';
import { useData } from '../useData.js';
import { api, ago, date, path } from '../lib.js';
import { ErrorState, Empty, Kpi, Loading, Panel, Source, Table, VerdictPill, BarList } from '../components/ui.jsx';

const gscInspectUrl = (site, url) => `https://search.google.com/search-console/inspect?resource_id=${encodeURIComponent(site || 'sc-domain:cloudopsdesk.in')}&id=${encodeURIComponent(url)}`;

export default function Indexing() {
  const { data, loading, error, reload } = useData('/api/data/indexing');
  const [busy, setBusy] = useState(null);
  const [msg, setMsg] = useState(null);
  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (loading) return <section className="panel"><Loading rows={6} /></section>;
  const urls = data.urls;
  if (!urls.length) return <section className="panel"><Empty title="No index checks yet">The daily sync checks every sitemap URL with Google's URL Inspection API. Run it now from <a href="#/integrations">Integrations</a>.</Empty></section>;

  const recheck = async (url) => {
    setBusy(url); setMsg(null);
    try { await api('/api/data/indexing', { method: 'POST', body: { url } }); setMsg(`Re-checked ${path(url)}.`); reload(); }
    catch (e) { setMsg(`Re-check failed: ${e.message}`); }
    finally { setBusy(null); }
  };
  const indexed = urls.filter((u) => u.verdict === 'PASS').length;
  const notIndexed = urls.filter((u) => u.verdict && u.verdict !== 'PASS').length;
  const failed = urls.filter((u) => !u.verdict).length;
  const canonMismatch = (u) => u.google_canonical && u.google_canonical.replace(/\/$/, '') !== u.url.replace(/\/$/, '');
  const reasons = Object.entries(urls.reduce((a, u) => { const k = u.coverage || (u.error ? 'Check failed' : 'Unknown'); a[k] = (a[k] || 0) + 1; return a; }, {})).map(([k, v]) => ({ k, v })).sort((a, b) => b.v - a.v);

  return (
    <>
      <div className="grid kpis">
        <Kpi label="Indexed" value={`${indexed}`} source={<Source name="URL Inspection" />} tip="Google reports the URL as indexed (verdict PASS)." />
        <Kpi label="Not indexed" value={`${notIndexed}`} source={<Source name="URL Inspection" />} tip="Google knows the URL but has not indexed it. The reason is in the table." />
        <Kpi label="Check failed" value={`${failed}`} source={<Source name="URL Inspection" />} tip="The API call failed for this URL in its latest check. It will be retried." />
        <Kpi label="URLs tracked" value={`${urls.length}`} source={<Source name="Sitemap" />} tip="URLs from cloudopsdesk.in/sitemap.xml. Being in the sitemap does not mean a page is indexed." />
      </div>
      <div style={{ marginTop: 16 }}>
        <Panel title="Google's reasons">
          <BarList items={reasons} value={(r) => r.v} label={(r) => r.k} />
        </Panel>
      </div>
      <div style={{ marginTop: 16 }}>
        <Panel pad={false} title="Every URL" actions={msg && <span className="note">{msg}</span>}>
          <Table rows={urls} csvName="index-status" searchKeys={['url', 'coverage']} initialSort={{ key: 'verdict', dir: 'asc' }} columns={[
            { key: 'url', label: 'Page', wrap: true, render: (u) => <a href={u.url} target="_blank" rel="noopener noreferrer">{path(u.url)}</a> },
            { key: 'verdict', label: 'Status', sortValue: (u) => (u.verdict === 'PASS' ? 2 : u.verdict ? 0 : 1), render: (u) => <VerdictPill verdict={u.verdict} error={u.error} /> },
            { key: 'coverage', label: "Google's reason", wrap: true, render: (u) => u.coverage || u.error || '–' },
            { key: 'last_crawl', label: 'Last crawled', render: (u) => (u.last_crawl ? date(u.last_crawl) : 'never'), sortValue: (u) => (u.last_crawl ? new Date(u.last_crawl).getTime() : null) },
            { key: 'canonical', label: 'Canonical', sortValue: (u) => (canonMismatch(u) ? 1 : 0), render: (u) => (canonMismatch(u) ? <span className="pill warn" title={`Google chose ${u.google_canonical}`}>Google chose another</span> : u.google_canonical ? <span className="pill good">matches</span> : '–'), csv: (u) => u.google_canonical || '' },
            { key: 'in_sitemap', label: 'In sitemap', render: (u) => (u.in_sitemap ? 'yes' : <span className="pill warn">no</span>) },
            { key: 'checked_at', label: 'Checked', render: (u) => ago(u.checked_at), sortValue: (u) => new Date(u.checked_at).getTime() },
            { key: 'actions', label: '', sortable: false, noCsv: true, render: (u) => (
              <span style={{ display: 'inline-flex', gap: 6 }}>
                <button className="btn small" disabled={busy === u.url} onClick={() => recheck(u.url)}>{busy === u.url ? 'Checking…' : 'Re-check'}</button>
                <a className="btn small" href={gscInspectUrl(data.siteUrl, u.url)} target="_blank" rel="noopener noreferrer">Search Console</a>
              </span>) },
          ]} />
        </Panel>
      </div>
      <p className="note" style={{ marginTop: 10 }}>To ask Google to index a page, open it in Search Console and click "Request indexing". Google offers no API for that on normal pages.</p>
    </>
  );
}

import { useState } from 'react';
import { useData, useFlash } from '../useData.js';
import { api, ago, date, googleLink, path } from '../lib.js';
import { ErrorState, Empty, Kpi, Loading, Panel, Source, Table, VerdictPill, BarList, Refreshing } from '../components/ui.jsx';

const property = (site) => encodeURIComponent(site || 'sc-domain:cloudopsdesk.in');
const gscIndexReport = (site, account) => googleLink(`https://search.google.com/search-console/index?resource_id=${property(site)}`, account);
// Search Console has no working deep link to one URL's inspection (it answers 404), so rows open the property and
// "Copy URL" puts the page URL on the clipboard for its inspect bar.
const gscProperty = (site, account) => googleLink(`https://search.google.com/search-console?resource_id=${property(site)}`, account);

export default function Indexing() {
  const { data, loading, error, refreshError, reload } = useData('/api/data/indexing');
  const [busy, setBusy] = useState(() => new Set());
  const [msg, setMsg] = useFlash();
  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (loading && !data) return <section className="panel"><Loading rows={6} label="index status" /></section>;
  const urls = data.urls;
  if (!urls.length) return <section className="panel"><Empty title="No index checks yet">The daily sync checks every sitemap URL with Google's URL Inspection API, and the site crawler checks each page's status code, canonical and robots tag. Run them from <a href="#/integrations">Integrations</a>.</Empty></section>;

  const copy = async (url) => {
    try { await navigator.clipboard.writeText(url); setMsg(`Copied ${path(url)}: paste it into Search Console's inspect bar.`); }
    catch { setMsg(`Could not copy; the URL is ${url}`); }
  };
  const recheck = async (url) => {
    setBusy((b) => new Set(b).add(url)); setMsg(null);
    try { await api('/api/data/indexing', { method: 'POST', body: { url } }); setMsg(`Re-checked ${path(url)}.`); reload(); }
    catch (e) { setMsg(`Re-check failed: ${e.message}`); }
    finally { setBusy((b) => { const n = new Set(b); n.delete(url); return n; }); }
  };
  const indexed = urls.filter((u) => u.verdict === 'PASS').length;
  const notIndexed = urls.filter((u) => u.verdict && u.verdict !== 'PASS').length;
  const failed = urls.filter((u) => !u.verdict && u.error).length;
  const notInspected = urls.filter((u) => !u.verdict && !u.error).length;
  const lateFail = urls.filter((u) => u.verdict && u.last_error).length;
  const pageProblems = urls.filter((u) => (u.http_status && u.http_status !== 200) || u.noindex || (u.page_canonical && u.page_canonical.replace(/\/$/, '') !== u.url.replace(/\/$/, ''))).length;
  const canonMismatch = (u) => u.google_canonical && u.google_canonical.replace(/\/$/, '') !== u.url.replace(/\/$/, '');
  const reasons = Object.entries(urls.reduce((a, u) => { const k = u.coverage || (u.error ? 'Check failed' : 'Unknown'); a[k] = (a[k] || 0) + 1; return a; }, {})).map(([k, v]) => ({ k, v })).sort((a, b) => b.v - a.v);

  return (
    <>
      <Refreshing loading={loading} error={refreshError} onRetry={reload} />
      <div className="grid kpis">
        <Kpi label="Indexed" value={`${indexed}`} source={<Source name="URL Inspection" />} tip="Google reports the URL as indexed (verdict PASS)." />
        <Kpi label="Not indexed" value={`${notIndexed}`} source={<Source name="URL Inspection" />} tip="Google knows the URL but has not indexed it. The reason is in the table." />
        <Kpi label="Not inspected yet" value={`${notInspected}`} source={<Source name="URL Inspection" />} tip="Known from the sitemap and crawler, but Google has not been asked yet. The daily sync works through them." />
        <Kpi label="Check failed" value={`${failed + lateFail}`} source={<Source name="URL Inspection" />} tip="The latest check of these URLs failed (for example Google's daily quota). Pages with an earlier successful check keep showing that result. They are retried first." />
        <Kpi label="Page-side blockers" value={`${pageProblems}`} source={<Source name="Own crawler" />} tip="Sitemap pages that do not return 200, are set to noindex, or whose canonical points elsewhere. Any of these stops indexing." />
        <Kpi label="URLs tracked" value={`${urls.length}`} source={<Source name="Sitemap" />} tip="URLs from cloudopsdesk.in/sitemap.xml. Being in the sitemap does not mean a page is indexed." />
      </div>
      <div style={{ marginTop: 16 }}>
        <Panel title="Google's reasons">
          <BarList items={reasons} value={(r) => r.v} label={(r) => r.k} />
        </Panel>
      </div>
      <div style={{ marginTop: 16 }}>
        <Panel pad={false} title="Every URL" actions={<>{msg && <span className="note" role="status">{msg}</span>}<a className="btn small" href={gscIndexReport(data.siteUrl, data.googleAccount)} target="_blank" rel="noopener noreferrer">Page indexing report</a></>}>
          <Table rows={urls} csvName="index-status" searchKeys={['url', 'coverage']} initialSort={{ key: 'verdict', dir: 'asc' }} columns={[
            { key: 'url', label: 'Page', wrap: true, render: (u) => <a href={u.url} target="_blank" rel="noopener noreferrer">{path(u.url)}</a> },
            { key: 'verdict', label: 'Status', sortValue: (u) => (u.verdict === 'PASS' ? 2 : u.verdict ? 0 : 1), render: (u) => <><VerdictPill verdict={u.verdict} error={u.error} />{u.last_error && <span className="pill neutral" title={`Latest check failed: ${u.last_error}`} style={{ marginLeft: 4 }}>last check failed</span>}</> },
            { key: 'http_status', label: 'Page check', tip: 'What the site crawler saw: HTTP status, noindex, and the canonical tag on the page.', sortValue: (u) => (u.http_status === 200 && !u.noindex ? 1 : 0), render: (u) => {
              if (!u.http_status) return '–';
              const own = u.page_canonical && u.page_canonical.replace(/\/$/, '') !== u.url.replace(/\/$/, '');
              return <span style={{ display: 'inline-flex', gap: 4 }}><span className={`pill ${u.http_status === 200 ? 'good' : 'bad'}`}>{u.http_status}</span>{u.noindex && <span className="pill bad">noindex</span>}{own && <span className="pill warn" title={`canonical: ${u.page_canonical}`}>canonical elsewhere</span>}</span>;
            }, csv: (u) => `${u.http_status ?? ''}${u.noindex ? ' noindex' : ''}` },
            { key: 'coverage', label: "Google's reason", wrap: true, render: (u) => (u.api_unknown
              ? <span title={`The URL Inspection API answered "URL is unknown to Google", but Google reported "${u.last_seen}" on ${date(u.last_seen_at)}. The API sometimes disagrees with Search Console; the next sync re-checks this URL first.`}>{u.coverage}</span>
              : u.coverage || u.error || '–') },
            { key: 'last_crawl', label: 'Last crawled', render: (u) => (u.last_crawl ? date(u.last_crawl) : u.verdict ? 'never' : '–'), tip: 'When Google last crawled the page, as URL Inspection reports it. "–": not inspected yet; "never": inspected, and Google reports no crawl.', sortValue: (u) => (u.last_crawl ? new Date(u.last_crawl).getTime() : null) },
            { key: 'canonical', label: 'Canonical', sortValue: (u) => (canonMismatch(u) ? 1 : 0), render: (u) => (canonMismatch(u) ? <span className="pill warn" title={`Google chose ${u.google_canonical}`}>Google chose another</span> : u.google_canonical ? <span className="pill good">matches</span> : '–'), csv: (u) => u.google_canonical || '' },
            { key: 'in_sitemap', label: 'In sitemap', render: (u) => (u.in_sitemap ? 'yes' : <span className="pill warn">no</span>) },
            { key: 'checked_at', label: 'Inspected', render: (u) => (u.checked_at ? ago(u.checked_at) : 'not yet'), sortValue: (u) => (u.checked_at ? new Date(u.checked_at).getTime() : null) },
            { key: 'actions', label: '', sortable: false, noCsv: true, render: (u) => (
              <span style={{ display: 'inline-flex', gap: 6 }}>
                <button className="btn small" disabled={busy.has(u.url)} onClick={() => recheck(u.url)}>{busy.has(u.url) ? 'Checking…' : 'Re-check'}</button>
                <a className="btn small" href={gscProperty(data.siteUrl, data.googleAccount)} target="_blank" rel="noopener noreferrer" title="Opens the Search Console property; paste the URL into its inspect bar">Search Console</a>
                <button className="btn small" onClick={() => copy(u.url)}>Copy URL</button>
              </span>) },
          ]} />
        </Panel>
      </div>
      <p className="note" style={{ marginTop: 10 }}>To ask Google to index a page: Copy URL, open Search Console, paste it into the inspect bar at the top and click "Request indexing". Google offers no API for that on normal pages.{data.googleAccount ? ` Links open in ${data.googleAccount}, the account connected under Integrations.` : ' Links open in your browser\'s first Google account; connect the Google account under Integrations to open the right one.'}</p>
    </>
  );
}

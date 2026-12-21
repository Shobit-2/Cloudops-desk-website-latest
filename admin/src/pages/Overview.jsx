import { useData } from '../useData.js';
import { num, pct, pos, path, shortDay, lowCtrPages, LOW_CTR, losingPages, LOSING } from '../lib.js';
import { Kpi, LineChart, Loading, Panel, Source, ErrorState, Empty, BarList } from '../components/ui.jsx';

// "What needs attention" is computed from real stored data only. Thresholds are stated in each message.
function attention({ search, traffic, indexing, integrations, audit, tasks }) {
  const items = [];
  const link = (href, label) => <a href={href}>{label} →</a>;
  if (tasks?.counts?.overdue) items.push({ level: 'bad', title: `${tasks.counts.overdue} overdue task${tasks.counts.overdue > 1 ? 's' : ''}`, detail: 'Open tasks past their due date.', action: link('#/tasks?view=overdue', 'Tasks') });
  if (integrations) {
    for (const s of integrations.sources) {
      if (!s.configured) items.push({ level: 'warn', title: `${s.name} is not connected`, detail: s.needs, action: link('#/integrations', 'Integrations') });
      else if (s.lastRun?.status === 'error') items.push({ level: 'bad', title: `${s.name}: last sync failed`, detail: s.lastRun.detail, action: link('#/integrations', 'Integrations') });
      else if (s.lastRun?.status === 'warning') items.push({ level: 'warn', title: `${s.name}: last sync was partial`, detail: s.lastRun.detail, action: link('#/integrations', 'Integrations') });
    }
  }
  if (audit?.lastRun) {
    const { error: e, warning: w } = audit.summary.open;
    if (e) items.push({ level: 'bad', title: `${e} technical error${e > 1 ? 's' : ''} found by the site crawler`, detail: 'Broken links, error pages, noindex or redirects in the sitemap, and similar.', action: link('#/audit', 'Technical audit') });
    if (w) items.push({ level: 'warn', title: `${w} technical warning${w > 1 ? 's' : ''}`, detail: 'Titles, descriptions, canonicals, headings, alt text and orphan pages.', action: link('#/audit', 'Technical audit') });
  }
  if (indexing?.urls?.length) {
    const notIndexed = indexing.urls.filter((u) => u.verdict && u.verdict !== 'PASS');
    if (notIndexed.length) items.push({ level: 'bad', title: `${notIndexed.length} page${notIndexed.length > 1 ? 's are' : ' is'} not indexed by Google`, detail: notIndexed.slice(0, 3).map((u) => path(u.url)).join(', ') + (notIndexed.length > 3 ? ' …' : ''), action: link('#/indexing', 'Indexing') });
    const canon = indexing.urls.filter((u) => u.google_canonical && u.google_canonical.replace(/\/$/, '') !== u.url.replace(/\/$/, ''));
    if (canon.length) items.push({ level: 'warn', title: `${canon.length} page${canon.length > 1 ? 's have' : ' has'} a different canonical chosen by Google`, detail: canon.slice(0, 3).map((u) => path(u.url)).join(', '), action: link('#/indexing', 'Indexing') });
  }
  if (search && !search.empty) {
    const losing = losingPages(search.pages);
    if (losing.length) items.push({ level: 'warn', title: `${losing.length} page${losing.length > 1 ? 's' : ''} lost ranking and 30%+ of Google impressions`, detail: `Compared with the previous period: ${LOSING.minPrev}+ impressions before, and ${LOSING.minPosDrop}+ places lower now (pages that kept their place only had fewer searches). ${losing.slice(0, 3).map((p) => `${path(p.key)} (${pos(p.prev_position)} → ${pos(p.position)})`).join(', ')}${losing.length > 3 ? ` and ${losing.length - 3} more` : ''}`, action: link('#/search?tab=pages', 'Pages') });
    const opp = search.queries.filter((q) => q.position >= 5 && q.position <= 20 && q.impressions >= 20);
    if (opp.length) items.push({ level: 'brand', title: `${opp.length} search${opp.length > 1 ? 'es rank' : ' ranks'} in positions 5–20`, detail: `Searches with 20+ impressions close to the first page: ${opp.slice(0, 3).map((q) => `"${q.key}"`).join(', ')}`, action: link('#/opportunities', 'Opportunities') });
    const { fixTitle, rankTooLow } = lowCtrPages(search.pages);
    const list = (rows) => rows.slice(0, 3).map((p) => `${path(p.key)} (${pos(p.position)})`).join(', ') + (rows.length > 3 ? ` and ${rows.length - 3} more` : '');
    if (fixTitle.length) items.push({ level: 'brand', title: `${fixTitle.length} page${fixTitle.length > 1 ? 's rank' : ' ranks'} in the top ${LOW_CTR.titleMaxPos} but ${fixTitle.length > 1 ? 'get' : 'gets'} under 1% clicks`, detail: `Pages with ${LOW_CTR.minImpr}+ impressions, all searches together. People see the result and skip it: the title and description may not match the search. ${list(fixTitle)}. (Opportunities → Low click rate checks single searches in the top 10 against your other searches at that position.)`, action: link('#/search?tab=pages', 'Pages') });
    if (rankTooLow.length) items.push({ level: 'brand', title: `${rankTooLow.length} page${rankTooLow.length > 1 ? 's get' : ' gets'} ${LOW_CTR.minImpr}+ impressions but ${rankTooLow.length > 1 ? 'rank' : 'ranks'} below ${LOW_CTR.titleMaxPos}`, detail: `Few people scroll that far, so a new title won't bring clicks on its own. These need fuller content, more internal links and backlinks. ${list(rankTooLow)}.`, action: link('#/search?tab=pages', 'Pages') });
  }
  if (traffic && !traffic.empty && traffic.current.sessions > 0 && traffic.current.leads === 0) {
    items.push({ level: 'warn', title: 'No tracked leads in this period', detail: 'Visitors came, but no WhatsApp, email, phone or quote-form click was recorded (consented visitors only).', action: link('#/traffic', 'Traffic') });
  }
  return items;
}

const LEVEL = { bad: 'bad', warn: 'warn', brand: 'brand' };
const LEVEL_LABEL = { bad: 'Fix', warn: 'Check', brand: 'Opportunity' };

export default function Overview({ days }) {
  const search = useData(`/api/data/search?days=${days}`);
  const traffic = useData(`/api/data/traffic?days=${days}`);
  const indexing = useData('/api/data/indexing');
  const integrations = useData('/api/integrations');
  const audit = useData('/api/data/audit');
  const tasks = useData('/api/data/tasks');

  const s = search.data, t = traffic.data, ix = indexing.data;
  const indexed = ix?.urls?.filter((u) => u.verdict === 'PASS').length;
  const checked = ix?.urls?.filter((u) => u.verdict).length;
  // A failed check (e.g. Google's rate limit) is reported as such, not as "not checked yet".
  const failedOnly = ix?.urls?.filter((u) => !u.verdict && u.error).length ?? 0;
  const unchecked = (ix?.urls?.length ?? 0) - checked - failedOnly;
  const ixNote = [unchecked > 0 && `${unchecked} not checked yet`, failedOnly > 0 && `${failedOnly} check failed`].filter(Boolean).join(', ') || undefined;
  const sources = [['Search Console data', search], ['Analytics data', traffic], ['Index status', indexing], ['Integrations', integrations], ['Technical audit', audit], ['Tasks', tasks]];
  // A source that failed to load is reported, never read as "nothing wrong" (audit COD-030).
  const failed = sources.filter(([, d]) => d.error || d.refreshError).map(([name, d]) => ({
    level: 'bad', title: `Could not check ${name}`, detail: (d.error || d.refreshError).message || 'The request failed.',
    action: <button className="btn small" onClick={d.reload}>Try again</button>,
  }));
  const anyLoading = sources.some(([, d]) => d.loading && !d.data);
  const items = [...failed, ...attention({ search: s, traffic: t, indexing: ix, integrations: integrations.data, audit: audit.data, tasks: tasks.data })];

  // Search Console lags 2–3 days and Analytics 1, so each card says which dates it covers (audit COD-026).
  const rangeOf = (d) => (d && !d.empty && d.window ? `${shortDay(d.window.start)} – ${shortDay(d.window.end)}` : undefined);
  const gscSrc = <Source name="Search Console" range={rangeOf(s)} />;
  const gaSrc = <Source name="Analytics" range={rangeOf(t)} />;

  return (
    <>
      <div className="grid kpis">
        <Kpi label="Clicks from Google" value={s && !s.empty ? num(s.current.clicks) : '–'} cur={s?.current?.clicks} prev={s?.previous?.clicks} source={gscSrc} tip="Times someone clicked through to the site from Google Search." />
        <Kpi label="Impressions" value={s && !s.empty ? num(s.current.impressions) : '–'} cur={s?.current?.impressions} prev={s?.previous?.impressions} source={gscSrc} tip="Times the site appeared in Google results." />
        <Kpi label="Click rate (CTR)" value={s && !s.empty ? pct(s.current.ctr) : '–'} cur={s?.current?.ctr} prev={s?.previous?.ctr} source={gscSrc} tip="Clicks ÷ impressions." />
        <Kpi label="Average position" value={s && !s.empty ? pos(s.current.position) : '–'} cur={s?.current?.position} prev={s?.previous?.position} invert deltaFormat="abs" source={gscSrc} tip="Average ranking position, weighted by impressions. Lower is better." />
        <Kpi label="Sessions" value={t && !t.empty ? num(t.current.sessions) : '–'} cur={t?.current?.sessions} prev={t?.previous?.sessions} source={gaSrc} tip="Visits to the site from all sources (consented visitors only)." />
        <Kpi label="New visitors" value={t && !t.empty ? num(t.current.new_users) : '–'} cur={t?.current?.new_users} prev={t?.previous?.new_users} source={gaSrc} tip="First-time visitors (consented visitors only)." />
        <Kpi label="Leads" value={t && !t.empty ? num(t.current.leads) : '–'} cur={t?.current?.leads} prev={t?.previous?.leads} source={gaSrc} tip="WhatsApp, email, phone and quote-form clicks (generate_lead event)." />
        <Kpi label="Pages without errors" value={audit.data?.summary?.pages ? `${audit.data.summary.healthy} / ${audit.data.summary.pages}` : '–'} source={<Source name="Own crawler" />} tip="Sitemap pages with no open error in the technical audit." />
        <Kpi label="Indexed pages" value={checked ? `${indexed} / ${ix.urls.length}` : '–'}
          source={<Source name="URL Inspection" range={ixNote} />}
          tip={`Sitemap pages Google reports as indexed, out of all ${ix?.urls?.length ?? ''} sitemap pages. Pages not checked yet, or whose check failed, are not counted as indexed. Every sitemap page is inspected daily.`} />
      </div>

      <h3 className="section-title">What needs attention</h3>
      <section className="panel">
        {anyLoading && !failed.length ? <Loading /> : items.length === 0 ? (
          <Empty title="Nothing flagged">No issues found in the data synced so far.</Empty>
        ) : (
          <ul className="attn">
            {items.map((it, i) => (
              <li key={i}>
                <span className={`pill ${LEVEL[it.level]}`}>{LEVEL_LABEL[it.level]}</span>
                <div className="t"><b>{it.title}</b><span className="note">{it.detail}</span></div>
                {it.action}
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="grid two" style={{ marginTop: 16 }}>
        <Panel title="Google Search: clicks and impressions">
          {search.error ? <ErrorState error={search.error} onRetry={search.reload} /> : search.loading && !s ? <Loading /> : s.empty ? <Empty title="No Search Console data yet">Runs after the first sync. See Integrations.</Empty> : (
            <LineChart data={s.series} series={[{ key: 'impressions', label: 'Impressions', color: '#0ea5e9' }, { key: 'clicks', label: 'Clicks', color: '#0f172a' }]} />
          )}
        </Panel>
        <Panel title="Website: daily visitors and leads">
          {traffic.error ? <ErrorState error={traffic.error} onRetry={traffic.reload} /> : traffic.loading && !t ? <Loading /> : t.empty ? <Empty title="No Analytics data yet">Runs after the first sync. See Integrations.</Empty> : (
            <LineChart data={t.series} series={[{ key: 'users', label: 'Visitors', color: '#0ea5e9' }, { key: 'leads', label: 'Leads', color: '#15803d' }]} />
          )}
        </Panel>
      </div>

      <div className="grid two" style={{ marginTop: 16 }}>
        <Panel title="Top pages in Google (by impressions)">
          {search.error ? <ErrorState error={search.error} onRetry={search.reload} /> : s && !s.empty ? <BarList items={s.pages.filter((p) => p.impressions).sort((a, b) => b.impressions - a.impressions).slice(0, 8)} value={(p) => p.impressions} label={(p) => path(p.key)} /> : search.loading ? <Loading /> : <Empty title="No data yet" />}
        </Panel>
        <Panel title="Visits by platform">
          {traffic.error ? <ErrorState error={traffic.error} onRetry={traffic.reload} /> : t && !t.empty ? <BarList items={t.platforms.slice(0, 8)} value={(p) => p.sessions} label={(p) => p.platform} /> : traffic.loading ? <Loading /> : <Empty title="No data yet" />}
        </Panel>
      </div>
    </>
  );
}

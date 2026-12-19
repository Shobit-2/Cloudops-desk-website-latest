// Traffic page, Phase 5 panels: SEO funnel, channels, countries, devices, landing pages, lead method and service, AI
// referrals. Stored daily data only (no 24 h version).
import { useData } from '../useData.js';
import { num, pct, shortDay } from '../lib.js';
import { ErrorState, Empty, Loading, Panel, Source, Table } from '../components/ui.jsx';

const secs = (v) => (v == null ? '–' : v < 60 ? `${Math.round(v)} s` : `${Math.floor(v / 60)} min ${Math.round(v % 60)} s`);
const DIM_TITLE = { channel: 'Channels', country: 'Countries', device: 'Devices', landing: 'Landing pages' };
const DIM_LABEL = { channel: 'Channel', country: 'Country', device: 'Device', landing: 'Landing page' };

// Ratios only between steps from the same source: Search clicks and Analytics visits are counted differently.
const SAME_SOURCE = [false, true, false, true];

function Funnel({ f, days }) {
  if (!f.available) return <Empty title="Funnel unavailable">{f.reason}</Empty>;
  const steps = [
    ['Seen in Google Search', f.impressions, 'Search Console impressions'],
    ['Clicked from Google Search', f.clicks, 'Search Console clicks'],
    ['Visits from search engines', f.organicSessions, 'Analytics "Organic Search" sessions (consented visitors; includes Bing and others)'],
    ['Leads from those visits', f.organicLeads, 'Analytics leads in Organic Search sessions'],
  ];
  const max = Math.max(...steps.map((s) => s[1] || 0), 1);
  return (
    <>
      <p className="note" style={{ marginTop: 0 }}>
        {shortDay(f.start)} – {shortDay(f.end)}: the same {days} calendar dates in both sources (up to the last date both have). Each source counts its own days: Search Console in US Pacific time, Analytics in India time, so the days are about 13 hours apart.
        {!f.complete && <> <b>Partial:</b> Search Console data starts {shortDay(f.gscFirst)} and Analytics {shortDay(f.gaFirst)}, so the first days are missing from one source.</>}
      </p>
      <ol className="funnel">
        {steps.map(([label, v, src], i) => (
          <li key={label}>
            <div className="funnel-row"><span>{label}</span><b>{num(v)}</b>
              {SAME_SOURCE[i] && steps[i - 1][1] ? <span className="note">{pct(v / steps[i - 1][1])} of the step before</span> : null}</div>
            <div className="funnel-bar" style={{ width: `${Math.max(2, ((v || 0) / max) * 100)}%` }} />
            <div className="note">{src}</div>
          </li>))}
      </ol>
      <p className="note">Search clicks and Analytics visits never match exactly: Analytics only counts visitors who accept cookies, and "Organic Search" also includes other search engines. All leads in this period: {num(f.allLeads)}.</p>
    </>
  );
}

function DimTable({ dim, d, days }) {
  if (!d.rows.length) {
    return d.available === false ? <ErrorState error={{ message: `Analytics rejected this breakdown: ${d.error}` }} /> : <Empty title="No data for this period" />;
  }
  return (
    <>
    {d.missingDays && <p className="note warn" role="note" style={{ margin: '12px 16px 0' }}>Incomplete: {d.missingDays.days} day{d.missingDays.days > 1 ? 's' : ''} in this period ({shortDay(d.missingDays.first)} – {shortDay(d.missingDays.last)}) have Analytics visits but no {DIM_LABEL[dim].toLowerCase()} data yet, so these rows add up to less than the total. The next sync refills them.</p>}
    <Table rows={d.rows.map((r) => ({ ...r, key: r.value, leadRate: r.sessions ? r.leads / r.sessions : null }))} csvName={`traffic-${dim}-${days}d`} searchKeys={['value']} pageSize={dim === 'landing' ? 25 : 50} initialSort={{ key: 'sessions', dir: 'desc' }} columns={[
      { key: 'value', label: DIM_LABEL[dim], wrap: true, render: (r) => (dim === 'landing' && r.value.startsWith('/') ? <a href={`https://cloudopsdesk.in${r.value}`} target="_blank" rel="noopener noreferrer">{r.value}</a> : r.value || '(not set)') },
      { key: 'sessions', label: 'Sessions', num: true, render: (r) => num(r.sessions) },
      { key: 'engagementRate', label: 'Engagement', num: true, render: (r) => pct(r.engagementRate) },
      { key: 'avgEngagementSec', label: 'Avg. engaged time', num: true, render: (r) => secs(r.avgEngagementSec), tip: 'Engaged time per session (page in the foreground).' },
      { key: 'leads', label: 'Leads', num: true, render: (r) => num(r.leads) },
      { key: 'leadRate', label: 'Lead rate', num: true, render: (r) => pct(r.leadRate) },
    ]} />
    </>
  );
}

function LeadDim({ name, d, days }) {
  if (d.available === false && d.missing) {
    return (
      <div className="note warn" style={{ margin: 16 }}>
        <b>Unavailable: not registered in Google Analytics.</b> The site already sends <code>{name}</code> with every lead, but GA only reports it once it is
        registered. In GA: Admin → Custom definitions → Create custom dimension → scope <b>Event</b>, event parameter <code>{name}</code>. Data then appears
        from that day on (GA does not backfill).
      </div>
    );
  }
  if (!d.rows.length) return d.available === false ? <ErrorState error={{ message: d.error }} /> : <Empty title="No leads in this period" />;
  return (
    <Table rows={d.rows.map((r) => ({ ...r, key: r.value }))} csvName={`leads-by-${name}-${days}d`} initialSort={{ key: 'leads', dir: 'desc' }} columns={[
      { key: 'value', label: name === 'method' ? 'Method' : 'Service', render: (r) => r.value || '(not set)' },
      { key: 'leads', label: 'Leads', num: true, render: (r) => num(r.leads) },
    ]} />
  );
}

export default function TrafficMore({ days }) {
  const { data, loading, error, reload } = useData(`/api/data/traffic-more?days=${days}`);
  if (error) return <div style={{ marginTop: 16 }}><ErrorState error={error} onRetry={reload} /></div>;
  if (loading && !data) return <section className="panel" style={{ marginTop: 16 }}><Loading rows={4} label="Analytics breakdowns" /></section>;
  if (data.empty) return <section className="panel" style={{ marginTop: 16 }}><Empty title="Breakdowns appear after the next Analytics sync">Channels, countries, devices, landing pages and lead details are added by the daily sync.</Empty></section>;
  const { dims } = data;
  return (
    <>
      <h2 className="section-title" style={{ marginTop: 24 }}>Search to lead</h2>
      <Panel title="SEO funnel" actions={<><Source name="Search Console" /> <Source name="Analytics" /></>}><Funnel f={data.funnel} days={days} /></Panel>
      <h2 className="section-title" style={{ marginTop: 24 }}>Breakdowns</h2>
      <p className="note" style={{ marginBottom: 12 }}>{shortDay(data.window.start)} – {shortDay(data.window.end)}. Leads are generate_lead events, as above.</p>
      <div className="grid two">
        {['channel', 'device'].map((k) => <Panel key={k} pad={false} title={DIM_TITLE[k]} actions={<Source name="Analytics" />}><DimTable dim={k} d={dims[k]} days={days} /></Panel>)}
      </div>
      {['country', 'landing'].map((k) => (
        <div key={k} style={{ marginTop: 16 }}><Panel pad={false} title={DIM_TITLE[k]} actions={<Source name="Analytics" />}><DimTable dim={k} d={dims[k]} days={days} /></Panel></div>))}
      <div className="grid two" style={{ marginTop: 16 }}>
        <Panel pad={false} title="Leads by method" actions={<Source name="Analytics" />}><LeadDim name="method" d={dims.method} days={days} /></Panel>
        <Panel pad={false} title="Leads by service" actions={<Source name="Analytics" />}><LeadDim name="service" d={dims.service} days={days} /></Panel>
      </div>
      <div style={{ marginTop: 16 }}>
        <Panel pad={false} title="Visits from AI assistants" actions={<Source name="Analytics" />}>
          <p className="note" style={{ padding: '10px 16px 0', margin: 0 }}>Sessions referred by ChatGPT, Perplexity, Claude, Gemini, Copilot and similar, by their referrer. Answers people read without clicking are not visible to Analytics.</p>
          {data.ai.length ? (
            <Table rows={data.ai.map((r) => ({ ...r, key: `${r.source}/${r.medium}` }))} csvName={`ai-referrals-${days}d`} initialSort={{ key: 'sessions', dir: 'desc' }} columns={[
              { key: 'source', label: 'Source', render: (r) => `${r.source} / ${r.medium}` },
              { key: 'sessions', label: 'Sessions', num: true, render: (r) => num(r.sessions) },
              { key: 'leads', label: 'Leads', num: true, render: (r) => num(r.leads) },
            ]} />) : <Empty title="No visits from AI assistants in this period" />}
        </Panel>
      </div>
    </>
  );
}

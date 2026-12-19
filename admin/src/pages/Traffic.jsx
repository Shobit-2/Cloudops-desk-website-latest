import { useData } from '../useData.js';
import { num, pct, shortDay } from '../lib.js';
import TrafficMore from './TrafficMore.jsx';
import { ErrorState, Empty, Kpi, LineChart, Loading, Panel, Source, Table, Refreshing } from '../components/ui.jsx';

export default function Traffic({ days }) {
  const { data, loading, error, refreshError, reload } = useData(`/api/data/traffic?days=${days}`);
  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (loading && !data) return <section className="panel"><Loading rows={6} label="Analytics data" live={days === 1} /></section>;
  if (data.live24Error) return <ErrorState error={{ message: `Last 24 hours: ${data.live24Error}`, status: data.kind === 'permission' ? 403 : 500 }} onRetry={reload} />;
  if (data.empty) return <section className="panel"><Empty title="No Analytics data yet">Data appears after the first successful sync. Check <a href="#/integrations">Integrations</a>.</Empty></section>;
  const { current: c, previous: p, window: w, live } = data;
  return (
    <>
      <Refreshing loading={loading} error={refreshError} onRetry={reload} />
      <p className="note" style={{ marginBottom: 12 }}>
        {data.hourly
          ? <>Last 24 hours by the hour: {shortDay(w.start)} – {shortDay(w.end)} (your time), compared with the 24 hours before. Read live from Google Analytics (property time zone {data.timeZone}); the hour in progress is left out until it is complete. </>
          : <>{c.days < days && <b>Analytics has data for {c.days} of these {days} days. </b>}{shortDay(w.start)} – {shortDay(w.end)}{w.comparable ? ` compared with the previous ${days} days` : <>; <b>no comparison yet</b>: stored data starts {shortDay(w.first)}, so the previous {days} days are not fully covered</>}. Complete days only (up to yesterday). </>}
        Google Analytics only counts visitors who accept cookies, so real visits are higher.
      </p>
      <div className="grid kpis">
        <Kpi label="On the site now" value={live?.error ? '–' : live ? num(live.users) : '–'} source={<Source name="Analytics realtime" />} tip="Visitors active in the last 30 minutes. Read live, not stored." />
        <Kpi label="Sessions" value={num(c.sessions)} cur={c.sessions} prev={p.sessions} source={<Source name="Analytics" />} />
        <Kpi label="New visitors" value={num(c.new_users)} cur={c.new_users} prev={p.new_users} source={<Source name="Analytics" />} />
        <Kpi label="Engagement rate" value={pct(c.engagementRate)} cur={c.engagementRate} prev={p.engagementRate} source={<Source name="Analytics" />} tip="Share of sessions that lasted 10+ seconds, viewed 2+ pages or included a lead." />
        <Kpi label="Page views" value={num(c.page_views)} cur={c.page_views} prev={p.page_views} source={<Source name="Analytics" />} />
        <Kpi label="Leads" value={num(c.leads)} cur={c.leads} prev={p.leads} source={<Source name="Analytics" />} tip="generate_lead events: WhatsApp, email, phone and quote-form clicks. Counted per click, so one person clicking twice counts 2." />
      </div>
      {live?.error && <div style={{ marginTop: 12 }}><ErrorState error={{ message: `Realtime: ${live.error}`, status: live.kind === 'permission' ? 403 : 500 }} /></div>}
      <div className="grid two" style={{ marginTop: 16 }}>
        <Panel title={data.hourly ? 'Visitors and leads by hour' : 'Daily visitors and leads'}>
          <LineChart data={data.series} series={[{ key: 'users', label: 'Visitors', color: '#0ea5e9' }, { key: 'leads', label: 'Leads', color: '#15803d' }]} />
        </Panel>
        <Panel title="Right now">
          {live && !live.error && live.pages.length ? (
            <ul className="attn">{live.pages.map((pg) => <li key={pg.name}><div className="t">{pg.name}</div><b>{num(pg.users)}</b></li>)}</ul>
          ) : live?.error ? <Empty title="Realtime data unavailable">See the message above.</Empty> : <Empty title="Nobody on the site right now" />}
        </Panel>
      </div>
      <div style={{ marginTop: 16 }}>
        <Panel pad={false} title="Visits by platform">
          {data.hourly && <p className="note" style={{ padding: '10px 16px 0', margin: 0 }}>Counted hour by hour: a visit that spans two hours or changes source counts in each, so platform sessions{data.platformsExceedTotal ? <> add up to <b>{num(data.platformSessions)}</b>, more than the {num(c.sessions)} sessions above</> : ' can add up to more than the total'}.</p>}
          <Table rows={data.platforms.map((r) => ({ ...r, key: r.platform, engagement: r.sessions ? r.engaged / r.sessions : null, leadRate: r.sessions ? r.leads / r.sessions : null }))} csvName={`traffic-platforms-${days}d`} initialSort={{ key: 'sessions', dir: 'desc' }} columns={[
            { key: 'platform', label: 'Platform' },
            { key: 'sessions', label: 'Sessions', num: true, render: (r) => num(r.sessions) },
            { key: 'engagement', label: 'Engagement', num: true, render: (r) => pct(r.engagement) },
            { key: 'leads', label: 'Leads', num: true, render: (r) => num(r.leads) },
            { key: 'leadRate', label: 'Lead rate', num: true, render: (r) => pct(r.leadRate), tip: 'Leads ÷ sessions.' },
            { key: 'sources', label: 'Sources (source / medium)', wrap: true, sortable: false, render: (r) => r.sources.join(', '), csv: (r) => r.sources.join('; ') },
          ]} />
        </Panel>
      </div>
      <div style={{ marginTop: 16 }}>
        <Panel pad={false} title="Pages">
          <Table rows={data.pages.map((r) => ({ ...r, key: r.page, leadRate: r.views ? r.leads / r.views : null }))} csvName={`traffic-pages-${days}d`} searchKeys={['page']} initialSort={{ key: 'views', dir: 'desc' }} columns={[
            { key: 'page', label: 'Page', wrap: true, render: (r) => <a href={`https://cloudopsdesk.in${r.page}`} target="_blank" rel="noopener noreferrer">{r.page}</a> },
            { key: 'views', label: 'Views', num: true, render: (r) => num(r.views) },
            { key: 'leads', label: 'Leads', num: true, render: (r) => num(r.leads) },
            { key: 'leadRate', label: 'Leads per 100 views', num: true, render: (r) => (r.leadRate == null ? '–' : (r.leadRate * 100).toFixed(1)) },
          ]} />
        </Panel>
      </div>
      {!data.hourly && <TrafficMore days={days} />}
    </>
  );
}

import { useState } from 'react';
import { useData } from '../useData.js';
import { countryName, hashParams, num, pos, setHashParams, shortDay, plural } from '../lib.js';
import { Delta, ErrorState, Empty, LineChart, Loading, Panel, Refreshing, Source, Table } from '../components/ui.jsx';

const posDelta = (cur, prev) => (cur == null || prev == null ? <span className="muted">–</span>
  : <Delta cur={cur} prev={prev} invert format="abs" />);

function QueryTable({ rows, name, compared }) {
  return (
    <Table rows={rows.map((r) => ({ ...r, key: r.query }))} csvName={`keywords-${name}`} searchKeys={['query']} initialSort={{ key: 'impressions', dir: 'desc' }} empty="No searches in this group for this period." columns={[
      { key: 'query', label: 'Search', wrap: true },
      { key: 'impressions', label: 'Impressions', num: true, render: (r) => num(r.impressions) },
      { key: 'clicks', label: 'Clicks', num: true, render: (r) => num(r.clicks) },
      { key: 'position', label: 'Avg. position', num: true, render: (r) => pos(r.position) },
      ...(compared ? [{ key: 'prev_position', label: 'Before', num: true, render: (r) => pos(r.prev_position), tip: 'Average position in the previous period ("–": not seen then).' },
        { key: 'move', label: 'Change', num: true, sortValue: (r) => (r.prev_position == null || r.position == null ? null : r.prev_position - r.position), render: (r) => posDelta(r.position, r.prev_position), csv: (r) => (r.prev_position == null || r.position == null ? '' : (r.prev_position - r.position).toFixed(1)) }] : []),
    ]} />
  );
}

export default function Keywords({ days }) {
  const [country, setCountryState] = useState(() => (/^[a-z]{3}$/.test(hashParams().get('country') || '') ? hashParams().get('country') : ''));
  const [group, setGroupState] = useState(() => hashParams().get('group') || 'devops');
  const setCountry = (c) => { setCountryState(c); setHashParams({ country: c || null }); };
  const setGroup = (g) => { setGroupState(g); setHashParams({ group: g }); };
  const { data, loading, error, refreshError, reload } = useData(`/api/data/keywords?days=${days}${country ? `&country=${country}` : ''}`);
  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (loading && !data) return <section className="panel"><Loading rows={6} label="keyword groups" /></section>;
  if (data.empty) {
    return <section className="panel"><Empty title={country ? 'No searches by country stored yet' : 'No Search Console data yet'}>{country ? 'Searches by country are added by the daily Search Console sync (history backfills over a few runs).' : <>See <a href="#/integrations">Integrations</a>.</>}</Empty></section>;
  }
  const w = data.window;
  const all = [...data.groups, { id: 'brand', ...data.brand }, { id: 'other', name: 'Not in any group', rule: null, ...data.uncategorised, weekly: [] }];
  const sel = all.find((g) => g.id === group) || all[0];
  return (
    <>
      <Refreshing loading={loading} error={refreshError} onRetry={reload} />
      <div className="filters">
        <label className="note" htmlFor="kw-country">Country</label>
        <select id="kw-country" className="input" value={country} onChange={(e) => setCountry(e.target.value)}>
          <option value="">All countries</option>
          {country && !data.countries.some((c) => c.country === country) && <option value={country}>{countryName(country)}</option>}
          {data.countries.map((c) => <option key={c.country} value={c.country}>{countryName(c.country)} ({plural(c.impressions, 'impressions')})</option>)}
        </select>
      </div>
      <p className="note" style={{ marginBottom: 12 }}>
        Real Google searches for cloudopsdesk.in, {shortDay(w.start)} – {shortDay(w.end)}{country ? ` in ${countryName(country)}` : ''}
        {w.comparable ? `, compared with the previous ${days} days` : <>; <b>no comparison yet</b> (data starts {shortDay(w.first)})</>}.
        Searches are sorted into groups by the text rules shown below (a search can be in more than one group, so don't add groups up).
        Position is Google's average position from Search Console, not a rank check. <b>Search volumes are not shown</b>: Google doesn't provide them, and they are never estimated here.
      </p>
      <Panel pad={false} title="Groups" actions={<Source name="Search Console" />}>
        <Table rows={all.map((g) => ({ ...g, key: g.id }))} csvName={`keyword-groups-${country || 'all'}-${days}d`} initialSort={{ key: 'impressions', dir: 'desc' }} pageSize={20} columns={[
          { key: 'name', label: 'Group', render: (g) => <button className={`linkish${g.id === sel.id ? ' on' : ''}`} aria-pressed={g.id === sel.id} onClick={() => setGroup(g.id)}>{g.name}</button>, csv: (g) => g.name },
          { key: 'queries', label: 'Searches', num: true, render: (g) => num(g.queries), tip: 'Different searches with impressions.' },
          { key: 'impressions', label: 'Impressions', num: true, render: (g) => num(g.impressions) },
          { key: 'impr_change', label: 'Change', num: true, sortValue: (g) => (g.prev_impressions ? (g.impressions - g.prev_impressions) / g.prev_impressions : null), render: (g) => (g.prev_impressions == null ? <span className="muted">–</span> : <Delta cur={g.impressions} prev={g.prev_impressions} />), csv: (g) => g.prev_impressions ?? '' },
          { key: 'clicks', label: 'Clicks', num: true, render: (g) => num(g.clicks) },
          { key: 'position', label: 'Avg. position', num: true, render: (g) => pos(g.position), tip: 'Impression-weighted average of the group\'s searches.' },
          { key: 'pos_change', label: 'Position change', num: true, sortValue: (g) => (g.prev_position == null || g.position == null ? null : g.prev_position - g.position), render: (g) => posDelta(g.position, g.prev_position), csv: (g) => g.prev_position ?? '' },
        ]} />
      </Panel>
      <div style={{ marginTop: 16 }}>
        <Panel title={`${sel.name}: by week`} actions={<Source name="Search Console" />}>
          {sel.rule && <p className="note" style={{ marginTop: 0 }}>Rule (text pattern on the search): <code>{sel.rule}</code></p>}
          {sel.weekly.length ? (
            <div className="grid two">
              <div><div className="note">Impressions and clicks per week</div>
                <LineChart height={180} data={sel.weekly.map((x) => ({ ...x, date: x.week }))} series={[{ key: 'impressions', label: 'Impressions', color: '#0ea5e9' }, { key: 'clicks', label: 'Clicks', color: '#15803d' }]} /></div>
              <div><div className="note">Average position per week (lower is better)</div>
                <LineChart height={180} data={sel.weekly.map((x) => ({ ...x, date: x.week }))} series={[{ key: 'position', label: 'Avg. position', color: '#7c3aed', format: pos }]} /></div>
            </div>
          ) : <Empty title={sel.id === 'other' ? 'Weekly view is for groups' : 'No searches in this group yet'} />}
          <p className="note">Weeks start on Monday; the first and last week of the period can be partial.</p>
        </Panel>
      </div>
      <div style={{ marginTop: 16 }}>
        <Panel pad={false} title={`Searches in ${sel.name}`}><QueryTable rows={sel.top} name={sel.id} compared={w.comparable} /></Panel>
      </div>
      <details className="panel" style={{ marginTop: 16, padding: '12px 16px' }}>
        <summary><b>All group rules</b></summary>
        <ul className="checks">{data.groups.map((g) => <li key={g.id}><b>{g.name}</b>: <code>{g.rule}</code></li>)}<li><b>Brand</b>: <code>{data.brand.rule}</code></li></ul>
        <p className="note">Searches using operators (intitle:, site:, quotes, -word) are research queries and are left out.</p>
      </details>
    </>
  );
}

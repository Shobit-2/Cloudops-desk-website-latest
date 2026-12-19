import { useEffect, useMemo, useRef, useState } from 'react';
import { change, download, num, pct, shortDay, toCsv } from '../lib.js';

export const Tip = ({ text }) => <span className="tip" tabIndex={0} data-tip={text} aria-label={text}>?</span>;

// `range` names the dates a figure covers; used where cards from sources with different delays sit side by side.
export const Source = ({ name, kind = 'actual', range }) => (
  <span className="src"><b>{name}</b> · {kind === 'actual' ? 'actual data' : kind === 'estimate' ? 'third-party estimate' : 'unavailable'}{range && <> · {range}</>}</span>
);

export function Delta({ cur, prev, invert = false, format = 'pct' }) {
  if (format === 'abs') {
    if (cur == null || prev == null) return <span className="delta flat">–</span>;
    const d = cur - prev;
    const good = invert ? d < 0 : d > 0;
    return <span className={`delta ${Math.abs(d) < 0.05 ? 'flat' : good ? 'up' : 'down'}`}>{d > 0 ? '+' : ''}{d.toFixed(1)}</span>;
  }
  // prev null = nothing to compare with (no data for the previous period); prev 0 = it really was zero.
  if (prev == null) return <span className="delta flat" title="No data for the previous period">–</span>;
  const c = change(cur, prev);
  if (c == null) return <span className="delta flat">{cur && prev === 0 ? 'new' : '–'}</span>;
  const good = invert ? c < 0 : c > 0;
  return <span className={`delta ${Math.abs(c) < 0.005 ? 'flat' : good ? 'up' : 'down'}`}>{c > 0 ? '▲' : c < 0 ? '▼' : ''} {Math.abs(c * 100).toFixed(0)}%</span>;
}

export function Kpi({ label, value, cur, prev, invert, tip, source, deltaFormat }) {
  return (
    <div className="panel kpi">
      <div className="label">{label}{tip && <Tip text={tip} />}</div>
      <div className="value">{value}</div>
      <div className="foot">
        {prev === undefined ? <span /> : prev === null ? <span className="muted">no earlier data to compare</span>
          : <span><Delta cur={cur} prev={prev} invert={invert} format={deltaFormat} /> vs previous</span>}
        {source}
      </div>
    </div>
  );
}

export const Panel = ({ title, actions, children, pad = true }) => (
  <section className="panel">
    {title && <div className="panel-h"><h2>{title}</h2>{actions}</div>}
    {pad ? <div className="panel-b">{children}</div> : children}
  </section>
);

// Skeleton plus a status line that changes while the request runs, so a slow load never looks frozen.
const STAGES = [
  [0, 'Loading…'],
  [1500, 'Crunching the numbers…'],
  [4000, 'Still working. After a quiet spell the database takes a few seconds to wake up.'],
  [12000, 'Taking longer than usual. Hang on, or reload the page if it does not finish.'],
];
export function Loading({ rows = 3, label, live = false }) {
  const [stage, setStage] = useState(0);
  useEffect(() => {
    const t = STAGES.slice(1).map(([ms], i) => setTimeout(() => setStage(i + 1), ms));
    return () => t.forEach(clearTimeout);
  }, []);
  let msg = stage === 0 && label ? `Loading ${label}…` : STAGES[stage][1];
  if (live && stage >= 1 && stage < 3) msg = 'Asking Google for the latest hourly figures…';
  return (
    <div className="panel-b loading" aria-busy="true">
      <div className="loading-msg" role="status" aria-live="polite"><span className="spinner" aria-hidden="true" />{msg}</div>
      <div className="loading-bar" aria-hidden="true"><i /></div>
      {Array.from({ length: rows }, (_, i) => <div key={i} className="skel" style={{ height: 14, margin: '10px 0', width: `${90 - i * 12}%` }} />)}
    </div>
  );
}

export function ErrorState({ error, onRetry }) {
  const perm = error?.status === 403 || /permission|403/.test(error?.message || '');
  return (
    <div className={`state ${perm ? 'perm' : 'error'}`} role="alert">
      <h3>{perm ? 'Permission missing' : 'Could not load this data'}</h3>
      <p style={{ margin: '0 0 8px' }}>{error?.message}</p>
      {onRetry && <button className="btn small" onClick={onRetry}>Try again</button>}
    </div>
  );
}

export const Empty = ({ title, children }) => (
  <div className="state"><h3>{title}</h3><div>{children}</div></div>
);

// Shown above a page's content while it reloads, or when a reload failed and older data is still on screen.
export function Refreshing({ loading, error, onRetry }) {
  if (error) return (
    <div className="note warn" role="status">Could not refresh: {error.message || 'request failed'}. Showing the data loaded earlier.
      {onRetry && <> <button className="btn small" onClick={onRetry}>Try again</button></>}</div>
  );
  return loading ? <div className="loading-bar" style={{ marginBottom: 8 }} role="progressbar" aria-label="Refreshing"><i /></div> : null;
}

// Tabs with the keyboard pattern screen-reader users expect: one Tab stop, arrow keys (and Home/End) move between tabs.
export function TabList({ items, value, onChange, className = 'seg', style, label }) {
  const refs = useRef({});
  const onKey = (e) => {
    const i = items.findIndex((x) => x.id === value);
    const to = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: items.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    const next = items[(to + items.length) % items.length];
    onChange(next.id);
    refs.current[next.id]?.focus();
  };
  return (
    <div className={className} role="tablist" aria-label={label} style={style} onKeyDown={onKey}>
      {items.map((x) => (
        <button key={x.id} ref={(el) => { refs.current[x.id] = el; }} type="button" role="tab" aria-selected={value === x.id} tabIndex={value === x.id ? 0 : -1}
          className={value === x.id ? 'on' : ''} onClick={() => onChange(x.id)}>{x.label}</button>
      ))}
    </div>
  );
}

// Sortable, searchable, paginated table with CSV export of the filtered rows.
export function Table({ columns, rows, initialSort, searchKeys = [], csvName, pageSize = 50, empty = 'No rows.' }) {
  const [sort, setSort] = useState(initialSort || { key: columns[0].key, dir: 'desc' });
  const [q, setQ] = useState('');
  const [page, setPage] = useState(0);
  // Columns are usually created inline (a new array every render); key the memo on what sorting and searching use,
  // so a parent re-render doesn't re-sort thousands of rows.
  const colsRef = useRef(columns); colsRef.current = columns;
  const colSig = columns.map((c) => c.key).join('|');
  const searchSig = searchKeys.join('|');
  const filtered = useMemo(() => {
    const columns = colsRef.current;
    const needle = q.trim().toLowerCase();
    const list = needle ? rows.filter((r) => searchKeys.some((k) => String(r[k] ?? '').toLowerCase().includes(needle))) : rows.slice();
    const col = columns.find((c) => c.key === sort.key);
    const val = col?.sortValue || ((r) => r[sort.key]);
    return list.sort((a, b) => {
      const x = val(a), y = val(b);
      if (x == null && y == null) return 0;
      if (x == null) return 1; // unavailable values always sink to the bottom
      if (y == null) return -1;
      return (typeof x === 'string' ? x.localeCompare(y) : x - y) * (sort.dir === 'asc' ? 1 : -1);
    });
  }, [rows, q, sort, colSig, searchSig]); // eslint-disable-line react-hooks/exhaustive-deps
  // New rows (period, filter, reload) start at page 1; the page is also clamped so it can never point past the end.
  useEffect(() => setPage(0), [rows]);
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const cur = Math.min(page, pages - 1);
  const view = filtered.slice(cur * pageSize, cur * pageSize + pageSize);
  const toggle = (c) => {
    if (c.sortable === false) return;
    setSort((s) => ({ key: c.key, dir: s.key === c.key ? (s.dir === 'asc' ? 'desc' : 'asc') : c.num ? 'desc' : 'asc' }));
  };
  return (
    <>
      <div className="table-tools">
        {searchKeys.length > 0 && <input className="input" placeholder="Search…" value={q} onChange={(e) => { setQ(e.target.value); setPage(0); }} aria-label="Search table" />}
        <span className="count">{num(filtered.length)} rows</span>
        {csvName && <button className="btn small" onClick={() => download(`${csvName}.csv`, toCsv(columns.filter((c) => !c.noCsv), filtered))}>Export CSV</button>}
      </div>
      <div className="tw">
        <table>
          <thead><tr>{columns.map((c) => (
            <th key={c.key + c.label} className={`${c.num ? 'num' : ''} ${c.sortable === false ? '' : 'sortable'}`}
              aria-sort={c.sortable === false ? undefined : sort.key === c.key ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none'}>
              {c.sortable === false ? c.label
                : <button type="button" className="th-sort" onClick={() => toggle(c)}>{c.label}{sort.key === c.key ? (sort.dir === 'asc' ? ' ▲' : ' ▼') : ''}</button>}
              {c.tip && <> <Tip text={c.tip} /></>}
            </th>))}</tr></thead>
          <tbody>
            {view.length === 0 && <tr><td colSpan={columns.length} style={{ textAlign: 'center', color: 'var(--muted)', padding: 24 }}>
              {/* The search text survives a change of data (e.g. another keyword group), so say when it, not the data, hides the rows. */}
              {rows.length > 0 && q.trim() ? <>No rows match “{q.trim()}” ({num(rows.length)} hidden). <button type="button" className="btn small" onClick={() => { setQ(''); setPage(0); }}>Clear search</button></> : empty}
            </td></tr>}
            {view.map((r, i) => <tr key={r.id ?? r.key ?? r.url ?? i}>{columns.map((c) => (
              <td key={c.key + c.label} className={`${c.num ? 'num' : ''} ${c.wrap ? 'wrap' : ''}`}>{c.render ? c.render(r) : r[c.key] ?? '–'}</td>))}</tr>)}
          </tbody>
        </table>
      </div>
      {pages > 1 && (
        <div className="pager">
          <button className="btn small" disabled={cur === 0} onClick={() => setPage(cur - 1)}>Previous</button>
          Page {cur + 1} of {pages}
          <button className="btn small" disabled={cur >= pages - 1} onClick={() => setPage(cur + 1)}>Next</button>
        </div>
      )}
    </>
  );
}

// Line chart for daily series. Each series has its own scale (e.g. clicks vs impressions).
export function LineChart({ data, series, height = 220 }) {
  const ref = useRef(null);
  const [hover, setHover] = useState(null);
  if (!data.length) return <Empty title="No data for this period" />;
  const W = 800, H = height, P = { l: 8, r: 8, t: 12, b: 24 };
  const x = (i) => P.l + (data.length === 1 ? (W - P.l - P.r) / 2 : (i / (data.length - 1)) * (W - P.l - P.r));
  const val = (d, key) => (Number.isFinite(d[key]) ? d[key] : null); // null = no data: the line breaks there
  const maxes = series.map((s) => Math.max(0, ...data.map((d) => val(d, s.key) ?? 0)));
  const scales = maxes.map((max) => (v) => H - P.b - ((v ?? 0) / Math.max(1, max)) * (H - P.t - P.b));
  const ticks = data.length > 1 ? [0, Math.floor((data.length - 1) / 2), data.length - 1] : [0];
  const onMove = (e) => {
    const box = ref.current.getBoundingClientRect();
    const rel = ((e.clientX - box.left) / box.width) * W;
    const i = Math.max(0, Math.min(data.length - 1, Math.round(((rel - P.l) / (W - P.l - P.r)) * (data.length - 1))));
    setHover({ i, left: (x(i) / W) * box.width, top: (Math.min(...series.map((s, k) => scales[k](val(data[i], s.key)))) / H) * box.height });
  };
  return (
    <div className="chart">
      <div className="legend" style={{ marginBottom: 8 }}>{series.map((s, k) => <span key={s.key}><i style={{ background: s.color }} />{s.label} <small className="muted">(top of chart: {s.format ? s.format(maxes[k]) : num(maxes[k])})</small></span>)}</div>
      <svg ref={ref} viewBox={`0 0 ${W} ${H}`} onMouseMove={onMove} onMouseLeave={() => setHover(null)} role="img" aria-label={series.map((s) => s.label).join(' and ') + ' over time'}>
        {[0.25, 0.5, 0.75, 1].map((f) => <line key={f} x1={P.l} x2={W - P.r} y1={P.t + (1 - f) * (H - P.t - P.b)} y2={P.t + (1 - f) * (H - P.t - P.b)} stroke="#f0f1f3" />)}
        <line x1={P.l} x2={W - P.r} y1={H - P.b} y2={H - P.b} stroke="#e5e7eb" />
        {series.map((s, k) => {
          // Consecutive known points form one segment; a day without data breaks the line.
          const segs = [];
          data.forEach((d, i) => { const v = val(d, s.key); if (v == null) segs.push(null); else { if (!segs.length || !segs[segs.length - 1]) segs.push([]); segs[segs.length - 1].push(i); } });
          return <g key={s.key}>
            {segs.filter(Boolean).map((idx) => {
              const pts = idx.map((i) => `${x(i)},${scales[k](val(data[i], s.key))}`).join(' ');
              return <g key={idx[0]}>
                {k === 0 && idx.length > 1 && <polygon points={`${x(idx[0])},${H - P.b} ${pts} ${x(idx[idx.length - 1])},${H - P.b}`} fill={s.color} opacity="0.08" />}
                {idx.length > 1 ? <polyline points={pts} fill="none" stroke={s.color} strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
                  : <circle cx={x(idx[0])} cy={scales[k](val(data[idx[0]], s.key))} r="2.5" fill={s.color} />}
              </g>;
            })}
          </g>;
        })}
        {ticks.map((i) => <text key={i} x={x(i)} y={H - 6} fontSize="11" fill="#64748b" textAnchor={i === 0 ? 'start' : i === data.length - 1 ? 'end' : 'middle'}>{shortDay(data[i].date)}</text>)}
        {hover && <line x1={x(hover.i)} x2={x(hover.i)} y1={P.t} y2={H - P.b} stroke="#cbd5e1" strokeDasharray="3 3" />}
        {hover && series.map((s, k) => val(data[hover.i], s.key) != null && <circle key={s.key} cx={x(hover.i)} cy={scales[k](val(data[hover.i], s.key))} r="4" fill="#fff" stroke={s.color} strokeWidth="2" vectorEffect="non-scaling-stroke" />)}
      </svg>
      <details className="chart-data">
        <summary>Show as table</summary>
        <div className="tw"><table>
          <thead><tr><th>Date</th>{series.map((s) => <th key={s.key} className="num">{s.label}</th>)}</tr></thead>
          <tbody>{data.map((d) => <tr key={d.date}><td>{shortDay(d.date)}</td>{series.map((s) => <td key={s.key} className="num">{val(d, s.key) == null ? 'no data' : s.format ? s.format(d[s.key]) : num(d[s.key])}</td>)}</tr>)}</tbody>
        </table></div>
      </details>
      {hover && (
        <div className="hover" style={{ left: hover.left, top: hover.top }}>
          <div style={{ color: '#cbd5e1', marginBottom: 2 }}>{shortDay(data[hover.i].date)}</div>
          {series.map((s) => <div key={s.key}><span style={{ color: s.color }}>●</span> {s.label}: {val(data[hover.i], s.key) == null ? 'no data' : s.format ? s.format(data[hover.i][s.key]) : num(data[hover.i][s.key])}</div>)}
        </div>
      )}
    </div>
  );
}

export function BarList({ items, value, label, format = num }) {
  const max = Math.max(1, ...items.map(value));
  return (
    <div className="barlist">
      {items.map((it, i) => (
        <div className="row" key={i}>
          <span title={label(it)} style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{label(it)}</span>
          <div className="bar"><div style={{ width: `${(value(it) / max) * 100}%` }} /></div>
          <span style={{ textAlign: 'right' }}>{format(value(it))}</span>
        </div>
      ))}
    </div>
  );
}

export const VerdictPill = ({ verdict, error }) => {
  if (error) return <span className="pill neutral" title={error}>check failed</span>;
  if (!verdict) return <span className="pill neutral">not checked</span>;
  return verdict === 'PASS' ? <span className="pill good">Indexed</span> : <span className="pill bad">Not indexed</span>;
};

export { pct };

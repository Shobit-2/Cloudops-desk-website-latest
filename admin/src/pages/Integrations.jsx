import { useState } from 'react';
import { useData } from '../useData.js';
import { api, ago, dateTime, num } from '../lib.js';
import { ErrorState, Loading, Panel } from '../components/ui.jsx';

const statusPill = (s) => {
  if (!s.configured) return <span className="pill neutral">Not connected</span>;
  if (!s.lastRun) return <span className="pill warn">Waiting for first sync</span>;
  if (s.lastRun.status === 'error') return <span className={`pill ${/permission/.test(s.lastRun.detail || '') ? 'warn' : 'bad'}`}>{/permission/.test(s.lastRun.detail || '') ? 'Permission missing' : 'Sync failed'}</span>;
  if (s.lastRun.status === 'running') return <span className="pill brand">Syncing</span>;
  return <span className="pill good">Connected</span>;
};

export default function Integrations() {
  const { data, loading, error, reload } = useData('/api/integrations');
  const [busy, setBusy] = useState(null);
  const [result, setResult] = useState(null);
  const sync = async (source) => {
    setBusy(source); setResult(null);
    try {
      const r = await api(`/api/sync?source=${source}`, { method: 'POST' });
      setResult(r.results.map((x) => `${x.source}: ${x.status}${x.detail ? ` (${x.detail})` : ''}`).join(' · '));
    } catch (e) { setResult(`Failed: ${e.message}`); }
    finally { setBusy(null); reload(); }
  };
  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (loading) return <section className="panel"><Loading rows={8} /></section>;
  return (
    <>
      <Panel pad={false} title="Data sources" actions={<>
        {result && <span className="note" style={{ maxWidth: 520 }}>{result}</span>}
        <button className="btn primary" disabled={!!busy} onClick={() => sync('all')}>{busy === 'all' ? 'Syncing…' : 'Sync all now'}</button>
      </>}>
        {data.sources.map((s) => (
          <div className="int" key={s.key}>
            <h3>{s.name} {statusPill(s)}</h3>
            <div><button className="btn small" disabled={!s.configured || !!busy} onClick={() => sync(s.key)}>{busy === s.key ? 'Syncing…' : 'Sync now'}</button></div>
            <dl>
              <dt>Gives</dt><dd>{s.gives}</dd>
              <dt>Last successful sync</dt><dd>{s.lastOk ? `${dateTime(s.lastOk)} (${ago(s.lastOk)})` : 'never'}</dd>
              <dt>Last run</dt><dd>{s.lastRun ? `${s.lastRun.status} · ${s.lastRun.trigger} · ${dateTime(s.lastRun.started_at)}${s.lastRun.rows != null ? ` · ${num(s.lastRun.rows)} rows` : ''}${s.lastRun.status === 'ok' && s.lastRun.detail ? ` · ${s.lastRun.detail}` : ''}` : '–'}</dd>
              <dt>Last error</dt><dd style={{ color: s.lastError ? 'var(--bad)' : undefined }}>{s.lastError ? `${dateTime(s.lastError.finished_at)}: ${s.lastError.detail}` : 'none'}</dd>
              <dt>Freshness</dt><dd>{s.freshness}</dd>
              <dt>Needs</dt><dd>{s.needs}</dd>
            </dl>
          </div>
        ))}
      </Panel>
      <p className="note" style={{ margin: '10px 0 0' }}>
        Automatic sync: {data.cron ? 'daily at about 02:30 UTC (Vercel Cron).' : 'off. Set CRON_SECRET in Vercel to enable the daily sync.'}
      </p>
      <div style={{ marginTop: 16 }}>
        <Panel pad={false} title="Planned and unavailable">
          {data.planned.map((p) => (
            <div className="int" key={p.key}>
              <h3>{p.name} <span className={`pill ${p.status === 'planned' ? 'brand' : p.status === 'needs approval' ? 'warn' : 'neutral'}`}>{p.status}{p.phase ? ` · phase ${p.phase}` : ''}</span></h3>
              <div />
              <dl><dt>Gives</dt><dd>{p.gives}</dd></dl>
            </div>
          ))}
        </Panel>
      </div>
    </>
  );
}

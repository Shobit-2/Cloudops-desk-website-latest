import { useState } from 'react';
import { useData, useFlash } from '../useData.js';
import { api, ago, dateTime, num } from '../lib.js';
import { ErrorState, Loading, Panel, Refreshing } from '../components/ui.jsx';

const statusPill = (s) => {
  if (!s.configured) return <span className="pill neutral">Not connected</span>;
  if (!s.lastRun) return <span className="pill warn">Waiting for first sync</span>;
  if (s.lastRun.status === 'error') return <span className={`pill ${/permission/.test(s.lastRun.detail || '') ? 'warn' : 'bad'}`}>{/permission/.test(s.lastRun.detail || '') ? 'Permission missing' : 'Sync failed'}</span>;
  if (s.lastRun.status === 'running') return <span className="pill brand">Syncing</span>;
  if (s.lastRun.status === 'warning') return <span className="pill warn" title={s.lastRun.detail || ''}>Partial sync</span>;
  if (s.lastRun.status === 'skipped' && /time limit/.test(s.lastRun.detail || '')) return <span className="pill warn" title={s.lastRun.detail}>Not run (time limit)</span>;
  return <span className="pill good">Connected</span>;
};

const RESULT = {
  connected: ['good', 'Google account connected. Run "Sync all now" to load data.'],
  denied: ['warn', 'Google sign-in was cancelled.'],
  expired: ['bad', 'The sign-in link expired or was already used. Try again.'],
  other_browser: ['bad', 'The Google sign-in was finished in a different browser from the one that started it. Start it again here.'],
  scopes: ['bad', 'Google did not grant read access to both Search Console and Analytics. Try again and tick both boxes.'],
  no_refresh_token: ['bad', 'Google did not return a long-term token. Remove the app at myaccount.google.com/permissions and connect again.'],
  not_configured: ['bad', 'Google sign-in is not set up in Vercel yet.'],
  invalid: ['bad', 'Google sign-in failed. Try again.'],
  error: ['bad', 'Google sign-in failed. Try again.'],
};

function GoogleAccount({ g, onChange }) {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(() => {
    const r = new URLSearchParams(window.location.hash.split('?')[1] || '').get('google');
    if (r) window.history.replaceState(null, '', '#/integrations');
    return r ? RESULT[r] || RESULT.error : null;
  });
  const connect = async () => {
    setBusy(true);
    try { window.location.assign((await api('/api/google/connect', { method: 'POST' })).url); } catch (e) { setMsg(['bad', e.message]); setBusy(false); }
  };
  const disconnect = async () => {
    if (!window.confirm('Disconnect the Google account? Access is revoked at Google; synced data stays.')) return;
    setBusy(true);
    try { await api('/api/google/disconnect', { method: 'POST' }); setMsg(['good', 'Disconnected. Access was revoked at Google.']); onChange(); } catch (e) { setMsg(['bad', e.message]); } finally { setBusy(false); }
  };
  return (
    <Panel title="Google access (Search Console and Analytics)" actions={msg && <span className={`pill ${msg[0]}`}>{msg[1]}</span>}>
      {g.account ? (
        <p style={{ margin: 0 }}>Using <b>{g.account.email || 'your Google account'}</b>, connected {ago(g.account.connectedAt)}. Read-only access to Search Console and Analytics.{' '}
          <button className="btn small" disabled={busy} onClick={disconnect}>Disconnect</button></p>
      ) : g.mode === 'service_account' ? (
        <p style={{ margin: 0 }}>Using the service account <code>{g.serviceAccount}</code>. It needs to be added as a user in Search Console and GA4.{' '}
          {g.oauthAvailable && <>Or use your own Google account instead: <button className="btn small primary" disabled={busy} onClick={connect}>Connect Google account</button></>}</p>
      ) : (
        <p style={{ margin: 0 }}>Not connected. {g.oauthAvailable ? <button className="btn small primary" disabled={busy} onClick={connect}>Connect Google account</button> : null}</p>
      )}
      {!g.oauthAvailable && <p className="note" style={{ marginTop: 8 }}>To sign in with a Google account instead of the service account, set GOOGLE_OAUTH_CLIENT_ID and GOOGLE_OAUTH_CLIENT_SECRET in Vercel (redirect URI <code>{g.redirectUri}</code>). See docs/admin/SETUP.md.</p>}
      {g.oauthAvailable && !g.account && <p className="note" style={{ marginTop: 8 }}>Sign in with the Google account that owns the Search Console property and the GA4 property. Only a read-only token is stored, encrypted; your password never reaches this dashboard.</p>}
    </Panel>
  );
}

export default function Integrations() {
  const { data, loading, error, refreshError, reload } = useData('/api/integrations');
  const [busy, setBusy] = useState(null);
  const [result, setResult] = useFlash(20_000);
  const sync = async (source) => {
    setBusy(source); setResult(null);
    try {
      const r = await api(`/api/sync?source=${source}`, { method: 'POST' });
      setResult(r.results.map((x) => `${x.source}: ${x.status}${x.detail ? ` (${x.detail})` : ''}`).join(' · '));
    } catch (e) { setResult(`Failed: ${e.message}`); }
    finally { setBusy(null); reload(); }
  };
  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (loading && !data) return <section className="panel"><Loading rows={8} label="integrations" /></section>;
  return (
    <>
      <Refreshing loading={loading} error={refreshError} onRetry={reload} />
      <div style={{ marginBottom: 16 }}><GoogleAccount g={data.google} onChange={reload} /></div>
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
              <dt>Last run</dt><dd>{s.lastRun ? `${s.lastRun.status} · ${s.lastRun.trigger} · ${dateTime(s.lastRun.started_at)}${s.lastRun.rows != null ? ` · ${num(s.lastRun.rows)} rows` : ''}${['ok', 'warning', 'skipped'].includes(s.lastRun.status) && s.lastRun.detail ? ` · ${s.lastRun.detail}` : ''}` : '–'}</dd>
              <dt>Last error</dt>{(() => {
                const stale = s.lastError && s.lastOk && new Date(s.lastOk) > new Date(s.lastError.finished_at);
                return <dd style={{ color: s.lastError && !stale ? 'var(--bad)' : undefined }} className={stale ? 'note' : undefined}>{s.lastError ? `${stale ? 'Resolved (a later sync succeeded). ' : ''}${dateTime(s.lastError.finished_at)}: ${s.lastError.detail}` : 'none'}</dd>;
              })()}
              <dt>Freshness</dt><dd>{s.freshness}</dd>
              <dt>Needs</dt><dd>{s.needs}</dd>
            </dl>
          </div>
        ))}
      </Panel>
      <p className="note" style={{ margin: '10px 0 0' }}>
        Automatic sync: {data.cron ? 'daily at about 02:30 UTC (Vercel Cron); site audit and IndexNow 03:30, URL Inspection 04:30 and 05:30, PageSpeed 06:30 UTC.' : 'off. Set CRON_SECRET in Vercel to enable the daily sync.'}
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

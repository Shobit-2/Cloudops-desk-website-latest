import { useCallback, useEffect, useState } from 'react';
import { api, setCsrf } from './lib.js';
import Overview from './pages/Overview.jsx';
import Search from './pages/Search.jsx';
import Indexing from './pages/Indexing.jsx';
import Traffic from './pages/Traffic.jsx';
import DevTo from './pages/DevTo.jsx';
import Integrations from './pages/Integrations.jsx';
import Assistant from './pages/Assistant.jsx';
import AiSettings from './pages/AiSettings.jsx';
import AiUsage from './pages/AiUsage.jsx';
import Audit from './pages/Audit.jsx';
import Opportunities from './pages/Opportunities.jsx';

const NAV = [
  { group: 'Monitor', items: [
    { id: 'overview', label: 'Overview', title: 'SEO Command Center' },
    { id: 'search', label: 'Search performance', title: 'Google Search performance', period: true },
    { id: 'opportunities', label: 'Opportunities', title: 'Search opportunities', period: true },
    { id: 'indexing', label: 'Indexing', title: 'Indexing manager' },
    { id: 'audit', label: 'Technical audit', title: 'Technical audit' },
    { id: 'traffic', label: 'Traffic & leads', title: 'Traffic and leads', period: true },
    { id: 'devto', label: 'dev.to', title: 'dev.to articles' },
  ] },
  { group: 'AI', items: [
    { id: 'assistant', label: 'AI assistant', title: 'AI assistant' },
    { id: 'ai-usage', label: 'AI usage', title: 'AI usage and limits' },
  ] },
  { group: 'Coming next', items: [
    { id: 'keywords', label: 'Keywords', soon: 'phase 5' },
    { id: 'content', label: 'Content', soon: 'phase 4' },
    { id: 'tasks', label: 'Tasks', soon: 'phase 4' },
    { id: 'reports', label: 'Reports', soon: 'phase 5' },
    { id: 'competitors', label: 'Competitors', soon: 'phase 6' },
    { id: 'backlinks', label: 'Backlinks', soon: 'phase 6' },
  ] },
  { group: 'Settings', items: [{ id: 'integrations', label: 'Integrations', title: 'Integrations' }, { id: 'ai-settings', label: 'AI providers', title: 'AI providers' }] },
];
const ALL = NAV.flatMap((g) => g.items);
const PERIODS = [7, 28, 90, 180, 365];
const HOURLY_PAGES = ['search', 'traffic']; // pages that offer "24 h" (fetched live by the hour)

function parseHash() {
  const [p, q] = (window.location.hash.replace(/^#\/?/, '') || 'overview').split('?');
  const page = ALL.find((i) => i.id === p && !i.soon) ? p : 'overview';
  return { page, params: new URLSearchParams(q || '') };
}

function Login({ onDone, setup }) {
  const [username, setUser] = useState('admin');
  const [password, setPass] = useState('');
  const [err, setErr] = useState(null);
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setErr(null);
    try { const r = await api('/api/auth/login', { method: 'POST', body: { username, password } }); setCsrf(r.csrf); onDone(); }
    catch (x) { setErr(x.message); }
    finally { setBusy(false); setPass(''); }
  };
  return (
    <div className="login">
      <form onSubmit={submit}>
        <div className="brand" style={{ color: 'var(--text)', padding: 0 }}><img src="/favicon.svg" alt="" /><div><b>CloudOpsDesk</b><span>SEO Command Center</span></div></div>
        {setup && (!setup.database || !setup.password) ? (
          <p className="err">Not configured yet: {!setup.database && 'connect the database (DATABASE_URL)'}{!setup.database && !setup.password && ' and '}{!setup.password && 'set ADMIN_PASSWORD (12+ characters)'} in Vercel, then redeploy.</p>
        ) : <>
          <label>User name<input className="input" autoComplete="username" value={username} onChange={(e) => setUser(e.target.value)} required /></label>
          <label>Password<input className="input" type="password" autoComplete="current-password" value={password} onChange={(e) => setPass(e.target.value)} required autoFocus /></label>
          {err && <p className="err" role="alert">{err}</p>}
          <button className="btn primary" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
        </>}
      </form>
    </div>
  );
}

export default function App() {
  const [auth, setAuth] = useState({ checked: false });
  const [route, setRoute] = useState(parseHash);
  const [days, setDays] = useState(() => Number(localStorage.getItem('cod-days')) || 28);
  const [menu, setMenu] = useState(false);

  const check = useCallback(() => api('/api/auth/me').then((r) => { if (r.csrf) setCsrf(r.csrf); setAuth({ checked: true, ...r }); }, () => setAuth({ checked: true, signedIn: false })), []);
  useEffect(() => { check(); }, [check]);
  useEffect(() => {
    const onHash = () => { setRoute(parseHash()); setMenu(false); };
    const onOut = () => setAuth({ checked: true, signedIn: false });
    window.addEventListener('hashchange', onHash);
    window.addEventListener('admin:signed-out', onOut);
    return () => { window.removeEventListener('hashchange', onHash); window.removeEventListener('admin:signed-out', onOut); };
  }, []);
  useEffect(() => { localStorage.setItem('cod-days', String(days)); }, [days]);

  if (!auth.checked) return null;
  if (!auth.signedIn) return <Login onDone={check} setup={auth.setup} />;

  const current = ALL.find((i) => i.id === route.page);
  const logout = async () => { try { await api('/api/auth/logout', { method: 'POST' }); } finally { setCsrf(null); setAuth({ checked: true, signedIn: false }); } };
  const showPeriod = ['overview', 'search', 'opportunities', 'traffic'].includes(route.page);
  const pageDays = days === 1 && !HOURLY_PAGES.includes(route.page) ? 7 : days;
  const Page = { overview: Overview, search: Search, indexing: Indexing, traffic: Traffic, devto: DevTo, integrations: Integrations, assistant: Assistant, 'ai-settings': AiSettings, 'ai-usage': AiUsage, audit: Audit, opportunities: Opportunities }[route.page];

  return (
    <div className="app">
      <aside className={`side ${menu ? 'open' : ''}`}>
        <div className="brand"><img src="/favicon.svg" alt="" /><div><b>CloudOpsDesk</b><span>SEO Command Center</span></div></div>
        <nav className="nav" aria-label="Main">
          {NAV.map((g) => (
            <div key={g.group}>
              <div className="nav-group">{g.group}</div>
              {g.items.map((i) => i.soon
                ? <span key={i.id} title="Planned in the roadmap">{i.label}<small>{i.soon}</small></span>
                : <a key={i.id} href={`#/${i.id}`} className={route.page === i.id ? 'active' : ''} aria-current={route.page === i.id ? 'page' : undefined}>{i.label}</a>)}
            </div>
          ))}
        </nav>
      </aside>
      <div className="main">
        <header className="top">
          <button className="btn small menu-btn" onClick={() => setMenu(!menu)} aria-label="Menu">☰</button>
          <h1>{current.title}</h1>
          {showPeriod && (
            <div className="seg" role="group" aria-label="Period">
              {(HOURLY_PAGES.includes(route.page) ? [1, ...PERIODS] : PERIODS).map((d) => <button key={d} className={pageDays === d ? 'on' : ''} onClick={() => setDays(d)} title={d === 1 ? 'Last 24 hours, by the hour, live from Google' : undefined}>{d === 1 ? '24 h' : d === 180 ? '6 mo' : d === 365 ? '12 mo' : `${d} d`}</button>)}
            </div>
          )}
          <button className="btn small" onClick={logout}>Sign out</button>
        </header>
        <main className="content">
          <Page days={pageDays} tab={route.params.get('tab')} />
        </main>
      </div>
    </div>
  );
}

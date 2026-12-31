import { Component, useCallback, useEffect, useRef, useState } from 'react';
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
import Tasks from './pages/Tasks.jsx';
import Content from './pages/Content.jsx';
import Keywords from './pages/Keywords.jsx';
import Reports from './pages/Reports.jsx';
import Bing from './pages/Bing.jsx';
import Backlinks from './pages/Backlinks.jsx';
import Competitors from './pages/Competitors.jsx';
import Vouchers from './pages/Vouchers.jsx';
import Enquiries from './pages/Enquiries.jsx';
import Careers from './pages/Careers.jsx';

// Catches a render error in one page so the rest of the app keeps working (audit COD-031).
class PageBoundary extends Component {
  constructor(props) { super(props); this.state = { error: null }; }
  static getDerivedStateFromError(error) { return { error }; }
  componentDidCatch(error) { console.error('[admin] page error', error); }
  render() {
    if (!this.state.error) return this.props.children;
    return (
      <section className="panel" role="alert" style={{ padding: 20 }}>
        <b>This page hit an error and could not be shown.</b>
        <p className="note">{String(this.state.error.message || this.state.error)}</p>
        <button className="btn small" onClick={() => this.setState({ error: null })}>Try again</button>
      </section>
    );
  }
}

const NAV = [
  { group: 'Monitor', items: [
    { id: 'overview', label: 'Overview', title: 'SEO Command Center', period: true },
    { id: 'search', label: 'Search performance', title: 'Google Search performance', period: true },
    { id: 'opportunities', label: 'Opportunities', title: 'Search opportunities', period: true },
    { id: 'indexing', label: 'Indexing', title: 'Indexing manager' },
    { id: 'audit', label: 'Technical audit', title: 'Technical audit' },
    { id: 'traffic', label: 'Traffic & leads', title: 'Traffic and leads', period: true },
    { id: 'bing', label: 'Bing', title: 'Bing search', period: true },
    { id: 'devto', label: 'dev.to', title: 'dev.to articles' },
  ] },
  { group: 'Market', items: [
    { id: 'competitors', label: 'Competitors', title: 'Competitors' },
    { id: 'backlinks', label: 'Backlinks', title: 'Backlinks (Bing)' },
  ] },
  { group: 'Work', items: [
    { id: 'tasks', label: 'Tasks', title: 'Tasks' },
    { id: 'content', label: 'Content', title: 'Content: inventory, ideas and calendar' },
    { id: 'keywords', label: 'Keywords', title: 'Keyword groups', period: true },
    { id: 'reports', label: 'Reports', title: 'Reports' },
  ] },
  { group: 'Vouchers', items: [
    { id: 'vouchers', label: 'Voucher catalogue', title: 'Certification vouchers' },
    { id: 'enquiries', label: 'Enquiries & CRM', title: 'Enquiries and customers' },
  ] },
  { group: 'Website', items: [
    { id: 'careers', label: 'Careers / job openings', title: 'Careers: job openings on the website' },
  ] },
  { group: 'AI', items: [
    { id: 'assistant', label: 'AI assistant', title: 'AI assistant' },
    { id: 'ai-usage', label: 'AI usage', title: 'AI usage and limits' },
  ] },
  { group: 'Settings', items: [{ id: 'integrations', label: 'Integrations', title: 'Integrations' }, { id: 'ai-settings', label: 'AI providers', title: 'AI providers' }] },
];
const ALL = NAV.flatMap((g) => g.items);
const PERIODS = [7, 28, 90, 180, 365];
const HOURLY_PAGES = ['search', 'traffic']; // pages that offer "24 h" (fetched live by the hour)

// nav counts real navigations (hashchange). Pages keep their own filters in the address with replaceState, which
// fires no hashchange, so a change only arrives here when the address changed from outside: a pasted or bookmarked
// link, the sidebar link to the page you are on, Back or Forward. The page is then remounted so it reads the new
// address instead of keeping its old filters (audit UI-01).
let navCount = 0;
function parseHash() {
  const [p, q] = (window.location.hash.replace(/^#\/?/, '') || 'overview').split('?');
  const page = ALL.find((i) => i.id === p && !i.soon) ? p : 'overview';
  return { page, params: new URLSearchParams(q || ''), nav: navCount++ };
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
  const [logoutErr, setLogoutErr] = useState(null);

  // Only a 401 means "signed out"; a server or network failure is shown as such, not as the login form (audit COD-039).
  const check = useCallback(() => api('/api/auth/me').then(
    (r) => { if (r.csrf) setCsrf(r.csrf); setAuth({ checked: true, ...r }); },
    (e) => setAuth(e.status === 401 ? { checked: true, signedIn: false } : { checked: true, failed: e.message || 'Request failed' }),
  ), []);
  useEffect(() => { check(); }, [check]);
  useEffect(() => {
    const onHash = () => { setRoute(parseHash()); setMenu(false); };
    const onKey = (e) => { if (e.key === 'Escape') setMenu(false); };
    window.addEventListener('keydown', onKey);
    const onOut = () => setAuth({ checked: true, signedIn: false });
    window.addEventListener('hashchange', onHash);
    window.addEventListener('admin:signed-out', onOut);
    return () => { window.removeEventListener('hashchange', onHash); window.removeEventListener('admin:signed-out', onOut); window.removeEventListener('keydown', onKey); };
  }, []);
  useEffect(() => { localStorage.setItem('cod-days', String(days)); }, [days]);
  // On page change: name the tab and move focus to the content, so screen readers announce the new page.
  const mainRef = useRef(null);
  const first = useRef(true);
  useEffect(() => {
    const t = ALL.find((i) => i.id === route.page)?.title;
    document.title = t ? `${t} · CloudOpsDesk admin` : 'CloudOpsDesk admin';
    if (first.current) { first.current = false; return; }
    mainRef.current?.focus({ preventScroll: true });
  }, [route.page]);

  if (!auth.checked) return <div className="boot" role="status"><span className="spinner" aria-hidden="true" /> Connecting…</div>;
  if (auth.failed) return (
    <div className="boot" role="alert"><div><b>Could not reach the server.</b><p className="note">{auth.failed}</p>
      <button className="btn small" onClick={() => { setAuth({ checked: false }); check(); }}>Try again</button></div></div>
  );
  if (!auth.signedIn) return <Login onDone={check} setup={auth.setup} />;

  const current = ALL.find((i) => i.id === route.page);
  // Signed out only once the server confirms (or the session is already gone: 401). On any other failure the session
  // may still be valid, so the user stays signed in and sees why (audit SEC-04).
  const logout = async () => {
    setLogoutErr(null);
    try { await api('/api/auth/logout', { method: 'POST' }); }
    catch (e) { if (e.status !== 401) { setLogoutErr(`Sign-out failed: ${e.message || 'request failed'}. You are still signed in; try again.`); return; } }
    setCsrf(null); setAuth({ checked: true, signedIn: false });
  };
  const showPeriod = !!current?.period; // every page that reads `days` sets period: true in NAV
  const pageDays = days === 1 && !HOURLY_PAGES.includes(route.page) ? 7 : days;
  const Page = { overview: Overview, search: Search, indexing: Indexing, traffic: Traffic, devto: DevTo, integrations: Integrations, assistant: Assistant, 'ai-settings': AiSettings, 'ai-usage': AiUsage, audit: Audit, opportunities: Opportunities, tasks: Tasks, content: Content, keywords: Keywords, reports: Reports, bing: Bing, backlinks: Backlinks, competitors: Competitors, vouchers: Vouchers, enquiries: Enquiries, careers: Careers }[route.page];

  return (
    <div className="app">
      {menu && <div className="backdrop" onClick={() => setMenu(false)} aria-hidden="true" />}
      <aside id="side-nav" className={`side ${menu ? 'open' : ''}`}>
        <div className="brand"><img src="/favicon.svg" alt="" /><div><b>CloudOpsDesk</b><span>SEO Command Center</span></div></div>
        <nav className="nav" aria-label="Main">
          {NAV.map((g) => (
            <div key={g.group}>
              <div className="nav-group">{g.group}</div>
              {g.items.map((i) => i.soon
                ? <span key={i.id} title="Planned in the roadmap">{i.label}<small>{i.soon}</small></span>
                : <a key={i.id} href={`#/${i.id}`} onClick={() => setMenu(false)} className={route.page === i.id ? 'active' : ''} aria-current={route.page === i.id ? 'page' : undefined}>{i.label}</a>)}
            </div>
          ))}
        </nav>
      </aside>
      <div className="main">
        <header className="top">
          <button className="btn small menu-btn" onClick={() => setMenu(!menu)} aria-label="Menu" aria-expanded={menu} aria-controls="side-nav">☰</button>
          <h1>{current.title}</h1>
          {showPeriod && (
            <div className="seg" role="group" aria-label="Period">
              {(HOURLY_PAGES.includes(route.page) ? [1, ...PERIODS] : PERIODS).map((d) => <button key={d} className={pageDays === d ? 'on' : ''} aria-pressed={pageDays === d} onClick={() => setDays(d)} title={d === 1 ? 'Last 24 hours, by the hour, live from Google' : undefined}>{d === 1 ? '24 h' : d === 180 ? '6 mo' : d === 365 ? '12 mo' : `${d} d`}</button>)}
            </div>
          )}
          {showPeriod && days === 1 && !HOURLY_PAGES.includes(route.page) && <span className="note" role="note">24 h is on Search and Traffic; this page shows 7 days.</span>}
          {logoutErr && <span className="note err" role="alert">{logoutErr}</span>}
          <button className="btn small" onClick={logout}>{logoutErr ? 'Retry sign out' : 'Sign out'}</button>
        </header>
        <main className="content" ref={mainRef} tabIndex={-1}>
          <PageBoundary key={`${route.page}:${route.nav}`}><Page days={pageDays} tab={route.params.get('tab')} /></PageBoundary>
        </main>
      </div>
    </div>
  );
}

import { useEffect, useRef, useState } from 'react';
import { api, dateTime, num, pos, setHashParams, plural } from '../lib.js';
import { useData } from '../useData.js';
import { Empty, Loading, Panel, Table, TabList } from '../components/ui.jsx';

// AI output is untrusted JSON: a field may come back as an object or array where text is expected.
// Render it as text instead of letting React throw and blank the page (audit COD-031).
const txt = (v) => (v == null ? '' : typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean' ? String(v) : JSON.stringify(v));

const TABS = [['recommendations', 'Recommendations'], ['keywords', 'Keyword groups'], ['content', 'Page analysis'], ['chatbot', 'Ask']];
const PRIORITY = { high: 'bad', medium: 'warn', low: 'neutral' };

function Meta({ r, onRefresh, busy }) {
  if (!r) return null;
  return (
    <div className="ai-meta">
      <span>Answered by <b>{r.provider}</b> · {r.model}{r.cached ? ` · saved answer from ${dateTime(r.createdAt)}` : ''}</span>
      {r.attempts?.some((a) => a.status !== 'ok') && <span className="note">Fallback used: {r.attempts.filter((a) => a.status !== 'ok').map((a) => `${a.provider} ${a.status}`).join(', ')}</span>}
      {onRefresh && <button className="btn small" disabled={busy} onClick={onRefresh}>{busy ? 'Working…' : 'Ask again'}</button>}
    </div>
  );
}

function Failure({ error }) {
  if (!error) return null;
  const attempts = error.body?.attempts;
  return (
    <div className={`state ${error.status === 503 ? 'perm' : 'error'}`} role="alert">
      <h3>{error.status === 503 ? 'No AI answer' : 'Request failed'}</h3>
      <p style={{ margin: 0 }}>{error.message}</p>
      {attempts?.length > 0 && <ul style={{ margin: '8px 0 0', paddingLeft: 18 }}>{attempts.map((a, i) => <li key={i}>{a.provider} · {a.model}: {a.status}{a.detail ? ` (${a.detail})` : ''}</li>)}</ul>}
      <p style={{ margin: '8px 0 0' }}><a href="#/ai-settings">AI providers →</a></p>
    </div>
  );
}

function useTask(task) {
  const [state, setState] = useState({ busy: false, result: null, error: null });
  const run = async (extra = {}, force = false) => {
    setState((s) => ({ ...s, busy: true, error: null }));
    try { setState({ busy: false, error: null, result: await api('/api/ai/run', { method: 'POST', body: { task, force, ...extra } }) }); }
    catch (error) { setState((s) => ({ ...s, busy: false, error })); }
  };
  return { ...state, run };
}

const CATEGORY = { indexing: 'Indexing', technical: 'Technical', content: 'Content', keywords: 'Keywords', ctr: 'Click-through', conversion: 'Leads', links: 'Links', other: 'Other' };

function Rec({ x }) {
  const [state, setState] = useState(null);
  const addTask = async () => {
    setState('busy');
    try {
      await api('/api/data/tasks', { method: 'POST', body: { action: 'create', task: {
        title: txt(x.title).slice(0, 200), priority: x.priority, origin_key: x.key,
        detail: [`AI recommendation (check before acting).`, x.action && `Action: ${txt(x.action)}`, x.explanation && `Why: ${txt(x.explanation)}`,
          'Evidence:', ...x.evidence.map((e) => `- [${e.source}] ${e.text}`)].filter(Boolean).join('\n').slice(0, 4000),
      } } });
      setState('added');
    } catch (e) { setState(e.status === 409 ? 'added' : `error:${e.message}`); }
  };
  return (
    <li>
      <span className={`pill ${PRIORITY[x.priority] || 'neutral'}`}>{x.priority}</span>
      <div className="t">
        <b>{txt(x.title)}</b> <span className="pill neutral">{CATEGORY[x.category] || x.category}</span>
        {x.unverified_numbers?.length > 0 && <span className="pill warn" title="These numbers are not in any stored figure: the AI may have made them up.">unverified: {x.unverified_numbers.join(', ')}</span>}
        {x.explanation && <div className="note"><b>Why:</b> {txt(x.explanation)}</div>}
        {x.action && <div className="note"><b>Action:</b> {txt(x.action)}</div>}
        {x.expected_benefit && <div className="note"><b>Expected benefit:</b> {txt(x.expected_benefit)}</div>}
        <details><summary className="note">Evidence ({x.evidence.length} stored figure{x.evidence.length > 1 ? 's' : ''})</summary>
          <ul className="checks">{x.evidence.map((e) => <li key={e.id}><span className="pill neutral">{e.source}</span> {e.text}</li>)}</ul>
        </details>
        <div style={{ marginTop: 6 }}>
          {state === 'added' ? <span className="pill good">in Tasks</span>
            : <button className="btn small" disabled={state === 'busy'} onClick={addTask}>{state === 'busy' ? 'Adding…' : 'Add as task'}</button>}
          {state?.startsWith('error:') && <span className="note" style={{ color: 'var(--bad)' }}> {state.slice(6)}</span>}
        </div>
      </div>
    </li>
  );
}

function Recommendations() {
  const t = useTask('recommendations');
  const r = t.result;
  return (
    <Panel title="SEO recommendations from your data" actions={!r && <button className="btn primary small" disabled={t.busy} onClick={() => t.run()}>{t.busy ? 'Working…' : 'Generate'}</button>}>
      <p className="note warn" style={{ marginTop: 0 }}>
        <b>AI recommendations: suggestions to check, not facts.</b> The AI is given numbered figures from the stored data (Search Console, Analytics,
        index checks, the technical audit, content checks, keyword groups, Bing and competitors) and must cite them. Advice without valid citations is
        dropped; the evidence shown is the stored figure itself, not the AI's wording; numbers that appear in no stored figure are flagged. Nothing is
        changed on the website.
      </p>
      {!r && !t.busy && !t.error && <p className="note" style={{ margin: 0 }}>Saved for 24 hours, so repeat views cost nothing.</p>}
      {t.busy && !r && <Loading />}
      <Failure error={t.error} />
      {r && <>
        <Meta r={r} busy={t.busy} onRefresh={() => t.run({}, true)} />
        {Array.isArray(r.recommendations) ? <>
          <p className="note">{r.recommendations.length} recommendation{r.recommendations.length === 1 ? '' : 's'} from {r.facts} stored figures{r.dropped ? `; ${r.dropped} dropped because they cited no valid figure` : ''}.</p>
          {r.recommendations.length ? <ul className="attn">{r.recommendations.map((x) => <Rec key={x.key} x={x} />)}</ul>
            : <Empty title="No recommendation was backed by the data">Try "Ask again", or another provider in AI providers.</Empty>}
        </> : <><p className="note warn" role="status">{r.message || "Could not read the AI's answer as recommendations. It is shown below as plain text, unchecked."}</p><pre className="ai-text">{txt(r.raw)}</pre></>}
      </>}
    </Panel>
  );
}

function Keywords() {
  const t = useTask('keywords');
  const r = t.result;
  return (
    <Panel pad={!r?.groups} title="Search topics (real Search Console searches, last 90 days)" actions={!r && <button className="btn primary small" disabled={t.busy} onClick={() => t.run()}>{t.busy ? 'Working…' : 'Group searches'}</button>}>
      {!r && !t.busy && !t.error && <p className="note" style={{ margin: 0 }}>The AI only groups searches that already brought impressions. Impressions and clicks are counted from Search Console, not from the AI. No search volumes are estimated.</p>}
      {t.busy && !r && <Loading />}
      <Failure error={t.error} />
      {r?.empty && <Empty title="No Search Console data yet" />}
      {r && !r.empty && <>
        <div className="panel-b" style={{ paddingBottom: 0 }}><Meta r={r} busy={t.busy} onRefresh={() => t.run({}, true)} /></div>
        {Array.isArray(r.groups) ? <Table rows={r.groups.map((g, i) => ({ ...g, key: i }))} csvName="keyword-groups" searchKeys={['topic', 'target_page']} initialSort={{ key: 'impressions', dir: 'desc' }} columns={[
          { key: 'topic', label: 'Topic', wrap: true, render: (g) => <><b>{txt(g.topic)}</b>{g.intent && <> <span className="pill neutral">{txt(g.intent)}</span></>}{g.note && <div className="note">{txt(g.note)}</div>}</> },
          { key: 'queries', label: 'Searches', wrap: true, sortValue: (g) => g.queries.length, render: (g) => g.queries.map((q) => `${q.query} (${num(q.impressions)}, pos ${pos(q.position)})`).join(', '), csv: (g) => g.queries.map((q) => q.query).join('; ') },
          { key: 'impressions', label: 'Impressions', num: true, render: (g) => num(g.impressions), tip: 'Sum from Search Console for the searches in this group.' },
          { key: 'clicks', label: 'Clicks', num: true, render: (g) => num(g.clicks) },
          { key: 'target_page', label: 'Page to rank', wrap: true, render: (g) => txt(g.target_page) || '–' },
        ]} /> : <div className="panel-b"><p className="note warn" role="status">{r.message || "Could not read the AI's answer. It is shown below as plain text, unchecked."}</p><pre className="ai-text">{txt(r.raw)}</pre></div>}
      </>}
    </Panel>
  );
}

function Content() {
  const pages = useData('/api/data/indexing');
  const [url, setUrl] = useState('');
  const t = useTask('content');
  const r = t.result;
  const a = r?.analysis;
  const urls = (pages.data?.urls || []).map((u) => u.url).sort();
  return (
    <Panel title="Analyse one page" actions={<>
      {urls.length ? (
        <select className="input" value={url} onChange={(e) => setUrl(e.target.value)} aria-label="Page"><option value="">Choose a page…</option>{urls.map((u) => <option key={u} value={u}>{new URL(u).pathname}</option>)}</select>
      ) : <input className="input" placeholder="https://cloudopsdesk.in/…" value={url} onChange={(e) => setUrl(e.target.value.trim())} aria-label="Page URL" />}
      <button className="btn primary small" disabled={!url || t.busy} onClick={() => t.run({ url })}>{t.busy ? 'Working…' : 'Analyse'}</button>
    </>}>
      {!r && !t.busy && !t.error && <p className="note" style={{ margin: 0 }}>Reads the live page (sitemap pages only) and its Search Console figures, then suggests a title, meta description and fixes. Nothing is changed on the site.</p>}
      {t.busy && <Loading />}
      <Failure error={t.error} />
      {r && !t.busy && <>
        <Meta r={r} busy={t.busy} onRefresh={() => t.run({ url: r.url }, true)} />
        <dl className="facts">
          <dt>Current title</dt><dd>{r.page.title || '–'} <span className="note">({r.page.title.length} chars)</span></dd>
          {a?.title_suggestion && <><dt>Suggested title</dt><dd>{txt(a.title_suggestion)} <span className="note">({txt(a.title_suggestion).length} chars)</span></dd></>}
          <dt>Current description</dt><dd>{r.page.description || '–'} <span className="note">({r.page.description.length} chars)</span></dd>
          {a?.meta_description_suggestion && <><dt>Suggested description</dt><dd>{txt(a.meta_description_suggestion)} <span className="note">({txt(a.meta_description_suggestion).length} chars)</span></dd></>}
          <dt>H1</dt><dd>{r.page.h1.join(' / ') || '–'}</dd>
          <dt>Words</dt><dd>{num(r.page.words)}</dd>
          <dt>Google, 28 days</dt><dd>{r.stats ? `${plural(r.stats.impressions, 'impressions')} · ${plural(r.stats.clicks, 'clicks')} · position ${pos(r.stats.position)}` : 'no Search Console data for this page'}</dd>
          {a?.summary && <><dt>Summary</dt><dd>{txt(a.summary)}</dd></>}
        </dl>
        {Array.isArray(a?.issues) && a.issues.length > 0 && <><h4 style={{ margin: '16px 0 6px' }}>Issues</h4><ul className="attn">{a.issues.map((x, i) => <li key={i}><div className="t"><b>{txt(x.issue)}</b><div className="note"><b>Evidence:</b> {txt(x.evidence)}</div><div className="note"><b>Fix:</b> {txt(x.fix)}</div></div></li>)}</ul></>}
        {Array.isArray(a?.missing_topics) && a.missing_topics.length > 0 && <><h4 style={{ margin: '16px 0 6px' }}>Topics a visitor may expect</h4><ul>{a.missing_topics.map((m, i) => <li key={i}>{txt(m)}</li>)}</ul></>}
        {!a && <><p className="note warn" role="status">{r.message || "Could not read the AI's answer. It is shown below as plain text, unchecked."}</p><pre className="ai-text">{txt(r.raw)}</pre></>}
      </>}
    </Panel>
  );
}

// Warnings from the server's checks of a chat answer (audit AI-08): numbers in no stored figure, figures quoted for
// the wrong search, and rises or declines claimed without a previous period.
function AnswerChecks({ c }) {
  if (!c) return null;
  const n = c.unverified_numbers || [], m = c.misattributed || [], t = c.trend_claims || [];
  return (
    <div className="answer-checks">
      <span className="pill neutral">AI suggestion: check before acting</span>
      {n.length > 0 && <span className="pill warn" title="These numbers are not in any stored figure: the AI may have made them up.">unverified: {n.join(', ')}</span>}
      {m.map((x, i) => <div key={`m${i}`} className="note" style={{ color: 'var(--bad)' }}>Figure mismatch: {x.detail}</div>)}
      {t.length > 0 && <div className="note warn">No previous period is stored, so this rise or decline cannot be checked: “{t[0]}”{t.length > 1 ? ` (and ${t.length - 1} more)` : ''}</div>}
      {c.check_failed && <div className="note warn">The answer could not be checked against the stored figures.</div>}
      {!n.length && !m.length && !t.length && !c.check_failed && <span className="note"> Every number matches a stored figure.</span>}
    </div>
  );
}

function Chat() {
  const [msgs, setMsgs] = useState([]);
  const [q, setQ] = useState('');
  const [state, setState] = useState({ busy: false, error: null, last: null });
  const reqId = useRef(0); // "New chat" during a request must not bring the old answer back (audit COD-036)
  const send = async (e) => {
    e.preventDefault();
    if (!q.trim()) return;
    const asked = q.trim();
    const next = [...msgs, { role: 'user', content: asked }];
    const id = ++reqId.current;
    setMsgs(next); setQ(''); setState({ busy: true, error: null, last: null });
    try {
      const r = await api('/api/ai/run', { method: 'POST', body: { task: 'chatbot', messages: next.map(({ role, content }) => ({ role, content })) } });
      if (id !== reqId.current) return;
      setMsgs([...next, { role: 'assistant', content: txt(r.answer), checks: r.checks || null }]); setState({ busy: false, error: null, last: r });
    } catch (error) {
      if (id !== reqId.current) return;
      // Take the unanswered question back out (two user turns in a row are rejected by some providers) and refill the box.
      setMsgs(msgs); setQ(asked); setState({ busy: false, error, last: null });
    }
  };
  const reset = () => { reqId.current++; setMsgs([]); setState({ busy: false, error: null, last: null }); };
  return (
    <Panel title="Ask about your SEO data" actions={msgs.length > 0 && <button className="btn small" onClick={reset}>New chat</button>}>
      <p className="note" style={{ marginTop: 0 }}><b>AI answers are suggestions, not facts.</b> Answers use the site's stored figures; numbers that match no stored figure, figures given to the wrong search, and trends claimed without a previous period are flagged under each answer. Don't paste client names, contacts or other private details: free AI tiers may keep prompts.</p>
      <div className="chat">
        {msgs.map((m, i) => <div key={i} className={`bubble ${m.role}`}>{m.content}{m.role === 'assistant' && <AnswerChecks c={m.checks} />}</div>)}
        {state.busy && <div className="bubble assistant"><span className="skel" style={{ display: 'inline-block', width: 120, height: 12 }} /></div>}
      </div>
      <Failure error={state.error} />
      {state.last && <Meta r={state.last} />}
      <form className="chat-form" onSubmit={send}>
        <input className="input" value={q} onChange={(e) => setQ(e.target.value)} maxLength={2000} placeholder="e.g. Which pages lost the most impressions this month?" aria-label="Question" />
        <button className="btn primary" disabled={state.busy || !q.trim()}>Send</button>
      </form>
    </Panel>
  );
}

export default function Assistant({ tab }) {
  const [cur, setCur] = useState(TABS.some(([k]) => k === tab) ? tab : 'recommendations');
  useEffect(() => { if (TABS.some(([k]) => k === tab)) setCur(tab); }, [tab]);
  const BODIES = { recommendations: Recommendations, keywords: Keywords, content: Content, chatbot: Chat };
  // Every tab stays mounted (only hidden), so switching tabs keeps results and the chat; no paid call is repeated.
  const [opened, setOpened] = useState(() => new Set([cur]));
  useEffect(() => { setOpened((o) => (o.has(cur) ? o : new Set([...o, cur]))); }, [cur]);
  return (
    <>
      <div className="ai-banner">AI suggestions are generated from your stored data and can be wrong. Check them before changing the site. Nothing is published automatically.</div>
      <TabList label="Assistant" style={{ marginBottom: 16 }} items={TABS.map(([id, label]) => ({ id, label }))} value={cur} onChange={(k) => { setCur(k); setHashParams({ tab: k }); }} />
      {Object.entries(BODIES).filter(([k]) => opened.has(k)).map(([k, Body]) => <div key={k} role="tabpanel" hidden={cur !== k}><Body /></div>)}
    </>
  );
}

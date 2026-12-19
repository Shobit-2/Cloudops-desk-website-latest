import { useEffect, useState } from 'react';
import { useData, useFlash } from '../useData.js';
import { api, ago, dateTime } from '../lib.js';
import { ErrorState, Loading, Panel, Refreshing } from '../components/ui.jsx';

const usd = (v) => (v == null ? '–' : `$${Number(v).toFixed(v < 1 ? 4 : 2)}`);

function billingPill(p) {
  if (p.alwaysPaid || p.paidByEnv) return <span className="pill warn">paid</span>;
  if (p.key === 'openrouter') return <span className="pill neutral">free or paid per model</span>;
  return <span className="pill good">free tier</span>;
}

function statusPill(p) {
  if (!p.connected) return <span className="pill neutral">{p.baseConfigured ? 'Not connected' : 'Needs OLLAMA_BASE_URL'}</span>;
  if (p.cooldownUntil) return <span className="pill warn">Rate limited until {dateTime(p.cooldownUntil)}</span>;
  if (p.modelCooldowns?.length) return <span className="pill warn" title="Only these models are paused; other models of this provider are still used.">{p.modelCooldowns.map((c) => `${c.model} rate limited until ${dateTime(c.until)}`).join('; ')}</span>;
  if (p.lastTest && !p.lastTest.ok) return <span className="pill bad">Last test failed</span>;
  if (p.lastTest?.ok) return <span className="pill good">Connected</span>;
  return <span className="pill brand">Key set, not tested</span>;
}

function KeyForm({ p, encryption, onDone }) {
  const [open, setOpen] = useState(false);
  const [key, setKey] = useState('');
  const [pw, setPw] = useState('');
  const [msg, setMsg] = useFlash();
  const [busy, setBusy] = useState(false);
  const send = async (remove) => {
    setBusy(true); setMsg(null);
    try {
      await api('/api/ai/keys', { method: 'POST', body: remove ? { provider: p.key, remove: true, password: pw } : { provider: p.key, key, password: pw } });
      setOpen(false); onDone();
    } catch (e) { setMsg(e.message); }
    finally { setBusy(false); setKey(''); setPw(''); }
  };
  if (p.keyOptional && !p.baseConfigured) return null;
  if (!open) return <button className="btn small" onClick={() => setOpen(true)}>{p.keySource === 'dashboard' ? 'Replace or remove key' : p.keySource === 'env' ? 'Use a different key' : 'Add key'}</button>;
  return (
    <form className="keyform" onSubmit={(e) => { e.preventDefault(); send(false); }}>
      {!encryption && <p className="note" style={{ color: 'var(--warn)' }}>Saving keys here needs AI_KEYS_SECRET (32+ random characters) in Vercel. Until then, add the key as {p.env} in Vercel.</p>}
      <input className="input" type="password" autoComplete="off" placeholder={`${p.name} API key`} value={key} onChange={(e) => setKey(e.target.value)} aria-label="API key" />
      <input className="input" type="password" autoComplete="current-password" placeholder="Your admin password" value={pw} onChange={(e) => setPw(e.target.value)} required aria-label="Admin password" />
      <button className="btn primary small" disabled={busy || !key || !encryption}>Save key</button>
      {p.keySource === 'dashboard' && <button type="button" className="btn small" disabled={busy || !pw} onClick={() => send(true)}>Remove key</button>}
      <button type="button" className="btn small" onClick={() => setOpen(false)}>Cancel</button>
      {msg && <span className="note" style={{ color: 'var(--bad)' }}>{msg}</span>}
    </form>
  );
}

function Provider({ p, encryption, reload }) {
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);
  const test = async () => {
    setBusy(true); setResult(null);
    try { const r = await api(`/api/ai/test?provider=${p.key}`, { method: 'POST', body: {} }); setResult(r.steps); }
    catch (e) { setResult([{ step: 'test', ok: false, detail: e.message }]); }
    finally { setBusy(false); reload(); }
  };
  const free = p.models?.filter((m) => !m.paid).length;
  return (
    <div className="int">
      <h3>{p.name} {statusPill(p)} {billingPill(p)}</h3>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
        <button className="btn small" disabled={!p.connected || busy} onClick={test}>{busy ? 'Testing…' : 'Test connection'}</button>
      </div>
      <dl>
        <dt>Key</dt><dd>{p.keySource ? `${p.keySource === 'env' ? `Vercel env ${p.env}` : 'Saved in dashboard (encrypted)'} · ends …${p.last4}` : p.keyOptional ? 'not needed' : `none (set ${p.env} in Vercel or add it here)`}</dd>
        <dt>Models</dt><dd>{p.models ? `${p.models.length} available to this key${p.key === 'openrouter' ? `, ${free} free` : ''} · listed ${ago(p.modelsFetchedAt)}` : 'not listed yet (run Test connection)'}</dd>
        <dt>Limits</dt><dd>{p.limits ? <>{Object.entries(p.limits).map(([k, v]) => `${k.replace('x-ratelimit-', '')}: ${v}`).join(' · ')} <span className="note">(reported {ago(p.limitsAt)})</span></> : 'not reported yet'}</dd>
        <dt>Last test</dt><dd style={{ color: p.lastTest && !p.lastTest.ok ? 'var(--bad)' : undefined }}>{p.lastTest ? `${dateTime(p.lastTest.at)}: ${p.lastTest.detail}` : 'never'}</dd>
        <dt>Notes</dt><dd>{p.note} <a href={p.console} target="_blank" rel="noopener noreferrer">Console →</a></dd>
        {result && <><dt>Test result</dt><dd>{result.map((s, i) => <div key={i}>{s.ok === true ? '✓' : s.ok === false ? '✗' : '–'} {s.step}: {s.detail}</div>)}</dd></>}
        <dt /><dd><KeyForm p={p} encryption={encryption} onDone={reload} /></dd>
      </dl>
    </div>
  );
}

function Routes({ data, reload }) {
  const [routes, setRoutes] = useState(data.routes);
  const [dirty, setDirty] = useState(false);
  const [msg, setMsg] = useFlash();
  // Reloads (after a key test or a price change) must not throw away unsaved route edits (audit COD-035).
  useEffect(() => { if (!dirty) setRoutes(data.routes); }, [data.routes, dirty]);
  const byKey = Object.fromEntries(data.providers.map((p) => [p.key, p]));
  const update = (task, fn) => { setDirty(true); setRoutes((r) => ({ ...r, [task]: fn(r[task].map((s) => ({ ...s }))) })); };
  const save = async () => {
    setMsg(null);
    try { await api('/api/ai/settings', { method: 'POST', body: { routes } }); setDirty(false); setMsg('Saved.'); reload(); }
    catch (e) { setMsg(e.message); }
  };
  const stepInfo = (s) => {
    const p = byKey[s.provider];
    const m = p?.models?.find((x) => x.id === s.model);
    if (!p?.connected) return <span className="pill neutral">not connected</span>;
    if (!p.models) return <span className="pill neutral">model list not fetched</span>;
    if (!m) return <span className="pill bad">not in {p.name}'s model list</span>;
    return m.paid ? <span className="pill warn">paid{m.priceIn != null ? ` · $${m.priceIn.toFixed(2)}/$${m.priceOut.toFixed(2)} per 1M` : ''}</span> : <span className="pill good">free</span>;
  };
  return (
    <Panel title="Which model does each job" actions={<>{msg && <span className="note" role="status">{msg}</span>}<button className="btn primary small" onClick={save}>Save routes</button></>}>
      <p className="note" style={{ marginTop: 0 }}>Each job tries the first step; if that provider is not connected, rate limited, failing, or paid without permission, it moves to the next. Model names come from each provider's live list (run Test connection to refresh).</p>
      {data.providers.map((p) => p.models && (
        <datalist key={p.key} id={`models-${p.key}`}>{p.models.map((m) => <option key={m.id} value={m.id}>{m.paid ? 'paid' : 'free'}{m.context ? ` · ${Math.round(m.context / 1000)}K context` : ''}</option>)}</datalist>
      ))}
      {Object.entries(data.tasks).map(([task, t]) => (
        <div key={task} className="route">
          <h4>{t.name} <span className="note">· answers cached {t.ttlHours >= 48 ? `${t.ttlHours / 24} days` : `${t.ttlHours} h`}</span></h4>
          {routes[task].map((s, i) => (
            <div className="step" key={i}>
              <span className="note" style={{ width: 70 }}>{i === 0 ? 'First' : `Fallback ${i}`}</span>
              <select className="input" value={s.provider} onChange={(e) => update(task, (r) => { r[i].provider = e.target.value; return r; })} aria-label="Provider">
                {data.providers.map((p) => <option key={p.key} value={p.key}>{p.name}</option>)}
              </select>
              <input className="input" list={`models-${s.provider}`} value={s.model} onChange={(e) => update(task, (r) => { r[i].model = e.target.value.trim(); return r; })} aria-label="Model" />
              {stepInfo(s)}
              <span style={{ marginLeft: 'auto', display: 'inline-flex', gap: 4 }}>
                <button className="btn small" disabled={i === 0} onClick={() => update(task, (r) => { [r[i - 1], r[i]] = [r[i], r[i - 1]]; return r; })} aria-label="Move up">↑</button>
                <button className="btn small" disabled={routes[task].length === 1} onClick={() => update(task, (r) => r.filter((_, k) => k !== i))} aria-label="Remove step">✕</button>
              </span>
            </div>
          ))}
          <div style={{ display: 'flex', gap: 6 }}>
            {routes[task].length < 5 && <button className="btn small" onClick={() => update(task, (r) => [...r, { provider: 'groq', model: '' }])}>Add fallback</button>}
            <button className="btn small" onClick={() => update(task, () => data.defaultRoute.map((s) => ({ ...s })))}>Reset to default</button>
          </div>
        </div>
      ))}
    </Panel>
  );
}

function Prices({ data, reload }) {
  // Paid models used in routes whose price is not provided by the provider's API.
  const needed = [...new Map(Object.values(data.routes).flat().filter((s) => {
    const p = data.providers.find((x) => x.key === s.provider);
    const m = p?.models?.find((x) => x.id === s.model);
    return (p?.alwaysPaid || p?.paidByEnv || m?.paid) && !(m && m.priceIn != null);
  }).map((s) => [`${s.provider}:${s.model}`, s])).values()];
  const [vals, setVals] = useState({});
  const [msg, setMsg] = useFlash();
  if (!needed.length) return null;
  const save = async (s) => {
    const k = `${s.provider}:${s.model}`;
    const v = { ...data.prices[k], ...vals[k] };
    const pin = Number(v.in), pout = Number(v.out);
    if (v.in === '' || v.out === '' || v.in == null || v.out == null || !Number.isFinite(pin) || !Number.isFinite(pout) || pin < 0 || pout < 0) {
      setMsg('Enter both prices (0 or more).'); return;
    }
    try { await api('/api/ai/settings', { method: 'POST', body: { price: { provider: s.provider, model: s.model, in: pin, out: pout } } }); setMsg(`Saved price for ${s.model}.`); reload(); }
    catch (e) { setMsg(e.message); }
  };
  return (
    <Panel title="Prices for paid models" actions={msg && <span className="note" role="status">{msg}</span>}>
      <p className="note" style={{ marginTop: 0 }}>These providers do not publish prices in their API. Enter the price from their pricing page (USD per 1 million tokens). Without a price, a paid model is never used.</p>
      {needed.map((s) => {
        const k = `${s.provider}:${s.model}`;
        const cur = data.prices[k] || {};
        return (
          <div className="step" key={k}>
            <b style={{ minWidth: 200 }}>{s.model}</b>
            <label className="note">Input <input className="input num-in" type="number" min="0" step="0.01" defaultValue={cur.in} onChange={(e) => setVals((x) => ({ ...x, [k]: { ...x[k], in: e.target.value } }))} /></label>
            <label className="note">Output <input className="input num-in" type="number" min="0" step="0.01" defaultValue={cur.out} onChange={(e) => setVals((x) => ({ ...x, [k]: { ...x[k], out: e.target.value } }))} /></label>
            <button className="btn small" onClick={() => save(s)}>Save</button>
          </div>
        );
      })}
    </Panel>
  );
}

export default function AiSettings() {
  const { data, loading, error, refreshError, reload } = useData('/api/ai/settings');
  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (loading && !data) return <section className="panel"><Loading rows={8} label="AI provider settings" /></section>;
  const sp = data.spending;
  return (
    <>
      <Refreshing loading={loading} error={refreshError} onRetry={reload} />
      <div className="grid kpis">
        <div className="panel kpi"><div className="label">Connected providers</div><div className="value">{data.providers.filter((p) => p.connected).length} / {data.providers.length}</div><div className="foot">AI is optional: every other page works without it.</div></div>
        <div className="panel kpi"><div className="label">Paid models allowed</div><div className="value">{sp.allowPaid && sp.budgetUsd ? 'Yes' : 'No'}</div><div className="foot">Set in Vercel: AI_ALLOW_PAID_FALLBACK, AI_MONTHLY_BUDGET_USD</div></div>
        <div className="panel kpi"><div className="label">Paid spend this month</div><div className="value">{usd(sp.spentThisMonthUsd)}</div><div className="foot">{sp.budgetUsd ? `of ${usd(sp.budgetUsd)} budget (estimated from tokens)` : 'no budget set, so no paid calls'}</div></div>
      </div>
      <div style={{ marginTop: 16 }}>
        <Panel pad={false} title="Providers">
          {data.providers.map((p) => <Provider key={p.key} p={p} encryption={data.encryptionAvailable} reload={reload} />)}
        </Panel>
      </div>
      <div style={{ marginTop: 16 }}><Routes data={data} reload={reload} /></div>
      <div style={{ marginTop: 16 }}><Prices data={data} reload={reload} /></div>
    </>
  );
}

import { useState } from 'react';
import { useData } from '../useData.js';
import { dateTime, num } from '../lib.js';
import { ErrorState, Empty, Kpi, Loading, Panel, Table, Refreshing } from '../components/ui.jsx';

const usd = (v) => (v == null ? '–' : `$${Number(v).toFixed(4)}`);

export default function AiUsage() {
  const [days, setDays] = useState(30);
  const { data, loading, error, refreshError, reload } = useData(`/api/ai/usage?days=${days}`);
  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (loading && !data) return <section className="panel"><Loading rows={6} label="AI usage" /></section>;
  const ok = data.byProvider.reduce((a, p) => a + p.ok, 0);
  const tokens = data.byProvider.reduce((a, p) => a + (p.prompt_tokens || 0) + (p.completion_tokens || 0), 0);
  const paidCost = data.byProvider.filter((p) => p.paid).reduce((a, p) => a + (p.cost_usd || 0), 0);
  const limited = data.byProvider.reduce((a, p) => a + p.rate_limited, 0);
  const estimated = data.byProvider.reduce((a, p) => a + (p.estimated_usd || 0), 0);
  return (
    <>
      <Refreshing loading={loading} error={refreshError} onRetry={reload} />
      <div className="seg" role="group" aria-label="Period" style={{ marginBottom: 16 }}>
        {[7, 30, 90].map((d) => <button key={d} className={days === d ? 'on' : ''} onClick={() => setDays(d)}>{d} days</button>)}
      </div>
      <div className="grid kpis">
        <Kpi label="Answers" value={num(ok)} tip="Successful AI requests. Saved answers shown again are not counted." />
        <Kpi label="Tokens" value={num(tokens)} tip="Input plus output tokens, as reported by each provider." />
        <Kpi label="Paid spend" value={usd(paidCost)} source={estimated > 0 ? <span className="pill warn">{usd(estimated)} estimated</span> : null} tip="From the provider's reported cost or token counts and prices. When a paid call returned no usage data, failed with a server error or timed out (it may still be billed), its estimated maximum cost is counted and marked estimated. Free-tier calls count as $0." />
        <Kpi label="Rate-limit hits" value={num(limited)} tip="Requests refused with HTTP 429. The provider is skipped until its limit resets." />
        <Kpi label="Answers kept for reuse" value={num(data.cacheEntries)} tip="Answers stored for 24 hours. Asking the same thing again within that time shows the stored answer at no cost." />
      </div>
      <div style={{ marginTop: 16 }}>
        <Panel pad={false} title="By provider and model">
          {data.byProvider.length ? <Table rows={data.byProvider.map((p) => ({ ...p, key: `${p.provider}:${p.model}` }))} csvName={`ai-usage-${days}d`} initialSort={{ key: 'ok', dir: 'desc' }} columns={[
            { key: 'provider', label: 'Provider' },
            { key: 'model', label: 'Model', wrap: true, render: (p) => <>{p.model} {p.paid && <span className="pill warn">paid</span>}</> },
            { key: 'ok', label: 'Answers', num: true },
            { key: 'rate_limited', label: 'Rate limited', num: true },
            { key: 'errors', label: 'Errors', num: true },
            { key: 'skipped', label: 'Skipped', num: true, tip: 'Paid model not allowed, no price, or budget reached.' },
            { key: 'tokens', label: 'Tokens', num: true, sortValue: (p) => (p.prompt_tokens || 0) + (p.completion_tokens || 0), render: (p) => num((p.prompt_tokens || 0) + (p.completion_tokens || 0)) },
            { key: 'cost_usd', label: 'Cost', num: true, render: (p) => <>{usd(p.cost_usd)}{p.cost_estimated > 0 && <> <span className="pill warn" title={`${p.cost_estimated} call(s) without real usage data: ${usd(p.estimated_usd)} is an estimate.`}>estimated</span></>}{p.cost_unknown ? ` + ${p.cost_unknown} unpriced` : ''}{p.in_progress ? ` (${p.in_progress} in progress)` : ''}</> },
            { key: 'avg_latency_ms', label: 'Avg time', num: true, render: (p) => (p.avg_latency_ms == null ? '–' : `${(p.avg_latency_ms / 1000).toFixed(1)} s`) },
          ]} /> : <Empty title="No AI requests yet" />}
        </Panel>
      </div>
      <div style={{ marginTop: 16 }}>
        <Panel pad={false} title="Recent errors, rate limits and skipped steps">
          {data.errors.length ? <Table rows={data.errors.map((e, i) => ({ ...e, key: i }))} initialSort={{ key: 'at', dir: 'desc' }} columns={[
            { key: 'at', label: 'When', render: (e) => dateTime(e.at), sortValue: (e) => new Date(e.at).getTime() },
            { key: 'task', label: 'Job' },
            { key: 'provider', label: 'Provider', render: (e) => `${e.provider} · ${e.model}` },
            { key: 'status', label: 'Result', render: (e) => <span className={`pill ${e.status === 'rate_limited' ? 'warn' : e.status === 'skipped' ? 'neutral' : 'bad'}`}>{e.status.replace('_', ' ')}{e.http_status ? ` ${e.http_status}` : ''}</span> },
            { key: 'detail', label: 'Detail', wrap: true, render: (e) => <>{e.detail}{e.cost_estimated && <> <span className="pill warn">estimated cost {usd(e.cost_usd)}</span></>}</> },
          ]} /> : <Empty title="No errors" />}
        </Panel>
      </div>
    </>
  );
}

// Careers: job openings shown on cloudopsdesk.in/careers. Add, edit, hide or delete openings here; the website
// shows the change within about a minute, and "Publish to website" rebuilds the prerendered page.
import { useState } from 'react';
import { useData, useFlash } from '../useData.js';
import { api } from '../lib.js';
import { Empty, ErrorState, Loading, Panel, Refreshing, Table } from '../components/ui.jsx';
import { PublishBar } from './Vouchers.jsx';

const SITE = 'https://cloudopsdesk.in';
const post = (action, body = {}) => api('/api/data/careers', { method: 'POST', body: { action, ...body } });
const BLANK = { title: '', type: 'Full-time', workplace: 'remote', location: 'Remote', city: '', country: 'IN', duration: '', experience: '', salary: '', summary: '', description: '', responsibilities: '', requirements: '', niceToHave: '', benefits: '', posted: '', validThrough: '', sort: 0, active: true, slug: '' };
const FORM_KEYS = Object.keys(BLANK);
// India date (the team works in IST), so a job added after midnight IST is dated today, not yesterday.
const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });

function JobForm({ data, job, onClose, onSaved }) {
  const [v, setV] = useState(() => (job
    ? { ...BLANK, ...Object.fromEntries(Object.entries(job).filter(([k]) => FORM_KEYS.includes(k)).map(([k, x]) => [k, Array.isArray(x) ? x.join('\n') : x ?? ''])) }
    : { ...BLANK, posted: today(), sort: data.jobs.length }));
  const [err, setErr] = useState(null);
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setV({ ...v, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  const save = async (e) => {
    e.preventDefault(); setErr(null); setBusy(true);
    try {
      const r = await post('save_job', { id: job?.id, job: { ...v, sort: Number(v.sort) || 0, slug: v.slug || null, posted: v.posted || null, validThrough: v.validThrough || null } });
      onSaved(`Saved "${v.title}" (${r.slug}).`);
    } catch (x) { setErr(x.message); } finally { setBusy(false); }
  };
  const field = (k, label, props = {}) => <label className="vf">{label}<input className="input" value={v[k]} onChange={set(k)} {...props} /></label>;
  const area = (k, label, rows, max, placeholder) => (
    <label className="vf full">{label}<small className="note"> {String(v[k]).length}/{max}</small>
      <textarea className="input" rows={rows} value={v[k]} onChange={set(k)} maxLength={max} placeholder={placeholder} /></label>
  );
  return (
    <Panel title={job ? `Edit: ${job.title}` : 'New opening'} actions={<button className="btn small" onClick={onClose}>Close</button>}>
      <form className="vform" onSubmit={save}>
        {field('title', 'Job title *', { required: true, maxLength: 120, placeholder: 'e.g. DevOps Engineer' })}
        <label className="vf">Job type *<select className="input" value={v.type} onChange={set('type')}>
          {data.options.types.map((t) => <option key={t}>{t}</option>)}</select></label>
        <label className="vf">Workplace *<select className="input" value={v.workplace} onChange={set('workplace')}>
          {Object.entries(data.options.workplaces).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>
        {field('location', 'Location shown on the website *', { required: true, maxLength: 80, placeholder: 'e.g. Remote (India), Jaipur, Hybrid – Pune' })}
        {field('city', v.workplace === 'remote' ? 'City (optional for remote)' : 'City * (for Google job results)', { maxLength: 80, placeholder: 'e.g. Jaipur' })}
        {field('country', v.workplace === 'remote' ? 'Candidates from (country code)' : 'Country code', { maxLength: 2, pattern: '[A-Za-z]{2}', placeholder: 'IN' })}
        {field('salary', 'Salary / stipend / rate (optional, shown as written)', { maxLength: 80, placeholder: 'e.g. ₹6–9 LPA, ₹15,000/month, ₹800/hour' })}
        {field('experience', 'Experience', { maxLength: 60, placeholder: 'e.g. 0–1 years, 3+ years' })}
        {field('duration', 'Duration / hours', { maxLength: 60, placeholder: 'e.g. 6 months, Permanent, 10–20 hours a week' })}
        {field('posted', 'Posted on', { type: 'date' })}
        {field('validThrough', 'Apply by (optional: hidden from the website after this date)', { type: 'date' })}
        {field('sort', 'Order (lower shows first)', { type: 'number', step: 1 })}
        {area('summary', 'Short description *', 3, 600, 'What the role is about, in 1–3 sentences.')}
        {area('description', 'Full job description (optional; leave a blank line between paragraphs)', 8, 8000, 'About the role, the team, the projects you will work on…')}
        <p className="note vf full" style={{ margin: 0 }}>Lists below: one item per line. Bullets pasted from a document ("-", "•", "1.") are removed automatically. Up to 30 items each.</p>
        {area('responsibilities', 'Responsibilities', 6, 6000, 'Build and maintain CI/CD pipelines\nManage AWS infrastructure with Terraform')}
        {area('requirements', 'Requirements', 6, 6000, 'Linux and Git basics\nGood written English')}
        {area('niceToHave', 'Nice to have (optional)', 4, 6000, 'Kubernetes experience\nAWS certification')}
        {area('benefits', 'What we offer (optional)', 4, 6000, 'Work from home\nMentoring from senior engineers')}
        {field('slug', 'Short ID (optional)', { placeholder: 'auto from title', pattern: '[a-z0-9]+(-[a-z0-9]+)*', maxLength: 80 })}
        <label className="vf check"><input type="checkbox" checked={v.active} onChange={set('active')} /> Open (shown on the website)</label>
        <div className="vf full" style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
          <button className="btn primary" disabled={busy}>{busy ? 'Saving…' : 'Save opening'}</button>
          {err && <span className="note" role="alert" style={{ color: 'var(--bad)' }}>{err}</span>}
        </div>
      </form>
    </Panel>
  );
}

function ApplySettings({ data, reload }) {
  const [email, setEmail] = useState(data.applyEmail);
  const [msg, setMsg] = useFlash(8000);
  const save = async (e) => {
    e.preventDefault();
    try { await post('save_settings', { applyEmail: email }); setMsg('Saved.'); reload(); } catch (x) { setMsg(x.message); }
  };
  return (
    <Panel title="How people apply">
      <p className="note">Each opening on the website has two buttons: <b>Apply on WhatsApp</b> (opens WhatsApp to the number in Voucher catalogue → Website settings, with the job title already in the message) and <b>Email your resume</b> (opens the visitor's email app to the address below, with the job title as the subject). Nothing is collected on the website.</p>
      <form onSubmit={save} style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
        <label className="vf" style={{ minWidth: 280 }}>Application email<input className="input" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></label>
        <button className="btn small primary">Save</button>
        {msg && <span className="note" role="status">{msg}</span>}
      </form>
    </Panel>
  );
}

export default function Careers() {
  const { data, loading, error, refreshError, reload } = useData('/api/data/careers');
  const [editing, setEditing] = useState(null); // null | 'new' | job
  const [msg, setMsg] = useFlash(10000);
  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (loading && !data) return <section className="panel"><Loading rows={4} label="job openings" /></section>;
  const live = new Set(data.live);
  const act = async (fn, done) => { try { await fn(); setMsg(done); reload(); } catch (x) { setMsg(x.message); } };
  const toggle = (j) => act(() => post('save_job', { id: j.id, job: { ...j, active: !j.active } }), j.active ? `"${j.title}" hidden from the website.` : `"${j.title}" is open again.`);
  const remove = (j) => { if (window.confirm(`Delete "${j.title}"? This can't be undone (hide it instead to keep it).`)) act(() => post('delete_job', { id: j.id }), `Deleted "${j.title}".`); };
  return (
    <>
      <Refreshing loading={loading} error={refreshError} onRetry={reload} />
      <PublishBar publish={data.publish} onDone={reload}>
        Changes to openings show on <a href={`${SITE}/careers`} target="_blank" rel="noopener noreferrer">cloudopsdesk.in/careers</a> within about a minute.
        Each opening has its own page (cloudopsdesk.in/careers/…) that Google can list in its job results: new or renamed openings
        get that page, and Google sees the changes, after <b>Publish to website</b> (about 2 minutes). Hide or delete filled roles, then publish.
      </PublishBar>
      {data.usingDefaults && <div className="note warn" style={{ marginBottom: 12 }}>These are the two openings the website showed before. Check they are still real: edit, hide or delete them. Saving any change makes this list yours.</div>}
      {editing
        ? <JobForm data={data} job={editing === 'new' ? null : editing} onClose={() => setEditing(null)} onSaved={(m) => { setEditing(null); setMsg(m); reload(); }} />
        : (
          <Panel title={`Job openings (${data.jobs.length})`} actions={<button className="btn small primary" onClick={() => setEditing('new')}>Add opening</button>}>
            {msg && <p className="note" role="status">{msg}</p>}
            {data.jobs.length === 0
              ? <Empty title="No openings">The careers page says there are no open roles right now and invites people to send their resume.</Empty>
              : (
                <Table rows={data.jobs.map((j) => ({ ...j, key: j.id }))} searchKeys={['title', 'location', 'type']} initialSort={{ key: 'sort', dir: 'asc' }} columns={[
                  { key: 'sort', label: '#', num: true },
                  { key: 'title', label: 'Opening', wrap: true, render: (j) => <div><b>{j.title}</b><div className="note">{j.summary.slice(0, 110)}{j.summary.length > 110 ? '…' : ''}</div></div> },
                  { key: 'type', label: 'Type' },
                  { key: 'location', label: 'Location' },
                  { key: 'posted', label: 'Posted', render: (j) => j.posted || '–' },
                  { key: 'validThrough', label: 'Apply by', render: (j) => j.validThrough || '–' },
                  { key: 'google', label: 'Google jobs', sortValue: (j) => j.googleGaps.length, render: (j) => (j.googleGaps.length
                    ? <span className="pill warn" style={{ whiteSpace: 'normal' }} title="Shown on the website either way; Google indexes the page and lists it in job results only with these filled in">add {j.googleGaps.join(', ')}</span>
                    : <span className="pill good">ready</span>) },
                  { key: 'status', label: 'On website', sortValue: (j) => (live.has(j.slug) ? 1 : 0), render: (j) => (live.has(j.slug)
                    ? <span className="pill good">shown</span>
                    : <span className="pill neutral">{j.active ? 'apply-by date passed' : 'hidden'}</span>) },
                  { key: 'actions', label: '', sortable: false, noCsv: true, render: (j) => (
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn small" onClick={() => setEditing(j)}>Edit</button>
                      <button className="btn small" onClick={() => toggle(j)}>{j.active ? 'Hide' : 'Open'}</button>
                      <button className="btn small" onClick={() => remove(j)}>Delete</button>
                    </div>) },
                ]} />
              )}
          </Panel>
        )}
      <div style={{ marginTop: 16 }}><ApplySettings data={data} reload={reload} /></div>
    </>
  );
}

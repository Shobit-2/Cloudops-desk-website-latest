import { useMemo, useState } from 'react';
import { useData, useFlash } from '../useData.js';
import { api, ago, date, dateTime, hashParams, pct, setHashParams } from '../lib.js';
import { BarList, Empty, ErrorState, Kpi, Loading, Panel, Refreshing, TabList, Table } from '../components/ui.jsx';

const TABS = [{ id: 'enquiries', label: 'Enquiries' }, { id: 'customers', label: 'Customers' }, { id: 'progress', label: 'Certification progress' }];
const STATUS_PILL = { new: 'brand', contacted: 'neutral', follow_up: 'warn', interested: 'good', quote_shared: 'good', negotiation: 'warn', converted: 'good', not_interested: 'neutral', closed: 'neutral' };
const post = (action, body) => api('/api/data/enquiries', { method: 'POST', body: { action, ...body } });
const phoneFmt = (p) => `+${p}`;
// Opens the customer's own WhatsApp chat; the message is only a starting point the team edits before sending.
const waLink = (e) => `https://wa.me/${e.phone}?text=${encodeURIComponent(`Hello ${e.name}, this is CloudOpsDesk about your enquiry ${e.ref}${e.certification ? ` for ${e.certification}${e.exam_code ? ` (${e.exam_code})` : ''}` : ''}.`)}`;

function Detail({ e, data, onSaved, onClose }) {
  const [note, setNote] = useState('');
  const [msg, setMsg] = useFlash();
  const [busy, setBusy] = useState(false);
  const update = async (u) => {
    setBusy(true);
    try { await post('update', { id: e.id, update: u }); setMsg('Saved.'); setNote(''); onSaved(); } catch (x) { setMsg(x.message); } finally { setBusy(false); }
  };
  return (
    <Panel title={`${e.ref} · ${e.name}`} actions={<>{msg && <span className="note" role="status">{msg}</span>}<button className="btn small" onClick={onClose}>Close</button></>}>
      <div className="enq-detail">
        <div>
          <p><b>{phoneFmt(e.phone)}</b> {e.email && <> · <a href={`mailto:${e.email}`}>{e.email}</a></>}</p>
          <p style={{ display: 'flex', gap: 6 }}>
            <a className="btn small primary" href={waLink(e)} target="_blank" rel="noopener noreferrer">Open WhatsApp</a>
            <a className="btn small" href={`tel:+${e.phone}`}>Call</a>
          </p>
          <p className="note">Certification: <b>{e.certification || '–'}</b>{e.exam_code && ` (${e.exam_code})`}{e.voucher_slug && <> · <a href={`https://cloudopsdesk.in/vouchers/${e.voucher_slug}`} target="_blank" rel="noopener noreferrer">voucher page</a></>}</p>
          <p className="note">Service: {e.service ? data.services[e.service] : '–'} · Price shown: {e.shown_price || '–'}</p>
          <p className="note">From {e.source_page || '–'} · {dateTime(e.created_at)} · consent given {dateTime(e.consent_at)}</p>
          {e.message && <p className="note pre">“{e.message}”</p>}
        </div>
        <div className="vform">
          <label className="vf">Status<select className="input" disabled={busy} value={e.status} onChange={(x) => update({ status: x.target.value })}>{Object.entries(data.statuses).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>
          <label className="vf">Assigned to<select className="input" disabled={busy} value={e.assigned_to || ''} onChange={(x) => update({ assigned_to: x.target.value || null })}>
            <option value="">Unassigned</option>{data.team.map((t) => <option key={t}>{t}</option>)}{e.assigned_to && !data.team.includes(e.assigned_to) && <option>{e.assigned_to}</option>}</select>
            {!data.team.length && <small className="note">Add team members in Vouchers → Website settings.</small>}</label>
          <label className="vf">Follow-up date<input className="input" type="date" disabled={busy} value={e.follow_up_on || ''} onChange={(x) => update({ follow_up_on: x.target.value || null })} /></label>
          <label className="vf">Certification progress<select className="input" disabled={busy} value={e.progress || ''} onChange={(x) => update({ progress: x.target.value ? Number(x.target.value) : null })}>
            <option value="">–</option>{data.progress.map((p, i) => <option key={p} value={i + 1}>{i + 1}. {p}</option>)}</select></label>
          <form className="vf full" onSubmit={(x) => { x.preventDefault(); if (note.trim()) update({ note }); }}>
            <textarea className="input" rows={2} placeholder="Internal note (not shown to the customer)" aria-label="Internal note" value={note} onChange={(x) => setNote(x.target.value)} maxLength={4000} />
            <button className="btn small" disabled={busy || !note.trim()} style={{ marginTop: 6, alignSelf: 'flex-start' }}>Add note</button>
          </form>
        </div>
      </div>
      <h3 className="note" style={{ margin: '14px 0 6px' }}><b>History</b></h3>
      <ul className="history">{[...e.history].reverse().map((h, i) => <li key={i}><span className="note">{dateTime(h.at)}</span> {h.kind === 'note' ? <span className="pre">📝 {h.detail}</span> : h.detail}</li>)}</ul>
    </Panel>
  );
}

function List({ data, reload, openId, setOpenId }) {
  const [status, setStatus] = useState(hashParams().get('status') || '');
  const [who, setWho] = useState('');
  const rows = useMemo(() => data.enquiries.filter((e) => (!status || (status === 'due' ? e.follow_up_on && e.follow_up_on <= data.today && !['converted', 'not_interested', 'closed'].includes(e.status) : e.status === status))
    && (!who || (who === '-' ? !e.assigned_to : e.assigned_to === who))), [data, status, who]);
  const open = data.enquiries.find((e) => e.id === openId);
  const setS = (s) => { setStatus(s); setHashParams({ status: s || null }); };
  return (
    <>
      {open && <div style={{ marginBottom: 16 }}><Detail key={open.id} e={open} data={data} onSaved={reload} onClose={() => setOpenId(null)} /></div>}
      <Panel pad={false} title="Enquiries" actions={<>
        <select className="input small" aria-label="Status" value={status} onChange={(e) => setS(e.target.value)}>
          <option value="">All statuses</option><option value="due">Follow-up due</option>{Object.entries(data.statuses).map(([k, l]) => <option key={k} value={k}>{l} ({data.metrics.byStatus[k]})</option>)}</select>
        <select className="input small" aria-label="Assigned" value={who} onChange={(e) => setWho(e.target.value)}><option value="">Everyone</option><option value="-">Unassigned</option>{data.team.map((t) => <option key={t}>{t}</option>)}</select>
      </>}>
        {!data.enquiries.length ? <Empty title="No enquiries yet">Enquiries from the voucher pages appear here.</Empty> : (
          <Table rows={rows} csvName="enquiries" searchKeys={['ref', 'name', 'phone', 'email', 'certification', 'exam_code']} initialSort={{ key: 'created_at', dir: 'desc' }} columns={[
            { key: 'ref', label: 'Ref', render: (e) => <button className="btn small" onClick={() => setOpenId(e.id)}>{e.ref}</button> },
            { key: 'created_at', label: 'Received', sortValue: (e) => new Date(e.created_at).getTime(), render: (e) => <span title={dateTime(e.created_at)}>{ago(e.created_at)}</span> },
            { key: 'name', label: 'Customer', wrap: true, render: (e) => <><b>{e.name}</b><div className="note"><a href={waLink(e)} target="_blank" rel="noopener noreferrer">{phoneFmt(e.phone)}</a></div></>, csv: (e) => e.name },
            { key: 'phone', label: 'Phone', csv: (e) => phoneFmt(e.phone), render: (e) => <a href={`tel:+${e.phone}`}>Call</a> },
            { key: 'email', label: 'Email', csv: (e) => e.email || '', render: (e) => (e.email ? <a href={`mailto:${e.email}`}>{e.email}</a> : '–') },
            { key: 'certification', label: 'Certification', wrap: true, render: (e) => <>{e.certification || '–'}{e.exam_code && <span className="pill neutral" style={{ marginLeft: 4 }}>{e.exam_code}</span>}</> },
            { key: 'service', label: 'Service', csv: (e) => (e.service ? data.services[e.service] : ''), render: (e) => (e.service ? data.services[e.service] : '–') },
            { key: 'shown_price', label: 'Price shown' },
            { key: 'status', label: 'Status', csv: (e) => data.statuses[e.status], render: (e) => <span className={`pill ${STATUS_PILL[e.status]}`}>{data.statuses[e.status]}</span> },
            { key: 'assigned_to', label: 'Assigned' },
            { key: 'follow_up_on', label: 'Follow-up', render: (e) => (e.follow_up_on ? <span className={e.follow_up_on <= data.today && !['converted', 'not_interested', 'closed'].includes(e.status) ? 'pill warn' : ''}>{date(e.follow_up_on)}</span> : '–') },
            { key: 'source_page', label: 'Source page' },
          ]} />)}
      </Panel>
    </>
  );
}

function Customers({ data, reload }) {
  const [open, setOpen] = useState(null);
  const [notes, setNotes] = useState('');
  const [msg, setMsg] = useFlash();
  const c = data.customers.find((x) => x.id === open);
  const save = async () => { try { await post('customer_notes', { id: c.id, notes }); setMsg('Saved.'); reload(); } catch (e) { setMsg(e.message); } };
  return (
    <>
      {c && (
        <Panel title={`${c.name} · +${c.phone}`} actions={<>{msg && <span className="note" role="status">{msg}</span>}<button className="btn small" onClick={() => setOpen(null)}>Close</button></>}>
          <p className="note">{c.email || 'No email'} · first enquiry {date(c.created_at)} · {c.enquiries} enquir{c.enquiries === 1 ? 'y' : 'ies'} · assigned: {c.assigned_to || '–'}</p>
          <ul className="history">{data.enquiries.filter((e) => e.customer_id === c.id).map((e) => <li key={e.id}><b>{e.ref}</b> {date(e.created_at)} · {e.certification || '–'} · <span className={`pill ${STATUS_PILL[e.status]}`}>{data.statuses[e.status]}</span>{e.progress ? ` · ${e.progress}. ${data.progress[e.progress - 1]}` : ''}</li>)}</ul>
          <textarea className="input" style={{ width: '100%', marginTop: 8 }} rows={3} placeholder="Internal notes about this customer" aria-label="Customer notes" value={notes} onChange={(e) => setNotes(e.target.value)} />
          <button className="btn small" onClick={save} style={{ marginTop: 6 }}>Save notes</button>
        </Panel>
      )}
      <Panel pad={false} title="Customers (one per phone number)">
        {!data.customers.length ? <Empty title="No customers yet" /> : (
          <Table rows={data.customers} csvName="customers" searchKeys={['name', 'phone', 'email']} initialSort={{ key: 'last_enquiry', dir: 'desc' }} columns={[
            { key: 'name', label: 'Customer', render: (x) => <button className="btn small" onClick={() => { setOpen(x.id); setNotes(x.notes || ''); }}>{x.name}</button>, csv: (x) => x.name },
            { key: 'phone', label: 'Phone', csv: (x) => `+${x.phone}`, render: (x) => <a href={`https://wa.me/${x.phone}`} target="_blank" rel="noopener noreferrer">+{x.phone}</a> },
            { key: 'email', label: 'Email' },
            { key: 'enquiries', label: 'Enquiries', num: true },
            { key: 'certifications', label: 'Interested in', wrap: true, csv: (x) => x.certifications.join('; '), render: (x) => x.certifications.join(', ') || '–' },
            { key: 'assigned_to', label: 'Sales rep' },
            { key: 'converted', label: 'Converted', render: (x) => (x.converted ? <span className="pill good">yes</span> : '–'), csv: (x) => (x.converted ? 'yes' : 'no') },
            { key: 'last_enquiry', label: 'Last enquiry', sortValue: (x) => (x.last_enquiry ? new Date(x.last_enquiry).getTime() : null), render: (x) => ago(x.last_enquiry) },
            { key: 'notes', label: 'Notes', wrap: true },
          ]} />)}
      </Panel>
    </>
  );
}

function Progress({ data, setOpen }) {
  const list = data.enquiries.filter((e) => e.status === 'converted');
  if (!list.length) return <Panel title="Certification progress"><Empty title="No converted enquiries yet">Mark an enquiry Converted to track its certification journey here.</Empty></Panel>;
  return (
    <Panel title="Certification progress (converted enquiries)">
      <p className="note" style={{ marginBottom: 10 }}>Operational records only; payments are handled outside the website. Change a stage from the enquiry.</p>
      <div className="stages">{data.progress.map((p, i) => {
        const here = list.filter((e) => (e.progress || 1) === i + 1);
        return (
          <div key={p} className="stage"><div className="note"><b>{i + 1}. {p}</b> ({here.length})</div>
            {here.map((e) => <button key={e.id} className="btn small" style={{ display: 'block', margin: '4px 0', textAlign: 'left' }} onClick={() => setOpen(e.id)}>{e.name}<div className="note">{e.certification || '–'}</div></button>)}</div>);
      })}</div>
    </Panel>
  );
}

export default function Enquiries() {
  const { data, loading, error, refreshError, reload } = useData('/api/data/enquiries');
  const [tab, setTabState] = useState(() => (TABS.some((t) => t.id === hashParams().get('tab')) ? hashParams().get('tab') : 'enquiries'));
  const [openId, setOpenId] = useState(null);
  const setTab = (t) => { setTabState(t); setHashParams({ tab: t === 'enquiries' ? null : t }); };
  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (loading && !data) return <section className="panel"><Loading rows={6} label="enquiries" /></section>;
  const m = data.metrics;
  return (
    <>
      <Refreshing loading={loading} error={refreshError} onRetry={reload} />
      <div className="grid kpis">
        <Kpi label="Total enquiries" value={String(m.total)} tip={`${m.last7} in the last 7 days.`} />
        <Kpi label="New (not contacted)" value={String(m.new)} />
        <Kpi label="Follow-ups due" value={String(m.followUpsDue)} tip="Open enquiries whose follow-up date is today or earlier." />
        <Kpi label="Contacted" value={String(m.contacted)} tip="Every enquiry no longer New." />
        <Kpi label="Interested" value={String(m.interested)} tip="Interested, Quote Shared or Negotiation." />
        <Kpi label="Converted" value={`${m.converted} · ${m.conversion == null ? '–' : pct(m.conversion)}`} tip="Set by the team only. Percentage of all enquiries." />
      </div>
      {m.total > 0 && (
        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', marginTop: 16 }}>
          <Panel title="Most requested certifications"><BarList items={m.topCertifications} label={(x) => x.label} value={(x) => x.n} /></Panel>
          <Panel title="Most requested providers">{m.topProviders.length ? <BarList items={m.topProviders} label={(x) => x.label} value={(x) => x.n} /> : <p className="note">Only enquiries for a catalogue voucher have a provider.</p>}</Panel>
          <Panel title="Most requested services">{m.topServices.length ? <BarList items={m.topServices} label={(x) => x.label} value={(x) => x.n} /> : <p className="note">No service chosen yet.</p>}</Panel>
        </div>
      )}
      <TabList label="CRM sections" items={TABS} value={tab} onChange={setTab} style={{ margin: '16px 0' }} />
      {tab === 'enquiries' && <List data={data} reload={reload} openId={openId} setOpenId={setOpenId} />}
      {tab === 'customers' && <Customers data={data} reload={reload} />}
      {tab === 'progress' && <><Progress data={data} setOpen={(id) => { setOpenId(id); setTab('enquiries'); }} /></>}
    </>
  );
}

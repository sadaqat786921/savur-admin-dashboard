import { useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { useStore } from '../store'
import { TL } from '../data/seed'
import { fmtDate, money, toIso } from '../lib'
import { Back, Card, EventTable, KV, Pad, Pill, QuoteCard } from '../components/ui'
import { PartnerViewDialog } from '../components/dialogs'
import { askedFor } from '../components/Subscription'

const CYCLES = ['Monthly', '12-month agreement', 'Annual prepay']
const METHODS = ['Card on file', 'ACH bank transfer', 'Invoice, pay within 30 days']

export default function RequestDetail() {
  const { id } = useParams()
  const nav = useNavigate()
  const { requests, orgs, subs, audit, sendQuote, openModal } = useStore()
  const r = requests.find(x => x.id === id)
  const o = orgs.find(x => x.id === r?.orgId)
  const s = subs.find(x => x.orgId === r?.orgId)
  const q = r?.quote
  const [name, setName] = useState(q?.name ?? (r?.type === 'Custom plan' ? `Custom plan for ${o?.name}` : r?.type ?? ''))
  const [amount, setAmount] = useState(q ? String(q.amount) : '')
  const [cycle, setCycle] = useState(q?.cycle ?? 'Monthly')
  const [loc, setLoc] = useState(String(q?.locations ?? r?.locations ?? 0)); const [usr, setUsr] = useState(String(q?.users ?? r?.users ?? 0))
  const [feat, setFeat] = useState((q?.features ?? []).join('\n')); const [until, setUntil] = useState(toIso(q?.validUntil ?? ''))
  const [note, setNote] = useState(q?.note ?? '')
  const [method, setMethod] = useState(q?.payment.method ?? METHODS[0])
  const [invDate, setInvDate] = useState(toIso(q?.payment.invoiceDate ?? '')); const [dueDate, setDueDate] = useState(toIso(q?.payment.due ?? ''))
  const [err, setErr] = useState('')
  if (!r || !o) return <Navigate to="/plans" replace />

  const editable = r.status === 'Requested' || r.status === 'Quoted'
  const custom = r.type === 'Custom plan'
  const needLoc = custom || r.type === 'Add locations'; const needUsr = custom || r.type === 'Add users'
  const amt = parseFloat(amount)

  const send = () => {
    const l = needLoc ? parseInt(loc) : 0, u = needUsr ? parseInt(usr) : 0
    if (!name.trim()) return setErr('Enter a name for the offer.')
    if (isNaN(amt) || amt < 0) return setErr('Enter an amount of $0 or more.')
    if ((needLoc && !(l > 0)) || (needUsr && !(u > 0))) return setErr('Locations and users must be at least 1.')
    if (!until) return setErr('Choose how long this offer is valid.')
    if (!invDate || !dueDate) return setErr('Set the first invoice date and when payment is due.')
    if (dueDate < invDate) return setErr('Payment can’t be due before the invoice date.')
    setErr('')
    sendQuote(r.id, { name: name.trim(), amount: amt, cycle, locations: l, users: u, features: feat.split('\n').map(x => x.trim()).filter(Boolean), validUntil: fmtDate(until), note: note.trim(), payment: { method, invoiceDate: fmtDate(invDate), due: fmtDate(dueDate) } })
    nav(`/${o.k}/${o.id}?tab=requests`)
  }

  return (
    <>
      <Back to={`/${o.k}/${o.id}?tab=requests`} label={`${o.name} · Requests`} />
      <div className="card"><div className="cb hero">
        <div>
          <h1>{r.type} request</h1><p className="sub">{r.id} · <Link className="link" to={`/${o.k}/${o.id}`}>{o.name}</Link> · {TL[o.k]}</p>
          <div className="pills"><span className="l">Status</span><Pill s={r.status} /></div>
        </div>
        {r.quote && <div className="acts"><button className="btn" onClick={() => openModal(<PartnerViewDialog id={r.id} />)}>Partner view</button></div>}
      </div></div>

      <Card title="What they asked for"><Pad>
        <KV items={[['Requested by', r.by], ['Date', r.at], ['Asked for', askedFor(r)], ['Their note', r.note]]} />
        {s && <div className="curline"><b>Their plan today</b><span>{s.plan} · {money(s.amount)}/month · {s.actLoc} locations ({s.incLoc} included) · {s.actUsers} users ({s.incUsers} included)</span></div>}
      </Pad></Card>

      {editable ? (
        <Card title={r.status === 'Quoted' ? 'Your offer (sent, you can still edit)' : 'Your response'}>
          <Pad>
            <h3 className="sech">{custom ? 'Plan' : 'Add-on'}</h3>
            <div className="form" style={{ maxWidth: 'none' }}>
              <label className="fld">Name<input className="in" value={name} onChange={e => setName(e.target.value)} /></label>
              <label className="fld">Amount (USD)<input className="in" type="number" min="0" step="1" value={amount} onChange={e => setAmount(e.target.value)} placeholder="Per month, or per year if annual prepay" /></label>
              <label className="fld">Billing<select className="sel" style={{ width: '100%' }} value={cycle} onChange={e => setCycle(e.target.value)}>{CYCLES.map(c => <option key={c}>{c}</option>)}</select></label>
              <label className="fld">Offer valid until<input className="in" type="date" value={until} onChange={e => setUntil(e.target.value)} /></label>
              {needLoc && <label className="fld">{custom ? 'Included' : 'Additional'} locations<input className="in" type="number" min="1" value={loc} onChange={e => setLoc(e.target.value)} /></label>}
              {needUsr && <label className="fld">{custom ? 'Included' : 'Additional'} users<input className="in" type="number" min="1" value={usr} onChange={e => setUsr(e.target.value)} /></label>}
            </div>
            <label className="fld" style={{ marginTop: 16 }}>What is included<textarea className="ta" value={feat} onChange={e => setFeat(e.target.value)} placeholder="One item per line" /></label>

            <h3 className="sech">Payment</h3>
            <div className="form" style={{ maxWidth: 'none' }}>
              <label className="fld">How they pay<select className="sel" style={{ width: '100%' }} value={method} onChange={e => setMethod(e.target.value)}>{METHODS.map(m => <option key={m}>{m}</option>)}</select></label>
              <label className="fld">First invoice date<input className="in" type="date" value={invDate} onChange={e => setInvDate(e.target.value)} /></label>
              <label className="fld">Payment due<input className="in" type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} /></label>
            </div>
            <div className="paybox" style={{ marginTop: 14 }}><b>What the partner will see</b>
              <span>{isNaN(amt) ? 'Enter an amount to see the first invoice.' : `First invoice ${money(amt)}${invDate ? ' on ' + fmtDate(invDate) : ''}${dueDate ? `, due ${fmtDate(dueDate)}` : ''}, paid by ${method.toLowerCase()}. It is created when they approve.`}</span></div>

            <label className="fld" style={{ marginTop: 16 }}>Note to {o.name} (optional)<textarea className="ta" style={{ minHeight: 60 }} value={note} onChange={e => setNote(e.target.value)} /></label>
            {err && <div className="err" role="alert" style={{ marginTop: 10 }}>{err}</div>}
            <div className="acts" style={{ marginTop: 18 }}>
              <button className="btn" onClick={() => nav(-1)}>Cancel</button>
              <button className="btn pri" onClick={send}>{r.status === 'Quoted' ? 'Update and resend' : 'Send to partner'}</button>
            </div>
          </Pad>
        </Card>
      ) : q && (
        <Card title="Offer"><Pad><QuoteCard q={q} status={r.status} type={r.type} />
          {r.status === 'Approved' && <p className="mu" style={{ marginTop: 12, fontSize: 13 }}>Approved {r.decidedAt}. The first invoice was created under Subscription &amp; Plan.</p>}
          {r.status === 'Declined' && <p className="mu" style={{ marginTop: 12, fontSize: 13 }}>Declined {r.decidedAt}. No changes were made to their plan.</p>}
        </Pad></Card>
      )}

      <Card title="Activity"><EventTable list={audit.filter(a => a.record === r.id)} /></Card>
    </>
  )
}

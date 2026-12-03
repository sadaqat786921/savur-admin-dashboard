import { useStore } from '../store'
import { money } from '../lib'
import { Card, Empty, KV, Pad, Pill } from './ui'
import { PartnerViewDialog, QuoteDialog } from './dialogs'
import type { PlanRequest } from '../types'

export function RequestActions({ r }: { r: PlanRequest }) {
  const { openModal } = useStore()
  if (r.status === 'Requested') return <button className="btn pri" onClick={() => openModal(<QuoteDialog id={r.id} />)}>Create plan</button>
  if (r.status === 'Quoted') return (<div className="acts" style={{ justifyContent: 'flex-end' }}>
    <button className="btn" onClick={() => openModal(<QuoteDialog id={r.id} />)}>Edit plan</button>
    <button className="btn" onClick={() => openModal(<PartnerViewDialog id={r.id} />)}>Partner view</button></div>)
  return <button className="btn" onClick={() => openModal(<PartnerViewDialog id={r.id} />)}>View plan</button>
}

export default function SubscriptionTab({ orgId }: { orgId: string }) {
  const { subs, invoices, requests } = useStore()
  const s = subs.find(x => x.orgId === orgId)
  const inv = invoices.filter(i => i.orgId === orgId)
  const reqs = requests.filter(r => r.orgId === orgId)
  const paid = inv.filter(i => i.status === 'Paid').reduce((t, i) => t + i.amount, 0)
  const due = inv.filter(i => i.status !== 'Paid').reduce((t, i) => t + i.amount, 0)
  return (
    <>
      <Card title="Current plan">
        {s ? <Pad>
          <div className="planhead">
            <div><h2 className="pname">{s.plan}</h2><span className="mu">{s.custom ? 'Custom plan managed by Savur' : 'Standard plan'} · {s.cycle}</span></div>
            <div className="pills"><Pill s={s.status} />{s.custom && <span className="pill p-n">Custom</span>}</div>
          </div>
          <div className="price" style={{ margin: '10px 0 16px' }}>{s.amount ? money(s.amount) : '$0'} <small>/ month</small></div>
          <div className="stat">
            <div><b>{s.actLoc} <small>of {s.incLoc}</small></b><span>Locations used{s.actLoc > s.incLoc ? ` (${s.actLoc - s.incLoc} additional paid)` : ''}</span></div>
            <div><b>{s.actUsers} <small>of {s.incUsers}</small></b><span>Users used{s.actUsers > s.incUsers ? ` (${s.actUsers - s.incUsers} additional paid)` : ''}</span></div>
            <div><b style={{ fontSize: 16, lineHeight: '30px' }}>{s.renewal}</b><span>Next renewal · auto-renew {s.autoRenew ? 'on' : 'off'}</span></div>
          </div>
        </Pad> : <Empty title="No subscription on record" text="This organization has no plan or invoices yet." />}
      </Card>
      {s && <Card title="Payment"><Pad><KV items={[['Payment method', s.card], ['Billing contact', s.contact], ['Billing email', s.contactEmail]]} /></Pad></Card>}
      <Card title="Invoices" action={inv.length > 0 && <span className="mu" style={{ fontSize: 13 }}>Paid to date {money(paid)}{due > 0 && ` · Outstanding ${money(due)}`}</span>}>
        {inv.length ? <div className="tw"><table>
          <thead><tr><th>Invoice</th><th>Date</th><th className="r">Amount</th><th>Status</th></tr></thead>
          <tbody>{inv.map(i => <tr key={i.id}><td><strong>{i.id}</strong></td><td>{i.date}</td><td className="r">{money(i.amount)}</td><td><Pill s={i.status} /></td></tr>)}</tbody>
        </table></div> : <Empty title="No invoices yet" text="Invoices appear here once billing starts." />}
      </Card>
      <Card title="Custom plan requests">
        {reqs.length ? <div className="tw"><table>
          <thead><tr><th>Request</th><th className="hide-sm">Asked for</th><th>Status</th><th className="hide-sm">Offer</th><th /></tr></thead>
          <tbody>{reqs.map(r => <tr key={r.id}>
            <td><strong>{r.id}</strong><small>{r.by} · {r.at}</small></td>
            <td className="hide-sm">{r.locations} locations · {r.users} users</td>
            <td><Pill s={r.status} /></td>
            <td className="hide-sm">{r.quote ? `${money(r.quote.amount)} · ${r.quote.cycle}` : '—'}</td>
            <td className="r"><RequestActions r={r} /></td></tr>)}</tbody>
        </table></div> : <Empty title="No custom plan requests" text="When this organization asks for a custom plan, it appears here for you to price and send back." />}
      </Card>
    </>
  )
}

import { useNavigate } from 'react-router-dom'
import { useStore } from '../store'
import { money } from '../lib'
import { Card, Empty, KV, Name, Pad, Pill } from './ui'
import { PartnerViewDialog } from './dialogs'
import type { PlanRequest } from '../types'

export const askedFor = (r: PlanRequest) =>
  r.type === 'Add locations' ? `+${r.locations} locations` : r.type === 'Add users' ? `+${r.users} users` : `${r.locations} locations · ${r.users} users`

export function RequestActions({ r }: { r: PlanRequest }) {
  const { openModal } = useStore(); const nav = useNavigate()
  const go = () => nav(`/requests/${r.id}`)
  if (r.status === 'Requested') return <button className="btn pri" onClick={go}>Respond</button>
  if (r.status === 'Quoted') return (<div className="acts" style={{ justifyContent: 'flex-end' }}>
    <button className="btn" onClick={go}>Edit offer</button>
    <button className="btn" onClick={() => openModal(<PartnerViewDialog id={r.id} />)}>Partner view</button></div>)
  return <button className="btn" onClick={go}>View</button>
}

export function RequestTable({ list, showOrg }: { list: PlanRequest[]; showOrg?: boolean }) {
  const { orgs } = useStore(); const nav = useNavigate()
  return (
    <div className="tw"><table>
      <thead><tr><th>{showOrg ? 'Organization' : 'Request'}</th><th className="hide-sm">Type</th><th className="hide-md">Asked for</th><th>Status</th><th className="hide-sm">Offer</th><th /></tr></thead>
      <tbody>{list.map(r => {
        const o = orgs.find(x => x.id === r.orgId)!
        return (
          <tr key={r.id} className="go" tabIndex={0} onClick={() => nav(`/requests/${r.id}`)} onKeyDown={e => e.key === 'Enter' && nav(`/requests/${r.id}`)}>
            <td>{showOrg ? <Name name={o.name} id={`${r.id} · ${r.at}`} /> : <Name name={r.id} id={`${r.by} · ${r.at}`} />}</td>
            <td className="hide-sm">{r.type}</td><td className="hide-md">{askedFor(r)}</td>
            <td><Pill s={r.status} /></td>
            <td className="hide-sm">{r.quote ? `${money(r.quote.amount)} · ${r.quote.cycle}` : '—'}</td>
            <td className="r" onClick={e => e.stopPropagation()}><RequestActions r={r} /></td>
          </tr>)
      })}</tbody>
    </table></div>
  )
}

export function RequestsTab({ orgId }: { orgId: string }) {
  const { requests } = useStore()
  const list = requests.filter(r => r.orgId === orgId)
  const n = (s: string) => list.filter(r => r.status === s).length
  return (
    <>
      <div className="stat" style={{ marginBottom: 16 }}>
        <div><b>{n('Requested')}</b><span>Waiting for you</span></div>
        <div><b>{n('Quoted')}</b><span>Waiting on the partner</span></div>
        <div><b>{n('Approved')}</b><span>Approved</span></div>
        <div><b>{n('Declined')}</b><span>Declined</span></div>
      </div>
      <Card title="Requests">
        {list.length ? <RequestTable list={list} /> : <Empty title="No requests" text="When this organization asks for a custom plan or more locations or users, it appears here for you to price and send back." />}
      </Card>
    </>
  )
}

export default function SubscriptionTab({ orgId, onOpenRequests }: { orgId: string; onOpenRequests: () => void }) {
  const { subs, invoices, requests } = useStore()
  const s = subs.find(x => x.orgId === orgId)
  const inv = invoices.filter(i => i.orgId === orgId)
  const waiting = requests.filter(r => r.orgId === orgId && r.status === 'Requested').length
  const paid = inv.filter(i => i.status === 'Paid').reduce((t, i) => t + i.amount, 0)
  const due = inv.filter(i => i.status !== 'Paid').reduce((t, i) => t + i.amount, 0)
  return (
    <>
      {waiting > 0 && (
        <div className="banner"><span><b>{waiting} request{waiting === 1 ? ' is' : 's are'} waiting for your response.</b> Price it and send it back to the partner.</span>
          <button className="btn pri" onClick={onOpenRequests}>Open requests</button></div>
      )}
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
          <thead><tr><th>Invoice</th><th>Date</th><th className="hide-sm">Due</th><th className="r">Amount</th><th>Status</th></tr></thead>
          <tbody>{inv.map(i => <tr key={i.id}><td><strong>{i.id}</strong></td><td>{i.date}</td><td className="hide-sm">{i.due ?? '—'}</td><td className="r">{money(i.amount)}</td><td><Pill s={i.status} /></td></tr>)}</tbody>
        </table></div> : <Empty title="No invoices yet" text="Invoices appear here once billing starts." />}
      </Card>
    </>
  )
}

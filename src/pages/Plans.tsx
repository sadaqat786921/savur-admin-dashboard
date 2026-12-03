import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../store'
import { TL } from '../data/seed'
import { money } from '../lib'
import { Card, Empty, Head, Name, Pill, Tabs } from '../components/ui'
import { RequestActions } from '../components/Subscription'
import { PlanDialog } from '../components/dialogs'
import type { Kind } from '../types'

const KINDS: Kind[] = ['bd', 'np', 'up']

export default function Plans() {
  const { plans, openModal, togglePlan, requests, orgs } = useStore()
  const nav = useNavigate()
  const [k, setK] = useState<Kind | 'req'>('req')
  const [f, setF] = useState('')
  const open = requests.filter(r => r.status === 'Requested').length
  const rows = requests.filter(r => !f || r.status === f)
  return (
    <>
      <Head title="Plan Management" sub="Pricing plans and custom plan requests">
        {k !== 'req' && <button className="btn grn" onClick={() => openModal(<PlanDialog kind={k} index={-1} />)}>+ Add plan</button>}
      </Head>
      <Tabs tabs={[{ id: 'req', label: 'Custom plan requests', count: open }, ...KINDS.map(x => ({ id: x, label: TL[x] }))]} value={k} onChange={t => setK(t as Kind | 'req')} />
      {k === 'req' && (
        <Card>
          <div className="tools">
            <label><span className="sr">Status</span>
              <select className="sel" aria-label="Status" value={f} onChange={e => setF(e.target.value)}>
                <option value="">Status: All</option>{['Requested', 'Quoted', 'Approved', 'Declined'].map(x => <option key={x}>{x}</option>)}
              </select></label>
            <span className="cnt">{rows.length} request{rows.length === 1 ? '' : 's'}</span>
          </div>
          {rows.length ? <div className="tw"><table>
            <thead><tr><th>Organization</th><th className="hide-sm">Type</th><th className="hide-md">Asked for</th><th>Status</th><th className="hide-sm">Offer</th><th /></tr></thead>
            <tbody>{rows.map(r => { const o = orgs.find(x => x.id === r.orgId)!; return (
              <tr key={r.id}>
                <td className="go" onClick={() => nav(`/${o.k}/${o.id}?tab=subscription`)}><Name name={o.name} id={`${r.id} · ${r.at}`} /></td>
                <td className="hide-sm">{TL[o.k]}</td><td className="hide-md">{r.locations} locations · {r.users} users</td>
                <td><Pill s={r.status} /></td><td className="hide-sm">{r.quote ? `${money(r.quote.amount)} · ${r.quote.cycle}` : '—'}</td>
                <td className="r"><RequestActions r={r} /></td></tr>) })}</tbody>
          </table></div> : <Empty title="No requests" text="No custom plan requests match this filter." />}
        </Card>
      )}
      {k !== 'req' && <div className="plans">
        {plans[k].map((p, i) => {
          const off = p.st === 'Paused'
          return (
            <div className={`plan${off ? ' off' : ''}`} key={p.n + i}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}><h3>{p.n}</h3><Pill s={p.st} /></div>
              <div className="price">{money(p.p)} <small>/ month</small></div>
              <div className="mu" style={{ fontSize: 12 }}>{p.ag != null ? `12-month agreement ${money(p.ag)}/mo · Annual prepay ${money(p.pre ?? 0)}` : p.note ?? ''}</div>
              <ul>{p.l.map(x => <li key={x}>{x}</li>)}</ul>
              <div className="a">
                <button className="btn" onClick={() => openModal(<PlanDialog kind={k} index={i} />)}>Edit</button>
                <button className="btn" onClick={() => togglePlan(k, i)}>{off ? 'Activate' : 'Pause'}</button>
              </div>
            </div>
          )
        })}
      </div>}
    </>
  )
}

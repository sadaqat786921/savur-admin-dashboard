import { useState } from 'react'
import { Dialog, QuoteCard } from './ui'
import { useStore, PLAN_KIND_LABEL } from '../store'
import { ACCESS_AREAS, ACCESS_KEYS, permsFor } from '../data/seed'
import type { Access, AdminPerms, Kind } from '../types'

function useDialog() {
  const { closeModal } = useStore()
  const [err, setErr] = useState('')
  return { closeModal, err, setErr }
}
const Foot = ({ onClose, ok, cls, onOk }: { onClose: () => void; ok: string; cls: string; onOk: () => void }) => (
  <>
    <button type="button" className="btn" onClick={onClose}>Cancel</button>
    <button type="button" className={`btn ${cls}`} onClick={onOk}>{ok}</button>
  </>
)
const Err = ({ m }: { m: string }) => <div className="err" role="alert">{m}</div>

export function ReasonDialog({ kind, id, to }: { kind: 'org' | 'user'; id: string; to: 'Active' | 'Paused' | 'Suspended' }) {
  const s = useStore(); const { closeModal, err, setErr } = useDialog()
  const [reason, setReason] = useState('')
  const isU = kind === 'user'
  const x = isU ? s.users.find(u => u.id === id)! : s.orgs.find(o => o.id === id)!
  const verb = to === 'Active' ? 'Reactivate' : to === 'Paused' ? 'Pause' : 'Suspend'
  const need = to !== 'Active'
  const ok = () => {
    const r = reason.trim()
    if (need && !r) return setErr('Add a reason so the audit log is complete.')
    if (isU) s.setUserStatus(id, to, r); else s.setOrgAcct(id, to, r)
    closeModal()
  }
  return (
    <Dialog title={`${verb} ${isU ? 'user' : 'account'}?`} sub={`${x.name} · ${id}`} onClose={closeModal}
      footer={<Foot onClose={closeModal} ok={verb} cls={to === 'Active' ? 'grn' : 'dng'} onOk={ok} />}>
      <p>{to === 'Active'
        ? (isU ? 'This user will be able to sign in again.' : 'Users from this organization will be able to sign in again.')
        : (isU ? 'This user will not be able to sign in.' : 'Users from this organization will not be able to sign in.')}</p>
      <label className="fld">Reason {need ? '(required)' : '(optional)'}
        <textarea className="ta" value={reason} onChange={e => setReason(e.target.value)} placeholder="Visible in the audit log" />
      </label>
      <Err m={err} />
    </Dialog>
  )
}

export function NoteDialog({ kind, id }: { kind: 'org' | 'user'; id: string }) {
  const s = useStore(); const { closeModal, err, setErr } = useDialog()
  const [t, setT] = useState('')
  const x = kind === 'user' ? s.users.find(u => u.id === id)! : s.orgs.find(o => o.id === id)!
  const ok = () => { if (!t.trim()) return setErr('Write a note first.'); s.addNote(kind, id, t.trim()); closeModal() }
  return (
    <Dialog title="Add internal note" sub={`${x.name} · visible to Savur administrators only`} onClose={closeModal}
      footer={<Foot onClose={closeModal} ok="Save note" cls="pri" onOk={ok} />}>
      <label className="fld">Note<textarea className="ta" value={t} onChange={e => setT(e.target.value)} /></label>
      <Err m={err} />
    </Dialog>
  )
}

export function VerifyDialog({ id, to }: { id: string; to: 'Approved' | 'Declined' | 'Info' }) {
  const s = useStore(); const { closeModal, err, setErr } = useDialog()
  const [m, setM] = useState('')
  const o = s.orgs.find(x => x.id === id)!
  const lbl = { Approved: 'Approve', Declined: 'Decline', Info: 'Request more information' }[to]
  const ok = () => { if (to !== 'Approved' && !m.trim()) return setErr('A message is required.'); s.verifyOrg(id, to, m.trim()); closeModal() }
  return (
    <Dialog title={`${lbl} verification?`} sub={`${o.name} · ${id}`} onClose={closeModal}
      footer={<Foot onClose={closeModal} ok={lbl} cls={to === 'Approved' ? 'grn' : to === 'Declined' ? 'dng' : 'pri'} onOk={ok} />}>
      {to === 'Approved' && <p>The organization will be marked Approved{o.acct === 'Pending activation' ? ' and its account activated' : ''}.</p>}
      <label className="fld">{to === 'Approved' ? 'Note (optional)' : 'Message to the organization (required)'}
        <textarea className="ta" value={m} onChange={e => setM(e.target.value)} />
      </label>
      <Err m={err} />
    </Dialog>
  )
}

export function PlanDialog({ kind, index }: { kind: Kind; index: number }) {
  const s = useStore(); const { closeModal, err, setErr } = useDialog()
  const add = index < 0
  const cur = add ? { n: '', p: 0, l: [] as string[] } : s.plans[kind][index]
  const [n, setN] = useState(cur.n); const [p, setP] = useState(String(cur.p)); const [l, setL] = useState(cur.l.join('\n'))
  const ok = () => {
    const price = parseFloat(p)
    if (!n.trim()) return setErr('Enter a plan name.')
    if (isNaN(price) || price < 0) return setErr('Enter a price of $0 or more.')
    s.savePlan(kind, index, { n: n.trim(), p: price, l: l.split('\n').map(x => x.trim()).filter(Boolean) }); closeModal()
  }
  return (
    <Dialog title={add ? 'Add plan' : `Edit ${cur.n}`} sub={`${PLAN_KIND_LABEL[kind]} plan`} onClose={closeModal}
      footer={<Foot onClose={closeModal} ok="Save plan" cls="pri" onOk={ok} />}>
      <label className="fld">Plan name<input className="in" value={n} onChange={e => setN(e.target.value)} /></label>
      <label className="fld">Monthly price (USD)<input className="in" type="number" min="0" step="1" value={p} onChange={e => setP(e.target.value)} /></label>
      <label className="fld">What is included<textarea className="ta" value={l} onChange={e => setL(e.target.value)} placeholder="One item per line" /></label>
      <Err m={err} />
    </Dialog>
  )
}

const LEVELS: { v: Access; l: string }[] = [{ v: 'none', l: 'No access' }, { v: 'view', l: 'View only' }, { v: 'manage', l: 'Can manage' }]

function AccessPicker({ perms, onChange, locked }: { perms: AdminPerms; onChange: (p: AdminPerms) => void; locked?: boolean }) {
  const setAll = (v: Access) => onChange(Object.fromEntries(ACCESS_KEYS.map(k => [k, v])) as AdminPerms)
  return (
    <div className="access">
      {!locked && <div className="acts" style={{ justifyContent: 'flex-end' }}>
        <button type="button" className="btn" onClick={() => setAll('manage')}>All: can manage</button>
        <button type="button" className="btn" onClick={() => setAll('view')}>All: view only</button>
        <button type="button" className="btn" onClick={() => setAll('none')}>Clear</button>
      </div>}
      {ACCESS_AREAS.map(g => (
        <div key={g.group}>
          <div className="grp2">{g.group}</div>
          {g.items.map(it => (
            <div className="arow" key={it.key}>
              <span>{it.name}</span>
              <div className="seg" role="group" aria-label={`${it.name} access`}>
                {LEVELS.map(l => (
                  <button key={l.v} type="button" disabled={locked} aria-pressed={perms[it.key] === l.v} onClick={() => onChange({ ...perms, [it.key]: l.v })}>{l.l}</button>
                ))}
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  )
}

export function InviteDialog() {
  const s = useStore(); const { closeModal, err, setErr } = useDialog()
  const [step, setStep] = useState(1)
  const [e, setE] = useState(''); const [role, setRole] = useState('Savur Admin')
  const [perms, setPerms] = useState<AdminPerms>(permsFor('Savur Admin'))
  const full = role === 'Super Admin'
  const shown = full ? permsFor('Super Admin') : perms
  const next = () => {
    const v = e.trim()
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) return setErr('Enter a valid email address.')
    if (s.admins.some(a => a.email === v)) return setErr('That person is already on the team.')
    setErr(''); setStep(2)
  }
  const send = () => {
    if (!Object.values(shown).some(v => v !== 'none')) return setErr('Give access to at least one area.')
    s.inviteAdmin(e.trim(), role, shown); closeModal()
  }
  return (
    <Dialog wide={step === 2} title="Invite administrator" sub={step === 1 ? 'Step 1 of 2 · Who are you inviting?' : `Step 2 of 2 · What can ${e.trim()} access?`} onClose={closeModal}
      footer={step === 1
        ? <Foot onClose={closeModal} ok="Continue" cls="pri" onOk={next} />
        : <><button type="button" className="btn" onClick={() => { setErr(''); setStep(1) }}>Back</button><button type="button" className="btn pri" onClick={send}>Send invitation</button></>}>
      {step === 1 ? (<>
        <label className="fld">Email<input className="in" type="email" value={e} onChange={ev => setE(ev.target.value)} placeholder="name@savur.com" /></label>
        <label className="fld">Role
          <select className="sel" style={{ width: '100%' }} value={role} onChange={ev => setRole(ev.target.value)}><option>Savur Admin</option><option>Super Admin</option></select>
          <small>{full ? 'Super Admins can manage every area.' : 'Savur Admins only see the areas you choose next.'}</small>
        </label>
      </>) : (<>
        {full && <p className="mu" style={{ fontSize: 13 }}>Super Admins always have full access, so these can't be changed.</p>}
        <AccessPicker perms={shown} onChange={setPerms} locked={full} />
      </>)}
      <Err m={err} />
    </Dialog>
  )
}

export function EditAccessDialog({ index }: { index: number }) {
  const s = useStore(); const { closeModal, err, setErr } = useDialog()
  const a = s.admins[index]
  const [perms, setPerms] = useState<AdminPerms>(a.perms)
  const full = a.role === 'Super Admin'
  const save = () => {
    if (!Object.values(perms).some(v => v !== 'none')) return setErr('Give access to at least one area.')
    s.setAdminPerms(index, perms); closeModal()
  }
  return (
    <Dialog wide title="Edit access" sub={`${a.name} · ${a.role}`} onClose={closeModal}
      footer={<Foot onClose={closeModal} ok="Save access" cls="pri" onOk={save} />}>
      {full && <p className="mu" style={{ fontSize: 13 }}>Super Admins always have full access.</p>}
      <AccessPicker perms={full ? permsFor('Super Admin') : perms} onChange={setPerms} locked={full} />
      <Err m={err} />
    </Dialog>
  )
}

const CYCLES = ['Monthly', '12-month agreement', 'Annual prepay']

export function QuoteDialog({ id }: { id: string }) {
  const s = useStore(); const { closeModal, err, setErr } = useDialog()
  const r = s.requests.find(x => x.id === id)!; const o = s.orgs.find(x => x.id === r.orgId)!
  const q = r.quote
  const [name, setName] = useState(q?.name ?? `Custom plan for ${o.name}`)
  const [amount, setAmount] = useState(q ? String(q.amount) : '')
  const [cycle, setCycle] = useState(q?.cycle ?? 'Monthly')
  const [loc, setLoc] = useState(String(q?.locations ?? r.locations)); const [usr, setUsr] = useState(String(q?.users ?? r.users))
  const [feat, setFeat] = useState((q?.features ?? []).join('\n')); const [until, setUntil] = useState(q?.validUntil ?? '')
  const [note, setNote] = useState(q?.note ?? '')
  const send = () => {
    const a = parseFloat(amount), l = parseInt(loc), u = parseInt(usr)
    if (!name.trim()) return setErr('Enter a plan name.')
    if (isNaN(a) || a < 0) return setErr('Enter an amount of $0 or more.')
    if (!(l > 0) || !(u > 0)) return setErr('Locations and users must be at least 1.')
    if (!until.trim()) return setErr('Choose how long this offer is valid.')
    s.sendQuote(id, { name: name.trim(), amount: a, cycle, locations: l, users: u, features: feat.split('\n').map(x => x.trim()).filter(Boolean), validUntil: until.trim(), note: note.trim() }); closeModal()
  }
  return (
    <Dialog wide title={q ? 'Edit custom plan' : 'Create custom plan'} sub={`${o.name} · request ${r.id}`} onClose={closeModal}
      footer={<Foot onClose={closeModal} ok={q ? 'Update and resend' : 'Create plan and send'} cls="pri" onOk={send} />}>
      <div className="reqbox"><b>What {o.name} asked for</b>
        <span>{r.locations} locations · {r.users} users · requested by {r.by} on {r.at}</span>
        <p>{r.note}</p></div>
      <div className="form" style={{ maxWidth: 'none' }}>
        <label className="fld">Plan name<input className="in" value={name} onChange={e => setName(e.target.value)} /></label>
        <label className="fld">Amount (USD)<small>Per month, or per year for annual prepay</small><input className="in" type="number" min="0" step="1" value={amount} onChange={e => setAmount(e.target.value)} placeholder="e.g. 2500" /></label>
        <label className="fld">Billing<select className="sel" style={{ width: '100%' }} value={cycle} onChange={e => setCycle(e.target.value)}>{CYCLES.map(c => <option key={c}>{c}</option>)}</select></label>
        <label className="fld">Offer valid until<input className="in" type="date" value={until} onChange={e => setUntil(e.target.value)} /></label>
        <label className="fld">Included locations<input className="in" type="number" min="1" value={loc} onChange={e => setLoc(e.target.value)} /></label>
        <label className="fld">Included users<input className="in" type="number" min="1" value={usr} onChange={e => setUsr(e.target.value)} /></label>
      </div>
      <label className="fld">What is included<textarea className="ta" value={feat} onChange={e => setFeat(e.target.value)} placeholder="One item per line" /></label>
      <label className="fld">Note to {o.name} (optional)<textarea className="ta" style={{ minHeight: 60 }} value={note} onChange={e => setNote(e.target.value)} /></label>
      <Err m={err} />
    </Dialog>
  )
}

export function PartnerViewDialog({ id }: { id: string }) {
  const s = useStore(); const { closeModal } = useDialog()
  const r = s.requests.find(x => x.id === id)!; const o = s.orgs.find(x => x.id === r.orgId)!; const q = r.quote!
  const open = r.status === 'Quoted'
  return (
    <Dialog wide title="Partner view" sub={`What ${o.name} sees in Billing & Plan`} onClose={closeModal}
      footer={open
        ? <><button type="button" className="btn dng" onClick={() => { s.decideRequest(id, 'Declined'); closeModal() }}>Decline</button>
          <button type="button" className="btn grn" onClick={() => { s.decideRequest(id, 'Approved'); closeModal() }}>Approve plan</button></>
        : <button type="button" className="btn pri" onClick={closeModal}>Close</button>}>
      <div className="reqbox"><span>Preview only. In the live product this appears in the partner's own Billing &amp; Plan screen, and their approval is final.</span></div>
      <QuoteCard q={q} status={r.status} />
    </Dialog>
  )
}

export function SignOutDialog() {
  const { closeModal, toast } = useStore()
  return (
    <Dialog title="Sign out?" sub="You will be returned to the sign-in screen." onClose={closeModal}
      footer={<Foot onClose={closeModal} ok="Sign out" cls="pri" onOk={() => { closeModal(); toast('Signed out (prototype)') }} />}>
      <></>
    </Dialog>
  )
}

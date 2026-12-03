import raw from './savur.json'
import type { Org, User, SavviMember, Credit, Facility, Onboarding, AuditEvent, Invitation, Plan, Kind, Subscription, Invoice, PlanRequest, AdminPerms } from '../types'

export const TL: Record<Kind, string> = { bd: 'Business Donor', np: 'Nonprofit', up: 'Upcycle Partner' }
export const TP: Record<Kind, string> = { bd: 'Business Donors', np: 'Nonprofit Organizations', up: 'Upcycle Partners' }

export const seedOrgs = (raw.orgs as unknown as Omit<Org, 'notes'>[]).map(o => ({ ...o, notes: [] })) as Org[]
export const seedUsers = (raw.users as unknown as Omit<User, 'notes'>[]).map(u => ({ ...u, notes: [] })) as User[]
export const savviMembers = raw.savviMembers as unknown as SavviMember[]
export const credits = raw.credits as unknown as Credit[]
export const facilities = raw.facilities as unknown as Facility[]
export const onboarding = raw.onboarding as unknown as Onboarding[]
export const seedAudit = raw.audit as unknown as AuditEvent[]
export const seedInvites = raw.invitations as unknown as Invitation[]
export const savviAccountCount: number = raw.savviAccounts

export const seedPlans: Record<Kind, Plan[]> = {
  bd: [
    { n: 'Savur Network', p: 0, note: 'Free network plan', l: ['1 location · 2 users', 'Ad-hoc food donation and inedible diversion', 'Approved partner connections and basic matching'], st: 'Active' },
    { n: 'Essential', p: 795, ag: 715.5, pre: 8109, l: ['1 location · 3 users', 'Edible and inedible recovery workflows', 'Chain of custody and verified weights'], st: 'Active' },
    { n: 'Growth', p: 1495, ag: 1345.5, pre: 15249, l: ['2 locations (max 6) · 5 users', 'Everything in Essential', 'Recurring templates and advanced reports'], st: 'Active' },
    { n: 'Professional', p: 2995, ag: 2695.5, pre: 30549, l: ['5 locations (max 25) · 10 users', 'Everything in Growth', 'Role-based access and audit exports'], st: 'Active' },
  ],
  np: [
    { n: 'Savur Network', p: 0, note: 'Free network plan', l: ['1 location · 2 users', 'Review, accept or decline eligible recovery', 'Record receipts and received weight'], st: 'Active' },
    { n: 'Basic', p: 350, ag: 330, pre: 3840, l: ['1 location · 2 users · $150 Delivery Funding', 'Savvi household request fulfillment', 'Food Access Alerts'], st: 'Active' },
    { n: 'Plus', p: 650, ag: 610, pre: 7080, l: ['1 location · 4 users · $250 Delivery Funding', 'Everything in Basic', 'Exports and full Grant Support Report'], st: 'Active' },
    { n: 'Enterprise', p: 1100, ag: 1030, pre: 11940, l: ['Up to 4 locations · 10 users · $400 Delivery Funding', 'Organization and location dashboards', 'Custom reporting by agreement'], st: 'Active' },
  ],
  up: [
    { n: 'Savur Network', p: 0, note: 'Free network plan', l: ['Network participation', 'Approved partner connections'], st: 'Active' },
    { n: 'Verified', p: 350, ag: 315, pre: 3570, l: ['Verified Upcycle Partner listing', 'Capability and facility management', 'Intake and diversion records'], st: 'Active' },
  ],
}

// ---- Admin access areas (one per sidebar item) ----
export const ACCESS_AREAS: { group: string; items: { key: string; name: string }[] }[] = [
  { group: 'Overview', items: [{ key: 'dashboard', name: 'Dashboard' }] },
  { group: 'Directory', items: [{ key: 'users', name: 'Users' }, { key: 'bd', name: 'Business Donors' }, { key: 'np', name: 'Nonprofit Organizations' }, { key: 'up', name: 'Upcycle Partners' }] },
  { group: 'Administration', items: [{ key: 'plans', name: 'Plan Management' }, { key: 'audit', name: 'Audit & Activity' }, { key: 'settings', name: 'Settings' }] },
]
export const ACCESS_KEYS = ACCESS_AREAS.flatMap(g => g.items.map(i => i.key))
export const permsFor = (role: string): AdminPerms =>
  Object.fromEntries(ACCESS_KEYS.map(k => [k, role === 'Super Admin' ? 'manage' : k === 'audit' ? 'view' : k === 'settings' ? 'none' : 'manage'])) as AdminPerms

// ---- Subscriptions, invoices and custom plan requests (demo data) ----
const sub = (orgId: string, p: Partial<Subscription> & Pick<Subscription, 'plan' | 'amount'>): Subscription => ({
  orgId, custom: false, cycle: 'Monthly', renewal: 'Aug 5, 2026', autoRenew: true, status: 'Active', card: 'Visa ending in 4242',
  contact: '', contactEmail: '', incLoc: 1, actLoc: 1, incUsers: 2, actUsers: 2, ...p,
})
export const seedSubs: Subscription[] = [
  sub('SAV-BD-1042', { plan: 'Summit Standard', custom: true, amount: 5000, cycle: 'Custom monthly contract', contact: 'Rachel Johnson', contactEmail: 'rachel.johnson@syscohouston.com', incLoc: 1, actLoc: 4, incUsers: 6, actUsers: 12 }),
  sub('SAV-NP-0891', { plan: 'Plus', amount: 650, cycle: '12-month agreement', contact: 'Houston Food Recovery', contactEmail: 'billing@houstonfoodrecovery.org', incLoc: 1, actLoc: 3, incUsers: 4, actUsers: 5 }),
  sub('SAV-UP-0426', { plan: 'Verified Plus', custom: true, amount: 520, contact: 'Bayou Compost Partners', contactEmail: 'billing@bayoucompost.com', incLoc: 2, actLoc: 2, incUsers: 4, actUsers: 3 }),
  sub('SAV-BD-1178', { plan: 'Enterprise (custom)', custom: true, amount: 8500, cycle: 'Custom monthly contract', contact: 'H-E-B Gulf Coast', contactEmail: 'ap@heb.example', incLoc: 10, actLoc: 24, incUsers: 20, actUsers: 31 }),
  sub('SAV-NP-0714', { plan: 'Enterprise', amount: 1100, cycle: 'Annual prepay', contact: 'Second Servings Houston', contactEmail: 'billing@secondservings.example', incLoc: 4, actLoc: 5, incUsers: 10, actUsers: 9 }),
  sub('SAV-UP-0548', { plan: 'Verified (trial)', amount: 0, status: 'Trial', renewal: 'Trial ends Aug 20, 2026', card: 'No payment method', contact: 'Gulf Organics Processing', contactEmail: 'ops@gulforganics.example', incLoc: 1, actLoc: 1, incUsers: 2, actUsers: 1 }),
  sub('SAV-BD-1255', { plan: 'Professional (trial)', amount: 0, status: 'Trial', renewal: 'Trial ends Aug 12, 2026', card: 'No payment method', contact: 'Lone Star Arena Group', contactEmail: 'finance@lonestararena.example', incLoc: 5, actLoc: 7, incUsers: 10, actUsers: 8 }),
  sub('SAV-NP-0992', { plan: 'Basic', amount: 350, status: 'Past due', cycle: 'Monthly', renewal: 'Aug 1, 2026', contact: 'Community Table Network', contactEmail: 'billing@communitytable.example', incLoc: 1, actLoc: 2, incUsers: 2, actUsers: 3 }),
]
const inv = (orgId: string, n: string, date: string, amount: number, status: Invoice['status'] = 'Paid'): Invoice => ({ id: n, orgId, date, amount, status, ...(status === 'Open' ? { due: 'Aug 15, 2026' } : {}) })
export const seedInvoices: Invoice[] = [
  inv('SAV-BD-1042', 'INV-2026-0714', 'Jul 14, 2026', 5000), inv('SAV-BD-1042', 'INV-2026-0614', 'Jun 14, 2026', 5000), inv('SAV-BD-1042', 'INV-2026-0514', 'May 14, 2026', 5000),
  inv('SAV-NP-0891', 'INV-2026-0721', 'Jul 21, 2026', 650), inv('SAV-NP-0891', 'INV-2026-0621', 'Jun 21, 2026', 650), inv('SAV-NP-0891', 'INV-2026-0521', 'May 21, 2026', 650),
  inv('SAV-UP-0426', 'INV-2026-0705', 'Jul 5, 2026', 350), inv('SAV-UP-0426', 'INV-2026-0605', 'Jun 5, 2026', 350), inv('SAV-UP-0426', 'INV-2026-0505', 'May 5, 2026', 350),
  inv('SAV-BD-1178', 'INV-2026-0710', 'Jul 10, 2026', 8500), inv('SAV-BD-1178', 'INV-2026-0610', 'Jun 10, 2026', 8500), inv('SAV-BD-1178', 'INV-2026-0510', 'May 10, 2026', 8500),
  inv('SAV-NP-0714', 'INV-2025-1203', 'Dec 3, 2025', 11940),
  inv('SAV-UP-0426', 'INV-2026-0801', 'Aug 1, 2026', 520, 'Open'),
  inv('SAV-NP-0992', 'INV-2026-0801', 'Aug 1, 2026', 350, 'Past due'), inv('SAV-NP-0992', 'INV-2026-0701', 'Jul 1, 2026', 350), inv('SAV-NP-0992', 'INV-2026-0601', 'Jun 1, 2026', 350),
]
const pay = (method: string, invoiceDate: string, due: string) => ({ method, invoiceDate, due })
export const seedRequests: PlanRequest[] = [
  { id: 'PR-3001', type: 'Custom plan', orgId: 'SAV-BD-1042', by: 'Rachel Johnson', at: 'Jul 28, 2026', locations: 6, users: 15, note: 'Adding two new stadium kitchens. We need more locations and users than Summit Standard includes.', status: 'Requested' },
  { id: 'PR-3002', type: 'Custom plan', orgId: 'SAV-NP-0714', by: 'Second Servings admin', at: 'Jul 27, 2026', locations: 8, users: 20, note: 'Expanding to four more pantry sites this fall.', status: 'Requested' },
  { id: 'PR-3005', type: 'Add users', orgId: 'SAV-BD-1178', by: 'H-E-B Gulf Coast admin', at: 'Jul 29, 2026', locations: 0, users: 10, note: 'New regional managers need their own logins.', status: 'Requested' },
  { id: 'PR-3003', type: 'Custom plan', orgId: 'SAV-NP-0891', by: 'Houston Food Recovery admin', at: 'Jul 22, 2026', locations: 5, users: 8, note: 'Need Delivery Funding above the Plus allowance.', status: 'Quoted',
    quote: { name: 'Plus Extended', amount: 900, cycle: '12-month agreement', locations: 5, users: 8, features: ['Everything in Plus', '$400 Delivery Funding', 'Priority support'], validUntil: 'Aug 31, 2026', note: 'Includes the extra pantry sites you listed.', sentAt: 'Jul 25, 2026', payment: pay('ACH bank transfer', 'Sep 1, 2026', 'Sep 15, 2026') } },
  { id: 'PR-3004', type: 'Custom plan', orgId: 'SAV-UP-0426', by: 'Bayou Compost admin', at: 'Jul 3, 2026', locations: 2, users: 4, note: 'Second processing facility opening in September.', status: 'Approved', decidedAt: 'Jul 9, 2026',
    quote: { name: 'Verified Plus', amount: 520, cycle: 'Monthly', locations: 2, users: 4, features: ['Verified Upcycle Partner listing', 'Capability and facility management', 'Two facilities'], validUntil: 'Jul 31, 2026', note: '', sentAt: 'Jul 6, 2026', payment: pay('Card on file', 'Aug 1, 2026', 'Aug 15, 2026') } },
]

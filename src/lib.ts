export const money = (v: number) =>
  '$' + Number(v).toLocaleString('en-US', { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 })
export const initials = (n: string) =>
  /system/i.test(n) ? 'SY' : n.split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase()
export const cnt = (n: number, w: string) => `${n} ${w}${n === 1 ? '' : 's'}`
export const uniq = (a: (string | null | undefined)[]) => a.filter((x, i): x is string => !!x && a.indexOf(x) === i)
export function pillClass(s: string | null | undefined) {
  const v = String(s ?? '')
  if (/^(active|approved|enabled|enforced|settled|good|complete|sent|paid)/i.test(v)) return 'g'
  if (/suspend|declin|revok|inactive|returned|failed|past due/i.test(v)) return 'r'
  if (/pause|hold|expired|warn|^requested|^open/i.test(v)) return 'a'
  if (/pending|review|invited|not granted|not active|connected|^quoted|^trial/i.test(v)) return 'b'
  return 'n'
}
const ISO = /^\d{4}-\d{2}-\d{2}$/
export const fmtDate = (v: string) => ISO.test(v) ? new Date(v + 'T00:00:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }) : v
export const toIso = (v: string) => { if (ISO.test(v)) return v; const t = Date.parse(v + ' UTC'); return isNaN(t) ? '' : new Date(t).toISOString().slice(0, 10) }

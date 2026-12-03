import type { Area, Borrower, Cohort, EventData, Thresholds, Weights } from './types'
import { dayIndex, score, tierOf } from './scoring'
export const REQUIRED = ['borrower_id','branch','upazila','district','crop','loan_amount','outstanding_balance','installment_amount','next_due_date','repayment_status']
const splitLine = (l: string) => { const o: string[] = []; let c = '', q = false
  for (const ch of l) { if (ch === '"') q = !q; else if (ch === ',' && !q) { o.push(c); c = '' } else c += ch } o.push(c); return o.map(s => s.trim()) }
export function parseCsv(text: string): { rows: Borrower[]; errors: string[] } {
  const lines = text.replace(/^\uFEFF/, '').split(/\r?\n/).filter(l => l.trim()); const errors: string[] = []
  if (!lines.length) return { rows: [], errors: ['File is empty'] }
  const head = splitLine(lines[0]).map(h => h.toLowerCase()), miss = REQUIRED.filter(r => !head.includes(r))
  if (miss.length) return { rows: [], errors: ['Missing required columns: ' + miss.join(', ')] }
  const rows: Borrower[] = []
  lines.slice(1).forEach((l, n) => { const v = splitLine(l), o: any = {}; head.forEach((h, i) => (o[h] = v[i] ?? ''))
    for (const k of ['loan_amount','outstanding_balance','installment_amount']) o[k] = Number(o[k])
    if (['loan_amount','outstanding_balance','installment_amount'].some(k => !isFinite(o[k])) || !/^\d{4}-\d{2}-\d{2}$/.test(o.next_due_date)) { if (errors.length < 8) errors.push(`Row ${n + 2}: invalid number or date (use YYYY-MM-DD)`); return }
    o.field_officer = o.field_officer || '(unassigned)'; rows.push(o) })
  return { rows, errors }
}
export const toCsv = (rows: Borrower[]) => { const h = [...REQUIRED, 'field_officer']; return [h.join(','), ...rows.map(r => h.map(k => (r as any)[k]).join(','))].join('\n') }
export const isOverdue = (b: Borrower) => b.repayment_status.toLowerCase() !== 'current'
export type Agg = { key: string; n: number; outstanding: number; installments: number; overdue: number; overdueShare: number; nextDue: string }
export function aggregate(rows: Borrower[], key: (b: Borrower) => string): Agg[] {
  const m = new Map<string, Agg>()
  for (const b of rows) { const k = key(b); const a = m.get(k) || { key: k, n: 0, outstanding: 0, installments: 0, overdue: 0, overdueShare: 0, nextDue: '9999' }
    a.n++; a.outstanding += b.outstanding_balance; a.installments += b.installment_amount; a.overdue += isOverdue(b) ? 1 : 0; if (b.next_due_date < a.nextDue) a.nextDue = b.next_due_date; m.set(k, a) }
  return [...m.values()].map(a => ({ ...a, overdueShare: a.overdue / a.n })).sort((a, b) => b.outstanding - a.outstanding)
}
export const inCohort = (b: Borrower, c: Cohort) => (!c.upazila || b.upazila === c.upazila) && (!c.branch || b.branch === c.branch) && (!c.officer || b.field_officer === c.officer) && (!c.crop || b.crop === c.crop)

export const ACTIONS = {
  Critical: { bn: 'স্থগিতাদেশ + কিস্তি পুনঃনির্ধারণ + মাঠ কর্মকর্তার তাৎক্ষণিক ফলো-আপ', en: 'Short deferment + reschedule + immediate field-officer follow-up' },
  High: { bn: 'কিস্তি কমানো/পুনঃনির্ধারণ ও ফলো-আপ', en: 'Reduced installment / reschedule + follow-up' },
  Moderate: { bn: 'ঝুঁকির আগেই সংগ্রহ অগ্রাধিকার ও পর্যবেক্ষণ', en: 'Prioritise collection before the stress window; monitor' },
  Low: { bn: 'স্বাভাবিক সংগ্রহ', en: 'Business as usual' },
}
export type WatchRow = { key: string; cohort: Cohort; area: string; risk: number; tier: ReturnType<typeof tierOf>; n: number; outstanding: number; overdueShare: number; nextDue: string; priority: number }
export type Level = 'branch' | 'officer' | 'cluster'
/** Priority = 0.5*risk + 0.3*(exposure / max exposure * 100) + 0.2*overdue share*100.  Area-level climate risk x repayment concentration; NOT borrower default prediction. */
export function watchlist(rows: Borrower[], areas: Area[], ev: EventData, date: string, w: Weights, t: Thresholds, level: Level): WatchRow[] {
  const i = dayIndex(ev, date), riskOf = (up: string) => { const a = areas.find(x => x.en === up); return a && ev.series[a.id] ? score(ev.series[a.id][i], w) : 0 }
  const keyOf = (b: Borrower) => level === 'branch' ? b.branch : level === 'officer' ? b.field_officer : `${b.upazila} · ${b.crop}`
  const groups = new Map<string, Borrower[]>(); rows.forEach(b => groups.set(keyOf(b), [...(groups.get(keyOf(b)) || []), b]))
  const out = [...groups.entries()].map(([key, bs]) => { const ag = aggregate(bs, () => key)[0], tot = bs.reduce((s, b) => s + b.outstanding_balance, 0) || 1
    const risk = Math.round(bs.reduce((s, b) => s + riskOf(b.upazila) * b.outstanding_balance, 0) / tot * 10) / 10
    const b0 = bs[0], cohort: Cohort = level === 'branch' ? { label: key, branch: b0.branch } : level === 'officer' ? { label: key, officer: b0.field_officer } : { label: key, upazila: b0.upazila, crop: b0.crop }
    return { key, cohort, area: [...new Set(bs.map(b => b.upazila))].slice(0, 3).join(', '), risk, tier: tierOf(risk, t), n: ag.n, outstanding: ag.outstanding, overdueShare: ag.overdueShare, nextDue: ag.nextDue, priority: 0 } })
  const mx = Math.max(...out.map(o => o.outstanding), 1)
  return out.map(o => ({ ...o, priority: Math.round((0.5 * o.risk + 0.3 * (o.outstanding / mx) * 100 + 0.2 * o.overdueShare * 100) * 10) / 10 })).sort((a, b) => b.priority - a.priority)
}

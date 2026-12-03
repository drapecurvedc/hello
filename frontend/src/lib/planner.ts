import type { Borrower, Tier } from './types'
import { addDays, diffDays } from './util'
export const WINDOW = 21           // stress window (days) after the as-of date
export const STRESS_K = 0.5        // ASSUMPTION: share of in-window installments disrupted = K * risk/100
export const POST_STRESS = 0.4     // ASSUMPTION: deferred installments face 40% of the baseline disruption rate
export const HARVEST: Record<string, { months: number[]; bn: string; en: string }> = {
  'Boro rice': { months: [4, 5], bn: 'এপ্রিল–মে', en: 'Apr–May' }, 'Aus rice': { months: [7, 8], bn: 'জুলাই–আগস্ট', en: 'Jul–Aug' },
  'Aman rice': { months: [11, 12], bn: 'নভেম্বর–ডিসেম্বর', en: 'Nov–Dec' }, Jute: { months: [8, 9], bn: 'আগস্ট–সেপ্টেম্বর', en: 'Aug–Sep' },
  Maize: { months: [3, 4], bn: 'মার্চ–এপ্রিল', en: 'Mar–Apr' }, Vegetables: { months: [11, 12, 1, 2, 3], bn: 'শীতকালীন (নভেম্বর–মার্চ)', en: 'Winter (Nov–Mar)' } }
/** Days from asOf until the first day of the crop's next harvest window (null if unknown). */
export function daysToHarvest(crop: string, asOf: string): number | null {
  const h = HARVEST[crop]; if (!h) return null
  for (let k = 0; k < 400; k++) if (h.months.includes(+addDays(asOf, k).slice(5, 7))) return k
  return null
}
export type Params = { deferDays: number; reducePct: number; prioritize: boolean; officer: boolean }
export function suggest(tier: Tier, rows: Borrower[], asOf: string): Params {
  const crops = [...new Set(rows.map(r => r.crop))], dth = crops.map(c => daysToHarvest(c, asOf)).filter((x): x is number => x !== null && x > 0)
  const align = dth.length ? Math.min(...dth) : 14
  if (tier === 'Critical') return { deferDays: Math.max(14, Math.min(28, align)), reducePct: 30, prioritize: false, officer: true }
  if (tier === 'High') return { deferDays: Math.max(7, Math.min(14, align)), reducePct: 20, prioritize: false, officer: true }
  if (tier === 'Moderate') return { deferDays: 0, reducePct: 0, prioritize: true, officer: false }
  return { deferDays: 0, reducePct: 0, prioritize: false, officer: false }
}
export type Sim = { n: number; baseDue: number; planDue: number; relief: number; baseShortfall: number; planShortfall: number; baseExposure: number; planExposure: number; baseAvgDay: number; planAvgDay: number; deferredAmt: number; window: [string, string] }
/** SIMULATION ONLY. Illustrates cash-flow shift under stated assumptions; not a forecast of repayment or default. */
export function simulate(rows: Borrower[], risk: number, asOf: string, p: Params): Sim {
  const end = addDays(asOf, WINDOW), s = (STRESS_K * risk) / 100, due = rows.filter(r => r.next_due_date >= asOf && r.next_due_date <= end)
  let baseDue = 0, planDue = 0, deferredAmt = 0, bo = 0, po = 0, bd = 0, pd = 0
  for (const r of due) { const nd = addDays(r.next_due_date, p.deferDays), still = nd <= end, amt = r.installment_amount
    baseDue += amt; bo += r.outstanding_balance; bd += amt * diffDays(asOf, r.next_due_date)
    if (still) { planDue += amt * (1 - p.reducePct / 100); po += r.outstanding_balance } else { deferredAmt += amt; po += r.outstanding_balance * POST_STRESS }
    pd += amt * diffDays(asOf, nd) }
  return { n: due.length, baseDue, planDue, relief: baseDue - planDue, baseShortfall: baseDue * s, planShortfall: planDue * s + deferredAmt * s * POST_STRESS,
    baseExposure: bo * s, planExposure: po * s, baseAvgDay: baseDue ? bd / baseDue : 0, planAvgDay: baseDue ? pd / baseDue : 0, deferredAmt, window: [asOf, end] }
}

import type { Tier } from './types'
import { TIER_BN } from './scoring'
import { bnDate, bnNum } from './util'
export type AlertIn = { areaBn: string; tier: Tier; deferDays: number; reducePct: number; prioritize: boolean; dueDate: string; org: string }
/** Deterministic Bangla template (fallback when no LLM is configured). */
export function templateAlert(a: AlertIn): string {
  const parts = [`${a.org}: আপনার এলাকায় (${a.areaBn}) বন্যা/বৃষ্টির ${TIER_BN[a.tier]} ঝুঁকি।`]
  if (a.tier === 'Low') return parts[0] + ' এখন কোনো পরিবর্তন নেই। স্বাভাবিকভাবে কিস্তি দিন।'
  parts.push('কিস্তি সংক্রান্ত সহায়তার জন্য আপনার শাখা কর্মকর্তার সঙ্গে যোগাযোগ করুন।')
  if (a.deferDays > 0) parts.push(`কিস্তি ${bnNum(a.deferDays)} দিন পিছিয়ে দেওয়ার বিষয়ে শাখায় আলোচনা হবে।`)
  else if (a.prioritize) parts.push('সম্ভব হলে বৃষ্টি/বন্যার আগেই কিস্তি দিয়ে দিন।')
  if (a.reducePct > 0) parts.push('কিস্তির পরিমাণ সাময়িকভাবে কমানোর সুযোগ নিয়ে কথা বলুন।')
  parts.push(`পরবর্তী কিস্তির তারিখ: ${bnDate(a.dueDate)}। তারিখের আগে শাখাকে জানান।`)
  return parts.join(' ')
}

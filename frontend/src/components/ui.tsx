import type { ReactNode } from 'react'
import type { Tier } from '../lib/types'
import { TIER_BN, TIER_COLOR } from '../lib/scoring'
/** Bilingual label: Bangla primary, English secondary. */
export const L = ({ bn, en, inline }: { bn: string; en: string; inline?: boolean }) =>
  inline ? <span>{bn} <span className="text-slate-500 text-[0.85em]">· {en}</span></span> : <span className="block leading-tight">{bn}<span className="block text-[0.8em] font-normal text-slate-500">{en}</span></span>
export const TierBadge = ({ tier, score }: { tier: Tier; score?: number }) =>
  <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold text-white" style={{ background: TIER_COLOR[tier] }}>{score !== undefined && <b>{score.toFixed(0)}</b>}{TIER_BN[tier]} · {tier}</span>
export const Banner = ({ tone, children }: { tone: 'warn' | 'info' | 'err'; children: ReactNode }) =>
  <div className={`rounded-lg border px-3 py-2 text-sm ${tone === 'warn' ? 'border-amber-300 bg-amber-50 text-amber-900' : tone === 'err' ? 'border-red-300 bg-red-50 text-red-900' : 'border-sky-300 bg-sky-50 text-sky-900'}`}>{children}</div>
export const Kpi = ({ bn, en, v, sub }: { bn: string; en: string; v: ReactNode; sub?: string }) =>
  <div className="card !p-3"><div className="text-xs text-slate-500"><L bn={bn} en={en} /></div><div className="mt-1 text-2xl font-bold">{v}</div>{sub && <div className="text-xs text-slate-500">{sub}</div>}</div>
export const Title = ({ bn, en, children }: { bn: string; en: string; children?: ReactNode }) =>
  <div className="mb-3 flex flex-wrap items-end justify-between gap-2"><h1 className="text-xl font-bold"><L bn={bn} en={en} /></h1>{children}</div>
export const SyntheticTag = () => <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold uppercase text-amber-800">Synthetic · কৃত্রিম</span>

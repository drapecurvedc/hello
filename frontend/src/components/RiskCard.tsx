import { useState } from 'react'
import type { Area, Tier } from '../lib/types'
import { TierBadge } from './ui'
import RiskBreakdown from './RiskBreakdown'
import { useStore } from '../lib/store'
export default function RiskCard({ area, score, tier, comps }: { area: Area; score: number; tier: Tier; comps: number[] }) {
  const [open, setOpen] = useState(false), { weights } = useStore()
  return <div className="card !p-3"><button className="flex w-full items-center justify-between text-left" onClick={() => setOpen(!open)} aria-expanded={open}>
    <div><div className="font-semibold">{area.bn} <span className="text-xs font-normal text-slate-500">{area.en}</span></div><div className="text-xs text-slate-500">{area.districtBn} · {area.district}</div></div>
    <TierBadge tier={tier} score={score} /></button>{open && <div className="mt-3 border-t pt-3"><RiskBreakdown comps={comps} weights={weights} /></div>}</div>
}

import { COMP } from '../lib/scoring'
import type { Weights } from '../lib/types'
export default function RiskBreakdown({ comps, weights }: { comps: number[]; weights: Weights }) {
  const ws = [weights.anomaly, weights.forecast, weights.hazard, weights.crop], sum = ws.reduce((a, b) => a + b, 0) || 1
  return <div className="space-y-1.5">{COMP.map((c, i) => { const w = ws[i] / sum, pts = comps[i] * w
    return <div key={c.k} className="text-xs"><div className="flex justify-between"><span>{c.bn} <span className="text-slate-500">· {c.en}</span></span>
      <span className="tabular-nums text-slate-600">{comps[i].toFixed(0)} × {(w * 100).toFixed(0)}% = <b>{pts.toFixed(1)}</b></span></div>
      <div className="h-1.5 rounded bg-slate-100"><div className="h-1.5 rounded bg-emerald-600" style={{ width: `${comps[i]}%` }} /></div></div> })}</div>
}

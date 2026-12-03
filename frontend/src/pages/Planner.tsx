import { useEffect, useState } from 'react'
import { useStore } from '../lib/store'
import { useCohort } from '../lib/useCohort'
import CohortCard from '../components/CohortCard'
import { Banner, Title } from '../components/ui'
import { HARVEST, POST_STRESS, STRESS_K, WINDOW, daysToHarvest, simulate, suggest, type Params } from '../lib/planner'
import { bdt } from '../lib/util'
export default function Planner() {
  const c = useCohort(), { forecastDate } = useStore(), [p, setP] = useState<Params>({ deferDays: 0, reducePct: 0, prioritize: false, officer: false })
  useEffect(() => { if (c) setP(suggest(c.tier, c.rows, forecastDate)) }, [c?.cohort.label, c?.tier, forecastDate]) // eslint-disable-line
  if (!c) return <Banner tone="err">No cohort available. Upload a portfolio first.</Banner>
  const sim = simulate(c.rows, c.risk, forecastDate, p), crops = [...new Set(c.rows.map(r => r.crop))]
  const Row = ({ l, a, b, f = bdt }: { l: string; a: number; b: number; f?: (n: number) => string }) => <tr className="border-b last:border-0"><td className="td">{l}</td><td className="td tabular-nums">{f(a)}</td><td className="td tabular-nums font-semibold">{f(b)}</td>
    <td className="td tabular-nums" style={{ color: b <= a ? '#16a34a' : '#dc2626' }}>{a ? `${b <= a ? '−' : '+'}${Math.abs(((b - a) / a) * 100).toFixed(0)}%` : '–'}</td></tr>
  return <div className="space-y-4"><Title bn="পরিশোধ পরিকল্পনা" en="Repayment planner (simulation)" />
    <Banner tone="warn"><b>SIMULATION.</b> Figures illustrate cash-flow timing under stated assumptions on SYNTHETIC data. They are not forecasts of repayment, and no default reduction is claimed. Total amounts owed are unchanged — instalments are moved or reduced-and-extended, not forgiven.</Banner>
    <CohortCard cohort={c.cohort} rows={c.rows} risk={c.risk} tier={c.tier} />
    <div className="grid gap-4 lg:grid-cols-2"><div className="card space-y-3"><div className="font-semibold">প্রস্তাবিত পদক্ষেপ · Plan levers</div>
      <label className="block text-sm">স্থগিতাদেশ · Deferment: <b>{p.deferDays} days</b><input type="range" min={0} max={45} className="w-full" value={p.deferDays} onChange={e => setP({ ...p, deferDays: +e.target.value })} /></label>
      <label className="block text-sm">কিস্তি কমানো · Reduced installment: <b>{p.reducePct}%</b><input type="range" min={0} max={50} className="w-full" value={p.reducePct} onChange={e => setP({ ...p, reducePct: +e.target.value })} /></label>
      <label className="flex gap-2 text-sm"><input type="checkbox" checked={p.prioritize} onChange={e => setP({ ...p, prioritize: e.target.checked })} />সংগ্রহ অগ্রাধিকার · Collection priority (collect before stress window)</label>
      <label className="flex gap-2 text-sm"><input type="checkbox" checked={p.officer} onChange={e => setP({ ...p, officer: e.target.checked })} />মাঠ কর্মকর্তা ফলো-আপ · Field-officer follow-up</label>
      <button className="btn" onClick={() => setP(suggest(c.tier, c.rows, forecastDate))}>↺ Apply rule-based recommendation for {c.tier}</button>
      <div className="rounded bg-slate-50 p-2 text-xs text-slate-600"><b>Harvest calendar for this cohort</b>{crops.map(k => { const d = daysToHarvest(k, forecastDate); return <div key={k}>{k}: {HARVEST[k]?.en ?? 'n/a'} {d !== null && (d === 0 ? '(in season now)' : `(starts in ~${d} d)`)}</div> })}
        Deferment is capped by the nearest harvest window when recommending.</div></div>
      <div className="card"><div className="mb-2 font-semibold">আগে/পরে · Before / after (next {WINDOW} days, {sim.window[0]} → {sim.window[1]})</div>
        <table className="w-full"><thead><tr className="border-b"><th className="th">Metric</th><th className="th">Baseline</th><th className="th">With plan</th><th className="th">Δ</th></tr></thead><tbody>
          <Row l={`Installments due in window (${sim.n} borrowers)`} a={sim.baseDue} b={sim.planDue} /><Row l="Simulated shortfall in window" a={sim.baseShortfall} b={sim.planShortfall} />
          <Row l="Simulated exposure at risk" a={sim.baseExposure} b={sim.planExposure} /><Row l="Avg. expected collection day (from today)" a={sim.baseAvgDay} b={sim.planAvgDay} f={n => n.toFixed(1) + ' d'} /></tbody></table>
        <div className="mt-2 rounded bg-emerald-50 p-2 text-sm">Estimated cash-flow relief in window: <b>{bdt(sim.relief)}</b> <span className="text-xs text-slate-500">(simulated)</span></div>
        <div className="mt-2 text-xs text-slate-500">Assumptions: share of in-window installments disrupted = {STRESS_K} × risk/100 = {(STRESS_K * c.risk).toFixed(1)}%; deferred installments face {POST_STRESS * 100}% of that rate after harvest/stress passes. Exposure at risk = outstanding balance of affected-window borrowers × disruption share. Edit constants in <code>src/lib/planner.ts</code>.</div>
        <a className="btn-primary mt-3 inline-block" href="#/alerts">Generate Bangla alert →</a></div></div></div>
}

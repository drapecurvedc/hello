import { useStore } from '../lib/store'
import { Banner, Kpi, L, Title } from '../components/ui'
import RiskCard from '../components/RiskCard'
import { TIER_COLOR } from '../lib/scoring'
import type { Tier } from '../lib/types'
import { addDays } from '../lib/util'
export default function Dashboard() {
  const { areas, risk, forecast, forecastDate, setForecastDate, thr } = useStore()
  const rows = areas.map(a => ({ a, ...risk(a.id) })).sort((x, y) => y.score - x.score)
  const cnt = (t: Tier) => rows.filter(r => r.tier === t).length
  return <div className="space-y-4"><Title bn="ঝুঁকি ড্যাশবোর্ড" en="Climate & Repayment Stress Risk — Forecast mode">
    <label className="text-sm">তারিখ · Date <input type="date" className="ml-1 rounded border px-2 py-1" min={forecast.start} max={forecast.end} value={forecastDate} onChange={e => e.target.value && setForecastDate(e.target.value)} /></label></Title>
    <Banner tone="warn"><b>Demo scenario (SYNTHETIC).</b> {forecast.note} Scores indicate <i>area-level climate stress</i> — not individual borrower default risk.</Banner>
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">{(['Critical', 'High', 'Moderate', 'Low'] as Tier[]).map(t => <div key={t} className="card !p-3" style={{ borderLeft: `6px solid ${TIER_COLOR[t]}` }}>
      <div className="text-xs text-slate-500">{t}</div><div className="text-2xl font-bold">{cnt(t)}</div></div>)}</div>
    <div className="flex gap-2"><button className="btn" onClick={() => setForecastDate(addDays(forecastDate, -1))}>◀</button><button className="btn" onClick={() => setForecastDate(addDays(forecastDate, 1))}>▶</button>
      <span className="self-center text-xs text-slate-500">Tiers: Moderate ≥{thr.moderate} · High ≥{thr.high} · Critical ≥{thr.critical} (adjust in ⚙ Admin)</span></div>
    <div className="grid gap-2 md:grid-cols-2 xl:grid-cols-3">{rows.map(r => <RiskCard key={r.a.id} area={r.a} score={r.score} tier={r.tier} comps={r.comps} />)}</div>
    <Kpi bn="উচ্চ ও অতি-উচ্চ এলাকা" en="High+Critical areas" v={`${cnt('High') + cnt('Critical')} / ${rows.length}`} sub="Tap any card to see its component breakdown" /></div>
}

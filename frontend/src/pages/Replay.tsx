import { useEffect, useMemo, useState } from 'react'
import { useStore } from '../lib/store'
import { Banner, Kpi, Title, TierBadge } from '../components/ui'
import TimelineChart from '../components/TimelineChart'
import { backtest, dateAt, scoreSeries, tierOf, TIER_COLOR } from '../lib/scoring'
import { diffDays } from '../lib/util'
const CLS = { hit: ['✔ Hit', '#16a34a'], late: ['◐ Late', '#d97706'], miss: ['✖ Miss', '#dc2626'], false_alarm: ['⚠ False alarm', '#9333ea'], true_negative: ['– Correct quiet', '#64748b'] } as const
export default function Replay() {
  const { historical, event: ev, setEventId, areas, weights, thr, alertThr } = useStore()
  const bt = useMemo(() => backtest(ev, areas, weights, alertThr), [ev, areas, weights, alertThr])
  const n = diffDays(ev.start, ev.end) + 1
  const [day, setDay] = useState(0), [play, setPlay] = useState(false), [sel, setSel] = useState<string[]>([])
  useEffect(() => { setDay(0); setPlay(false); setSel([...bt.rows.filter(r => r.affected).slice(0, 3), ...bt.rows.filter(r => r.cls === 'false_alarm').slice(0, 1), ...bt.rows.filter(r => r.cls === 'miss').slice(0, 1)].map(r => r.area.id)) }, [ev.id]) // eslint-disable-line
  useEffect(() => { if (!play) return; const t = setInterval(() => setDay(d => { if (d >= n - 1) { setPlay(false); return d } return d + 1 }), 220); return () => clearInterval(t) }, [play, n])
  const cur = dateAt(ev, day), tog = (id: string) => setSel(s => (s.includes(id) ? s.filter(x => x !== id) : [...s, id]))
  const timeline = [[ev.start, 'Window starts'], [bt.firstAlert, 'First alert crossing (any area)'], [ev.floodStart, 'Documented flood onset'], [ev.floodPeak, 'Documented flood peak'], [ev.floodEnd, 'Documented flood end']].filter(x => x[0]).sort((a, b) => (a[0]! < b[0]! ? -1 : 1))
  return <div className="space-y-4"><Title bn="ঐতিহাসিক বন্যা রিপ্লে" en="Historical flood replay / backtest">
    <select className="rounded border px-2 py-1 text-sm" value={ev.id} onChange={e => setEventId(e.target.value)}>{historical.map(e => <option key={e.id} value={e.id}>{e.bn} · {e.en}</option>)}</select></Title>
    <Banner tone="warn"><b>Illustrative reconstruction — not validation.</b> {ev.note} Shows simulated early-warning timing only; it does not show that defaults were or would have been prevented.</Banner>
    <div className="grid grid-cols-2 gap-2 lg:grid-cols-5"><Kpi bn="হিট রেট (সময়মতো)" en="Hit rate (alert by onset)" v={`${bt.hits}/${bt.nAffected}`} sub={`${(bt.hitRate * 100).toFixed(0)}% of affected areas`} />
      <Kpi bn="মধ্য লিড টাইম" en="Median lead time" v={bt.medianLead === null ? '–' : `${bt.medianLead} d`} sub="before documented onset (hits)" />
      <Kpi bn="বিলম্বিত / মিস" en="Late / Missed" v={`${bt.late} / ${bt.miss}`} sub="of affected areas" />
      <Kpi bn="মিথ্যা সতর্কতা" en="False-alarm rate" v={`${bt.fa}/${bt.nUnaffected}`} sub={`${(bt.faRate * 100).toFixed(0)}% of non-documented areas`} />
      <Kpi bn="সতর্কতা সীমা" en="Alert threshold" v={alertThr} sub="change in ⚙ Admin" /></div>
    <div className="card"><div className="mb-2 flex flex-wrap items-center gap-2"><button className="btn-primary" onClick={() => { if (day >= n - 1) setDay(0); setPlay(!play) }}>{play ? '⏸ Pause' : '▶ Replay'}</button>
      <input type="range" min={0} max={n - 1} value={day} onChange={e => { setPlay(false); setDay(+e.target.value) }} className="min-w-[160px] flex-1" /><b className="tabular-nums">{cur}</b></div>
      <TimelineChart ev={ev} areas={areas} ids={sel} w={weights} alertThr={alertThr} cursor={cur} />
      <div className="mt-2 text-xs text-slate-500">Shaded = documented flood period · dashed blue = peak · dashed red = alert threshold. Select areas in the table below.</div></div>
    <div className="card"><div className="mb-2 text-sm font-semibold">এলাকা মানচিত্র (দিন অনুযায়ী) · Area tiles on {cur}</div>
      <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4 lg:grid-cols-6">{areas.map(a => { const s = scoreSeries(ev, a.id, weights)[day] ?? 0, t = tierOf(s, thr), doc = ev.affected[a.id], active = doc && cur >= doc.onset && cur <= (ev.floodEnd || doc.peak)
        return <div key={a.id} className="rounded-lg p-2 text-white" style={{ background: TIER_COLOR[t], outline: active ? '3px solid #1d4ed8' : 'none', outlineOffset: 1 }}><div className="text-xs font-semibold leading-tight">{a.bn}</div><div className="text-[10px] opacity-80">{a.en}</div>
          <div className="text-lg font-bold">{s.toFixed(0)}{active && <span title="documented flood"> 💧</span>}</div></div> })}</div>
      <div className="mt-1 text-xs text-slate-500">💧 / blue outline = documented flood active in that area.</div></div>
    <div className="grid gap-4 lg:grid-cols-3"><div className="card overflow-x-auto lg:col-span-2"><table className="w-full"><thead><tr className="border-b"><th className="th"></th><th className="th">Area</th><th className="th">Alert crossed</th><th className="th">Documented onset</th><th className="th">Lead (d)</th><th className="th">Result</th></tr></thead>
      <tbody>{bt.rows.map(r => <tr key={r.area.id} className="border-b last:border-0"><td className="td"><input type="checkbox" checked={sel.includes(r.area.id)} onChange={() => tog(r.area.id)} aria-label={`plot ${r.area.en}`} /></td>
        <td className="td">{r.area.bn} <span className="text-xs text-slate-500">{r.area.en}</span></td><td className="td tabular-nums">{r.crossing || '–'}</td><td className="td tabular-nums">{r.onset || 'n/a'}</td>
        <td className="td tabular-nums">{r.leadOnset ?? '–'}</td><td className="td font-semibold" style={{ color: CLS[r.cls][1] }}>{CLS[r.cls][0]}</td></tr>)}</tbody></table>
      <div className="mt-2 text-xs text-slate-500">Hit = alert on/before documented onset · Late = alert after onset but before peak · Miss = no alert by peak · False alarm = alert in an area with no documented flood in the benchmark. Lead time is measured to onset (conservative).</div></div>
      <div className="card"><div className="mb-2 text-sm font-semibold">ঘটনা সময়রেখা · Event timeline</div><ol className="space-y-2 border-l-2 border-slate-200 pl-3 text-sm">{timeline.map(([d, l]) => <li key={l as string}><b className="tabular-nums">{d}</b><div className="text-slate-600">{l}</div></li>)}</ol>
        <div className="mt-3"><TierBadge tier={tierOf(Math.max(...bt.rows.map(r => r.max)), thr)} score={Math.max(...bt.rows.map(r => r.max))} /><span className="ml-1 text-xs text-slate-500">peak score in window</span></div></div></div></div>
}

import { useMemo, useState } from 'react'
import { useStore } from '../lib/store'
import { Banner, SyntheticTag, Title } from '../components/ui'
import PortfolioTable from '../components/PortfolioTable'
import UploadPanel from '../components/UploadPanel'
import RiskBreakdown from '../components/RiskBreakdown'
import { aggregate } from '../lib/portfolio'
import { TIER_COLOR } from '../lib/scoring'
import { bdt } from '../lib/util'
const W = 640, H = 340, px = (lon: number) => ((lon - 89.3) / 3.2) * W, py = (lat: number) => ((26.0 - lat) / 1.6) * H
export default function PortfolioMap() {
  const { areas, borrowers, risk, source, weights } = useStore(), [sel, setSel] = useState<string>(''), [tab, setTab] = useState<'upazila' | 'branch' | 'crop' | 'repayment_status'>('upazila')
  const byUp = useMemo(() => new Map(aggregate(borrowers, b => b.upazila).map(a => [a.key, a])), [borrowers])
  const maxO = Math.max(...[...byUp.values()].map(a => a.outstanding), 1), a = areas.find(x => x.id === sel), ag = a && byUp.get(a.en)
  const unmatched = [...byUp.keys()].filter(k => !areas.some(x => x.en === k))
  return <div className="space-y-4"><Title bn="পোর্টফোলিও এক্সপোজার ম্যাপ" en="Portfolio exposure map">{source.startsWith('SYNTH') && <SyntheticTag />}</Title>
    <UploadPanel />{unmatched.length > 0 && <Banner tone="warn">Upazilas not in the area list (no climate score, not mapped): {unmatched.join(', ')}</Banner>}
    <div className="grid gap-4 lg:grid-cols-3"><div className="card lg:col-span-2"><div className="mb-1 text-xs text-slate-500">Point map at approximate upazila centroids (boundary polygons not bundled). Colour = climate-risk tier on the forecast date · size = outstanding exposure.</div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full rounded-lg bg-slate-100" role="img" aria-label="Exposure map">
        {areas.map(ar => { const r = risk(ar.id), o = byUp.get(ar.en)?.outstanding || 0, rad = 6 + 22 * Math.sqrt(o / maxO)
          return <g key={ar.id} onClick={() => setSel(ar.id)} className="cursor-pointer"><circle cx={px(ar.lon)} cy={py(ar.lat)} r={rad} fill={TIER_COLOR[r.tier]} fillOpacity={0.75} stroke={sel === ar.id ? '#0f172a' : '#fff'} strokeWidth={sel === ar.id ? 3 : 1.5} />
            <text x={px(ar.lon)} y={py(ar.lat) + rad + 9} fontSize="9" textAnchor="middle" fill="#334155">{ar.en}</text></g> })}</svg>
      <div className="mt-2 flex gap-3 text-xs">{(['Low', 'Moderate', 'High', 'Critical'] as const).map(t => <span key={t}><span className="mr-1 inline-block h-2.5 w-2.5 rounded-full" style={{ background: TIER_COLOR[t] }} />{t}</span>)}</div></div>
      <div className="card">{a ? <><div className="font-bold">{a.bn} <span className="text-sm font-normal text-slate-500">{a.en}</span></div><div className="mb-2 text-sm">Score <b>{risk(a.id).score.toFixed(0)}</b> · {risk(a.id).tier}</div>
        {ag ? <div className="mb-3 text-sm">{ag.n} borrowers · {bdt(ag.outstanding)} · overdue {(ag.overdueShare * 100).toFixed(0)}%</div> : <div className="mb-3 text-sm text-slate-500">No borrowers in this upazila.</div>}<RiskBreakdown comps={risk(a.id).comps} weights={weights} /></>
        : <div className="text-sm text-slate-500">কোনো বৃত্তে ক্লিক করুন · Click an area to see exposure and score breakdown.</div>}</div></div>
    <div className="card"><div className="mb-2 flex flex-wrap gap-1">{(['upazila', 'branch', 'crop', 'repayment_status'] as const).map(t => <button key={t} className={tab === t ? 'btn-primary' : 'btn'} onClick={() => setTab(t)}>{t}</button>)}</div>
      <PortfolioTable label={tab} rows={aggregate(borrowers, b => (b as any)[tab])} /></div></div>
}

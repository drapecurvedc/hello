import { useMemo, useState } from 'react'
import { useStore } from '../lib/store'
import { ACTIONS, watchlist, type Level } from '../lib/portfolio'
import { Banner, TierBadge, Title } from '../components/ui'
import { bdt } from '../lib/util'
export default function Watchlist() {
  const { borrowers, areas, forecast, forecastDate, weights, thr, setCohort } = useStore(), [lvl, setLvl] = useState<Level>('cluster')
  const rows = useMemo(() => watchlist(borrowers, areas, forecast, forecastDate, weights, thr, lvl), [borrowers, areas, forecast, forecastDate, weights, thr, lvl])
  const go = (i: number) => { setCohort(rows[i].cohort); location.hash = '#/planner' }
  return <div className="space-y-4"><Title bn="ঝুঁকিপূর্ণ ঋণ ওয়াচলিস্ট" en={`At-risk watchlist · ${forecastDate}`}><div className="flex gap-1">{([['branch', 'শাখা · Branch'], ['officer', 'কর্মকর্তা · Officer'], ['cluster', 'ক্লাস্টার · Area×Crop']] as const).map(([k, l]) =>
      <button key={k} className={lvl === k ? 'btn-primary' : 'btn'} onClick={() => setLvl(k)}>{l}</button>)}</div></Title>
    <Banner tone="info">Priority = 0.5 × area climate risk + 0.3 × exposure share (vs. largest group) + 0.2 × overdue share. It ranks <b>where to look first</b>; it does not predict any borrower's default.</Banner>
    <div className="card overflow-x-auto"><table className="w-full"><thead><tr className="border-b"><th className="th">#</th><th className="th">Group · এলাকা</th><th className="th">Risk</th><th className="th">Borrowers</th><th className="th">Exposure</th><th className="th">Overdue</th><th className="th">Next due</th><th className="th">Recommended action</th><th className="th"></th></tr></thead>
      <tbody>{rows.slice(0, 25).map((r, i) => <tr key={r.key} className="border-b align-top last:border-0"><td className="td tabular-nums">{i + 1}</td><td className="td"><b>{r.key}</b><div className="text-xs text-slate-500">{r.area}</div></td>
        <td className="td"><TierBadge tier={r.tier} score={r.risk} /></td><td className="td tabular-nums">{r.n}</td><td className="td tabular-nums">{bdt(r.outstanding)}</td><td className="td tabular-nums">{(r.overdueShare * 100).toFixed(0)}%</td><td className="td">{r.nextDue}</td>
        <td className="td min-w-[220px] text-xs">{ACTIONS[r.tier].bn}<div className="text-slate-500">{ACTIONS[r.tier].en}</div></td><td className="td"><button className="btn-primary" onClick={() => go(i)}>Plan →</button></td></tr>)}</tbody></table></div></div>
}

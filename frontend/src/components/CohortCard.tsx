import type { Borrower, Cohort } from '../lib/types'
import { bdt } from '../lib/util'
import { isOverdue } from '../lib/portfolio'
import { TierBadge } from './ui'
import type { Tier } from '../lib/types'
export default function CohortCard({ cohort, rows, risk, tier }: { cohort: Cohort; rows: Borrower[]; risk: number; tier: Tier }) {
  const out = rows.reduce((s, r) => s + r.outstanding_balance, 0), od = rows.filter(isOverdue).length
  return <div className="card"><div className="flex items-start justify-between gap-2"><div><div className="text-xs text-slate-500">Selected cohort · নির্বাচিত দল</div><div className="font-bold">{cohort.label}</div></div><TierBadge tier={tier} score={risk} /></div>
    <div className="mt-2 grid grid-cols-3 gap-2 text-sm"><div><b>{rows.length}</b><div className="text-xs text-slate-500">borrowers</div></div><div><b>{bdt(out)}</b><div className="text-xs text-slate-500">outstanding</div></div>
    <div><b>{rows.length ? Math.round((od / rows.length) * 100) : 0}%</b><div className="text-xs text-slate-500">overdue</div></div></div></div>
}

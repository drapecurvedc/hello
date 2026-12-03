import { useMemo } from 'react'
import { useStore } from './store'
import { inCohort, watchlist } from './portfolio'
import { dayIndex, score, tierOf } from './scoring'
/** Resolves the selected cohort (or the top watchlist cluster by default) to rows + exposure-weighted climate risk. */
export function useCohort() {
  const { borrowers, areas, forecast, forecastDate, weights, thr, cohort } = useStore()
  return useMemo(() => {
    const c = cohort || watchlist(borrowers, areas, forecast, forecastDate, weights, thr, 'cluster')[0]?.cohort
    if (!c) return null
    const rows = borrowers.filter(b => inCohort(b, c)), i = dayIndex(forecast, forecastDate), tot = rows.reduce((s, r) => s + r.outstanding_balance, 0) || 1
    const risk = Math.round(rows.reduce((s, r) => { const a = areas.find(x => x.en === r.upazila); return s + (a && forecast.series[a.id] ? score(forecast.series[a.id][i], weights) : 0) * r.outstanding_balance }, 0) / tot * 10) / 10
    const ups = [...new Set(rows.map(r => r.upazila))], upBn = ups.map(u => areas.find(a => a.en === u)?.bn || u)
    return { cohort: c, rows, risk, tier: tierOf(risk, thr), asOf: forecastDate, upazilas: ups, upazilasBn: upBn }
  }, [borrowers, areas, forecast, forecastDate, weights, thr, cohort])
}

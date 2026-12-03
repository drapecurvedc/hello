import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Area, Borrower, Cohort, EventData, Thresholds, Weights } from './types'
import { DEFAULT_T, DEFAULT_W, dayIndex, score, tierOf } from './scoring'
import { parseCsv } from './portfolio'
import areasJson from '../data/areas.json'
import eventsJson from '../data/events.json'
import seedCsv from '../data/seed_borrowers.csv?raw'

export type Mode = 'demo' | 'live'
const seed = () => parseCsv(seedCsv).rows
const ENV_BASE = (import.meta.env.VITE_API_BASE_URL as string) || 'http://localhost:8000'
type Store = ReturnType<typeof useStoreImpl>
const Ctx = createContext<Store>(null as unknown as Store)
export const useStore = () => useContext(Ctx)
export const Provider = ({ children }: { children: ReactNode }) => { const s = useStoreImpl(); return <Ctx.Provider value={s}>{children}</Ctx.Provider> }

function useStoreImpl() {
  const [mode, setModeState] = useState<Mode>(() => (localStorage.getItem('kd_mode') as Mode) || 'demo')
  const [apiBase, setApiBase] = useState(() => localStorage.getItem('kd_api') || ENV_BASE)
  const [weights, setWeights] = useState<Weights>(DEFAULT_W)
  const [thr, setThr] = useState<Thresholds>(DEFAULT_T)
  const [alertThr, setAlertThr] = useState(DEFAULT_T.high)
  const [areas, setAreas] = useState<Area[]>(areasJson as Area[])
  const [events, setEvents] = useState<EventData[]>(eventsJson as unknown as EventData[])
  const [net, setNet] = useState<{ state: 'demo' | 'loading' | 'ok' | 'error'; msg?: string }>({ state: 'demo' })
  const [eventId, setEventId] = useState('2022_sylhet_flood')
  const [forecastDate, setForecastDate] = useState('2026-06-24')
  const [borrowers, setBorrowers] = useState<Borrower[]>(seed)
  const [source, setSource] = useState<'SYNTHETIC seed' | 'Uploaded file'>('SYNTHETIC seed')
  const [cohort, setCohort] = useState<Cohort | null>(null)
  const setMode = (m: Mode) => { localStorage.setItem('kd_mode', m); setModeState(m) }
  const saveApi = (u: string) => { localStorage.setItem('kd_api', u); setApiBase(u) }

  const loadLive = useCallback(async () => {
    setNet({ state: 'loading' })
    try {
      const j = async (p: string) => { const r = await fetch(apiBase.replace(/\/$/, '') + p); if (!r.ok) throw new Error(`${p} → HTTP ${r.status}`); return r.json() }
      const [a, metas] = await Promise.all([j('/areas'), j('/events')])
      const full: EventData[] = await Promise.all((metas as { id: string }[]).map(m => j('/backtest?event=' + encodeURIComponent(m.id))))
      setAreas(a); setEvents(full); setNet({ state: 'ok' })
    } catch (e) {
      setAreas(areasJson as Area[]); setEvents(eventsJson as unknown as EventData[])
      setNet({ state: 'error', msg: `Live backend not reachable at ${apiBase} (${(e as Error).message}). Showing bundled demo data instead.` })
    }
  }, [apiBase])
  useEffect(() => { if (mode === 'live') loadLive(); else { setAreas(areasJson as Area[]); setEvents(eventsJson as unknown as EventData[]); setNet({ state: 'demo' }) } }, [mode, loadLive])

  const forecast = useMemo(() => events.find(e => e.kind === 'forecast') || events[0], [events])
  const historical = useMemo(() => events.filter(e => e.kind === 'historical'), [events])
  const event = historical.find(e => e.id === eventId) || historical[0]
  const risk = useCallback((areaId: string, date = forecastDate) => {
    const c = forecast.series[areaId]?.[dayIndex(forecast, date)] || [0, 0, 0, 0], s = score(c, weights)
    return { score: s, tier: tierOf(s, thr), comps: c }
  }, [forecast, forecastDate, weights, thr])
  const resetDemo = () => { setWeights(DEFAULT_W); setThr(DEFAULT_T); setAlertThr(DEFAULT_T.high); setBorrowers(seed()); setSource('SYNTHETIC seed'); setCohort(null); setForecastDate(forecast.defaultDate || '2026-06-24'); setEventId('2022_sylhet_flood') }
  return { mode, setMode, apiBase, saveApi, weights, setWeights, thr, setThr, alertThr, setAlertThr, areas, events, historical, forecast, event, eventId, setEventId, forecastDate, setForecastDate,
    borrowers, setBorrowers, source, setSource, cohort, setCohort, risk, net, loadLive, resetDemo }
}

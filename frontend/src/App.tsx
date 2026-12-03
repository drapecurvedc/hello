import { useEffect, useState } from 'react'
import { useStore } from './lib/store'
import { Banner, L } from './components/ui'
import { DEFAULT_W, COMP } from './lib/scoring'
import Dashboard from './pages/Dashboard'; import Replay from './pages/Replay'; import PortfolioMap from './pages/PortfolioMap'; import Watchlist from './pages/Watchlist'
import Planner from './pages/Planner'; import Alerts from './pages/Alerts'; import DataSources from './pages/DataSources'; import About from './pages/About'
const PAGES: [string, string, string, () => JSX.Element][] = [
  ['dashboard', 'ড্যাশবোর্ড', 'Dashboard', Dashboard], ['replay', 'রিপ্লে', 'Historical Replay', Replay], ['portfolio', 'পোর্টফোলিও', 'Portfolio Map', PortfolioMap],
  ['watchlist', 'ওয়াচলিস্ট', 'Watchlist', Watchlist], ['planner', 'পরিকল্পনা', 'Repayment Planner', Planner], ['alerts', 'সতর্কবার্তা', 'Alerts', Alerts],
  ['sources', 'ডেটা উৎস', 'Data Sources', DataSources], ['about', 'সম্পর্কে', 'About', About]]
const useHash = () => { const [h, setH] = useState(location.hash.slice(2) || 'replay'); useEffect(() => { const f = () => setH(location.hash.slice(2) || 'replay'); addEventListener('hashchange', f); return () => removeEventListener('hashchange', f) }, []); return h }
function Admin() {
  const s = useStore(), [url, setUrl] = useState(s.apiBase)
  const sl = (l: string, v: number, set: (n: number) => void, min = 0, max = 100) => <label className="block text-xs">{l}: <b>{v}</b><input type="range" min={min} max={max} value={v} className="w-full" onChange={e => set(+e.target.value)} /></label>
  return <div className="card mx-auto mt-2 max-w-6xl space-y-3"><div className="grid gap-4 md:grid-cols-3">
    <div><div className="mb-1 text-sm font-semibold">Risk tier thresholds · সীমা</div>{sl('Moderate ≥', s.thr.moderate, n => s.setThr({ ...s.thr, moderate: Math.min(n, s.thr.high - 1) }))}{sl('High ≥', s.thr.high, n => s.setThr({ ...s.thr, high: Math.max(s.thr.moderate + 1, Math.min(n, s.thr.critical - 1)) }))}
      {sl('Critical ≥', s.thr.critical, n => s.setThr({ ...s.thr, critical: Math.max(n, s.thr.high + 1) }))}{sl('Backtest alert threshold', s.alertThr, s.setAlertThr)}</div>
    <div><div className="mb-1 text-sm font-semibold">Weights · ওজন (auto-normalised)</div>{COMP.map(c => sl(c.en, Math.round(s.weights[c.k] * 100), n => s.setWeights({ ...s.weights, [c.k]: n / 100 }), 0, 100))}<button className="btn mt-1" onClick={() => s.setWeights(DEFAULT_W)}>Default weights</button></div>
    <div className="space-y-2"><div className="text-sm font-semibold">Data mode · ডেটা মোড</div><div className="flex gap-1"><button className={s.mode === 'demo' ? 'btn-primary' : 'btn'} onClick={() => s.setMode('demo')}>Demo data</button><button className={s.mode === 'live' ? 'btn-primary' : 'btn'} onClick={() => s.setMode('live')}>Live backend</button></div>
      <div className="flex gap-1"><input className="w-full rounded border px-2 py-1 text-xs" value={url} onChange={e => setUrl(e.target.value)} aria-label="API base URL" /><button className="btn" onClick={() => { s.saveApi(url); if (s.mode === 'live') setTimeout(s.loadLive, 0) }}>Set</button></div>
      <button className="btn" onClick={s.resetDemo}>↺ Reset demo data</button></div></div></div>
}
export default function App() {
  const h = useHash(), s = useStore(), [admin, setAdmin] = useState(false), Page = (PAGES.find(p => p[0] === h) || PAGES[1])[3]
  return <div className="min-h-screen"><header className="sticky top-0 z-20 border-b bg-white/95 backdrop-blur"><div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-1 px-3 py-2">
    <a href="#/replay" className="text-lg font-bold text-emerald-800">কিস্তিঢাল <span className="text-sm font-medium text-slate-500">KistiDhal</span></a>
    <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${s.mode === 'demo' ? 'bg-amber-100 text-amber-800' : s.net.state === 'ok' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'}`}>{s.mode === 'demo' ? 'Demo data · SYNTHETIC' : s.net.state === 'ok' ? 'Live backend' : s.net.state === 'loading' ? 'Connecting…' : 'Live failed → demo'}</span>
    <button className="btn ml-auto" onClick={() => setAdmin(!admin)}>⚙ Admin</button></div>
    <nav className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-3 pb-2">{PAGES.map(p => <a key={p[0]} href={`#/${p[0]}`} className={`whitespace-nowrap rounded-lg px-3 py-1 text-sm ${p[0] === (PAGES.find(x => x[0] === h) || PAGES[1])[0] ? 'bg-emerald-700 text-white' : 'hover:bg-slate-100'}`}><L bn={p[1]} en={p[2]} /></a>)}</nav>
    {admin && <Admin />}</header>
    <main className="mx-auto max-w-6xl space-y-3 px-3 py-4">{s.net.state === 'error' && <Banner tone="err">{s.net.msg} <button className="underline" onClick={s.loadLive}>Retry</button></Banner>}<Page /></main>
    <footer className="mx-auto max-w-6xl px-3 pb-8 text-xs text-slate-500">KistiDhal · Area-level climate-risk early warning — not borrower-level default prediction. All borrower and climate data in this build are SYNTHETIC.</footer></div>
}

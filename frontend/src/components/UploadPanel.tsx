import { useState } from 'react'
import { useStore } from '../lib/store'
import { parseCsv, REQUIRED, toCsv } from '../lib/portfolio'
import { download } from '../lib/util'
import { Banner } from './ui'
export default function UploadPanel() {
  const { setBorrowers, setSource, source, borrowers, mode, apiBase, resetDemo } = useStore()
  const [msg, setMsg] = useState<{ t: 'ok' | 'err' | 'info'; s: string } | null>(null)
  const onFile = async (f?: File) => {
    if (!f) return; const { rows, errors } = parseCsv(await f.text())
    if (!rows.length) return setMsg({ t: 'err', s: errors.join(' · ') || 'No valid rows found.' })
    setBorrowers(rows); setSource('Uploaded file'); setMsg({ t: 'ok', s: `Loaded ${rows.length} rows${errors.length ? `; skipped rows: ${errors.join(' · ')}` : ''}. Upazilas must match the area list (e.g. "Sylhet Sadar") to appear on the map.` })
    if (mode === 'live') { const fd = new FormData(); fd.append('file', f)
      try { const r = await fetch(apiBase.replace(/\/$/, '') + '/portfolio/upload', { method: 'POST', body: fd }); setMsg(m => ({ t: r.ok ? 'ok' : 'err', s: (m?.s || '') + (r.ok ? ' Also uploaded to backend.' : ` Backend upload failed (HTTP ${r.status}); data kept in browser only.`) })) }
      catch { setMsg(m => ({ t: 'err', s: (m?.s || '') + ' Backend upload failed (unreachable); data kept in browser only.' })) } }
  }
  return <div className="card space-y-2"><div className="flex flex-wrap items-center gap-2"><label className="btn-primary cursor-pointer">CSV আপলোড · Upload<input type="file" accept=".csv" className="hidden" onChange={e => onFile(e.target.files?.[0])} /></label>
    <button className="btn" onClick={() => download('kistidhal_portfolio.csv', toCsv(borrowers))}>ডাউনলোড · Download CSV</button>
    <button className="btn" onClick={() => download('kistidhal_template.csv', REQUIRED.join(',') + ',field_officer\nSYN-0001,Sylhet Sadar Branch,Sylhet Sadar,Sylhet,Boro rice,50000,30000,1200,2026-06-25,Current,FO-SS-1')}>টেমপ্লেট · Template</button>
    <button className="btn" onClick={resetDemo}>রিসেট · Reset demo data</button></div>
    <div className="text-xs text-slate-500">Source: <b>{source}</b> · {borrowers.length} rows · Required: {REQUIRED.join(', ')} (+ optional field_officer)</div>
    {msg && <Banner tone={msg.t === 'ok' ? 'info' : 'err'}>{msg.s}</Banner>}</div>
}

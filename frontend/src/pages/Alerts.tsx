import { useEffect, useState } from 'react'
import { useStore } from '../lib/store'
import { useCohort } from '../lib/useCohort'
import AlertPreview from '../components/AlertPreview'
import CohortCard from '../components/CohortCard'
import { Banner, Title } from '../components/ui'
import { suggest } from '../lib/planner'
import { templateAlert } from '../lib/alerts'
export default function Alerts() {
  const c = useCohort(), { mode, apiBase, forecastDate } = useStore(), [org, setOrg] = useState('আপনার এমএফআই'), [text, setText] = useState(''), [src, setSrc] = useState('Template (no LLM)'), [note, setNote] = useState('')
  const p = c ? suggest(c.tier, c.rows, forecastDate) : null
  const due = c ? c.rows.map(r => r.next_due_date).filter(d => d >= forecastDate).sort()[0] || forecastDate : forecastDate
  const input = c && p ? { areaBn: c.upazilasBn.slice(0, 3).join(', '), tier: c.tier, ...p, dueDate: due, org } : null
  useEffect(() => { if (input) { setText(templateAlert(input)); setSrc('Template (no LLM)'); setNote('') } }, [c?.cohort.label, c?.tier, org, due]) // eslint-disable-line
  if (!c || !input) return <Banner tone="err">No cohort available.</Banner>
  const llm = async () => { try { const r = await fetch(apiBase.replace(/\/$/, '') + '/alerts/generate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ area: input.areaBn, tier: input.tier, defer_days: input.deferDays, reduce_pct: input.reducePct, due_date: due, org, language: 'bn' }) })
      if (!r.ok) throw new Error('HTTP ' + r.status); const j = await r.json(); setText(j.message); setSrc(j.source === 'llm' ? 'LLM (backend)' : 'Template (backend fallback)'); setNote('') }
    catch (e) { setNote(`Backend alert generation failed (${(e as Error).message}). Showing the deterministic template instead.`) } }
  return <div className="space-y-4"><Title bn="বাংলা সতর্কবার্তা" en="Bangla alert generator" />
    <CohortCard cohort={c.cohort} rows={c.rows} risk={c.risk} tier={c.tier} />
    <Banner tone="info">Message content (area, risk tier, action, due-date guidance) comes from deterministic logic. An LLM, when available in Live mode, is used <b>only</b> to phrase this short Bangla text. Review before sending — wording does not promise relief.</Banner>
    <div className="card flex flex-wrap items-center gap-2 text-sm"><label>প্রতিষ্ঠানের নাম · Org name <input className="ml-1 rounded border px-2 py-1" value={org} onChange={e => setOrg(e.target.value)} /></label>
      <button className="btn" onClick={() => { setText(templateAlert(input)); setSrc('Template (no LLM)'); setNote('') }}>↺ Template</button>
      <button className="btn-primary" disabled={mode !== 'live'} title={mode !== 'live' ? 'Switch to Live backend mode' : ''} onClick={llm}>✨ Rephrase with LLM (Live only)</button></div>
    {note && <Banner tone="err">{note}</Banner>}<AlertPreview text={text} source={src} /></div>
}

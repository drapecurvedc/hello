import { useState } from 'react'
export default function AlertPreview({ text, source }: { text: string; source: string }) {
  const [copied, setCopied] = useState(false)
  const unicodeSegs = Math.ceil(text.length / 67) || 1  // UCS-2 SMS: 70 chars single, 67 per concatenated segment
  return <div className="card"><div className="mb-2 flex items-center justify-between text-xs text-slate-500"><span>SMS / WhatsApp preview · Source: <b>{source}</b></span><span>{text.length} chars · ~{unicodeSegs} SMS</span></div>
    <div className="mx-auto max-w-sm rounded-2xl rounded-tl-sm bg-emerald-100 p-3 text-sm leading-relaxed shadow-inner">{text}</div>
    <div className="mt-2 flex gap-2"><button className="btn" onClick={() => { navigator.clipboard?.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 1500) }}>{copied ? 'কপি হয়েছে ✓' : 'কপি · Copy'}</button></div></div>
}

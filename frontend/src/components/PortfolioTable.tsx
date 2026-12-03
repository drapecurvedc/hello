import type { Agg } from '../lib/portfolio'
import { bdt } from '../lib/util'
export default function PortfolioTable({ rows, label }: { rows: Agg[]; label: string }) {
  return <div className="overflow-x-auto"><table className="w-full"><thead><tr className="border-b"><th className="th">{label}</th><th className="th">Borrowers · ঋণগ্রহীতা</th><th className="th">Outstanding · বকেয়া স্থিতি</th><th className="th">Overdue · অতিক্রান্ত</th><th className="th">Next due</th></tr></thead>
    <tbody>{rows.map(r => <tr key={r.key} className="border-b last:border-0"><td className="td font-medium">{r.key}</td><td className="td tabular-nums">{r.n}</td><td className="td tabular-nums">{bdt(r.outstanding)}</td>
      <td className="td tabular-nums">{(r.overdueShare * 100).toFixed(0)}%</td><td className="td">{r.nextDue}</td></tr>)}</tbody></table></div>
}

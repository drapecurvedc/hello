import { CartesianGrid, Legend, Line, LineChart, ReferenceArea, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { dateAt, scoreSeries } from '../lib/scoring'
import type { Area, EventData, Weights } from '../lib/types'
const PAL = ['#0f766e', '#2563eb', '#9333ea', '#c2410c', '#475569', '#be185d', '#65a30d']
export default function TimelineChart({ ev, areas, ids, w, alertThr, cursor }: { ev: EventData; areas: Area[]; ids: string[]; w: Weights; alertThr: number; cursor: string }) {
  const ss = ids.map(id => scoreSeries(ev, id, w)), n = ss[0]?.length || 0
  const data = Array.from({ length: n }, (_, i) => { const o: Record<string, number | string> = { d: dateAt(ev, i) }; ids.forEach((id, k) => (o[id] = ss[k][i])); return o })
  return <div className="h-72 w-full"><ResponsiveContainer><LineChart data={data} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" /><XAxis dataKey="d" tick={{ fontSize: 10 }} tickFormatter={(d: string) => d.slice(5)} interval={Math.ceil(n / 10)} /><YAxis domain={[0, 100]} tick={{ fontSize: 10 }} />
    <Tooltip contentStyle={{ fontSize: 12 }} />
    {ev.floodStart && ev.floodEnd && <ReferenceArea x1={ev.floodStart} x2={ev.floodEnd} fill="#3b82f6" fillOpacity={0.1} label={{ value: 'Documented flood period', fontSize: 10, fill: '#1d4ed8' }} />}
    {ev.floodPeak && <ReferenceLine x={ev.floodPeak} stroke="#1d4ed8" strokeDasharray="4 2" label={{ value: 'peak', fontSize: 10, fill: '#1d4ed8' }} />}
    <ReferenceLine y={alertThr} stroke="#dc2626" strokeDasharray="6 3" label={{ value: `alert ${alertThr}`, fontSize: 10, fill: '#dc2626', position: 'insideTopLeft' }} />
    <ReferenceLine x={cursor} stroke="#0f172a" />
    {ids.map((id, k) => <Line key={id} dataKey={id} name={areas.find(a => a.id === id)?.en} stroke={PAL[k % PAL.length]} dot={false} strokeWidth={2} isAnimationActive={false} />)}
    <Legend wrapperStyle={{ fontSize: 11 }} /></LineChart></ResponsiveContainer></div>
}

import type { Area, EventData, Thresholds, Tier, Weights } from './types'
import { diffDays } from './util'
export const DEFAULT_W: Weights = { anomaly: 0.35, forecast: 0.25, hazard: 0.2, crop: 0.2 }
export const DEFAULT_T: Thresholds = { moderate: 35, high: 60, critical: 80 }
export const COMP = [
  { k: 'anomaly', bn: 'বৃষ্টির অস্বাভাবিকতা', en: 'Rainfall anomaly' },
  { k: 'forecast', bn: 'পূর্বাভাস বৃষ্টি', en: 'Forecast rainfall' },
  { k: 'hazard', bn: 'বন্যা/তাপ নির্দেশক', en: 'Flood/heat indicator' },
  { k: 'crop', bn: 'ফসল-ক্যালেন্ডার ঝুঁকি', en: 'Crop-calendar exposure' },
] as const
export const TIER_COLOR: Record<Tier, string> = { Low: '#16a34a', Moderate: '#d97706', High: '#dc2626', Critical: '#7f1d1d' }
export const TIER_BN: Record<Tier, string> = { Low: 'কম', Moderate: 'মাঝারি', High: 'উচ্চ', Critical: 'অত্যন্ত উচ্চ' }
/** Deterministic weighted score, 0-100. Weights are re-normalised to sum to 1. */
export function score(c: number[], w: Weights) {
  const ws = [w.anomaly, w.forecast, w.hazard, w.crop], s = ws.reduce((a, b) => a + b, 0) || 1
  return Math.round(c.reduce((a, v, i) => a + (v * ws[i]) / s, 0) * 10) / 10
}
export const tierOf = (s: number, t: Thresholds): Tier => (s >= t.critical ? 'Critical' : s >= t.high ? 'High' : s >= t.moderate ? 'Moderate' : 'Low')
export const dayIndex = (ev: EventData, date: string) => Math.max(0, Math.min(diffDays(ev.start, ev.end), diffDays(ev.start, date)))
export const dateAt = (ev: EventData, i: number) => { const d = new Date(ev.start + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + i); return d.toISOString().slice(0, 10) }
export const scoreSeries = (ev: EventData, id: string, w: Weights) => (ev.series[id] || []).map(c => score(c, w))

export type Cls = 'hit' | 'late' | 'miss' | 'false_alarm' | 'true_negative'
export type BtRow = { area: Area; affected: boolean; crossing: string | null; onset?: string; peak?: string; leadOnset: number | null; leadPeak: number | null; cls: Cls; max: number }
/** Backtest: first day score >= alertThr. Hit = crossed on/before documented onset; late = after onset but by peak; miss = never/after peak. */
export function backtest(ev: EventData, areas: Area[], w: Weights, alertThr: number) {
  const rows: BtRow[] = areas.map(area => {
    const sc = scoreSeries(ev, area.id, w), i = sc.findIndex(v => v >= alertThr), crossing = i >= 0 ? dateAt(ev, i) : null
    const doc = ev.affected[area.id], max = Math.max(...sc, 0)
    if (!doc) return { area, affected: false, crossing, leadOnset: null, leadPeak: null, cls: crossing ? 'false_alarm' : 'true_negative', max }
    const lo = crossing ? diffDays(crossing, doc.onset) : null, lp = crossing ? diffDays(crossing, doc.peak) : null
    const cls: Cls = lo === null || (lp as number) < 0 ? 'miss' : lo >= 0 ? 'hit' : 'late'
    return { area, affected: true, crossing, onset: doc.onset, peak: doc.peak, leadOnset: lo, leadPeak: lp, cls, max }
  })
  const aff = rows.filter(r => r.affected), un = rows.filter(r => !r.affected)
  const hits = aff.filter(r => r.cls === 'hit'), late = aff.filter(r => r.cls === 'late'), fa = un.filter(r => r.cls === 'false_alarm')
  const leads = hits.map(r => r.leadOnset as number).sort((a, b) => a - b)
  return { rows, nAffected: aff.length, nUnaffected: un.length, hits: hits.length, late: late.length, miss: aff.length - hits.length - late.length, fa: fa.length,
    hitRate: aff.length ? hits.length / aff.length : 0, alertRate: aff.length ? (hits.length + late.length) / aff.length : 0, faRate: un.length ? fa.length / un.length : 0,
    medianLead: leads.length ? leads[Math.floor(leads.length / 2)] : null, firstAlert: rows.map(r => r.crossing).filter(Boolean).sort()[0] as string | undefined }
}

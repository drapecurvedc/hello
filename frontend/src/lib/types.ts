export type Area = { id: string; en: string; bn: string; district: string; districtBn: string; lat: number; lon: number; prone: number }
export type EventData = {
  id: string; kind: 'historical' | 'forecast'; en: string; bn: string; start: string; end: string
  floodStart?: string | null; floodPeak?: string | null; floodEnd?: string | null; note: string; defaultDate?: string
  affected: Record<string, { onset: string; peak: string }>
  series: Record<string, number[][]> // areaId -> per-day [anomaly, forecast, hazard, crop], each 0-100
}
export type Borrower = { borrower_id: string; branch: string; upazila: string; district: string; crop: string; loan_amount: number
  outstanding_balance: number; installment_amount: number; next_due_date: string; repayment_status: string; field_officer: string }
export type Tier = 'Low' | 'Moderate' | 'High' | 'Critical'
export type Weights = { anomaly: number; forecast: number; hazard: number; crop: number }
export type Thresholds = { moderate: number; high: number; critical: number }
export type Cohort = { label: string; upazila?: string; branch?: string; officer?: string; crop?: string }

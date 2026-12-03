# KistiDhal — Backend Specification (not built yet)

The frontend works standalone in **Demo data** mode. **Live backend** mode calls the endpoints below; if they fail, the UI shows a red banner and falls back to bundled demo data (never silently).
Stack: Python 3.11, FastAPI, SQLite (PostgreSQL-compatible SQL). CORS must allow the frontend origin.

## Core principle
All risk scoring, exposure analysis and repayment planning are deterministic. The LLM is used **only** in `POST /alerts/generate` to phrase a short Bangla message; a template fallback is mandatory.

## Data contract (identical to `frontend/src/data/*.json`)
```jsonc
// Area
{ "id":"sylhet-sadar","en":"Sylhet Sadar","bn":"সিলেট সদর","district":"Sylhet","districtBn":"সিলেট","lat":24.90,"lon":91.87,"prone":0.7 }
// EventData  (historical OR forecast scenario)
{ "id":"2022_sylhet_flood","kind":"historical|forecast","en":"","bn":"","start":"2022-05-01","end":"2022-07-05",
  "floodStart":"2022-05-17","floodPeak":"2022-06-17","floodEnd":"2022-06-30","note":"data provenance / caveats","defaultDate":"2026-06-24",
  "affected": { "<areaId>": { "onset":"YYYY-MM-DD","peak":"YYYY-MM-DD" } },          // empty for forecast
  "series":   { "<areaId>": [[anomaly,forecast,hazard,crop], ...one row per day from start..end ...] } } // each 0-100
```
The frontend recomputes `score = Σ wᵢ·cᵢ / Σ wᵢ` from components so that weight/threshold sliders are instant. The backend must use the same formula (defaults 0.35/0.25/0.20/0.20) and also return scores where specified so both can be cross-checked.

## Endpoints
| Method & path | Purpose | Response |
|---|---|---|
| `GET /health` | liveness | `{status:"ok", version}` |
| `GET /areas` | upazila list | `Area[]` (state `granularity`: upazila or district) |
| `GET /events` | event catalogue | `[{id,kind,en,bn,start,end}]` |
| `GET /backtest?event=<id>` | **full `EventData`** incl. series (frontend loads every event listed by `/events`; the forecast scenario is served the same way with `kind:"forecast"`) | `EventData` + optional `metrics` (hit rate, lead, false-alarm) |
| `GET /risk?area=<id>&date=YYYY-MM-DD` | single area score | `{score,tier,components:[{key,value,weight,points}],granularity,data_as_of}` |
| `GET /portfolio/summary` | aggregates by upazila/branch/crop/status | `{source:"SYNTHETIC"|"uploaded", rows:[…]}` |
| `POST /portfolio/upload` | multipart `file` (CSV) | `{rows_ok, rows_skipped, errors[]}` — required columns: `borrower_id, branch, upazila, district, crop, loan_amount, outstanding_balance, installment_amount, next_due_date, repayment_status` (+ optional `field_officer`) |
| `GET /watchlist?level=branch|officer|cluster&date=` | ranked groups | rows with risk, n, outstanding, overdue_share, next_due, priority, action |
| `POST /repayment/plan` | `{cohort, date, deferDays, reducePct, prioritize}` | before/after simulated metrics (see assumptions below) |
| `POST /alerts/generate` | `{area, tier, defer_days, reduce_pct, due_date, org, language:"bn"}` | `{message, source:"llm"|"template"}` |

### Formulas to implement identically
* Tier: Critical ≥ 80, High ≥ 60, Moderate ≥ 35 (configurable via query/env).
* Watchlist priority = 0.5·risk + 0.3·(exposure / max exposure·100) + 0.2·overdue share·100.
* Planner simulation (see `frontend/src/lib/planner.ts`): window 21 days; disruption share `s = 0.5·risk/100`; deferred installments face `0.4·s`; reduction applies to in-window installments; totals owed unchanged.
* Alert template: see `frontend/src/lib/alerts.ts`.

## Component normalisation (real data)
| Component | Definition (proposed) |
|---|---|
| anomaly | 7-day rainfall total vs 1991–2020 same-calendar-window climatology → z-score → `clamp(z/3·100, 0, 100)` (CHIRPS, ERA5 fallback) |
| forecast | max 3-day forecast rainfall mm / 150 · 100, clamped (Open-Meteo or ERA5-based forecast) |
| hazard | max(river-gauge percentile to danger level (FFWC/BWDB), heat-index percentile) — or flood-proneness proxy if unavailable |
| crop | share of cohort exposure in vulnerable crop stages for the month (crop-calendar table) |
Label granularity honestly: if only district-level data exists, say so in `/areas` and `/risk`.

## Backtest rigour (required before any validation claim)
1. Ground truth: verified affected-upazila lists + onset/peak dates from FFWC/BWDB/DDM/ReliefWeb, stored with citations.
2. Use only data available at each date (no look-ahead); forecasts must be archived forecasts, not reanalysis.
3. Report hit / late / miss / false alarm per area; false alarms always shown; ≥3 events; no threshold tuned on a single event.
4. Never claim default reduction without lender repayment outcomes.

## Data sources & licences (verify before use)
CHIRPS (public domain), NASA POWER (open), ERA5 (Copernicus licence), Open-Meteo (CC BY 4.0 data; free API non-commercial), FFWC/BWDB (check terms). Cache locally (`/backend/data`) so the app works offline.

## Suggested layout
`backend/app/{main.py,routes/}`, `services/{climate_data,risk_engine,portfolio,repayment_planner,backtest,alert_generator}.py`, `data/` (seed CSV + event JSON from `/sample-data`), `tests/` (golden tests that scores match the frontend for the same components).

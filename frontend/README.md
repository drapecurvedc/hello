# KistiDhal · কিস্তিঢাল
Climate-risk early warning and repayment planning for MFIs serving smallholder farmers in Bangladesh.
**Category 2.4 Financial Inclusion/Microfinance · SDG 1.5 (primary), 8.10, 13.1.**
> **SYNTHETIC DATA.** All borrowers, climate series and event reconstructions in this repo are synthetic. No real lender data is used.

## Problem
Floods and rainfall extremes disrupt harvests and incomes; MFIs often learn about repayment stress only after instalments are missed.

## Solution
Causal chain: **climate shock → harvest/income disruption → repayment stress → late lender detection.** KistiDhal scores **area-level** climate stress early, overlays it on the loan portfolio, ranks cohorts to watch, simulates harvest-aligned repayment adjustments, and drafts short Bangla alerts.
Defensible claims only: earlier climate-risk warning · portfolio exposure mapping · simulated repayment-plan impact · harvest-aligned collection prioritisation. **Not** claimed: individual default prediction, reduced defaults, satellite imagery, yield prediction, credit scoring.

## Status
Frontend-first MVP (this repo). Backend is **specified, not built**: [`../docs/backend-spec.md`](../docs/backend-spec.md).

## User flow
Replay a historical flood → forecast mode → exposure map → watchlist → repayment plan (simulation) → Bangla alert → data sources/limitations.

## Scoring formula
`Risk = 0.35·rainfall anomaly + 0.25·forecast rainfall + 0.20·flood/heat indicator + 0.20·crop-calendar exposure` (each 0–100). Tiers: Low <35 ≤ Moderate <60 ≤ High <80 ≤ Critical (sliders in ⚙ Admin). Every score shows its breakdown.
Watchlist priority = 0.5·risk + 0.3·exposure share + 0.2·overdue share. Planner constants are documented in `frontend/src/lib/planner.ts`.

## Run it
```bash
cd frontend && npm install && npm run dev      # http://localhost:5173
npm run build                                  # type-check + production build
python3 scripts/generate_mock.py               # regenerate synthetic data (deterministic)
```
Env: copy `.env.example` → `.env`; `VITE_API_BASE_URL` is used in **Live backend** mode (toggle in ⚙ Admin). If unreachable, a visible banner appears and bundled demo data is used.

### Deploy
* **Vercel / Netlify:** root dir `frontend`, build `npm run build`, output `dist`. Add `VITE_API_BASE_URL` if using a backend.
* **GitHub Pages:** `cd frontend && VITE_BASE=/<repo>/ npm run build`, publish `frontend/dist` (e.g. `gh-pages -d dist` or a Pages workflow). Routing is hash-based, so no rewrite rules are needed.

## Data
* `../sample-data/seed_borrowers.csv` — 300 synthetic borrowers (Sylhet, Sunamganj, Mymensingh, Kurigram); required columns + `field_officer`.
* `../sample-data/2022_sylhet_flood.json` — event file: documented onset/peak per upazila + per-day component series (**illustrative reconstruction, not observed rainfall**; dates approximate — verify with FFWC/BWDB/ReliefWeb).
* Also bundled: 2020 Kurigram flood, 2017 haor flash flood, and a synthetic forecast scenario. Planned real sources: see Data Sources page.

## Demo
[`../docs/demo-script.md`](../docs/demo-script.md).

## Limitations
Backtest numbers demonstrate the method on synthetic series, not real skill. "Unaffected" = not in the documented set. Upazila map uses approximate centroids (no boundary polygons). Simulations rest on stated assumptions. Real validation and a pilot with lender outcome data are required before any impact claim.

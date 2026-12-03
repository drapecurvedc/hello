# KistiDhal — One-Page Judge Demo Script (~4 min)
**Say first:** "KistiDhal is area-level climate early warning for MFIs. All borrower and climate data you'll see is SYNTHETIC; we do not predict individual default or claim default reduction."

1. **Replay (60s)** — open *রিপ্লে / Historical Replay*, pick *2022 Sylhet–Sunamganj*. Press ▶. Point to scores rising *before* the blue documented-flood band and crossing the red alert line. Read KPIs: hit rate, median lead time, late/missed, **false-alarm rate**. Say: "Series here are illustrative reconstructions; the backend spec swaps in CHIRPS/ERA5 and verified affected lists."
2. **Not one event (20s)** — switch to 2020 Kurigram and 2017 Haor events; show false alarms are reported, Fenchuganj/Bishwambarpur misses are visible.
3. **Explainability (20s)** — *Dashboard*: tap a card → four-factor breakdown (weight × value = points). Open ⚙ Admin, move the High threshold; tiers and backtest update live.
4. **Forecast mode (30s)** — *Dashboard*, date = 24 Jun (synthetic scenario): Sunamganj/Sylhet upazilas High/Critical.
5. **Exposure (30s)** — *Portfolio*: bubbles sized by outstanding balance, coloured by risk. Show upload / template / reset buttons.
6. **Watchlist (30s)** — *Watchlist*: ranked Area×Crop clusters, branches, officers; explain priority formula. Click **Plan →** on the top row.
7. **Planner (40s)** — recommended deferment capped by harvest calendar; show before/after shortfall, exposure at risk, cash-flow relief. Stress "SIMULATION; total owed unchanged".
8. **Bangla alert (20s)** — *সতর্কবার্তা*: template message with area, risk level, action, due date. LLM only rephrases in Live mode; template is the fallback.
9. **Honesty close (20s)** — *Data Sources* (nothing integrated yet, licences listed) and *About* (defensible vs. not-claimed list).

**Likely questions:** *Is the backtest real?* No — it demonstrates the method; real validation needs CHIRPS/ERA5 + verified lists (spec §Backtest rigour). *Does it cut defaults?* Unknown; needs lender outcome data in a pilot. *Why not borrower scoring?* Out of scope and unsupported by evidence here.

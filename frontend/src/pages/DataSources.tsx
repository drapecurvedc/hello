import { Banner, Title } from '../components/ui'
const S = [
  ['CHIRPS v2', 'Daily/pentadal gridded rainfall (satellite + gauge)', '0.05° (~5 km)', 'Daily, ~2-day latency (prelim.)', 'Public domain (UCSB CHC) — confirm current terms', 'Rainfall anomaly (historical backtest)'],
  ['NASA POWER', 'Daily meteorology (MERRA-2/CERES)', '~0.5° × 0.625°', 'Daily, ~2-day latency', 'NASA open data — free incl. commercial use, cite NASA POWER', 'Anomaly / temperature (coarse)'],
  ['ERA5 (Copernicus C3S)', 'Reanalysis hourly climate fields', '0.25° (~31 km)', 'Daily, ~5-day latency', 'Copernicus licence — commercial use allowed with attribution', 'Historical anomaly, heat indicators'],
  ['Open-Meteo', 'Forecast & archive weather API', '~2–11 km (model-dependent)', 'Hourly model updates', 'Data CC BY 4.0; free API is NON-commercial — paid plan for commercial use', 'Forecast rainfall (current mode)'],
  ['FFWC / BWDB', 'Official flood forecasts & water levels', 'Station/river-basin', 'Daily in flood season', 'Government data — check redistribution terms', 'Flood indicator, event dates'],
  ['ReliefWeb / OCHA / DDM reports', 'Documented flood dates & affected upazilas', 'Upazila/district narrative', 'Per event', 'Varies per report — cite each source', 'Backtest ground truth'],
]
export default function DataSources() {
  return <div className="space-y-4"><Title bn="ডেটা উৎস" en="Data sources" />
    <Banner tone="err"><b>Integration status: NONE of the sources below is wired into this frontend-only build.</b> All climate series, event reconstructions and borrower records bundled here are <b>SYNTHETIC</b> (see <code>frontend/scripts/generate_mock.py</code>). The table lists the intended sources for the backend (<code>docs/backend-spec.md</code>); resolutions and terms are indicative — verify before relying on them.</Banner>
    <div className="card overflow-x-auto"><table className="w-full"><thead><tr className="border-b">{['Source', 'Product', 'Spatial resolution', 'Update frequency', 'Licence / terms', 'Intended use'].map(h => <th key={h} className="th">{h}</th>)}</tr></thead>
      <tbody>{S.map(r => <tr key={r[0]} className="border-b align-top last:border-0">{r.map((c, i) => <td key={i} className={`td ${i === 0 ? 'font-semibold' : ''}`}>{c}</td>)}</tr>)}</tbody></table></div>
    <div className="card text-sm">Granularity: the demo is <b>upazila-level (approximate centroids)</b>. If real data is only available at district level, the backend must label it as such. No satellite imagery, crop-yield prediction or credit scoring is implemented.</div></div>
}

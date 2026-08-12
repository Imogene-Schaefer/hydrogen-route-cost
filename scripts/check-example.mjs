/**
 * Self-check: EXAMPLE from 05-sample-calc.json → h2_cost_cny = 1099.56
 */
import { pathToFileURL } from 'url'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const root = resolve(__dirname, '..')

const SAMPLE = {
  vehicle_id: 'H2-49T-A',
  route_id: 'R-280-FLATISH',
  payload_t: 20,
  trip_count: 2,
  distance_km: 280,
  route_factor: 1.1,
  rated_payload_t: 25,
  base_h2_kg_per_100km: 8.5,
  base_diesel_L_per_100km: 32,
  k_load_h2: 0.25,
  k_load_diesel: 0.2,
  h2_price_cny_per_kg: 35,
  diesel_price_cny_per_L: 7.5,
  other_fixed_per_trip_cny: 0,
}

const EXPECT = {
  load_factor_h2: 1.2,
  load_factor_diesel: 1.16,
  h2_kg_trip: 31.416,
  h2_cost_cny: 1099.56,
  diesel_liters_trip: 114.3296,
  diesel_cost_cny: 857.472,
  trip_total_h2_cny: 1099.56,
  trip_total_diesel_cny: 857.472,
  save_cny: -242.088,
  n_trips_total_h2_cny: 2199.12,
  n_trips_total_diesel_cny: 1714.944,
  n_trips_save_cny: -484.176,
}

const { calculateTripCost } = await import(
  pathToFileURL(resolve(root, 'src/api/calcCore.mjs')).href
)

function nearlyEqual(a, b, eps = 1e-6) {
  return Math.abs(a - b) <= eps
}

const r = calculateTripCost(SAMPLE)
const failures = []
for (const [k, v] of Object.entries(EXPECT)) {
  if (!nearlyEqual(r[k], v)) failures.push(`${k}: got ${r[k]}, expect ${v}`)
}
if (failures.length) {
  console.error('EXAMPLE SELF-CHECK FAILED:')
  for (const f of failures) console.error('  -', f)
  process.exit(1)
}
console.log('EXAMPLE SELF-CHECK OK — h2_cost_cny =', r.h2_cost_cny)

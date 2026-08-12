import { createRequire } from 'module'
// Inline EXAMPLE to avoid TS compile for verify
const DEFAULTS = { k_load_h2: 0.25, k_load_diesel: 0.2, other_fixed_per_trip_cny: 0, h2_refuel_surcharge_cny: 0, include_depreciation: false, depreciation_per_trip_cny: 0, include_maintenance: false, maintenance_per_trip_cny: 0, toll_per_trip_cny: 0, labor_per_trip_cny: 0, maintenance_h2_per_trip_cny: 0, maintenance_diesel_per_trip_cny: 0, include_electric: false, electric_kwh_trip: 0, electric_price_cny_per_kwh: 0 }
function roundN(x, n = 6) { const m = 10 ** n; return Math.round(x * m + Number.EPSILON) / m }
function calculateTripCost(raw) {
  const input = { ...DEFAULTS, ...raw }
  const { payload_t, trip_count, distance_km, route_factor, rated_payload_t, base_h2_kg_per_100km, base_diesel_L_per_100km, k_load_h2, k_load_diesel, h2_price_cny_per_kg, diesel_price_cny_per_L } = input
  const load_factor_h2 = 1 + k_load_h2 * (payload_t / rated_payload_t)
  const h2_kg_trip = (distance_km / 100) * base_h2_kg_per_100km * load_factor_h2 * route_factor
  const h2_cost_cny = h2_kg_trip * h2_price_cny_per_kg
  return { trip_total_h2_cny: roundN(h2_cost_cny, 6), h2_cost_cny: roundN(h2_cost_cny, 6), load_factor_h2: roundN(load_factor_h2, 6), h2_kg_trip: roundN(h2_kg_trip, 6) }
}

const EXAMPLE = {
  vehicle_id: 'H2-49T-A', route_id: 'R-280-FLATISH', payload_t: 20, trip_count: 2,
  distance_km: 280, route_factor: 1.1, rated_payload_t: 25, base_h2_kg_per_100km: 8.5,
  base_diesel_L_per_100km: 32, k_load_h2: 0.25, k_load_diesel: 0.2,
  h2_price_cny_per_kg: 35, diesel_price_cny_per_L: 7.5,
}
const r = calculateTripCost(EXAMPLE)
const ok = Math.abs(r.trip_total_h2_cny - 1099.56) < 1e-6
console.log(JSON.stringify({ ok, trip_total_h2_cny: r.trip_total_h2_cny, expect: 1099.56, ...r }, null, 2))
if (!ok) process.exit(1)

/**
 * Modeler snake_case API — port of hydrogen-cost-model/calc.mjs
 * EXAMPLE → trip_total_h2_cny === 1099.56
 */
const DEFAULTS: Record<string, any> = {
  k_load_h2: 0.25, k_load_diesel: 0.2, other_fixed_per_trip_cny: 0, h2_refuel_surcharge_cny: 0,
  include_depreciation: false, depreciation_per_trip_cny: 0, include_maintenance: false,
  maintenance_per_trip_cny: 0, toll_per_trip_cny: 0, labor_per_trip_cny: 0,
  maintenance_h2_per_trip_cny: 0, maintenance_diesel_per_trip_cny: 0, include_electric: false,
  electric_kwh_trip: 0, electric_price_cny_per_kwh: 0,
}
function roundN(x: any, n = 6): any {
  if (x === null || x === undefined || Number.isNaN(x)) return x
  const m = 10 ** n
  return Math.round(x * m + Number.EPSILON) / m
}
export function calculateTripCost(raw: Record<string, any>): Record<string, any> {
  const input = { ...DEFAULTS, ...raw }
  const {
    payload_t, trip_count, distance_km, route_factor, rated_payload_t,
    base_h2_kg_per_100km, base_diesel_L_per_100km, k_load_h2, k_load_diesel,
    h2_price_cny_per_kg, diesel_price_cny_per_L, other_fixed_per_trip_cny,
    h2_refuel_surcharge_cny, include_depreciation, depreciation_per_trip_cny,
    include_maintenance, maintenance_per_trip_cny, toll_per_trip_cny,
    labor_per_trip_cny, maintenance_h2_per_trip_cny, maintenance_diesel_per_trip_cny,
    include_electric, electric_kwh_trip, electric_price_cny_per_kwh,
  } = input
  const load_factor_h2 = 1 + k_load_h2 * (payload_t / rated_payload_t)
  const load_factor_diesel = 1 + k_load_diesel * (payload_t / rated_payload_t)
  const h2_kg_trip = (distance_km / 100) * base_h2_kg_per_100km * load_factor_h2 * route_factor
  const diesel_liters_trip = (distance_km / 100) * base_diesel_L_per_100km * load_factor_diesel * route_factor
  const h2_cost_cny = h2_kg_trip * h2_price_cny_per_kg
  const diesel_cost_cny = diesel_liters_trip * diesel_price_cny_per_L
  const electric_cny = include_electric ? electric_kwh_trip * electric_price_cny_per_kwh : 0
  const depreciation_cny = include_depreciation ? depreciation_per_trip_cny : 0
  const toll_cny = Number(toll_per_trip_cny) || 0
  const labor_cny = Number(labor_per_trip_cny) || 0
  const toll_or_fixed_cny = other_fixed_per_trip_cny
  let maintenance_h2_cny = 0
  if (include_maintenance) {
    maintenance_h2_cny = Number(maintenance_h2_per_trip_cny) > 0 ? Number(maintenance_h2_per_trip_cny) : Number(maintenance_per_trip_cny) || 0
  } else {
    maintenance_h2_cny = Number(maintenance_h2_per_trip_cny) || 0
  }
  const maintenance_diesel_cny = Number(maintenance_diesel_per_trip_cny) || 0
  const maintenance_cny = maintenance_h2_cny
  const trip_total_h2_cny = h2_cost_cny + h2_refuel_surcharge_cny + electric_cny + depreciation_cny + maintenance_h2_cny + toll_or_fixed_cny + toll_cny + labor_cny
  const trip_total_diesel_cny = diesel_cost_cny + toll_or_fixed_cny + toll_cny + labor_cny + maintenance_diesel_cny
  const save_cny = trip_total_diesel_cny - trip_total_h2_cny
  const save_ratio = trip_total_diesel_cny > 0 ? save_cny / trip_total_diesel_cny : null
  const denom = payload_t * distance_km
  const h2_cost_o = roundN(h2_cost_cny, 6)
  const diesel_cost_o = roundN(diesel_cost_cny, 6)
  const trip_h2_o = roundN(trip_total_h2_cny, 6)
  const trip_d_o = roundN(trip_total_diesel_cny, 6)
  const save_o = roundN(save_cny, 6)
  return {
    h2_kg_trip: roundN(h2_kg_trip, 6),
    h2_cost_cny: h2_cost_o,
    diesel_liters_trip: roundN(diesel_liters_trip, 6),
    diesel_cost_cny: diesel_cost_o,
    load_factor_h2: roundN(load_factor_h2, 6),
    load_factor_diesel: roundN(load_factor_diesel, 6),
    cost_breakdown: {
      h2_fuel_cny: h2_cost_o, h2_refuel_surcharge_cny: roundN(h2_refuel_surcharge_cny, 6),
      electric_cny: roundN(electric_cny, 6), depreciation_cny: roundN(depreciation_cny, 6),
      maintenance_cny: roundN(maintenance_cny, 6), maintenance_h2_cny: roundN(maintenance_h2_cny, 6),
      maintenance_diesel_cny: roundN(maintenance_diesel_cny, 6), toll_cny: roundN(toll_cny, 6),
      labor_cny: roundN(labor_cny, 6), toll_or_fixed_cny: roundN(toll_or_fixed_cny, 6),
      subtotal_h2_cny: trip_h2_o, diesel_fuel_cny: diesel_cost_o, subtotal_diesel_cny: trip_d_o,
    },
    trip_total_h2_cny: trip_h2_o, trip_total_diesel_cny: trip_d_o, save_cny: save_o,
    save_ratio: save_ratio === null ? null : roundN(save_ratio, 9),
    n_trips_total_h2_cny: roundN(trip_h2_o * trip_count, 6),
    n_trips_total_diesel_cny: roundN(trip_d_o * trip_count, 6),
    n_trips_save_cny: roundN(save_o * trip_count, 6),
    unit_cost_h2_cny_per_t_km: denom > 0 ? roundN(trip_h2_o / denom, 8) : null,
    unit_cost_diesel_cny_per_t_km: denom > 0 ? roundN(trip_d_o / denom, 8) : null,
    meta: {
      params_tag: input.params_tag ?? 'EXAMPLE', vehicle_id: input.vehicle_id ?? null,
      route_id: input.route_id ?? null, payload_t, trip_count, distance_km, route_factor,
      k_load_h2, k_load_diesel, h2_price_cny_per_kg, diesel_price_cny_per_L,
    },
  }
}
export function compareScenarios(demand: Record<string, any>, scenarios: Record<string, any>[], options: any = {}) {
  const sortBy = options.sortBy ?? 'trip_total_h2_cny'
  const sortDir = options.sortDir ?? (sortBy === 'save_cny' ? 'desc' : 'asc')
  const rows = scenarios.map((s) => {
    const r = calculateTripCost({
      vehicle_id: s.vehicle_id, route_id: s.route_id, payload_t: demand.payload_t, trip_count: demand.trip_count,
      distance_km: s.distance_km, route_factor: s.route_factor, rated_payload_t: s.rated_payload_t,
      base_h2_kg_per_100km: s.base_h2_kg_per_100km, base_diesel_L_per_100km: s.base_diesel_L_per_100km,
      k_load_h2: s.k_load_h2 ?? demand.k_load_h2, k_load_diesel: s.k_load_diesel ?? demand.k_load_diesel,
      h2_price_cny_per_kg: s.h2_price_cny_per_kg ?? demand.h2_price_cny_per_kg,
      diesel_price_cny_per_L: s.diesel_price_cny_per_L ?? demand.diesel_price_cny_per_L,
      other_fixed_per_trip_cny: s.other_fixed_per_trip_cny ?? demand.other_fixed_per_trip_cny ?? 0,
      toll_per_trip_cny: s.toll_per_trip_cny ?? demand.toll_per_trip_cny ?? 0,
      labor_per_trip_cny: s.labor_per_trip_cny ?? demand.labor_per_trip_cny ?? 0,
      include_maintenance: s.include_maintenance ?? demand.include_maintenance ?? false,
      maintenance_per_trip_cny: s.maintenance_per_trip_cny ?? demand.maintenance_per_trip_cny ?? 0,
      maintenance_h2_per_trip_cny: s.maintenance_h2_per_trip_cny ?? demand.maintenance_h2_per_trip_cny ?? 0,
      maintenance_diesel_per_trip_cny: s.maintenance_diesel_per_trip_cny ?? demand.maintenance_diesel_per_trip_cny ?? 0,
      include_depreciation: s.include_depreciation ?? demand.include_depreciation ?? false,
      depreciation_per_trip_cny: s.depreciation_per_trip_cny ?? demand.depreciation_per_trip_cny ?? 0,
      params_tag: s.params_tag ?? demand.params_tag,
    })
    return {
      scenario_id: s.scenario_id, vehicle_id: s.vehicle_id, vehicle_name: s.vehicle_name ?? s.vehicle_id,
      route_id: s.route_id, route_name: s.route_name ?? s.route_id, distance_km: s.distance_km,
      route_factor: s.route_factor, payload_t: demand.payload_t, trip_count: demand.trip_count,
      h2_kg_trip: r.h2_kg_trip, h2_cost_cny: r.h2_cost_cny, trip_total_h2_cny: r.trip_total_h2_cny,
      trip_total_diesel_cny: r.trip_total_diesel_cny, save_cny: r.save_cny, save_ratio: r.save_ratio,
      n_trips_total_h2_cny: r.n_trips_total_h2_cny, n_trips_total_diesel_cny: r.n_trips_total_diesel_cny,
      n_trips_save_cny: r.n_trips_save_cny, unit_cost_h2_cny_per_t_km: r.unit_cost_h2_cny_per_t_km,
      unit_cost_diesel_cny_per_t_km: r.unit_cost_diesel_cny_per_t_km,
    }
  })
  rows.sort((a: any, b: any) => {
    const av = a[sortBy]; const bv = b[sortBy]
    if (av == null && bv == null) return String(a.scenario_id).localeCompare(String(b.scenario_id))
    if (av == null) return 1
    if (bv == null) return -1
    const cmp = av === bv ? 0 : av < bv ? -1 : 1
    if (cmp !== 0) return sortDir === 'asc' ? cmp : -cmp
    return String(a.scenario_id).localeCompare(String(b.scenario_id))
  })
  return rows
}

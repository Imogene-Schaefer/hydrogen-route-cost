/** UI camelCase + modeler snake_case types (V1). */

export interface Vehicle {
  id: string
  name: string
  category: string
  oem?: string
  /** GVW (t) */
  gvwTons: number
  /** PLACEHOLDER rated payload = gvw×0.5 (V1) */
  ratedLoadTons: number
  h2KgPer100km: number
  h2KgPer100kmOptimistic?: number
  dieselLPer100km: number
  tankCapacityKg: number | null
  tankCapacityNote?: string
  rangeKm?: number
  fcKw?: number
  description: string
  applicableRouteIds?: string[]
  tollCnyPerKm?: number
}

export type TerrainTag = string

export interface Route {
  id: string
  name: string
  distanceKm: number
  distance_km?: number
  route_factor?: number
  terrain: TerrainTag
  /** Display-only road factor; V1 calc uses route_factor=1 */
  terrainFactor: number
  /** Tonnage load factor (not k_load) */
  loadFactor: number
  loadFactorHint?: number
  origin: string
  destination: string
  description: string
  scene?: string
  tripsPerDay?: number
  defaultVehicleId?: string
  applicableVehicleIds?: string[]
}

/** Wizard / UI selection */
export interface SelectionInput {
  vehicleId: string
  routeId: string
  payloadTons: number
  tripCount: number
  h2Price?: number
  dieselPrice?: number
  /** Optional mileage override (km) */
  customMileage?: number | null
  customDistanceKm?: number | null
  useOptimisticH2?: boolean
  h2PricePerKg?: number
  dieselPricePerL?: number
}

/** Modeler flat input (snake_case) */
export interface TripCostInput {
  vehicle_id?: string
  route_id?: string
  payload_t: number
  trip_count: number
  distance_km: number
  route_factor: number
  rated_payload_t: number
  base_h2_kg_per_100km: number
  base_diesel_L_per_100km: number
  k_load_h2?: number
  k_load_diesel?: number
  h2_price_cny_per_kg: number
  diesel_price_cny_per_L: number
  other_fixed_per_trip_cny?: number
  h2_refuel_surcharge_cny?: number
  include_depreciation?: boolean
  depreciation_per_trip_cny?: number
  include_maintenance?: boolean
  maintenance_per_trip_cny?: number
  toll_per_trip_cny?: number
  labor_per_trip_cny?: number
  maintenance_h2_per_trip_cny?: number
  maintenance_diesel_per_trip_cny?: number
  include_electric?: boolean
  electric_kwh_trip?: number
  electric_price_cny_per_kwh?: number
  params_tag?: string
}

export interface ModelCostBreakdown {
  h2_fuel_cny: number
  h2_refuel_surcharge_cny: number
  electric_cny: number
  depreciation_cny: number
  maintenance_cny: number
  maintenance_h2_cny?: number
  maintenance_diesel_cny?: number
  toll_cny?: number
  labor_cny?: number
  toll_or_fixed_cny: number
  subtotal_h2_cny: number
  diesel_fuel_cny: number
  subtotal_diesel_cny: number
}

export interface TripCostResult {
  h2_kg_trip: number
  h2_cost_cny: number
  diesel_liters_trip: number
  diesel_cost_cny: number
  load_factor_h2: number
  load_factor_diesel: number
  cost_breakdown: ModelCostBreakdown
  trip_total_h2_cny: number
  trip_total_diesel_cny: number
  save_cny: number
  save_ratio: number | null
  n_trips_total_h2_cny: number
  n_trips_total_diesel_cny: number
  n_trips_save_cny: number
  unit_cost_h2_cny_per_t_km: number | null
  unit_cost_diesel_cny_per_t_km: number | null
  meta: Record<string, unknown>
}

export interface CompareDemand {
  payload_t: number
  trip_count: number
  h2_price_cny_per_kg?: number
  diesel_price_cny_per_L?: number
  k_load_h2?: number
  k_load_diesel?: number
  other_fixed_per_trip_cny?: number
  toll_per_trip_cny?: number
  labor_per_trip_cny?: number
  include_maintenance?: boolean
  maintenance_per_trip_cny?: number
  maintenance_h2_per_trip_cny?: number
  maintenance_diesel_per_trip_cny?: number
  include_depreciation?: boolean
  depreciation_per_trip_cny?: number
  params_tag?: string
}

export interface ScenarioDef {
  scenario_id: string
  vehicle_id: string
  vehicle_name?: string
  route_id: string
  route_name?: string
  distance_km: number
  route_factor: number
  rated_payload_t: number
  base_h2_kg_per_100km: number
  base_diesel_L_per_100km: number
  h2_price_cny_per_kg?: number
  diesel_price_cny_per_L?: number
  k_load_h2?: number
  k_load_diesel?: number
  other_fixed_per_trip_cny?: number
  params_tag?: string
}

export interface ComparisonRow {
  scenario_id: string
  vehicle_id: string
  vehicle_name: string
  route_id: string
  route_name: string
  distance_km: number
  route_factor: number
  payload_t: number
  trip_count: number
  h2_kg_trip: number
  h2_cost_cny: number
  trip_total_h2_cny: number
  trip_total_diesel_cny: number
  save_cny: number
  save_ratio: number | null
  n_trips_total_h2_cny: number
  n_trips_total_diesel_cny: number
  n_trips_save_cny: number
  unit_cost_h2_cny_per_t_km: number | null
  unit_cost_diesel_cny_per_t_km: number | null
}

export interface CompareOptions {
  sortBy?: string
  sortDir?: 'asc' | 'desc'
}

export interface CostBreakdownItem {
  key: string
  label: string
  amountYuan: number
  note?: string
  isAssumption?: boolean
  ratio?: number
  source?: 'model' | 'assumption'
  color?: string
}

export interface TripCostViewModel {
  input: SelectionInput
  vehicleName: string
  routeName: string
  distanceKm: number
  distance_km?: number
  route_factor?: number
  loadFactor: number
  terrainFactor: number
  h2KgPerTrip: number
  h2CostPerTrip: number
  otherCostPerTrip: number
  totalCostPerTrip: number
  totalCostPeriod: number
  dieselFuelCostPerTrip: number
  dieselTotalPerTrip: number
  dieselTotalPeriod: number
  savingsPerTrip: number
  savingsPeriod: number
  savingsRatio: number
  breakdown: CostBreakdownItem[]
  formulaNote: string
  h2PricePerKg: number
  dieselPricePerL: number
  footnotes: string[]
  model?: any
}

export interface ScenarioCompareRow {
  totalCostPerTrip?: number
  scenarioId: string
  label: string
  vehicleName: string
  routeName: string
  payloadTons: number
  tripCount: number
  h2CostPeriod: number
  dieselCostPeriod: number
  savingsPeriod: number
  savingsRatio: number
  h2KgPerTrip: number
  tripTotalH2?: number
}

export type ModelerTripCostResult = any

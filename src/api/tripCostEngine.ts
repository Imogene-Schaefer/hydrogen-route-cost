/**
 * UI facade over calcCore — V1.1-FROZEN full-cost sample B: 1796 / 1925.2 / 129.2
 * OWNER: 前端开发 — do not parallel-edit (chattr +i while freeze)
 */
import { calculateTripCost as modelCalc, compareScenarios as modelCompare } from './calcCore.mjs'
import {
  DEFAULT_DEMO,
  DIESEL_PRICE_PER_L,
  H2_PRICE_SUBSIDY_PER_KG,
  V1_FULLCOST_FOOTNOTES,
  defaultPayloadTons,
  defaultTripCount,
  fullCostAdders,
  getRoute,
  getVehicle,
  ratedPayloadTons,
  scenarioPresets,
} from '../data/mock'
import type {
  CostBreakdownItem,
  ScenarioCompareRow,
  SelectionInput,
  TripCostViewModel,
} from '../types'

export { modelCalc as calculateTripCostCore, modelCompare as compareScenarios }
export type TripCostInput = SelectionInput
export type TripCostResult = TripCostViewModel
export { DEFAULT_DEMO }

function resolveDistance(input: SelectionInput, routeKm: number): number {
  const custom = input.customMileage ?? input.customDistanceKm
  if (custom != null && custom > 0) return custom
  return routeKm
}
function resolveH2(input: SelectionInput): number {
  return input.h2PricePerKg ?? input.h2Price ?? H2_PRICE_SUBSIDY_PER_KG
}
function resolveDiesel(input: SelectionInput): number {
  return input.dieselPricePerL ?? input.dieselPrice ?? DIESEL_PRICE_PER_L
}

export function selectionToTripInput(input: SelectionInput): Record<string, unknown> {
  const vehicle = getVehicle(input.vehicleId)
  const route = getRoute(input.routeId)
  if (!vehicle) throw new Error(`未知车型: ${input.vehicleId}`)
  if (!route) throw new Error(`未知路线: ${input.routeId}`)

  const distance_km = resolveDistance(input, route.distance_km ?? route.distanceKm)
  const trip_count = Math.max(1, Math.floor(input.tripCount) || 1)
  const rated = ratedPayloadTons(vehicle)
  let payload_t = input.payloadTons
  if (payload_t == null || Number.isNaN(payload_t)) {
    payload_t = defaultPayloadTons(vehicle.id, route.id)
  }
  payload_t = Math.min(Math.max(0, payload_t), rated)
  const tripsPerDay = Math.max(1, Math.round(route.tripsPerDay ?? trip_count))
  const add = fullCostAdders(vehicle.id, distance_km, tripsPerDay)
  const base_h2 =
    input.useOptimisticH2 && vehicle.h2KgPer100kmOptimistic != null
      ? vehicle.h2KgPer100kmOptimistic
      : vehicle.h2KgPer100km

  return {
    params_tag: 'V1.1-FROZEN',
    vehicle_id: vehicle.id,
    route_id: route.id,
    payload_t,
    trip_count,
    distance_km,
    route_factor: 1.0,
    rated_payload_t: rated,
    base_h2_kg_per_100km: base_h2,
    base_diesel_L_per_100km: vehicle.dieselLPer100km,
    k_load_h2: 0,
    k_load_diesel: 0,
    h2_price_cny_per_kg: resolveH2(input),
    diesel_price_cny_per_L: resolveDiesel(input),
    other_fixed_per_trip_cny: 0,
    h2_refuel_surcharge_cny: 0,
    include_depreciation: false,
    depreciation_per_trip_cny: 0,
    include_maintenance: true,
    maintenance_per_trip_cny: add.maintenance_h2_per_trip_cny,
    maintenance_h2_per_trip_cny: add.maintenance_h2_per_trip_cny,
    maintenance_diesel_per_trip_cny: add.maintenance_diesel_per_trip_cny,
    toll_per_trip_cny: add.toll_per_trip_cny,
    labor_per_trip_cny: add.labor_per_trip_cny,
    include_electric: false,
    electric_kwh_trip: 0,
    electric_price_cny_per_kwh: 0,
  }
}

export function buildEngineInput(input: SelectionInput): Record<string, unknown> {
  return selectionToTripInput(input)
}

export function calculateFromSelection(input: SelectionInput): TripCostViewModel {
  const vehicle = getVehicle(input.vehicleId)
  const route = getRoute(input.routeId)
  if (!vehicle || !route) throw new Error('incomplete selection')
  const engine = selectionToTripInput(input)
  const model = modelCalc(engine) as Record<string, any>
  const h2Price = Number(engine.h2_price_cny_per_kg)
  const dieselPrice = Number(engine.diesel_price_cny_per_L)
  const tripCount = Number(engine.trip_count)
  const distanceKm = Number(engine.distance_km)
  const bd = model.cost_breakdown ?? {}
  const total = Number(model.trip_total_h2_cny) || 1
  const mk = (
    key: string,
    label: string,
    amountYuan: number,
    source: 'model' | 'assumption',
    note?: string,
  ): CostBreakdownItem => ({
    key,
    label,
    amountYuan,
    ratio: amountYuan / total,
    source,
    isAssumption: source === 'assumption',
    note,
  })
  const breakdown: CostBreakdownItem[] = [
    mk('hydrogen', '氢燃料费', Number(bd.h2_fuel_cny ?? model.h2_cost_cny), 'model', `${Number(model.h2_kg_trip).toFixed(2)} kg × ¥${h2Price}/kg`),
    mk('toll', '路桥通行费', Number(bd.toll_cny ?? 0), 'assumption', 'PLACEHOLDER'),
    mk('labor', '司机人工', Number(bd.labor_cny ?? 0), 'assumption', '假设'),
    mk('maint', '维保（氢）', Number(bd.maintenance_h2_cny ?? bd.maintenance_cny ?? 0), 'assumption', '维保双口径·主口径'),
  ]
  const other =
    Number(bd.toll_cny ?? 0) + Number(bd.labor_cny ?? 0) + Number(bd.maintenance_h2_cny ?? 0)

  return {
    input: {
      ...input,
      payloadTons: Number(engine.payload_t),
      tripCount,
      h2Price,
      h2PricePerKg: h2Price,
      dieselPrice,
      dieselPricePerL: dieselPrice,
    },
    vehicleName: vehicle.name,
    routeName: route.name,
    distanceKm,
    loadFactor: Number(model.load_factor_h2),
    terrainFactor: 1,
    h2KgPerTrip: Number(model.h2_kg_trip),
    h2CostPerTrip: Number(model.h2_cost_cny),
    otherCostPerTrip: other,
    totalCostPerTrip: Number(model.trip_total_h2_cny),
    totalCostPeriod: Number(model.n_trips_total_h2_cny),
    dieselFuelCostPerTrip: Number(model.diesel_cost_cny),
    dieselTotalPerTrip: Number(model.trip_total_diesel_cny),
    dieselTotalPeriod: Number(model.n_trips_total_diesel_cny),
    savingsPerTrip: Number(model.save_cny),
    savingsPeriod: Number(model.n_trips_save_cny),
    savingsRatio: model.save_ratio == null ? 0 : Number(model.save_ratio),
    breakdown,
    formulaNote:
      'V1.1 全费用：燃料+路桥+人工+维保；销售默认补贴30；金样 B → 氢1796 / 柴1925.2 / +129.2。',
    h2PricePerKg: h2Price,
    dieselPricePerL: dieselPrice,
    footnotes: [...V1_FULLCOST_FOOTNOTES],
    model,
  }
}

export function calculateTripCost(input: SelectionInput): TripCostViewModel {
  return calculateFromSelection(input)
}

export function buildScenarioComparisons(base: SelectionInput | null): ScenarioCompareRow[] {
  if (!base) return []
  const rows: ScenarioCompareRow[] = []
  const push = (scenarioId: string, label: string, input: SelectionInput) => {
    const r = calculateFromSelection(input)
    rows.push({
      scenarioId,
      label,
      vehicleName: r.vehicleName,
      routeName: r.routeName,
      payloadTons: r.input.payloadTons,
      tripCount: r.input.tripCount,
      h2CostPeriod: r.totalCostPeriod,
      dieselCostPeriod: r.dieselTotalPeriod,
      savingsPeriod: r.savingsPeriod,
      savingsRatio: r.savingsRatio,
      h2KgPerTrip: r.h2KgPerTrip,
      tripTotalH2: r.totalCostPerTrip,
      totalCostPerTrip: r.totalCostPerTrip,
    })
  }
  push('current', '当前方案（默认B补贴全费用）', base)
  for (const preset of scenarioPresets) {
    const next: SelectionInput = { ...base }
    if ('vehicleId' in preset && preset.vehicleId) {
      next.vehicleId = preset.vehicleId
      next.payloadTons = defaultPayloadTons(next.vehicleId, next.routeId)
    }
    if ('routeId' in preset && preset.routeId) {
      next.routeId = preset.routeId
      next.payloadTons = defaultPayloadTons(next.vehicleId, next.routeId)
      next.tripCount = defaultTripCount(next.routeId)
    }
    if ('h2Price' in preset && preset.h2Price != null) {
      next.h2Price = preset.h2Price
      next.h2PricePerKg = preset.h2Price
    }
    if (
      next.vehicleId === base.vehicleId &&
      next.routeId === base.routeId &&
      (next.h2PricePerKg ?? next.h2Price) === (base.h2PricePerKg ?? base.h2Price) &&
      next.payloadTons === base.payloadTons
    ) {
      continue
    }
    push(preset.id, preset.label, next)
  }
  return rows
}

export type { ScenarioCompareRow, SelectionInput, TripCostViewModel }

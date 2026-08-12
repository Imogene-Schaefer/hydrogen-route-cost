/**
 * V1.1-FROZEN demo constants — sales default = sample B
 * H49×济青×补贴30 全费用：氢 1796.0 vs 柴 1925.2
 * OWNER: 前端开发 — do not edit without sync (chattr +i while freeze)
 */
import type { Route, Vehicle } from '../types'

export const H2_PRICE_PER_KG = 45
export const H2_PRICE_SUBSIDY_PER_KG = 30
export const H2_PRICE = H2_PRICE_PER_KG
export const H2_SUBSIDY = H2_PRICE_SUBSIDY_PER_KG
export const H2_PRICE_DEFAULT = H2_PRICE_SUBSIDY_PER_KG
export const DIESEL_PRICE_PER_L = 7.6
export const DIESEL = DIESEL_PRICE_PER_L

export const DRIVER_DAILY_WAGE_CNY = 600
export const MAINT_H2_CNY_PER_KM = 0.06
export const MAINT_DIESEL_CNY_PER_KM = 0.12
export const TOLL_CNY_PER_KM: Record<string, number> = {
  hypert_h49: 2.0,
  hypert_18t: 1.2,
  hypert_4_5t: 0.8,
}

/** Freeze: H49 rated_payload_t = 37.9 (not GVW/2) */
export const RATED_PAYLOAD_T: Record<string, number> = {
  hypert_h49: 37.9,
  hypert_18t: 9,
  hypert_4_5t: 2.25,
}
export const FROZEN_RATED_PAYLOAD = RATED_PAYLOAD_T

export const UI_ASSUMPTION = {
  toll_cny_per_km: 2.0,
  driver_cny_per_trip: 300,
  depreciation_cny_per_trip: 0,
} as const

export const DEFAULT_VEHICLE_ID = 'hypert_h49'
export const DEFAULT_ROUTE_ID = 'R_JIQING'
export const DEFAULT_PAYLOAD_TONS = 34.11
export const DEFAULT_TRIP_COUNT = 2
export const DEFAULT_DEMO = {
  vehicleId: DEFAULT_VEHICLE_ID,
  routeId: DEFAULT_ROUTE_ID,
  payloadTons: DEFAULT_PAYLOAD_TONS,
  tripCount: DEFAULT_TRIP_COUNT,
  h2Price: H2_PRICE_SUBSIDY_PER_KG,
  h2PricePerKg: H2_PRICE_SUBSIDY_PER_KG,
  dieselPricePerL: DIESEL_PRICE_PER_L,
  sampleId: 'B',
} as const

export const V1_FULLCOST_FOOTNOTES = [
  'H49 储氢 71 kg 为按续航反推假设，非官网现行确认。',
  '维保双口径（E3）：氢 0.06 / 柴油 0.12 元/km。',
  '路桥/人工 PLACEHOLDER：toll 2.0 元/km（680）；日薪 600→单趟 300。',
  '销售默认补贴氢价 30（样本 B）：全费用 1796 / 1925.2 / +129.2。',
  'V1.1 rated_payload_t=37.9；默认载重 34.11；k_load=0。',
]
export const V1_FOOTNOTES = V1_FULLCOST_FOOTNOTES

export const vehicles: Vehicle[] = [
  {
    id: 'hypert_h49', name: '海珀特H49燃料电池半挂牵引车', category: '重卡', oem: '海珀特',
    ratedLoadTons: 37.9, gvwTons: 49, h2KgPer100km: 7.8, h2KgPer100kmOptimistic: 7.1,
    dieselLPer100km: 35, tankCapacityKg: 71, tankCapacityNote: '储氢71kg 反推假设',
    rangeKm: 1000, fcKw: 300, tollCnyPerKm: 2.0,
    description: 'GVW 49t · 额定载重 37.9t（冻结）· 氢耗 7.8 · 柴油对照 35',
    applicableRouteIds: ['R_JIQING', 'R_LINE_GENERIC', 'R_JIAYONG'],
  },
  {
    id: 'hypert_18t', name: '海珀特18t燃料电池厢式运输车', category: '中卡', oem: '海珀特',
    ratedLoadTons: 9, gvwTons: 18, h2KgPer100km: 5.5, dieselLPer100km: 27,
    tankCapacityKg: 30.25, rangeKm: 500, fcKw: 120, tollCnyPerKm: 1.2,
    description: 'GVW 18t · 氢耗 5.5 · 柴油对照 27',
    applicableRouteIds: ['R_JIAYONG', 'R_FOSHAN_YUNFU', 'R_GUANGFO_COLD'],
  },
  {
    id: 'hypert_4_5t', name: '海珀特4.5t燃料电池冷藏车', category: '轻卡', oem: '海珀特',
    ratedLoadTons: 2.25, gvwTons: 4.5, h2KgPer100km: 3.1, dieselLPer100km: 12.5,
    tankCapacityKg: 10.25, rangeKm: 300, fcKw: 85, tollCnyPerKm: 0.8,
    description: 'GVW 4.5t · 氢耗 3.1 · 柴油对照 12.5（含冷机）',
    applicableRouteIds: ['R_GUANGFO_COLD', 'R_FOSHAN_YUNFU'],
  },
]

export const routes: Route[] = [
  { id: 'R_JIQING', name: '济青电商干线', distanceKm: 340, distance_km: 340, terrain: '高速', terrainFactor: 1, route_factor: 1, loadFactor: 0.9, loadFactorHint: 0.9, scene: '干线城际', origin: '济南', destination: '青岛', defaultVehicleId: 'hypert_h49', tripsPerDay: 2, description: '济青氢能经济圈', applicableVehicleIds: ['hypert_h49'] },
  { id: 'R_JIAYONG', name: '嘉甬港区城际', distanceKm: 165, distance_km: 165, terrain: '高速', terrainFactor: 1, route_factor: 1, loadFactor: 0.7, loadFactorHint: 0.7, scene: '港区城际', origin: '嘉兴港区', destination: '宁波港区', defaultVehicleId: 'hypert_18t', tripsPerDay: 2, description: '长三角氢走廊', applicableVehicleIds: ['hypert_18t', 'hypert_h49'] },
  { id: 'R_FOSHAN_YUNFU', name: '佛山云浮产业园往返', distanceKm: 140, distance_km: 140, terrain: '国道', terrainFactor: 1, route_factor: 1, loadFactor: 0.75, loadFactorHint: 0.75, scene: '产业园城际', origin: '佛山', destination: '云浮', defaultVehicleId: 'hypert_18t', tripsPerDay: 2, description: '大湾区产业带', applicableVehicleIds: ['hypert_18t', 'hypert_4_5t'] },
  { id: 'R_GUANGFO_COLD', name: '广佛城配冷链环线', distanceKm: 100, distance_km: 100, terrain: '城配', terrainFactor: 1, route_factor: 1, loadFactor: 0.7, loadFactorHint: 0.7, scene: '城配冷链', origin: '广州', destination: '佛山', defaultVehicleId: 'hypert_4_5t', tripsPerDay: 3, description: '城配冷链', applicableVehicleIds: ['hypert_4_5t', 'hypert_18t'] },
  { id: 'R_LINE_GENERIC', name: '通用干线模板（可改里程）', distanceKm: 350, distance_km: 350, terrain: '高速', terrainFactor: 1, route_factor: 1, loadFactor: 0.9, loadFactorHint: 0.9, scene: '干线', origin: '自定义', destination: '走廊', defaultVehicleId: 'hypert_h49', tripsPerDay: 2, description: '产品默认模板', applicableVehicleIds: ['hypert_h49'] },
]

export function getVehicle(id: string | null | undefined) {
  if (!id) return undefined
  return vehicles.find((v) => v.id === id)
}
export function getRoute(id: string | null | undefined) {
  if (!id) return undefined
  return routes.find((r) => r.id === id)
}

export function ratedPayloadTons(vehicle: Vehicle | string): number {
  const id = typeof vehicle === 'string' ? vehicle : vehicle?.id
  const v = typeof vehicle === 'string' ? getVehicle(vehicle) : vehicle
  if (id && RATED_PAYLOAD_T[id] != null) return RATED_PAYLOAD_T[id]
  return v?.ratedLoadTons ?? v?.gvwTons ?? 0
}

export function defaultPayloadTons(
  vehicleOrId?: Vehicle | string,
  routeOrId?: Route | string,
): number {
  if (vehicleOrId == null && routeOrId == null) return DEFAULT_PAYLOAD_TONS
  const vehicle = typeof vehicleOrId === 'string' ? getVehicle(vehicleOrId) : vehicleOrId
  const route = typeof routeOrId === 'string' ? getRoute(routeOrId) : routeOrId
  if (!vehicle) return DEFAULT_PAYLOAD_TONS
  const rated = ratedPayloadTons(vehicle)
  const lf = route?.loadFactor ?? route?.loadFactorHint ?? 0.9
  return Math.round(rated * lf * 1000) / 1000
}

export function defaultTripCount(routeOrId?: Route | string): number {
  if (routeOrId == null) return DEFAULT_TRIP_COUNT
  const route = typeof routeOrId === 'string' ? getRoute(routeOrId) : routeOrId
  return Math.max(1, Math.round(route?.tripsPerDay ?? DEFAULT_TRIP_COUNT))
}

/** Signature used by calculate.ts: (vehicleId, distanceKm, tripsPerDay) */
export function fullCostAdders(
  vehicleId: string,
  distanceKm: number,
  tripsPerDay: number,
): {
  toll_per_trip_cny: number
  labor_per_trip_cny: number
  maintenance_h2_per_trip_cny: number
  maintenance_diesel_per_trip_cny: number
} {
  const tollPerKm = TOLL_CNY_PER_KM[vehicleId] ?? UI_ASSUMPTION.toll_cny_per_km
  const tpd = Math.max(1, tripsPerDay)
  const round2 = (n: number) => Math.round(n * 100 + Number.EPSILON) / 100
  return {
    toll_per_trip_cny: round2(tollPerKm * distanceKm),
    labor_per_trip_cny: round2(DRIVER_DAILY_WAGE_CNY / tpd),
    maintenance_h2_per_trip_cny: round2(MAINT_H2_CNY_PER_KM * distanceKm),
    maintenance_diesel_per_trip_cny: round2(MAINT_DIESEL_CNY_PER_KM * distanceKm),
  }
}

export const scenarioPresets = [
  { id: 'alt-price-45', label: '方案A：枪口氢价 ¥45', h2Price: H2_PRICE_PER_KG },
  { id: 'alt-vehicle-18t', label: '方案B：换18t厢式', vehicleId: 'hypert_18t' },
  { id: 'alt-route-jiayong', label: '方案C：换嘉甬港区', routeId: 'R_JIAYONG' },
] as const

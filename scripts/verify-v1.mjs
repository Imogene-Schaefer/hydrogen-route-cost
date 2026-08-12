/**
 * V1-FULLCOST goldens — 08-demo-v1-fullcost.json B (+ A@45)
 */
import { existsSync, readFileSync } from 'fs'
import { dirname, join } from 'path'
import { fileURLToPath, pathToFileURL } from 'url'
const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const nearly = (a, b, eps = 1e-6) => Math.abs(Number(a) - Number(b)) <= eps
let failed = 0
function check(label, got, expect) {
  if (!nearly(got, expect)) { console.error(`FAIL ${label}: got ${got}, expect ${expect}`); failed++ }
  else console.log(`PASS ${label}: ${got}`)
}
function build(h2) {
  return {
    params_tag: 'V1-FULLCOST', vehicle_id: 'hypert_h49', route_id: 'R_JIQING',
    payload_t: 22.05, trip_count: 2, distance_km: 340, route_factor: 1.0, rated_payload_t: 24.5,
    base_h2_kg_per_100km: 7.8, base_diesel_L_per_100km: 35, k_load_h2: 0, k_load_diesel: 0,
    diesel_price_cny_per_L: 7.6, other_fixed_per_trip_cny: 0, include_depreciation: false,
    include_maintenance: true, maintenance_per_trip_cny: 20.4, maintenance_h2_per_trip_cny: 20.4,
    maintenance_diesel_per_trip_cny: 40.8, toll_per_trip_cny: 680, labor_per_trip_cny: 300,
    include_electric: false, h2_price_cny_per_kg: h2,
  }
}
const modPath = existsSync(join(root,'src/api/calcCore.mjs')) ? join(root,'src/api/calcCore.mjs') : join(root,'src/lib/calcCore.mjs')
const { calculateTripCost } = await import(pathToFileURL(modPath).href)
const b = calculateTripCost(build(30))
check('B fuel_h2', b.h2_cost_cny, 795.6)
check('B fuel_d', b.diesel_cost_cny, 904.4)
check('B toll', b.cost_breakdown.toll_cny, 680)
check('B labor', b.cost_breakdown.labor_cny, 300)
check('B maint_h2', b.cost_breakdown.maintenance_h2_cny, 20.4)
check('B maint_d', b.cost_breakdown.maintenance_diesel_cny, 40.8)
check('B trip_total_h2', b.trip_total_h2_cny, 1796.0)
check('B trip_total_diesel', b.trip_total_diesel_cny, 1925.2)
check('B save', b.save_cny, 129.2)
const a = calculateTripCost(build(45))
check('A fuel@45', a.h2_cost_cny, 1193.4)
check('A full@45 total_h2', a.trip_total_h2_cny, 2193.8)
const mock = readFileSync(join(root,'src/data/mock.ts'),'utf8')
const calc = readFileSync(join(root,'src/api/calculate.ts'),'utf8')
const engine = readFileSync(join(root,'src/api/tripCostEngine.ts'),'utf8')
const impl = /fullCostAdders\(/.test(calc) ? calc : engine
for (const [name, re, text] of [
  ['fullCostAdders', /fullCostAdders/, mock],
  ['DEFAULT_DEMO', /DEFAULT_DEMO/, mock],
  ['calc uses fullCostAdders', /fullCostAdders\(/, impl],
  ['totalCostPerTrip', /totalCostPerTrip/, impl],
  ['footnotes', /footnotes/, impl],
  ['entry wires engine', /tripCostEngine|fullCostAdders/, calc],
]) {
  if (!re.test(text)) { console.error('FAIL source', name); failed++ }
  else console.log('PASS source', name)
}
if (failed) { console.log('FAIL — FRONTEND_CONSISTENT=false'); process.exit(1) }
console.log('PASS — FRONTEND_CONSISTENT=true')
console.log(JSON.stringify({FRONTEND_CONSISTENT:true,B:{fuel_h2:b.h2_cost_cny,fuel_d:b.diesel_cost_cny,toll:b.cost_breakdown.toll_cny,labor:b.cost_breakdown.labor_cny,maint_h2:b.cost_breakdown.maintenance_h2_cny,maint_d:b.cost_breakdown.maintenance_diesel_cny,trip_total_h2:b.trip_total_h2_cny,trip_total_diesel:b.trip_total_diesel_cny,save:b.save_cny},A:{fuel_h2:a.h2_cost_cny,trip_total_h2:a.trip_total_h2_cny}}))

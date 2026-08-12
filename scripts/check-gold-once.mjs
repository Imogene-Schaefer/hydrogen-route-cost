import { calculateTripCost } from '../src/api/calcCore.mjs';
const input = { payload_t: 34.11, trip_count: 2, distance_km: 340, route_factor: 1, rated_payload_t: 37.9, base_h2_kg_per_100km: 7.8, base_diesel_L_per_100km: 35, k_load_h2: 0, k_load_diesel: 0, h2_price_cny_per_kg: 30, diesel_price_cny_per_L: 7.6, include_maintenance: true, toll_per_trip_cny: 680, labor_per_trip_cny: 300, maintenance_h2_per_trip_cny: 20.4, maintenance_diesel_per_trip_cny: 40.8 };
const o = calculateTripCost(input);
console.log(JSON.stringify({ h2: o.trip_total_h2_cny, diesel: o.trip_total_diesel_cny, save: o.save_cny, fuel: o.h2_cost_cny, bd: o.cost_breakdown }, null, 2));

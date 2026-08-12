/**
 * 氢能车辆运营成本计算 — 零依赖纯函数
 * 黑客松 T05 · 海珀特命题 · 数据建模交付
 *
 * 运行：node calc.mjs
 * 导出：calculateTripCost, compareScenarios
 */


/** @typedef {Record<string, any>} TripCostInput */
/** @typedef {Record<string, any>} TripCostResult */

const DEFAULTS = {
  k_load_h2: 0.25, // EXAMPLE
  k_load_diesel: 0.2, // EXAMPLE
  other_fixed_per_trip_cny: 0,
  h2_refuel_surcharge_cny: 0,
  include_depreciation: false,
  depreciation_per_trip_cny: 0,
  include_maintenance: false,
  maintenance_per_trip_cny: 0,
  // V1 full-cost optional (default 0 / false — EXAMPLE 自测不变)
  toll_per_trip_cny: 0,
  labor_per_trip_cny: 0,
  maintenance_h2_per_trip_cny: 0,
  maintenance_diesel_per_trip_cny: 0,
  include_electric: false,
  electric_kwh_trip: 0,
  electric_price_cny_per_kwh: 0,
};

/** 抑制 IEEE754 噪声，金额/物理量对外保持可验算精度 */
function roundN(x, n = 6) {
  if (x === null || x === undefined || Number.isNaN(x)) return x;
  const m = 10 ** n;
  return Math.round(x * m + Number.EPSILON) / m;
}

/**
 * @param {TripCostInput} raw
 * @returns {TripCostResult}
 */
export function calculateTripCost(raw) {
  const input = { ...DEFAULTS, ...raw };
  validateInput(input);

  const {
    payload_t,
    trip_count,
    distance_km,
    route_factor,
    rated_payload_t,
    base_h2_kg_per_100km,
    base_diesel_L_per_100km,
    k_load_h2,
    k_load_diesel,
    h2_price_cny_per_kg,
    diesel_price_cny_per_L,
    other_fixed_per_trip_cny,
    h2_refuel_surcharge_cny,
    include_depreciation,
    depreciation_per_trip_cny,
    include_maintenance,
    maintenance_per_trip_cny,
    toll_per_trip_cny,
    labor_per_trip_cny,
    maintenance_h2_per_trip_cny,
    maintenance_diesel_per_trip_cny,
    include_electric,
    electric_kwh_trip,
    electric_price_cny_per_kwh,
  } = input;

  // load_factor = 1 + k * (payload / rated)；空载 = 1
  const load_factor_h2 = 1 + k_load_h2 * (payload_t / rated_payload_t);
  const load_factor_diesel = 1 + k_load_diesel * (payload_t / rated_payload_t);

  const h2_kg_trip =
    (distance_km / 100) * base_h2_kg_per_100km * load_factor_h2 * route_factor;

  const diesel_liters_trip =
    (distance_km / 100) *
    base_diesel_L_per_100km *
    load_factor_diesel *
    route_factor;

  const h2_cost_cny = h2_kg_trip * h2_price_cny_per_kg;
  const diesel_cost_cny = diesel_liters_trip * diesel_price_cny_per_L;

  const electric_cny = include_electric
    ? electric_kwh_trip * electric_price_cny_per_kwh
    : 0;
  const depreciation_cny = include_depreciation ? depreciation_per_trip_cny : 0;

  // 路桥 / 人工：两侧相同（D4）；other_fixed 仍可塞 toll+labor 合计（向后兼容）
  const toll_cny = Number(toll_per_trip_cny) || 0;
  const labor_cny = Number(labor_per_trip_cny) || 0;
  const toll_or_fixed_cny = other_fixed_per_trip_cny;

  // 维保：legacy include_maintenance → 仅氢（maintenance_per_trip_cny）；
  // 新字段 maintenance_h2/diesel_per_trip_cny 可直接计入（默认 0）。
  // 若同时打开 include_maintenance 且提供 maintenance_h2_per_trip_cny，优先用新字段作氢侧维保，避免双计。
  let maintenance_h2_cny = 0;
  if (include_maintenance) {
    maintenance_h2_cny =
      Number(maintenance_h2_per_trip_cny) > 0
        ? Number(maintenance_h2_per_trip_cny)
        : Number(maintenance_per_trip_cny) || 0;
  } else {
    maintenance_h2_cny = Number(maintenance_h2_per_trip_cny) || 0;
  }
  const maintenance_diesel_cny = Number(maintenance_diesel_per_trip_cny) || 0;
  // 向后兼容：breakdown.maintenance_cny = 氢侧维保
  const maintenance_cny = maintenance_h2_cny;

  const trip_total_h2_cny =
    h2_cost_cny +
    h2_refuel_surcharge_cny +
    electric_cny +
    depreciation_cny +
    maintenance_h2_cny +
    toll_or_fixed_cny +
    toll_cny +
    labor_cny;

  const trip_total_diesel_cny =
    diesel_cost_cny +
    toll_or_fixed_cny +
    toll_cny +
    labor_cny +
    maintenance_diesel_cny;

  const save_cny = trip_total_diesel_cny - trip_total_h2_cny;
  const save_ratio =
    trip_total_diesel_cny > 0 ? save_cny / trip_total_diesel_cny : null;

  const denom = payload_t * distance_km;
  const unit_cost_h2_cny_per_t_km =
    denom > 0 ? trip_total_h2_cny / denom : null;
  const unit_cost_diesel_cny_per_t_km =
    denom > 0 ? trip_total_diesel_cny / denom : null;

  const h2_kg_trip_o = roundN(h2_kg_trip, 6);
  const diesel_liters_trip_o = roundN(diesel_liters_trip, 6);
  const h2_cost_o = roundN(h2_cost_cny, 6);
  const diesel_cost_o = roundN(diesel_cost_cny, 6);
  const trip_h2_o = roundN(trip_total_h2_cny, 6);
  const trip_d_o = roundN(trip_total_diesel_cny, 6);
  const save_o = roundN(save_cny, 6);
  const save_ratio_o = save_ratio === null ? null : roundN(save_ratio, 9);
  const unit_h2_o =
    unit_cost_h2_cny_per_t_km === null
      ? null
      : roundN(unit_cost_h2_cny_per_t_km, 8);
  const unit_d_o =
    unit_cost_diesel_cny_per_t_km === null
      ? null
      : roundN(unit_cost_diesel_cny_per_t_km, 8);

  return {
    h2_kg_trip: h2_kg_trip_o,
    h2_cost_cny: h2_cost_o,
    diesel_liters_trip: diesel_liters_trip_o,
    diesel_cost_cny: diesel_cost_o,
    load_factor_h2: roundN(load_factor_h2, 6),
    load_factor_diesel: roundN(load_factor_diesel, 6),
    cost_breakdown: {
      h2_fuel_cny: h2_cost_o,
      h2_refuel_surcharge_cny: roundN(h2_refuel_surcharge_cny, 6),
      electric_cny: roundN(electric_cny, 6),
      depreciation_cny: roundN(depreciation_cny, 6),
      maintenance_cny: roundN(maintenance_cny, 6),
      maintenance_h2_cny: roundN(maintenance_h2_cny, 6),
      maintenance_diesel_cny: roundN(maintenance_diesel_cny, 6),
      toll_cny: roundN(toll_cny, 6),
      labor_cny: roundN(labor_cny, 6),
      toll_or_fixed_cny: roundN(toll_or_fixed_cny, 6),
      subtotal_h2_cny: trip_h2_o,
      diesel_fuel_cny: diesel_cost_o,
      subtotal_diesel_cny: trip_d_o,
    },
    trip_total_h2_cny: trip_h2_o,
    trip_total_diesel_cny: trip_d_o,
    save_cny: save_o,
    save_ratio: save_ratio_o,
    n_trips_total_h2_cny: roundN(trip_h2_o * trip_count, 6),
    n_trips_total_diesel_cny: roundN(trip_d_o * trip_count, 6),
    n_trips_save_cny: roundN(save_o * trip_count, 6),
    unit_cost_h2_cny_per_t_km: unit_h2_o,
    unit_cost_diesel_cny_per_t_km: unit_d_o,
    meta: {
      params_tag: input.params_tag ?? "EXAMPLE",
      vehicle_id: input.vehicle_id ?? null,
      route_id: input.route_id ?? null,
      payload_t,
      trip_count,
      distance_km,
      route_factor,
      k_load_h2,
      k_load_diesel,
      h2_price_cny_per_kg,
      diesel_price_cny_per_L,
    },
  };
}

/**
 * @param {object} demand
 * @param {object[]} scenarios
 * @param {{ sortBy?: string, sortDir?: 'asc'|'desc' }} [options]
 */
export function compareScenarios(demand, scenarios, options = {}) {
  if (!Array.isArray(scenarios) || scenarios.length === 0) {
    throw new Error("scenarios 不能为空");
  }

  const sortBy = options.sortBy ?? "trip_total_h2_cny";
  const sortDir =
    options.sortDir ?? (sortBy === "save_cny" ? "desc" : "asc");

  const rows = scenarios.map((s) => {
    const input = {
      vehicle_id: s.vehicle_id,
      route_id: s.route_id,
      payload_t: demand.payload_t,
      trip_count: demand.trip_count,
      distance_km: s.distance_km,
      route_factor: s.route_factor,
      rated_payload_t: s.rated_payload_t,
      base_h2_kg_per_100km: s.base_h2_kg_per_100km,
      base_diesel_L_per_100km: s.base_diesel_L_per_100km,
      k_load_h2: s.k_load_h2 ?? demand.k_load_h2,
      k_load_diesel: s.k_load_diesel ?? demand.k_load_diesel,
      h2_price_cny_per_kg: s.h2_price_cny_per_kg ?? demand.h2_price_cny_per_kg,
      diesel_price_cny_per_L:
        s.diesel_price_cny_per_L ?? demand.diesel_price_cny_per_L,
      other_fixed_per_trip_cny:
        s.other_fixed_per_trip_cny ?? demand.other_fixed_per_trip_cny ?? 0,
      toll_per_trip_cny: s.toll_per_trip_cny ?? demand.toll_per_trip_cny ?? 0,
      labor_per_trip_cny: s.labor_per_trip_cny ?? demand.labor_per_trip_cny ?? 0,
      include_maintenance:
        s.include_maintenance ?? demand.include_maintenance ?? false,
      maintenance_per_trip_cny:
        s.maintenance_per_trip_cny ?? demand.maintenance_per_trip_cny ?? 0,
      maintenance_h2_per_trip_cny:
        s.maintenance_h2_per_trip_cny ??
        demand.maintenance_h2_per_trip_cny ??
        0,
      maintenance_diesel_per_trip_cny:
        s.maintenance_diesel_per_trip_cny ??
        demand.maintenance_diesel_per_trip_cny ??
        0,
      include_depreciation:
        s.include_depreciation ?? demand.include_depreciation ?? false,
      depreciation_per_trip_cny:
        s.depreciation_per_trip_cny ?? demand.depreciation_per_trip_cny ?? 0,
      params_tag: s.params_tag ?? demand.params_tag,
    };

    const r = calculateTripCost(input);
    return {
      scenario_id: s.scenario_id,
      vehicle_id: s.vehicle_id,
      vehicle_name: s.vehicle_name ?? s.vehicle_id,
      route_id: s.route_id,
      route_name: s.route_name ?? s.route_id,
      distance_km: s.distance_km,
      route_factor: s.route_factor,
      payload_t: demand.payload_t,
      trip_count: demand.trip_count,
      h2_kg_trip: r.h2_kg_trip,
      h2_cost_cny: r.h2_cost_cny,
      trip_total_h2_cny: r.trip_total_h2_cny,
      trip_total_diesel_cny: r.trip_total_diesel_cny,
      save_cny: r.save_cny,
      save_ratio: r.save_ratio,
      n_trips_total_h2_cny: r.n_trips_total_h2_cny,
      n_trips_total_diesel_cny: r.n_trips_total_diesel_cny,
      n_trips_save_cny: r.n_trips_save_cny,
      unit_cost_h2_cny_per_t_km: r.unit_cost_h2_cny_per_t_km,
      unit_cost_diesel_cny_per_t_km: r.unit_cost_diesel_cny_per_t_km,
    };
  });

  rows.sort((a, b) => {
    const av = a[sortBy];
    const bv = b[sortBy];
    if (av == null && bv == null) {
      return a.scenario_id.localeCompare(b.scenario_id);
    }
    if (av == null) return 1;
    if (bv == null) return -1;
    const cmp = av === bv ? 0 : av < bv ? -1 : 1;
    if (cmp !== 0) return sortDir === "asc" ? cmp : -cmp;
    return a.scenario_id.localeCompare(b.scenario_id);
  });

  return rows;
}

function validateInput(input) {
  const req = [
    "payload_t",
    "trip_count",
    "distance_km",
    "route_factor",
    "rated_payload_t",
    "base_h2_kg_per_100km",
    "base_diesel_L_per_100km",
    "h2_price_cny_per_kg",
    "diesel_price_cny_per_L",
  ];
  for (const k of req) {
    if (
      input[k] === undefined ||
      input[k] === null ||
      Number.isNaN(Number(input[k]))
    ) {
      throw new Error(`缺少或非法字段: ${k}`);
    }
  }
  if (!(input.distance_km > 0)) throw new Error("distance_km 须 > 0");
  if (!(input.route_factor > 0)) throw new Error("route_factor 须 > 0");
  if (!(input.rated_payload_t > 0)) throw new Error("rated_payload_t 须 > 0");
  if (input.payload_t < 0 || input.payload_t > input.rated_payload_t) {
    throw new Error("payload_t 须满足 0 ≤ payload_t ≤ rated_payload_t");
  }
  if (!Number.isInteger(input.trip_count) || input.trip_count < 1) {
    throw new Error("trip_count 须为 ≥ 1 的整数");
  }
  if (!(input.base_h2_kg_per_100km > 0)) {
    throw new Error("base_h2_kg_per_100km 须 > 0");
  }
  if (!(input.base_diesel_L_per_100km > 0)) {
    throw new Error("base_diesel_L_per_100km 须 > 0");
  }
  if (!(input.h2_price_cny_per_kg > 0)) {
    throw new Error("h2_price_cny_per_kg 须 > 0");
  }
  if (!(input.diesel_price_cny_per_L > 0)) {
    throw new Error("diesel_price_cny_per_L 须 > 0");
  }
  if (input.k_load_h2 < 0 || input.k_load_diesel < 0) {
    throw new Error("k_load_* 须 ≥ 0");
  }
}

// ——— 自测（与 05-sample-calc.json 一致）———
const SAMPLE_INPUT = {
  vehicle_id: "H2-49T-A",
  route_id: "R-280-FLATISH",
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
};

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
};

function nearlyEqual(a, b, eps = 1e-6) {
  return Math.abs(a - b) <= eps;
}

function selfTest() {
  const r = calculateTripCost(SAMPLE_INPUT);
  const failures = [];
  for (const [k, v] of Object.entries(EXPECT)) {
    if (!nearlyEqual(r[k], v)) {
      failures.push(`${k}: got ${r[k]}, expect ${v}`);
    }
  }
  if (failures.length) {
    console.error("SELF-TEST FAILED:");
    for (const f of failures) console.error("  -", f);
    process.exitCode = 1;
    return r;
  }
  console.log("SELF-TEST OK（与 05-sample-calc.json 一致）\n");
  return r;
}

function demoCompare() {
  const demand = {
    payload_t: 20,
    trip_count: 2,
    h2_price_cny_per_kg: 35,
    diesel_price_cny_per_L: 7.5,
    k_load_h2: 0.25,
    k_load_diesel: 0.2,
    other_fixed_per_trip_cny: 0,
  };
  const scenarios = [
    {
      scenario_id: "S1",
      vehicle_id: "H2-49T-A",
      vehicle_name: "示例氢卡49t-A",
      route_id: "R-280-FLATISH",
      route_name: "城际综合280km",
      distance_km: 280,
      route_factor: 1.1,
      rated_payload_t: 25,
      base_h2_kg_per_100km: 8.5,
      base_diesel_L_per_100km: 32,
    },
    {
      scenario_id: "S2",
      vehicle_id: "H2-49T-B",
      vehicle_name: "示例氢卡49t-B（低氢耗）",
      route_id: "R-280-FLATISH",
      route_name: "城际综合280km",
      distance_km: 280,
      route_factor: 1.1,
      rated_payload_t: 25,
      base_h2_kg_per_100km: 7.5,
      base_diesel_L_per_100km: 32,
    },
    {
      scenario_id: "S3",
      vehicle_id: "H2-49T-A",
      vehicle_name: "示例氢卡49t-A",
      route_id: "R-220-FLAT",
      route_name: "平坦高速220km",
      distance_km: 220,
      route_factor: 1.0,
      rated_payload_t: 25,
      base_h2_kg_per_100km: 8.5,
      base_diesel_L_per_100km: 32,
    },
  ];
  return compareScenarios(demand, scenarios);
}

function round2(n) {
  return Math.round(n * 100) / 100;
}

function main() {
  const r = selfTest();

  console.log("======== calculateTripCost 结果（EXAMPLE）========");
  console.log(`载重因子(氢/柴油): ${r.load_factor_h2} / ${r.load_factor_diesel}`);
  console.log(`单趟氢耗: ${r.h2_kg_trip} kg`);
  console.log(`单趟氢燃料费: ${round2(r.h2_cost_cny)} CNY`);
  console.log(`单趟柴油油耗: ${r.diesel_liters_trip} L`);
  console.log(`单趟柴油燃料费: ${round2(r.diesel_cost_cny)} CNY`);
  console.log(`单趟氢能总费用: ${round2(r.trip_total_h2_cny)} CNY`);
  console.log(`单趟柴油总费用: ${round2(r.trip_total_diesel_cny)} CNY`);
  console.log(`单趟节省额: ${round2(r.save_cny)} CNY`);
  console.log(`单趟节省比例: ${(r.save_ratio * 100).toFixed(2)}%`);
  console.log(`2趟氢能总费用: ${round2(r.n_trips_total_h2_cny)} CNY`);
  console.log(`2趟柴油总费用: ${round2(r.n_trips_total_diesel_cny)} CNY`);
  console.log(`2趟节省额: ${round2(r.n_trips_save_cny)} CNY`);
  console.log(
    `单位运输成本(氢): ${r.unit_cost_h2_cny_per_t_km} CNY/(t·km)`
  );
  console.log(
    `单位运输成本(柴油): ${r.unit_cost_diesel_cny_per_t_km} CNY/(t·km)`
  );

  console.log("\n======== compareScenarios（按单趟氢费升序）========");
  const rows = demoCompare();
  for (const row of rows) {
    console.log(
      `${row.scenario_id} | ${row.vehicle_name} | ${row.route_name} | ` +
        `氢费 ${round2(row.trip_total_h2_cny)} | 柴油 ${round2(row.trip_total_diesel_cny)} | ` +
        `节省 ${round2(row.save_cny)}`
    );
  }

  console.log("\n======== JSON 摘要 ========");
  console.log(
    JSON.stringify(
      {
        trip_total_h2_cny: r.trip_total_h2_cny,
        trip_total_diesel_cny: r.trip_total_diesel_cny,
        save_cny: r.save_cny,
        h2_cost_cny: r.h2_cost_cny,
        diesel_cost_cny: r.diesel_cost_cny,
      },
      null,
      2
    )
  );
}

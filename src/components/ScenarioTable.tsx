import type { ScenarioCompareRow } from '../types'

function formatYuan(n: number): string {
  return `¥${n.toLocaleString('zh-CN', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  })}`
}

export function ScenarioTable({ rows }: { rows: ScenarioCompareRow[] }) {
  return (
    <div style={{ overflowX: "auto" }}>
      <table className="compare-table">
        <thead>
          <tr>
            <th>方案</th>
            <th>车型</th>
            <th>路线</th>
            <th>载重</th>
            <th>单趟氢耗</th>
            <th>单趟费用</th>
            <th>周期氢能</th>
            <th>周期柴油</th>
            <th>节省</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => {
            const trip = r.tripTotalH2 ?? r.h2CostPeriod / Math.max(r.tripCount, 1)
            return (
              <tr key={r.scenarioId} className={r.scenarioId === "current" ? "highlight" : undefined}>
                <td>{r.label}</td>
                <td>{r.vehicleName}</td>
                <td>{r.routeName}</td>
                <td>{r.payloadTons}</td>
                <td>{r.h2KgPerTrip.toFixed(2)}</td>
                <td>{formatYuan(trip)}</td>
                <td>{formatYuan(r.h2CostPeriod)}</td>
                <td>{formatYuan(r.dieselCostPeriod)}</td>
                <td>
                  {formatYuan(r.savingsPeriod)}
                  <span style={{ color: "var(--muted)", marginLeft: 4 }}>
                    ({(r.savingsRatio * 100).toFixed(0)}%)
                  </span>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

export { ScenarioTable as MultiCompare }

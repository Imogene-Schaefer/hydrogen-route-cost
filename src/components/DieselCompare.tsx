import type { TripCostViewModel } from '../types'

function formatYuan(n: number): string {
  return `¥${n.toLocaleString('zh-CN', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}`
}

export function DieselCompare({ result }: { result: TripCostViewModel }) {
  const h2 = result.totalCostPerTrip
  const diesel = result.dieselTotalPerTrip
  const max = Math.max(h2, diesel, 1)
  return (
    <div>
      <div className="bar-list">
        <div className="bar-row">
          <div>氢能全费用</div>
          <div className="bar-track">
            <div className="bar-fill" style={{ width: `${(h2 / max) * 100}%` }} />
          </div>
          <div style={{ textAlign: 'right', fontWeight: 600 }}>{formatYuan(h2)}</div>
        </div>
        <div className="bar-row">
          <div>柴油全费用</div>
          <div className="bar-track">
            <div className="bar-fill alt" style={{ width: `${(diesel / max) * 100}%` }} />
          </div>
          <div style={{ textAlign: 'right', fontWeight: 600 }}>{formatYuan(diesel)}</div>
        </div>
      </div>
      <p className="subtitle" style={{ marginTop: 12 }}>
        单趟节省 {formatYuan(result.savingsPerTrip)}（{(result.savingsRatio * 100).toFixed(1)}%）· 燃料氢{' '}
        {formatYuan(result.h2CostPerTrip)} / 柴 {formatYuan(result.dieselFuelCostPerTrip)}
      </p>
    </div>
  )
}

import type { CostBreakdownItem } from '../types'
function formatYuan(n: number) {
  return `¥${n.toLocaleString('zh-CN', { maximumFractionDigits: 0 })}`
}
export function CostBreakdown({ items, total }: { items: CostBreakdownItem[]; total: number }) {
  const max = Math.max(...items.map((i) => i.amountYuan), 1)
  return (
    <div className="bar-list">
      {items.map((item) => (
        <div key={item.key} className="bar-row">
          <div>
            <div>{item.label}</div>
            {item.note && <div style={{ fontSize: '0.72rem', color: 'var(--muted)' }}>{item.note}</div>}
          </div>
          <div className="bar-track"><div className="bar-fill" style={{ width: `${(item.amountYuan / max) * 100}%` }} /></div>
          <div style={{ textAlign: 'right', fontWeight: 600 }}>{formatYuan(item.amountYuan)}</div>
        </div>
      ))}
      <div className="bar-row" style={{ marginTop: 4 }}>
        <strong>单趟合计</strong><div />
        <strong style={{ textAlign: 'right', color: 'var(--teal-800)' }}>{formatYuan(total)}</strong>
      </div>
    </div>
  )
}

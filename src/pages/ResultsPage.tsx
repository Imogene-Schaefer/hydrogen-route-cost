/**
 * Results — full-cost V1.1 freeze (sample B: 1796 / 1925.2 / +129.2)
 */
import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { buildScenarioComparisons, calculateFromSelection } from '../api/adapters'
import { CostBreakdown } from '../components/CostBreakdown'
import { DieselCompare } from '../components/DieselCompare'
import { ExportBar } from '../components/ExportBar'
import { ScenarioTable } from '../components/ScenarioTable'
import { useWizard } from '../components/WizardContext'

function formatYuan(n: number): string {
  return `¥${n.toLocaleString('zh-CN', { minimumFractionDigits: n % 1 === 0 ? 0 : 1, maximumFractionDigits: 1 })}`
}

export function ResultsPage() {
  const navigate = useNavigate()
  const wizard = useWizard()
  const ready = wizard.canGoResults ?? wizard.canGoResults
  const sel = (wizard.toInput ?? wizard.toInput)()
  const result = useMemo(() => {
    if (!ready || !sel) return null
    try { return calculateFromSelection(sel) } catch { return null }
  }, [sel, ready])
  const scenarios = useMemo(() => {
    if (!ready || !sel) return []
    try { return buildScenarioComparisons(sel) } catch { return [] }
  }, [sel, ready])
  if (!ready || !result) {
    return (
      <section className="card">
        <h2>测算结果</h2>
        <p className="subtitle">条件不完整，请先完成向导步骤。</p>
        <div className="actions">
          <button type="button" className="btn btn-primary" onClick={() => navigate('/vehicle')}>返回选车型</button>
        </div>
      </section>
    )
  }
  const perKm = result.distanceKm > 0 ? result.totalCostPerTrip / result.distanceKm : 0
  return (
    <div id="print-root" className="printSheet result-page">
      <ExportBar onBack={() => navigate('/params')} />
      <section className="card">
        <h2>测算结果</h2>
        <p className="subtitle">
          {result.vehicleName} · {result.routeName} · {result.distanceKm} km · 载重 {result.input.payloadTons} t · {result.input.tripCount} 趟 · 氢价 ¥{result.h2PricePerKg}/kg（默认补贴 B · 全费用）
        </p>
        <div className="kpi-grid">
          <div className="kpi"><div className="label">单趟氢能总成本</div><div className="value">{formatYuan(result.totalCostPerTrip)}</div><div className="sub">约 {perKm.toFixed(2)} ¥/km · 全费用</div></div>
          <div className="kpi alt"><div className="label">单趟柴油对比</div><div className="value">{formatYuan(result.dieselTotalPerTrip)}</div><div className="sub">燃料+路桥+人工+维保</div></div>
          <div className="kpi good"><div className="label">单趟节省</div><div className="value">{formatYuan(result.savingsPerTrip)}</div><div className="sub">{(result.savingsRatio * 100).toFixed(1)}%</div></div>
          <div className="kpi"><div className="label">周期氢能总成本</div><div className="value">{formatYuan(result.totalCostPeriod)}</div><div className="sub">氢耗 {result.h2KgPerTrip.toFixed(2)} kg · 燃料 {formatYuan(result.h2CostPerTrip)}</div></div>
        </div>
      </section>
      <section className="card">
        <h2>费用构成（单趟）</h2>
        <p className="subtitle">氢耗 + 通行费 + 司机人工 + 维保(氢)</p>
        <CostBreakdown items={result.breakdown} total={result.totalCostPerTrip} />
      </section>
      <section className="card"><h2>柴油 vs 氢能</h2><DieselCompare result={result} /></section>
      <section className="card"><h2>多方案对比</h2><ScenarioTable rows={scenarios} /></section>
      <section className="card">
        <details className="assumptions" open>
          <summary>假设与口径</summary>
          <ul>{result.footnotes.map((f: string) => <li key={f}>{f}</li>)}</ul>
        </details>
        <p className="note">{result.formulaNote}</p>
      </section>
    </div>
  )
}
export { ResultsPage as ResultPage }

/**
 * OWNER: fuel-golden-lock-v1
 */
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useWizard } from '../components/WizardContext'
import {
  H2_PRICE_PER_KG,
  H2_PRICE_SUBSIDY_PER_KG,
  getRoute,
  getVehicle,
} from '../data/mock'

export function StepParams() {
  const navigate = useNavigate()
  const {
    vehicleId,
    routeId,
    payloadTons,
    tripCount,
    h2PricePerKg,
    customMileage,
    setPayloadTons,
    setTripCount,
    setH2PricePerKg,
    setCustomMileage,
    canGoParams,
    canGoResults,
  } = useWizard()

  const vehicle = vehicleId ? getVehicle(vehicleId) : undefined
  const route = routeId ? getRoute(routeId) : undefined
  const [showCustom, setShowCustom] = useState(customMileage != null)

  useEffect(() => {
    if (!canGoParams) {
      navigate(vehicleId ? '/route' : '/vehicle', { replace: true })
    }
  }, [canGoParams, vehicleId, navigate])

  if (!canGoParams) return null

  const ratedPayload = vehicle ? vehicle.ratedLoadTons * 0.5 : undefined
  const overRated = ratedPayload != null && payloadTons > ratedPayload
  const effectiveKm =
    customMileage != null && customMileage > 0 ? customMileage : route?.distanceKm

  return (
    <section className="card">
      <h2>测算参数</h2>
      <p className="subtitle">氢价、载重、趟数；可选自定义里程</p>
      <div className="note" style={{ marginBottom: 16 }}>
        <div>
          车型：<strong>{vehicle?.name ?? '—'}</strong>
          {vehicle ? `（GVW ${vehicle.ratedLoadTons} t · 额定占位 ${ratedPayload} t）` : ''}
        </div>
        <div>
          路线：<strong>{route?.name ?? '—'}</strong>
          {route ? ` · 单程 ${route.distanceKm} km` : ''}
          {customMileage != null ? ` · 测算用 ${customMileage} km（自定义）` : ''}
        </div>
      </div>

      <div className="field" style={{ marginBottom: 16 }}>
        <label>氢价（元/kg）</label>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 6 }}>
          <button
            type="button"
            className={`btn ${h2PricePerKg === H2_PRICE_SUBSIDY_PER_KG ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => setH2PricePerKg(H2_PRICE_SUBSIDY_PER_KG)}
          >
            补贴 {H2_PRICE_SUBSIDY_PER_KG}
          </button>
          <button
            type="button"
            className={`btn ${h2PricePerKg === H2_PRICE_PER_KG ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => setH2PricePerKg(H2_PRICE_PER_KG)}
          >
            枪口 {H2_PRICE_PER_KG}
          </button>
        </div>
        <div className="hint">演示默认补贴 30；切换 45 对齐枪口基准金标。</div>
      </div>

      <div className="form-row">
        <div className="field">
          <label htmlFor="payload">载重（吨）</label>
          <input
            id="payload"
            type="number"
            min={0}
            step={0.05}
            value={payloadTons}
            onChange={(e) => setPayloadTons(Number(e.target.value) || 0)}
          />
          <div className="hint">
            建议 0 – {ratedPayload ?? '额定'} t（默认 22.05）
            {overRated ? '；已超过额定占位，将截断。' : '。'}
          </div>
        </div>
        <div className="field">
          <label htmlFor="trips">趟数</label>
          <input
            id="trips"
            type="number"
            min={1}
            step={1}
            value={tripCount}
            onChange={(e) =>
              setTripCount(Math.max(1, Math.floor(Number(e.target.value) || 1)))
            }
          />
          <div className="hint">周期 = 趟数 × 单程费用；未区分空载回程。</div>
        </div>
      </div>

      <div className="custom-mileage">
        {!showCustom ? (
          <button type="button" className="btn btn-ghost" onClick={() => setShowCustom(true)}>
            自定义里程（可选）
          </button>
        ) : (
          <div className="field" style={{ marginTop: 12 }}>
            <label htmlFor="customKm">自定义单程里程（km）</label>
            <input
              id="customKm"
              type="number"
              min={1}
              step={1}
              placeholder={String(route?.distanceKm ?? '')}
              value={customMileage ?? ''}
              onChange={(e) => {
                const v = Number(e.target.value)
                setCustomMileage(v > 0 ? v : null)
              }}
            />
            <div className="hint">
              覆盖路线库里程；当前有效 {effectiveKm ?? '—'} km。{' '}
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => {
                  setCustomMileage(null)
                  setShowCustom(false)
                }}
              >
                清除自定义
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="actions">
        <button type="button" className="btn btn-ghost" onClick={() => navigate('/route')}>
          ← 上一步
        </button>
        <button
          type="button"
          className="btn btn-primary"
          disabled={!canGoResults}
          onClick={() => navigate('/result')}
        >
          开始测算
        </button>
      </div>
    </section>
  )
}

export { StepParams as ParamsPage }

import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useWizard } from '../components/WizardContext'
import { getVehicle, routes } from '../data/mock'

export function StepRoute() {
  const navigate = useNavigate()
  const { vehicleId, routeId, setRouteId, canGoParams } = useWizard()
  const vehicle = vehicleId ? getVehicle(vehicleId) : undefined
  const selected = routes.find((r) => r.id === routeId)
  const visibleRoutes = useMemo(() => {
    if (!vehicle) return routes
    const allow = new Set(vehicle.applicableRouteIds ?? [])
    if (!allow.size) return routes
    return [...routes.filter((r) => allow.has(r.id)), ...routes.filter((r) => !allow.has(r.id))]
  }, [vehicle])
  return (
    <section className="card">
      <h2>选择路线</h2>
      <p className="subtitle">{vehicle ? `当前车型：${vehicle.name}` : ''} · 默认济青干线</p>
      <div className="grid-2">
        {visibleRoutes.map((r) => (
          <button key={r.id} type="button"
            className={`select-card${routeId === r.id ? ' selected' : ''}`}
            onClick={() => setRouteId(r.id)}>
            <h3>{r.name}</h3>
            <div className="meta">
              <span className="tag teal">{r.terrain}</span>
              <span className="tag">{r.distanceKm} km</span>
              {r.tripsPerDay != null && <span className="tag">建议日趟 {r.tripsPerDay}</span>}
              {r.loadFactor != null && <span className="tag">装载率 {r.loadFactor}</span>}
            </div>
            <p>{r.origin} → {r.destination} · {r.description}</p>
          </button>
        ))}
      </div>
      {selected && (
        <p className="note" style={{ marginTop: 16 }}>
          已选：<strong>{selected.name}</strong> · 单程 {selected.distanceKm} km
        </p>
      )}
      <div className="actions">
        <button type="button" className="btn btn-ghost" onClick={() => navigate('/vehicle')}>← 上一步</button>
        <button type="button" className="btn btn-primary" disabled={!canGoParams} onClick={() => navigate('/params')}>
          下一步：参数 →
        </button>
      </div>
    </section>
  )
}
export { StepRoute as RoutePage }

import { useNavigate } from 'react-router-dom'
import { useWizard } from '../components/WizardContext'
import { vehicles } from '../data/mock'

export function StepVehicle() {
  const navigate = useNavigate()
  const { vehicleId, setVehicleId, canGoRoute } = useWizard()
  const selected = vehicles.find((v) => v.id === vehicleId)
  return (
    <section className="card">
      <h2>选择车型</h2>
      <p className="subtitle">海珀特 V1 · 默认 H49</p>
      <div className="grid-3">
        {vehicles.map((v) => (
          <button key={v.id} type="button"
            className={`select-card${vehicleId === v.id ? ' selected' : ''}`}
            onClick={() => setVehicleId(v.id)}>
            <h3>{v.name}</h3>
            <div className="meta">
              <span className="tag teal">{v.category}</span>
              <span className="tag">额定 {v.ratedLoadTons} t</span>
              <span className="tag">氢耗 {v.h2KgPer100km} kg/100km</span>
              <span className="tag">柴油对标 {v.dieselLPer100km} L</span>
              <span className="tag">{v.tankCapacityKg != null ? `储氢 ${v.tankCapacityKg} kg` : '储氢未知'}</span>
            </div>
            <p>{v.description}</p>
            {v.tankCapacityNote && <p className="caption-note">{v.tankCapacityNote}</p>}
          </button>
        ))}
      </div>
      {selected && (
        <p className="note" style={{ marginTop: 16 }}>
          已选：<strong>{selected.name}</strong> · 对标柴油 {selected.dieselLPer100km} L/100km
          {selected.id === 'hypert_h49' ? ' · 储氢 71 kg（反推）' : ''}
        </p>
      )}
      <div className="actions">
        <button type="button" className="btn btn-primary" disabled={!canGoRoute} onClick={() => navigate('/route')}>
          下一步：选路线 →
        </button>
      </div>
    </section>
  )
}
export { StepVehicle as VehiclePage }

import { Outlet, useLocation } from 'react-router-dom'

const STEPS = [
  { path: '/vehicle', label: '选择车型' },
  { path: '/route', label: '选择路线' },
  { path: '/params', label: '载重与趟数' },
]

export function AppLayout() {
  const { pathname } = useLocation()
  const idx = STEPS.findIndex((s) => s.path === pathname)
  const isResults = pathname === '/result' || pathname === '/results'

  return (
    <div className="app-shell">
      <header className="app-header no-print">
        <div className="brand">
          <div className="brand-mark">H₂</div>
          <div>
            <h1>氢线路费用测算</h1>
            <p>海珀特 · 新线路氢耗与成本演示 · T05</p>
          </div>
        </div>
        <span className="badge-mock">演示数据 · V1</span>
      </header>

      {!isResults && (
        <nav className="steps no-print" aria-label="流程步骤">
          {STEPS.map((s, i) => {
            const active = i === idx
            const done = idx > i
            return (
              <div
                key={s.path}
                className={`step-pill${active ? ' active' : ''}${done ? ' done' : ''}`}
              >
                <span className="step-num">{i + 1}</span>
                {s.label}
              </div>
            )
          })}
        </nav>
      )}

      <Outlet />

      <p className="footer-tip no-print">
        本工具为黑客松可点击原型；消耗与价格为模型估算，正式报价请以运营与建模结果为准。
      </p>
    </div>
  )
}

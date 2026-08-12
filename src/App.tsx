import { Navigate, Route, Routes } from 'react-router-dom'
import { WizardProvider } from './components/WizardContext'
import { AppLayout } from './components/AppLayout'
import { StepVehicle } from './pages/StepVehicle'
import { StepRoute } from './pages/StepRoute'
import { StepParams } from './pages/StepParams'
import { ResultsPage } from './pages/ResultsPage'

export default function App() {
  return (
    <WizardProvider>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<Navigate to="/vehicle" replace />} />
          <Route path="/vehicle" element={<StepVehicle />} />
          <Route path="/route" element={<StepRoute />} />
          <Route path="/params" element={<StepParams />} />
          <Route path="/result" element={<ResultsPage />} />
          <Route path="/results" element={<Navigate to="/result" replace />} />
        </Route>
      </Routes>
    </WizardProvider>
  )
}

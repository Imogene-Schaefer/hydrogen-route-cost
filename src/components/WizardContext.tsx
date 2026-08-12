import {
  createContext, useCallback, useContext, useMemo, useState, type ReactNode,
} from 'react'
import {
  DEFAULT_DEMO,
  DEFAULT_ROUTE_ID, DEFAULT_VEHICLE_ID, H2_PRICE_SUBSIDY_PER_KG,
  defaultPayloadTons, defaultTripCount, getRoute,
} from '../data/mock'
import type { SelectionInput } from '../types'

interface WizardState {
  vehicleId: string
  routeId: string
  payloadTons: number
  tripCount: number
  h2PricePerKg: number
  customMileage: number | null
}
interface WizardContextValue extends WizardState {
  h2Price: number
  setVehicleId: (id: string) => void
  setRouteId: (id: string) => void
  setPayloadTons: (n: number) => void
  setTripCount: (n: number) => void
  setH2Price: (n: number) => void
  setH2PricePerKg: (n: number) => void
  setCustomMileage: (n: number | null) => void
  canGoRoute: boolean
  canGoParams: boolean
  canGoResults: boolean
  canGoResult: boolean
  toInput: () => SelectionInput | null
  toSelection: () => SelectionInput | null
}
const WizardContext = createContext<WizardContextValue | null>(null)
const defaults: WizardState = {
  vehicleId: DEFAULT_DEMO.vehicleId,
  routeId: DEFAULT_DEMO.routeId,
  payloadTons: defaultPayloadTons(DEFAULT_VEHICLE_ID, DEFAULT_ROUTE_ID),
  tripCount: defaultTripCount(DEFAULT_ROUTE_ID),
  h2PricePerKg: H2_PRICE_SUBSIDY_PER_KG,
  customMileage: null,
}
export function WizardProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<WizardState>(defaults)
  const setVehicleId = useCallback((id: string) => {
    setState((s) => ({ ...s, vehicleId: id, payloadTons: defaultPayloadTons(id, s.routeId) || s.payloadTons }))
  }, [])
  const setRouteId = useCallback((id: string) => {
    setState((s) => {
      const route = getRoute(id)
      return {
        ...s, routeId: id,
        payloadTons: defaultPayloadTons(s.vehicleId, id) || s.payloadTons,
        tripCount: Math.max(1, Math.round(route?.tripsPerDay ?? s.tripCount)),
        customMileage: null,
      }
    })
  }, [])
  const setPayloadTons = useCallback((n: number) => setState((s) => ({ ...s, payloadTons: n })), [])
  const setTripCount = useCallback((n: number) => setState((s) => ({ ...s, tripCount: n })), [])
  const setH2PricePerKg = useCallback((n: number) => setState((s) => ({ ...s, h2PricePerKg: n })), [])
  const setCustomMileage = useCallback((n: number | null) => setState((s) => ({ ...s, customMileage: n })), [])
  const value = useMemo<WizardContextValue>(() => {
    const canGoRoute = !!state.vehicleId
    const canGoParams = !!state.vehicleId && !!state.routeId
    const canGoResults = canGoParams && state.payloadTons >= 0 && state.tripCount >= 1
    const toInput = (): SelectionInput | null => {
      if (!state.vehicleId || !state.routeId) return null
      return {
        vehicleId: state.vehicleId, routeId: state.routeId,
        payloadTons: state.payloadTons, tripCount: state.tripCount,
        h2Price: state.h2PricePerKg, h2PricePerKg: state.h2PricePerKg,
        customMileage: state.customMileage, customDistanceKm: state.customMileage,
      }
    }
    return {
      ...state, h2Price: state.h2PricePerKg,
      setVehicleId, setRouteId, setPayloadTons, setTripCount,
      setH2Price: setH2PricePerKg, setH2PricePerKg, setCustomMileage,
      canGoRoute, canGoParams, canGoResults, canGoResult: canGoResults,
      toInput, toSelection: toInput,
    }
  }, [state, setVehicleId, setRouteId, setPayloadTons, setTripCount, setH2PricePerKg, setCustomMileage])
  return <WizardContext.Provider value={value}>{children}</WizardContext.Provider>
}
export function useWizard(): WizardContextValue {
  const ctx = useContext(WizardContext)
  if (!ctx) throw new Error('useWizard must be used within WizardProvider')
  return ctx
}

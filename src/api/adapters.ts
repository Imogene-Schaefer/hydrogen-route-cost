export {
  selectionToTripInput,
  calculateFromSelection,
  calculateTripCost,
  buildScenarioComparisons,
  toViewModel,
  DEFAULT_DEMO,
} from './calculate'
export { compareScenarios, calculateTripCostCore } from './tripCostEngine'
export type { TripCostInput, TripCostResult, TripCostViewModel } from './calculate'
export type { SelectionInput, ScenarioCompareRow } from '../types'
export {
  defaultPayloadTons,
  defaultTripCount,
  ratedPayloadTons,
  fullCostAdders,
} from '../data/mock'

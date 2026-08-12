/** UI entry - full-cost demo B via tripCostEngine */
export {
  calculateTripCost,
  calculateFromSelection,
  buildScenarioComparisons,
  selectionToTripInput,
  buildEngineInput,
  DEFAULT_DEMO,
  calculateTripCost as calculateTripCostModel,
  selectionToTripInput as buildTripInputFromSelection,
  calculateFromSelection as toViewModel,
} from './tripCostEngine'
export type {
  TripCostInput,
  TripCostResult,
  TripCostViewModel,
  SelectionInput,
  ScenarioCompareRow,
} from './tripCostEngine'

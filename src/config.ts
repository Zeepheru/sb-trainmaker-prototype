import type { LayoutOptions, Parameter, ParameterName, SeatingType, SectionConfig, TrainConfig } from "./types.ts";

// Distances are in metres; standing density is in passengers per square metre. Ranges and modelling assumptions live here.
export const PARAMETERS = {
  length: { label: "Car length", min: 12, max: 30, step: 0.1, coarseStep: 1, default: 20, unit: "m" },
  width: { label: "Car width", min: 2.2, max: 3.6, step: 0.05, coarseStep: 0.2, default: 2.8, unit: "m" },
  height: {
    label: "External height",
    min: 2.8,
    max: 4.5,
    step: 0.01,
    coarseStep: 0.1,
    default: 3.6,
    unit: "m",
  },
  doorCount: { label: "Doors per side", min: 2, max: 6, step: 1, coarseStep: 2, default: 3, unit: "" },
  doorOffset: {
    label: "End door offset",
    min: 0.5,
    max: 3,
    step: 0.05,
    coarseStep: 0.2,
    default: 1.5,
    unit: "m",
  },
  doorWidth: { label: "Door width", min: 0.8, max: 2, step: 0.05, coarseStep: 0.2, default: 1.4, unit: "m" },
  endLength: {
    label: "End occupied length",
    min: 0,
    max: 2.9,
    step: 0.05,
    coarseStep: 0.2,
    default: 0,
    unit: "m",
  },
  gangwayWidth: {
    label: "Gangway width",
    min: 0.5,
    max: 2.4,
    step: 0.05,
    coarseStep: 0.2,
    default: 1,
    unit: "m",
  },
  seatWidth: {
    label: "Seat width",
    min: 0.4,
    max: 0.6,
    step: 0.01,
    coarseStep: 0.05,
    default: 0.45,
    unit: "m",
  },
  seatPitch: {
    label: "Seat pitch",
    min: 0.65,
    max: 1.2,
    step: 0.01,
    coarseStep: 0.05,
    default: 0.8,
    unit: "m",
  },
  aisleWidth: {
    label: "Minimum aisle width",
    min: 0.4,
    max: 1.2,
    step: 0.05,
    coarseStep: 0.1,
    default: 0.6,
    unit: "m",
  },
  standingDensity: {
    label: "Standing density",
    min: 3,
    max: 8,
    step: 1,
    coarseStep: 2,
    default: 4,
    unit: "pax/m²",
  },
  occupiedWidth: {
    label: "Occupied width",
    min: 0.3,
    max: 2.4,
    step: 0.05,
    coarseStep: 0.2,
    default: 0.8,
    unit: "m",
  },
  seatsPerRow: { label: "Seats per row", min: 1, max: 3, step: 1, coarseStep: 2, default: 2, unit: "" },
} satisfies Record<ParameterName, Parameter>;
export const ASSUMPTIONS = {
  wall: 0.1, // wall thicknesss
  seatDepth: 0.5,
  minSection: 0.3,
  boxGap: 0.6,
  minStandingLength: 0.25, // lengthwise seat-bank gaps must exceed this to count as standing
  seatEdgeClearance: 0.25, // clearance beyond the exposed front edge of a seating bank
};
export const SEATING_TYPES = {
  empty: "Empty (standing)",
  occupied: "Occupied (e.g. toilet)",
  longitudinal: "Longitudinal",
  transverse: "Transverse (same direction)",
  box: "Transverse (box)",
} satisfies Record<SeatingType, string>;
export const DEFAULT_SECTION: SectionConfig = {
  type: "longitudinal",
  seatsPerRow: PARAMETERS.seatsPerRow.default,
  occupiedWidth: PARAMETERS.occupiedWidth.default,
};
function defaultValues<K extends string>(parameters: Record<K, Parameter>): Record<K, number> {
  return Object.fromEntries((Object.keys(parameters) as K[]).map((key) => [key, parameters[key].default])) as Record<
    K,
    number
  >;
}
const { seatsPerRow: _seatsPerRow, occupiedWidth: _occupiedWidth, ...trainParameters } = PARAMETERS;
export const DEFAULTS: TrainConfig = defaultValues(trainParameters);
export const DEFAULT_OPTIONS: LayoutOptions = {
  standingAllowed: true,
  showStanding: true,
  showGangways: false,
};

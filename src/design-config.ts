import { ASSUMPTIONS } from "./config.ts";
import type { CarType, DeckMode, Design, GlobalConfig } from "./design.ts";
import type { Parameter } from "./types.ts";

export const GEOMETRY = {
  wall: ASSUMPTIONS.wall,
  externalFloor: 0.1, // Structure beneath the lowest interior floor.
  internalFloor: 0.1, // Structure between passenger decks.
  roof: 0.08,
  minMidFloor: 0.7,
  minLowerFloor: 0.2,
  minCabin: 1.8,
  minCabWidth: 0.8,
  minCabLength: 1,
  minEndDeck: 1,
  minDeck: 1,
  minDoorBay: 0.3,
  stairSlope: 0.8,
  minStairRun: 0.6,
};

export function wheelGeometry(diameter = 650) {
  return {
    radius: diameter / 2000,
    treadWidth: 0.13,
    flangeWidth: 0.05,
    flangeDepth: 0.05,
  };
}

const number = (
  label: string,
  min: number,
  max: number,
  step: number,
  value: number,
  unit = "m",
  coarseStep = step === 0.05 ? 0.2 : step * 5,
): Parameter => ({ label, min, max, step, default: value, unit, coarseStep });
export const DESIGN_PARAMETERS = {
  width: number("Car width", 2.2, 3.6, 0.05, 2.8),
  interCarGap: number("Inter-car gap", 0, 1, 0.05, 0.3),
  maxHeight: number("Maximum external height", 2.5, 8, 0.01, 5.5, "m", 0.1),
  midFloorHeight: number("Mid floor height", GEOMETRY.minMidFloor, 1.6, 0.01, 1.1, "m", 0.1),
  lowerFloorHeight: number("Lower floor height", GEOMETRY.minLowerFloor, 1, 0.01, 0.35, "m", 0.1),
  cabinHeight: number("Default cabin height", GEOMETRY.minCabin, 3, 0.01, 2, "m", 0.1),
  gauge: number("Rail gauge", 600, 1800, 1, 1435, "mm", 100),
  doorWidth: number("Door width", 0.8, 2, 0.05, 1.4),
  aisleWidth: number("Minimum aisle width", 0.4, 1.2, 0.05, 0.6),
  gangwayWidth: number("Gangway width", 0.5, 2.4, 0.05, 1),
  seatWidth: number("Seat width", 0.4, 0.6, 0.01, 0.45),
  seatPitch: number("Seat pitch", 0.65, 1.2, 0.01, 0.8),
  standingDensity: number("Standing density", 3, 8, 1, 4, "pax/m²", 2),
  minSets: number("Minimum sets per train", 1, 20, 1, 1, "", 2),
  maxSets: number("Maximum sets per train", 1, 20, 1, 3, "", 2),
  maxSpeed: number("Maximum speed", 10, 350, 1, 90, "km/h", 10),
  a0: number("Initial acceleration (a₀)", 0.1, 4, 0.01, 1.12, "m/s²", 0.1),
  a1: number("Plateau acceleration (a₁)", 0.1, 4, 0.01, 1.12, "m/s²", 0.1),
  v1: number("First transition speed (v₁)", 0, 300, 1, 31, "km/h", 10),
  v2: number("Second transition speed (v₂)", 0, 350, 1, 61, "km/h", 10),
  exponent: number("High-speed exponent", 0.1, 4, 0.1, 2, "", 0.5),
  deceleration: number("Uniform deceleration", 0.1, 4, 0.01, 1.34, "m/s²", 0.1),
  carCost: number("Purchase cost per car", 0, 20000000, 10000, 2700000, "$", 100000),
  trainHourlyCost: number("Fixed operating cost per train", 0, 10000, 5, 250, "$/h", 50),
  carHourlyCost: number("Operating cost per car", 0, 2000, 1, 25, "$/h", 10),
  length: number("Car length (incl. gap)", 2, 40, 0.1, 20, "m", 1),
  doorCount: number("Doors per side", 0, 12, 1, 3, "", 2),
  offset: number("Offset", 0, 40, 0.05, 1.5),
  endLength: number("End occupied length", 0, 20, 0.05, 0),
  externalHeight: number("Car external height", 2.5, 8, 0.01, 3.5, "m", 0.1),
};
export const RAIL_GAUGES = [914, 1000, 1067, 1435, 1520, 1600, 1668, 1676];

export const DECK_MODES: Record<DeckMode, string> = {
  uniform: "Uniform deck",
  low: "Partial low floor",
  double: "One double-deck section",
  "double-two": "Two double-deck sections",
  "double-uniform": "Uniform double deck",
  "upper-through": "Through upper deck",
};
export const DECK_MODE_DESCRIPTIONS: Record<DeckMode, string> = {
  uniform: "One continuous deck at the mid floor height, with no internal stairs. Default.",
  low: "Mid-height end decks connected by stairs to a lower central deck.",
  double:
    "One central area with lower and upper decks, connected by stairs to mid-height end decks. Conventional modern double-deck car design.",
  "double-two":
    "Two areas with lower and upper decks, separated by a mid-height deck, with mid-height decks at both ends. Example: RER A trains.",
  "double-uniform":
    "Lower and upper decks run the full car length, with stairs near each end. The lower deck uses the mid floor height over the wheels. Example: Gallery cars (somewhat).",
  "upper-through":
    "An upper deck runs the full car length above a shorter lower deck, connected by stairs. Car ends and gangways are on the upper deck. Example: Superliner, IC2000.",
};
const {
  length: _length,
  doorCount: _doorCount,
  offset: _offset,
  endLength: _endLength,
  externalHeight: _externalHeight,
  ...globalParameters
} = DESIGN_PARAMETERS;
export const DEFAULT_GLOBALS: GlobalConfig = {
  ...(Object.fromEntries(Object.entries(globalParameters).map(([k, p]) => [k, p.default])) as Record<
    keyof typeof globalParameters,
    number
  >),
  uniformLowFloor: false,
  lowerFloorHeight: null,
  standingAllowed: true,
  showStanding: true,
  drivingGangway: false,
  nonDrivingGangway: true,
};
export function newCarType(id = "type-1", name = "Car type 1"): CarType {
  return {
    id,
    name,
    cabinHeights: { lower: { enabled: false, value: null }, upper: { enabled: false, value: null } },
    length: 20,
    symmetric: true,
    mode: "uniform",
    offsets: [2, 2, 2, 2],
    heightMode: "minimum",
    externalHeight: 3.25,
    ends: [
      { length: 0, kind: "occupied", aisle: true, driving: false },
      { length: 0, kind: "occupied", aisle: true, driving: false },
    ],
    doors: { "mid-0": { count: 3, front: 1.5, rear: 1.5 } },
    sections: {},
  };
}
export function newDesign(): Design {
  return {
    notes: "",
    bogies: {
      diameter: 650,
      axles: 2,
      wheelbase: 2,
      mode: "standard",
      alignment: "offset",
      offset: 2.5,
      centerDistance: 14.7,
      frontOffset: 2.5,
      rearOffset: 2.5,
      rearOverride: false,
      rearInitialized: false,
      count: 2,
      articulatedAxles: 2,
    },
    globals: { ...DEFAULT_GLOBALS },
    carTypes: [newCarType()],
    cars: [{ id: "car-1", typeId: "type-1", reversed: false }],
    defaultTypeId: "type-1",
  };
}

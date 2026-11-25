import type { Rectangle, SectionConfig, SectionLayout, Side } from "./types.ts";

export type DeckMode = "uniform" | "low" | "double" | "double-two" | "double-uniform" | "upper-through";
export type DeckLevel = "mid" | "lower" | "upper";
export interface GlobalConfig {
  uniformLowFloor: boolean;
  width: number;
  interCarGap: number;
  maxHeight: number;
  midFloorHeight: number;
  lowerFloorHeight: number | null;
  cabinHeight: number;
  gauge: number; // millimetres
  doorWidth: number;
  aisleWidth: number;
  gangwayWidth: number;
  seatWidth: number;
  seatPitch: number;
  standingDensity: number;
  standingAllowed: boolean;
  showStanding: boolean;
  drivingGangway: boolean;
  nonDrivingGangway: boolean;
  minSets: number;
  maxSets: number;
  maxSpeed: number;
  a0: number;
  a1: number;
  v1: number;
  v2: number;
  exponent: number;
  deceleration: number;
  carCost: number;
  trainHourlyCost: number;
  carHourlyCost: number;
}
export interface CarEnd {
  length: number;
  kind: "occupied" | "cab";
  aisle: boolean;
  driving: boolean;
}
export interface DoorSettings {
  count: number;
  front: number;
  rear: number;
}
export interface CabinHeightOverride {
  enabled: boolean;
  value: number | null;
}
export interface CarType {
  cabinHeights: Record<"lower" | "upper", CabinHeightOverride>;
  id: string;
  name: string;
  length: number;
  symmetric: boolean;
  mode: DeckMode;
  offsets: number[];
  heightMode: "minimum" | "maximum" | "custom";
  externalHeight: number;
  ends: [CarEnd, CarEnd];
  doors: Record<string, DoorSettings>;
  sections: Record<string, SectionConfig>;
}
export interface CarInstance {
  id: string;
  typeId: string;
  reversed: boolean;
}
export interface BogieConfig {
  diameter: number; // millimetres; positions and envelopes use metres
  axles: 1 | 2;
  wheelbase: number;
  mode: "standard" | "jacobs" | "equal";
  alignment: "offset" | "centers";
  offset: number;
  centerDistance: number;
  frontOffset: number;
  rearOffset: number;
  rearOverride: boolean;
  rearInitialized: boolean;
  count: number;
  articulatedAxles: 1 | 2;
}
export interface Design {
  notes: string;
  bogies: BogieConfig;
  globals: GlobalConfig;
  carTypes: CarType[];
  cars: CarInstance[];
  defaultTypeId: string;
}
export interface DesignPreset {
  version: 2;
  name: string;
  invalid: boolean;
  design: Design;
}
export interface DeckSpan {
  cabinHeight: number;
  id: string;
  level: DeckLevel;
  start: number;
  end: number;
  elevation: number;
}
export interface DeckDoor extends Rectangle {
  deckId: string;
  level: DeckLevel;
}
export interface Stair extends Rectangle {
  level: DeckLevel;
  up: boolean;
  turn: boolean;
  front: boolean;
  targetElevation: number;
}
export interface DeckSection extends SectionLayout {
  key: string;
  deckId: string;
  level: DeckLevel;
}
export interface EndLayout extends Rectangle {
  errors: string[];
  index: Side;
  config: CarEnd;
  level: DeckLevel;
  maxLength: number;
  gangway: boolean;
  occupied: Rectangle[];
}
export interface CarLayout {
  physicalLength: number;
  minimumHeight: number;
  height: number;
  decks: DeckSpan[];
  stairs: Stair[];
  blocked: (Rectangle & { level: DeckLevel })[];
  doors: DeckDoor[];
  doorSettings: Record<string, DoorSettings>;
  ends: EndLayout[];
  sections: DeckSection[];
  floorArea: number;
  occupiedArea: number;
  standingArea: number;
  seats: number;
  standingPassengers: number;
  totalPassengers: number;
}

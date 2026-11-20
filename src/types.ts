/** Distances are in metres; areas are in square metres. */
export interface TrainConfig {
  length: number;
  width: number;
  height: number;
  doorCount: number;
  doorOffset: number;
  doorWidth: number;
  endLength: number;
  gangwayWidth: number;
  seatWidth: number;
  seatPitch: number;
  aisleWidth: number;
  standingDensity: number;
}

export type SeatingType = "empty" | "occupied" | "longitudinal" | "transverse" | "box";
export type Side = 0 | 1;
export type Facing = "left" | "right" | "up" | "down";

export interface SectionConfig {
  type: SeatingType;
  seatsPerRow: number;
  occupiedWidth: number;
}

export type ParameterName = keyof TrainConfig | "seatsPerRow" | "occupiedWidth";
export interface Parameter {
  label: string;
  min: number;
  max: number;
  step: number;
  /** Increment used with Shift; omitted values use the regular step. */
  coarseStep?: number;
  default: number;
  unit: string;
}

export interface LayoutOptions {
  standingAllowed: boolean;
  showStanding: boolean;
  showGangways: boolean;
}

export type ConfigLimits = Pick<
  TrainConfig,
  "endLength" | "gangwayWidth" | "aisleWidth" | "doorCount" | "doorOffset" | "doorWidth"
>;

export interface Rectangle {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Seat extends Rectangle {
  facing: Facing;
}

export interface Door {
  x: number;
  width: number;
}

export interface BayLayout {
  sections: [SectionConfig, SectionConfig];
  depths: number[];
  maxSeats: number[];
  maxOccupiedWidths: number[];
  minimumWidth: number;
  start: number;
  end: number;
  center: number;
  width: number;
  offset: number;
}

/** The clear passage in a fixed end region, separate from seating bays. */
export interface EndArea extends Rectangle {
  index: Side;
  center: number;
  gangwayWidth: number;
  carEnd: number;
  standingArea: number;
}

export interface FixedEndArea extends EndArea {
  side: Side;
}

export interface SectionLayout {
  index: number;
  bay: number;
  side: Side;
  maxSeats: number;
  maxOccupiedWidth: number;
  depth: number;
  label: string;
  start: number;
  length: number;
  y: number;
  width: number;
  hitAreas: Rectangle[];
  labelX: number;
  labelY: number;
  config: SectionConfig;
  seats: Seat[];
  occupied: Rectangle[];
  occupiedArea: number;
  standingArea: number;
}

export interface Layout {
  doors: Door[];
  sections: SectionLayout[];
  bays: BayLayout[];
  endAreas: EndArea[];
  fixedOccupied: FixedEndArea[];
  innerWidth: number;
  innerLength: number;
  floorArea: number;
  occupiedArea: number;
  seats: number;
  standingArea: number;
  standingPassengers: number;
  totalPassengers: number;
}

export interface Preset {
  version: 1;
  name: string;
  config: TrainConfig;
  sections: SectionConfig[];
  options: LayoutOptions;
}

export interface ValidatedPreset {
  preset: Preset;
  adjusted: boolean;
}

import { GEOMETRY as A } from "./design-config.ts";
import { subtractRectangles } from "./model.ts";
import type { BogieConfig, CarLayout, Design } from "./design.ts";

const EPS = 1e-7;
const round = (n: number) => Number(n.toFixed(6));
const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));
export const bogieEnvelope = (b: BogieConfig, axles = b.axles) => ({
  width: (axles === 2 ? b.wheelbase : 0) + 1.5 * b.diameter / 1000,
  height: 1.1 * b.diameter / 1000,
});
export function setCarPositions(design: Design) {
  let position = 0;
  return design.cars.map((car, index) => {
    const type = design.carTypes.find(t => t.id === car.typeId)!;
    const slotStart = position;
    position += type.length;
    return { ...car, index, length: type.length - design.globals.interCarGap,
      start: slotStart + design.globals.interCarGap / 2, slotStart, slotEnd: position };
  });
}
export function placementLimits(design: Design) {
  const cars = setCarPositions(design), half = bogieEnvelope(design.bogies).width / 2;
  const shortest = Math.min(...cars.map(c => c.length));
  const offset = (length: number) => ({ min: half, max: length / 2 - half });
  const front = offset(cars[0].length), rear = offset(cars.at(-1)!.length);
  return { standard: offset(shortest), centers: { min: 2 * half, max: shortest - 2 * half },
    front: design.bogies.rearOverride ? front : { min: half, max: Math.min(front.max, rear.max) }, rear };
}
export function normalizeBogies(design: Design) {
  const b = design.bogies;
  if (b.rearOverride) b.rearInitialized = true;
  const value = (n: number, min: number, max: number, step: number) =>
    round(clamp(Math.round(n / step) * step, min, max));
  b.diameter = value(b.diameter, 300, design.globals.uniformLowFloor ? 800 : 1100, 10);
  b.axles = b.axles === 1 ? 1 : 2;
  b.articulatedAxles = b.axles === 1 ? 1 : b.articulatedAxles === 1 ? 1 : 2;
  b.wheelbase = value(b.wheelbase, 1.5 * b.diameter / 1000, 5, 0.05);
  b.count = value(b.count, 2, 2 * design.cars.length, 1);
  for (const key of ["offset", "centerDistance", "frontOffset", "rearOffset"] as const)
    b[key] = round(clamp(b[key], 0, 8000));
  if (b.mode === "jacobs" && design.cars.length === 1) {
    b.mode = "standard";
    b.alignment = "offset";
    b.offset = b.frontOffset;
  }
}
export function editBogies(before: Design, patch: Partial<BogieConfig>): Design {
  const next = structuredClone(before), b = next.bogies;
  if (patch.axles === 1 && b.mode === "jacobs" && b.articulatedAxles === 2) return before;
  if (patch.mode === "jacobs" && before.cars.length === 1) return before;
  if (patch.alignment && patch.alignment !== b.alignment) {
    const lengths = setCarPositions(before).map(c => c.length);
    if (patch.alignment === "centers") patch = { ...patch, centerDistance: Math.min(...lengths) - 2 * b.offset };
    else patch = { ...patch, offset: (Math.max(...lengths) - b.centerDistance) / 2 };
  }
  if (patch.rearOverride && !b.rearInitialized) {
    patch = { ...patch, rearOffset: patch.rearOffset ?? b.frontOffset, rearInitialized: true };
  }
  if (patch.rearOffset !== undefined) patch = { ...patch, rearInitialized: true };
  Object.assign(b, patch);
  if (patch.diameter !== undefined && b.axles === 2)
    b.diameter = Math.min(b.diameter, Math.floor(b.wheelbase / 1.5 * 1000 / 10) * 10);
  normalizeBogies(next);
  const limits = placementLimits(next);
  const bounds = { offset: limits.standard, centerDistance: limits.centers,
    frontOffset: limits.front, rearOffset: limits.rear };
  for (const key of Object.keys(bounds) as (keyof typeof bounds)[]) {
    if (patch[key] === undefined && !(key === "rearOffset" && patch.rearOverride)) continue;
    const { min, max } = bounds[key];
    // An impossible range remains editable: preserve numeric input for diagnosis.
    if (max >= min) b[key] = round(clamp(b[key], min, max));
  }
  return next;
}
export interface PlacedBogie {
  id: string;
  x: number;
  axles: 1 | 2;
  articulated: boolean;
  width: number;
  height: number;
  errors: string[];
}
export interface BogieLimit { x: number; width: number; height: number; invalid: boolean }
export interface BogieReport {
  bogies: PlacedBogie[];
  errors: string[];
  typeEnvelopes: Record<string, BogieLimit[]>;
  carEnvelopes: Record<string, BogieLimit[]>;
  aisleError: boolean;
  length: number;
}
export function calculateBogies(design: Design, layouts: Record<string, CarLayout>): BogieReport {
  const g = design.globals, b = design.bogies, cars = setCarPositions(design);
  const gauge = g.gauge / 1000; // Geometry uses metres; configuration uses millimetres.
  const bogies: PlacedBogie[] = [];
  const add = (x: number, axles = b.axles, articulated = false) => {
    bogies.push({ id: `Bogie ${bogies.length + 1}`, x, axles, articulated,
      ...bogieEnvelope(b, axles), errors: [] });
  };
  const rear = b.rearOverride ? b.rearOffset : b.frontOffset;
  if (b.mode === "standard") {
    for (const car of cars) {
      const offset = b.alignment === "offset" ? b.offset : (car.length - b.centerDistance) / 2;
      add(car.start + offset);
      add(car.start + car.length - offset);
    }
  } else if (b.mode === "jacobs") {
    add(cars[0].start + b.frontOffset);
    for (const car of cars.slice(0, -1)) add(car.slotEnd, b.articulatedAxles, true);
    add(cars.at(-1)!.start + cars.at(-1)!.length - rear);
  } else {
    const start = cars[0].start + b.frontOffset;
    const end = cars.at(-1)!.start + cars.at(-1)!.length - rear;
    for (let i = 0; i < b.count; i++) add(start + (end - start) * i / (b.count - 1));
  }
  const aisleError = g.uniformLowFloor && gauge - 0.4 < g.aisleWidth - EPS;
  const error = (bogie: PlacedBogie, text: string) => {
    if (!bogie.errors.includes(text)) bogie.errors.push(text);
  };
  const intersection = (bogie: PlacedBogie, car: typeof cars[number]) => ({
    start: Math.max(car.start, bogie.x - bogie.width / 2),
    end: Math.min(car.start + car.length, bogie.x + bogie.width / 2),
  });
  const minX = cars[0].start, maxX = cars.at(-1)!.start + cars.at(-1)!.length;
  for (const bogie of bogies) {
    if (bogie.x - bogie.width / 2 < minX - EPS || bogie.x + bogie.width / 2 > maxX + EPS)
      error(bogie, "constraint envelope extends beyond the set's physical ends.");
    for (const car of cars) {
      const hit = intersection(bogie, car);
      if (hit.end - hit.start <= EPS) continue;
      const layout = layouts[car.typeId];
      const a = car.reversed ? car.length - (hit.end - car.start) : hit.start - car.start;
      const z = car.reversed ? car.length - (hit.start - car.start) : hit.end - car.start;
      const label = `Car ${car.index + 1}`;
      if (g.uniformLowFloor) {
        const sideWidth = Math.min((g.width - gauge) / 2 + 0.2,
          aisleError ? (g.width - g.aisleWidth) / 2 : Infinity);
        const x = Math.max(A.wall, a), end = Math.min(car.length - A.wall, z);
        const required = [A.wall, g.width - sideWidth].map(y => ({ x, y,
          width: Math.max(0, end - x), height: Math.max(0, sideWidth - A.wall) }));
        const allowed = [
          ...layout.sections.filter(s => s.config.type === "transverse" || s.config.type === "occupied").flatMap(s => s.occupied),
          ...layout.ends.flatMap(e => e.occupied),
        ];
        if (subtractRectangles(required, allowed).some(r => r.width * r.height > EPS))
          error(bogie, `${label}: wheel envelopes require complete transverse seating or occupied-area coverage on both sides.`);
      } else {
        const supports = layout.decks.filter(d => d.level !== "upper" && Math.abs(d.elevation - g.midFloorHeight) < EPS)
          .map(d => ({ start: d.start <= A.wall + EPS ? 0 : d.start,
            end: d.end >= car.length - A.wall - EPS ? car.length : d.end }));
        const covered = supports.reduce((sum, d) => sum + Math.max(0, Math.min(z, d.end) - Math.max(a, d.start)), 0);
        if (covered < z - a - EPS) error(bogie, `${label}: constraint envelope is not entirely below a deck at mid-floor elevation.`);
        if (bogie.height > g.midFloorHeight - A.externalFloor + EPS)
          error(bogie, `${label}: wheel clearance intersects the physical floor underside.`);
        for (const stair of layout.stairs.filter(s => s.level === "lower" && !s.turn)) {
          const x1 = Math.max(a, stair.x), x2 = Math.min(z, stair.x + stair.width);
          if (x2 - x1 <= EPS) continue;
          const deck = layout.decks.find(d => d.level === stair.level && stair.x >= d.start - EPS && stair.x < d.end)!;
          const startH = stair.front ? stair.targetElevation : deck.elevation;
          const endH = stair.front ? deck.elevation : stair.targetElevation;
          const elevation = (x: number) => startH + (endH - startH) * (x - stair.x) / stair.width;
          if (Math.min(elevation(x1), elevation(x2)) - A.externalFloor < bogie.height - EPS)
            error(bogie, `${label}: constraint envelope intersects a transition stair underside.`);
        }
      }
    }
  }
  for (let i = 0; i < bogies.length; i++) for (let j = i + 1; j < bogies.length; j++) {
    const a = bogies[i], b = bogies[j];
    if (Math.abs(a.x - b.x) < (a.width + b.width) / 2 - EPS) {
      error(a, `constraint envelope overlaps ${b.id.toLowerCase()}.`);
      error(b, `constraint envelope overlaps ${a.id.toLowerCase()}.`);
    }
  }
  for (const car of cars) {
    const own = bogies.filter(bogie => { const r = intersection(bogie, car); return r.end - r.start > EPS; });
    if (own.length > 2) for (const bogie of own) error(bogie, `Car ${car.index + 1}: more than two bogie envelopes overlap this car.`);
  }
  const typeEnvelopes: Record<string, BogieLimit[]> = Object.fromEntries(design.carTypes.map(t => [t.id, []]));
  const carEnvelopes: Record<string, BogieLimit[]> = Object.fromEntries(cars.map(car => [car.id, []]));
  for (const car of cars) for (const bogie of bogies) {
    const hit = intersection(bogie, car);
    if (hit.end - hit.start <= EPS) continue;
    const envelope = { x: car.reversed ? car.length - hit.end + car.start : hit.start - car.start,
      width: hit.end - hit.start, height: bogie.height, invalid: bogie.errors.length > 0 };
    typeEnvelopes[car.typeId].push(envelope);
    carEnvelopes[car.id].push(envelope);
  }
  // Union envelopes across all occurrences, preserving which portions are invalid.
  for (const id of Object.keys(typeEnvelopes)) {
    const source = typeEnvelopes[id], points = [...new Set(source.flatMap(r => [r.x, r.x + r.width]))].sort((a, b) => a - b);
    const union: BogieLimit[] = [];
    for (let i = 1; i < points.length; i++) {
      const x = points[i - 1], end = points[i];
      const covering = source.filter(r => r.x < end - EPS && r.x + r.width > x + EPS);
      if (!covering.length) continue;
      const invalid = covering.some(r => r.invalid), last = union.at(-1);
      if (last && last.invalid === invalid && Math.abs(last.x + last.width - x) < EPS) last.width = end - last.x;
      else union.push({ x, width: end - x, height: covering[0].height, invalid });
    }
    typeEnvelopes[id] = union;
  }
  const errors = bogies.flatMap(bogie => bogie.errors.map(message => `${bogie.id}: ${message}`));
  if (aisleError) errors.push(`Wheel housings leave ${(gauge - 0.4).toFixed(2)} m for the aisle; at least ${g.aisleWidth.toFixed(2)} m is required.`);
  return { bogies, errors, typeEnvelopes, carEnvelopes, aisleError, length: cars.at(-1)!.slotEnd };
}

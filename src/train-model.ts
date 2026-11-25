import { calculateBogies, normalizeBogies } from "./bogies.ts";
import { ASSUMPTIONS, DEFAULTS, DEFAULT_SECTION } from "./config.ts";
import {
  DEFAULT_GLOBALS,
  DESIGN_PARAMETERS as P,
  GEOMETRY as A,
  newCarType,
  newDesign,
} from "./design-config.ts";
import { calculate, rectangleUnionArea } from "./model.ts";
import type {
  CarLayout,
  CarType,
  DeckLevel,
  DeckMode,
  DeckSection,
  DeckSpan,
  Design,
  DoorSettings,
  GlobalConfig,
  Stair,
} from "./design.ts";
import type { Rectangle, SectionConfig, Side } from "./types.ts";

export const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));
const EPS = 1e-7;
const round = (n: number) => Number(n.toFixed(6));
export const lowFloor = (g: GlobalConfig) => g.lowerFloorHeight ?? P.lowerFloorHeight.default;
export const lowerElevation = (g: GlobalConfig, mode: DeckMode) =>
  mode === "double-uniform" ? g.midFloorHeight : lowFloor(g);
export function cabinHeight(g: GlobalConfig, level: DeckLevel, t?: CarType): number {
  const override = level === "mid" ? undefined : t?.cabinHeights[level];
  return override?.enabled ? (override.value ?? g.cabinHeight) : g.cabinHeight;
}
export const upperElevation = (g: GlobalConfig, mode: DeckMode, t?: CarType) =>
  lowerElevation(g, mode) + cabinHeight(g, "lower", t) + A.internalFloor;
export const isDouble = (mode: DeckMode) => mode !== "uniform" && mode !== "low";
export function minimumHeight(g: GlobalConfig, mode: DeckMode, t?: CarType): number {
  if (g.uniformLowFloor) return round(lowFloor(g) + g.cabinHeight + A.roof);
  const midCeiling = mode === "upper-through" || mode === "double-uniform" ||
    (mode === "low" && t && t.offsets[0] <= A.wall && t.offsets[1] <= A.wall)
    ? 0 : g.midFloorHeight + g.cabinHeight;
  const mainCeiling = isDouble(mode)
    ? upperElevation(g, mode, t) + cabinHeight(g, "upper", t)
    : (mode === "low" ? lowFloor(g) : g.midFloorHeight) + g.cabinHeight;
  return round(Math.max(midCeiling, mainCeiling) + A.roof);
}
const stairRun = (height: number) => Math.max(A.minStairRun, Math.abs(height) / A.stairSlope);
function runs(g: GlobalConfig, mode: DeckMode, t?: CarType) {
  const down = stairRun(g.midFloorHeight - lowFloor(g));
  const up = stairRun(upperElevation(g, mode, t) - g.midFloorHeight);
  const through = stairRun(cabinHeight(g, "lower", t) + A.internalFloor);
  return {
    down,
    up,
    through,
    max:
      mode === "low"
        ? down
        : mode === "upper-through" || mode === "double-uniform"
          ? through
          : Math.max(down, up),
  };
}
export function minimumBodyLength(g: GlobalConfig, mode: DeckMode, t?: CarType): number {
  const r = runs(g, mode, t).max;
  const endLength = ["low", "double", "double-two"].includes(mode) ? 0 : A.minEndDeck;
  return round(
    mode === "uniform"
      ? P.length.min - g.interCarGap
      : mode === "double-two"
        ? 2 * (endLength + A.wall) + 4 * r + 2 * A.minDeck + A.minEndDeck
        : 2 * (endLength + A.wall) + 2 * r + A.minDeck,
  );
}
export function modeUnavailable(g: GlobalConfig, t: CarType, mode: DeckMode): string {
  if (g.uniformLowFloor && mode !== "uniform") return "Uniform low floor uses one continuous low deck.";
  if (minimumHeight(g, mode, t) > g.maxHeight + EPS)
    return `Requires at least ${minimumHeight(g, mode, t).toFixed(2)} m external height.`;
  const length = minimumBodyLength(g, mode, t) + g.interCarGap;
  return t.length < length - EPS
    ? `Requires at least ${length.toFixed(2)} m car length including the gap.`
    : "";
}
function deckGeometry(
  g: GlobalConfig,
  t: CarType,
): { decks: DeckSpan[]; stairs: Stair[]; blocked: (Rectangle & { level: DeckLevel })[] } {
  const L = t.length - g.interCarGap,
    w = g.width - 2 * A.wall,
    r = runs(g, t.mode, t);
  const decks: DeckSpan[] = [],
    stairs: Stair[] = [],
    blocked: (Rectangle & { level: DeckLevel })[] = [];
  const counts = { mid: 0, lower: 0, upper: 0 };
  const span = (level: DeckLevel, start: number, end: number) => {
    if (end - start > EPS)
      decks.push({
        id: `${level}-${counts[level]++}`,
        level,
        cabinHeight: isDouble(t.mode) ? cabinHeight(g, level, t) : g.cabinHeight,
        start,
        end,
        elevation:
          level === "mid"
            ? g.midFloorHeight
            : level === "lower"
              ? lowerElevation(g, t.mode)
              : upperElevation(g, t.mode, t),
      });
  };
  const stair = (
    level: DeckLevel,
    x: number,
    run: number,
    front: boolean,
    full = false,
    complementary = false,
  ) => {
    const up = level !== "upper";
    const betweenDecks = t.mode === "double-uniform" || t.mode === "upper-through";
    const firstSide = up || betweenDecks ? front : !front;
    const y = full || firstSide ? A.wall : g.width / 2;
    const height = full ? w : w / 2;
    stairs.push({
      level,
      x,
      y,
      width: run,
      height,
      up,
      turn: betweenDecks,
      front,
      targetElevation:
        t.mode === "double-uniform" || t.mode === "upper-through"
          ? level === "upper"
            ? lowerElevation(g, t.mode)
            : upperElevation(g, t.mode, t)
          : g.midFloorHeight,
    });
    blocked.push({ level, x, y, width: run, height });
    if (complementary)
      blocked.push({ level, x, y: y === A.wall ? g.width / 2 : A.wall, width: run, height: w / 2 });
  };
  if (t.mode === "uniform") span(g.uniformLowFloor ? "lower" : "mid", A.wall, L - A.wall);
  else if (t.mode === "double-uniform") {
    const front = t.offsets[0],
      rear = L - t.offsets[1] - r.through;
    // Each continuous lower-floor region owns a separate door group. The
    // stair regions still contribute their full floor, including the clear half.
    const edges = [A.wall, front, front + r.through, rear, rear + r.through, L - A.wall];
    for (let i = 1; i < edges.length; i++) span("lower", edges[i - 1], edges[i]);
    span("upper", A.wall, L - A.wall);
    for (const [x, f] of [
      [front, true],
      [rear, false],
    ] as const) {
      stair("lower", x, r.through, f);
      stair("upper", x, r.through, f);
    }
  } else {
    const intervals =
      t.mode === "double-two"
        ? [
            [Math.max(A.wall, t.offsets[0]), t.offsets[1]],
            [L - t.offsets[3], Math.min(L - A.wall, L - t.offsets[2])],
          ]
        : [[Math.max(A.wall, t.offsets[0]), Math.min(L - A.wall, L - t.offsets[1])]];
    if (t.mode === "upper-through") span("upper", A.wall, L - A.wall);
    let cursor = A.wall;
    for (const [s, e] of intervals) {
      if (t.mode !== "upper-through") span("mid", cursor, s);
      span("lower", s, e);
      if (isDouble(t.mode) && t.mode !== "upper-through") span("upper", s, e);
      for (const front of [true, false]) {
        const run = t.mode === "upper-through" ? r.through : r.down;
        stair(
          "lower",
          front ? s : e - run,
          run,
          front,
          t.mode === "low",
          t.mode === "double" || t.mode === "double-two",
        );
        if (isDouble(t.mode)) {
          const upRun = t.mode === "upper-through" ? r.through : r.up;
          stair("upper", front ? s : e - upRun, upRun, front, false, t.mode !== "upper-through");
        }
      }
      cursor = e;
    }
    if (t.mode !== "upper-through") span("mid", cursor, L - A.wall);
  }
  return { decks, stairs, blocked };
}
function normalizedOffsets(g: GlobalConfig, t: CarType): number[] {
  const L = t.length - g.interCarGap,
    r = runs(g, t.mode, t).max;
  const values = [0, 1, 2, 3].map((i) => (Number.isFinite(t.offsets[i]) ? t.offsets[i] : 2));
  if (t.mode === "uniform") return values;
  const partial = ["low", "double", "double-two"].includes(t.mode);
  const min = (partial ? 0 : A.minEndDeck) + A.wall;
  const finish = (values: number[]) => values.map(v => round(partial && Math.abs(v - A.wall) < EPS ? 0 : v));
  if (t.mode === "double-two") {
    const segment = 2 * r + A.minDeck;
    const a = clamp(Math.max(min, values[0]), min, L - min - 2 * segment - A.minEndDeck);
    const b = clamp(values[1], a + segment, L - min - segment - A.minEndDeck);
    const c = t.symmetric ? a : clamp(values[2], min, L - b - A.minEndDeck - segment);
    const d = t.symmetric ? b : clamp(values[3], c + segment, L - b - A.minEndDeck);
    // Symmetric sections cannot consume the middle mid-deck.
    if (t.symmetric) {
      const end = Math.min(b, (L - A.minEndDeck) / 2);
      const start = Math.min(a, end - segment);
      return finish([start, end, start, end]);
    }
    return finish([a, b, c, d]);
  }
  if (t.mode === "double-uniform") {
    const max = L - min - 2 * r - A.minDeck;
    const a = clamp(Math.max(min, values[0]), min, t.symmetric ? max / 2 + min / 2 : max);
    const b = t.symmetric ? a : clamp(values[1], min, L - a - 2 * r - A.minDeck);
    return finish([a, b, values[2], values[3]]);
  }
  const budget = L - 2 * r - A.minDeck;
  const a = clamp(Math.max(min, values[0]), min, t.symmetric ? budget / 2 : budget - min);
  const b = t.symmetric ? a : clamp(values[1], min, budget - a);
  return finish([a, b, values[2], values[3]]);
}
const mirroredConfig = (config: SectionConfig): SectionConfig => ({
  ...config,
  ...(config.type === "transverse" ? { direction: config.direction === "left" ? "right" : "left" } : {}),
});

export function doorSectionBounds(deck: DeckSpan, stairs: readonly Stair[]) {
  const obstructions = stairs.filter(
    (s) => s.level === deck.level && s.x >= deck.start - EPS && s.x + s.width <= deck.end + EPS,
  );
  return {
    start: Math.max(
      deck.start,
      ...obstructions.filter((s) => s.x <= deck.start + EPS).map((s) => s.x + s.width),
    ),
    end: Math.min(deck.end, ...obstructions.filter((s) => s.x + s.width >= deck.end - EPS).map((s) => s.x)),
  };
}

export function calculateCar(g: GlobalConfig, t: CarType, preferredKey?: string): CarLayout {
  const physicalLength = t.length - g.interCarGap,
    iw = g.width - 2 * A.wall;
  const { decks, stairs, blocked } = deckGeometry(g, t);
  const minHeight = minimumHeight(g, t.mode, t);
  const height =
    t.heightMode === "minimum"
      ? minHeight
      : t.heightMode === "maximum"
        ? g.maxHeight
        : clamp(t.externalHeight, minHeight, g.maxHeight);
  const doors: CarLayout["doors"] = [],
    doorSettings: Record<string, DoorSettings> = {};
  const sections: DeckSection[] = [],
    ends: CarLayout["ends"] = [];
  const baseEndLevel: DeckLevel =
    g.uniformLowFloor ? "lower" : t.mode === "upper-through" ? "upper" : t.mode === "double-uniform" ? "lower" : "mid";
  for (const deck of decks.filter((d) => d.level !== "upper")) {
    const obstructions = stairs.filter(
      (s) => s.level === deck.level && s.x >= deck.start - EPS && s.x + s.width <= deck.end + EPS,
    );
    const { start, end } = doorSectionBounds(deck, obstructions);
    const spans = cutIntervals(
      start,
      end,
      obstructions.map((s) => [s.x, s.x + s.width]),
    );
    // A door group belongs to a continuous floor segment. Interior stairwells
    // carve out positions from its evenly spaced doors rather than moving stairs.
    if (!spans.length) continue;
    const mirror = t.symmetric
      ? decks.find(
          (d) =>
            d.level === deck.level &&
            d.start < deck.start &&
            Math.abs(d.start + d.end + deck.start + deck.end - 2 * physicalLength) < EPS,
        )
      : undefined;
    const source = mirror ? doorSettings[mirror.id] : undefined;
    const requested = source
      ? { ...source, front: source.rear, rear: source.front }
      : (t.doors[deck.id] ?? { count: 0, front: 1.5, rear: 1.5 });
    const selfSymmetric = t.symmetric && Math.abs(deck.start + deck.end - physicalLength) < EPS;
    const available = Math.max(0, end - start);
    const maxCount = Math.max(0, Math.floor((available + A.minDoorBay + EPS) / (g.doorWidth + A.minDoorBay)));
    const count = clamp(Math.round(requested.count), 0, maxCount);
    const slack = Math.max(0, available - count * g.doorWidth - Math.max(0, count - 1) * A.minDoorBay);
    // Offsets include the distance from the physical car end for end decks.
    const origin = deck.start <= A.wall + EPS ? 0 : deck.start;
    const rearOrigin = deck.end >= physicalLength - A.wall - EPS ? physicalLength : deck.end;
    let front = clamp(requested.front, start - origin, start - origin + (selfSymmetric ? slack / 2 : slack));
    let rear = selfSymmetric
      ? front
      : clamp(
          requested.rear,
          rearOrigin - end,
          rearOrigin - end + Math.max(0, slack - (front - (start - origin))),
        );
    if (count === 1 && selfSymmetric) front = (physicalLength - g.doorWidth) / 2 - origin;
    if (selfSymmetric) rear = front;
    if (count === 1) rear = rearOrigin - origin - front - g.doorWidth;
    const positions = Array.from({ length: count }, (_, i) =>
      count === 1
        ? origin + front
        : origin + front + (i * (rearOrigin - rear - g.doorWidth - origin - front)) / (count - 1),
    );
    const validPositions = positions.filter((x) =>
      spans.some(([a, b]) => x >= a - EPS && x + g.doorWidth <= b + EPS),
    );
    doorSettings[deck.id] = { count: validPositions.length, front: round(front), rear: round(rear) };
    for (const x of validPositions)
      doors.push({ deckId: deck.id, level: deck.level, x, y: 0, width: g.doorWidth, height: g.width });
  }
  for (const index of [0, 1] as const) {
    const config = { ...t.ends[index] };
    if (config.kind === "cab") config.driving = true;
    const gangway = config.driving ? g.drivingGangway : g.nonDrivingGangway;
    if (gangway) config.aisle = true;
    const atEnd = (d: DeckSpan) => index === 0 ? d.start <= A.wall + EPS : d.end >= physicalLength - A.wall - EPS;
    const ownDeck = decks.find(d => d.level === baseEndLevel && atEnd(d)) ??
      decks.find(d => d.level === "lower" && atEnd(d))!;
    const endLevel = ownDeck.level;
    const boundaries = [
      ...doors
        .filter((d) => d.level === endLevel)
        .map((d) => (index === 0 ? d.x : physicalLength - d.x - d.width)),
      ...stairs
        .filter((s) => s.level === endLevel)
        .map((s) => (index === 0 ? s.x : physicalLength - s.x - s.width)),
      index === 0 ? ownDeck.end : physicalLength - ownDeck.start,
    ];
    const otherLength = t.symmetric
      ? (physicalLength - 2 * A.wall) / 2
      : index === 0
        ? clamp(t.ends[1].length, 0, physicalLength - 2 * A.wall)
        : ends[0].config.length;
    const maxLength = Math.max(
      0,
      Math.min(Math.min(...boundaries) - A.wall, physicalLength - 2 * A.wall - otherLength),
    );
    config.length = clamp(config.kind === "cab" ? Math.max(A.minCabLength, config.length) : config.length, 0, maxLength);
    const x = index === 0 ? A.wall : physicalLength - A.wall - config.length;
    const passageWidth = config.aisle ? (config.driving && !gangway ? g.aisleWidth : g.gangwayWidth) : 0;
    const strip = (iw - passageWidth) / 2;
    const occupied =
      passageWidth > 0
        ? [
            { x, y: A.wall, width: config.length, height: strip },
            { x, y: A.wall + strip + passageWidth, width: config.length, height: strip },
          ]
        : [{ x, y: A.wall, width: config.length, height: iw }];
    const errors: string[] = [];
    if (config.kind === "cab") {
      const minimumAisleLimits = g.aisleWidth > passageWidth + EPS;
      const clearance = minimumAisleLimits ? g.aisleWidth : passageWidth;
      const clearanceLabel = minimumAisleLimits || (config.driving && !gangway)
        ? "minimum aisle" : gangway ? "gangway" : "end aisle";
      const requiredWidth = config.aisle ? 2 * A.minCabWidth + clearance : A.minCabWidth;
      if (iw < requiredWidth - EPS)
        errors.push(`Cab${config.aisle ? "s" : ""} require at least ${requiredWidth.toFixed(2)} m interior width${config.aisle ? ` (two ${A.minCabWidth} m cabs plus the ${Number(clearance.toFixed(2))} m ${clearanceLabel})` : ""}; ${iw.toFixed(2)} m is available.`);
      if (config.length < A.minCabLength - EPS)
        errors.push(`Cab requires at least ${A.minCabLength.toFixed(2)} m length; only ${config.length.toFixed(2)} m is available before a door, stair or opposite end.`);
    }
    ends.push({
      errors,
      index,
      config,
      level: endLevel,
      x,
      y: A.wall,
      width: config.length,
      height: iw,
      maxLength,
      gangway,
      occupied,
    });
    blocked.push(...occupied.map((rect) => ({ ...rect, level: endLevel })));
  }
  for (const deck of decks) {
    const cuts = [
      ...stairs.filter((s) => s.level === deck.level).map((s) => [s.x, s.x + s.width]),
      ...ends.filter((e) => e.level === deck.level).map((e) => [e.x, e.x + e.width]),
      ...doors.filter((d) => d.deckId === deck.id).map((d) => [d.x, d.x + d.width]),
    ];
    const bays = cutIntervals(deck.start, deck.end, cuts);
    for (const [bay, [start, end]] of bays.entries()) {
      const keys = [0, 1].map((side) => `${deck.id}:${bay}:${side}`);
      const c = {
        ...DEFAULTS,
        ...g,
        length: end - start + 2 * A.wall,
        doorCount: 0,
        endLength: 0,
        doorOffset: A.wall,
      };
      const floor = calculate(
        c,
        keys.map((key) => t.sections[key] ?? DEFAULT_SECTION),
        true,
        keys.includes(preferredKey ?? "") ? keys.indexOf(preferredKey!) : undefined,
      );
      for (const s of floor.sections) {
        const shift = <T extends Rectangle>(rect: T): T => ({ ...rect, x: rect.x + start - A.wall });
        sections.push({
          ...s,
          index: sections.length,
          bay,
          key: keys[s.side],
          deckId: deck.id,
          level: deck.level,
          start,
          length: end - start,
          label: "",
          labelX: (start + end) / 2,
          hitAreas: s.hitAreas.map(shift),
          seats: s.seats.map(shift),
          occupied: s.occupied.map(shift),
        });
      }
    }
  }
  if (t.symmetric) {
    for (const target of sections) {
      const center = target.start + target.length / 2;
      if (center < physicalLength / 2 - EPS) continue;
      const source = sections.find(
        (s) =>
          s.level === target.level &&
          s.side === target.side &&
          Math.abs(s.start + s.length + target.start - physicalLength) < EPS &&
          Math.abs(s.length - target.length) < EPS,
      );
      if (!source) continue;
      if (source === target) {
        if (target.config.type === "transverse") {
          // A center-spanning symmetric bay has two mirrored half-banks.
          const half = calculate(
            {
              ...DEFAULTS,
              ...g,
              length: target.length / 2 + 2 * A.wall,
              doorCount: 0,
              endLength: 0,
              doorOffset: A.wall,
            },
            [
              target.side === 0 ? target.config : DEFAULT_SECTION,
              target.side === 1 ? target.config : DEFAULT_SECTION,
            ],
          ).sections[target.side];
          const first = half.seats.map((r) => ({ ...r, x: r.x + target.start - A.wall }));
          const footprints = half.occupied.map((r) => ({ ...r, x: r.x + target.start - A.wall }));
          target.seats = [
            ...first,
            ...first.map((r) => ({
              ...r,
              x: physicalLength - r.x - r.width,
              facing: r.facing === "right" ? ("left" as const) : ("right" as const),
            })),
          ];
          target.occupied = [
            ...footprints,
            ...footprints.map((r) => ({ ...r, x: physicalLength - r.x - r.width })),
          ];
          target.occupiedArea = rectangleUnionArea(target.occupied);
        }
        continue;
      }
      target.config = mirroredConfig(source.config);
      target.seats = source.seats.map((r) => ({
        ...r,
        x: physicalLength - r.x - r.width,
        facing: r.facing === "right" ? "left" : r.facing === "left" ? "right" : r.facing,
      }));
      target.occupied = source.occupied.map((r) => ({ ...r, x: physicalLength - r.x - r.width }));
      target.occupiedArea = source.occupiedArea;
      target.y = source.y;
      target.width = source.width;
      target.depth = source.depth;
      target.hitAreas = source.hitAreas.map((r) => ({ ...r, x: physicalLength - r.x - r.width }));
    }
  }
  const floorArea = decks.reduce((sum, d) => sum + (d.end - d.start) * iw, 0);
  const occupiedArea = (["mid", "lower", "upper"] as const).reduce(
    (sum, level) =>
      sum +
      rectangleUnionArea([
        ...blocked.filter((r) => r.level === level),
        ...sections.filter((s) => s.level === level).flatMap((s) => s.occupied),
      ]),
    0,
  );
  const standingArea = g.standingAllowed ? Math.max(0, floorArea - occupiedArea) : 0;
  const seats = sections.reduce((sum, s) => sum + s.seats.length, 0);
  const standingPassengers = Math.floor(standingArea * g.standingDensity + EPS);
  return {
    physicalLength,
    minimumHeight: minHeight,
    height,
    decks,
    stairs,
    blocked,
    doors,
    doorSettings,
    ends,
    sections,
    floorArea,
    occupiedArea,
    standingArea,
    seats,
    standingPassengers,
    totalPassengers: seats + standingPassengers,
  };
}
function cutIntervals(start: number, end: number, cuts: number[][]): number[][] {
  let spans = [[start, end]];
  for (const [a, b] of cuts.filter(([a, b]) => b - a > EPS))
    spans = spans.flatMap(([s, e]) =>
      b <= s + EPS || a >= e - EPS
        ? [[s, e]]
        : [
            [s, Math.max(s, a)],
            [Math.min(e, b), e],
          ].filter(([x, y]) => y - x > EPS),
    );
  return spans.filter(([s, e]) => e - s > EPS);
}
export function normalizeDesign(input: Design): Design {
  const design = structuredClone(input),
    g = design.globals;
  for (const key of Object.keys(DEFAULT_GLOBALS) as (keyof GlobalConfig)[]) {
    const p = P[key as keyof typeof P];
    if (p && !(key === "lowerFloorHeight" && g[key] === null)) {
      const value = g[key];
      const number = typeof value === "number" && Number.isFinite(value) ? value : p.default;
      (g as unknown as Record<string, unknown>)[key] = round(
        clamp(p.min + Math.round((number - p.min) / p.step) * p.step, p.min, p.max),
      );
    }
  }
  if (g.uniformLowFloor) {
    g.lowerFloorHeight ??= P.lowerFloorHeight.default;
    for (const t of design.carTypes) t.mode = "uniform";
  } else g.lowerFloorHeight =
    g.lowerFloorHeight === null ? null : Math.min(g.lowerFloorHeight, g.midFloorHeight - 0.1);
  if (design.carTypes.some((t) => t.mode !== "uniform") && g.lowerFloorHeight === null)
    g.lowerFloorHeight = Math.min(P.lowerFloorHeight.default, g.midFloorHeight - 0.1);
  g.aisleWidth = Math.min(
    g.aisleWidth,
    g.width - 2 * A.wall - 2 * Math.max(ASSUMPTIONS.seatDepth, g.seatWidth),
  );
  g.gangwayWidth = Math.min(g.gangwayWidth, g.width - 2 * A.wall);
  g.maxSets = Math.max(g.minSets, g.maxSets);
  g.v1 = Math.min(g.v1, g.maxSpeed);
  g.v2 = clamp(g.v2, g.v1, g.maxSpeed);
  if (!design.carTypes.length) design.carTypes.push(newCarType());
  if (!design.carTypes.some((t) => t.id === design.defaultTypeId))
    design.defaultTypeId = design.carTypes[0].id;
  for (const t of design.carTypes) {
    for (const level of ["lower", "upper"] as const) {
      const entry = t.cabinHeights[level];
      if (entry.enabled && entry.value === null) entry.value = g.cabinHeight;
      if (entry.value !== null) entry.value = round(clamp(
        P.cabinHeight.min + Math.round((entry.value - P.cabinHeight.min) / P.cabinHeight.step) * P.cabinHeight.step,
        P.cabinHeight.min, P.cabinHeight.max,
      ));
    }
  }
  g.maxHeight = Math.max(g.maxHeight, ...design.carTypes.map((t) => minimumHeight(g, t.mode, t)));
  for (const t of design.carTypes) {
    const minimumLength = minimumBodyLength(g, t.mode, t) + g.interCarGap;
    t.length = round(Math.abs(t.length - minimumLength) < EPS ? minimumLength :
      Math.max(
        clamp(Math.round(t.length / P.length.step) * P.length.step, P.length.min, P.length.max),
        minimumLength,
      ),
    );
    t.offsets = normalizedOffsets(g, t);
    if (t.symmetric) t.ends[1] = { ...t.ends[0] };
    const layout = calculateCar(g, t);
    t.externalHeight = layout.height;
    t.doors = layout.doorSettings;
    t.ends = layout.ends.map((e) => e.config) as CarType["ends"];
    t.sections = Object.fromEntries(layout.sections.map((s) => [s.key, s.config]));
  }
  if (!design.cars.length) design.cars.push({ id: "car-1", typeId: design.defaultTypeId, reversed: false });
  for (const [i, car] of design.cars.entries()) {
    const t = design.carTypes.find((t) => t.id === car.typeId);
    if (!t) {
      car.typeId = design.defaultTypeId;
      continue;
    }
    if (
      design.cars.length > 1 &&
      (i === 0 || i === design.cars.length - 1) &&
      t.ends[0].driving !== t.ends[1].driving
    )
      car.reversed = i === 0 ? !t.ends[0].driving : t.ends[0].driving;
  }
  normalizeBogies(design);
  return design;
}
export function initialDesign(): Design {
  return normalizeDesign(newDesign());
}
export function editGlobal(
  before: Design,
  key: keyof GlobalConfig,
  value: GlobalConfig[keyof GlobalConfig],
): Design {
  if (key === "uniformLowFloor") {
    const next = structuredClone(before);
    next.globals.uniformLowFloor = Boolean(value);
    for (const t of next.carTypes) t.mode = "uniform";
    if (value) next.bogies.diameter = Math.min(next.bogies.diameter, 800);
    else {
      const required = 1.1 * next.bogies.diameter / 1000 + A.externalFloor;
      next.globals.midFloorHeight = round(Math.max(P.midFloorHeight.min,
        Math.ceil((required - EPS) / P.midFloorHeight.step) * P.midFloorHeight.step));
    }
    return normalizeDesign(next);
  }
  if (key === "lowerFloorHeight" && value === null && before.carTypes.some((t) => t.mode !== "uniform"))
    return before;
  const feasible = (g: GlobalConfig) =>
    before.carTypes.every(
      (t) =>
        minimumHeight(g, t.mode, t) <= g.maxHeight + EPS &&
        minimumBodyLength(g, t.mode, t) <= t.length - g.interCarGap + EPS,
    );
  const next = structuredClone(before);
  (next.globals as unknown as Record<string, unknown>)[key] = value;
  if (typeof value === "number" && typeof before.globals[key] === "number" && !feasible(next.globals)) {
    const old = before.globals[key] as number;
    let low = 0,
      high = 1;
    for (let i = 0; i < 40; i++) {
      const f = (low + high) / 2;
      (next.globals as unknown as Record<string, unknown>)[key] = old + (value - old) * f;
      if (feasible(next.globals)) low = f;
      else high = f;
    }
    const step = P[key as keyof typeof P]?.step ?? 0.01;
    const distance = Math.floor((Math.abs(value - old) * low + EPS) / step) * step;
    (next.globals as unknown as Record<string, unknown>)[key] = round(
      old + Math.sign(value - old) * distance,
    );
  }
  return normalizeDesign(next);
}
export function editCarType(before: Design, id: string, patch: Partial<CarType>): Design {
  const next = structuredClone(before),
    t = next.carTypes.find((t) => t.id === id)!;
  if (patch.mode && modeUnavailable(next.globals, { ...t, ...patch }, patch.mode)) return before;
  const previousEnds = t.ends;
  Object.assign(t, structuredClone(patch));
  if (patch.ends) for (const [index, end] of t.ends.entries()) {
    if (end.kind === "cab" && previousEnds[index].kind !== "cab") {
      end.driving = true;
      end.length = Math.max(A.minCabLength, end.length);
      if (!next.globals.drivingGangway) end.aisle = false;
    }
  }
  if (patch.cabinHeights) {
    for (const level of ["lower", "upper"] as const) {
      const entry = t.cabinHeights[level];
      const previous = before.carTypes.find((c) => c.id === id)!.cabinHeights[level];
      if (entry.enabled && (entry.value === null || entry.value !== previous.value || !previous.enabled)) {
        entry.value = clamp(entry.value ?? next.globals.cabinHeight, P.cabinHeight.min,
          cabinHeightLimit(next.globals, t, level).max);
      }
    }
    if (!carFits(next.globals, t)) return before;
  }
  return normalizeDesign(next);
}
export function editSection(
  before: Design,
  typeId: string,
  key: string,
  patch: Partial<SectionConfig>,
): Design {
  const next = structuredClone(before),
    t = next.carTypes.find((t) => t.id === typeId)!;
  let target = key,
    update = patch;
  if (t.symmetric) {
    const layout = calculateCar(next.globals, t),
      s = layout.sections.find((s) => s.key === key);
    if (s && s.start + s.length / 2 > layout.physicalLength / 2 + EPS) {
      const mirror = layout.sections.find(
        (a) =>
          a.side === s.side &&
          a.level === s.level &&
          Math.abs(a.start + a.length + s.start - layout.physicalLength) < EPS,
      );
      if (mirror) {
        target = mirror.key;
        update = patch.direction
          ? { ...patch, direction: patch.direction === "right" ? "left" : "right" }
          : patch;
      }
    }
  }
  t.sections[target] = { ...DEFAULT_SECTION, ...t.sections[target], ...update };
  const layout = calculateCar(next.globals, t, target);
  t.sections = Object.fromEntries(layout.sections.map((s) => [s.key, s.config]));
  return normalizeDesign(next);
}
export function setStatistics(design: Design) {
  const layouts = Object.fromEntries(design.carTypes.map((t) => [t.id, calculateCar(design.globals, t)]));
  const sum = (
    key: "seats" | "standingPassengers" | "totalPassengers" | "standingArea" | "floorArea" | "occupiedArea",
  ) => design.cars.reduce((n, c) => n + layouts[c.typeId][key], 0);
  return {
    bogies: calculateBogies(design, layouts),
    cabErrors: design.carTypes.flatMap(t => layouts[t.id].ends.flatMap(end =>
      end.errors.map(error => `${t.name || "Unnamed type"}, ${end.index === 0 ? "front" : "rear"} end: ${error}`))),
    cars: design.cars.length,
    length: design.cars.reduce((n, c) => n + design.carTypes.find((t) => t.id === c.typeId)!.length, 0),
    seats: sum("seats"),
    standingPassengers: sum("standingPassengers"),
    totalPassengers: sum("totalPassengers"),
    standingArea: sum("standingArea"),
    floorArea: sum("floorArea"),
    occupiedArea: sum("occupiedArea"),
    doors: design.cars.reduce((n, c) => n + layouts[c.typeId].doors.length, 0),
    layouts,
  };
}

function carFits(g: GlobalConfig, t: CarType): boolean {
  return minimumHeight(g, t.mode, t) <= g.maxHeight + EPS &&
    minimumBodyLength(g, t.mode, t) <= t.length - g.interCarGap + EPS;
}
export function cabinHeightLimit(g: GlobalConfig, t: CarType, level: "lower" | "upper") {
  const candidate = structuredClone(t);
  const entry = candidate.cabinHeights[level];
  entry.enabled = true;
  // Search on the field's actual step grid, so every offered value is feasible.
  let lo = -1, hi = Math.round((P.cabinHeight.max - P.cabinHeight.min) / P.cabinHeight.step) + 1;
  while (hi - lo > 1) {
    const index = Math.floor((lo + hi) / 2);
    entry.value = round(P.cabinHeight.min + index * P.cabinHeight.step);
    if (carFits(g, candidate)) lo = index;
    else hi = index;
  }
  const max = round(P.cabinHeight.min + Math.max(0, lo) * P.cabinHeight.step);
  entry.value = round(max + P.cabinHeight.step);
  const reason = max >= P.cabinHeight.max ? "" :
    minimumHeight(g, t.mode, candidate) > g.maxHeight + EPS
      ? `Limited by maximum external height for ${t.name}.`
      : `Limited by stair space in ${t.name}.`;
  const inherited = structuredClone(t);
  inherited.cabinHeights[level].enabled = false;
  return { max, reason, canInherit: carFits(g, inherited) };
}

export function defaultCabinHeightLimit(design: Design) {
  const max = editGlobal(design, "cabinHeight", P.cabinHeight.max).globals.cabinHeight;
  const g = { ...design.globals, cabinHeight: max + P.cabinHeight.step };
  const limiting = design.carTypes.find((t) => !carFits(g, t));
  const reason = !limiting || max >= P.cabinHeight.max ? "" :
    minimumHeight(g, limiting.mode, limiting) > g.maxHeight + EPS
      ? `Limited by maximum external height for ${limiting.name}.`
      : `Limited by stair space in ${limiting.name}.`;
  return { max, reason };
}

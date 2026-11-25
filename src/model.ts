import type {
  BayLayout,
  ConfigLimits,
  EndArea,
  Facing,
  FixedEndArea,
  Layout,
  Rectangle,
  Seat,
  SectionConfig,
  SectionLayout,
  Side,
  TrainConfig,
} from "./types.ts";
import { ASSUMPTIONS as A, DEFAULTS, DEFAULT_SECTION, PARAMETERS as P } from "./config.ts";

const EPS = 1e-8;
const fit = (space: number, size: number) => Math.max(0, Math.floor((space + EPS) / size));
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const floorStep = (v: number, step: number) => Math.floor((v + EPS) / step) * step;

export function normalize(raw: Partial<TrainConfig> = {}): TrainConfig {
  const c = { ...DEFAULTS, ...raw };
  for (const key of Object.keys(DEFAULTS) as (keyof TrainConfig)[]) {
    const p = P[key];
    c[key] = clamp(Number.isFinite(c[key]) ? c[key] : p.default, p.min, p.max);
    c[key] = Number((Math.round(c[key] / p.step) * p.step).toFixed(4));
  }
  c.doorOffset = Math.min(
    c.doorOffset,
    floorStep(
      (c.length - c.doorCount * P.doorWidth.min - (c.doorCount - 1) * A.minSection) / 2,
      P.doorOffset.step,
    ),
  );
  c.doorWidth = Math.min(c.doorWidth, limits(c).doorWidth);
  c.aisleWidth = Math.min(c.aisleWidth, limits(c).aisleWidth);
  for (const key of ["endLength", "gangwayWidth"] as const) c[key] = Math.min(c[key], limits(c)[key]);
  return c;
}
export function limits(c: TrainConfig): ConfigLimits {
  const n = c.doorCount;
  return {
    endLength: Number(floorStep(c.doorOffset - A.wall, P.endLength.step).toFixed(4)),
    gangwayWidth: Math.min(P.gangwayWidth.max, c.width - 2 * A.wall),
    // A global limit that leaves room for at least one seat on either side.
    aisleWidth: Number(
      Math.min(
        P.aisleWidth.max,
        floorStep(c.width - 2 * A.wall - 2 * Math.max(A.seatDepth, c.seatWidth), P.aisleWidth.step),
      ).toFixed(4),
    ),
    doorCount: Math.min(
      P.doorCount.max,
      fit(c.length - 2 * c.doorOffset + A.minSection, c.doorWidth + A.minSection),
    ),
    doorOffset: Math.min(
      P.doorOffset.max,
      floorStep((c.length - n * c.doorWidth - (n - 1) * A.minSection) / 2, P.doorOffset.step),
    ),
    doorWidth: Math.min(
      P.doorWidth.max,
      floorStep((c.length - 2 * c.doorOffset - (n - 1) * A.minSection) / n, P.doorWidth.step),
    ),
  };
}
export function sectionConfig(section: Partial<SectionConfig> = {}): SectionConfig {
  const result = { ...DEFAULT_SECTION, ...section };
  result.seatsPerRow = clamp(
    Math.round(Number.isFinite(result.seatsPerRow) ? result.seatsPerRow : DEFAULT_SECTION.seatsPerRow),
    P.seatsPerRow.min,
    P.seatsPerRow.max,
  );
  const width = Number.isFinite(result.occupiedWidth) ? result.occupiedWidth : P.occupiedWidth.default;
  result.occupiedWidth = Number(
    clamp(
      Math.round(width / P.occupiedWidth.step) * P.occupiedWidth.step,
      P.occupiedWidth.min,
      P.occupiedWidth.max,
    ).toFixed(4),
  );
  return result;
}
const transverse = (s: SectionConfig) => ["transverse", "box"].includes(s.type);
const requiredDepth = (c: TrainConfig, s: SectionConfig) =>
  transverse(s)
    ? s.seatsPerRow * c.seatWidth
    : s.type === "longitudinal"
      ? A.seatDepth
      : s.type === "occupied"
        ? s.occupiedWidth
        : 0;

// Resolve both sides together, preserving the minimum aisle between seats
// and fixtures. Empty sections do not reserve any width.
export function resolveBay(
  c: TrainConfig,
  pair: readonly Partial<SectionConfig>[] = [],
  preferredSide?: Side,
): BayLayout {
  const sections: [SectionConfig, SectionConfig] = [sectionConfig(pair[0]), sectionConfig(pair[1])];
  const innerWidth = c.width - 2 * A.wall;
  const requested = Number.isFinite(c.aisleWidth) ? c.aisleWidth : DEFAULTS.aisleWidth;
  const minimumWidth = Number(
    clamp(
      Math.round(requested / P.aisleWidth.step) * P.aisleWidth.step,
      P.aisleWidth.min,
      limits(c).aisleWidth,
    ).toFixed(4),
  );
  const budget = innerWidth - minimumWidth;
  // Keep the edited side where possible; otherwise reduce the larger bank first.
  while (sections.reduce((sum, s) => sum + requiredDepth(c, s), 0) > budget + EPS) {
    const candidates = ([0, 1] as const).filter((side) =>
      transverse(sections[side])
        ? sections[side].seatsPerRow > 1
        : sections[side].type === "occupied" && sections[side].occupiedWidth > P.occupiedWidth.min + EPS,
    );
    const other = preferredSide === undefined ? undefined : preferredSide === 0 ? 1 : 0;
    const side =
      other !== undefined && candidates.includes(other)
        ? other
        : candidates.sort(
            (a, b) => requiredDepth(c, sections[b]) - requiredDepth(c, sections[a]) || b - a,
          )[0];
    if (side === undefined) break;
    if (transverse(sections[side])) sections[side].seatsPerRow--;
    else
      sections[side].occupiedWidth = Number(
        Math.max(P.occupiedWidth.min, sections[side].occupiedWidth - P.occupiedWidth.step).toFixed(4),
      );
  }
  const depths = sections.map((s) => requiredDepth(c, s));
  const start = A.wall + depths[0],
    end = c.width - A.wall - depths[1];
  // Keep reserved longitudinal legroom inside its clickable section as well.
  const reserved = sections.map((s, side) =>
    s.type === "longitudinal" ? A.seatDepth + A.seatEdgeClearance : depths[side],
  );
  const center = clamp((start + end) / 2, A.wall + reserved[0], c.width - A.wall - reserved[1]);
  const maxSeats = sections.map((s, side) =>
    Math.min(
      P.seatsPerRow.max,
      fit(innerWidth - minimumWidth - requiredDepth(c, sections[1 - side]), c.seatWidth),
    ),
  );
  const maxOccupiedWidths = sections.map((s, side) =>
    Number(
      Math.min(
        P.occupiedWidth.max,
        floorStep(innerWidth - minimumWidth - requiredDepth(c, sections[1 - side]), P.occupiedWidth.step),
      ).toFixed(4),
    ),
  );
  return {
    sections,
    depths,
    maxSeats,
    maxOccupiedWidths,
    minimumWidth,
    start,
    end,
    center,
    width: end - start,
    offset: center - c.width / 2,
  };
}
// Partition available floor space without overlaps, including when exclusions
// overlap each other or extend beyond the floor boundary.
export function subtractRectangles(
  floors: readonly Rectangle[],
  exclusions: readonly Rectangle[],
): Rectangle[] {
  return exclusions.reduce<Rectangle[]>(
    (spaces, exclusion) => {
      if (exclusion.width <= EPS || exclusion.height <= EPS) return spaces;
      return spaces.flatMap((space) => {
        const left = Math.max(space.x, exclusion.x);
        const top = Math.max(space.y, exclusion.y);
        const right = Math.min(space.x + space.width, exclusion.x + exclusion.width);
        const bottom = Math.min(space.y + space.height, exclusion.y + exclusion.height);
        if (right - left <= EPS || bottom - top <= EPS) return [space];
        return [
          { x: space.x, y: space.y, width: left - space.x, height: space.height },
          { x: right, y: space.y, width: space.x + space.width - right, height: space.height },
          { x: left, y: space.y, width: right - left, height: top - space.y },
          { x: left, y: bottom, width: right - left, height: space.y + space.height - bottom },
        ].filter((rect) => rect.width > EPS && rect.height > EPS);
      });
    },
    floors.filter((rect) => rect.width > EPS && rect.height > EPS),
  );
}

// Count the union of exclusion footprints so any overlapping reserved
// clearances are deducted only once from standing space.
export function rectangleUnionArea(rectangles: readonly Rectangle[]): number {
  const rects = rectangles.filter((r) => r.width > EPS && r.height > EPS);
  const xs = [...new Set(rects.flatMap((r) => [r.x, r.x + r.width]))].sort((a, b) => a - b);
  let area = 0;
  for (let i = 1; i < xs.length; i++) {
    const intervals = rects
      .filter((r) => r.x < xs[i] && r.x + r.width > xs[i - 1])
      .map((r) => [r.y, r.y + r.height])
      .sort((a, b) => a[0] - b[0]);
    let height = 0,
      end = -Infinity;
    for (const [lo, hi] of intervals) {
      height += Math.max(0, hi - Math.max(lo, end));
      end = Math.max(end, hi);
    }
    area += (xs[i] - xs[i - 1]) * height;
  }
  return area;
}
export function calculate(
  c: TrainConfig,
  configs: readonly Partial<SectionConfig>[] = [],
  standingAllowed = true,
  preferredIndex?: number,
): Layout {
  const innerWidth = c.width - 2 * A.wall;
  const innerLength = c.length - 2 * A.wall;
  const doors = Array.from({ length: c.doorCount }, (_, i) => ({
    x: c.doorOffset + (i * (c.length - 2 * c.doorOffset - c.doorWidth)) / (c.doorCount - 1),
    width: c.doorWidth,
  }));
  const bays = Array.from({ length: doors.length + 1 }, (_, i) =>
    resolveBay(
      c,
      configs.slice(i * 2, i * 2 + 2),
      preferredIndex !== undefined && Math.floor(preferredIndex / 2) === i
        ? ((preferredIndex % 2) as Side)
        : undefined,
    ),
  );
  const endAreas: EndArea[] = ([0, 1] as const).map((index) => {
    const length = clamp(c.endLength ?? 0, 0, c.doorOffset - A.wall);
    const gangwayWidth = Math.min(c.gangwayWidth ?? P.gangwayWidth.default, innerWidth);
    const width = Math.min(innerWidth, Math.max(gangwayWidth, c.aisleWidth));
    const center = c.width / 2;
    return {
      index,
      x: index === 0 ? A.wall : c.length - A.wall - length,
      y: center - width / 2,
      width: length,
      height: width,
      center,
      gangwayWidth,
      carEnd: index === 0 ? 0 : c.length,
      standingArea: standingAllowed ? length * width : 0,
    };
  });
  // endAreas describe the clear passage; the fixed occupied rectangles are
  // the two side strips outside it, never the middle of the car.
  const fixedOccupied = endAreas
    .flatMap<FixedEndArea>((r) => [
      { ...r, side: 0, y: A.wall, height: Math.max(0, r.y - A.wall) },
      { ...r, side: 1, y: r.y + r.height, height: Math.max(0, c.width - A.wall - r.y - r.height) },
    ])
    .filter((r) => r.width > EPS && r.height > EPS);
  // Interleave the two sides of each bay so resizing preserves bay + side.
  const sections = Array.from({ length: (doors.length + 1) * 2 }, (_, index): SectionLayout => {
    const i = Math.floor(index / 2),
      side = (index % 2) as Side;
    const aisle = bays[i];
    const sideY = side === 0 ? A.wall : aisle.center;
    const sideWidth = side === 0 ? aisle.center - A.wall : c.width - A.wall - aisle.center;
    const sideDepth = side === 0 ? aisle.start - A.wall : c.width - A.wall - aisle.end;
    // End regions own their entire cross-section, including their centered
    // passage. A seat bay and its attached aisle stop at the end-region edge.
    const start = i === 0 ? endAreas[0].x + endAreas[0].width : doors[i - 1].x + c.doorWidth;
    const end = i === doors.length ? endAreas[1].x : doors[i].x;
    const length = Math.max(0, end - start);
    const config = aisle.sections[side];
    const usableStart = start,
      usableLength = length;
    const seats: Seat[] = [],
      occupied: Rectangle[] = [];
    const rect = (x: number, y: number, w: number, h: number): Rectangle => ({ x, y, width: w, height: h });
    const addRow = (x: number, count: number, facing: Facing) => {
      for (let j = 0; j < count; j++) {
        const y = side === 0 ? A.wall + j * c.seatWidth : c.width - A.wall - (j + 1) * c.seatWidth;
        seats.push({ ...rect(x, y, A.seatDepth, c.seatWidth), facing });
      }
    };
    if (config.type === "occupied")
      occupied.push(
        rect(usableStart, side === 0 ? A.wall : c.width - A.wall - sideDepth, usableLength, sideDepth),
      );
    if (config.type === "longitudinal") {
      const count = fit(usableLength, c.seatWidth);
      if (count > 0) {
        const x = usableStart + (usableLength - count * c.seatWidth) / 2;
        const y = side === 0 ? A.wall : c.width - A.wall - A.seatDepth;
        for (let j = 0; j < count; j++)
          seats.push({
            ...rect(x + j * c.seatWidth, y, c.seatWidth, A.seatDepth),
            facing: side === 0 ? "down" : "up",
          });
        occupied.push(
          rect(
            x,
            side === 0 ? A.wall : c.width - A.wall - A.seatDepth - A.seatEdgeClearance,
            count * c.seatWidth,
            A.seatDepth + A.seatEdgeClearance,
          ),
        );
      }
    }
    if (config.type === "transverse" || config.type === "box") {
      const count = config.seatsPerRow;
      const moduleLength = config.type === "box" ? 2 * A.seatDepth + A.boxGap : c.seatPitch;
      // Same-direction rows face right. Reserve clearance beyond the leading
      // row's front edge; the other rows already have space through seat pitch.
      const edgeClearance = config.type === "transverse" ? A.seatEdgeClearance : 0;
      const modules =
        config.type === "box"
          ? fit(usableLength, moduleLength)
          : usableLength + EPS < A.seatDepth + edgeClearance
            ? 0
            : 1 + fit(usableLength - A.seatDepth - edgeClearance, c.seatPitch);
      const used =
        modules === 0
          ? 0
          : config.type === "box"
            ? modules * moduleLength
            : (modules - 1) * c.seatPitch + A.seatDepth + edgeClearance;
      const x = usableStart + (usableLength - used) / 2;
      const reverse = config.type === "transverse" && config.direction === "left";
      for (let row = 0; row < modules; row++) {
        addRow(x + (reverse ? edgeClearance : 0) + row * moduleLength, count, reverse ? "left" : "right");
        if (config.type === "box") addRow(x + row * moduleLength + A.seatDepth + A.boxGap, count, "left");
      }
      if (used > 0) {
        occupied.push(
          rect(x, side === 0 ? A.wall : c.width - A.wall - count * c.seatWidth, used, count * c.seatWidth),
        );
      }
    }
    // Reserve small lengthwise remainders at seat-bank edges without moving
    // seats or changing their required clearances. Adjacent section types do not matter.
    if (["longitudinal", "transverse", "box"].includes(config.type)) {
      for (const footprint of occupied) {
        const leading = footprint.x - usableStart;
        const trailing = usableStart + usableLength - footprint.x - footprint.width;
        if (leading > EPS && leading <= A.minStandingLength + EPS) {
          footprint.x = usableStart;
          footprint.width += leading;
        }
        if (trailing > EPS && trailing <= A.minStandingLength + EPS) footprint.width += trailing;
      }
    }
    const sectionRect = { x: start, y: sideY, width: length, height: sideWidth };
    const occupiedArea = rectangleUnionArea(occupied);
    const hitAreas = length > EPS ? [sectionRect] : [];
    return {
      index,
      bay: i,
      side,
      maxSeats: aisle.maxSeats[side],
      maxOccupiedWidth: aisle.maxOccupiedWidths[side],
      depth: sideDepth,
      label: `${side === 0 ? "A" : "B"}${i + 1}`,
      start,
      length,
      y: sideY,
      width: sideWidth,
      hitAreas,
      labelX: start + length / 2,
      labelY: sideY + sideWidth / 2,
      config,
      seats,
      occupied,
      occupiedArea,
      standingArea: standingAllowed ? Math.max(0, length * sideWidth - occupiedArea) : 0,
    };
  });
  const floorArea = innerWidth * innerLength;
  const occupiedArea = rectangleUnionArea([...sections.flatMap((s) => s.occupied), ...fixedOccupied]);
  const seats = sections.reduce((sum, s) => sum + s.seats.length, 0);
  const standingArea = standingAllowed ? Math.max(0, floorArea - occupiedArea) : 0;
  const density = Number.isFinite(c.standingDensity)
    ? clamp(c.standingDensity, P.standingDensity.min, P.standingDensity.max)
    : P.standingDensity.default;
  // Round once over the entire usable area, including door vestibules.
  const standingPassengers = Math.floor(standingArea * density + EPS);
  return {
    doors,
    sections,
    bays,
    endAreas,
    fixedOccupied,
    innerWidth,
    innerLength,
    floorArea,
    occupiedArea,
    seats,
    standingArea,
    standingPassengers,
    totalPassengers: seats + standingPassengers,
  };
}

import { DESIGN_PARAMETERS as P } from "../src/design-config.ts";
import test from "node:test";
import assert from "node:assert/strict";
import {
  cabinHeightLimit,
  initialDesign,
  normalizeDesign,
  calculateCar,
  editGlobal,
  editCarType,
  editSection,
  minimumHeight,
  minimumBodyLength,
  modeUnavailable,
  setStatistics,
} from "../src/train-model.ts";
import { DECK_MODES, GEOMETRY as A } from "../src/design-config.ts";
import { subtractRectangles } from "../src/model.ts";
import { accelerationAtSpeed, accelerationProfile } from "../src/performance.ts";
const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-5, `${a} ≈ ${b}`);
const overlap = (a, b) =>
  Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x) > 1e-6 &&
  Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y) > 1e-6;
function modeDesign(mode, length = 30) {
  const d = initialDesign();
  d.globals.maxHeight = 7;
  d.carTypes[0].mode = mode;
  d.carTypes[0].length = length;
  return normalizeDesign(d);
}

test("body lengths exclude the full gap and height excess does not change cabins or capacity", () => {
  let d = initialDesign(),
    t = d.carTypes[0],
    a = calculateCar(d.globals, t);
  close(a.physicalLength, t.length - d.globals.interCarGap);
  close(a.minimumHeight, d.globals.midFloorHeight + d.globals.cabinHeight + A.roof);
  d = editCarType(d, t.id, { heightMode: "custom", externalHeight: 5 });
  const b = calculateCar(d.globals, d.carTypes[0]);
  assert.equal(b.height, 5);
  assert.equal(b.totalPassengers, a.totalPassengers);
  assert.deepEqual(b.decks, a.decks);
});
test("normalizing car lengths removes floating-point tails without losing feasible limits", () => {
  for (const length of [3.3, 20.2, 20.3, 24.3, 27.2]) {
    const d = editCarType(initialDesign(), "type-1", { length });
    assert.equal(d.carTypes[0].length, length);
    assert.deepEqual(normalizeDesign(d), d);
  }
  let d = modeDesign("low");
  d = editCarType(d, "type-1", { length: 3 });
  assert.equal(
    d.carTypes[0].length,
    Number((minimumBodyLength(d.globals, "low") + d.globals.interCarGap).toFixed(6)),
  );
  assert.deepEqual(normalizeDesign(d), d);
});
for (const mode of Object.keys(DECK_MODES))
  test(`${mode}: geometry fits, occupancy is conserved and normalization is stable`, () => {
    for (const width of [2.2, 2.8, 3.6]) {
      let d = modeDesign(mode);
      d.globals.width = width;
      d = normalizeDesign(d);
      const t = d.carTypes[0],
        g = d.globals,
        l = calculateCar(g, t);
      for (const deck of l.decks.filter((d) => d.level === "mid"))
        assert.ok(deck.end - deck.start >= A.minEndDeck - 1e-6);
      assert.deepEqual(normalizeDesign(d), d);
      assert.ok(l.floorArea > 0 && l.occupiedArea >= 0 && l.standingArea >= 0);
      close(l.floorArea, l.occupiedArea + l.standingArea);
      const drawnStandingArea = ["base", "upper"].reduce((area, level) => {
        const onLevel = (r) => (r.level === "upper") === (level === "upper");
        const floors = l.decks.filter(onLevel).map((d) => ({
          x: d.start,
          y: A.wall,
          width: d.end - d.start,
          height: g.width - 2 * A.wall,
        }));
        const exclusions = [
          ...l.blocked.filter(onLevel),
          ...l.sections.filter(onLevel).flatMap((s) => s.occupied),
        ];
        return area + subtractRectangles(floors, exclusions).reduce((sum, r) => sum + r.width * r.height, 0);
      }, 0);
      close(drawnStandingArea, l.standingArea);
      assert.equal(l.standingPassengers, Math.floor(l.standingArea * g.standingDensity + 1e-7));
      assert.equal(l.totalPassengers, l.seats + l.standingPassengers);
      assert.ok(l.height <= g.maxHeight + 1e-6 && l.height >= minimumHeight(g, mode) - 1e-6);
      for (const s of l.sections)
        for (const seat of s.seats) {
          assert.ok(seat.x >= s.start - 1e-6 && seat.x + seat.width <= s.start + s.length + 1e-6);
          assert.ok(seat.y >= A.wall - 1e-6 && seat.y + seat.height <= g.width - A.wall + 1e-6);
          for (const stair of l.stairs.filter((r) => r.level === s.level))
            assert.equal(overlap(seat, stair), false);
          for (const end of l.ends.filter((r) => r.level === s.level))
            assert.equal(overlap(seat, end), false);
        }
      for (const stair of l.stairs)
        assert.ok(
          l.decks.some(
            (deck) =>
              deck.level === stair.level &&
              stair.x >= deck.start - 1e-6 &&
              stair.x + stair.width <= deck.end + 1e-6,
          ),
        );
      for (const door of l.doors) {
        assert.notEqual(door.level, "upper");
        for (const stair of l.stairs.filter((s) => s.level === door.level))
          assert.equal(overlap(door, stair), false);
      }
    }
  });
test("deck modes disable when infeasible; edits preserve active modes and constrain edited values", () => {
  let d = initialDesign();
  d = editCarType(d, "type-1", { length: 3 });
  assert.match(modeUnavailable(d.globals, d.carTypes[0], "double"), /Requires/);
  assert.equal(editCarType(d, "type-1", { mode: "double" }), d);
  d = modeDesign("double-two");
  d = editCarType(d, "type-1", { length: 3 });
  assert.equal(d.carTypes[0].mode, "double-two");
  close(d.carTypes[0].length, minimumBodyLength(d.globals, "double-two") + d.globals.interCarGap);
  const length = d.carTypes[0].length;
  d = editGlobal(d, "cabinHeight", 3);
  assert.equal(d.carTypes[0].mode, "double-two");
  assert.equal(d.carTypes[0].length, length);
  assert.ok(minimumBodyLength(d.globals, "double-two") <= length - d.globals.interCarGap + 1e-6);
  d = editGlobal(d, "maxHeight", 2.5);
  assert.ok(d.globals.maxHeight >= minimumHeight(d.globals, "double-two") - 1e-6);
});
test("doors support zero, centered single and asymmetric single offsets from physical ends", () => {
  let d = initialDesign();
  d = editCarType(d, "type-1", { doors: { "mid-0": { count: 0, front: 1, rear: 2 } } });
  let l = calculateCar(d.globals, d.carTypes[0]);
  assert.equal(l.doors.length, 0);
  assert.equal(l.sections.length, 2);
  d = editCarType(d, "type-1", { doors: { "mid-0": { count: 1, front: 1, rear: 2 } } });
  l = calculateCar(d.globals, d.carTypes[0]);
  close(l.doors[0].x, (l.physicalLength - d.globals.doorWidth) / 2);
  d = editCarType(d, "type-1", { symmetric: false, doors: { "mid-0": { count: 1, front: 2, rear: 3 } } });
  l = calculateCar(d.globals, d.carTypes[0]);
  close(l.doors[0].x, 2);
});
test("each lower/mid deck owns its door group and doors cannot intersect stairs", () => {
  let d = modeDesign("double-two");
  d.carTypes[0].symmetric = false;
  const l = calculateCar(d.globals, d.carTypes[0]);
  d.carTypes[0].doors = Object.fromEntries(
    l.decks.filter((s) => s.level !== "upper").map((s) => [s.id, { count: 12, front: 0, rear: 0 }]),
  );
  d = normalizeDesign(d);
  const a = calculateCar(d.globals, d.carTypes[0]);
  assert.ok(a.doors.length > 0);
  for (const door of a.doors) {
    const deck = a.decks.find((s) => s.id === door.deckId);
    assert.ok(door.x >= deck.start - 1e-6 && door.x + door.width <= deck.end + 1e-6);
    for (const stair of a.stairs.filter((s) => s.level === door.level))
      assert.equal(overlap(door, stair), false);
  }
});
test("ends have independent cab, driving and aisle settings; end passages use gangway width", () => {
  let d = initialDesign();
  d = editCarType(d, "type-1", {
    symmetric: false,
    ends: [
      { length: 1, kind: "cab", driving: true, aisle: false },
      { length: 0.5, kind: "occupied", driving: false, aisle: false },
    ],
  });
  let l = calculateCar(d.globals, d.carTypes[0]);
  assert.equal(l.ends[0].config.aisle, false);
  assert.equal(l.ends[1].config.aisle, true);
  close(l.ends[0].occupied[0].height, d.globals.width - 2 * A.wall);
  d = editGlobal(d, "gangwayWidth", 2);
  d = editGlobal(d, "drivingGangway", true);
  l = calculateCar(d.globals, d.carTypes[0]);
  const blocks = l.ends[0].occupied;
  close(blocks[1].y - blocks[0].y - blocks[0].height, d.globals.gangwayWidth);
  assert.equal(l.ends[0].config.aisle, true);
});
test("end gaps and standing capacity follow gangway width independently of seating aisle width", () => {
  let d = initialDesign();
  d = editCarType(d, "type-1", { ends: d.carTypes[0].ends.map((e) => ({ ...e, length: 1 })) });
  const before = calculateCar(d.globals, d.carTypes[0]);
  d = editGlobal(d, "gangwayWidth", 1.5);
  const wider = calculateCar(d.globals, d.carTypes[0]);
  close(wider.standingArea - before.standingArea, 1);
  close(before.occupiedArea - wider.occupiedArea, 1);
  assert.equal(wider.seats, before.seats);
  d = editGlobal(d, "aisleWidth", 1);
  const changedAisle = calculateCar(d.globals, d.carTypes[0]);
  assert.deepEqual(
    changedAisle.ends.map((e) => e.occupied),
    wider.ends.map((e) => e.occupied),
  );
  d = editGlobal(d, "gangwayWidth", 0.5);
  const narrow = calculateCar(d.globals, d.carTypes[0]);
  for (const e of narrow.ends) close(e.occupied[1].y - e.occupied[0].y - e.occupied[0].height, 0.5);
});
test("symmetry mirrors front parameters on the same side and reverses transverse facing", () => {
  let d = initialDesign(),
    l = calculateCar(d.globals, d.carTypes[0]);
  const key = l.sections[0].key;
  d = editSection(d, "type-1", key, { type: "transverse", seatsPerRow: 2, direction: "right" });
  l = calculateCar(d.globals, d.carTypes[0]);
  const s = l.sections[0],
    mirror = l.sections.find(
      (r) => r.side === s.side && Math.abs(r.start + s.start + s.length - l.physicalLength) < 1e-6,
    );
  assert.equal(mirror.config.type, "transverse");
  assert.equal(mirror.config.direction, "left");
  assert.equal(mirror.seats.length, s.seats.length);
  for (const seat of s.seats)
    assert.ok(
      mirror.seats.some(
        (r) =>
          Math.abs(r.x + seat.x + seat.width - l.physicalLength) < 1e-6 &&
          r.y === seat.y &&
          r.facing === "left",
      ),
    );
  d = editSection(d, "type-1", mirror.key, { occupiedWidth: 0.9, type: "occupied" });
  assert.equal(calculateCar(d.globals, d.carTypes[0]).sections[0].config.type, "occupied");
});
test("a symmetric transverse bay spanning the center has reflected half-banks", () => {
  let d = initialDesign();
  d = editCarType(d, "type-1", { doors: { "mid-0": { count: 0, front: 1, rear: 1 } } });
  let l = calculateCar(d.globals, d.carTypes[0]);
  d = editSection(d, "type-1", l.sections[0].key, { type: "transverse" });
  l = calculateCar(d.globals, d.carTypes[0]);
  const s = l.sections[0];
  assert.ok(s.seats.some((r) => r.facing === "left") && s.seats.some((r) => r.facing === "right"));
  for (const seat of s.seats)
    assert.ok(
      s.seats.some((r) => Math.abs(r.x + seat.x + seat.width - l.physicalLength) < 1e-6 && r.y === seat.y),
    );
});
test("orientation normalization only flips when needed at multi-car endpoints", () => {
  let d = initialDesign();
  d.carTypes[0].symmetric = false;
  d.carTypes[0].ends[0].driving = true;
  d.cars = [
    { id: "a", typeId: "type-1", reversed: true },
    { id: "b", typeId: "type-1", reversed: true },
    { id: "c", typeId: "type-1", reversed: false },
  ];
  d = normalizeDesign(d);
  assert.deepEqual(
    d.cars.map((c) => c.reversed),
    [false, true, true],
  );
  assert.deepEqual(normalizeDesign(d), d);
  d.cars = [d.cars[1]];
  assert.equal(normalizeDesign(d).cars[0].reversed, true);
});
test("set totals count repeated type instances and sum each car’s rounded capacity", () => {
  const d = initialDesign(),
    l = calculateCar(d.globals, d.carTypes[0]);
  d.cars.push({ id: "car-2", typeId: "type-1", reversed: true });
  const s = setStatistics(d);
  assert.equal(s.cars, 2);
  close(s.length, 40);
  assert.equal(s.standingPassengers, 2 * l.standingPassengers);
  assert.equal(s.totalPassengers, 2 * l.totalPassengers);
});
test("standing flags affect capacity independently of visibility across all decks", () => {
  let d = modeDesign("double");
  const a = calculateCar(d.globals, d.carTypes[0]);
  d = editGlobal(d, "showStanding", false);
  assert.equal(calculateCar(d.globals, d.carTypes[0]).standingPassengers, a.standingPassengers);
  d = editGlobal(d, "standingAllowed", false);
  const b = calculateCar(d.globals, d.carTypes[0]);
  assert.equal(b.standingPassengers, 0);
  assert.equal(b.totalPassengers, a.seats);
});
test("acceleration matches game curve branches, jerk and speed limits", () => {
  const g = initialDesign().globals,
    v1 = g.v1 / 3.6,
    v2 = g.v2 / 3.6;
  close(accelerationAtSpeed(g, 0), g.a0);
  close(accelerationAtSpeed(g, v1), g.a1);
  close(accelerationAtSpeed(g, v2), (v1 * g.a1) / v2);
  close(
    accelerationAtSpeed(g, v2 * 1.2),
    (v1 * g.a1 * Math.pow(v2, g.exponent - 1)) / Math.pow(v2 * 1.2, g.exponent),
  );
  const p = accelerationProfile(g);
  close(p[1].a, 0.15);
  assert.ok(Math.abs(p.at(-1).v - g.maxSpeed / 3.6) < 0.01);
  for (let i = 1; i < p.length; i++) {
    assert.ok(p[i].v >= p[i - 1].v && p[i].v <= g.maxSpeed / 3.6 + 1e-4);
    assert.ok(p[i].a - p[i - 1].a <= 0.1501);
  }
});
test("end regions cannot overlap on doorless cars", () => {
  for (const symmetric of [true, false]) {
    let d = initialDesign();
    d.carTypes[0].symmetric = symmetric;
    d.carTypes[0].doors = { "mid-0": { count: 0, front: 0, rear: 0 } };
    d.carTypes[0].ends = d.carTypes[0].ends.map((e) => ({ ...e, length: 20 }));
    d = normalizeDesign(d);
    const l = calculateCar(d.globals, d.carTypes[0]);
    assert.ok(l.ends[0].x + l.ends[0].width <= l.ends[1].x + 1e-6);
    assert.deepEqual(normalizeDesign(d), d);
  }
});
test("global height normalization resolves all types before computing maximum-height cars", () => {
  let d = initialDesign();
  d.carTypes[0].heightMode = "maximum";
  d.carTypes.push({ ...structuredClone(d.carTypes[0]), id: "double", mode: "double-uniform" });
  d = normalizeDesign(d);
  assert.deepEqual(normalizeDesign(d), d);
  assert.equal(d.carTypes[0].externalHeight, d.globals.maxHeight);
});
test("all door groups remain stable after constrained dense allocations", () => {
  for (const mode of Object.keys(DECK_MODES)) {
    let d = modeDesign(mode);
    for (const key of Object.keys(d.carTypes[0].doors))
      d.carTypes[0].doors[key] = { count: 12, front: 0, rear: 0 };
    d = normalizeDesign(d);
    assert.deepEqual(normalizeDesign(d), d);
  }
});

function overrideCabin(d, level, value, enabled = true) {
  const t = d.carTypes[0];
  return editCarType(d, t.id, { cabinHeights: {
    ...t.cabinHeights, [level]: { enabled, value },
  } });
}
test("asymmetric cabin heights set upper elevation and each ceiling across double-deck modes", () => {
  for (const mode of ["double", "double-two", "double-uniform", "upper-through"]) {
    let d = modeDesign(mode);
    const old = structuredClone(d);
    d = overrideCabin(d, "lower", 2.4);
    d = overrideCabin(d, "upper", 1.8);
    assert.deepEqual(old.carTypes[0].cabinHeights.lower, { enabled: false, value: null });
    const t = d.carTypes[0], l = calculateCar(d.globals, t);
    const base = mode === "double-uniform" ? d.globals.midFloorHeight : d.globals.lowerFloorHeight;
    for (const deck of l.decks) {
      close(deck.cabinHeight, deck.level === "lower" ? 2.4 : deck.level === "upper" ? 1.8 : d.globals.cabinHeight);
      if (deck.level === "upper") close(deck.elevation, base + 2.4 + A.internalFloor);
    }
    close(l.minimumHeight, base + 2.4 + A.internalFloor + 1.8 + A.roof);
    assert.deepEqual(normalizeDesign(d), d);
    const runs = l.stairs.map(s => s.width);
    const taller = overrideCabin(d, "upper", 2.3);
    assert.deepEqual(calculateCar(taller.globals, taller.carTypes[0]).stairs.map(s => s.width), runs);
    const inherited = editGlobal(d, "cabinHeight", 2.3);
    assert.deepEqual(inherited.carTypes[0].cabinHeights, t.cabinHeights);
  }
});
test("cabin overrides retain disabled values and clamp against height and stair limits", () => {
  let d = modeDesign("double-uniform");
  d = overrideCabin(d, "lower", 2.4);
  d = overrideCabin(d, "lower", 2.4, false);
  close(calculateCar(d.globals, d.carTypes[0]).decks.find(s => s.level === "upper").elevation,
    d.globals.midFloorHeight + d.globals.cabinHeight + A.internalFloor);
  assert.equal(d.carTypes[0].cabinHeights.lower.value, 2.4);
  d = overrideCabin(d, "lower", 2.4);
  d = editGlobal(d, "maxHeight", calculateCar(d.globals, d.carTypes[0]).minimumHeight);
  const before = structuredClone(d);
  const limits = cabinHeightLimit(d.globals, d.carTypes[0], "lower");
  assert.match(limits.reason, /maximum external height/);
  d = overrideCabin(d, "lower", 3);
  close(d.carTypes[0].cabinHeights.lower.value, limits.max);
  assert.equal(d.globals.maxHeight, before.globals.maxHeight);
  assert.equal(d.carTypes[0].length, before.carTypes[0].length);
  assert.equal(d.carTypes[0].cabinHeights.upper.value, before.carTypes[0].cabinHeights.upper.value);

  d = modeDesign("double-two");
  d = editCarType(d, "type-1", { length: minimumBodyLength(d.globals, "double-two") + d.globals.interCarGap });
  assert.match(cabinHeightLimit(d.globals, d.carTypes[0], "lower").reason, /stair space/);
  const length = d.carTypes[0].length;
  d = overrideCabin(d, "lower", 3);
  assert.equal(d.carTypes[0].length, length);
  assert.ok(d.carTypes[0].cabinHeights.lower.value < 3);
});
test("train-wide changes preserve local heights and cannot invalidate inherited cabins", () => {
  let d = modeDesign("double-uniform");
  d = overrideCabin(d, "lower", 2.4);
  d = overrideCabin(d, "upper", 2.4);
  d = editGlobal(d, "cabinHeight", 3);
  close(d.globals.cabinHeight, 3);
  close(calculateCar(d.globals, d.carTypes[0]).minimumHeight, d.globals.midFloorHeight + 4.8 + A.internalFloor + A.roof);
  d = editGlobal(d, "maxHeight", 6.2);
  assert.equal(cabinHeightLimit(d.globals, d.carTypes[0], "lower").canInherit, false);
  assert.equal(overrideCabin(d, "lower", 2.4, false), d);
  const saved = structuredClone(d.carTypes[0].cabinHeights);
  d = editGlobal(d, "cabinHeight", 2.1);
  d = overrideCabin(d, "upper", saved.upper.value, false);
  d = editGlobal(d, "cabinHeight", 3);
  assert.equal(d.carTypes[0].cabinHeights.lower.value, 2.4);
  assert.ok(calculateCar(d.globals, d.carTypes[0]).height <= d.globals.maxHeight + 1e-6);
});

test("through-deck stairs share the same footprint on both decks and preserve the opposite half for standing", () => {
  for (const mode of ["double-uniform", "upper-through"]) {
    for (const width of [2.2, 2.8, 3.6]) {
      for (const symmetric of [true, false]) {
        let d = modeDesign(mode);
        d.globals.width = width;
        d.carTypes[0].symmetric = symmetric;
        d.carTypes[0].offsets[1] = 4;
        d = normalizeDesign(d);
        const layout = calculateCar(d.globals, d.carTypes[0]);
        const lower = layout.stairs.filter(s => s.level === "lower");
        assert.equal(lower.length, 2);
        for (const stair of lower) {
          const upper = layout.stairs.find(s => s.level === "upper" && s.front === stair.front);
          for (const key of ["x", "y", "width", "height"]) close(upper[key], stair[key]);
          close(stair.height, (width - 2 * A.wall) / 2);
          for (const level of ["lower", "upper"]) {
            const freeHalf = { x: stair.x, y: stair.y === A.wall ? width / 2 : A.wall,
              width: stair.width, height: stair.height };
            const exclusions = [
              ...layout.blocked.filter(r => r.level === level),
              ...layout.sections.filter(s => s.level === level).flatMap(s => s.occupied),
            ];
            const remaining = subtractRectangles([freeHalf], exclusions);
            close(remaining.reduce((area, r) => area + r.width * r.height, 0), freeHalf.width * freeHalf.height);
          }
        }
        assert.notEqual(lower[0].y, lower[1].y, "front and rear retain their existing opposite sides");
      }
    }
  }
});

test("height metadata uses centimetre steps and gauge is stored in millimetres", () => {
  const d = initialDesign();
  close(d.globals.cabinHeight, 2);
  assert.equal(d.globals.gauge, 1435);
  for (const name of ["midFloorHeight", "lowerFloorHeight", "cabinHeight", "maxHeight", "externalHeight"]) {
    assert.equal(P[name].step, 0.01);
    assert.equal(P[name].coarseStep, 0.1);
  }
  const adjusted = editGlobal(d, "midFloorHeight", 1.13);
  close(adjusted.globals.midFloorHeight, 1.13);
  close(editGlobal(adjusted, "cabinHeight", 2.03).globals.cabinHeight, 2.03);
  assert.equal(editGlobal(d, "gauge", 1067).globals.gauge, 1067);
});

test("driving-end passages use aisle width unless the driving gangway is enabled", () => {
  let d = initialDesign();
  d = editCarType(d, "type-1", { symmetric: false, ends: [
    { length: 1, kind: "occupied", driving: true, aisle: true },
    { length: 1, kind: "occupied", driving: false, aisle: true },
  ] });
  d = editGlobal(d, "gangwayWidth", 1.5);
  const passage = end => end.occupied[1].y - end.occupied[0].y - end.occupied[0].height;
  let layout = calculateCar(d.globals, d.carTypes[0]);
  close(passage(layout.ends[0]), d.globals.aisleWidth);
  close(passage(layout.ends[1]), 1.5);
  d = editGlobal(d, "aisleWidth", 0.8);
  layout = calculateCar(d.globals, d.carTypes[0]);
  close(passage(layout.ends[0]), 0.8);
  close(passage(layout.ends[1]), 1.5);
  d = editGlobal(d, "drivingGangway", true);
  layout = calculateCar(d.globals, d.carTypes[0]);
  close(passage(layout.ends[0]), 1.5);
  d = editGlobal(d, "drivingGangway", false);
  d = editCarType(d, "type-1", { ends: [{ ...d.carTypes[0].ends[0], kind: "cab" }, d.carTypes[0].ends[1]] });
  d = editCarType(d, "type-1", { ends: [{ ...d.carTypes[0].ends[0], aisle: true }, d.carTypes[0].ends[1]] });
  layout = calculateCar(d.globals, d.carTypes[0]);
  close(passage(layout.ends[0]), 0.8);
  assert.equal(layout.ends[0].errors.length, 0); // The disabled 1.5 m gangway must not constrain this cab.
});

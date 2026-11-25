import assert from "node:assert/strict";
import { test } from "node:test";
import { ASSUMPTIONS as A, DEFAULTS, PARAMETERS as P } from "../src/config.ts";
import {
  calculate,
  limits,
  normalize,
  rectangleUnionArea,
  resolveBay,
  subtractRectangles,
} from "../src/model.ts";
const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-7, `${a} != ${b}`);
const configs = (c, type, seatsPerRow = 2) =>
  Array.from({ length: (c.doorCount + 1) * 2 }, () => ({ type, seatsPerRow }));
test("default capacity and reserved longitudinal clearances", () => {
  const r = calculate(DEFAULTS);
  assert.equal(r.seats, 68);
  close(r.floorArea, 51.48);
  close(r.occupiedArea, 23.4);
  close(r.standingArea, 28.08);
});
test("empty sections make the entire interior available, including vestibules", () => {
  const r = calculate(DEFAULTS, configs(DEFAULTS, "empty"));
  assert.equal(r.seats, 0);
  close(r.standingArea, r.floorArea);
});
test("standing geometry clips overlapping exclusions without reopening their intersection", () => {
  const floor = { x: 0, y: 0, width: 10, height: 4 };
  const exclusions = [
    { x: -1, y: -1, width: 4, height: 3 },
    { x: 2, y: 1, width: 4, height: 4 },
    { x: 7, y: 0, width: 0, height: 4 },
    { x: 12, y: 0, width: 2, height: 4 },
  ];
  const spaces = subtractRectangles([floor], exclusions);
  close(
    spaces.reduce((area, r) => area + r.width * r.height, 0),
    23,
  );
  close(rectangleUnionArea(spaces), 23);
  for (const r of spaces) {
    assert.ok(r.x >= 0 && r.y >= 0 && r.x + r.width <= 10 && r.y + r.height <= 4);
    for (const e of exclusions.filter((e) => e.width > 0 && e.height > 0))
      assert.ok(
        Math.min(r.x + r.width, e.x + e.width) - Math.max(r.x, e.x) <= 1e-8 ||
          Math.min(r.y + r.height, e.y + e.height) - Math.max(r.y, e.y) <= 1e-8,
      );
  }
  assert.deepEqual(subtractRectangles([floor], []), [floor]);
  assert.deepEqual(subtractRectangles([floor], [{ x: -1, y: -1, width: 12, height: 6 }]), []);
});
test("occupied sections preserve the minimum aisle and door vestibules", () => {
  const r = calculate(DEFAULTS, configs(DEFAULTS, "occupied"));
  assert.equal(r.seats, 0);
  const doorArea = DEFAULTS.doorCount * DEFAULTS.doorWidth * r.innerWidth;
  const seatingLength = r.innerLength - DEFAULTS.doorCount * DEFAULTS.doorWidth;
  close(r.standingArea, doorArea + seatingLength * (r.innerWidth - 2 * P.occupiedWidth.default));
});
test("standing disabled changes neither seats nor occupied area", () => {
  const a = calculate(DEFAULTS),
    b = calculate(DEFAULTS, [], false);
  assert.equal(b.standingArea, 0);
  assert.ok(b.sections.every((s) => s.standingArea === 0));
  assert.equal(a.seats, b.seats);
  close(a.occupiedArea, b.occupiedArea);
});
test("overlay and exterior height are independent of capacity", () => {
  assert.deepEqual(calculate({ ...DEFAULTS, height: 4.5 }), calculate(DEFAULTS));
});
test("same-direction seating uses seat pitch, while box and longitudinal ignore it", () => {
  for (const type of ["longitudinal", "box"]) {
    assert.deepEqual(
      calculate({ ...DEFAULTS, seatPitch: 1.2 }, configs(DEFAULTS, type)),
      calculate({ ...DEFAULTS, seatPitch: 0.65 }, configs(DEFAULTS, type)),
    );
  }
  assert.ok(
    calculate({ ...DEFAULTS, seatPitch: 0.65 }, configs(DEFAULTS, "transverse")).seats >
      calculate({ ...DEFAULTS, seatPitch: 1.2 }, configs(DEFAULTS, "transverse")).seats,
  );
});
test("same-direction transverse seating reserves front-edge clearance once per bank on both sides", () => {
  const c = normalize({ ...DEFAULTS, doorOffset: 2, endLength: 0.5 });
  const r = calculate(c, configs(c, "transverse", 2));
  for (const section of r.sections) {
    const rows = section.seats.length / section.config.seatsPerRow;
    assert.ok(rows > 0);
    assert.ok(section.seats.every((seat) => seat.facing === "right"));
    const frontEdge = Math.max(...section.seats.map((seat) => seat.x + seat.width));
    const backEdge = Math.min(...section.seats.map((seat) => seat.x));
    const footprint = section.occupied[0];
    const seatingLength = (rows - 1) * c.seatPitch + A.seatDepth + A.seatEdgeClearance;
    const gap = (section.length - seatingLength) / 2;
    const padding = gap <= A.minStandingLength + 1e-8 ? gap : 0;
    close(footprint.x, backEdge - padding);
    close(footprint.x + footprint.width - frontEdge, A.seatEdgeClearance + padding);
    close(footprint.width, seatingLength + 2 * padding);
    close(footprint.x - section.start, section.start + section.length - footprint.x - footprint.width);
    close(section.occupiedArea, footprint.width * section.config.seatsPerRow * c.seatWidth);
    close(section.standingArea, section.length * section.width - section.occupiedArea);
  }
  close(r.occupiedArea + r.standingArea, r.floorArea);
  assert.equal(r.standingPassengers, Math.floor(r.standingArea * c.standingDensity));
});
test("transverse row counts require room for the leading clearance inside the bay", () => {
  for (const [doorOffset, rows] of [
    [0.8, 0],
    [0.85, 1],
    [1.6, 1],
    [1.65, 2],
  ]) {
    const c = normalize({ ...DEFAULTS, doorOffset });
    const r = calculate(c, configs(c, "transverse", 1));
    for (const section of [r.sections[0], r.sections[1], ...r.sections.slice(-2)]) {
      assert.equal(section.seats.length, rows);
      assert.equal(section.occupied.length, rows ? 1 : 0);
      for (const footprint of section.occupied) {
        assert.ok(footprint.x >= section.start - 1e-7);
        assert.ok(footprint.x + footprint.width <= section.start + section.length + 1e-7);
      }
    }
  }
});
test("box seats face each other across the configured gap", () => {
  const r = calculate(DEFAULTS, configs(DEFAULTS, "box", 1));
  const s = r.sections[2].seats;
  assert.ok(s.length > 0);
  assert.equal(s[0].facing, "right");
  assert.equal(s[1].facing, "left");
  close(s[1].x - s[0].x - A.seatDepth, A.boxGap);
  assert.equal(r.sections[0].seats.length, 0);
  close(r.sections[0].occupiedArea, 0);
});
test("seat counts obey minimum aisle width and reductions in car width", () => {
  const c = { ...DEFAULTS, width: 2.2, seatWidth: 0.6 };
  assert.equal(resolveBay(c, configs(c, "transverse", 3)).maxSeats[0], 1);
  const r = calculate(c, configs(c, "transverse", 3));
  assert.ok(r.sections.every((s) => s.config.seatsPerRow === 1));
  assert.ok(r.innerWidth - 2 * r.sections[0].config.seatsPerRow * c.seatWidth >= DEFAULTS.aisleWidth);
});
test("edits to one section leave the others unchanged; copied config produces the same arrangement", () => {
  const a = configs(DEFAULTS, "longitudinal");
  a[0] = { type: "transverse", seatsPerRow: 1 };
  const r = calculate(DEFAULTS, a);
  assert.equal(r.sections[1].config.type, "longitudinal");
  a[1] = { ...a[0] };
  const b = calculate(DEFAULTS, a);
  assert.equal(b.sections[0].seats.length, b.sections[1].seats.length);
  assert.deepEqual(b.sections[0].config, b.sections[1].config);
});
test("normalization fits extreme door layouts and rejects invalid numeric values", () => {
  const c = normalize({ ...DEFAULTS, length: 12, doorCount: 6, doorWidth: 2, doorOffset: 3 });
  assert.ok(c.doorWidth < 2);
  assert.equal(normalize({ ...DEFAULTS, length: NaN }).length, DEFAULTS.length);
  const r = calculate(c);
  assert.ok(r.sections.every((s) => s.length >= A.minSection - 1e-7));
  assert.equal(r.doors.length, 6);
});
test("geometry stays inside the car and area balances across parameter combinations", () => {
  // Deterministic coverage of narrow cars, dense doors, wide seats and short sections.
  for (const length of [12, 20, 30])
    for (const width of [2.2, 2.8, 3.6])
      for (const doorCount of [2, 4, 6])
        for (const doorWidth of [0.8, 2])
          for (const doorOffset of [0.5, 3])
            for (const type of ["empty", "occupied", "longitudinal", "transverse", "box"]) {
              const c = normalize({
                ...DEFAULTS,
                length,
                width,
                doorCount,
                doorWidth,
                doorOffset,
                seatWidth: 0.6,
              });
              const r = calculate(c, configs(c, type, 3));
              const bound = limits(c);
              for (const key of ["doorWidth", "doorOffset", "doorCount"])
                assert.ok(c[key] <= bound[key] + 1e-7);
              assert.ok(r.standingArea >= 0 && r.standingArea <= r.floorArea);
              close(r.standingArea + r.occupiedArea, r.floorArea);
              close(
                r.sections.reduce((sum, s) => sum + s.length / 2, 0) + c.doorWidth * c.doorCount,
                r.innerLength,
              );
              for (const s of r.sections)
                for (const seat of [...s.seats, ...s.occupied]) {
                  assert.ok(seat.x >= s.start - 1e-7 && seat.x + seat.width <= s.start + s.length + 1e-7);
                  assert.ok(seat.y >= s.y - 1e-7 && seat.y + seat.height <= s.y + s.width + 1e-7);
                }
            }
});
test("default values remain within configurable static ranges", () => {
  for (const [name, v] of Object.entries(DEFAULTS)) assert.ok(v >= P[name].min && v <= P[name].max);
  assert.deepEqual(normalize(DEFAULTS), DEFAULTS);
});

test("opposite sides support different arrangements and transverse seat counts", () => {
  const c = DEFAULTS;
  const a = configs(c, "empty");
  a[2] = { type: "transverse", seatsPerRow: 1 };
  a[3] = { type: "box", seatsPerRow: 2 };
  const r = calculate(c, a),
    top = r.sections[2],
    bottom = r.sections[3];
  assert.equal(top.label, "A2");
  assert.equal(bottom.label, "B2");
  close(top.start, bottom.start);
  close(top.length, bottom.length);
  assert.equal(top.config.type, "transverse");
  assert.equal(bottom.config.type, "box");
  assert.equal(top.config.seatsPerRow, 1);
  assert.equal(bottom.config.seatsPerRow, 2);
  assert.ok(top.seats.length > 0 && bottom.seats.length > 0);
  assert.ok(top.seats.every((s) => s.y + s.height <= c.width / 2));
  assert.ok(bottom.seats.every((s) => s.y >= c.width / 2));
  const before = bottom;
  a[2] = { type: "occupied", seatsPerRow: 1 };
  const changed = calculate(c, a);
  assert.deepEqual(changed.sections[3].config, before.config);
  assert.deepEqual(changed.sections[3].seats, before.seats);
  assert.deepEqual(changed.sections[3].occupied, before.occupied);
  assert.equal(changed.sections[2].seats.length, 0);
  close(changed.standingArea + changed.occupiedArea, changed.floorArea);
});

test("all opposite arrangement pairs preserve a physical aisle and balance standing area", () => {
  const types = ["empty", "occupied", "longitudinal", "transverse", "box"];
  for (const width of [2.2, 2.8, 3.6])
    for (const aisleWidth of [0.4, 0.6, 1.2])
      for (const typeA of types)
        for (const typeB of types) {
          const c = normalize({ ...DEFAULTS, width, seatWidth: 0.6, aisleWidth });
          const a = configs(c, "empty");
          for (let i = 0; i < a.length; i++)
            a[i] = { type: i % 2 ? typeB : typeA, seatsPerRow: i % 2 ? 3 : 1 };
          const r = calculate(c, a);
          for (const s of r.sections) {
            const aisleTop = r.bays[s.bay].start,
              aisleBottom = r.bays[s.bay].end;
            // Longitudinal legroom is reserved standing space, not a physical obstacle.
            const obstacles = s.config.type === "occupied" ? s.occupied : s.seats;
            for (const rect of obstacles) {
              if (s.side === 0) assert.ok(rect.y + rect.height <= aisleTop + 1e-7);
              else assert.ok(rect.y >= aisleBottom - 1e-7);
            }
            if (s.config.type === "occupied") close(s.occupiedArea, s.length * s.depth);
          }
          close(r.occupiedArea + r.standingArea, r.floorArea);
          close(
            r.sections.reduce((sum, s) => sum + s.standingArea, 0) + c.doorCount * c.doorWidth * r.innerWidth,
            r.standingArea,
          );
        }
});

test("each bay automatically offsets its boundary for 2–3 and 3–2 seating", () => {
  const c = { ...DEFAULTS, width: 3.2 };
  const a = configs(c, "longitudinal");
  a[2] = { type: "transverse", seatsPerRow: 2 };
  a[3] = { type: "transverse", seatsPerRow: 3 };
  a[4] = { type: "transverse", seatsPerRow: 3 };
  a[5] = { type: "box", seatsPerRow: 2 };
  const r = calculate(c, a);
  assert.equal(r.sections[2].config.seatsPerRow, 2);
  assert.equal(r.sections[3].config.seatsPerRow, 3);
  close(r.bays[1].offset, -0.225);
  close(r.bays[2].offset, 0.225);
  close(r.bays[0].offset, 0);
  for (let i = 0; i < r.bays.length; i++) {
    close(r.sections[2 * i].y + r.sections[2 * i].width, r.bays[i].center);
    close(r.sections[2 * i + 1].y, r.bays[i].center);
    assert.ok(r.bays[i].width >= r.bays[i].minimumWidth - 1e-7);
  }
});

test("global aisle width constrains every bay and does not subtract standing area", () => {
  const c = { ...DEFAULTS, width: 3.2 };
  const a = configs(c, "transverse", 2);
  a[3].seatsPerRow = 3;
  const before = calculate(c, a);
  const widerAisle = { ...c, aisleWidth: 1.2 };
  const after = calculate(widerAisle, a, true, 3);
  close(after.bays[1].minimumWidth, 1.2);
  assert.equal(after.sections[3].config.seatsPerRow, 3); // Selected side wins if both no longer fit.
  assert.equal(after.sections[2].config.seatsPerRow, 1);
  for (const bay of after.bays) close(bay.minimumWidth, 1.2);
  assert.ok(after.sections.every((s) => s.maxSeats <= before.sections[s.index].maxSeats));
  const empty = configs(c, "empty");
  close(calculate(widerAisle, empty).standingArea, before.floorArea);
  const longitudinal = configs(c, "longitudinal");
  close(calculate(widerAisle, longitudinal).standingArea, calculate(c, longitudinal).standingArea);
});

test("opposite empty and occupied layouts allow seating to use more than half the car width", () => {
  const c = { ...DEFAULTS, width: 2.8 };
  const a = configs(c, "empty");
  a[2] = { type: "transverse", seatsPerRow: 3 };
  const empty = calculate(c, a);
  assert.equal(empty.sections[2].config.seatsPerRow, 3);
  assert.equal(empty.sections[2].maxSeats, 3);
  a[3] = { type: "occupied", occupiedWidth: 0.6 };
  const occupied = calculate(c, a);
  close(occupied.sections[3].occupied[0].height, 0.6);
  assert.equal(occupied.sections[2].config.seatsPerRow, 3);
  assert.ok(occupied.bays[1].width >= DEFAULTS.aisleWidth);
  close(occupied.occupiedArea + occupied.standingArea, occupied.floorArea);
});

test("narrowing the car clamps the global width consistently for every bay", () => {
  const c = normalize({ ...DEFAULTS, width: 2.2, seatWidth: 0.6, aisleWidth: 1.2 });
  const a = configs(c, "transverse", 3);
  close(c.aisleWidth, 0.8);
  const r = calculate(c, a);
  assert.ok(r.sections.every((s) => s.config.seatsPerRow === 1));
  for (const bay of r.bays) {
    close(bay.minimumWidth, 0.8);
    assert.ok(bay.width >= bay.minimumWidth - 1e-7);
  }
  const again = calculate(
    c,
    r.sections.map((s) => s.config),
  );
  assert.deepEqual(again, r);
});

test("configured occupied widths drive footprints, standing area and automatic offsets", () => {
  const a = configs(DEFAULTS, "empty");
  a[2] = { type: "occupied", occupiedWidth: 0.6 };
  const before = calculate(DEFAULTS, a);
  a[2].occupiedWidth = 1.1;
  const after = calculate(DEFAULTS, a);
  close(before.sections[2].occupied[0].height, 0.6);
  close(after.sections[2].occupied[0].height, 1.1);
  close(before.standingArea - after.standingArea, after.sections[2].length * 0.5);
  close(after.occupiedArea + after.standingArea, after.floorArea);
  assert.ok(after.bays[1].offset > before.bays[1].offset);
  assert.deepEqual(after.sections[0], before.sections[0]);
  assert.equal(after.sections[3].config.type, "empty");
});

test("occupied widths and seat counts resolve together on both sides without blocking the aisle", () => {
  for (const width of [2.2, 2.8, 3.6])
    for (const type of ["empty", "occupied", "longitudinal", "transverse", "box"]) {
      const c = normalize({ ...DEFAULTS, width, seatWidth: 0.6, aisleWidth: 1.2 });
      const a = configs(c, type, 3);
      a[2] = { type: "occupied", occupiedWidth: 2.4 };
      const r = calculate(c, a, true, 2);
      for (const s of r.sections) {
        const bay = r.bays[s.bay];
        assert.ok(bay.width >= c.aisleWidth - 1e-7);
        if (s.config.type === "occupied") {
          close(s.occupied[0].height, s.config.occupiedWidth);
          assert.ok(s.config.occupiedWidth >= P.occupiedWidth.min - 1e-7);
          assert.ok(s.config.occupiedWidth <= s.maxOccupiedWidth + 1e-7);
        }
        for (const rect of [...s.seats, ...s.occupied]) {
          assert.ok(rect.y >= s.y - 1e-7 && rect.y + rect.height <= s.y + s.width + 1e-7);
        }
      }
      close(r.occupiedArea + r.standingArea, r.floorArea);
      assert.deepEqual(
        calculate(
          c,
          r.sections.map((s) => s.config),
        ),
        r,
      );
    }
});

test("standing density converts whole-car area to whole passengers plus seated capacity", () => {
  const standard = calculate(DEFAULTS);
  assert.equal(standard.standingPassengers, 112);
  assert.equal(standard.totalPassengers, 180);
  const fractional = calculate({ ...DEFAULTS, standingDensity: 5 });
  assert.equal(fractional.standingPassengers, 140);
  assert.equal(fractional.totalPassengers, 208);
  assert.equal(fractional.standingArea, standard.standingArea);
  assert.deepEqual(fractional.sections, standard.sections);
  const empty = calculate(DEFAULTS, configs(DEFAULTS, "empty"));
  assert.equal(empty.standingPassengers, 205);
  assert.equal(empty.totalPassengers, empty.standingPassengers);
});

test("density respects its configured minimum and disabled standing leaves only seated capacity", () => {
  const zero = calculate({ ...DEFAULTS, standingDensity: 0 });
  assert.ok(zero.standingArea > 0);
  assert.equal(zero.standingPassengers, Math.floor(zero.standingArea * P.standingDensity.min));
  assert.equal(zero.totalPassengers, zero.seats + zero.standingPassengers);
  const disabled = calculate({ ...DEFAULTS, standingDensity: 8 }, [], false);
  assert.equal(disabled.standingPassengers, 0);
  assert.equal(disabled.totalPassengers, disabled.seats);
});

test("end areas stop at the nearest doors and exclude their configured area from standing", () => {
  const c = normalize({ ...DEFAULTS, endLength: 1, gangwayWidth: 1.2 });
  const r = calculate(c, configs(c, "empty"));
  assert.equal(r.fixedOccupied.length, 4);
  close(r.endAreas[0].x, A.wall);
  close(r.endAreas[0].height, 1.2);
  close(r.endAreas[1].height, 1.2);
  close(r.endAreas[1].x + r.endAreas[1].width, c.length - A.wall);
  close(r.occupiedArea, 2 * (r.innerWidth - 1.2));
  close(r.standingArea + r.occupiedArea, r.floorArea);
  assert.equal(r.standingPassengers, Math.floor(r.standingArea * c.standingDensity));
  const short = normalize({ ...c, doorOffset: 0.5 });
  close(short.endLength, 0.4);
  const capped = calculate(normalize({ ...c, endLength: 99 }));
  close(capped.endAreas[0].x + capped.endAreas[0].width, capped.doors[0].x);
  close(capped.endAreas[1].x, capped.doors.at(-1).x + c.doorWidth);
});

test("shared end areas remove colliding seats at both ends without affecting middle bays", () => {
  const before = calculate(DEFAULTS);
  const c = normalize({ ...DEFAULTS, endLength: 1.4, gangwayWidth: 2.4 });
  const after = calculate(c);
  assert.equal(after.sections[0].seats.length, 0);
  assert.equal(after.sections[1].seats.length, 0);
  assert.ok(after.seats < before.seats);
  assert.equal(after.sections.at(-1).seats.length, 0);
  assert.deepEqual(after.sections[2], before.sections[2]);
  for (const section of after.sections)
    for (const seat of section.seats)
      for (const block of after.fixedOccupied) {
        const overlapX = Math.min(seat.x + seat.width, block.x + block.width) - Math.max(seat.x, block.x);
        const overlapY = Math.min(seat.y + seat.height, block.y + block.height) - Math.max(seat.y, block.y);
        assert.ok(overlapX <= 1e-7 || overlapY <= 1e-7);
      }
});

test("end side strips leave a passage of max(gangway width, aisle width)", () => {
  for (const gangwayWidth of [0.5, 1.2, 2.4]) {
    const c = normalize({ ...DEFAULTS, endLength: 1, gangwayWidth, aisleWidth: 0.8 });
    const r = calculate(c, configs(c, "empty"));
    const gap = Math.max(gangwayWidth, c.aisleWidth);
    for (const end of r.endAreas) {
      close(end.height, gap);
      const blocks = r.fixedOccupied.filter((b) => b.index === end.index);
      close(
        blocks.reduce((area, b) => area + b.width * b.height, 0),
        end.width * (r.innerWidth - gap),
      );
      for (const b of blocks) assert.ok(b.y + b.height <= end.y + 1e-7 || b.y >= end.y + end.height - 1e-7);
    }
    close(r.occupiedArea + r.standingArea, r.floorArea);
    close(
      r.sections.reduce((sum, s) => sum + s.occupiedArea, 0) +
        r.fixedOccupied.reduce((sum, b) => sum + b.width * b.height, 0),
      r.occupiedArea,
    );
  }
  // Exclusion footprints still count overlaps only once.
  close(
    rectangleUnionArea([
      { x: 0, y: 0, width: 2, height: 2 },
      { x: 1, y: 1, width: 2, height: 2 },
    ]),
    7,
  );
});

test("end blocks and hit bounds remain valid across asymmetric layouts and extreme dimensions", () => {
  const types = ["empty", "occupied", "longitudinal", "transverse", "box"];
  for (const width of [2.2, 3.6])
    for (const gangwayWidth of [0.5, 2.4])
      for (const type of types) {
        const c = normalize({ ...DEFAULTS, width, endLength: 2.9, gangwayWidth });
        const a = configs(c, "transverse", 3);
        a[0] = { type };
        a[1] = { type: "empty" };
        const r = calculate(c, a);
        for (const end of r.endAreas) {
          assert.ok(end.y >= A.wall - 1e-7 && end.y + end.height <= c.width - A.wall + 1e-7);
        }
        for (const section of r.sections)
          for (const rect of [...section.seats, ...section.hitAreas])
            for (const block of r.fixedOccupied) {
              const dx = Math.min(rect.x + rect.width, block.x + block.width) - Math.max(rect.x, block.x);
              const dy = Math.min(rect.y + rect.height, block.y + block.height) - Math.max(rect.y, block.y);
              assert.ok(dx <= 1e-7 || dy <= 1e-7);
            }
        close(r.occupiedArea + r.standingArea, r.floorArea);
        close(
          r.sections.reduce((sum, s) => sum + s.standingArea, 0) +
            r.endAreas.reduce((sum, end) => sum + end.standingArea, 0) +
            c.doorCount * c.doorWidth * r.innerWidth,
          r.standingArea,
        );
      }
});

test("end passages stay centered independently of asymmetric bay offsets", () => {
  const c = normalize({ ...DEFAULTS, width: 3.2, endLength: 0.5 });
  const sections = configs(c, "transverse", 2);
  sections[1].seatsPerRow = 3;
  sections.at(-1).seatsPerRow = 3;
  const r = calculate(c, sections);
  assert.notEqual(r.bays[0].center, c.width / 2);
  assert.notEqual(r.bays.at(-1).center, c.width / 2);
  for (const end of r.endAreas) {
    close(end.center, c.width / 2);
    close(end.y + end.height / 2, c.width / 2);
    const blocks = r.fixedOccupied.filter((b) => b.index === end.index);
    close(blocks[0].height, blocks[1].height);
  }
  close(r.sections[0].start, A.wall + c.endLength);
  close(r.sections[0].length, c.doorOffset - A.wall - c.endLength);
  close(r.sections.at(-1).start + r.sections.at(-1).length, c.length - A.wall - c.endLength);
});

test("end regions own their whole length, including passages wider than the seats", () => {
  for (const type of ["empty", "occupied", "longitudinal", "transverse", "box"]) {
    // Full-width passage has no fixed strips; seats and bay hit bounds must
    // still stop at the end boundary instead of claiming any end-region floor.
    const c = normalize({ ...DEFAULTS, width: 2.2, endLength: 0.5, gangwayWidth: 2.4 });
    const r = calculate(c, configs(c, type));
    assert.equal(r.fixedOccupied.length, 0);
    for (const section of r.sections) {
      for (const rect of [...section.seats, ...section.occupied, ...section.hitAreas]) {
        assert.ok(rect.x >= A.wall + c.endLength - 1e-7);
        assert.ok(rect.x + rect.width <= c.length - A.wall - c.endLength + 1e-7);
      }
    }
    close(
      r.sections.reduce((sum, s) => sum + s.standingArea, 0) +
        r.endAreas.reduce((sum, end) => sum + end.standingArea, 0) +
        c.doorCount * c.doorWidth * r.innerWidth,
      r.standingArea,
    );
    assert.ok(calculate(c, configs(c, type), false).endAreas.every((end) => end.standingArea === 0));
  }
});

test("lengthwise standing gaps must exceed 0.25 m around seat banks, after seat buffers", () => {
  assert.equal(A.minStandingLength, 0.25);
  for (const type of ["longitudinal", "transverse", "box"]) {
    const used = type === "longitudinal" ? 0.6 : type === "transverse" ? A.seatDepth + A.seatEdgeClearance : 2 * A.seatDepth + A.boxGap;
    for (const gap of [0.1, 0.25, 0.251]) {
      const c = { ...DEFAULTS, seatWidth: 0.6, doorCount: 0, length: used + 2 * gap + 2 * A.wall };
      const layout = calculate(c, configs(c, type, 1));
      for (const section of layout.sections) {
        const footprint = section.occupied[0];
        close(footprint.x - section.start, gap > 0.25 ? gap : 0);
        close(section.start + section.length - footprint.x - footprint.width, gap > 0.25 ? gap : 0);
        close(footprint.width, gap > 0.25 ? used : used + 2 * gap);
        close(Math.min(...section.seats.map(s => s.x)), section.start + gap);
      }
      const empty = calculate(c, configs(c, "empty"));
      close(empty.standingArea, empty.floorArea);
    }
  }
});

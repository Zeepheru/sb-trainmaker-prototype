import test from "node:test";
import assert from "node:assert/strict";
import { initialDesign, normalizeDesign } from "../src/train-model.ts";
import {
  validatePreset,
  parsePreset,
  serializePreset,
  presetFilename,
  readPresetLibrary,
  writePresetLibrary,
} from "../src/presets.ts";
import fs from "node:fs/promises";
test("complete multi-car designs round trip without migrating earlier schemas", () => {
  const design = initialDesign();
  design.carTypes[0].symmetric = false;
  design.carTypes[0].cabinHeights = {
    lower: { enabled: true, value: 2.3 },
    upper: { enabled: false, value: 1.9 },
  };
  design.carTypes[0].sections["mid-0:0:0"] = {
    type: "transverse",
    seatsPerRow: 3,
    occupiedWidth: 0.8,
    direction: "left",
  };
  design.cars.push({ id: "b", typeId: "type-1", reversed: true });
  const p = { version: 2, name: "Test", invalid: false, design: normalizeDesign(design) };
  const { preset, adjusted } = parsePreset(serializePreset(p));
  assert.deepEqual(preset, p);
  assert.equal(adjusted, false);
  assert.throws(() => validatePreset({ version: 1, config: {} }), /version/);
});
test("defaults fill a minimal new schema and unknown fields are discarded", () => {
  const { preset } = validatePreset({
    version: 2,
    name: "Minimal",
    design: { globals: { width: 3.2, unknown: 99 }, unknown: 99 },
  });
  assert.equal(preset.design.globals.width, 3.2);
  assert.equal(preset.design.globals.unknown, undefined);
  assert.equal(preset.design.unknown, undefined);
});
test("invalid JSON, types, IDs and references are rejected atomically", () => {
  assert.throws(() => parsePreset("{"), /Invalid JSON/);
  for (const design of [
    [],
    { globals: { width: "3" } },
    { globals: { cabinHeight: Infinity } },
    { globals: { standingAllowed: 0 } },
    { carTypes: [] },
    { carTypes: [{ id: "a" }, { id: "a" }] },
    { carTypes: [{ mode: "unknown" }] },
    { carTypes: [{ cabinHeights: { lower: { enabled: true, value: "2" }, upper: {} } }] },
    { carTypes: [{ cabinHeights: { lower: { enabled: 1, value: 2 }, upper: {} } }] },
    { cars: [] },
    { cars: [{ typeId: "missing" }] },
    { cars: [{ id: "same" }, { id: "same" }] },
    { defaultTypeId: "missing" },
    { carTypes: [{ sections: { key: { type: "wrong" } } }] },
    { carTypes: [{ ends: [{}] }] },
  ])
    assert.throws(() => validatePreset({ version: 2, design }));
});
test("constraints are applied and the saved invalid flag is recalculated", () => {
  const { preset, adjusted } = validatePreset({
    version: 2,
    invalid: true,
    design: { globals: { width: 99 }, carTypes: [{ length: 2 }] },
  });
  assert.equal(adjusted, true);
  assert.equal(preset.invalid, true); // Short car cannot accommodate the preserved bogie placement.
  assert.equal(preset.design.globals.width, 3.6);
  assert.ok(preset.design.carTypes[0].length >= 2);
});
test("integer settings from JSON snap to whole sets and density increments", () => {
  const { preset } = validatePreset({
    version: 2,
    design: { globals: { minSets: 1.6, maxSets: 3.2, standingDensity: 4.3 } },
  });
  assert.equal(preset.design.globals.minSets, 2);
  assert.equal(preset.design.globals.maxSets, 3);
  assert.equal(preset.design.globals.standingDensity, 4);
});
test("library storage handles inaccessible storage and malformed entries", (t) => {
  const old = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  let saved;
  t.after(() => {
    if (old) Object.defineProperty(globalThis, "localStorage", old);
    else delete globalThis.localStorage;
  });
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: { getItem: () => saved, setItem: (_key, v) => (saved = v) },
  });
  const p = validatePreset({ version: 2, design: {} }).preset;
  assert.equal(writePresetLibrary([p]), true);
  assert.deepEqual(readPresetLibrary(), [p]);
  saved = JSON.stringify([p, { bad: true }]);
  assert.deepEqual(readPresetLibrary(), [p]);
  saved = "bad";
  assert.deepEqual(readPresetLibrary(), []);
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    get() {
      throw Error("Blocked");
    },
  });
  assert.equal(writePresetLibrary([p]), false);
  assert.deepEqual(readPresetLibrary(), []);
});
test("example design imports without adjustment and filenames remain safe", async () => {
  const { preset, adjusted } = parsePreset(
    await fs.readFile(new URL("../presets/metro-2-3.json", import.meta.url), "utf8"),
  );
  assert.equal(adjusted, false);
  assert.equal(preset.version, 2);
  assert.equal(presetFilename("../My train / config"), "My-train-config.json");
});

test("train notes persist as plain text alongside millimetre gauge", () => {
  const design = initialDesign();
  design.notes = "Prototype notes\n<plain text>";
  design.globals.gauge = 1067;
  const preset = { version: 2, name: "Annotated train", design };
  const loaded = parsePreset(serializePreset(preset)).preset.design;
  assert.equal(loaded.notes, design.notes);
  assert.equal(loaded.globals.gauge, 1067);
  assert.throws(() => validatePreset({ ...preset, design: { ...design, notes: 42 } }), /notes must be text/);
});

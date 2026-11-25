import { DEFAULT_GLOBALS, newCarType, newDesign, DECK_MODES } from "./design-config.ts";
import { normalizeDesign, setStatistics } from "./train-model.ts";
import { DEFAULT_SECTION, SEATING_TYPES } from "./config.ts";
import type { CarType, DesignPreset, GlobalConfig } from "./design.ts";
import type { SectionConfig } from "./types.ts";

export const PRESET_VERSION = 2;
export const STORAGE_KEY = "train-designer-presets-v2";
const record = (v: unknown): v is Record<string, unknown> =>
  v !== null && typeof v === "object" && !Array.isArray(v);
function object(v: unknown, path: string): Record<string, unknown> {
  if (!record(v)) throw Error(path + " must be an object.");
  return v;
}
function num(v: unknown, fallback: number, path: string): number {
  if (v === undefined) return fallback;
  if (typeof v !== "number" || !Number.isFinite(v)) throw Error(path + " must be a finite number.");
  return v;
}
function bool(v: unknown, fallback: boolean, path: string): boolean {
  if (v === undefined) return fallback;
  if (typeof v !== "boolean") throw Error(path + " must be true or false.");
  return v;
}
function str(v: unknown, fallback: string, path: string): string {
  if (v === undefined) return fallback;
  if (typeof v !== "string") throw Error(path + " must be text.");
  return v;
}
function choice<T extends string>(v: unknown, fallback: T, allowed: readonly T[], path: string): T {
  if (v === undefined) return fallback;
  if (typeof v !== "string" || !allowed.includes(v as T)) throw Error("Unknown " + path + ".");
  return v as T;
}
function carType(value: unknown, index: number): CarType {
  const raw = object(value, "carTypes[" + index + "]"),
    base = newCarType("type-" + (index + 1), "Car type " + (index + 1));
  const t: CarType = {
    cabinHeights: base.cabinHeights,
    id: str(raw.id, base.id, "id"),
    name: str(raw.name, base.name, "name"),
    length: num(raw.length, base.length, "length"),
    symmetric: bool(raw.symmetric, true, "symmetric"),
    mode: choice(raw.mode, "uniform", Object.keys(DECK_MODES) as CarType["mode"][], "deck mode"),
    heightMode: choice(raw.heightMode, "minimum", ["minimum", "maximum", "custom"], "height mode"),
    externalHeight: num(raw.externalHeight, base.externalHeight, "externalHeight"),
    offsets: [...base.offsets],
    ends: base.ends,
    doors: { ...base.doors },
    sections: {},
  };
  if (raw.cabinHeights !== undefined) {
    const heights = object(raw.cabinHeights, "cabinHeights");
    for (const level of ["lower", "upper"] as const) {
      const entry = object(heights[level], `cabinHeights.${level}`);
      t.cabinHeights[level] = {
        enabled: bool(entry.enabled, false, `${level} height override`),
        value: entry.value === null ? null : num(entry.value, DEFAULT_GLOBALS.cabinHeight, `${level} cabin height`),
      };
    }
  }
  if (raw.offsets !== undefined) {
    if (!Array.isArray(raw.offsets) || raw.offsets.length !== 4)
      throw Error("offsets must contain four numbers.");
    t.offsets = raw.offsets.map((v, i) => num(v, 2, "offsets[" + i + "]"));
  }
  if (raw.ends !== undefined) {
    if (!Array.isArray(raw.ends) || raw.ends.length !== 2) throw Error("ends must contain two entries.");
    t.ends = raw.ends.map((v, i) => {
      const e = object(v, "ends[" + i + "]");
      return {
        length: num(e.length, 0, "end length"),
        kind: choice(e.kind, "occupied", ["occupied", "cab"], "end kind"),
        aisle: bool(e.aisle, true, "aisle"),
        driving: bool(e.driving, false, "driving"),
      };
    }) as CarType["ends"];
  }
  if (raw.doors !== undefined)
    t.doors = Object.fromEntries(
      Object.entries(object(raw.doors, "doors")).map(([key, v]) => {
        const d = object(v, "doors." + key);
        return [
          key,
          {
            count: num(d.count, 0, "door count"),
            front: num(d.front, 1.5, "front offset"),
            rear: num(d.rear, 1.5, "rear offset"),
          },
        ];
      }),
    );
  if (raw.sections !== undefined)
    t.sections = Object.fromEntries(
      Object.entries(object(raw.sections, "sections")).map(([key, v]) => {
        const s = object(v, "sections." + key);
        const section: SectionConfig = {
          type: choice(
            s.type,
            DEFAULT_SECTION.type,
            Object.keys(SEATING_TYPES) as SectionConfig["type"][],
            "seating type",
          ),
          seatsPerRow: num(s.seatsPerRow, 2, "seats per row"),
          occupiedWidth: num(s.occupiedWidth, 0.8, "occupied width"),
        };
        if (s.direction !== undefined)
          section.direction = choice<"left" | "right">(
            s.direction,
            "right",
            ["left", "right"],
            "seat direction",
          );
        return [key, section];
      }),
    );
  return t;
}
export function validatePreset(value: unknown): { preset: DesignPreset; adjusted: boolean } {
  const raw = object(value, "Train");
  if (raw.version !== PRESET_VERSION) throw Error("Unsupported train file version. Expected version 2.");
  const input = object(raw.design, "design"),
    defaultDesign = newDesign();
  const globalRaw = input.globals === undefined ? {} : object(input.globals, "globals");
  const globals = { ...DEFAULT_GLOBALS };
  for (const key of Object.keys(globals) as (keyof GlobalConfig)[]) {
    const v = globalRaw[key],
      fallback = globals[key];
    (globals as unknown as Record<string, unknown>)[key] =
      key === "lowerFloorHeight" && (v === null || v === undefined)
        ? null
        : typeof fallback === "boolean"
          ? bool(v, fallback, key)
          : num(v, fallback ?? 0.35, key);
  }
  const types = input.carTypes === undefined ? defaultDesign.carTypes : input.carTypes;
  if (!Array.isArray(types) || types.length === 0 || types.length > 100)
    throw Error("carTypes must contain 1–100 entries.");
  const carTypes = types.map(carType);
  const ids = new Set(carTypes.map((t) => t.id));
  if (ids.size !== carTypes.length || carTypes.some((t) => !t.id))
    throw Error("Car type IDs must be nonempty and unique.");
  const defaultTypeId = str(input.defaultTypeId, carTypes[0].id, "defaultTypeId");
  if (!ids.has(defaultTypeId)) throw Error("Default car type does not exist.");
  const instances =
    input.cars === undefined ? [{ id: "car-1", typeId: defaultTypeId, reversed: false }] : input.cars;
  if (!Array.isArray(instances) || !instances.length || instances.length > 200)
    throw Error("cars must contain 1–200 entries.");
  const cars = instances.map((v, i) => {
    const c = object(v, "cars[" + i + "]");
    const car = {
      id: str(c.id, "car-" + (i + 1), "car id"),
      typeId: str(c.typeId, defaultTypeId, "typeId"),
      reversed: bool(c.reversed, false, "reversed"),
    };
    if (!ids.has(car.typeId)) throw Error("Car instance references an unknown type.");
    return car;
  });
  if (new Set(cars.map((c) => c.id)).size !== cars.length || cars.some((c) => !c.id))
    throw Error("Car instance IDs must be nonempty and unique.");
  const bogies = { ...defaultDesign.bogies };
  if (input.bogies !== undefined) {
    const raw = object(input.bogies, "bogies");
    bogies.mode = choice(raw.mode, bogies.mode, ["standard", "jacobs", "equal"], "bogie mode");
    bogies.alignment = choice(raw.alignment, bogies.alignment, ["offset", "centers"], "bogie alignment");
    bogies.rearOverride = bool(raw.rearOverride, false, "rear override");
    bogies.rearInitialized = bool(raw.rearInitialized, false, "rear offset initialized");
    for (const key of ["diameter", "wheelbase", "offset", "centerDistance", "frontOffset", "rearOffset", "count"] as const)
      bogies[key] = num(raw[key], bogies[key], key);
    for (const key of ["axles", "articulatedAxles"] as const) {
      const v = num(raw[key], bogies[key], key);
      if (v !== 1 && v !== 2) throw Error(`${key} must be 1 or 2.`);
      bogies[key] = v;
    }
  }
  const requested = { notes: str(input.notes, "", "notes"), globals, carTypes, cars, defaultTypeId, bogies };
  const design = normalizeDesign(requested);
  const stats = setStatistics(design);
  return {
    preset: {
      version: 2,
      name: str(raw.name, "Untitled train", "name").trim() || "Untitled train",
      invalid: stats.bogies.errors.length > 0 || stats.cabErrors.length > 0,
      design,
    },
    adjusted: JSON.stringify(requested) !== JSON.stringify(design),
  };
}
export function parsePreset(text: string) {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    throw Error("Invalid JSON. Check the file syntax.");
  }
  return validatePreset(raw);
}
export function serializePreset(preset: DesignPreset): string {
  return JSON.stringify(validatePreset(preset).preset, null, 2) + "\n";
}
export function presetFilename(name: string): string {
  return (
    (name
      .trim()
      .replace(/[^a-z0-9_-]+/gi, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 80) || "train-design") + ".json"
  );
}
export async function loadDefaultPresetLibrary(): Promise<DesignPreset[]> {
  const manifest = await fetch("./presets/index.json", { cache: "no-store" });
  if (!manifest.ok) throw Error(`Could not read the default preset list (${manifest.status}).`);
  const files: unknown = await manifest.json();
  if (!Array.isArray(files) || files.some(file => typeof file !== "string" ||
    !/^[^/\\]+\.json$/i.test(file) || file === "index.json"))
    throw Error("Invalid default preset list.");
  return Promise.all(files.map(async (file: string) => {
    const response = await fetch(`./presets/${encodeURIComponent(file)}`);
    if (!response.ok) throw Error(`Could not read ${file} (${response.status}).`);
    return parsePreset(await response.text()).preset;
  }));
}
export function readPresetLibrary(): DesignPreset[] {
  try {
    const raw: unknown = JSON.parse(globalThis.localStorage?.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(raw)
      ? raw.flatMap((v) => {
          try {
            return [validatePreset(v).preset];
          } catch {
            return [];
          }
        })
      : [];
  } catch {
    return [];
  }
}
export function writePresetLibrary(items: readonly DesignPreset[]): boolean {
  try {
    if (!globalThis.localStorage) return false;
    globalThis.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    return true;
  } catch {
    return false;
  }
}
export function downloadPreset(preset: DesignPreset) {
  const url = URL.createObjectURL(new Blob([serializePreset(preset)], { type: "application/json" }));
  const link = document.createElement("a");
  try {
    link.href = url;
    link.download = presetFilename(preset.name);
    document.body.appendChild(link);
    link.click();
  } finally {
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}

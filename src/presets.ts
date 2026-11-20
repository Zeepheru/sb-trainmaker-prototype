import { DEFAULTS, DEFAULT_SECTION, DEFAULT_OPTIONS, SEATING_TYPES } from "./config.ts";
import { normalize, calculate } from "./model.ts";
import type {
  LayoutOptions,
  Preset,
  SectionConfig,
  SeatingType,
  TrainConfig,
  ValidatedPreset,
} from "./types.ts";

export const PRESET_VERSION = 1;
const STORAGE_KEY = "train-layout-presets-v1";
const record = (v: unknown): v is Record<string, unknown> =>
  v !== null && typeof v === "object" && !Array.isArray(v);

function numericSetting(raw: Record<string, unknown>, key: string, fallback: number, path: string): number {
  const value = Object.hasOwn(raw, key) ? raw[key] : fallback;
  if (typeof value !== "number" || !Number.isFinite(value))
    throw new Error(`${path}.${key} must be a finite number.`);
  return value;
}

function numericSettings(raw: unknown): TrainConfig {
  if (!record(raw)) throw new Error("config must be an object.");
  const config = { ...DEFAULTS };
  for (const key of Object.keys(DEFAULTS) as (keyof TrainConfig)[]) {
    config[key] = numericSetting(raw, key, DEFAULTS[key], "config");
  }
  return config;
}

function sectionSettings(raw: unknown, path: string): SectionConfig {
  if (!record(raw)) throw new Error(`${path} must be an object.`);
  const type = Object.hasOwn(raw, "type") ? raw.type : DEFAULT_SECTION.type;
  const seatsPerRow = numericSetting(raw, "seatsPerRow", DEFAULT_SECTION.seatsPerRow, path);
  const occupiedWidth = numericSetting(raw, "occupiedWidth", DEFAULT_SECTION.occupiedWidth, path);
  if (typeof type !== "string" || !Object.hasOwn(SEATING_TYPES, type))
    throw new Error(`Unknown seating type in ${path}.`);
  return { type: type as SeatingType, seatsPerRow, occupiedWidth };
}

function migrateAlias(source: Record<string, unknown> | undefined, key: string, aliases: string[]): boolean {
  if (!source || Object.hasOwn(source, key)) return false;
  const alias = aliases.find((name) => Object.hasOwn(source, name));
  if (!alias) return false;
  source[key] = source[alias];
  return true;
}

// Only setting keys are accepted into app state; derived geometry is rebuilt.
export function validatePreset(raw: unknown): ValidatedPreset {
  if (!record(raw)) throw new Error("A preset must be a JSON object.");
  if (raw.version !== undefined && raw.version !== PRESET_VERSION)
    throw new Error(`Unsupported preset version: ${raw.version}.`);
  if (raw.name !== undefined && typeof raw.name !== "string") throw new Error("Preset name must be text.");
  const name = raw.name?.trim() || "Untitled preset";
  if (!record(raw.config)) throw new Error("config must be an object.");
  const sourceConfig = { ...raw.config };
  const sourceOptions = record(raw.options) ? { ...raw.options } : undefined;
  let migrated = false;
  // Use the first end from older presets, falling back to the second when only
  // that end was specified. Explicit shared settings take priority.
  for (const [key, aliases] of [
    ["endLength", ["end1Length", "end2Length"]],
    ["gangwayWidth", ["end1GangwayWidth", "end2GangwayWidth"]],
  ] as const) {
    if (migrateAlias(sourceConfig, key, [...aliases])) migrated = true;
  }
  if (migrateAlias(sourceOptions, "showGangways", ["end1Gangway", "end2Gangway"])) migrated = true;
  const requestedConfig = numericSettings(sourceConfig);
  const config = normalize(requestedConfig);
  const count = (config.doorCount + 1) * 2;
  const suppliedSections = raw.sections;
  if (
    suppliedSections !== undefined &&
    (!Array.isArray(suppliedSections) || suppliedSections.length !== count)
  ) {
    throw new Error(`sections must contain ${count} entries in A1, B1, A2, B2 order.`);
  }
  const requestedSections = Array.from({ length: count }, (_, i) => {
    return sectionSettings(suppliedSections === undefined ? {} : suppliedSections[i], `sections[${i}]`);
  });
  if (raw.options !== undefined && !record(raw.options)) throw new Error("options must be an object.");
  const options = { ...DEFAULT_OPTIONS };
  for (const key of Object.keys(DEFAULT_OPTIONS) as (keyof LayoutOptions)[]) {
    const fallback = DEFAULT_OPTIONS[key];
    const value = sourceOptions && Object.hasOwn(sourceOptions, key) ? sourceOptions[key] : fallback;
    if (typeof value !== "boolean") throw new Error(`options.${key} must be true or false.`);
    options[key] = value;
  }
  const sections = calculate(config, requestedSections).sections.map((s) => ({ ...s.config }));
  const changed = <T extends object>(before: T, after: T): boolean =>
    (Object.keys(before) as (keyof T)[]).some((key) => before[key] !== after[key]);
  const adjusted =
    migrated ||
    changed(requestedConfig, config) ||
    sections.some((section, i) => changed(requestedSections[i], section));
  return { preset: { version: PRESET_VERSION, name, config, sections, options }, adjusted };
}

export function parsePreset(text: string): ValidatedPreset {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new Error("Invalid JSON. Check the file syntax.");
  }
  return validatePreset(raw);
}
export function serializePreset(preset: Preset): string {
  return JSON.stringify(validatePreset(preset).preset, null, 2) + "\n";
}
export function presetFilename(name: string): string {
  return (
    (name
      .trim()
      .replace(/[^a-z0-9_-]+/gi, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 80) || "train-layout") + ".json"
  );
}
export function readPresetLibrary(): Preset[] {
  try {
    const raw = globalThis.localStorage?.getItem(STORAGE_KEY);
    if (!raw) return [];
    const items: unknown = JSON.parse(raw);
    if (!Array.isArray(items)) return [];
    return items.flatMap((item) => {
      try {
        return [validatePreset(item).preset];
      } catch {
        return [];
      }
    });
  } catch {
    return [];
  }
}
export function writePresetLibrary(items: readonly Preset[]): boolean {
  try {
    if (!globalThis.localStorage) return false;
    globalThis.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    return true;
  } catch {
    return false;
  }
}
export function downloadPreset(preset: Preset): void {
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

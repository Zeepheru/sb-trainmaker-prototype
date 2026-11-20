import {DEFAULTS, DEFAULT_SECTION, DEFAULT_OPTIONS, SEATING_TYPES} from './config.js';
import {normalize, calculate} from './model.js';

export const PRESET_VERSION = 1;
const STORAGE_KEY = 'train-layout-presets-v1';
const record = v => v !== null && typeof v === 'object' && !Array.isArray(v);
function numericSettings(raw, defaults, path) {
  if (!record(raw)) throw new Error(`${path} must be an object.`);
  return Object.fromEntries(Object.entries(defaults).map(([key, fallback]) => {
    const value = Object.hasOwn(raw, key) ? raw[key] : fallback;
    if (typeof fallback === 'number' && !Number.isFinite(value)) throw new Error(`${path}.${key} must be a finite number.`);
    return [key, value];
  }));
}

// Only setting keys are accepted into app state; derived geometry is rebuilt.
export function validatePreset(raw) {
  if (!record(raw)) throw new Error('A preset must be a JSON object.');
  if (raw.version !== undefined && raw.version !== PRESET_VERSION) throw new Error(`Unsupported preset version: ${raw.version}.`);
  if (raw.name !== undefined && typeof raw.name !== 'string') throw new Error('Preset name must be text.');
  const name = raw.name?.trim() || 'Untitled preset';
  if (!record(raw.config)) throw new Error('config must be an object.');
  const sourceConfig = {...raw.config};
  const sourceOptions = record(raw.options) ? {...raw.options} : raw.options;
  let migrated = false;
  // Use the first end from older presets, falling back to the second when only
  // that end was specified. Explicit shared settings take priority.
  for (const [key, aliases, source] of [
    ['endLength', ['end1Length', 'end2Length'], sourceConfig],
    ['gangwayWidth', ['end1GangwayWidth', 'end2GangwayWidth'], sourceConfig],
    ['showGangways', ['end1Gangway', 'end2Gangway'], sourceOptions],
  ]) {
    if (!source || Object.hasOwn(source, key)) continue;
    const alias = aliases.find(name => Object.hasOwn(source, name));
    if (alias) {source[key] = source[alias]; migrated = true;}
  }
  const requestedConfig = numericSettings(sourceConfig, DEFAULTS, 'config');
  const config = normalize(requestedConfig);
  const count = (config.doorCount + 1) * 2;
  if (raw.sections !== undefined && (!Array.isArray(raw.sections) || raw.sections.length !== count)) {
    throw new Error(`sections must contain ${count} entries in A1, B1, A2, B2 order.`);
  }
  const requestedSections = Array.from({length: count}, (_, i) => {
    const section = numericSettings(raw.sections === undefined ? {} : raw.sections[i], DEFAULT_SECTION, `sections[${i}]`);
    if (typeof section.type !== 'string' || !Object.hasOwn(SEATING_TYPES, section.type)) throw new Error(`Unknown seating type in sections[${i}].`);
    return section;
  });
  if (raw.options !== undefined && !record(raw.options)) throw new Error('options must be an object.');
  const options = Object.fromEntries(Object.entries(DEFAULT_OPTIONS).map(([key, fallback]) => {
    const value = sourceOptions && Object.hasOwn(sourceOptions, key) ? sourceOptions[key] : fallback;
    if (typeof value !== 'boolean') throw new Error(`options.${key} must be true or false.`);
    return [key, value];
  }));
  const sections = calculate(config, requestedSections).sections.map(s => ({...s.config}));
  const changed = (before, after) => Object.keys(before).some(key => before[key] !== after[key]);
  const adjusted = migrated || changed(requestedConfig, config) || sections.some((section, i) => changed(requestedSections[i], section));
  return {preset: {version: PRESET_VERSION, name, config, sections, options}, adjusted};
}

export function parsePreset(text) {
  let raw;
  try {raw = JSON.parse(text);} catch {throw new Error('Invalid JSON. Check the file syntax.');}
  return validatePreset(raw);
}
export function serializePreset(preset) {
  return JSON.stringify(validatePreset(preset).preset, null, 2) + '\n';
}
export function presetFilename(name) {
  return (name.trim().replace(/[^a-z0-9_-]+/gi, '-').replace(/^-+|-+$/g, '').slice(0, 80) || 'train-layout') + '.json';
}
export function readPresetLibrary() {
  try {
    const raw = globalThis.localStorage?.getItem(STORAGE_KEY);
    if (!raw) return [];
    const items = JSON.parse(raw);
    if (!Array.isArray(items)) return [];
    return items.flatMap(item => {try {return [validatePreset(item).preset];} catch {return [];}});
  } catch {return [];}
}
export function writePresetLibrary(items) {
  try {
    if (!globalThis.localStorage) return false;
    globalThis.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    return true;
  } catch {return false;}
}
export function downloadPreset(preset) {
  const url = URL.createObjectURL(new Blob([serializePreset(preset)], {type: 'application/json'}));
  const link = document.createElement('a');
  try {
    link.href = url; link.download = presetFilename(preset.name);
    document.body.appendChild(link); link.click();
  } finally {
    link.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}

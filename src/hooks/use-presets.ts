import { useRef, useState } from "react";
import type { ChangeEvent } from "react";
import {
  downloadPreset,
  loadDefaultPresetLibrary,
  parsePreset,
  readPresetLibrary,
  validatePreset,
  writePresetLibrary,
} from "../presets.ts";
import type { Design, DesignPreset as Preset } from "../design.ts";
const snapshot = (design: Design, name: string) => JSON.stringify([name.trim() || "Untitled train", design]);
type ValidatedPreset = ReturnType<typeof validatePreset>;

interface PresetSource {
  design: Design;
  onLoad: (preset: Preset) => void;
}

const errorMessage = (error: unknown): string => (error instanceof Error ? error.message : String(error));

export function usePresets({ design, onLoad }: PresetSource) {
  const [presets, setPresets] = useState(readPresetLibrary);
  const [presetName, setPresetName] = useState("My preset");
  const [chosenPreset, setChosenPreset] = useState("");
  const [presetStatus, setPresetStatus] = useState("");
  const [presetError, setPresetError] = useState(false);
  const [importing, setImporting] = useState(false);
  const [loadingDefaults, setLoadingDefaults] = useState(false);
  const [savedSnapshot, setSavedSnapshot] = useState<string | null>(null);
  const current = useRef({ design, presetName, savedSnapshot, presets });
  current.current = { design, presetName, savedSnapshot, presets };
  function confirmReplace() {
    const { design, presetName, savedSnapshot } = current.current;
    return savedSnapshot === snapshot(design, presetName) ||
      window.confirm("The current design has unsaved changes. Discard them and load another preset?");
  }
  function currentPreset(): Preset {
    return validatePreset({
      name: presetName,
      version: 2,
      design,
    }).preset;
  }
  function presetFeedback(text: string, error = false) {
    setPresetStatus(text);
    setPresetError(error);
  }
  function applyPreset({ preset, adjusted }: ValidatedPreset) {
    onLoad(preset);
    setPresetName(preset.name);
    setSavedSnapshot(snapshot(preset.design, preset.name));
    presetFeedback(
      `Loaded “${preset.name}”.${adjusted ? " Values adjusted to current ranges and layout limits." : ""}`,
    );
  }
  function savePreset() {
    const preset = currentPreset();
    const items = [...presets.filter((p) => p.name !== preset.name), preset];
    setPresets(items);
    setChosenPreset(preset.name);
    setPresetName(preset.name);
    setSavedSnapshot(snapshot(design, preset.name));
    const persisted = writePresetLibrary(items);
    presetFeedback(
      persisted
        ? `Saved “${preset.name}” in this browser.`
        : `Saved “${preset.name}” for this session. Browser storage is unavailable; export JSON to keep it.`,
    );
  }
  async function importPreset(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget,
      file = input.files?.[0];
    if (!file) return;
    setImporting(true);
    try {
      const result = parsePreset(await file.text());
      if (confirmReplace()) {
        applyPreset(result);
        setChosenPreset("");
      }
    } catch (error) {
      presetFeedback(`Could not load preset: ${errorMessage(error)}`, true);
    } finally {
      input.value = "";
      setImporting(false);
    }
  }
  function loadPreset(name: string) {
    try {
      const result = validatePreset(presets.find((preset) => preset.name === name));
      if (!confirmReplace()) return;
      applyPreset(result);
      setChosenPreset(name);
    } catch (error) {
      presetFeedback(`Could not load preset: ${errorMessage(error)}`, true);
    }
  }
  async function loadDefaults() {
    setLoadingDefaults(true);
    try {
      const defaults = await loadDefaultPresetLibrary();
      if (!defaults.length) {
        presetFeedback("No default presets are available.");
        return;
      }
      const existing = current.current.presets;
      const names = new Set(existing.map(p => p.name));
      const additions = defaults.filter(p => {
        if (names.has(p.name)) return false;
        names.add(p.name);
        return true;
      });
      const items = [...existing, ...additions];
      setPresets(items);
      const persisted = writePresetLibrary(items);
      presetFeedback(`Added ${additions.length} default preset${additions.length === 1 ? "" : "s"}. Existing presets were kept.${persisted ? "" : " Browser storage is unavailable; presets are available for this session."}`);
    } catch (error) {
      presetFeedback(`Could not load default presets: ${errorMessage(error)}`, true);
    } finally {
      setLoadingDefaults(false);
    }
  }
  function exportPreset() {
    try {
      const preset = currentPreset();
      downloadPreset(preset);
      setSavedSnapshot(snapshot(design, preset.name));
      presetFeedback("Preset JSON exported.");
    } catch (error) {
      presetFeedback(`Could not export preset: ${errorMessage(error)}`, true);
    }
  }
  return {
    presets,
    presetName,
    setPresetName,
    chosenPreset,
    presetStatus,
    presetError,
    importing,
    loadingDefaults,
    busy: importing || loadingDefaults,
    hasUnsavedChanges: savedSnapshot !== snapshot(design, presetName),
    savePreset,
    loadPreset,
    loadDefaults,
    importPreset,
    exportPreset,
    deletePreset: (name: string) => {
      const items = presets.filter((p) => p.name !== name);
      setPresets(items);
      if (chosenPreset === name) setChosenPreset("");
      presetFeedback(
        writePresetLibrary(items)
          ? "Saved design deleted."
          : "Deleted for this session; browser storage is unavailable.",
      );
    },
    deleteAll: () => {
      setPresets([]);
      setChosenPreset("");
      presetFeedback(
        writePresetLibrary([])
          ? "Saved designs deleted."
          : "Deleted for this session; browser storage is unavailable.",
      );
    },
  };
}

export type PresetControls = ReturnType<typeof usePresets>;

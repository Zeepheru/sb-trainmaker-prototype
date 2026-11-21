import { useState } from "react";
import type { ChangeEvent } from "react";
import {
  downloadPreset,
  parsePreset,
  readPresetLibrary,
  validatePreset,
  writePresetLibrary,
} from "../presets.ts";
import type { Design, DesignPreset as Preset } from "../design.ts";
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
      applyPreset(result);
      setChosenPreset("");
    } catch (error) {
      presetFeedback(`Could not load preset: ${errorMessage(error)}`, true);
    } finally {
      input.value = "";
      setImporting(false);
    }
  }
  function loadPreset() {
    try {
      applyPreset(validatePreset(presets.find((preset) => preset.name === chosenPreset)));
    } catch (error) {
      presetFeedback(`Could not load preset: ${errorMessage(error)}`, true);
    }
  }
  function exportPreset() {
    try {
      downloadPreset(currentPreset());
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
    setChosenPreset,
    presetStatus,
    presetError,
    importing,
    savePreset,
    loadPreset,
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

import { useState } from "react";
import type { ChangeEvent } from "react";
import {
  downloadPreset,
  parsePreset,
  readPresetLibrary,
  validatePreset,
  writePresetLibrary,
} from "../presets.ts";
import type { LayoutOptions, Preset, SectionConfig, TrainConfig, ValidatedPreset } from "../types.ts";

interface PresetSource {
  config: TrainConfig;
  sections: readonly SectionConfig[];
  options: LayoutOptions;
  onLoad: (preset: Preset) => void;
}

const errorMessage = (error: unknown): string => (error instanceof Error ? error.message : String(error));

export function usePresets({ config, sections, options, onLoad }: PresetSource) {
  const [presets, setPresets] = useState(readPresetLibrary);
  const [presetName, setPresetName] = useState("My preset");
  const [chosenPreset, setChosenPreset] = useState("");
  const [presetStatus, setPresetStatus] = useState("");
  const [presetError, setPresetError] = useState(false);
  const [importing, setImporting] = useState(false);
  function currentPreset(): Preset {
    return validatePreset({
      name: presetName,
      config,
      sections,
      options,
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
  };
}

export type PresetControls = ReturnType<typeof usePresets>;

import { useState } from "react";
import { DEFAULTS, DEFAULT_OPTIONS, DEFAULT_SECTION } from "../config.ts";
import { calculate, limits, normalize } from "../model.ts";
import type { LayoutOptions, Preset, SectionConfig, TrainConfig } from "../types.ts";

const defaultSections = (): SectionConfig[] =>
  Array.from({ length: (DEFAULTS.doorCount + 1) * 2 }, () => ({ ...DEFAULT_SECTION }));

export function useDesigner() {
  const [revision, setRevision] = useState(0);
  const [config, setConfig] = useState<TrainConfig>({ ...DEFAULTS });
  const [sections, setSections] = useState(defaultSections);
  const [options, setOptions] = useState<LayoutOptions>({ ...DEFAULT_OPTIONS });
  const [selected, setSelected] = useState<number | null>(0);
  const [copyMode, setCopyMode] = useState(false);
  const [message, setMessage] = useState("Section A1 selected.");
  const layout = calculate(config, sections, options.standingAllowed);
  const section = selected === null ? null : layout.sections[selected];
  const bounds = limits(config);
  function applyPreset(preset: Preset) {
    setConfig(preset.config);
    setSections(preset.sections);
    setOptions(preset.options);
    setSelected(0);
    setCopyMode(false);
    setRevision((n) => n + 1);
    setMessage("Section A1 selected.");
  }
  function commit(
    nextConfig: TrainConfig,
    nextSections: readonly SectionConfig[],
    preferredIndex = selected,
  ) {
    const resolved = calculate(nextConfig, nextSections, true, preferredIndex ?? undefined);
    setConfig(nextConfig);
    setSections(resolved.sections.map((s) => ({ ...s.config })));
  }
  function updateConfig(name: keyof TrainConfig, value: number) {
    const next = normalize({ ...config, [name]: value });
    commit(next, sections);
    setSelected((i) => (i === null ? null : Math.min(Math.floor(i / 2), next.doorCount) * 2 + (i % 2)));
    setCopyMode(false);
    if (
      (next.doorOffset !== config.doorOffset && name !== "doorOffset") ||
      (next.doorWidth !== config.doorWidth && name !== "doorWidth")
    ) {
      setMessage("Door dimensions adjusted to keep openings and seating sections within the car.");
    }
    if (name !== "endLength" && next.endLength !== config.endLength) {
      setMessage("End occupied lengths adjusted to stop at the nearest doors.");
    }
  }
  function updateSection(patch: Partial<SectionConfig>) {
    if (selected === null) return;
    commit(
      config,
      sections.map((s, i) => (i === selected ? { ...s, ...patch } : s)),
    );
  }
  function copyTo(allSections: boolean) {
    if (selected === null || !section) return;
    const otherSide = selected ^ 1;
    commit(
      config,
      sections.map((s, i) => (allSections || i === otherSide ? { ...section.config } : s)),
    );
    setCopyMode(false);
    setMessage(
      `Copied section ${section.label} to ${allSections ? "all sections" : layout.sections[otherSide].label}. Layouts adapt to the available width.`,
    );
  }
  function pickSection(index: number) {
    if (copyMode && section) {
      if (index === selected) {
        setMessage("Choose a different section to copy from.");
        return;
      }
      updateSection({ ...layout.sections[index].config });
      setCopyMode(false);
      setMessage(`Copied section ${layout.sections[index].label} to section ${section.label}.`);
    } else {
      setSelected(index);
      setMessage(`Section ${layout.sections[index].label} selected.`);
    }
  }
  function resetAll() {
    setConfig({ ...DEFAULTS });
    setSections(defaultSections());
    setRevision((n) => n + 1);
    setOptions({ ...DEFAULT_OPTIONS });
    setSelected(0);
    setCopyMode(false);
    setMessage("All parameters reset to defaults.");
  }
  function updateOption(name: keyof LayoutOptions, value: boolean) {
    setOptions((current) => ({ ...current, [name]: value }));
  }
  function toggleCopyMode() {
    if (!section) return;
    setCopyMode((current) => !current);
  }
  function resetSection() {
    if (!section) return;
    updateSection({
      ...DEFAULT_SECTION,
      seatsPerRow: Math.min(DEFAULT_SECTION.seatsPerRow, section.maxSeats),
    });
    setCopyMode(false);
  }
  function deselectSection() {
    setSelected(null);
    setCopyMode(false);
    setMessage("No section selected.");
  }
  return {
    config,
    options,
    selected,
    copyMode,
    message,
    revision,
    layout,
    section,
    bounds,
    updateConfig,
    updateSection,
    updateOption,
    copyTo,
    pickSection,
    deselectSection,
    toggleCopyMode,
    resetSection,
    resetAll,
    applyPreset,
  };
}

export type Designer = ReturnType<typeof useDesigner>;

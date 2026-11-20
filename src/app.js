import React, { useEffect, useState } from "react";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  Label,
  Slider,
  Switch,
} from "../prototype-ui/src/index.js";
import {
  ASSUMPTIONS as A,
  DEFAULTS,
  DEFAULT_OPTIONS,
  DEFAULT_SECTION,
  PARAMETERS as P,
  SEATING_TYPES,
} from "./config.js";
import { calculate, limits, normalize } from "./model.js";
import { downloadPreset, parsePreset, readPresetLibrary, validatePreset, writePresetLibrary } from "./presets.js";
const h = React.createElement;
const fmt = (n, digits = 2) => n.toFixed(digits);
const panel = (title, description, children, { collapse, ...props } = {}) =>
  h(
    Card,
    props,
    h(
      CardHeader,
      { className: "panel-header" },
      h(CardTitle, { className: "panel-title" }, collapse
        ? h(Button, {
            id: `${collapse.id}-toggle`,
            variant: "ghost",
            className: "panel-toggle",
            "aria-expanded": collapse.expanded,
            "aria-controls": collapse.id,
            "aria-label": `${collapse.expanded ? "Collapse" : "Expand"} ${title}`,
            onClick: collapse.onToggle,
          }, title, h("span", { "aria-hidden": true }, collapse.expanded ? "−" : "+"))
        : title),
      description && (!collapse || collapse.expanded) && h(CardDescription, null, description),
    ),
    h(CardContent, {
      className: "panel-content",
      ...(collapse && { id: collapse.id, hidden: !collapse.expanded, "aria-labelledby": `${collapse.id}-toggle` }),
    }, children),
  );
const line = (x1, y1, x2, y2, props = {}) => h("line", { x1, y1, x2, y2, ...props });
const text = (x, y, content, props = {}) => h("text", { x, y, ...props }, content);

function NumberEntry({ id, label, value, min, max, step, unit, disabled, onChange }) {
  const [draft, setDraft] = useState(String(value));
  useEffect(() => {
    setDraft((current) => (current.trim() !== "" && Number(current) === value ? current : String(value)));
  }, [value, min, max]);
  function normalized(raw) {
    if (raw.trim() === "" || !Number.isFinite(Number(raw))) return null;
    const bounded = Math.max(min, Math.min(max, Number(raw)));
    return Number(Math.max(min, Math.min(max, min + Math.round((bounded - min) / step) * step)).toFixed(6));
  }
  function edit(event) {
    const raw = event.currentTarget.value;
    setDraft(raw);
    const next = normalized(raw);
    // Keep partial and off-step text editable; valid edits update immediately.
    if (next !== null && Math.abs(Number(raw) - next) < 1e-7 && next !== value) onChange(next);
  }
  function commit(event) {
    const next = normalized(event.currentTarget.value);
    setDraft(String(next ?? value));
    if (next !== null && next !== value) onChange(next);
  }
  return h(Input, {
    id,
    type: "text",
    inputMode: step < 1 ? "decimal" : "numeric",
    className: "number-entry",
    suffix: unit || undefined,
    min,
    max,
    step,
    disabled,
    value: draft,
    "aria-label": label,
    title:
      "Type a value. Valid edits apply immediately; Enter or leaving the field rounds and clamps. Escape restores the applied value.",
    onInput: edit,
    onBlur: commit,
    onKeyDown: (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        commit(event);
      }
      if (event.key === "Escape") {
        event.preventDefault();
        setDraft(String(value));
      }
    },
  });
}

function Field({ name, value, onChange, min, max, disabled = false, description, compact = false }) {
  const p = P[name];
  const lower = min ?? p.min;
  const upper = max ?? p.max;
  const resetValue = Math.max(lower, Math.min(p.default, upper));
  return h(
    "div",
    { className: "field" },
    h(
      "div",
      { className: "field-heading" },
      h(Label, { htmlFor: `${name}-number` }, p.label),
      h(NumberEntry, {
        id: `${name}-number`,
        label: p.label,
        value,
        min: lower,
        max: upper,
        step: p.step,
        unit: p.unit,
        disabled: disabled || upper <= lower,
        onChange,
      }),
      h(
        Button,
        {
          variant: "ghost",
          size: "sm",
          disabled: disabled || value === resetValue,
          onClick: () => onChange(resetValue),
          "aria-label": `Reset ${p.label.toLowerCase()}`,
        },
        "Reset",
      ),
    ),
    !compact &&
      h(Slider, {
        id: name,
        min: lower,
        max: Math.max(lower + p.step, upper),
        step: p.step,
        value: [value],
        disabled: disabled || upper <= lower,
        onValueChange: ([v]) => onChange(v),
        "aria-label": `${p.label} slider`,
        "aria-valuetext": `${value} ${p.unit}`,
      }),
    !compact &&
      h(
        "div",
        { className: "range-labels" },
        h("span", null, `${Number(lower.toFixed(2))} ${p.unit}`),
        h("span", null, `${Number(upper.toFixed(2))} ${p.unit}`),
      ),
    !compact && description && h("p", { className: "help" }, description),
  );
}
function Toggle({ id, label, checked, onChange, defaultValue }) {
  return h(
    "div",
    { className: "toggle-row" },
    h(Switch, { id, checked, onCheckedChange: onChange }),
    h(Label, { htmlFor: id }, label),
    h(
      Button,
      {
        variant: "ghost",
        size: "sm",
        disabled: checked === defaultValue,
        onClick: () => onChange(defaultValue),
        "aria-label": `Reset ${label.toLowerCase()}`,
      },
      "Reset",
    ),
  );
}

function Blueprint({ config: c, layout, selected, copyMode, onSection, showStanding, gangways = [] }) {
  const topX = c.width + 1.8,
    topY = 0.7 + (c.height - c.width) / 2;
  const bottom = c.height + 1.5;
  const allOccupied = [...layout.sections.flatMap((s) => s.occupied), ...layout.fixedOccupied];
  return h(
    "div",
    { className: "blueprint-scroll" },
    h(
      "svg",
      {
        className: "blueprint",
        viewBox: `-0.5 -0.1 ${c.length + c.width + 3} ${c.height + 2.3}`,
        role: "group",
        "aria-label": "Live train cross section and clickable interior plan",
      },
      h(
        "defs",
        null,
        h(
          "pattern",
          {
            id: "standing-hatch",
            width: 0.15,
            height: 0.15,
            patternUnits: "userSpaceOnUse",
            patternTransform: "rotate(45)",
          },
          line(0, 0, 0, 0.15, { stroke: "#63a8b5", strokeWidth: 0.035 }),
        ),
        h(
          "mask",
          { id: "standing-mask", maskUnits: "userSpaceOnUse", x: 0, y: 0, width: c.length, height: c.width },
          h("rect", { x: A.wall, y: A.wall, width: layout.innerLength, height: layout.innerWidth, fill: "white" }),
          ...allOccupied.map((r, i) => h("rect", { key: i, ...r, fill: "black" })),
        ),
      ),
      h(
        "g",
        { transform: "translate(0 .7)", className: "drawing" },
        h("rect", { x: 0, y: 0, width: c.width, height: c.height - 0.35, fill: "none" }),
        ...[0.35, c.width - 0.7].map((x, i) =>
          h("rect", { key: i, x, y: c.height - 0.35, width: 0.35, height: 0.35, rx: 0.07, fill: "#e7eff8" }),
        ),
        line(-0.2, c.height, c.width + 0.2, c.height),
        text(c.width / 2, -0.25, `FRONT · ${fmt(c.width)} m`),
        text(c.width / 2, c.height / 2, `${fmt(c.height)} m high`),
      ),
      h(
        "g",
        { transform: `translate(${topX} ${topY})`, className: "drawing" },
        h("rect", { x: 0, y: 0, width: c.length, height: c.width, fill: "#f6f9fd" }),
        showStanding &&
          h("rect", {
            x: 0,
            y: 0,
            width: c.length,
            height: c.width,
            fill: "url(#standing-hatch)",
            mask: "url(#standing-mask)",
            stroke: "none",
          }),
        ...layout.sections.map((s) =>
          h(
            "g",
            {
              key: `section-${s.index}`,
              role: s.hitAreas.length ? "button" : undefined,
              tabIndex: s.hitAreas.length ? 0 : undefined,
              "aria-label": `Section ${s.label}, ${SEATING_TYPES[s.config.type]}, ${s.seats.length} seats${copyMode ? ", copy to selected section" : ""}`,
              "aria-pressed": selected === s.index,
              className: `seating-section ${selected === s.index ? "selected" : ""}`,
              onClick: s.hitAreas.length ? () => onSection(s.index) : undefined,
              onKeyDown: (e) => {
                if (s.hitAreas.length && (e.key === "Enter" || e.key === " ")) {
                  e.preventDefault();
                  onSection(s.index);
                }
              },
            },
            h("title", null, `Section ${s.label} · ${fmt(s.length)} m · ${s.seats.length} seats`),
            ...s.hitAreas.map((r, i) => h("rect", { key: `hit-${i}`, className: "section-hit", ...r })),
            s.config.type === "occupied" &&
              h(
                "g",
                { className: "seat-shapes" },
                ...s.occupied.map((r, i) => h("rect", { key: i, ...r, fill: "#cbd5df" })),
                ...s.occupied.flatMap((r) => [
                  line(r.x, r.y, r.x + r.width, r.y + r.height),
                  line(r.x, r.y + r.height, r.x + r.width, r.y),
                ]),
              ),
            h(
              "g",
              { className: "seat-shapes" },
              ...s.seats.map((r, i) => {
                const back =
                  r.facing === "right"
                    ? [r.x + 0.06, r.y + 0.03, r.x + 0.06, r.y + r.height - 0.03]
                    : r.facing === "left"
                      ? [r.x + r.width - 0.06, r.y + 0.03, r.x + r.width - 0.06, r.y + r.height - 0.03]
                      : r.facing === "down"
                        ? [r.x + 0.03, r.y + 0.06, r.x + r.width - 0.03, r.y + 0.06]
                        : [r.x + 0.03, r.y + r.height - 0.06, r.x + r.width - 0.03, r.y + r.height - 0.06];
                return h(
                  "g",
                  { key: i },
                  h("rect", { x: r.x, y: r.y, width: r.width, height: r.height, fill: "#d7e5f6" }),
                  line(...back, { strokeWidth: 0.05 }),
                );
              }),
            ),
            s.hitAreas.length > 0 && text(s.labelX, s.labelY + 0.07, s.label, { className: "section-label" }),
          ),
        ),
        ...layout.fixedOccupied.map((r) =>
          h(
            "g",
            {
              key: `fixed-end-${r.index}-${r.side}`,
              className: "fixed-end",
              role: "img",
              "aria-label": `End ${r.index + 1} always occupied`,
            },
            h("title", null, `End ${r.index + 1} occupied · ${fmt(r.width)} × ${fmt(r.height)} m`),
            h("rect", { x: r.x, y: r.y, width: r.width, height: r.height, fill: "#cbd5df" }),
            line(r.x, r.y, r.x + r.width, r.y + r.height),
            line(r.x, r.y + r.height, r.x + r.width, r.y),
          ),
        ),
        ...layout.endAreas
          .filter((r) => gangways[r.index])
          .map((r) => {
            const y = r.center - r.gangwayWidth / 2,
              x = r.index === 0 ? -0.25 : c.length;
            return h(
              "g",
              {
                key: `gangway-${r.index}`,
                className: "gangway",
                role: "img",
                "aria-label": `End ${r.index + 1} gangway`,
              },
              h("title", null, `Gangway · ${fmt(r.gangwayWidth)} m wide`),
              line(r.carEnd, y, r.carEnd, y + r.gangwayWidth, { stroke: "#f6f9fd", strokeWidth: 0.08 }),
              // h("rect", { x, y, width: 0.25, height: r.gangwayWidth, fill: "#f6f9fd", strokeDasharray: ".08 .05" }),
              line(x, y, x + 0.25, y),
              line(x, y + r.gangwayWidth, x + 0.25, y + r.gangwayWidth),
            );
          }),
        ...layout.doors.map((d, i) =>
          h(
            "g",
            { key: `door-${i}`, className: "door" },
            ...[0, c.width].map((y, side) =>
              h(
                "g",
                { key: side },
                line(d.x, y, d.x + d.width, y, { stroke: "#f6f9fd", strokeWidth: 0.1 }),
                line(d.x, y, d.x + d.width, y, { strokeDasharray: ".1 .07", strokeWidth: 0.025 }),
                line(d.x, y + (side === 0 ? -0.12 : 0.12), d.x + d.width / 2, y + (side === 0 ? -0.12 : 0.12)),
                line(
                  d.x + d.width / 2,
                  y + (side === 0 ? -0.12 : 0.12),
                  d.x + d.width,
                  y + (side === 0 ? -0.12 : 0.12),
                ),
              ),
            ),
          ),
        ),
        text(c.length / 2, -0.3, `INTERIOR PLAN · ${fmt(c.length)} × ${fmt(c.width)} m`),
      ),
      text(c.width / 2, bottom, "Cross section"),
      text(topX + c.length / 2, bottom, `${c.doorCount} doors per side · ${fmt(c.doorWidth)} m opening`),
    ),
  );
}

export function App() {
  const [compact, setCompact] = useState(false);
  const [collapsedPanels, setCollapsedPanels] = useState({});
  const [presets, setPresets] = useState(readPresetLibrary);
  const [presetName, setPresetName] = useState("My preset");
  const [chosenPreset, setChosenPreset] = useState("");
  const [presetStatus, setPresetStatus] = useState("");
  const [presetError, setPresetError] = useState(false);
  const [importing, setImporting] = useState(false);
  const [revision, setRevision] = useState(0);
  const [config, setConfig] = useState({ ...DEFAULTS });
  const [sections, setSections] = useState(() =>
    Array.from({ length: (DEFAULTS.doorCount + 1) * 2 }, () => ({ ...DEFAULT_SECTION })),
  );
  const [options, setOptions] = useState({ ...DEFAULT_OPTIONS });
  const [selected, setSelected] = useState(0);
  const [copyMode, setCopyMode] = useState(false);
  const [message, setMessage] = useState("Section A1 selected.");
  const layout = calculate(config, sections, options.standingAllowed);
  const section = layout.sections[selected];
  const bounds = limits(config);
  function currentPreset() {
    return validatePreset({ name: presetName, config, sections: layout.sections.map((s) => s.config), options }).preset;
  }
  function presetFeedback(text, error = false) {
    setPresetStatus(text);
    setPresetError(error);
  }
  function applyPreset(result) {
    const { preset, adjusted } = result;
    setConfig(preset.config);
    setSections(preset.sections);
    setOptions(preset.options);
    setPresetName(preset.name);
    setSelected(0);
    setCopyMode(false);
    setRevision((n) => n + 1);
    setMessage("Section A1 selected.");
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
  async function importPreset(event) {
    const input = event.currentTarget,
      file = input.files?.[0];
    if (!file) return;
    setImporting(true);
    try {
      const result = parsePreset(await file.text());
      applyPreset(result);
      setChosenPreset("");
    } catch (error) {
      presetFeedback(`Could not load preset: ${error.message}`, true);
    } finally {
      input.value = "";
      setImporting(false);
    }
  }
  function commit(nextConfig, nextSections, preferredIndex = selected) {
    const resolved = calculate(nextConfig, nextSections, true, preferredIndex);
    setConfig(nextConfig);
    setSections(resolved.sections.map((s) => ({ ...s.config })));
  }
  function updateConfig(name, value) {
    const next = normalize({ ...config, [name]: value });
    commit(next, sections);
    setSelected((i) => Math.min(Math.floor(i / 2), next.doorCount) * 2 + (i % 2));
    setCopyMode(false);
    if (
      (next.doorOffset !== config.doorOffset && name !== "doorOffset") ||
      (next.doorWidth !== config.doorWidth && name !== "doorWidth")
    ) {
      setMessage("Door dimensions adjusted to keep openings and seating sections within the car.");
    }
    if (["endLength"].some((key) => key !== name && next[key] !== config[key])) {
      setMessage("End occupied lengths adjusted to stop at the nearest doors.");
    }
  }
  function updateSection(patch) {
    commit(
      config,
      sections.map((s, i) => (i === selected ? { ...s, ...patch } : s)),
    );
  }
  function copyTo(allSections) {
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
  function pickSection(index) {
    if (copyMode) {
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
    setSections(Array.from({ length: (DEFAULTS.doorCount + 1) * 2 }, () => ({ ...DEFAULT_SECTION })));
    setRevision((n) => n + 1);
    setOptions({ ...DEFAULT_OPTIONS });
    setSelected(0);
    setCopyMode(false);
    setMessage("All parameters reset to defaults.");
  }
  const field = (name) =>
    h(Field, {
      key: name,
      compact,
      name,
      value: config[name],
      max: bounds[name],
      onChange: (value) => updateConfig(name, value),
      description:
        name === "doorOffset"
          ? "Car end to the nearest edge of the end door. Doors are paired and evenly spaced."
          : name === "standingDensity"
            ? "Standing passengers per square metre. Standing capacity is rounded down; total capacity includes seated passengers."
            : name === "aisleWidth"
              ? "Applies to every bay. Offsets are calculated separately from each bay’s two layouts."
              : name === "height"
                ? "Visual only; does not affect capacity."
                : name === "seatPitch"
                  ? "Distance between successive rows; used for same-direction transverse seats only."
                  : undefined,
    });
  const configurationPanel = (id, title, description, children) => panel(title, description, children, {
    collapse: {
      id: `config-${id}`,
      expanded: !collapsedPanels[id],
      onToggle: () => setCollapsedPanels((current) => ({ ...current, [id]: !current[id] })),
    },
  });
  return h(
    "main",
    { key: revision, className: compact ? "super-compact" : undefined },
    h(
      "header",
      { className: "page-header" },
      h(
        "div",
        null,
        h("h1", null, "Train interior designer"),
        h("p", { className: "help" }, "Subway Builder · single-car passenger layout prototype"),
      ),
      h(
        "div",
        { className: "header-actions" },
        h(Switch, { id: "super-compact", checked: compact, onCheckedChange: setCompact }),
        h(Label, { htmlFor: "super-compact" }, "Super-compact"),
        h(Button, { variant: "outline", size: "sm", onClick: resetAll }, "Reset all"),
      ),
    ),
    h(
      Card,
      { className: "presets-panel" },
      h(
        "div",
        { className: "preset-toolbar" },
        h(Label, { htmlFor: "preset-name" }, "Presets"),
        h(Input, {
          id: "preset-name",
          className: "preset-name",
          value: presetName,
          placeholder: "Preset name",
          "aria-label": "Preset name",
          onChange: (e) => setPresetName(e.target.value),
        }),
        h(Button, { size: "sm", variant: "outline", disabled: importing, onClick: savePreset }, "Save preset"),
        h(
          "select",
          {
            id: "saved-presets",
            className: "preset-select",
            value: chosenPreset,
            "aria-label": "Saved presets",
            onChange: (e) => setChosenPreset(e.target.value),
          },
          h("option", { value: "" }, "Choose saved preset"),
          ...presets.map((p) => h("option", { key: p.name, value: p.name }, p.name)),
        ),
        h(
          Button,
          {
            size: "sm",
            variant: "outline",
            disabled: !chosenPreset || importing,
            onClick: () => {
              try {
                applyPreset(validatePreset(presets.find((p) => p.name === chosenPreset)));
              } catch (error) {
                presetFeedback(`Could not load preset: ${error.message}`, true);
              }
            },
          },
          "Load preset",
        ),
        h("input", {
          id: "preset-file",
          type: "file",
          accept: ".json,application/json",
          hidden: true,
          disabled: importing,
          onChange: importPreset,
          "aria-label": "Import preset JSON file",
        }),
        h(
          Button,
          {
            size: "sm",
            variant: "outline",
            disabled: importing,
            onClick: () => document.getElementById("preset-file").click(),
          },
          importing ? "Loading…" : "Import JSON",
        ),
        h(
          Button,
          {
            size: "sm",
            variant: "outline",
            disabled: importing,
            onClick: () => {
              try {
                downloadPreset(currentPreset());
                presetFeedback("Preset JSON exported.");
              } catch (error) {
                presetFeedback(`Could not export preset: ${error.message}`, true);
              }
            },
          },
          "Export JSON",
        ),
      ),
      presetStatus && h("p", { className: "preset-status help", role: presetError ? "alert" : "status" }, presetStatus),
    ),
    panel(
      "Car layout",
      "",
      h(
        React.Fragment,
        null,
        h(Blueprint, {
          config,
          layout,
          selected,
          copyMode,
          onSection: pickSection,
          showStanding: options.showStanding && options.standingAllowed,
          gangways: [options.showGangways, options.showGangways],
        }),
        h(
          "div",
          { className: "legend" },
          h("span", null, h("i", { className: "key-seat" }), "Seat"),
          h("span", null, h("i", { className: "key-standing" }), "Standing space"),
          h("span", null, h("i", { className: "key-selected" }), "Selected section"),
          h("span", null, h("i", { className: "key-occupied" }), "Occupied"),
        ),
        h(
          "p",
          { className: "status", role: "status" },
          copyMode
            ? `Section ${section.label} is the target. Click another section to copy its arrangement here.`
            : message,
        ),
      ),
    ),
    h(
      "section",
      { className: "statistics", "aria-label": "Calculated statistics" },
      h(
        Card,
        null,
        h(
          CardContent,
          { className: "statistics-content" },
          h(
            "dl",
            { className: "stat-list" },
            ...[
              ["Seats", layout.seats, "seats"],
              ["Standing passengers", layout.standingPassengers, "standing-passengers"],
              ["Total passengers", layout.totalPassengers, "total-passengers"],
              ["Standing area", `${fmt(layout.standingArea)} m²`, "standing"],
              ["Interior floor", `${fmt(layout.floorArea)} m²`, "floor"],
              ["Non-standing area", `${fmt(layout.occupiedArea)} m²`, "occupied"],
            ].map(([label, value, id]) =>
              h(
                "div",
                { key: id, className: "stat" },
                h("dt", null, label),
                h("dd", { "data-testid": `stat-${id}` }, value),
              ),
            ),
          ),
        ),
      ),
    ),
    h(
      "div",
      { className: "configuration" },
      configurationPanel(
        "dimensions",
        "Train dimensions",
        "External dimensions; floor area excludes 100 mm walls.",
        h("div", { className: "fields" }, ...["length", "width", "height"].map(field)),
      ),
      configurationPanel(
        "doors",
        "Doors",
        "Matching doors on both sides. Ranges adapt to available length.",
        h("div", { className: "fields" }, ...["doorCount", "doorOffset", "doorWidth"].map(field)),
      ),
      configurationPanel(
        "section",
        `Section ${section.label}`,
        `${fmt(section.length)} m long · ${fmt(section.depth)} m layout depth · ${section.seats.length} seats · ${fmt(section.standingArea)} m² standing`,
        h(
          "div",
          { className: "fields" },
          h(
            "div",
            { className: "field" },
            h(
              "div",
              { className: "field-heading" },
              h(Label, { htmlFor: "seating-type" }, "Seating arrangement"),
              h(
                Button,
                {
                  variant: "ghost",
                  size: "sm",
                  disabled: section.config.type === DEFAULT_SECTION.type,
                  onClick: () => updateSection({ type: DEFAULT_SECTION.type }),
                  "aria-label": "Reset seating arrangement",
                },
                "Reset",
              ),
            ),
            h(
              "select",
              {
                id: "seating-type",
                value: section.config.type,
                onChange: (e) => updateSection({ type: e.target.value }),
              },
              ...Object.entries(SEATING_TYPES).map(([value, label]) => h("option", { key: value, value }, label)),
            ),
          ),
          ["transverse", "box"].includes(section.config.type) &&
            h(Field, {
              key: `seats-${selected}`,
              name: "seatsPerRow",
              compact,
              value: section.config.seatsPerRow,
              max: section.maxSeats,
              onChange: (value) => updateSection({ seatsPerRow: value }),
              description: "Limit accounts for the opposite layout and the global minimum aisle width.",
            }),
          section.config.type === "occupied" &&
            h(Field, {
              key: `occupied-${selected}`,
              name: "occupiedWidth",
              compact,
              value: section.config.occupiedWidth,
              max: section.maxOccupiedWidth,
              onChange: (value) => updateSection({ occupiedWidth: value }),
              description: "Measured inward from the wall. Limited by the opposite layout and the minimum aisle width.",
            }),
          h(
            "div",
            { className: "button-row" },
            h(Button, { size: "sm", variant: "outline", onClick: () => copyTo(false) }, "Copy to other side"),
            h(Button, { size: "sm", variant: "outline", onClick: () => copyTo(true) }, "Copy to all"),
            h(
              Button,
              {
                size: "sm",
                variant: copyMode ? "secondary" : "outline",
                onClick: () => setCopyMode(!copyMode),
                "aria-pressed": copyMode,
              },
              copyMode ? "Cancel copy" : "Copy from another section",
            ),
            h(
              Button,
              {
                variant: "ghost",
                onClick: () => {
                  updateSection({
                    ...DEFAULT_SECTION,
                    seatsPerRow: Math.min(DEFAULT_SECTION.seatsPerRow, section.maxSeats),
                  });
                  setCopyMode(false);
                },
              },
              "Reset section",
            ),
          ),
          section.seats.length === 0 &&
            !["empty", "occupied"].includes(section.config.type) &&
            h(
              "p",
              { className: "help" },
              "This section is too short for this seating arrangement. Its floor remains available for standing.",
            ),
        ),
      ),
      configurationPanel(
        "seats-standing",
        "Seats & standing",
        "Seat dimensions apply to all seating sections.",
        h(
          "div",
          { className: "fields" },
          field("seatWidth"),
          field("seatPitch"),
          field("aisleWidth"),
          field("standingDensity"),
          h(Toggle, {
            id: "standing-allowed",
            label: "Allow standing",
            checked: options.standingAllowed,
            defaultValue: DEFAULT_OPTIONS.standingAllowed,
            onChange: (v) => setOptions((o) => ({ ...o, standingAllowed: v })),
          }),
          h(Toggle, {
            id: "show-standing",
            label: "Show standing space",
            checked: options.showStanding,
            defaultValue: DEFAULT_OPTIONS.showStanding,
            onChange: (v) => setOptions((o) => ({ ...o, showStanding: v })),
          }),
        ),
      ),
      configurationPanel(
        "ends",
        "Car ends",
        "Separate end sections with centered passages; shared settings for both ends.",
        h(
          "div",
          { className: "fields" },
          field("endLength"),
          field("gangwayWidth"),
          h(
            "p",
            { className: "help" },
            `Centered passage: ${fmt(layout.endAreas[0].height)} m (greater of gangway and minimum aisle widths). Occupied areas sit on both sides, separate from the seating bays.`,
          ),
          h(Toggle, {
            id: "show-gangways",
            label: "Show gangways",
            checked: options.showGangways,
            defaultValue: DEFAULT_OPTIONS.showGangways,
            onChange: (v) => setOptions((o) => ({ ...o, showGangways: v })),
          }),
        ),
      ),
    ),
    h(
      "details",
      { className: "assumptions" },
      h("summary", null, "Calculation assumptions"),
      h(
        "p",
        null,
        "Standing area is interior floor area minus seating footprints, reserved seat clearances and occupied footprints. Door vestibules and unused section length count as standing area. Standing capacity is the usable standing area multiplied by standing density, rounded down to whole passengers. Total capacity adds one passenger per seat. Turning standing off sets standing area and standing capacity to zero.",
      ),
      h(
        "p",
        null,
        `Seat depth is 500 mm. Seat-edge clearance is ${A.seatEdgeClearance * 1000} mm: toward the aisle for longitudinal seats and ahead of the leading forward-facing row for same-direction transverse seats. This clearance stays inside the bay and is excluded from standing space. Same-direction transverse seating also reserves the space between its rows; box seating reserves ${A.boxGap * 1000} mm between facing seat edges. The global minimum aisle width limits seating in every bay. The aisle offset and selection boundary are calculated from the widths of those layouts. Standing area uses the actual unoccupied floor, without subtracting a separate aisle strip. Copies adapt seat counts and occupied widths to the destination bay. Box layouts use the same seats-per-row setting. Occupied sections use their configured width measured from the wall, preserving the minimum aisle width.`,
      ),
      h(
        "p",
        null,
        "Each end is a separate occupied–passage–occupied section. Its passage stays centered and is the greater of gangway width and minimum aisle width. End sections cannot be selected and remain occupied along the sides regardless of gangway visibility. Adjacent seating bays, including their aisle and selection bounds, stop at the end-section edge. The clear end passage counts toward standing capacity separately from the seating bays.",
      ),
      h(
        "p",
        null,
        "Each bay has two independent sections: side A at the top and side B at the bottom of the plan. Seat rows and banks are centred within each section. Door-count changes preserve section settings by bay and side; new sections use longitudinal seating. Values are held in memory for this prototype.",
      ),
    ),
  );
}

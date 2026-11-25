import test from "node:test";
import assert from "node:assert/strict";
import React from "react";
import { App } from "../src/app.jsx";
import { useDesigner } from "../src/hooks/use-designer.ts";
import { usePresets } from "../src/hooks/use-presets.ts";
import { useTheme } from "../src/hooks/use-theme.ts";
import { Field, Panel, Toggle, OverrideField } from "../src/components/controls.jsx";
import { Input, Slider } from "../prototype-ui/src/index.js";
import {
  CarsTab,
  CarStatistics,
  ConfigPanel,
  GlobalField,
  GeneralTab,
  SectionEditor,
  SetNavigator,
  SetsTab,
  StatsSidebar,
} from "../src/components/train-editor.jsx";
import { TrainBlueprint, FrontView } from "../src/components/train-blueprint.jsx";
import { CostTab } from "../src/components/performance-panel.jsx";
import { DropdownSelect } from "../src/components/dropdown.jsx";
import { DECK_MODES, DESIGN_PARAMETERS, GEOMETRY } from "../src/design-config.ts";
import { calculateCar, initialDesign, normalizeDesign, doorSectionBounds } from "../src/train-model.ts";
const internals = React.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED;
const all = (n) =>
  !n || typeof n !== "object" ? [] : Array.isArray(n) ? n.flatMap(all) : [n, ...all(n.props?.children)];
function polygonBounds(node, indices) {
  const vertices = node.props.points.split(" ").map(point => point.split(",").map(Number));
  const points = indices ? indices.map(i => vertices[i]) : vertices;
  const xs = points.map(([x]) => x), ys = points.map(([, y]) => y);
  return { x: Math.min(...xs), y: Math.min(...ys),
    width: Math.max(...xs) - Math.min(...xs), height: Math.max(...ys) - Math.min(...ys) };
}
function harness(component) {
  const states = [],
    deps = [],
    cleanups = [];
  let cursor = 0,
    effects = [],
    changed = false;
  const dispatcher = {
    useState(initial) {
      const i = cursor++;
      if (!(i in states)) states[i] = typeof initial === "function" ? initial() : initial;
      return [
        states[i],
        (value) => {
          const next = typeof value === "function" ? value(states[i]) : value;
          changed ||= next !== states[i];
          states[i] = next;
        },
      ];
    },
    useRef(initial) {
      const i = cursor++;
      return states[i] ?? (states[i] = { current: initial });
    },
    useId() {
      const i = cursor++;
      return "test-id-" + i;
    },
    useEffect(effect, nextDeps) {
      const i = cursor++;
      if (!deps[i] || nextDeps.some((v, j) => !Object.is(v, deps[i][j])))
        effects.push(() => {
          cleanups[i]?.();
          cleanups[i] = effect();
        });
      deps[i] = nextDeps;
    },
  };
  dispatcher.useLayoutEffect = dispatcher.useEffect;
  return {
    render() {
      const previous = internals.ReactCurrentDispatcher.current;
      internals.ReactCurrentDispatcher.current = dispatcher;
      try {
        let result;
        do {
          changed = false;
          cursor = 0;
          effects = [];
          result = component();
          effects.forEach((e) => e());
        } while (changed);
        return result;
      } finally {
        internals.ReactCurrentDispatcher.current = previous;
      }
    },
    dispose() {
      cleanups.forEach((c) => c?.());
    },
  };
}
function designerHarness() {
  const h = harness(useDesigner);
  return { ...h, get: () => h.render() };
}
test("shared type edits update all occurrences, while reversing changes only an instance", () => {
  const h = designerHarness();
  h.get().addInstance(1);
  assert.equal(h.get().design.cars.length, 2);
  h.get().updateType({ length: 24 });
  assert.equal(h.get().stats.length, 48);
  h.get().changeInstance({ reversed: true });
  assert.equal(h.get().design.cars[1].reversed, true);
  assert.equal(h.get().design.cars[0].reversed, false);
  h.get().addType(true);
  const d = h.get();
  assert.equal(d.design.carTypes.length, 2);
  assert.match(d.type.name, /copy/);
  assert.equal(d.design.cars.length, 2);
});
test("type assignment, default, deletion and reorder maintain references and one required car", () => {
  const h = designerHarness();
  h.get().addType();
  const second = h.get().type.id;
  h.get().setDefaultType();
  h.get().addInstance(1);
  assert.equal(h.get().design.cars[1].typeId, second);
  h.get().moveInstance(1, 0);
  assert.equal(h.get().design.cars[0].typeId, second);
  h.get().deleteType();
  assert.equal(h.get().design.carTypes.length, 2);
  h.get().selectInstance(h.get().design.cars[0].id);
  h.get().deleteInstance();
  assert.equal(h.get().design.cars.length, 1);
  h.get().deleteInstance();
  assert.equal(h.get().design.cars.length, 1);
  h.get().selectType("type-1");
  h.get().deleteType();
  assert.equal(h.get().design.carTypes.length, 2);
  h.get().selectInstance(h.get().design.cars[0].id);
  h.get().changeInstance({ typeId: second });
  h.get().selectType("type-1");
  h.get().deleteType();
  assert.equal(h.get().design.carTypes.length, 1);
});
test("instance deselection retains a type and permits independent type selection without changing the set", () => {
  const h = designerHarness();
  h.get().addType();
  const second = h.get().typeId;
  const page = harness(() => SetsTab({ designer: h.get(), onEditType() {} }));
  const typeButton = (id) => {
    const row = all(page.render()).find((n) => n.key === id && n.props?.className?.startsWith("type-row"));
    return row;
  };
  const cars = structuredClone(h.get().design.cars);
  assert.equal(h.get().instanceId, null);
  assert.equal(typeButton(second).props["aria-selected"], true);
  assert.ok(all(page.render()).some((n) => n.props?.children?.startsWith?.("No car instance selected")));
  for (const label of ["Move left", "Move right", "Reverse car", "Delete car"])
    assert.equal(all(page.render()).find((n) => n.props?.label === label).props.disabled, true);
  h.get().changeInstance({ typeId: second });
  h.get().deleteInstance();
  assert.deepEqual(h.get().design.cars, cars);
  typeButton("type-1").props.onClick();
  assert.equal(h.get().typeId, "type-1");
  assert.equal(h.get().instanceId, null);
  assert.deepEqual(h.get().design.cars, cars);
  h.get().selectInstance(cars[0].id);
  typeButton(second).props.onClick();
  assert.equal(h.get().design.cars[0].typeId, second);
  assert.equal(h.get().instanceId, cars[0].id);
  h.get().deselectInstance();
  assert.equal(h.get().instanceId, null);
  assert.equal(h.get().typeId, second);
  assert.equal(typeButton(second).props["aria-selected"], true);
  h.get().updateType({ name: "Independent type" });
  assert.equal(h.get().type.name, "Independent type");
});
test("car type table selects whole rows, renames with a separate field, and edits the selected type", () => {
  const h = designerHarness();
  h.get().addType();
  const second = h.get().typeId;
  let edited;
  const page = harness(() => SetsTab({ designer: h.get(), onEditType: () => { edited = h.get().typeId; } }));
  const nodes = () => all(page.render());
  const row = (id) => nodes().find((n) => n.type === "tr" && n.key === id);
  const input = () => nodes().find((n) => n.type === Input && n.props.id === "type-name");
  const configuration = nodes().find((n) => n.props?.className === "configuration");
  assert.equal(configuration.props.children[0].props.id, "set-types");
  assert.deepEqual(nodes().filter((n) => n.type === "th").map((n) => n.props.children), ["Name", "Number of cars"]);
  assert.equal(all(row("type-1")).filter((n) => n.type === "td")[1].props.children, 1);
  assert.equal(all(row(second)).filter((n) => n.type === "td")[1].props.children, 0);
  assert.equal(input().props.value, h.get().type.name);
  input().props.onChange({ target: { value: "Renamed type" } });
  assert.equal(h.get().type.name, "Renamed type");
  row("type-1").props.onClick();
  assert.equal(h.get().typeId, "type-1");
  assert.equal(input().props.value, "Car type 1");
  assert.ok(all(row("type-1")).some((n) => n.props?.["aria-label"] === "Default type"));
  assert.ok(nodes().some((n) => n.props?.disabled && n.props.children === "Default type"));
  row(second).props.onClick();
  assert.equal(input().props.value, "Renamed type");
  nodes().find((n) => n.props?.label === "Edit type").props.onClick();
  assert.equal(edited, second);
  nodes().find((n) => n.props?.children === "Set as default").props.onClick();
  assert.equal(h.get().design.defaultTypeId, second);
});
test("seating selection, source copy and click-away preserve configurations", () => {
  const h = designerHarness();
  const keys = h.get().layout.sections.map((s) => s.key);
  h.get().pickSection(keys[0]);
  h.get().updateSection({ type: "occupied", occupiedWidth: 0.75 });
  h.get().pickSection(keys[1]);
  h.get().toggleCopyMode();
  h.get().pickSection(keys[0]);
  assert.equal(h.get().section.config.type, "occupied");
  assert.equal(h.get().section.config.occupiedWidth, 0.75);
  h.get().deselectSection();
  assert.equal(h.get().selected, null);
  assert.equal(h.get().copyMode, false);
  assert.equal(h.get().layout.sections[1].config.type, "occupied");
  h.get().pickEnd(1);
  h.get().updateEnd(1, { kind: "cab", driving: true });
  assert.ok(h.get().type.ends.every((e) => e.driving && e.kind === "cab"));
});
test("copying a type preserves destination identity and instances", () => {
  const h = designerHarness();
  h.get().updateType({ length: 25 });
  h.get().addType();
  const id = h.get().type.id;
  h.get().updateType({ length: 10, name: "Destination" });
  h.get().copyType("type-1");
  assert.equal(h.get().type.length, 25);
  assert.equal(h.get().type.name, "Destination");
  assert.equal(h.get().type.id, id);
  assert.equal(h.get().design.cars[0].typeId, "type-1");
});
test("copy-from-type field offers only other types and copies into the selected destination", () => {
  const h = designerHarness();
  const page = harness(() => CarsTab({ designer: h.get() }));
  const dropdown = () => all(page.render()).find((n) => n.props?.id === "copy-car-type");
  assert.equal(dropdown().type, DropdownSelect);
  assert.deepEqual(dropdown().props.options, []);
  h.get().updateType({ length: 25, mode: "low" });
  const source = structuredClone(h.get().type);
  h.get().addType();
  const destination = h.get().typeId;
  h.get().updateType({ length: 15, name: "Destination", mode: "uniform" });
  assert.deepEqual(dropdown().props.options, [{ value: source.id, label: source.name }]);
  const cars = structuredClone(h.get().design.cars);
  h.get().pickSection(h.get().layout.sections[0].key);
  dropdown().props.onValueChange(source.id);
  assert.deepEqual(h.get().type, { ...source, id: destination, name: "Destination" });
  assert.equal(h.get().selected, null);
  assert.deepEqual(h.get().design.cars, cars);
  assert.equal(dropdown().props.value, "");
});
test("Cars UI exposes all six modes, zero-door count inputs and no-selection placeholder", () => {
  const d = designerHarness().get(),
    h = harness(() => CarsTab({ designer: d })),
    tree = all(h.render());
  assert.equal(tree.filter((n) => n.props?.["aria-pressed"] !== undefined).length, 6);
  for (const label of Object.values(DECK_MODES)) assert.ok(tree.some((n) => n.props?.children === label));
  const editor = all(SectionEditor({ designer: d }));
  assert.ok(
    editor.some(
      (n) => typeof n.props?.children === "string" && n.props.children.startsWith("No section selected"),
    ),
  );
  assert.ok(tree.some((n) => n.props?.name === "doorCount"));
});
test("deck and end sections have unique accessible targets and per-render pattern IDs", () => {
  const d = designerHarness().get(),
    h = harness(() =>
      TrainBlueprint({
        globals: d.design.globals,
        layout: d.layout,
        selected: null,
        onSection: d.pickSection,
        onEnd: d.pickEnd,
      }),
    );
  let tree = all(h.render());
  const ids = tree.filter((n) => n.props?.id).map((n) => n.props.id);
  assert.equal(new Set(ids).size, ids.length);
  const targets = tree.filter((n) => n.props?.role === "button");
  assert.equal(targets.length, d.layout.sections.length + 2);
  assert.ok(targets.every((n) => n.props.tabIndex === 0 && n.props["data-section-selection"]));
  targets[0].props.onKeyDown({ key: "Enter", preventDefault() {} });
});
test("App tabs switch panels and remove super-compact and sliders", (t) => {
  const previous = globalThis.document,
    listeners = new Set();
  globalThis.document = {
    addEventListener(_type, fn) {
      listeners.add(fn);
    },
    removeEventListener(_type, fn) {
      listeners.delete(fn);
    },
  };
  const h = harness(App);
  t.after(() => {
    h.dispose();
    if (previous) globalThis.document = previous;
    else delete globalThis.document;
  });
  const find = (predicate) => all(h.render()).find(predicate);
  assert.ok(find((n) => n.type === GeneralTab));
  assert.equal(find((n) => n.props?.role === "tab" && n.props["aria-selected"]).props.variant, "default");
  assert.equal(
    find((n) => n.props?.id === "super-compact"),
    undefined,
  );
  const errors = find((n) => n.props?.role === "tab" && n.props.children === "Errors");
  assert.equal(errors.props.disabled, true);
  find((n) => n.props?.role === "tab" && n.props.children === "Sets").props.onClick();
  assert.ok(find((n) => n.type === SetsTab));
  const setDesigner = () => find((n) => n.type === SetsTab).props.designer;
  const instanceId = setDesigner().instanceId;
  const typeId = setDesigner().typeId;
  for (const listener of listeners)
    listener({ target: { closest: (selector) => (selector === "[data-instance-selection]" ? {} : null) } });
  assert.equal(setDesigner().instanceId, instanceId);
  for (const listener of listeners) listener({ target: { closest: () => null } });
  assert.equal(setDesigner().instanceId, null);
  assert.equal(setDesigner().typeId, typeId);
  find((n) => n.props?.role === "tab" && n.props.children === "General").props.onClick();
  assert.ok(find((n) => n.type === GeneralTab));
  const designer = find((n) => n.type === GeneralTab).props.designer;
  designer.pickSection(designer.layout.sections[0].key);
  for (const listener of listeners) listener({ target: { closest: () => null } });
  assert.equal(find((n) => n.type === GeneralTab).props.designer.selected, null);
  assert.equal(listeners.size, 1);
});
test("configuration panels collapse independently and global fields are numeric-only by default", () => {
  const h = harness(() => ConfigPanel({ id: "sample", title: "Sample", children: "Content" }));
  assert.equal(h.render().props.collapse.expanded, true);
  h.render().props.collapse.onToggle();
  assert.equal(h.render().props.collapse.expanded, false);
  const d = designerHarness().get(),
    field = GlobalField({ designer: d, name: "width" });
  assert.equal(
    all(Field(field.props)).some((n) => n.type === Slider),
    false,
  );
});
test("theme preference survives remounts, restores host styles and is ignored when embedded", (t) => {
  const keys = ["document", "localStorage", "matchMedia"];
  const previous = keys.map((k) => [k, Object.getOwnPropertyDescriptor(globalThis, k)]);
  t.after(() => {
    for (const [k, value] of previous) {
      if (value) Object.defineProperty(globalThis, k, value);
      else delete globalThis[k];
    }
  });
  const classes = new Set(["host-class"]),
    attributes = new Map(),
    saved = new Map();
  const root = {
    classList: {
      contains: (name) => classes.has(name),
      toggle(name, on) {
        if (on) classes.add(name);
        else classes.delete(name);
      },
    },
    getAttribute: (name) => attributes.get(name) ?? null,
    setAttribute: (name, value) => attributes.set(name, value),
    removeAttribute: (name) => attributes.delete(name),
  };
  Object.defineProperty(globalThis, "document", { configurable: true, value: { documentElement: root } });
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: { getItem: (key) => saved.get(key) ?? null, setItem: (key, value) => saved.set(key, value) },
  });
  Object.defineProperty(globalThis, "matchMedia", { configurable: true, value: () => ({ matches: false }) });
  const h = harness(() => useTheme(true));
  assert.equal(h.render().darkMode, false);
  h.render().toggleTheme();
  assert.equal(h.render().darkMode, true);
  assert.equal(classes.has("dark"), true);
  assert.equal(attributes.get("data-trainmaker-theme"), "dark");
  assert.equal(saved.get("train-designer-theme"), "dark");
  h.dispose();
  assert.deepEqual([...classes], ["host-class"]);
  assert.equal(attributes.has("data-trainmaker-theme"), false);
  const restored = harness(() => useTheme(true));
  assert.equal(restored.render().darkMode, true);
  restored.dispose();
  classes.add("dark");
  attributes.set("data-trainmaker-theme", "host");
  saved.set("train-designer-theme", "light");
  const embedded = harness(() => useTheme(false));
  embedded.render();
  embedded.dispose();
  assert.equal(classes.has("dark"), true);
  assert.equal(attributes.get("data-trainmaker-theme"), "host");
  assert.equal(saved.get("train-designer-theme"), "light");
  classes.delete("dark");
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    get() {
      throw Error("Unavailable");
    },
  });
  Object.defineProperty(globalThis, "matchMedia", { configurable: true, value: () => ({ matches: true }) });
  const unavailable = harness(() => useTheme(true));
  assert.equal(unavailable.render().darkMode, true);
  unavailable.render().toggleTheme();
  assert.equal(unavailable.render().darkMode, false);
  unavailable.dispose();
});
test("preset hook saves and reloads full designs, session storage errors remain usable", (t) => {
  const previous = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    get() {
      throw Error("Unavailable");
    },
  });
  t.after(() => {
    if (previous) Object.defineProperty(globalThis, "localStorage", previous);
    else delete globalThis.localStorage;
  });
  const d = designerHarness();
  let loaded;
  const h = harness(() =>
    usePresets({
      design: d.get().design,
      onLoad: (p) => {
        loaded = p;
        d.get().applyPreset(p);
      },
    }),
  );
  h.render().savePreset();
  assert.equal(h.render().presets.length, 1);
  assert.match(h.render().presetStatus, /session/);
  d.get().updateType({ length: 24 });
  const previousWindow = globalThis.window;
  globalThis.window = { confirm: () => true };
  t.after(() => { if (previousWindow === undefined) delete globalThis.window; else globalThis.window = previousWindow; });
  h.render().loadPreset(h.render().chosenPreset);
  assert.equal(loaded.version, 2);
  assert.equal(d.get().type.length, 20);
  h.render().deleteAll();
  assert.equal(h.render().presets.length, 0);
});
function numberHarness(field) {
  const component = all(field.type(field.props)).find((n) => n.type?.name === "NumberEntry");
  assert.ok(component);
  let props = { ...component.props },
    cursor = 0,
    changed = false,
    effects = [],
    rendered;
  const states = [],
    deps = [];
  const dispatcher = {
    useState(initial) {
      const i = cursor++;
      if (!(i in states)) states[i] = typeof initial === "function" ? initial() : initial;
      return [
        states[i],
        (value) => {
          const next = typeof value === "function" ? value(states[i]) : value;
          changed ||= !Object.is(states[i], next);
          states[i] = next;
        },
      ];
    },
    useEffect(effect, nextDeps) {
      const i = cursor++;
      if (!deps[i] || nextDeps.some((value, j) => !Object.is(value, deps[i][j]))) effects.push(effect);
      deps[i] = nextDeps;
    },
  };
  function render(patch = {}) {
    props = { ...props, ...patch };
    let result;
    const before = internals.ReactCurrentDispatcher.current;
    internals.ReactCurrentDispatcher.current = dispatcher;
    try {
      do {
        changed = false;
        cursor = 0;
        effects = [];
        result = component.type(props);
        effects.forEach((effect) => effect());
      } while (changed);
    } finally {
      internals.ReactCurrentDispatcher.current = before;
    }
    rendered = all(result);
    return rendered.find((n) => n.type === Input).props;
  }
  return {
    render,
    button: (direction) => {
      render();
      return rendered.find((n) =>
        n.props?.["aria-label"]?.startsWith(direction > 0 ? "Increase " : "Decrease "),
      ).props;
    },
    step: (direction, modifiers = {}) => {
      render();
      rendered
        .find((n) => n.props?.["aria-label"]?.startsWith(direction > 0 ? "Increase " : "Decrease "))
        .props.onClick(modifiers);
      return render();
    },
    type: (value) => {
      render().onInput({ currentTarget: { value } });
      return render();
    },
    blur: () => {
      const p = render();
      p.onBlur({ currentTarget: { value: p.value } });
      return render();
    },
  };
}

function numberEditor(initial = 2.8, metadata = DESIGN_PARAMETERS.width) {
  let value = initial;
  const field = {
    type: Field,
    props: {
      name: "width",
      value,
      parameter: metadata,
      onChange: (v) => {
        value = v;
      },
    },
  };
  const editor = numberHarness(field);
  return { ...editor, value: () => value, sync: () => editor.render({ value }) };
}
test("numeric input drafts, bounds, steppers and Shift retain fine precision", () => {
  const e = numberEditor();
  e.step(1, { shiftKey: true });
  assert.equal(e.value(), 3);
  e.sync();
  e.step(-1);
  assert.equal(e.value(), 2.95);
  e.sync();
  e.type("3.23");
  assert.equal(e.value(), 2.95);
  e.blur();
  assert.equal(e.value(), 3.25);
  e.sync();
  e.type("");
  assert.equal(e.blur().value, "3.25");
  e.type("junk");
  assert.equal(e.blur().value, "3.25");
  e.type("3.5");
  assert.equal(e.value(), 3.5);
  e.sync();
  e.render().onKeyDown({ key: "ArrowDown", shiftKey: true, preventDefault() {} });
  assert.equal(e.value(), 3.3);
  e.sync();
  e.type("999");
  e.blur();
  assert.equal(e.value(), 3.6);
  e.sync();
  assert.equal(e.button(1).disabled, true);
  e.type("3.23");
  e.render().onKeyDown({ key: "Escape", preventDefault() {} });
  assert.equal(e.render().value, "3.6");
  e.render({ coarseStep: undefined });
  e.step(-1, { shiftKey: true });
  assert.equal(e.value(), 3.55);
});
test("dynamic numeric limits preserve the regular step grid and exact feasibility boundaries", () => {
  const e = numberEditor(20, DESIGN_PARAMETERS.length);
  e.render({ min: 13.05 });
  e.type("20");
  e.blur();
  assert.equal(e.render().value, "20");
  e.step(1);
  assert.equal(e.value(), 20.1);
  e.sync();
  e.type("1");
  e.blur();
  assert.equal(e.value(), 13.05);
  e.sync();
  assert.equal(e.button(-1).disabled, true);
});
test("number fields suppress floating-point tails on load, updates, Escape and invalid drafts", () => {
  const e = numberEditor(27.200000000000003, DESIGN_PARAMETERS.length);
  assert.equal(e.render().value, "27.2");
  assert.equal(e.render({ value: 24.300000000000004 }).value, "24.3");
  e.type("24.");
  assert.equal(e.render().value, "24.");
  e.render().onKeyDown({ key: "Escape", preventDefault() {} });
  assert.equal(e.render().value, "24.3");
  e.type("invalid");
  assert.equal(e.blur().value, "24.3");
  assert.equal(e.render({ value: 13.062500000000002, min: 13.062500000000002 }).value, "13.0625");
});
test("Cars and Sets selectors expose named views, with independent set scaling", () => {
  const d = designerHarness().get();
  const cars = harness(() => CarsTab({ designer: d }));
  const carView = () => all(cars.render()).find((n) => n.props?.id === "car-interior-view");
  assert.deepEqual(
    carView().props.options.map((o) => o.value),
    ["side-on", "top-down", "both"],
  );
  for (const view of ["side-on", "top-down", "both"]) {
    carView().props.onValueChange(view);
    assert.equal(all(cars.render()).find((n) => n.type === TrainBlueprint).props.view, view);
  }
  const sets = harness(() => SetsTab({ designer: d, onEditType() {} }));
  const selector = (id) => all(sets.render()).find((n) => n.props?.id === id);
  const navigator = () => all(sets.render()).find((n) => n.type === SetNavigator);
  assert.deepEqual(
    selector("set-interior-view").props.options.map((o) => o.value),
    ["simplified", "side-on", "top-down", "both"],
  );
  assert.equal(navigator().props.fitAll, true);
  assert.equal(navigator().props.view, "both");
  selector("set-interior-view").props.onValueChange("both");
  selector("set-view-scale").props.onValueChange("standard");
  assert.equal(navigator().props.view, "both");
  assert.equal(navigator().props.fitAll, false);
  selector("set-view-scale").props.onValueChange("fit-all");
  assert.equal(navigator().props.view, "both");
  assert.equal(navigator().props.fitAll, true);
});
test("selected deck, toggle, type and instance buttons use the default variant", () => {
  const h = designerHarness();
  h.get().addInstance(1);
  const d = h.get();
  const cars = all(harness(() => CarsTab({ designer: d })).render());
  for (const button of cars.filter((n) => n.props?.["aria-pressed"]))
    assert.equal(button.props.variant, "default");
  const toggle = all(Toggle({ id: "toggle", label: "Toggle", checked: true, onChange() {} })).find(
    (n) => n.props?.["aria-pressed"],
  );
  assert.equal(toggle.props.variant, "default");
  const nav = all(harness(() => SetNavigator({ designer: d, editable: true })).render()).filter((n) =>
    n.props?.className?.includes("car-instance"),
  );
  assert.equal(nav.filter((n) => n.props["aria-pressed"]).length, 1);
  for (const button of nav)
    assert.equal(button.props.variant, button.props["aria-pressed"] ? "default" : "outline");
  const sets = all(harness(() => SetsTab({ designer: d, onEditType() {} })).render());
  for (const button of sets.filter((n) => n.props?.["aria-pressed"]))
    assert.equal(button.props.variant, "default");
});
test("set end insertion controls are symmetric and separate from between-car controls", () => {
  const h = designerHarness();
  h.get().addInstance(1);
  h.get().addInstance(2);
  const d = h.get(),
    calls = [];
  const nav = harness(() =>
    SetNavigator({ designer: { ...d, addInstance: (index) => calls.push(index) }, editable: true }),
  );
  const tree = nav.render(),
    children = tree.props.children.flat().filter(Boolean);
  const left = children[0],
    right = children.at(-1);
  assert.equal(left.props["aria-label"], "Prepend car");
  assert.equal(right.props["aria-label"], "Append car");
  assert.equal(left.props.className, right.props.className);
  assert.match(left.props.className, /end-insert/);
  left.props.onClick();
  right.props.onClick();
  assert.deepEqual(calls, [0, d.design.cars.length]);
  const between = all(tree).filter((n) => n.props?.["aria-label"]?.startsWith("Insert car at position"));
  assert.equal(between.length, d.design.cars.length - 1);
  for (const button of between) button.props.onClick();
  assert.deepEqual(calls.slice(2), [1, 2]);
});
test("door offset controls follow symmetry of the selected deck rather than the whole car", () => {
  const h = designerHarness();
  const page = harness(() => CarsTab({ designer: h.get() }));
  const field = (id) => all(page.render()).find((n) => n.props?.id === id);
  h.get().updateDoors("mid-0", { count: 1 });
  assert.equal(field("door-front-offset"), undefined);
  assert.equal(field("door-rear-offset"), undefined);
  h.get().updateDoors("mid-0", { count: 2 });
  assert.ok(field("door-front-offset"));
  assert.equal(field("door-rear-offset"), undefined);
  h.get().updateType({
    mode: "low",
    length: 30,
    offsets: [4, 4, 2, 2],
    doors: { "mid-0": { count: 1, front: 0.4, rear: 0.4 } },
  });
  assert.ok(field("door-front-offset"));
  assert.equal(field("door-rear-offset"), undefined);
  h.get().updateDoors("mid-0", { count: 2 });
  assert.ok(field("door-front-offset"));
  assert.ok(field("door-rear-offset"));
  field("door-deck").props.onValueChange("mid-1");
  assert.ok(field("door-front-offset"));
  assert.ok(field("door-rear-offset"));
  h.get().updateDoors("mid-1", { count: 0 });
  assert.equal(field("door-front-offset"), undefined);
  assert.equal(field("door-rear-offset"), undefined);
});
test("editing a mirrored deck offset changes only its counterpart, including single-door positions", () => {
  const h = designerHarness();
  h.get().updateType({
    mode: "low",
    length: 30,
    offsets: [4, 4, 2, 2],
    doors: { "mid-0": { count: 2, front: 0.4, rear: 0.4 } },
  });
  h.get().updateDoors("mid-1", { front: 0.2 });
  assert.equal(h.get().type.doors["mid-0"].front, 0.4);
  assert.equal(h.get().type.doors["mid-0"].rear, 0.2);
  assert.equal(h.get().type.doors["mid-1"].front, 0.2);
  h.get().updateDoors("mid-1", { rear: 0.6 });
  assert.equal(h.get().type.doors["mid-0"].front, 0.6);
  assert.equal(h.get().type.doors["mid-0"].rear, 0.2);
  h.get().updateDoors("mid-1", { count: 1 });
  h.get().updateDoors("mid-1", { front: 0.8 });
  assert.equal(h.get().type.doors["mid-1"].front, 0.8);
  assert.equal(h.get().type.doors["mid-0"].rear, 0.8);
  const doors = h.get().layout.doors.filter((d) => d.deckId.startsWith("mid"));
  assert.ok(Math.abs(doors[0].x + doors[1].x + doors[0].width - h.get().layout.physicalLength) < 1e-6);
});
test("Center doors moves only the selected group to the usable deck center without changing spacing", () => {
  for (const config of [
    { mode: "uniform", symmetric: false, deckId: "mid-0", count: 3, front: 1, rear: 4 },
    { mode: "low", symmetric: false, deckId: "lower-0", count: 2, front: 2, rear: 4 },
    { mode: "low", symmetric: true, deckId: "mid-1", count: 1, front: 0.3, rear: 0.4 },
    { mode: "low", symmetric: true, deckId: "mid-1", count: 2, front: 0.2, rear: 0.6 },
  ]) {
    const h = designerHarness(),
      source = config.deckId === "mid-1" ? "mid-0" : config.deckId;
    h.get().updateType({
      mode: config.mode,
      symmetric: config.symmetric,
      length: 30,
      offsets: [4, 4, 2, 2],
      doors: { [source]: { count: config.count, front: config.front, rear: config.rear } },
    });
    const before = h.get().layout.doors.filter((d) => d.deckId === config.deckId);
    assert.equal(before.length, config.count);
    const others = h.get().layout.doors.filter((d) => d.deckId !== config.deckId);
    h.get().centerDoors(config.deckId);
    const after = h.get().layout.doors.filter((d) => d.deckId === config.deckId),
      deck = h.get().layout.decks.find((d) => d.id === config.deckId);
    const bounds = doorSectionBounds(deck, h.get().layout.stairs);
    assert.equal(after.length, before.length);
    assert.ok(
      Math.abs((after[0].x + after.at(-1).x + after.at(-1).width) / 2 - (bounds.start + bounds.end) / 2) <
        1e-6,
    );
    for (let i = 1; i < after.length; i++)
      assert.ok(Math.abs(after[i].x - after[i - 1].x - before[i].x + before[i - 1].x) < 1e-6);
    if (!config.symmetric)
      assert.deepEqual(
        h.get().layout.doors.filter((d) => d.deckId !== config.deckId),
        others,
      );
  }
});
test("Center doors is available in door controls and disabled for a doorless deck", () => {
  const h = designerHarness(),
    page = harness(() => CarsTab({ designer: h.get() }));
  const button = () => all(page.render()).find((n) => n.props?.children === "Center doors");
  assert.equal(button().props.disabled, false);
  h.get().updateType({ symmetric: false });
  h.get().updateDoors("mid-0", { front: 1, rear: 3 });
  button().props.onClick();
  assert.equal(h.get().type.doors["mid-0"].front, h.get().type.doors["mid-0"].rear);
  h.get().updateDoors("mid-0", { count: 0 });
  assert.equal(button().props.disabled, true);
  const before = h.get().design;
  h.get().centerDoors("mid-0");
  assert.deepEqual(h.get().design, before);
});
test("both views share one coordinate system and reverse together", () => {
  const d = designerHarness().get();
  const render = (view) =>
    all(
      harness(() =>
        TrainBlueprint({ globals: d.design.globals, layout: d.layout, view, reversed: true, readOnly: true }),
      ).render(),
    );
  const tree = render("both"),
    svg = tree.filter((n) => n.type === "svg");
  assert.equal(svg.length, 1);
  const views = tree.filter((n) => n.props?.["data-view"]);
  assert.deepEqual(
    views.map((n) => n.props["data-view"]),
    ["side-on", "top-down"],
  );
  const mirror = `translate(${d.layout.physicalLength} 0) scale(-1 1)`;
  for (const group of views) assert.ok(all(group).some((n) => n.props?.transform === mirror));
  assert.equal(tree.filter((n) => n.props?.role === "button").length, 0);
  assert.equal(
    render("side-on").some((n) => n.props?.["data-view"] === "top-down"),
    false,
  );
  assert.equal(
    render("top-down").some((n) => n.props?.["data-view"] === "side-on"),
    false,
  );
});
test("sidebar wheel cores use the configured diameter; car interiors show no illustrative wheels", () => {
  const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-8, `${a} != ${b}`);
  for (const midFloorHeight of [0.7, 1.1, 1.6]) {
    for (const mode of Object.keys(DECK_MODES)) {
      const raw = initialDesign();
      Object.assign(raw.globals, { midFloorHeight, maxHeight: 7 });
      Object.assign(raw.carTypes[0], { mode, length: 30 });
      const design = normalizeDesign(raw);
      const layout = calculateCar(design.globals, design.carTypes[0]);
      const radius = design.bogies.diameter / 2000;
      const front = all(FrontView({ globals: design.globals, layouts: [layout], diameter: design.bogies.diameter }));
      const side = all(
        harness(() => TrainBlueprint({ globals: design.globals, layout, view: "side-on" })).render(),
      );
      const frontWheels = front.filter(n => n.props?.["data-front-wheel"]);
      const frontCores = frontWheels.map(n => polygonBounds(n, [0, 1, 4, 5]));
      assert.equal(front.some(n => n.props?.["data-wheel-core"] || n.props?.["data-wheel-flange"]), false);
      const sideCores = side.filter((n) => n.props?.["data-wheel-core"]);
      assert.equal(frontCores.length, 2);
      assert.equal(front.filter(n => n.props?.["data-wheel-outline"]).length, 2);
      assert.equal(sideCores.length, 0);
      for (const core of frontCores) {
        close(core.height, 2 * radius);
        close(core.y + core.height, design.globals.maxHeight);
        close(core.y + radius, design.globals.maxHeight - radius);
      }
      for (const core of sideCores) {
        assert.equal(core.type, "circle");
        close(core.props.r, radius);
        close(core.props.cy + core.props.r, layout.height);
      }
      const flanges = frontWheels;
      assert.equal(flanges.length, 2);
      for (const flange of flanges) {
        const bounds = polygonBounds(flange, [1, 2, 3, 4]);
        assert.equal(flange.type, "polygon");
        assert.ok(bounds.y < design.globals.maxHeight - 2 * radius);
        assert.ok(bounds.y + bounds.height > design.globals.maxHeight);
      }
      const [leftFlange, rightFlange] = flanges.map(n => polygonBounds(n, [1, 2, 3, 4]));
      close(rightFlange.x + rightFlange.width - leftFlange.x, design.globals.gauge / 1000);
      assert.equal(
        side.some((n) => n.props?.["data-wheel-flange"]),
        false,
      );
      const axle = front.find((n) => n.props?.["data-wheel-axle"]);
      assert.equal(axle.type, "rect");
      close(axle.props.y + axle.props.height / 2, design.globals.maxHeight - radius);
      close(axle.props.height, 0.15 * design.bogies.diameter / 1000);
      assert.equal(axle.props.fill, frontWheels[0].props.fill);
      assert.equal(axle.props.strokeWidth, frontWheels[0].props.strokeWidth);
      for (const [tree, railHeight] of [[front, design.globals.maxHeight], [side, layout.height]]) {
        for (const rail of tree.filter((n) => n.props?.["data-rail-top"])) {
          close(rail.props.y1, railHeight);
          close(rail.props.y2, railHeight);
        }
      }
    }
  }
});
test("side body includes the lowest floor thickness; front body uses the over-wheel underside", () => {
  for (const mode of ["uniform", "low", "double-uniform", "upper-through"]) {
    const raw = initialDesign();
    raw.globals.maxHeight = 7;
    raw.carTypes[0].mode = mode;
    raw.carTypes[0].length = 30;
    const d = normalizeDesign(raw),
      layout = calculateCar(d.globals, d.carTypes[0]);
    const interiorY = layout.height - Math.min(...layout.decks.map((deck) => deck.elevation));
    const front = all(FrontView({ globals: d.globals, layouts: [layout] }));
    const profile = all(
      harness(() => TrainBlueprint({ globals: d.globals, layout, view: "side-on" })).render(),
    );
    const body = profile.find((n) => n.props?.["data-side-body"]);
    assert.ok(Math.abs(body.props.height - interiorY - GEOMETRY.externalFloor) < 1e-7);
    assert.ok(profile.some((n) => n.type === "line" && n.props.y1 === interiorY && n.props.y2 === interiorY));
    const frontBody = front.find((n) => n.props?.["data-front-body"]);
    assert.ok(Math.abs(frontBody.props.y + frontBody.props.height -
      (d.globals.maxHeight - d.globals.midFloorHeight + GEOMETRY.externalFloor)) < 1e-7);
    assert.equal(front.some((n) => n.type === "line" && n.props.y1 === interiorY), false);
  }
});
test("deck outline transitions align with the seating and stair geometry", () => {
  for (const mode of Object.keys(DECK_MODES)) {
    const raw = initialDesign();
    raw.carTypes[0].mode = mode;
    raw.carTypes[0].length = 30;
    raw.globals.maxHeight = 7;
    const design = normalizeDesign(raw),
      layout = calculateCar(design.globals, design.carTypes[0]);
    const tree = all(
      harness(() =>
        TrainBlueprint({ globals: design.globals, layout, view: "both", readOnly: true }),
      ).render(),
    );
    const outlines = tree.filter((n) => n.props?.["data-deck-outline"]);
    assert.equal(outlines.length, layout.decks.length);
    for (const deck of layout.decks) {
      const outline = outlines.find((n) => n.props["data-deck-outline"] === deck.id).props;
      const start = deck.start <= 0.100001 ? 0 : deck.start,
        end = deck.end >= layout.physicalLength - 0.100001 ? layout.physicalLength : deck.end;
      assert.ok(Math.abs(outline.x - start) < 1e-7);
      assert.ok(Math.abs(outline.x + outline.width - end) < 1e-7);
      for (const section of layout.sections.filter((s) => s.deckId === deck.id)) {
        assert.ok(section.start >= outline.x - 1e-7);
        assert.ok(section.start + section.length <= outline.x + outline.width + 1e-7);
      }
    }
  }
});
test("copy to other side only changes the directly opposite bay, including stair-divided decks", () => {
  for (const mode of ["uniform", "upper-through"]) {
    const h = designerHarness();
    h.get().updateType({ symmetric: false, mode });
    const source = h.get().layout.sections.find((s) => s.side === 0 && s.bay === 1);
    assert.ok(source);
    h.get().pickSection(source.key);
    h.get().updateSection({ type: "occupied", occupiedWidth: 0.8 });
    const before = h.get().layout.sections;
    const opposite = before.find(
      (s) => s.deckId === source.deckId && s.bay === source.bay && s.side !== source.side,
    );
    h.get().copyTo(false);
    for (const s of h.get().layout.sections) {
      if (s.key === opposite.key) assert.equal(s.config.type, "occupied");
      else assert.deepEqual(s.config, before.find((b) => b.key === s.key).config);
    }
    h.get().copyTo(true);
    assert.ok(h.get().layout.sections.every((s) => s.config.type === "occupied"));
  }
});
test("Cars statistics follow the interior and precede car parameters, reporting one selected car", () => {
  const h = designerHarness();
  h.get().addInstance(1);
  const render = () => all(CarStatistics({ layout: h.get().layout }));
  const value = (id) => render().find((n) => n.props?.["data-testid"] === `car-stat-${id}`).props.children;
  const page = harness(() => CarsTab({ designer: h.get() }));
  const children = page.render().props.children.filter(Boolean);
  const statistics = children.findIndex((n) => n.type === CarStatistics);
  assert.equal(children[statistics - 1].props.className, "car-workspace");
  assert.equal(children[statistics + 1].props.id, "car-main");
  assert.equal(value("doors"), 6);
  assert.equal(value("total-passengers"), h.get().layout.totalPassengers);
  assert.equal(value("seated-passengers"), h.get().layout.seats);
  assert.equal(value("standing-passengers"), h.get().layout.standingPassengers);
  h.get().updateType({ mode: "double" });
  assert.equal(value("floor-area"), `${h.get().layout.floorArea.toFixed(2)} m²`);
  assert.equal(value("standing-area"), `${h.get().layout.standingArea.toFixed(2)} m²`);
  h.get().updateGlobal("standingAllowed", false);
  assert.equal(value("standing-passengers"), 0);
  assert.equal(value("standing-area"), "0.00 m²");
  assert.equal(value("total-passengers"), value("seated-passengers"));
});
test("top-down layers put upper outlines, seats, ends and stairs above lower/mid decks", () => {
  for (const mode of Object.keys(DECK_MODES)) {
    const raw = initialDesign();
    raw.globals.maxHeight = 7;
    raw.carTypes[0].mode = mode;
    raw.carTypes[0].length = 30;
    const d = normalizeDesign(raw),
      layout = calculateCar(d.globals, d.carTypes[0]),
      hasUpper = layout.decks.some((d) => d.level === "upper");
    const tree = all(harness(() => TrainBlueprint({ globals: d.globals, layout })).render());
    const offset = (level) => (hasUpper && level !== "upper" ? d.globals.width + 0.9 : 0);
    for (const s of layout.sections)
      assert.equal(tree.find((n) => n.key === s.key).props.transform, `translate(0 ${offset(s.level)})`);
    const base = tree.find((n) => n.type === "g" && n.key === "base");
    assert.equal(base.props.transform, `translate(0 ${offset("mid")})`);
    if (hasUpper)
      assert.equal(tree.find((n) => n.type === "g" && n.key === "upper").props.transform, "translate(0 0)");
    for (const s of layout.stairs)
      assert.ok(
        tree.some(
          (n) =>
            n.props?.role === "img" && n.props.transform === `translate(${s.x} ${s.y + offset(s.level)})`,
        ),
      );
    for (const e of layout.ends)
      assert.equal(
        tree.find((n) => n.props?.["aria-label"]?.startsWith(`End ${e.index + 1},`)).props.transform,
        `translate(0 ${offset(e.level)})`,
      );
  }
});

test("Cars cabin overrides follow deck presence and retain local settings across toggles", () => {
  const h = designerHarness();
  h.get().updateGlobal("maxHeight", 7);
  const page = harness(() => CarsTab({ designer: h.get() }));
  const fields = () => all(page.render());
  const lower = () => fields().find(n => n.type === OverrideField && n.props.id === "lower-cabin-height");
  for (const mode of ["double", "double-two", "double-uniform", "upper-through"]) {
    h.get().updateType({ mode, length: 30 });
    assert.equal(fields().filter(n => n.type === OverrideField).length, 2);
    assert.equal(fields().some(n => n.type === GlobalField && n.props.name === "cabinHeight"),
      mode === "double" || mode === "double-two");
  }
  assert.equal(lower().props.enabled, false);
  lower().props.onToggle(true);
  assert.equal(h.get().type.cabinHeights.lower.value, h.get().design.globals.cabinHeight);
  lower().props.onChange(2.4);
  lower().props.onToggle(false);
  assert.equal(lower().props.value, h.get().design.globals.cabinHeight);
  assert.equal(h.get().type.cabinHeights.lower.value, 2.4);
  lower().props.onToggle(true);
  assert.equal(lower().props.value, 2.4);
  h.get().updateType({ mode: "uniform" });
  assert.equal(lower(), undefined);
  h.get().updateType({ mode: "double-uniform" });
  assert.equal(lower().props.value, 2.4);
});

test("set front view ignores editor selection and outlines only cars in set order", () => {
  const h = designerHarness();
  const front = () => {
    const node = all(StatsSidebar({ designer: h.get() })).find(n => n.type === FrontView);
    return FrontView(node.props);
  };
  const elements = () => all(front());
  const marked = (attribute) => elements().find(n => n.props?.[attribute]);
  const original = front();
  h.get().addType();
  h.get().updateType({ mode: "low", heightMode: "custom", externalHeight: 5 });
  assert.deepEqual(front(), original, "unused car types and selected type do not change the graphic");
  h.get().addInstance(1);
  h.get().changeInstance({ typeId: "type-2" });
  const g = h.get().design.globals;
  const body = marked("data-front-body");
  assert.equal(body.props.y, g.maxHeight - h.get().stats.layouts["type-1"].height);
  assert.equal(body.props.height, h.get().stats.layouts["type-1"].height - g.midFloorHeight + GEOMETRY.externalFloor);
  assert.equal(marked("data-upper-extension").props.d,
    `M0 ${body.props.y} V${g.maxHeight - 5} H${g.width} V${body.props.y}`);
  const bottom = g.maxHeight - (g.midFloorHeight - GEOMETRY.externalFloor);
  assert.equal(marked("data-lower-extension").props.d,
    `M0 ${bottom} V${g.maxHeight - (g.lowerFloorHeight - GEOMETRY.externalFloor)} H${g.width} V${bottom}`);
  const withExtensions = front();
  h.get().selectType("type-1");
  assert.deepEqual(front(), withExtensions);
  h.get().selectType("type-2");
  assert.deepEqual(front(), withExtensions);
  h.get().moveInstance(1, 0);
  assert.equal(marked("data-front-body").props.y, g.maxHeight - 5);
  assert.equal(marked("data-upper-extension"), undefined);
  assert.ok(marked("data-lower-extension"));
  assert.ok(marked("data-height-limit").props.strokeDasharray);
  const dimension = all(marked("data-width-dimension"));
  const lines = dimension.filter(n => n.type === "line");
  assert.equal(lines.length, 1);
  assert.equal(lines[0].props.y1, lines[0].props.y2);
  assert.equal(lines[0].props.x2, g.width);
});

test("exploded set views share independent rail and lower-plan frames with symmetric physical gaps", () => {
  const h = designerHarness();
  h.get().updateGlobal("maxHeight", 7);
  h.get().updateGlobal("interCarGap", 0.6);
  h.get().updateType({ length: 18, heightMode: "custom", externalHeight: 3.6 });
  h.get().addType();
  h.get().updateType({ length: 26, mode: "double", heightMode: "custom", externalHeight: 5.3 });
  h.get().addInstance(1);
  h.get().changeInstance({ typeId: "type-2", reversed: true });
  h.get().addType();
  h.get().updateType({ heightMode: "custom", externalHeight: 6.5 });
  const d = h.get();
  for (const view of ["side-on", "top-down", "both"]) {
    for (const fitAll of [false, true]) {
      const nav = harness(() => SetNavigator({ designer: d, view, fitAll, editable: true })).render();
      assert.equal(nav.props.style.gap, 0);
      const diagrams = all(nav).filter(n => n.type === TrainBlueprint);
      assert.equal(diagrams.length, 2);
      const rails = [], centers = [], frames = [];
      for (const diagram of diagrams) {
        const { globals: g, layout, setFrame } = diagram.props;
        assert.equal(setFrame.profileHeight, 5.3, "unused taller types do not affect the frame");
        assert.equal(setFrame.hasUpper, true);
        const tree = all(harness(() => TrainBlueprint(diagram.props)).render());
        const svg = tree.find(n => n.type === "svg");
        const [x, y, width, height] = svg.props.viewBox.split(" ").map(Number);
        assert.equal(x, 0);
        assert.ok(Math.abs(width - layout.physicalLength - g.interCarGap) < 1e-7);
        frames.push(height);
        const translation = (group) => group.props.transform.match(/translate\(([-\d.]+) ([-\d.]+)\)/).slice(1).map(Number);
        if (view !== "top-down") {
          const profile = tree.find(n => n.props?.["data-view"] === "side-on");
          const [dx, dy] = translation(profile);
          const rail = all(profile).find(n => n.props?.["data-rail-top"]);
          assert.equal(dx, g.interCarGap / 2);
          assert.ok(Math.abs(dx + rail.props.x1) < 1e-7);
          assert.ok(Math.abs(dx + rail.props.x2 - width) < 1e-7);
          rails.push(dy + rail.props.y1);
        }
        if (view !== "side-on") {
          const plan = tree.find(n => n.props?.["data-view"] === "top-down");
          const [dx, dy] = translation(plan);
          assert.equal(dx, g.interCarGap / 2);
          const hasUpper = layout.decks.some(deck => deck.level === "upper");
          centers.push(dy + (hasUpper ? g.width + 0.9 : 0) + g.width / 2);
        }
      }
      assert.ok(frames.every(height => height === frames[0]));
      assert.ok(rails.every(y => Math.abs(y - rails[0]) < 1e-7));
      assert.ok(centers.every(y => Math.abs(y - centers[0]) < 1e-7));
    }
  }
});

test("side-view gangways follow each end's visibility, deck and local cabin height", () => {
  for (const mode of Object.keys(DECK_MODES)) {
    for (const [drivingGangway, nonDrivingGangway] of [[true, false], [false, true], [true, true], [false, false]]) {
      const raw = initialDesign();
      Object.assign(raw.globals, { maxHeight: 7, drivingGangway, nonDrivingGangway });
      Object.assign(raw.carTypes[0], { mode, length: 30, symmetric: false, cabinHeights: {
        lower: { enabled: true, value: 2.4 },
        upper: { enabled: true, value: 1.9 },
      } });
      raw.carTypes[0].ends[0].driving = true;
      const d = normalizeDesign(raw), g = d.globals;
      const layout = calculateCar(g, d.carTypes[0]);
      const expectedLevel = mode === "upper-through" ? "upper" : mode === "double-uniform" ? "lower" : "mid";
      const floor = layout.decks.find(deck => deck.level === expectedLevel).elevation;
      const cabinHeight = expectedLevel === "upper" ? 1.9 : expectedLevel === "lower" ? 2.4 : g.cabinHeight;
      for (const view of ["side-on", "both"]) {
        for (const reversed of [false, true]) {
          const tree = all(harness(() => TrainBlueprint({ globals: g, layout, view, reversed })).render());
          const gangways = tree.filter(n => n.props?.["data-side-gangway"]);
          assert.deepEqual(gangways.map(n => n.props["data-end"]),
            [drivingGangway ? 0 : null, nonDrivingGangway ? 1 : null].filter(index => index !== null));
          for (const gangway of gangways) {
            assert.equal(gangway.props.width, g.interCarGap / 2);
            assert.equal(gangway.props.x, gangway.props["data-end"] === 0 ? -g.interCarGap / 2 : layout.physicalLength);
            assert.equal(gangway.props.height, cabinHeight);
            assert.equal(gangway.props.y, layout.height - floor - cabinHeight);
            assert.equal(gangway.props.fill, "var(--diagram-occupied)");
          }
        }
      }
    }
  }
});

test("both gangway views extend by half the configured gap, including a zero gap", () => {
  for (const gap of [0, 0.3, 1]) {
    const raw = initialDesign();
    raw.globals.interCarGap = gap;
    raw.globals.drivingGangway = raw.globals.nonDrivingGangway = true;
    const d = normalizeDesign(raw);
    const layout = calculateCar(d.globals, d.carTypes[0]);
    const tree = all(harness(() => TrainBlueprint({ globals: d.globals, layout, view: "both" })).render());
    const side = tree.filter(n => n.props?.["data-side-gangway"]);
    assert.equal(side.length, gap === 0 ? 0 : 2);
    for (const rect of side) assert.equal(rect.props.width, gap / 2);
    const top = tree.filter(n => n.props?.["data-top-gangway"]);
    assert.equal(top.length, 4);
    for (const line of top) assert.ok(Math.abs(line.props.x2 - line.props.x1 - gap / 2) < 1e-7);
    const bounds = tree.find(n => n.type === "svg").props.viewBox.split(" ").map(Number);
    assert.ok(bounds[0] <= -gap / 2);
    assert.ok(bounds[0] + bounds[2] >= layout.physicalLength + gap / 2);
  }
});

test("removing the front Jacobs car uses the surviving rear car's outer offset", () => {
  const h = designerHarness();
  h.get().addInstance(1);
  h.get().updateBogies({ mode: "jacobs", frontOffset: 3, rearOverride: true, rearOffset: 4 });
  h.get().selectInstance("car-1");
  h.get().deleteInstance();
  assert.equal(h.get().design.bogies.mode, "standard");
  assert.equal(h.get().design.bogies.offset, 4);
});

test("paired car lengths and purchase costs follow the same underlying parameters", () => {
  const h = designerHarness();
  const cars = harness(() => CarsTab({ designer: h.get() }));
  const carField = (name) => all(cars.render()).find(n => n.props?.name === name);
  carField("bodyLength").props.onChange(19.8);
  assert.equal(h.get().type.length, 20.1);
  assert.equal(carField("length").props.value, 20.1);
  carField("length").props.onChange(22);
  assert.equal(carField("bodyLength").props.value, 21.7);
  h.get().updateGlobal("interCarGap", 0.35);
  assert.equal(carField("bodyLength").props.value, 21.65);
  assert.equal(carField("bodyLength").props.parameter.min, DESIGN_PARAMETERS.length.min - 0.35);
  assert.ok(carField("interCarGap"));
  h.get().addInstance(1);
  const costs = harness(() => CostTab({ designer: h.get() }));
  const setCost = () => all(costs.render()).find(n => n.type === Field && n.props.name === "setCost").props;
  assert.equal(setCost().parameter.label, "Purchase cost per 2-car set");
  assert.equal(setCost().value, h.get().design.globals.carCost * 2);
  setCost().onChange(6000000);
  assert.equal(h.get().design.globals.carCost, 3000000);
  h.get().addInstance(2);
  assert.equal(setCost().value, 9000000);
  assert.equal(setCost().parameter.label, "Purchase cost per 3-car set");
});
test("minor UI changes group train-wide and door fields and keep Reverse as a plain action", () => {
  const h = designerHarness();
  h.get().selectInstance("car-1");
  const carNodes = all(harness(() => CarsTab({ designer: h.get() })).render());
  const globalPanel = carNodes.find(n => n.type === ConfigPanel && n.props.id === "car-global-interior");
  const doorPanel = carNodes.find(n => n.type === ConfigPanel && n.props.id === "car-doors");
  assert.equal(globalPanel.props.title, "Train-Wide Parameters");
  assert.equal(doorPanel.props.title, "Doors");
  assert.ok(all(globalPanel).some(n => n.type === GlobalField && n.props.name === "width"));
  assert.ok(!all(globalPanel).some(n => n.props?.name === "doorWidth"));
  assert.ok(all(doorPanel).some(n => n.type === GlobalField && n.props.name === "doorWidth"));
  const sets = harness(() => SetsTab({ designer: h.get(), onEditType() {} }));
  const reverse = () => all(sets.render()).find(n => n.props?.label === "Reverse car").props;
  assert.equal(reverse().variant, "outline");
  assert.equal(reverse()["aria-pressed"], undefined);
  reverse().onClick();
  assert.equal(h.get().design.cars[0].reversed, true);
  assert.equal(reverse().variant, "outline");
  h.get().addInstance(1);
  const sidebar = all(harness(() => StatsSidebar({ designer: h.get() })).render());
  const row = sidebar.find(n => n.props?.className === "stat" && all(n).some(c => c.type === "dt" && c.props.children[0] === "Cars"));
  assert.equal(all(row).find(n => n.props?.value).props.value, "1 (2) · 2–6");
  const general = harness(() => GeneralTab({ designer: h.get() }));
  const notes = () => all(general.render()).find(n => n.type === "textarea");
  notes().props.onChange({ target: { value: "Train-specific notes\nSecond line" } });
  assert.equal(notes().props.value, "Train-specific notes\nSecond line");
});

test("initializing, resetting and loading keep a type selected without selecting an instance", () => {
  const h = designerHarness();
  assert.equal(h.get().instanceId, null);
  assert.equal(h.get().typeId, h.get().design.carTypes[0].id);
  h.get().selectInstance("car-1");
  assert.equal(h.get().instanceId, "car-1");
  h.get().resetAll();
  assert.equal(h.get().instanceId, null);
  assert.equal(h.get().typeId, h.get().design.carTypes[0].id);
  const design = structuredClone(h.get().design);
  h.get().selectInstance("car-1");
  h.get().applyPreset({ version: 2, name: "Loaded", design });
  assert.equal(h.get().instanceId, null);
  assert.equal(h.get().typeId, design.carTypes[0].id);
});

test("front rail sections preserve rail height, gauge and wheel contact across widths and gauges", () => {
  const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-8, `${a} != ${b}`);
  for (const width of [2.2, 3.6]) for (const gauge of [600, 1067, 1435, 1800]) {
    const design = initialDesign();
    Object.assign(design.globals, { width, gauge });
    const layout = calculateCar(design.globals, design.carTypes[0]);
    for (const diameter of [300, 1100]) {
      const tree = all(FrontView({ globals: design.globals, layouts: [layout], diameter }));
      const rails = tree.filter(n => n.props?.["data-rail-top"]);
      const wheels = tree.filter(n => n.props?.["data-front-wheel"]);
      const cores = wheels.map(n => polygonBounds(n, [0, 1, 4, 5]));
      const flanges = wheels;
      assert.equal(tree.filter(n => n.props?.["data-rail-profile"]).length, 2);
      close(rails[1].props.x1 - rails[0].props.x2, gauge / 1000);
      close((rails[0].props.x2 + rails[1].props.x1) / 2, width / 2);
      for (let i = 0; i < 2; i++) {
        const rail = rails[i].props, core = cores[i], flange = polygonBounds(flanges[i], [1, 2, 3, 4]);
        close(rail.y1, design.globals.maxHeight);
        close(core.y + core.height, rail.y1);
        assert.ok(core.x <= rail.x1 + 1e-8 && core.x + core.width >= rail.x2 - 1e-8);
        if (i === 0) close(flange.x, rail.x2);
        else close(flange.x + flange.width, rail.x1);
        const points = flanges[i].props.points.split(" ").map(point => point.split(",").map(Number)).slice(1, 5);
        close(points[0][0], points[3][0]);
        close(points[1][0], points[2][0]);
        close(points[0][1], core.y);
        close(points[3][1], core.y + core.height);
        assert.ok(points[1][1] < points[0][1]);
        assert.ok(points[2][1] > points[3][1]);
      }
    }
  }
});

test("preset selection loads immediately, tracks edits and preserves state when discard is cancelled", (t) => {
  let allow = false, prompts = 0;
  const previousWindow = globalThis.window;
  globalThis.window = { confirm: () => { prompts++; return allow; } };
  t.after(() => { if (previousWindow === undefined) delete globalThis.window; else globalThis.window = previousWindow; });
  const d = designerHarness();
  const h = harness(() => usePresets({ design: d.get().design, onLoad: p => d.get().applyPreset(p) }));
  assert.equal(h.render().hasUnsavedChanges, true);
  h.render().setPresetName("First");
  h.render().savePreset();
  d.get().updateType({ length: 24 });
  h.render().setPresetName("Second");
  h.render().savePreset();
  assert.equal(h.render().hasUnsavedChanges, false);
  h.render().loadPreset("First");
  assert.equal(prompts, 0);
  assert.equal(d.get().type.length, 20);
  assert.equal(h.render().chosenPreset, "First");
  assert.equal(h.render().hasUnsavedChanges, false);
  d.get().updateNotes("Unsaved note");
  h.render().loadPreset("Second");
  assert.equal(prompts, 1);
  assert.equal(d.get().design.notes, "Unsaved note");
  assert.equal(h.render().chosenPreset, "First");
  assert.equal(h.render().presetName, "First");
  allow = true;
  h.render().loadPreset("Second");
  assert.equal(prompts, 2);
  assert.equal(d.get().type.length, 24);
  assert.equal(d.get().design.notes, "");
  assert.equal(h.render().chosenPreset, "Second");
  assert.equal(h.render().hasUnsavedChanges, false);
  h.render().setPresetName("Renamed");
  assert.equal(h.render().hasUnsavedChanges, true);
});
test("default presets populate the library without replacing the design or same-name presets", async (t) => {
  let files = [], bad = false;
  const defaults = { Existing: { version: 2, name: "Existing", design: initialDesign() },
    Added: { version: 2, name: "Added", design: initialDesign() } };
  t.mock.method(globalThis, "fetch", async url => {
    if (url === "./presets/index.json") return new Response(JSON.stringify(files));
    if (bad) return new Response("Invalid JSON");
    return new Response(JSON.stringify(defaults[url.includes("Added") ? "Added" : "Existing"]));
  });
  const d = designerHarness();
  const h = harness(() => usePresets({ design: d.get().design, onLoad() { throw Error("Must not load a design"); } }));
  h.render().setPresetName("Existing");
  d.get().updateType({ length: 24 });
  h.render().savePreset();
  await h.render().loadDefaults();
  assert.match(h.render().presetStatus, /No default presets/);
  files = ["Existing.json", "Added.json"];
  const pending = h.render().loadDefaults();
  assert.equal(h.render().busy, true);
  await pending;
  assert.equal(h.render().busy, false);
  assert.equal(h.render().presets.length, 2);
  assert.equal(h.render().presets.find(p => p.name === "Existing").design.carTypes[0].length, 24);
  assert.equal(d.get().type.length, 24);
  assert.equal(h.render().chosenPreset, "Existing");
  await h.render().loadDefaults();
  assert.equal(h.render().presets.length, 2);
  assert.match(h.render().presetStatus, /Added 0/);
  bad = true;
  await h.render().loadDefaults();
  assert.equal(h.render().presetError, true);
  assert.equal(h.render().presets.length, 2);
});

test("enabling a cab enables driving and its minimum length without making driving require a cab", () => {
  const h = designerHarness();
  h.get().updateEnd(0, { driving: true });
  assert.equal(h.get().type.ends[0].kind, "occupied");
  h.get().updateEnd(0, { driving: false });
  h.get().updateEnd(0, { kind: "cab" });
  for (const end of h.get().layout.ends) {
    assert.equal(end.config.driving, true);
    assert.equal(end.config.aisle, false);
    assert.equal(end.config.length, 1);
  }
  const diagram = () => all(harness(() => TrainBlueprint({ globals: h.get().design.globals,
    layout: h.get().layout, view: "top-down" })).render());
  assert.equal(diagram().filter(n => n.props?.["data-cab-icon"]).length, 2);
  h.get().updateGlobal("drivingGangway", true);
  assert.equal(diagram().filter(n => n.props?.["data-cab-icon"]).length, 4);
});

test("cab width and length errors are grouped, saved as invalid, and highlighted on the plan", () => {
  const h = designerHarness();
  h.get().updateEnd(0, { kind: "cab" });
  h.get().updateGlobal("width", 2.2);
  assert.equal(h.get().stats.cabErrors.length, 0); // A single full-width cab fits.
  h.get().updateGlobal("drivingGangway", true);
  assert.equal(h.get().stats.cabErrors.length, 2);
  assert.ok(h.get().errorGroups.some(group => group.id === "cabs" && group.errors.length === 2));
  const diagram = () => all(harness(() => TrainBlueprint({ globals: h.get().design.globals,
    layout: h.get().layout, view: "top-down" })).render());
  const highlights = diagram().filter(n => n.props?.["data-cab-error"]);
  assert.equal(highlights.length, 2);
  for (const rect of highlights) {
    assert.equal(rect.props.stroke, "var(--diagram-error)");
    assert.equal(rect.props.fill, "var(--diagram-error)");
  }
  h.get().updateGlobal("width", 2.8);
  assert.equal(h.get().stats.cabErrors.length, 0);
  h.get().updateGlobal("gangwayWidth", 1.2);
  assert.equal(h.get().stats.cabErrors.length, 2); // Minimum aisle fits, actual gangway doesn't.
  assert.match(h.get().stats.cabErrors[0], /plus the 1.2 m gangway/);
  h.get().updateGlobal("gangwayWidth", 0.5);
  h.get().updateGlobal("aisleWidth", 1.2);
  assert.equal(h.get().stats.cabErrors.length, 2); // Check minimum aisle width too.
  assert.match(h.get().stats.cabErrors[0], /plus the 1.2 m minimum aisle/);
  h.get().updateGlobal("drivingGangway", false);
  h.get().updateEnd(0, { aisle: false });
  h.get().updateDoors("mid-0", { front: 0.5 });
  assert.equal(h.get().type.doors["mid-0"].front, 0.5);
  assert.ok(h.get().stats.cabErrors.some(error => /length/.test(error)));
  const end = h.get().layout.ends[0];
  assert.ok(end.config.length < 1);
  assert.equal(h.get().layout.doors[0].x, 0.5);
});

test("top-down bogie errors use full-width outlines only on the lower/mid deck", () => {
  const h = designerHarness();
  h.get().updateType({ mode: "double-uniform" });
  const bogieEnvelopes = [
    { x: 2, width: 3, height: 0.8, invalid: true },
    { x: 12, width: 3, height: 0.8, invalid: false },
  ];
  const tree = all(harness(() => TrainBlueprint({ globals: h.get().design.globals, layout: h.get().layout,
    view: "both", reversed: true, bogieEnvelopes })).render());
  const footprints = tree.filter(n => n.props?.["data-bogie-footprint"]);
  assert.equal(footprints.length, 1);
  const rect = footprints[0].props;
  assert.equal(rect.x, 2);
  assert.equal(rect.width, 3);
  assert.equal(rect.y, h.get().design.globals.width + 0.9);
  assert.equal(rect.height, h.get().design.globals.width);
  assert.equal(rect.pointerEvents, "none");
  const side = tree.find(n => n.props?.["data-bogie-envelope"] && n.props["data-invalid"]).props;
  for (const key of ["fill", "stroke", "strokeDasharray"]) assert.equal(rect[key], side[key]);
  assert.ok(tree.some(n => n.type === "g" && n.props.transform?.includes("scale(-1 1)") &&
    all(n).includes(footprints[0])));
});
test("uniform-low-floor bogie error widths match the sidebar wheel housings", () => {
  const h = designerHarness();
  h.get().updateGlobal("uniformLowFloor", true);
  const d = h.get(), bogieEnvelopes = [{ x: 1, width: 2, height: 0.8, invalid: true }];
  const plan = all(harness(() => TrainBlueprint({ globals: d.design.globals, layout: d.layout,
    view: "top-down", bogieEnvelopes })).render());
  const footprints = plan.filter(n => n.props?.["data-bogie-footprint"]);
  const front = all(FrontView({ globals: d.design.globals, layouts: [d.layout] }));
  const housings = front.filter(n => n.props?.["data-wheel-housing"]);
  assert.equal(footprints.length, 2);
  for (let i = 0; i < 2; i++) {
    assert.equal(footprints[i].props.height, housings[i].props.width);
    assert.equal(footprints[i].props.y, housings[i].props.x);
    assert.equal(footprints[i].props.width, 2);
  }
});
test("set previews use per-instance footprints without adding side-profile constraint outlines", () => {
  const h = designerHarness();
  h.get().addInstance(1);
  const d = h.get();
  const tree = all(harness(() => SetNavigator({ designer: d, view: "both" })).render());
  const previews = tree.filter(n => n.type === TrainBlueprint);
  assert.equal(previews.length, 2);
  previews.forEach((preview, i) => {
    assert.equal(preview.props.topDownBogieEnvelopes, d.bogies.carEnvelopes[d.design.cars[i].id]);
    assert.equal(preview.props.bogieEnvelopes, undefined);
  });
});

test("symmetric deck offset labels omit front while asymmetric labels retain direction", () => {
  const h = designerHarness();
  const page = harness(() => CarsTab({ designer: h.get() }));
  const labels = () => all(page.render()).filter(n => n.props?.id?.startsWith("deck-offset-")).map(n => n.props.label);
  for (const [mode, expected] of [["low", ["Transition offset"]], ["double-uniform", ["Stair offset"]],
    ["double-two", ["Section start", "Section end"]]]) {
    h.get().updateType({ mode, length: 30 });
    assert.deepEqual(labels(), expected);
    h.get().updateType({ symmetric: false });
    assert.ok(labels()[0].startsWith("Front"));
    assert.ok(labels().some(label => label.startsWith("Rear")));
    h.get().updateType({ symmetric: true });
  }
});

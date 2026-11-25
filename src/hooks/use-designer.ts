import { editBogies } from "../bogies.ts";
import { useState } from "react";
import {
  calculateCar,
  doorSectionBounds,
  editCarType,
  editGlobal,
  editSection,
  initialDesign,
  normalizeDesign,
  setStatistics,
} from "../train-model.ts";
import type { BogieConfig, CarType, Design, DesignPreset, GlobalConfig } from "../design.ts";
import type { SectionConfig } from "../types.ts";

export type Selection = { kind: "section"; key: string } | { kind: "end"; index: 0 | 1 } | null;
export function useDesigner() {
  const [design, setDesign] = useState(initialDesign);
  const [typeId, setTypeId] = useState("type-1");
  const [instanceId, setInstanceId] = useState<string | null>(null);
  const [selected, setSelected] = useState<Selection>(null);
  const [copyMode, setCopyMode] = useState(false);
  const [message, setMessage] = useState("");
  const type = design.carTypes.find((t) => t.id === typeId) ?? design.carTypes[0];
  const layout = calculateCar(design.globals, type);
  const section =
    selected?.kind === "section" ? layout.sections.find((s) => s.key === selected.key) : undefined;
  const end = selected?.kind === "end" ? layout.ends[selected.index] : undefined;
  const stats = setStatistics(design);
  const errorGroups = [
    { id: "bogies", title: "Bogies", errors: stats.bogies.errors },
    { id: "cabs", title: "Cabs", errors: stats.cabErrors },
  ].filter((group) => group.errors.length > 0);
  const commit = (next: Design) => setDesign(normalizeDesign(next));
  const uid = (prefix: string, used: { id: string }[]) => {
    let n = 1;
    while (used.some((x) => x.id === prefix + "-" + n)) n++;
    return prefix + "-" + n;
  };
  function updateGlobal(key: keyof GlobalConfig, value: GlobalConfig[keyof GlobalConfig]) {
    setDesign((current) => editGlobal(current, key, value));
  }
  function updateType(patch: Partial<CarType>) {
    setDesign((current) => editCarType(current, type.id, patch));
  }
  function selectType(id: string) {
    setTypeId(id);
    setInstanceId(null);
    setSelected(null);
    setCopyMode(false);
  }
  function selectInstance(id: string) {
    const car = design.cars.find((c) => c.id === id);
    if (car) {
      selectType(car.typeId);
      setInstanceId(id);
    }
  }
  function pickSection(key: string) {
    if (copyMode && section) {
      const source = layout.sections.find((s) => s.key === key);
      if (source) setDesign((current) => editSection(current, type.id, section.key, source.config));
      setCopyMode(false);
    } else setSelected({ kind: "section", key });
  }
  function updateSection(patch: Partial<SectionConfig>) {
    if (section) setDesign((current) => editSection(current, type.id, section.key, patch));
  }
  function copyTo(all: boolean) {
    if (!section) return;
    let next = design;
    for (const s of layout.sections.filter(
      (s) => all || (s.deckId === section.deckId && s.bay === section.bay && s.side !== section.side),
    ))
      next = editSection(next, type.id, s.key, section.config);
    setDesign(next);
    setCopyMode(false);
  }
  function updateEnd(index: 0 | 1, patch: Partial<CarType["ends"][0]>) {
    const ends = structuredClone(type.ends);
    ends[type.symmetric ? 0 : index] = { ...ends[type.symmetric ? 0 : index], ...patch };
    updateType({ ends });
  }
  function updateDoors(deckId: string, patch: Partial<CarType["doors"][string]>) {
    let target = deckId,
      changes = patch;
    if (type.symmetric) {
      const deck = layout.decks.find((d) => d.id === deckId)!;
      const mirror = layout.decks.find(
        (d) =>
          d.level === deck.level &&
          Math.abs(d.start + d.end + deck.start + deck.end - 2 * layout.physicalLength) < 1e-6 &&
          d.start < deck.start,
      );
      if (mirror) {
        target = mirror.id;
        const source = layout.doorSettings[mirror.id];
        const { front, rear, ...rest } = patch;
        changes = {
          ...rest,
          ...(rear !== undefined ? { front: rear } : {}),
          ...(front !== undefined
            ? (patch.count ?? source.count) === 1
              ? { front: source.front + source.rear - front }
              : { rear: front }
            : {}),
        };
      }
    }
    updateType({
      doors: {
        ...type.doors,
        [target]: { ...(type.doors[target] ?? { count: 0, front: 1.5, rear: 1.5 }), ...changes },
      },
    });
  }
  function centerDoors(deckId: string) {
    const deck = layout.decks.find((d) => d.id === deckId);
    const doors = layout.doors.filter((d) => d.deckId === deckId).sort((a, b) => a.x - b.x);
    if (!deck || !doors.length) return;
    const { start, end } = doorSectionBounds(deck, layout.stairs);
    const shift = (start + end - doors[0].x - doors.at(-1)!.x - doors.at(-1)!.width) / 2;
    const settings = layout.doorSettings[deckId];
    updateDoors(deckId, { front: settings.front + shift, rear: settings.rear - shift });
  }
  function addInstance(index: number) {
    const next = structuredClone(design),
      id = uid("car", next.cars);
    next.cars.splice(index, 0, { id, typeId: next.defaultTypeId, reversed: false });
    commit(next);
    selectType(next.defaultTypeId);
    setInstanceId(id);
  }
  function deleteInstance() {
    if (!instanceId || design.cars.length === 1) return;
    const next = structuredClone(design);
    next.cars = next.cars.filter((c) => c.id !== instanceId);
    if (next.bogies.mode === "jacobs" && next.cars.length === 1) {
      const wasRear = next.cars[0].id === design.cars.at(-1)?.id;
      next.bogies.offset = wasRear && next.bogies.rearOverride ? next.bogies.rearOffset : next.bogies.frontOffset;
      next.bogies.mode = "standard";
      next.bogies.alignment = "offset";
    }
    commit(next);
    selectInstance(next.cars[0].id);
  }
  function moveInstance(from: number, to: number) {
    if (from < 0 || from >= design.cars.length || to < 0 || to >= design.cars.length) return;
    const next = structuredClone(design),
      [car] = next.cars.splice(from, 1);
    next.cars.splice(to, 0, car);
    commit(next);
  }
  function changeInstance(patch: Partial<Design["cars"][number]>) {
    const next = structuredClone(design),
      car = next.cars.find((c) => c.id === instanceId);
    if (!car) return;
    Object.assign(car, patch);
    commit(next);
    if (patch.typeId) {
      selectType(patch.typeId);
      setInstanceId(car.id);
    }
  }
  function addType(duplicate = false) {
    const next = structuredClone(design),
      id = uid("type", next.carTypes);
    const source = duplicate ? type : next.carTypes.find((t) => t.id === next.defaultTypeId)!;
    next.carTypes.push({
      ...structuredClone(source),
      id,
      name: duplicate ? source.name + " (copy)" : "Car type " + (next.carTypes.length + 1),
    });
    commit(next);
    selectType(id);
  }
  function deleteType() {
    if (type.id === design.defaultTypeId || design.cars.some((c) => c.typeId === type.id)) return;
    const next = structuredClone(design);
    next.carTypes = next.carTypes.filter((t) => t.id !== type.id);
    commit(next);
    selectType(next.defaultTypeId);
  }
  function copyType(id: string) {
    const source = design.carTypes.find((t) => t.id === id);
    if (source) updateType({ ...structuredClone(source), id: type.id, name: type.name });
    setSelected(null);
  }
  function applyPreset(preset: DesignPreset) {
    commit(preset.design);
    selectType(preset.design.carTypes[0].id);
    setMessage("Loaded " + preset.name + ".");
  }
  function resetAll() {
    const next = initialDesign();
    setDesign(next);
    selectType(next.carTypes[0].id);
    setMessage("Design reset.");
  }
  function deselectSection() {
    setSelected(null);
    setCopyMode(false);
  }
  return {
    design,
    type,
    layout,
    stats,
    bogies: stats.bogies,
    errorGroups,
    errors: errorGroups.flatMap((group) => group.errors),
    updateBogies: (patch: Partial<BogieConfig>) => setDesign(current => normalizeDesign(editBogies(current, patch))),
    section,
    end,
    selected,
    copyMode,
    message,
    typeId: type.id,
    instanceId,
    updateNotes: (notes: string) => setDesign(current => ({ ...current, notes })),
    updateGlobal,
    updateType,
    selectType,
    selectInstance,
    deselectInstance: () => setInstanceId(null),
    pickSection,
    updateSection,
    copyTo,
    updateEnd,
    updateDoors,
    centerDoors,
    addInstance,
    deleteInstance,
    moveInstance,
    changeInstance,
    addType,
    deleteType,
    copyType,
    applyPreset,
    resetAll,
    deselectSection,
    pickEnd: (index: 0 | 1) => {
      setSelected({ kind: "end", index });
      setCopyMode(false);
    },
    toggleCopyMode: () => setCopyMode((v) => !v),
    setDefaultType: () => commit({ ...design, defaultTypeId: type.id }),
  };
}
export type Designer = ReturnType<typeof useDesigner>;

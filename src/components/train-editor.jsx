import { ArrowLeftRight, Copy, MoveLeft, MoveRight, Pencil, Plus, Trash } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  Button,
  Input,
  Label,
  Tooltip,
  TooltipContent,
  TooltipPortal,
  TooltipTrigger,
} from "../../prototype-ui/src/index.js";
import { PARAMETERS, SEATING_TYPES } from "../config.ts";
import { DECK_MODES, DECK_MODE_DESCRIPTIONS, DESIGN_PARAMETERS as P, GEOMETRY, RAIL_GAUGES } from "../design-config.ts";
import { fmt } from "../format.js";
import {
  cabinHeight,
  cabinHeightLimit,
  defaultCabinHeightLimit,
  isDouble,
  minimumBodyLength,
  minimumHeight,
  modeUnavailable,
} from "../train-model.ts";
import { BogieParameters, BogiePlacement } from "./bogie-controls.jsx";
import { SetBogieLayer } from "./bogie-layer.jsx";
import { CycleSelect, Field, Hint, IconButton, OverrideField, Panel, Toggle } from "./controls.jsx";
import { PresetNumberInput } from "./preset-number-input.jsx";
import { DropdownSelect } from "./dropdown.jsx";
import { FrontView, TrainBlueprint } from "./train-blueprint.jsx";

export function ConfigPanel({ id, title, description, children, ...props }) {
  const [expanded, setExpanded] = useState(true);
  return (
    <Panel
      title={title}
      description={description}
      collapse={{ id, expanded, onToggle: () => setExpanded((v) => !v) }}
      {...props}
    >
      {children}
    </Panel>
  );
}
export function ParameterHeading({ children }) {
  return <h3 className='parameter-heading'>{children}</h3>;
}
const options = (values) => Object.entries(values).map(([value, label]) => ({ value, label }));
const INTERIOR_VIEWS = { "side-on": "Side-on", "top-down": "Top-down", both: "Both" };
const ask = (text) => window.confirm(text);
export function GlobalField({ designer: d, name, ...props }) {
  const limit = name === "cabinHeight" ? defaultCabinHeightLimit(d.design) : null;
  return (
    <Field
      name={name}
      parameter={P[name]}
      value={d.design.globals[name]}
      onChange={(v) => d.updateGlobal(name, v)}
      control={name === "gauge" ? (
        <PresetNumberInput id={props.id ?? "gauge-number"} parameter={P.gauge}
          choices={RAIL_GAUGES} value={d.design.globals.gauge}
          onChange={value => d.updateGlobal("gauge", value)} />
      ) : undefined}
      {...props}
      {...(limit && {
        max: Math.min(props.max ?? P[name].max, limit.max),
        description: [props.description, limit.reason].filter(Boolean).join(" "),
      })}
    />
  );
}
function Numeric({ name, ...props }) {
  return <Field name={name} parameter={P[name] ?? PARAMETERS[name]} {...props} />;
}

export function GeneralTab({ designer: d }) {
  const g = d.design.globals;
  const minimum = Math.max(...d.design.carTypes.map((t) => minimumHeight(g, t.mode, t)));
  const sources = d.design.carTypes
    .filter((t) => Math.abs(minimumHeight(g, t.mode, t) - minimum) < 1e-5)
    .map((t) => t.name || "Unnamed type")
    .join(", ");
  return (
    <div className='configuration'>
      <ConfigPanel id='physical-dimensions' title='Physical Dimensions'>
        <div className='fields'>
          {["width", "interCarGap", "maxHeight", "gauge"].map((name) => (
            <GlobalField
              key={name}
              designer={d}
              name={name}
              min={name === "maxHeight" ? minimum : undefined}
              description={
                name === "interCarGap"
                  ? "Car body length is configured car length minus this gap. Offsets start at the physical body end."
                  : undefined
              }
            />
          ))}
          <p className='help'>
            Minimum height: {fmt(minimum)} m · {sources}
          </p>
        </div>
      </ConfigPanel>
      <ConfigPanel
        id='physical-floors'
        title='Floor & Cabin Heights'
        description='One internal cabin height applies to every car and deck. Extra external height is unused space above the ceilings.'
      >
        <div className='fields'>
          <Toggle
            id='uniform-low-floor'
            label='Uniform low floor'
            checked={g.uniformLowFloor}
            onChange={(v) => d.updateGlobal("uniformLowFloor", v)}
            description='Axle-less wheels require complete coverage by transverse seating or occupied sections. Switching back uses a uniform mid floor above the wheels.'
          />
          {!g.uniformLowFloor && <GlobalField designer={d} name='midFloorHeight' />}
          {!g.uniformLowFloor && (
            <>
              <Toggle
                id='lower-floor-enabled'
                label='Set lower floor height'
                checked={g.lowerFloorHeight !== null}
                onChange={(v) => d.updateGlobal("lowerFloorHeight", v ? P.lowerFloorHeight.default : null)}
                description='Only required for low-floor or double-deck designs. Active deck modes retain a lower floor value.'
              />
              {g.lowerFloorHeight === null ? (
                <p className='help'>Lower floor height: not set. Required only for low-floor or double-deck designs.</p>
              ) : (
                <GlobalField
                  designer={d}
                  name='lowerFloorHeight'
                  max={Math.min(P.lowerFloorHeight.max, g.midFloorHeight - 0.1)}
                />
              )}
            </>
          )}
          {g.uniformLowFloor && <GlobalField designer={d} name='lowerFloorHeight' label='Low floor height' />}
          <GlobalField designer={d} name='cabinHeight' />
        </div>
      </ConfigPanel>
      <ConfigPanel id='physical-gangways' title='Gangways'>
        <div className='fields'>
          <Toggle
            id='driving-gangway'
            label='Open gangways at driving ends'
            checked={g.drivingGangway}
            onChange={(v) => d.updateGlobal("drivingGangway", v)}
          />
          <Toggle
            id='non-driving-gangway'
            label='Open gangways at non-driving ends'
            checked={g.nonDrivingGangway}
            onChange={(v) => d.updateGlobal("nonDrivingGangway", v)}
          />
          <GlobalField designer={d} name='gangwayWidth' max={Math.min(P.gangwayWidth.max, g.width - 0.2)} />
        </div>
      </ConfigPanel>
      <ConfigPanel id='physical-sets' title='Train Formation'>
        <div className='fields'>
          <GlobalField designer={d} name='minSets' max={g.maxSets} />
          <GlobalField designer={d} name='maxSets' min={g.minSets} />
          <p className='help'>
            One set: {d.design.cars.length} cars · {fmt(d.stats.length)} m
          </p>
        </div>
      </ConfigPanel>
      <ConfigPanel id='physical-tracks' title='Tracks'>
        <p className='help'>Track-type assignments will be added later.</p>
      </ConfigPanel>
      <ConfigPanel id='physical-notes' title='Notes'>
        <div className='fields'>
          <Label htmlFor='train-notes'>Train notes</Label>
          <textarea
            id='train-notes'
            className='train-notes'
            value={d.design.notes}
            onChange={(e) => d.updateNotes(e.target.value)}
          />
        </div>
      </ConfigPanel>
    </div>
  );
}

export function SetNavigator({ designer: d, view = "simplified", fitAll = true, editable = false }) {
  const scroller = useRef(null);
  useEffect(() => {
    const element = scroller.current;
    if (fitAll || !element) return;
    function wheel(event) {
      if (
        !event.shiftKey &&
        Math.abs(event.deltaY) > Math.abs(event.deltaX) &&
        element.scrollWidth > element.clientWidth
      ) {
        event.preventDefault();
        element.scrollLeft += event.deltaY;
      }
    }
    element.addEventListener("wheel", wheel, { passive: false });
    return () => element.removeEventListener("wheel", wheel);
  }, [fitAll]);
  const { design } = d;
  const layouts = design.cars.map((car) => d.stats.layouts[car.typeId]);
  const setFrame = {
    profileHeight: Math.max(...layouts.map((layout) => layout.height)),
    hasUpper: layouts.some((layout) => layout.decks.some((deck) => deck.level === "upper")),
  };
  return (
    <div
      className={`set-navigator ${view === "simplified" ? "simplified" : "exploded"} ${fitAll ? "fit-all" : "standard-size"}`}
      data-view={view}
      ref={scroller}
      style={{ gap: view !== "simplified" ? 0 : fitAll ? `${Math.min(8, 60 / design.cars.length)}px` : undefined }}
    >
      {editable && (
        <Button
          size='sm'
          variant='ghost'
          className='insert-car end-insert'
          data-instance-selection
          aria-label='Prepend car'
          onClick={() => d.addInstance(0)}
        >
          +
        </Button>
      )}
      {design.cars.map((car, i) => {
        const type = design.carTypes.find((t) => t.id === car.typeId),
          layout = d.stats.layouts[car.typeId];
        const driving = car.reversed ? [type.ends[1].driving, type.ends[0].driving] : type.ends.map((e) => e.driving);
        const active = editable ? car.id === d.instanceId : car.typeId === d.typeId;
        return (
          <div
            key={car.id}
            className='car-slot'
            style={{ flex: fitAll ? type.length : `0 0 ${type.length * 24}px` }}

          >
            {editable && i > 0 && (
              <Button
                size='sm'
                variant='ghost'
                className='insert-car'
                data-instance-selection
                aria-label={`Insert car at position ${i + 1}`}
                onClick={() => d.addInstance(i)}
              >
                +
              </Button>
            )}
            <Button
              type='button'
              variant={active ? "default" : "outline"}
              className={`car-instance ${car.typeId === d.typeId ? "same-type" : ""} ${car.id === d.instanceId ? "current" : ""}`}
              data-instance-selection={editable || undefined}
              aria-label={`Car ${i + 1}: ${type.name || "Unnamed type"}${car.reversed ? ", reversed" : ""}`}
              aria-pressed={active}
              onClick={() => d.selectInstance(car.id)}
            >
              <span className='car-name'>
                {driving[0] ? "◀ " : ""}
                {type.name || `Car ${i + 1}`}
                {driving[1] ? " ▶" : ""}
              </span>
              {view !== "simplified" && (
                <TrainBlueprint
                  globals={design.globals}
                  layout={layout}
                  reversed={car.reversed}
                  view={view}
                  setFrame={setFrame}
                  topDownBogieEnvelopes={d.bogies.carEnvelopes[car.id]}
                  readOnly
                />
              )}
            </Button>
          </div>
        );
      })}
      {editable && (
        <Button
          size='sm'
          variant='ghost'
          className='insert-car end-insert'
          data-instance-selection
          aria-label='Append car'
          onClick={() => d.addInstance(design.cars.length)}
        >
          +
        </Button>
      )}
      {view !== "simplified" && view !== "top-down" && (
        <SetBogieLayer
          navigator={scroller}
          report={d.bogies}
          config={design.bogies}
          rail={setFrame.profileHeight}
          view={view}
          fitAll={fitAll}
        />
      )}
    </div>
  );
}

export function SetsTab({ designer: d, onEditType }) {
  const [view, setView] = useState("both");
  const [scale, setScale] = useState("fit-all");
  const index = d.design.cars.findIndex((c) => c.id === d.instanceId);
  const instance = d.design.cars[index];
  const type = d.design.carTypes.find((t) => t.id === instance?.typeId);
  const mustFaceOut =
    !!instance &&
    d.design.cars.length > 1 &&
    (index === 0 || index === d.design.cars.length - 1) &&
    type.ends[0].driving !== type.ends[1].driving;
  return (
    <div className='tab-stack'>
      <ConfigPanel id='set-composition' title='Set Composition'>
        <div className='set-view-controls'>
          <CycleSelect
            id='set-interior-view'
            label='Set view'
            value={view}
            options={options({ simplified: "Simplified", ...INTERIOR_VIEWS })}
            onValueChange={setView}
          />
          <CycleSelect
            id='set-view-scale'
            label='Scale'
            value={scale}
            options={options({ "fit-all": "Fit all", standard: "Standard size" })}
            onValueChange={setScale}
          />
        </div>
        <SetNavigator designer={d} view={view} fitAll={scale === "fit-all"} editable />
        <div className='button-row'>
          <IconButton
            data-instance-selection
            label='Move left'
            variant='outline'
            disabled={!instance || index === 0}
            onClick={() => d.moveInstance(index, index - 1)}
          >
            <MoveLeft aria-hidden='true' />
          </IconButton>
          <IconButton
            data-instance-selection
            label='Move right'
            variant='outline'
            disabled={!instance || index === d.design.cars.length - 1}
            onClick={() => d.moveInstance(index, index + 1)}
          >
            <MoveRight aria-hidden='true' />
          </IconButton>
          <IconButton
            data-instance-selection
            label='Reverse car'
            variant='outline'
            disabled={!instance || mustFaceOut}
            title={mustFaceOut ? "The driving end must face outward." : undefined}
            onClick={() => d.changeInstance({ reversed: !instance?.reversed })}
          >
            <ArrowLeftRight aria-hidden='true' />
          </IconButton>
          <IconButton
            data-instance-selection
            label='Delete car'
            variant='outline'
            disabled={!instance || d.design.cars.length === 1}
            onClick={() => {
              if (ask("Delete the selected car instance?")) d.deleteInstance();
            }}
          >
            <Trash aria-hidden='true' />
          </IconButton>
        </div>
      </ConfigPanel>
      <div className='configuration'>
        <ConfigPanel id='set-types' title='Car Types' data-instance-selection>
          <table className='type-table' aria-label='Car types'>
            <thead>
              <tr>
                <th scope='col'>Name</th>
                <th scope='col'>Number of cars</th>
              </tr>
            </thead>
            <tbody>
              {d.design.carTypes.map((t) => (
                <tr
                  key={t.id}
                  className={`type-row ${d.typeId === t.id ? "selected" : ""}`}
                  aria-selected={d.typeId === t.id}
                  onClick={() => (instance ? d.changeInstance({ typeId: t.id }) : d.selectType(t.id))}
                >
                  <td>
                    <div className='type-name-cell'>
                      <Button
                        size='sm'
                        className='type-name'
                        variant={d.typeId === t.id ? "default" : "ghost"}
                        aria-pressed={d.typeId === t.id}
                        title={t.name || "Unnamed type"}
                      >
                        <span className='type-name-text'>{t.name || "Unnamed type"}</span>
                      </Button>
                      {t.id === d.design.defaultTypeId && (
                        <span className='type-default' aria-label='Default type'>
                          *
                        </span>
                      )}
                    </div>
                  </td>
                  <td>{d.design.cars.filter((c) => c.typeId === t.id).length}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className='fields type-actions'>
            <Label htmlFor='type-name'>Selected type name</Label>
            <Input id='type-name' value={d.type.name} onChange={(e) => d.updateType({ name: e.target.value })} />
            <div className='button-row'>
              <IconButton label='Add type' variant='outline' onClick={() => d.addType()}>
                <Plus aria-hidden='true' />
              </IconButton>
              <IconButton label='Duplicate type' variant='outline' onClick={() => d.addType(true)}>
                <Copy aria-hidden='true' />
              </IconButton>
              <IconButton label='Edit type' variant='outline' onClick={onEditType}>
                <Pencil aria-hidden='true' />
              </IconButton>
              <IconButton
                label='Delete type'
                variant='outline'
                disabled={d.type.id === d.design.defaultTypeId || d.design.cars.some((c) => c.typeId === d.type.id)}
                onClick={() => {
                  if (ask("Delete this unused car type?")) d.deleteType();
                }}
              >
                <Trash aria-hidden='true' />
              </IconButton>
              <Button
                size='sm'
                variant='outline'
                disabled={d.type.id === d.design.defaultTypeId}
                onClick={d.setDefaultType}
              >
                {d.type.id === d.design.defaultTypeId ? "Default type" : "Set as default"}
              </Button>
            </div>
          </div>
        </ConfigPanel>
        <ConfigPanel id='set-selected' title={instance ? `Car ${index + 1}` : "Selected Car"} data-instance-selection>
          {instance ? (
            <>
              <dl className='stat-list'>
                <div className='stat'>
                  <dt>Type</dt>
                  <dd>{type.name || "Unnamed type"}</dd>
                </div>
                <div className='stat'>
                  <dt>Direction</dt>
                  <dd>{instance.reversed ? "Reversed" : "Forward"}</dd>
                </div>
              </dl>
              <p className='help'>
                Select a type in the list to assign it to this instance. Use Move left/right to reorder.
              </p>
            </>
          ) : (
            <p className='help'>No car instance selected. Select a car to assign its type or change its direction.</p>
          )}
        </ConfigPanel>
        <ConfigPanel id='set-wheel-parameters' title='Wheels & Bogies'>
          <BogieParameters designer={d} />
        </ConfigPanel>
        <ConfigPanel id='set-bogie-placement' title='Bogie Placement'>
          <BogiePlacement designer={d} />
        </ConfigPanel>
      </div>
    </div>
  );
}

export function SectionEditor({ designer: d }) {
  const s = d.section,
    e = d.end;
  return (
    <ConfigPanel id='selected-section' title={e ? `End ${e.index + 1}` : "Selected Section"} data-section-selection>
      {e ? (
        <EndControls designer={d} index={e.index} prefix='selected-end' />
      ) : s ? (
        <div className='fields'>
          <CycleSelect
            id='seating-type'
            label='Seating arrangement'
            value={s.config.type}
            options={options(SEATING_TYPES)}
            onValueChange={(type) => d.updateSection({ type })}
          />
          <p className='help'>
            {fmt(s.length)} m · {s.seats.length} seats · {s.level} deck
          </p>
          {["transverse", "box"].includes(s.config.type) && (
            <Numeric
              name='seatsPerRow'
              value={s.config.seatsPerRow}
              max={Math.max(1, s.maxSeats)}
              onChange={(seatsPerRow) => d.updateSection({ seatsPerRow })}
            />
          )}
          {s.config.type === "transverse" && (
            <CycleSelect
              id='seat-direction'
              label='Facing direction'
              value={s.config.direction ?? "right"}
              options={options({ left: "Front", right: "Back" })}
              onValueChange={(direction) => d.updateSection({ direction })}
            />
          )}
          {s.config.type === "occupied" && (
            <Numeric
              name='occupiedWidth'
              value={s.config.occupiedWidth}
              max={s.maxOccupiedWidth}
              onChange={(occupiedWidth) => d.updateSection({ occupiedWidth })}
            />
          )}
          <div className='button-row'>
            <Button size='sm' variant='outline' onClick={() => d.copyTo(false)}>
              Copy to other side
            </Button>
            <Button size='sm' variant='outline' onClick={() => d.copyTo(true)}>
              Copy to all
            </Button>
            <Button
              size='sm'
              variant={d.copyMode ? "default" : "outline"}
              aria-pressed={d.copyMode}
              onClick={d.toggleCopyMode}
            >
              {d.copyMode ? "Cancel copy" : "Copy from another section"}
            </Button>
          </div>
          {d.copyMode && <p className='help'>Click a source section to copy into this section.</p>}
        </div>
      ) : (
        <p className='help'>No section selected. Select seating or an end area in the interior plan.</p>
      )}
    </ConfigPanel>
  );
}
function EndControls({ designer: d, index, prefix = "end" }) {
  const e = d.layout.ends[index];
  return (
    <div className='fields'>
      <Numeric
        name='endLength'
        id={`${prefix}-${index}-length`}
        value={e.config.length}
        min={e.config.kind === "cab" ? Math.min(GEOMETRY.minCabLength, e.maxLength) : 0}
        max={e.maxLength}
        description={e.errors.join(" ")}
        onChange={(length) => d.updateEnd(index, { length })}
      />
      <CycleSelect
        id={`${prefix}-${index}-kind`}
        label='End area'
        value={e.config.kind}
        options={options({ occupied: "Occupied", cab: "Cab" })}
        onValueChange={(kind) => d.updateEnd(index, { kind })}
      />
      <Toggle
        id={`${prefix}-${index}-driving`}
        label='Driving end'
        disabled={e.config.kind === "cab"}
        description={e.config.kind === "cab" ? "A cab requires a driving end." : undefined}
        checked={e.config.driving}
        onChange={(driving) => d.updateEnd(index, { driving })}
      />
      <Toggle
        id={`${prefix}-${index}-aisle`}
        label='End aisle'
        checked={e.config.aisle}
        onChange={(aisle) => d.updateEnd(index, { aisle })}
        description={
          `${e.gangway ? "Required by the global gangway setting. " : "Without an aisle the entire footprint is occupied. "}Driving ends use gangway width when the driving-end gangway is enabled, and minimum aisle width otherwise. Non-driving ends use gangway width.`
        }
      />
    </div>
  );
}
export function CarStatistics({ layout }) {
  const rows = [
    ["Total doors", layout.doors.length * 2, "doors", "Paired doors on both sides of this car."],
    ["Total passengers", layout.totalPassengers, "total-passengers"],
    ["Seated passengers", layout.seats, "seated-passengers"],
    ["Standing passengers", layout.standingPassengers, "standing-passengers"],
    ["Interior floor area", `${fmt(layout.floorArea)} m²`, "floor-area"],
    ["Standing area", `${fmt(layout.standingArea)} m²`, "standing-area"],
  ];
  return (
    <Panel
      id='car-statistics'
      title='Car Statistics'
      description='Statistics for one car of the selected type, across all its decks.'
    >
      <dl className='stat-list car-stat-list'>
        {rows.map(([label, value, id, help]) => (
          <div key={id} className='stat'>
            <dt>
              {label}
              <Hint label={label}>{help}</Hint>
            </dt>
            <dd data-testid={`car-stat-${id}`}>{value}</dd>
          </div>
        ))}
      </dl>
    </Panel>
  );
}

export function CarsTab({ designer: d }) {
  const [view, setView] = useState("top-down"),
    [doorId, setDoorId] = useState(""),
    [endIndex, setEndIndex] = useState(0);
  const {
    type: t,
    layout,
    design: { globals: g },
  } = d;
  const eligible = layout.decks.filter((deck) => layout.doorSettings[deck.id]);
  const deck = eligible.find((deck) => deck.id === doorId) ?? eligible[0];
  const doors = deck ? layout.doorSettings[deck.id] : undefined;
  const symmetricDoors = t.symmetric && deck && Math.abs(deck.start + deck.end - layout.physicalLength) < 1e-7;
  const doubleTwo = t.mode === "double-two";
  const copySources = d.design.carTypes
    .filter((other) => other.id !== t.id)
    .map((other) => ({ value: other.id, label: other.name || "Unnamed type" }));
  const offsetIndices =
    t.mode === "uniform" ? [] : doubleTwo ? (t.symmetric ? [0, 1] : [0, 1, 2, 3]) : t.symmetric ? [0] : [0, 1];
  return (
    <div className='tab-stack'>
      {d.design.cars.length > 1 && <SetNavigator designer={d} />}
      <div className='car-workspace'>
        <ConfigPanel id='car-interior' title={d.design.cars.length > 1 ? t.name || "Car Interior" : "Car Interior"}>
          <CycleSelect
            id='car-interior-view'
            label='Interior view'
            value={view}
            options={options(INTERIOR_VIEWS)}
            onValueChange={setView}
          />
          <div className='interior-direction'>{"❮❮❮ Front"}</div>
          <TrainBlueprint
            key={t.id}
            globals={g}
            layout={layout}
            selected={d.selected}
            onSection={d.pickSection}
            onEnd={d.pickEnd}
            view={view}
            bogieEnvelopes={d.bogies.typeEnvelopes[t.id]}
          />
          {view !== "side-on" && (
            <div className='legend'>
              <span>
                <i className='key-seat' />
                Seat
              </span>
              <span>
                <i className='key-standing' />
                Standing
              </span>
              <span>
                <i className='key-occupied' />
                Occupied / stairs
              </span>
            </div>
          )}
        </ConfigPanel>
        <SectionEditor key={t.id} designer={d} />
      </div>
      <CarStatistics layout={layout} />
      <ConfigPanel id='car-main' title='Car Type Parameters'>
        <div className='car-type-fields'>
          <Numeric
            name='length'
            value={t.length}
            min={Math.max(P.length.min, minimumBodyLength(g, t.mode, t) + g.interCarGap)}
            onChange={(length) => d.updateType({ length })}
          />
          <Numeric
            name='bodyLength'
            parameter={{
              ...P.length,
              label: "Car length (excl. gap)",
              min: P.length.min - g.interCarGap,
              max: P.length.max - g.interCarGap,
            }}
            value={layout.physicalLength}
            min={Math.max(P.length.min - g.interCarGap, minimumBodyLength(g, t.mode, t))}
            onChange={(length) => d.updateType({ length: length + g.interCarGap })}
          />
          <GlobalField designer={d} name='interCarGap' subtitle='Train-wide' />
          <Toggle
            id='car-symmetric'
            label='Longitudinal symmetry'
            checked={t.symmetric}
            onChange={(symmetric) => {
              if (!symmetric || ask("Enable symmetry? Rear parameters will be replaced by mirrored front parameters."))
                d.updateType({ symmetric });
            }}
          />
          <div className='field-heading'>
            <div className='control-label'>
              <Label htmlFor='copy-car-type'>Copy from car type</Label>
              <Hint label='Copy from car type'>
                Copy another type's configuration, keeping this type's name. Add another car type to enable copying.
              </Hint>
            </div>
            <div className='cycle-control'>
              <DropdownSelect
                id='copy-car-type'
                label='Copy from car type'
                value=''
                options={copySources}
                placeholder={copySources.length ? "Choose type" : "No other types"}
                onValueChange={d.copyType}
              />
            </div>
          </div>
        </div>
      </ConfigPanel>
      <div className='configuration'>
        <ConfigPanel
          id='car-global-interior'
          title='Train-Wide Parameters'
          description='These settings apply to every car type.'
        >
          <div className='fields'>
            <ParameterHeading>Dimensions</ParameterHeading>
            <GlobalField designer={d} name='width' />
            <ParameterHeading>Interior</ParameterHeading>
            {["aisleWidth", "seatWidth", "seatPitch", "standingDensity"].map((name) => (
              <GlobalField key={name} designer={d} name={name} />
            ))}
            <Toggle
              id='standing-allowed'
              label='Allow standing'
              checked={g.standingAllowed}
              onChange={(v) => d.updateGlobal("standingAllowed", v)}
            />
            <Toggle
              id='show-standing'
              label='Show standing space'
              checked={g.showStanding}
              onChange={(v) => d.updateGlobal("showStanding", v)}
            />
          </div>
        </ConfigPanel>
        <ConfigPanel
          id='car-decks'
          title='Decks & Heights'
          description='Offsets are measured from physical body ends. Mode choices must fit both the car length and the global height limit.'
        >
          <div className='fields'>
            {!g.uniformLowFloor && (
              <div className='deck-choices' role='group' aria-label='Deck mode'>
                {Object.entries(DECK_MODES).map(([mode, label]) => {
                  const reason = modeUnavailable(g, t, mode);
                  const button = (
                    <Button
                      className='deck-choice'
                      size='sm'
                      variant={mode === t.mode ? "default" : "outline"}
                      aria-pressed={mode === t.mode}
                      disabled={!!reason}
                      onClick={() => d.updateType({ mode })}
                    >
                      {label}
                    </Button>
                  );
                  return (
                    <Tooltip key={mode}>
                      <TooltipTrigger asChild>
                        {reason ? (
                          <span
                            className='deck-choice'
                            tabIndex={0}
                            role='group'
                            aria-label={label}
                            aria-disabled='true'
                          >
                            {button}
                          </span>
                        ) : (
                          button
                        )}
                      </TooltipTrigger>
                      <TooltipPortal>
                        <TooltipContent side='top' className='configuration-tooltip'>
                          {DECK_MODE_DESCRIPTIONS[mode]}
                          {reason && <p className='deck-mode-unavailable'>Unavailable: {reason}</p>}
                        </TooltipContent>
                      </TooltipPortal>
                    </Tooltip>
                  );
                })}
              </div>
            )}
            {offsetIndices.map((i) => (
              <Numeric
                key={i}
                name='offset'
                id={`deck-offset-${i}`}
                label={
                  doubleTwo
                    ? (t.symmetric ? ["Section start", "Section end"] : ["Front section start", "Front section end", "Rear section start", "Rear section end"])[i]
                    : t.symmetric
                      ? `${t.mode === "double-uniform" ? "Stair" : "Transition"} offset`
                      : `${i === 0 ? "Front" : "Rear"} ${t.mode === "double-uniform" ? "stair" : "transition"} offset`
                }
                value={t.offsets[i]}
                max={layout.physicalLength}
                onChange={(v) => {
                  const offsets = [...t.offsets];
                  offsets[i] = v;
                  d.updateType({ offsets });
                }}
              />
            ))}
            {!g.uniformLowFloor && <GlobalField designer={d} name='midFloorHeight' subtitle='Train-wide' />}
            {(g.uniformLowFloor || t.mode !== "uniform") && (
              <GlobalField
                designer={d}
                name='lowerFloorHeight'
                subtitle='Train-wide'
                max={
                  g.uniformLowFloor ? P.lowerFloorHeight.max : Math.min(P.lowerFloorHeight.max, g.midFloorHeight - 0.1)
                }
              />
            )}
            {t.mode !== "double-uniform" && t.mode !== "upper-through" && (
              <GlobalField
                designer={d}
                name='cabinHeight'
                label={isDouble(t.mode) ? "Mid-floor cabin height" : "Default cabin height"}
                subtitle='Train-wide'
              />
            )}
            {isDouble(t.mode) &&
              ["lower", "upper"].map((level) => {
                const entry = t.cabinHeights[level];
                const limits = cabinHeightLimit(g, t, level);
                return (
                  <OverrideField
                    key={level}
                    id={`${level}-cabin-height`}
                    parameter={P.cabinHeight}
                    label={`${level === "lower" ? "Lower" : "Upper"} cabin height`}
                    enabled={entry.enabled}
                    value={cabinHeight(g, level, t)}
                    max={limits.max}
                    description={
                      limits.reason ||
                      "Floor-to-ceiling clear height. Lower cabin height also determines upper floor elevation and stair space."
                    }
                    toggleDisabled={entry.enabled && !limits.canInherit}
                    toggleDescription={
                      !limits.canInherit
                        ? "The train-wide default does not fit. Reduce the default or adjust this car's height or length before disabling its override."
                        : undefined
                    }
                    onToggle={(enabled) =>
                      d.updateType({
                        cabinHeights: {
                          ...t.cabinHeights,
                          [level]: { enabled, value: entry.value ?? g.cabinHeight },
                        },
                      })
                    }
                    onChange={(value) =>
                      d.updateType({
                        cabinHeights: {
                          ...t.cabinHeights,
                          [level]: { enabled: true, value },
                        },
                      })
                    }
                  />
                );
              })}
            <CycleSelect
              id='car-height-mode'
              label='External height'
              value={t.heightMode}
              options={options({ minimum: "Minimum", maximum: "Maximum", custom: "Custom" })}
              onValueChange={(heightMode) => d.updateType({ heightMode })}
            />
            <Numeric
              name='externalHeight'
              value={layout.height}
              min={layout.minimumHeight}
              max={g.maxHeight}
              disabled={t.heightMode !== "custom"}
              onChange={(externalHeight) => d.updateType({ externalHeight })}
            />
          </div>
        </ConfigPanel>
        <ConfigPanel
          id='car-doors'
          title='Doors'
          description='Doors are paired across the width. Positions are constrained to continuous floor sections outside stairs.'
        >
          <div className='fields'>
            <ParameterHeading>Dimensions</ParameterHeading>
            <GlobalField designer={d} name='doorWidth' subtitle='Train-wide' />
            <ParameterHeading>Positioning</ParameterHeading>
            {eligible.length > 1 && (
              <CycleSelect
                id='door-deck'
                label='Deck section'
                value={deck.id}
                options={eligible.map((d, i) => ({ value: d.id, label: `${d.level} section ${i + 1}` }))}
                onValueChange={setDoorId}
              />
            )}
            {deck && (
              <>
                <Numeric name='doorCount' value={doors.count} onChange={(count) => d.updateDoors(deck.id, { count })} />
                {doors.count > 0 && !(symmetricDoors && doors.count === 1) && (
                  <Numeric
                    name='offset'
                    id='door-front-offset'
                    label='Front door offset'
                    value={doors.front}
                    max={layout.physicalLength - g.doorWidth}
                    onChange={(front) => d.updateDoors(deck.id, { front })}
                  />
                )}
                {doors.count > 1 && !symmetricDoors && (
                  <Numeric
                    name='offset'
                    id='door-rear-offset'
                    label='Rear door offset'
                    value={doors.rear}
                    max={layout.physicalLength - g.doorWidth}
                    onChange={(rear) => d.updateDoors(deck.id, { rear })}
                  />
                )}
                <div className='button-row'>
                  <Button
                    size='sm'
                    variant='outline'
                    disabled={doors.count === 0}
                    onClick={() => d.centerDoors(deck.id)}
                    title='Center this door group within the available deck section, preserving door count and spacing.'
                  >
                    Center doors
                  </Button>
                </div>
              </>
            )}
          </div>
        </ConfigPanel>
        <ConfigPanel
          id='car-ends'
          title='Car Ends'
          description='Occupied ends are purely visual. Driving ends are optional; direction is enforced only for cars at the ends of multi-car sets. A cab always includes a driving end and needs at least 0.8 m width × 1 m length per cab section.'
          data-section-selection
        >
          <div className='fields'>
            {!t.symmetric && (
              <CycleSelect
                id='end-choice'
                label='End'
                value={String(endIndex)}
                options={options({ 0: "Front", 1: "Rear" })}
                onValueChange={(v) => setEndIndex(Number(v))}
              />
            )}
            <EndControls designer={d} index={t.symmetric ? 0 : endIndex} />
          </div>
        </ConfigPanel>
      </div>
    </div>
  );
}

function SidebarStatValue({ value }) {
  const container = useRef(null);
  const measurement = useRef(null);
  const [wrapped, setWrapped] = useState(false);
  const text = String(value);
  useLayoutEffect(() => {
    const measure = () =>
      setWrapped(measurement.current.getBoundingClientRect().width > container.current.clientWidth + 0.5);
    const observer = new ResizeObserver(measure);
    observer.observe(container.current);
    observer.observe(measurement.current);
    measure();
    return () => observer.disconnect();
  }, [text]);
  return (
    <dd ref={container} className='sidebar-stat-value'>
      <span ref={measurement} className='sidebar-stat-measurement' aria-hidden='true'>
        {text}
      </span>
      <span className='sidebar-stat-text'>{wrapped ? text.replaceAll(" · ", "\n") : text}</span>
    </dd>
  );
}

export function StatsSidebar({ designer: d, name }) {
  const { design, stats } = d,
    g = design.globals,
    N = stats.cars;
  const stat = (n) => n.toLocaleString("en", { maximumFractionDigits: 2 });
  const additive = (n, unit = "") =>
    `${N === 1 ? stat(n) : `${stat(n / N)} (${stat(n)})`}${unit} · ${stat(n * g.minSets)}–${stat(n * g.maxSets)}${unit}`;
  const heights = design.cars.map((c) => stats.layouts[c.typeId].height),
    lo = Math.min(...heights),
    hi = Math.max(...heights);
  const rows = [
    ["Width", `${fmt(g.width)} m`],
    ["Height", `${fmt(lo)}${hi - lo > 0.001 ? `–${fmt(hi)}` : ""} m`],
    ["Length", additive(stats.length, " m")],
    [
      "Cars per set",
      N,
      "Exported per-car statistics are averages across the entire set because of Subway Builder game limitations. Additive values show per car (per set), followed by the minimum–maximum train totals.",
    ],
    ["Cars", additive(N)],
    ["Doors per side", additive(stats.doors)],
    ["Seats", additive(stats.seats)],
    ["Standing passengers", additive(stats.standingPassengers)],
    ["Total passengers", additive(stats.totalPassengers)],
    ["Maximum speed", `${fmt(g.maxSpeed)} km/h`],
    ["Acceleration", `${fmt(g.a0)} m/s²`],
    ["Deceleration", `${fmt(g.deceleration)} m/s²`],
    ["Purchase cost", additive(g.carCost * N, " $")],
    [
      "Operating cost",
      `${stat(g.trainHourlyCost)} + ${N === 1 ? stat(g.carHourlyCost) : `${stat(g.carHourlyCost)} (${stat(g.carHourlyCost * N)})`} $/h · ${stat(g.trainHourlyCost + g.carHourlyCost * N * g.minSets)}–${stat(g.trainHourlyCost + g.carHourlyCost * N * g.maxSets)} $/h`,
    ],
  ];
  return (
    <aside className='stats-sidebar'>
      <Panel title={name || "Train design"}>
        <FrontView
          globals={g}
          layouts={design.cars.map((car) => stats.layouts[car.typeId])}
          diameter={design.bogies.diameter}
          aisleError={d.bogies.aisleError}
        />
        <dl className='stat-list'>
          {rows.map(([label, value, help]) => (
            <div key={label} className='stat'>
              <dt>
                {label}
                <Hint label={label}>{help}</Hint>
              </dt>
              <SidebarStatValue value={value} />
            </div>
          ))}
        </dl>
        <p className='help'>Per car avr (per set) · min-max train</p>
      </Panel>
    </aside>
  );
}

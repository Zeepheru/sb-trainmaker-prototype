import { Button, Label } from "../../prototype-ui/src/index.js";
import { DEFAULT_OPTIONS, DEFAULT_SECTION, SEATING_TYPES } from "../config.ts";
import { fmt } from "../format.js";
import { Field, Panel, Toggle } from "./controls.jsx";

const FIELD_DESCRIPTIONS = {
  doorOffset: "Car end to the nearest edge of the end door. Doors are paired and evenly spaced.",
  standingDensity:
    "Standing passengers per square metre. Standing capacity is rounded down; total capacity includes seated passengers.",
  aisleWidth: "Applies to every bay. Offsets are calculated separately from each bay’s two layouts.",
  height: "Visual only; does not affect capacity.",
  seatPitch: "Distance between successive rows; used for same-direction transverse seats only.",
};

export function Configuration({ designer, compact, collapsedPanels, onTogglePanel }) {
  const {
    config, section, layout, options, bounds, copyMode,
    updateConfig, updateSection, updateOption, copyTo, toggleCopyMode, resetSection,
  } = designer;
  const field = (name) => (
    <Field
      key={name}
      compact={compact}
      name={name}
      value={config[name]}
      max={bounds[name]}
      onChange={(value) => updateConfig(name, value)}
      description={FIELD_DESCRIPTIONS[name]}
    />
  );
  const panelState = (id) => ({
    id: `config-${id}`,
    expanded: !collapsedPanels[id],
    onToggle: () => onTogglePanel(id),
  });
  return (
    <div className='configuration'>
      <Panel
        title="Train dimensions"
        description="External dimensions; floor area excludes 100 mm walls."
        collapse={panelState("dimensions")}
      >
        <div className='fields'>{["length", "width", "height"].map(field)}</div>
      </Panel>
      <Panel
        title="Doors"
        description="Matching doors on both sides. Ranges adapt to available length."
        collapse={panelState("doors")}
      >
        <div className='fields'>{["doorCount", "doorOffset", "doorWidth"].map(field)}</div>
      </Panel>
      <Panel
        title={section ? `Section ${section.label}` : "Seating section"}
        description={section
          ? `${fmt(section.length)} m long · ${fmt(section.depth)} m layout depth · ${section.seats.length} seats · ${fmt(section.standingArea)} m² standing`
          : undefined}
        collapse={panelState("section")}
        data-section-selection={true}
      >
        {section ? (
          <SectionEditor
            section={section}
            compact={compact}
            copyMode={copyMode}
            onChange={updateSection}
            onCopyTo={copyTo}
            onToggleCopyMode={toggleCopyMode}
            onReset={resetSection}
          />
        ) : (
          <div className='fields'>
            <p>No section selected.</p>
            <p className='help'>Click a seating section in the interior plan to edit it.</p>
          </div>
        )}
      </Panel>
      <Panel
        title="Seats & standing"
        description="Seat dimensions apply to all seating sections."
        collapse={panelState("seats-standing")}
      >
        <div className='fields'>
          {field("seatWidth")}
          {field("seatPitch")}
          {field("aisleWidth")}
          {field("standingDensity")}
          <Toggle
            id='standing-allowed'
            label='Allow standing'
            checked={options.standingAllowed}
            defaultValue={DEFAULT_OPTIONS.standingAllowed}
            onChange={(v) => updateOption("standingAllowed", v)}
          />
          <Toggle
            id='show-standing'
            label='Show standing space'
            checked={options.showStanding}
            defaultValue={DEFAULT_OPTIONS.showStanding}
            onChange={(v) => updateOption("showStanding", v)}
          />
        </div>
      </Panel>
      <Panel
        title="Car ends"
        description="Separate end sections with centered passages; shared settings for both ends."
        collapse={panelState("ends")}
      >
        <div className='fields'>
          {field("endLength")}
          {field("gangwayWidth")}
          <p className='help'>
            {`Centered passage: ${fmt(layout.endAreas[0].height)} m (greater of gangway and minimum aisle widths). Occupied areas sit on both sides, separate from the seating bays.`}
          </p>
          <Toggle
            id='show-gangways'
            label='Show gangways'
            checked={options.showGangways}
            defaultValue={DEFAULT_OPTIONS.showGangways}
            onChange={(v) => updateOption("showGangways", v)}
          />
        </div>
      </Panel>
    </div>
  );
}

export function SectionEditor({ section, compact, copyMode, onChange, onCopyTo, onToggleCopyMode, onReset }) {
  return (
    <div className='fields'>
      <div className='field'>
        <div className='field-heading'>
          <Label htmlFor='seating-type'>Seating arrangement</Label>
          <Button
            variant='ghost'
            size='sm'
            disabled={section.config.type === DEFAULT_SECTION.type}
            onClick={() => onChange({ type: DEFAULT_SECTION.type })}
            aria-label='Reset seating arrangement'
          >
            Reset
          </Button>
        </div>
        <select
          id='seating-type'
          value={section.config.type}
          onChange={(e) => onChange({ type: e.target.value })}
        >
          {Object.entries(SEATING_TYPES).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>
      {["transverse", "box"].includes(section.config.type) && (
        <Field
          key={`seats-${section.index}`}
          name='seatsPerRow'
          compact={compact}
          value={section.config.seatsPerRow}
          max={section.maxSeats}
          onChange={(value) => onChange({ seatsPerRow: value })}
          description='Limit accounts for the opposite layout and the global minimum aisle width.'
        />
      )}
      {section.config.type === "occupied" && (
        <Field
          key={`occupied-${section.index}`}
          name='occupiedWidth'
          compact={compact}
          value={section.config.occupiedWidth}
          max={section.maxOccupiedWidth}
          onChange={(value) => onChange({ occupiedWidth: value })}
          description='Measured inward from the wall. Limited by the opposite layout and the minimum aisle width.'
        />
      )}
      <div className='button-row'>
        <Button size='sm' variant='outline' onClick={() => onCopyTo(false)}>
          Copy to other side
        </Button>
        <Button size='sm' variant='outline' onClick={() => onCopyTo(true)}>
          Copy to all
        </Button>
        <Button
          size='sm'
          variant={copyMode ? "secondary" : "outline"}
          onClick={onToggleCopyMode}
          aria-pressed={copyMode}
        >
          {copyMode ? "Cancel copy" : "Copy from another section"}
        </Button>
        <Button variant='ghost' onClick={onReset}>
          Reset section
        </Button>
      </div>
      {section.seats.length === 0 && !["empty", "occupied"].includes(section.config.type) && (
        <p className='help'>
          This section is too short for this seating arrangement. Its floor remains available for standing.
        </p>
      )}
    </div>
  );
}

# Prototype Description

A single-car interior passenger layout designer, intended for later use as a component of a Subway Builder mod. The current prototype runs locally in a browser using the components, stylesheet, fonts and React runtime supplied in [`prototype-ui`](../prototype-ui/README.md).

Use the standard Subway Builder UI components wherever possible. Keep styling minimal, compact and functional. [`example/B07.pdf`](../example/B07.pdf) is a technical schematic reference for the interior view.

## Screen layout and controls

The interface contains, in vertical order:

1. A heading, **Super-compact** switch and **Reset all** action.
2. A presets toolbar for naming, saving, loading, importing and exporting designs.
3. Dynamically updating blueprint-style graphics: a frontal cross-section silhouette, currently a rectangle with wheels, and a horizontally aligned top-down interior plan showing doors, seats, occupied areas and optional gangways.
4. One rectangular TrainType-style statistics panel with two-column key-value rows and bold monospace values: seats, standing passengers, total passengers, standing area, interior floor area and excluded area.
5. Configuration panels for dimensions, doors, the selected seating section, global seats/standing settings and shared car-end settings.
6. Expandable calculation assumptions.

Each of the five configuration panels can be collapsed independently using its heading button, with keyboard support and an expanded/collapsed indicator. Panels start expanded. Collapsing retains field values and drafts; selecting another seating section updates that panel without expanding it. Collapse state is a view preference retained through **Reset all** and preset loading, and is not saved in presets.

Every numeric setting supports a typed input between horizontal **− / +** buttons. Sliders remain available outside super-compact mode. Valid typed values apply immediately. Enter or leaving the input clamps a draft to the current range and rounds it to the permitted step. Empty or invalid entries revert to the applied value; Escape restores that value. Sliders update continuously. Construction-style selectors have **< / >** buttons around a styled dropdown, and toggles have the same arrows around an **On / Off** button. Individual resets, including Reset section, are removed; **Reset all** remains.

Each number input has horizontal decrement/increment buttons and supports the Up/Down arrow keys. Each action changes the value by that setting's step, rounds editable drafts and clamps to current limits. Buttons are disabled at the corresponding limit or when the field is disabled. These controls remain available in super-compact mode.

Each parameter definition may specify an optional `coarseStep` increment. Hold **Shift** while clicking **− / +**, using Up/Down in a number input, or pressing an arrow key on a slider to use it. If omitted, Shift uses the regular `step`. Coarse increments still snap to the regular step and obey dynamic bounds; typed values and slider dragging retain their normal precision. Configure these increments in `PARAMETERS` in `src/config.ts`, for example `step: 0.1, coarseStep: 1` for car length. They are UI metadata and are not saved in design presets.

Panel subtitles, field descriptions and range/step details are available through focusable tooltip buttons beside headings and labels, including in super-compact mode. Tooltips use the supplied game UI components. Dropdown item lists share the Construction UI’s rounded popup, compact highlighted rows and selected-item checkmark. Lists support keyboard navigation, selection, dismissal and focus restoration.

**Super-compact** mode removes sliders and reduces panel spacing. Typed inputs, arrow controls, tooltips, selectors, toggles and **Reset all** remain usable. This is a view preference and is not included in design presets.

**Reset all** restores the default design and standing/gangway options. It retains the current compact-mode preference, collapsed panels and saved presets.

## Configuration and ranges

Keep ranges, defaults and fixed modelling assumptions in [`src/config.ts`](../src/config.ts), separate from geometry and capacity calculations in [`src/model.ts`](../src/model.ts). Distances are in metres unless stated otherwise. The following are the current static ranges; geometry can impose tighter limits.

The data layer uses strict TypeScript. Shared contracts in [`src/types.ts`](../src/types.ts) describe global configuration, section settings, seating types, geometry, calculated capacity, view options and versioned presets. The configuration, geometry model, preset validation/storage and editor/preset state hooks are checked together. JSON input remains `unknown` until runtime validation succeeds; TypeScript does not replace file validation. Presentation components remain JSX.

| Setting / JSON key                            | Range                                 | Step   | Default         |
| --------------------------------------------- | ------------------------------------- | ------ | --------------- |
| Car length / `length`                         | 12–30 m                               | 0.1 m  | 20 m            |
| Car width / `width`                           | 2.2–3.6 m                             | 0.05 m | 2.8 m           |
| External height / `height`                    | 2.8–4.5 m                             | 0.05 m | 3.6 m           |
| Doors per side / `doorCount`                  | 2–6                                   | 1      | 3               |
| End door offset / `doorOffset`                | 0.5–3 m                               | 0.05 m | 1.5 m           |
| Door width / `doorWidth`                      | 0.8–2 m                               | 0.05 m | 1.4 m           |
| Seat width / `seatWidth`                      | 0.4–0.6 m                             | 0.01 m | 0.45 m          |
| Seat pitch / `seatPitch`                      | 0.65–1.2 m                            | 0.01 m | 0.8 m           |
| Minimum aisle width / `aisleWidth`            | 0.4–1.2 m                             | 0.05 m | 0.6 m           |
| Standing density / `standingDensity`          | 3–8 passengers/m²                     | 1      | 4 passengers/m² |
| End occupied length / `endLength`             | 0–2.9 m, capped at the nearest door   | 0.05 m | 0 m             |
| Gangway width / `gangwayWidth`                | 0.5–2.4 m, capped at interior width   | 0.05 m | 1 m             |
| Seats per row, per section / `seatsPerRow`    | 1–3, limited by opposite layout       | 1      | 2               |
| Occupied width, per section / `occupiedWidth` | 0.3–2.4 m, limited by opposite layout | 0.05 m | 0.8 m           |

External height affects only the graphic. Interior length and width exclude 100 mm walls at both ends and both sides.

### Doors

Doors are paired across the car and evenly spaced along its length. The offset measures from the external car end to the nearest edge of the end door; the same offset applies at both ends.

Door count, width and offset limits adapt to available length, retaining at least 300 mm between adjacent openings. Reducing car length may reduce door offset or width. End occupied length is clamped when door geometry changes.

## Seating sections and asymmetric layouts

A **bay** is the longitudinal space between two doors, or between an end door and the separate fixed end area (the inside end wall when end occupied length is zero). Each bay has two independently configurable seating sections: **A** at the top of the plan and **B** at the bottom. Labels are A1/B1, A2/B2, and so on. There are `2 × (doorCount + 1)` sections. The bay's selection bounds and attached aisle cover only this longitudinal space, excluding door vestibules and the entire end areas.

Click a section to select and edit it. Sections also support Tab navigation and Enter/Space selection. Their arrangement is uniform within the available length; seats or complete seating modules must fit in that length.

Click outside seating sections and their configuration panel to deselect. This clears the highlight and cancels copy mode without changing the layout. The **Seating section** panel then shows **No section selected** and a prompt to choose a section, with editing and copy controls hidden. Clicking controls or headings within that panel preserves selection. Global configuration changes preserve an empty selection; clicking or keyboard-selecting a section restores its editor. Panel collapse state is retained.

| Section type / JSON value                 | Behaviour                                                                                                                                 |
| ----------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Empty / `empty`                           | No seating or fixtures; floor remains available for standing.                                                                             |
| Occupied / `occupied`                     | A fixture such as a toilet, with a configurable width measured inward from that side wall. Its footprint is excluded from standing space. |
| Longitudinal / `longitudinal`             | Seats run along the side wall, facing inward. Seat count depends on available length and seat width.                                      |
| Transverse, same direction / `transverse` | Successive rows face the same direction. Seats per row are configured independently on each side; seat pitch determines row spacing.      |
| Transverse, box / `box`                   | Complete pairs of facing rows. Seats per row are independently configurable on each side; facing-seat spacing is a fixed assumption.      |

Default sections use longitudinal seating. Door-count changes preserve settings by bay number and side; newly added sections use defaults.

### Copying

- **Copy from another section:** select the destination, activate the action, then click the source. The destination remains selected. Copy mode can be cancelled.
- **Copy to other side:** apply the selected configuration to the opposite side of the same bay.
- **Copy to all:** apply the selected configuration to every seating section.

Copies include section type, seats per row and occupied width. Seat counts and occupied widths adapt to destination constraints. They do not copy global settings or fixed end areas.

### Aisle limits and automatic offsets

**Minimum aisle width is global**, shared by all bays. It constrains the combination of seating and occupied fixtures on opposite sides. Its upper limit also adapts to car and seat widths, leaving room for at least one seat on each side.

Each bay's aisle offset and A/B selection boundary are calculated independently from the widths required by its two layouts. The boundary also accommodates reserved longitudinal seat clearance. It need not be at the car centre, and neighbouring bays may have different offsets. There is no manual offset control and no aisle guide drawn in the plan.

For example, a 3.2 m car with 450 mm seats and a 600 mm minimum aisle can support two transverse seats per row on side A and three on side B. Its offset adjusts automatically; another bay can remain a centred 2–2 layout.

Changing car width, seat width, aisle width or a section's arrangement may reduce seat counts or occupied widths to keep the pair feasible. The edited side is retained where possible. Available width on an empty opposite side can be used by the selected layout.

### Seat assumptions

The current fixed assumptions in `src/config.ts` are:

- Seat depth: 500 mm.
- Seat-edge clearance: `ASSUMPTIONS.seatEdgeClearance`, currently 250 mm. Reserve it toward the aisle beyond longitudinal seat edges and in front of the leading forward-facing row of same-direction transverse seating. This space is excluded from standing area.
- Transverse same-direction rows: use the global seat pitch and reserve the space between rows within the seating bank. Apply the extra seat-edge clearance once per bank, beyond the leading row (the rightmost row in the plan). Fit and centre the complete bank, including that clearance, within its bay; omit rows when there is insufficient room. Box rows use their facing-seat gap without this additional clearance.
- Transverse box rows: **600 mm between facing seat edges**, set by `ASSUMPTIONS.boxGap`. Global seat pitch does not apply to box seating.

Seat rows and longitudinal banks are **centred** within their available longitudinal length. Unused length remains available for standing.

## Shared car-end areas and gangways

One **Car ends** panel controls both ends together: occupied length, gangway width and **Show gangways**. Each end is a separate `[occupied | aisle | occupied]` region across the car, with a centered aisle independent of the adjacent seating bay's automatic offset.

Occupied length is measured from the inside end wall toward the nearest door. It can be zero, which removes the fixed end blocks, or extend to the door edge. It cannot extend into a door opening.

At each end, reserve a **clear central passage** with width:

```text
clear passage width = max(gangway width, minimum aisle width)
```

Center this passage on the car's transverse midpoint and keep it inside the interior walls. The **fixed occupied areas are equal side strips between the passage and the side walls**, not a rectangle in the middle. Their combined width is interior width minus clear passage width. The passage remains unoccupied floor; the strips remain occupied regardless of whether gangways are shown.

The whole end region, including its clear passage, has no seating-section selection or copy action. Both sides of the adjacent seating bay stop at the end-region edge, even when the passage is wide enough that no occupied strip intersects a seat. Seat placement, bay standing statistics, labels and selection bounds use this shorter bay length. If an end region extends all the way to its door, the adjacent bay has zero length, no seats and no click targets; its configuration is retained.

Include the side blocks in excluded-area and passenger calculations, counting overlapping exclusion footprints only once. Count the clear end passage as standing floor separately from seating bays, like a door vestibule. Changing an adjacent seating layout may offset that bay's aisle but must not move the end passage or gangway.

When **Show gangways** is enabled, draw centered openings with short extensions at both car ends using the configured gangway width. The toggle affects the graphic only; it does not change floor area, fixed occupancy or passenger capacity. Gangways are hidden by default.

## Standing space and passenger capacity

Standing-space hatch spacing varies linearly with configured density: 0.2 m at minimum density and 0.1 m at maximum density. Higher density produces tighter hatching.

**Allow standing** and **Show standing space** are independent toggles, both enabled by default. Show standing space overlays the calculated usable standing floor in the plan. Hiding the overlay does not change capacity. Disabling standing sets available standing area and standing passenger capacity to zero while retaining seated capacity.

Calculate:

```text
interior floor area = (car length − 2 × wall thickness)
                    × (car width − 2 × wall thickness)
excluded area       = union of seating footprints, reserved seat clearances,
                      occupied-section footprints and fixed end side strips
standing area       = interior floor area − excluded area
standing passengers = floor(standing area × standing density)
total passengers    = seat count + standing passengers
```

Standing area includes door vestibules, clear end passages and unused seating-section floor. Do not subtract a separate standard aisle strip. Exclusion overlaps are counted once, and area cannot be negative. Round standing passenger capacity down once over the entire car, including vestibules and end passages, rather than separately per section. Assume one seated passenger per seat.

## JSON presets

The presets toolbar supports:

- Named **Save preset** / **Load preset** actions. Saving an existing name replaces it. Presets persist in this browser when local storage is available; otherwise they remain usable for the current session with a message to export them.
- **Export JSON** to download a snapshot of the current design.
- **Import JSON** to load a local file. Importing applies the design; saving it into the named browser list is a separate action.

Invalid JSON, unsupported versions and invalid setting types leave the current design unchanged. Valid numbers outside current ranges or conflicting layout dimensions are adjusted using the UI's constraints, with a message after loading. Geometry and statistics are rebuilt from settings.

The format uses `version: 1`, `name`, `config`, `sections` and `options`. `config` contains the global keys in the parameter table; per-section keys belong in `sections`. Section entries are ordered A1, B1, A2, B2, etc. If supplied, the array must contain exactly `2 × (doorCount + 1)` entries, each accepting `type`, `seatsPerRow` and `occupiedWidth`.

`options` contains Boolean `standingAllowed`, `showStanding` and `showGangways`. Omitted settings use defaults. Super-compact mode, collapsed panels, selection state, copy mode and calculated geometry are not saved. Fixed assumptions such as wall thickness and box spacing come from the current configuration file.

A minimal hand-written preset is:

```json
{
  "version": 1,
  "name": "Long metro car",
  "config": { "length": 24, "doorCount": 4, "standingDensity": 5 }
}
```

See [`presets/metro-2-3.json`](../presets/metro-2-3.json) for a complete asymmetric example. Older independent-end presets use End 1 values for the shared settings, falling back to End 2 when only that end was specified. Explicit shared keys (`endLength`, `gangwayWidth`, `showGangways`) take priority. Presets without end settings default to zero occupied length and hidden gangways.

## Running and checking the prototype

Run `npm install` once, then `npm run dev` from the project root and open `http://127.0.0.1:5173`. The development server compiles JSX and TypeScript locally with esbuild, using the same transformation as application tests. Run `npm run typecheck` for strict TypeScript checks, `npm test` for application, geometry and preset checks, and `npm run test:ui` for the supplied UI component checks. Run `npm run build` to type-check and create a static, offline-capable app in `dist/`, and `npm run preview` to serve that output locally. TypeScript and React typings are development dependencies; the bundled browser runtime is unchanged.

This remains a geometric browser prototype. The live design is held in memory until explicitly saved or exported; it is not integrated with the game or its passenger simulation.

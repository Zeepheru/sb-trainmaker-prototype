# Train interior designer

Implements `docs/prototype.md` as a standalone browser prototype. Uses the actual Subway Builder components, stylesheet, fonts and React runtime bundled in `prototype-ui`. The application UI is written in JSX, compiled locally with esbuild; no runtime network access is needed.

With Node.js 18+:

```sh
npm install
npm run dev
```

Open http://127.0.0.1:5173. Set `PORT` to use a different port. The original component gallery is available at `/prototype-ui/index.html`.

The development server compiles `.jsx`, `.ts` and `.tsx` modules on request; refresh the browser after editing. Development, tests and builds share esbuild's automatic JSX transform, which imports helpers from the bundled `react/jsx-runtime`. JSX files only need explicit React imports for APIs they use, such as hooks. After installing dependencies, development, tests and builds work offline.

`src/app.jsx` composes the screen and keeps view preferences. Components in `src/components/` render the blueprint, configuration panels, presets toolbar, statistics and shared controls. `src/hooks/use-designer.ts` handles layout edits, selection, copying and resets; `src/hooks/use-presets.ts` handles preset actions and feedback. Geometry stays in `src/model.ts`, while JSON validation and storage stay in `src/presets.ts`.

Click outside seating sections and their configuration panel to deselect and cancel copy mode. The panel shows **No section selected** until you choose a section again. Clicking inside the section editor preserves selection; deselecting leaves the layout unchanged.

The configuration, geometry model, presets and state hooks use strict TypeScript, with shared data contracts in `src/types.ts`. Imported JSON is validated at runtime before it becomes typed preset data. UI components remain JSX. Run `npm run typecheck` to check the TypeScript modules; `npm run build` also runs this check before bundling. TypeScript and React type definitions are development dependencies; the browser continues to use the bundled React 18 runtime.

To create and preview a static build:

```sh
npm run build
npm run preview
```

Serve the generated `dist/` directory with any static HTTP server. It includes the app, bundled React runtime, UI gallery, styles, fonts and preset examples; the static output needs no Node.js or JSX compiler. Use HTTP rather than opening `index.html` with `file://`.

Select a section on side A (top) or side B (bottom) of the interior plan, then choose its seating arrangement. The two sides are independent, including their transverse seat counts. To copy a layout, select the destination, press **Copy from another section**, and click the source. **Copy to other side** applies the selected section to its opposite in the same bay; **Copy to all** applies it to every section. Copies limit seat counts to the destination’s available width. Sections also work with Tab and Enter/Space. Every numeric setting supports both a slider and a typed number input. Valid typed values apply immediately. Enter or leaving the input clamps drafts to the current range and snaps to the step; Escape restores the applied value. Blank or invalid entries revert without changing the layout. Construction-style controls use horizontal **− / +** buttons for numbers, **< / >** buttons around selectors, and an **On / Off** button between arrows for toggles. Configuration subtitles, descriptions and numeric limits are in tooltips. **Reset all** restores the initial design; individual resets have been removed. State lasts until the page is refreshed.

Ranges, defaults and fixed dimensions are in `src/config.ts`. Geometry and capacity calculations are in `src/model.ts`, separate from the React UI. Door offsets measure from each car end to the nearest edge of the end door. Doors are evenly spaced and paired across the car; the prototype supports two to six doors per side. Feasible slider limits adapt to the geometry. Reducing car length can reduce door offset/width to keep every opening within the car. Door count changes preserve settings by bay number and side, with longitudinal seating for newly added sections.

The expandable calculation notes in the app explain the hard-coded wall thickness, seat depth, clearances and aisle assumptions. Standing space excludes occupied footprints and reserved seating footprints, including legroom. It includes the actual unoccupied floor; no fixed aisle strip is subtracted. The 250 mm seat-edge clearance (`ASSUMPTIONS.seatEdgeClearance`) is measured toward the aisle for longitudinal seats and ahead of the leading forward-facing row of same-direction transverse seating. Transverse banks include this clearance once when fitting rows and calculating excluded area; the whole bank stays inside its bay. Box seating uses its facing-seat gap without extra edge clearance. Box spacing is set by `ASSUMPTIONS.boxGap` in the configuration file. Height only changes the drawing. This is a geometric prototype, with no game integration or passenger density estimate.

**Minimum aisle width** is a global control under **Seats & standing**, defaulting to 600 mm. It constrains transverse seating in every bay alongside the opposite layout. Its upper limit adapts to car and seat widths so every bay can fit at least one seat on each side. Each bay’s offset and selection boundary are still calculated independently from its two layouts, so a 2–3 bay can sit beside a centred 2–2 bay. Aisle guides are not drawn. Each occupied section has its own **Occupied width**, measured inward from the wall (default 0.8 m). Edit it with the slider or number input. The drawing, standing area, automatic offset, and opposite seat limits use that width while preserving the global minimum aisle. Widths are included when copying a section and reduced if necessary when the car or opposite layout changes. Copying seating and changing door count preserve the global setting. 

For a 2–3 transverse layout with 450 mm seats, set car width to **3.2 m**, select a bay, and set side A to two seats per row and side B to three. Its offset adjusts automatically. Changes to car width, seat width or minimum aisle width reduce seat counts when needed to keep the pair feasible; the edited side is retained where possible.

**Standing density** under **Seats & standing** sets passengers per square metre (default 4, range 3–8), using either the slider or typed input. Standing passenger capacity is the total usable standing area multiplied by density and rounded down once to a whole passenger. Total passengers adds one passenger per seat. Disabling standing sets standing passengers to zero, leaving seated capacity. Both capacities are shown with the existing statistics.

Run model tests and the supplied UI library checks:

```sh
npm test
npm run test:ui
```

## Presets

Use the **Presets** toolbar to name the current design and **Save preset** in this browser. Saving an existing name replaces it. Select a saved name and press **Load preset** to apply it. Saved presets survive refreshes when browser storage is available; if storage is blocked or full, the app reports that the preset is only saved for this session.

**Export JSON** downloads the current design, whether or not you have saved it in the browser. **Import JSON** applies a local JSON file; use **Save preset** afterward to add it to the browser list. Files are read locally. Invalid JSON or invalid setting types leave the current design unchanged. Values outside current ranges or incompatible seating widths are adjusted to the same limits as the UI, with a message after loading.

The JSON format has `version: 1`, `name`, `config` (global parameter names from `src/config.ts`), `sections` and `options` (`standingAllowed`, `showStanding`, `showGangways`). Sections are ordered A1, B1, A2, B2, etc.; if supplied, there must be exactly twice the number of bays. Each section accepts `type`, `seatsPerRow` and `occupiedWidth`. Omitted settings use defaults. Calculated geometry and statistics are rebuilt when loading. Presets use the current fixed assumptions in `src/config.ts`.

A minimal hand-written preset is:

```json
{
  "version": 1,
  "name": "Long metro car",
  "config": {"length": 24, "doorCount": 4, "standingDensity": 5}
}
```

See [presets/metro-2-3.json](presets/metro-2-3.json) for a complete asymmetric example you can import and edit. The live design is still in memory; saved presets and exported files are explicit snapshots.

## Car ends and gangways

**Car ends** provides one occupied-length control, one gangway-width control, and a **Show gangways** toggle shared by both ends. Horizontal numeric steppers and typed inputs are available, with sliders outside super-compact mode. Length is measured from the inside of the end wall and ranges from zero to the nearest door edge; changing door geometry clamps it to that limit. The default occupied length is zero.

Each end is a separate `[occupied | aisle | occupied]` region. Its clear passage stays centered and has width `max(gangway width, minimum aisle width)`, whether or not its gangway is shown. Equal fixed occupied strips fill the space on either side, against the side walls. The entire end region, including its passage, is outside seating-section bounds and cannot be selected or copied. Adjacent seating bays and their attached aisles stop at its edge; seats fit only in the remaining bay length. The clear end passage counts as standing space separately from seating bays, while side strips are excluded. An end region reaching the door leaves a zero-length seating bay with no seats or click targets.

Gangways are drawn as centered openings with short extensions at the car ends, independent of adjacent bay aisle offsets. The toggle affects the diagram only; it does not change occupied area or passenger capacity. Global JSON config keys are `endLength` and `gangwayWidth`. The shared `showGangways` toggle is in `options`. Presets without end settings default to zero occupied length and hidden gangways. Older independent-end presets use End 1 settings for both ends, falling back to End 2 when only that end was specified. Explicit shared settings take priority.

Each configuration panel has a heading button to collapse or expand its controls independently. Panels start expanded; collapsing keeps field values and drafts. Panel state is retained through section selection, compact-mode changes, Reset all and preset loading, and is not included in presets.

The **Super-compact** switch in the header removes sliders and reduces spacing. Numeric steppers, typed inputs, selectors, On/Off controls, tooltips and **Reset all** stay available. This view setting does not change the design or presets.

Hold **Shift** while using numeric **− / +** buttons or arrow keys (including slider arrow keys) to use the parameter's optional `coarseStep` from `src/config.ts`. Without it, the regular `step` is used. For example, car length changes by 0.1 m normally or 1 m with Shift. Help tooltips show the coarse increment. Normal precision and layout limits still apply, and these UI increments are not part of saved presets.

The seating selector and preset loader share a styled dropdown list with highlighted rows and a checkmark for the selected item, following the game’s Construction UI. Use arrow keys, Home/End and typing to navigate; Enter selects, while Escape, Tab or an outside click closes the list. Statistics use the TrainType panel’s compact two-column table with bold monospace values. These controls follow the local reference in `reference/game-sourcecode/GameMain.js`.

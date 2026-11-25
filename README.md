# Train designer

A local browser prototype for Subway Builder train configurations, implementing [the revised specification](docs/new-additions.md). It uses the game's components, stylesheet, fonts and React runtime from `prototype-ui`. Styling stays minimal and functional.

## Run

With Node.js 18 or later:

```sh
npm install
npm run dev
```

Open http://127.0.0.1:5173. Set `PORT` to choose another port. Development compiles JSX and TypeScript with esbuild; refresh after editing. After dependencies are installed, the application works offline.

```sh
npm test
npm run typecheck
npm run test:ui
npm run build
npm run preview
```

The production build is in `dist/` and can be served by any static HTTP server.

## Editor

- **General:** shared width, inter-car gap, gauge, floor/cabin heights, maximum height, gangways, and minimum/maximum sets per train.
- **Sets:** add, remove, reorder and reverse car instances. Edit shared car types once, then reuse them in the set. Choose Simplified, Side-on, Top-down or Both, independently of the scale: Fit all shrinks the previews into the panel; Standard size retains their normal size and allows horizontal mouse-wheel scrolling. Move left/right buttons supplement drag-and-drop.
- **Cars:** edit a type's length, symmetry, doors, decks, ends and seating. Select a section in the interior to configure it; click elsewhere to deselect. Choose Side-on, Top-down or Both. Both views share the same longitudinal scale and alignment.
- **Performance:** speed, the game's acceleration-curve parameters, uniform deceleration, and speed/acceleration graphs over time.
- **Cost:** manually configured purchase and hourly operating costs.
- **Errors:** reserved and disabled while automatic constraints prevent invalid designs.
- **Debug:** add `?debug` to the URL to inspect and delete saved browser designs.

Configuration panels collapse independently. Numeric controls accept typed values and provide minus/plus buttons and arrow-key increments. Hold **Shift** for the configured coarse increment. Sliders and the super-compact toggle have been removed.

Selected buttons use the game's default variant, including tabs, deck choices, toggles and selected cars/types.

The **Dark mode** header toggle themes controls and diagrams together. It initially follows the system preference, then saves an explicit choice separately from saved trains. Reset all and train loading retain it. An embedded mod can render `<App standalone={false} />` to inherit the game's theme without changing its global theme or showing the standalone toggle.

## Geometry and capacity

Car length includes one inter-car gap; physical body length subtracts that gap. End-based offsets start at the physical body end.

Six deck modes cover uniform, low-floor and four double-deck arrangements. Stairs reserve space on their lower/upper decks; seating and doors fit around stairs and end regions. Unavailable deck modes explain their required length or height. Later edits retain active modes and constrain values when necessary.

One global floor-to-ceiling cabin height applies to all types and decks. External height can use the required minimum, the global maximum, or a custom value between them. Additional external height is unused space above the ceilings.

End areas support occupied/cab appearance, a driving-end flag and a centered passage using the configured gangway width. Required gangways automatically enable end passages. Seating bays retain the separate minimum aisle width. Symmetric types mirror front settings to the rear while keeping the two sides independent. Transverse seating supports either facing direction.

Standing capacity is calculated from usable space across all decks, rounded down once per physical car. Set totals count every instance, including repeated types. The sidebar shows per-car averages, set totals and minimum/maximum train totals; fixed train operating costs are added once.

## Trains

The toolbar saves named snapshots in browser storage and imports/exports local JSON. Save again under the same name to replace a snapshot. Imported settings are validated before replacing the design; invalid JSON or setting types leave the design intact. Storage failures retain trains for the session and report that JSON export is needed.

Train JSON files use **version 2**. Earlier formats are not supported. Selecting a saved train loads it immediately, with confirmation before discarding unsaved changes. **Load default presets** adds JSON files from `presets/` to the saved-train library; an empty folder is supported.

```json
{
  "version": 2,
  "name": "Short car",
  "design": {
    "globals": { "width": 3.2 },
    "carTypes": [{ "id": "short", "name": "Short", "length": 10 }],
    "cars": [{ "id": "car-1", "typeId": "short", "reversed": false }],
    "defaultTypeId": "short"
  }
}
```

Omitted settings receive defaults. Calculated geometry is rebuilt; the saved `invalid` flag is recalculated. Saving/exporting designs and applying them to the game remain separate concepts: this browser prototype does not apply designs to a running game.

## Source layout

- `src/design.ts`: train, car-type, instance, deck and layout contracts.
- `src/design-config.ts`: editor parameter ranges, defaults and deck assumptions.
- `src/train-model.ts`: normalization, constraints, decks, stairs, doors, ends, symmetry and set totals.
- `src/model.ts` / `src/config.ts`: reusable seating/aisle geometry and seat assumptions.
- `src/performance.ts`: game-reference acceleration curve and simulation.
- `src/presets.ts`: versioned JSON validation, storage and downloads.
- `src/hooks/`: design editing and saved-train actions.
- `src/components/`: tab panels, drawings and shared controls.

Data modules use strict TypeScript; presentation remains JSX with the automatic JSX runtime. See [prototype.md](docs/prototype.md) for the implemented behavior and assumptions.

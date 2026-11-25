# Prototype description

A browser-based Subway Builder train designer using the supplied `prototype-ui` components, stylesheet, fonts and React runtime. The revised requirements are in [new-additions.md](new-additions.md). This document describes the implementation.

## Interface

The Trains toolbar stays above a statistics sidebar and tabbed editor. The sidebar contains a front view with flanged wheels, an axle and gauge-dependent flange spacing. The front graphic is independent of editor selection. Its solid outline runs from the over-wheel physical underside (mid-floor elevation minus floor thickness) to the first car's external roof height. Translucent outline extensions show the lowest physical floor and tallest roof across cars used in the set; unused car types do not contribute. Interior floor lines are omitted. A dotted line and annotation mark the train-wide maximum external height, and a bottom dimension line with arrowheads labels the train width without extension lines. The front view uses a fixed scale of 55 CSS pixels per metre on all screen sizes; its area grows vertically with the maximum external height instead of shrinking the drawing to fit a height cap.

Tabs are General (initial), Sets, Cars, Performance and Cost. Errors is enabled and highlighted when bogie or wheel-housing errors exist. Invalid wheel configurations remain editable, render normally with offending bogies highlighted, and can be saved/exported as drafts. Other geometry keeps its existing automatic constraints. Debug appears with `?debug` and provides saved-train deletion controls. Track assignments remain a placeholder for future work.

Panels have independent collapse buttons and title-cased headers. Doors and Train-Wide Parameters use Dimensions/Positioning and Dimensions/Interior subheadings respectively. Door width is in Cars / Doors; train width is also exposed in Cars / Train-Wide Parameters. The General tab includes multiline train notes, saved with the design and included in train JSON files.

Panels have independent collapse buttons. Numeric fields use typed inputs between horizontal minus/plus buttons. There is no super-compact mode or default slider. Selectors use arrow buttons and a styled dropdown; toggles use arrows around On/Off. Tooltips contain descriptions, bounds and step information. Reset all restores the design without deleting saved trains.

Configuration panels use CSS columns with a preferred width of 360 px and 12 px spacing. The column count adapts to the available width, and panels stay intact. Panels flow down each column, so differing heights do not leave gaps between shared grid rows. Collapsing a panel can rebalance the columns.

Selected tabs, deck choices, car/type buttons and enabled toggles use the standard Button's default variant. Unselected controls retain their outline or ghost variant.

Dark mode toggles the bundled light/dark UI tokens and matching diagram palettes. Diagram colors use `--diagram-*` variables for outlines, backgrounds, seats, cabins, occupied areas, stairs, hatching and selection/focus highlights. The standalone preference is saved under `train-designer-theme`, separate from saved trains, and initially follows the system preference. Embedded `<App standalone={false} />` inherits the host theme and does not alter its theme class or save a preference. Standalone theme changes restore the previous host attributes on unmount.

Valid typed values apply immediately. Blur or Enter rounds and clamps drafts; invalid/blank drafts revert, and Escape restores the applied value. ArrowUp/ArrowDown adjust numbers. Shift uses the optional `coarseStep`, falling back to the normal step. Dynamic limits do not change the parameter's underlying step grid; exact feasibility boundaries remain valid.

## Data model

Strict TypeScript contracts in `src/design.ts` distinguish:

- `Design.globals`: shared physical, interior, performance and cost settings, including the train-wide uniform-low-floor toggle.
- `Design.bogies`: set-wide wheel diameter, axle counts, wheelbase and placement settings.
- `Design.carTypes`: reusable type definitions, each with a stable ID, name, length, symmetry, deck mode/offsets, external-height policy, two ends, door groups and seating settings.
- `Design.cars`: ordered instances referencing type IDs, with independent orientation.
- `Design.defaultTypeId`: the type assigned to newly inserted instances.

Editing a type changes every occurrence. Types can be added from the default, duplicated, renamed and deleted. Only unused, non-default types can be deleted. At least one type and instance remain. Changing an instance's type preserves its identity.

The Sets tab provides insertion points at both ends and between instances, confirmed instance deletion, Move left/right buttons for ordering and reversal. Its view selector offers Simplified, Side-on, Top-down and Both. A separate scale selector offers Fit all and Standard size. Fit all sizes every preview into the available width without horizontal scrolling. Standard size uses lengths proportional to each car's configured length and supports horizontal scrolling, including via the mouse wheel, for every view.

Clicking away from a car instance and its controls deselects the instance while retaining the selected type. With no instance selected, instance actions are disabled and clicking a car type selects it for editing without changing the set. With an instance selected, clicking a type assigns it to that instance. A car type always remains selected, including unused types. Standing and interior floor areas appear in per-car statistics rather than the main sidebar.

For a multi-car set, a type with exactly one driving end is automatically oriented outward at endpoint positions. Normalization runs after sequence changes, assignment, copying and driving-end edits, and only flips when needed. Interior instances, single-car sets, types with no driving ends and types with two driving ends retain their chosen orientation.

The Cars navigator highlights every occurrence of the selected type. Its controls edit the canonical type, independent of instance orientation. Type-to-type copying replaces geometry/settings while preserving the destination ID/name and all instances.

## Parameters and constants

Editor metadata is in `src/design-config.ts`. Every numeric parameter has a label, unit, bounds, step, default and optional coarse increment. The reusable seat solver retains its assumptions in `src/config.ts`.

All floor, cabin, and external height fields use 0.01 m increments and 0.1 m Shift increments. Rail gauge is configured and stored in millimetres (600–1800 mm, step 1 mm, Shift step 100 mm); drawing and clearance calculations convert it to metres. The rail-gauge field combines a typed value with a preset dropdown in one control, matching the width of ordinary number controls. Common gauges are available in the dropdown; Custom focuses the editable value, retaining normal validation and Shift keyboard increments.

Key defaults:

| Parameter                                 | Default                   |
| ----------------------------------------- | ------------------------- |
| Width                                     | 2.8 m                     |
| Car length, incl. gap                     | 20 m                      |
| Inter-car gap                             | 0.3 m                     |
| Maximum external height                   | 5.5 m                     |
| Mid floor elevation                       | 1.1 m above rail          |
| Lower floor elevation                     | Unset; 0.35 m when needed |
| Cabin internal height                     | 2 m                       |
| Gauge                                     | 1435 mm                   |
| Doors per side on the initial uniform car | 3                         |
| Door width                                | 1.4 m                     |
| Minimum aisle width                       | 0.6 m                     |
| Gangway width                             | 1 m                       |
| Seat width / pitch                        | 0.45 m / 0.8 m            |
| Standing density                          | 4 passengers/m²           |
| Sets per train                            | 1–3                       |

Car lengths range from 2–40 m, subject to deck feasibility. Door counts allow zero and are limited by their floor section. Standing density ranges from 3–8 passengers/m². Seat dimensions and aisle limits retain the earlier prototype's ranges.

Geometric assumptions include 100 mm walls and three independent fixed thicknesses of 150 mm each: external floor (`GEOMETRY.externalFloor`, below the lowest deck), internal floor (`GEOMETRY.internalFloor`, between decks), and roof (`GEOMETRY.roof`). Other assumptions include minimum cabin headroom of 1.8 m, minimum middle deck spans of 1 m; end mid-floor spans may shrink to zero, and a minimum clear lower/upper segment of 1 m. Stair run is the height difference divided by 0.8, with a minimum 0.6 m run. These remain modelling constants rather than user-configurable parameters.

Seat depth is 0.5 m, exposed seat-edge clearance is 0.25 m, and box seating has a 0.6 m facing-seat gap.

Purchase costs expose linked per-car and per-set fields; the latter follows the current number of cars in one set. Cars exposes linked lengths including and excluding the global inter-car gap, plus the train-wide gap field. Editing either member updates the same underlying value, and derived fields follow car-count/gap changes. The sidebar includes Cars below Cars per set using the same per-car (per-set) and train-range format as other additive statistics.

Set composition initially shows Both. Reverse car is a plain action button with no pressed state; outward-facing driving-end restrictions still apply.

## Length and height conventions

```text
physical body length = configured car length − inter-car gap
set length           = sum(configured length for every instance)
train length         = set length × number of sets
```

Offsets measured from car ends use the physical body end. Occupied end length measures usable footprint inward from the inside wall. Floor spans exclude outside end walls.

Mid and optional lower floor elevations are train-wide, editable in General and directly through Cars. Active modes that need a lower floor initialize its default and retain a value. Default cabin height is train-wide. Double-deck car types can independently override lower and upper cabin clear heights; mid-level cabins and single-deck cars use the default. Each override has a leading bundled switch and the subtitle “Using train-wide default” or “Car-type override”. Inherited values are disabled with increment/decrement controls hidden but their space preserved. First enabling copies the current default, disabling preserves the saved override, and re-enabling restores it within current constraints. The field component supports custom subtitles for other inheritance sources.

Cars without mid-level cabins (uniform double deck and through upper deck) omit the mid-floor cabin height field. Lower override height controls upper floor elevation and stair rise/run; upper override height controls its ceiling. Edits preserve the other cabin height and constrain the edited value to the 1.8–3 m range, external height cap, and available stair space. Limiting reasons appear in field tooltips. Train-wide edits preserve enabled overrides and constrain the edited train-wide parameter across all car types. If the default no longer fits, disabling an override is unavailable until the default or car geometry is adjusted; its tooltip explains why. Inactive deck configurations retain their overrides.

Floor elevations specify interior walking surfaces. The external body outline extends one floor thickness below the lowest interior floor in front and side views: external floor elevation equals interior floor elevation minus the configured floor thickness (currently 150 mm). Interior floor lines, cabin heights, doors and capacity calculations retain their original elevations.

Wheel core diameter is configurable in Sets (300–1100 mm, 10 mm steps, 100 mm coarse steps; default 650 mm) and is also used by the sidebar front view. Core radius is half that diameter. Core cylinders touch the top of rail, with their axles one core radius above it. Set side views render the one-axle wheelset or two-axle bogie reference artwork. Cars side views replace illustrative wheels with the union of actual bogie constraint envelopes across all used occurrences of that type, transformed for reversed instances. Unused types have no envelopes. The front view adds visual flanges projecting 0.08 m beyond the core radius; these do not affect wheel measurements or the rail-height reference. Front-view rails have an I-shaped cross section with a squarish head, narrow web, and wider base below rail zero. Gauge is measured between the inner rail-head faces, with wheel treads resting on the heads at rail zero and flanges just inside the heads.

For stacked decks:

```text
upper floor elevation = lower floor elevation + lower cabin height + deck thickness
required external height = highest cabin ceiling elevation + roof thickness
```

A uniform double-deck car's bottom floor uses the mid floor elevation over the wheels. Other lowered deck modes use the lower floor elevation. When an end mid-floor span disappears, end areas and gangways use the lower floor; existing stair/door limits still bound end-area length. Types choose minimum, maximum or custom external height. Minimum encloses all cabins, maximum uses the train-wide height cap, and custom is bounded between them. Additional external height is unused space above ceilings and changes neither cabin height nor passenger capacity.

## Deck allocation and constraints

The six modes are:

| Mode                     | Layout                                                                         |
| ------------------------ | ------------------------------------------------------------------------------ |
| Uniform                  | One continuous mid deck                                                        |
| Low floor                | Lower center between end mid decks                                             |
| One double-deck section  | One stacked lower/upper region between end mid decks                           |
| Two double-deck sections | Two stacked regions separated by a mid deck, plus end mid decks                |
| Uniform double deck      | Continuous lower/upper floors with two half-width stair regions                |
| Through upper deck       | Continuous upper floor and a shorter lower region, with ends/gangways upstairs |

Lower and mid floors share the base plan. Upper floors are drawn above it with the same longitudinal alignment. The Cars view selector offers Side-on, Top-down and Both. The side profile shows floor elevations, cabin spaces, doors and stairs. Both renders the profile above the plan in one SVG so their longitudinal coordinates and scale stay aligned. Instance reversal mirrors both drawings. External space above ceilings stays visibly separate.

Deck outlines use the same internal transition coordinates as seating, stairs and standing hatching. Only the physical car ends extend the outline to include the end wall; internal deck segments do not receive an extra wall allowance.

Transition offsets locate different-height regions; stair offsets locate stairwells in uniform double-deck mode. In a two-region layout, front start/end offsets are measured from the front physical end, and rear start/end offsets from the rear physical end. Symmetry reduces the number of independent controls.

Allocate in this order:

1. General car length.
2. Deck segments and stair runs.
3. Doors within eligible floor regions.
4. Occupied end regions.
5. Remaining seating bays.

Modes that cannot fit length or height are disabled with an explanation. Later edits preserve each type's mode, automatically adjusting dependent geometry in that order. If geometry still cannot fit, constrain the edited value. Shared edits consider all types. JSON loading normalizes dimensions to a feasible design.

Stairs occupy lower/upper floor space. Mid-to-lower stairs span the width. Separate mid-to-lower and mid-to-upper stairs occupy complementary halves, with the remainder of each stair region reserved as occupied. Uniform double-deck and through-upper stairs use matching footprints on the same side of the lower and upper decks, reserving half the width and leaving the opposite half as empty standing floor. Their top-down graphics use the same straight stair representation as the other configurations. Seating bays stop at stair regions; stairs cannot host seats or doors.

## Doors, ends and seating

Each eligible continuous lower/mid floor region owns a door group. Doors are paired across the car width and evenly distributed between its offsets. Door width is global; count/offsets are per type and region. Stair-only regions and upper decks cannot receive doors.

Zero-door regions retain an editable count input. A single centered door on a symmetric center-spanning region needs no offset control. Off-center regions retain a front offset for one door and independent front/rear offsets for multiple doors, even when the car is symmetric. Opposing regions of a symmetric car mirror door positions; edits on the rear region update only the corresponding front-region offset. Asymmetric single doors also use the front offset.

Center doors translates the selected region's door group to the midpoint of its usable floor, excluding stairs. It preserves door count and spacing and respects longitudinal symmetry. The button is disabled for zero doors.

Each end has configurable length, occupied/cab appearance, an aisle and a driving-end flag. The whole end is selectable. With an aisle, equal occupied side strips surround a centered passage using the configured gangway width, independently of the seating aisle width. Without an aisle, its full footprint is occupied. End regions cannot overlap, enter doors or cross floor transitions/stairs.

Gangway rules are global and distinguish driving from non-driving ends. An enabled gangway automatically enables its end aisle. Gangways and enabled end passages use the same configured width, and are drawn at the appropriate end/deck. Changing this width updates occupied end strips and standing capacity. Gangways extend by half the configured inter-car gap beyond each end in both top-down and side views. Side-view gangways run from the relevant cabin floor to its ceiling, respect lower/upper cabin height overrides, and use the occupied-area color. Uniform double-deck cars use the lower cabin; through-upper-deck cars use the upper cabin; other configurations use the mid-floor cabin.

Seating bays have independent sides with empty, occupied, longitudinal, transverse or box arrangements. Occupied width is configurable. Seats per transverse row and facing direction are editable. Clicking outside the plan's selectable regions and associated configuration panels deselects and cancels copy mode. No section labels are displayed.

Copy to other side targets only the section directly across the same bay; each bay retains its own index within its deck section. Copy to all and Copy from another section operate within the selected type. Copies adapt to width limits and respect active symmetry. The minimum aisle is shared; each bay's selection boundary follows the depths of its opposing layouts.

Symmetry reflects front settings longitudinally while retaining their side of the aisle and reversing transverse facing. Rear edits update the corresponding front setting. A transverse bay spanning the car center uses mirrored half-banks. Switching asymmetric to symmetric asks for confirmation before replacing rear settings with front settings.

Longitudinal banks and transverse modules are centered in their bays. Reserve seat-edge clearance inward from longitudinal seats and ahead of the leading same-direction transverse row. Box modules use their facing gap without that additional edge clearance.

## Capacity, statistics and performance

The Cars tab places a per-car statistics panel below the interior view and selected-section editor, above Car type parameters. Its key-value pairs flow through up to three responsive columns. It reports total doors on both sides, total/seated/standing passengers, total interior floor area and standing area for one car of the selected type, summed across all its decks.

Standing floor is the sum across decks minus the union of seating/fixture/clearance/end/stair exclusions on each deck. Door vestibules and clear end passages remain standing space. Overlaps are subtracted once.

```text
standing passengers per car = floor(total usable standing area × density)
total passengers per car    = seats + standing passengers
set total                  = sum(each instance's car total)
```

Round standing capacity once per physical car, across all its decks. Hiding standing hatching does not change capacity. Disabling standing sets standing area/capacity to zero. Hatch spacing varies from 0.2 m at minimum density to 0.1 m at maximum density.

Standing hatching is drawn directly over free floor rectangles after subtracting seats, clearances and fixtures. It does not use mutable SVG masks, avoiding stale exclusion gaps when both sides of a bay are changed to Empty (standing). Overlapping exclusions are subtracted only once.

Additive sidebar values show per-car averages and, for multi-car sets, totals in parentheses, followed by minimum–maximum train totals. Count averages may be fractional. Operating costs add the fixed per-train hourly amount once. The Cars per set tooltip explains the game's per-car averaging limitation.

Performance uses the game reference's acceleration curve branches, 0.05 m/s² curve floor, 0.3 m/s³ acceleration jerk, 0.5 s simulation ticks and 0.01 m/s speed tolerance. Speed/acceleration graphs share a time axis, with pointer and keyboard inspection. Maximum speed and transition-speed inputs are in km/h; calculations use m/s. Purchase and operating costs are manually entered, with infrastructure costs omitted.

## Trains and checks

Train files are `{version: 2, name, invalid, design}`. Save/load/import/export preserve globals, type definitions, ordered instances and the default type. Geometry is rebuilt and `invalid` is recalculated. Old train file versions are unsupported. Bogie settings, the low-floor toggle and saved rear-offset overrides are included; the invalid flag is recalculated from current geometry on every load/export. Saved designs use a new browser-storage key, `train-designer-presets-v2`.

Missing settings use defaults. Invalid JSON, non-finite/wrong setting types, unknown enums, duplicate IDs and missing type references are rejected before replacing the design. Finite out-of-range values are constrained, with feedback. Saving a name replaces it; import applies without implicitly adding to the named library. View selections, copy mode, panel state and chart inspection are not saved.

Run `npm test`, `npm run typecheck`, `npm run test:ui` and `npm run build`. The tests cover the seating solver, all deck modes, constraints, symmetry, occupancy, orientation, aggregation, numeric controls, editing state and JSON validation/storage. The browser app remains a geometric prototype, with no game integration.

Exploded set navigators use borderless, adjoining car buttons with the existing hover and selection backgrounds. Each SVG covers exactly its car length including half the inter-car gap at each end, so adjacent car bodies and gaps share one physical scale in Fit all and Standard size modes. A common frame aligns side profiles on a continuous full-width rail and top-down plans on the centerline of the lower displayed deck. Both reserves these two frames independently, including empty upper-deck space beside single-deck cars. Car name labels align above the diagrams. Selected instances have no additional outer outline in either tab's navigator; keyboard focus indicators remain.

## Wheel positioning

Sets provides Wheels & Bogies and Bogie Placement panels. All settings apply to the configured set, without articulation across repetitions of that set. Standard places two bogies per car using shared end offsets or shared center spacing. Switching to center spacing uses the shortest car; switching to end offsets uses the longest car; conversions clamp to the shared feasible range. Jacobs places outer bogies plus one shared bogie at each internal gap midpoint. Its axle count can differ from the standard count, while diameter and wheelbase are shared. A one-car set cannot use Jacobs; deleting down to one car restores Standard using the retained outer offset. Equal distribution interpolates between front/rear physical-end offsets, with 2–2N bogies; removing cars reduces a count above the new maximum.

Offsets refer to bogie centers and use 0.1 m steps / 1 m coarse steps. Their normal bounds put the envelope between the physical car end and midpoint. An impossible range does not force geometry changes: the stored placement remains editable and reports errors. The rear override inherits the front offset until first enabled, then retains its saved value when disabled. Wheelbase is 0.05 m steps / 0.2 m coarse steps, bounded by 1.5 wheel diameters and 5 m. Increasing a two-axle wheel diameter is capped by the configured wheelbase.

A two-axle bogie envelope is `wheelbase + 1.5D` long; a single-axle envelope is `1.5D` long. Both require `1.1D` height above rail. Validation checks physical floor undersides, transition stair undersides, support at mid-floor elevation, envelope overlaps, set-end overhangs, and a maximum of two overlapping envelopes per car. Shared bogies count toward both adjoining cars. Errors identify offending bogies and car instances. Only offending bogies and their Cars envelope areas use the error color.

The set renderer uses one SVG layer over the complete car track, aligned to the common rail in Side-on and Both. Bogies span car and gap boundaries without being clipped into car buttons; pointer events pass through for selection and insertion. The same layer works in Fit all and Standard size, including horizontal scrolling and resizing.

## Uniform low floor

The train-wide toggle in General / Floor & cabin heights switches every type to a continuous low deck. Only low-floor height (0.2–1 m) and the shared cabin height are exposed; deck choices and mid-floor elevation controls are hidden. Wheel diameter is capped at 800 mm when enabled. Disabling returns every type to a uniform mid deck, setting its floor to the minimum available step that clears `1.1D` plus external floor thickness.

On each car, the bogie envelope must be covered on both sides by the union of transverse sections' non-standing footprints or occupied areas. Inter-car gaps are exempt. The required width from each outer wall is `(train width − gauge) / 2 + 0.2 m`. The available aisle is `gauge − 0.4 m`; a conflict with minimum aisle width is reported separately and highlights the frontal wheel housings rather than recoloring bogies for that width conflict. Other seating-coverage errors still identify offending bogies.

The sidebar removes the axle, starts the body rectangle at the low-floor underside and draws dotted raised wheel housings. Low-floor validation retains its required seating coverage even if a wheel could clear the low floor vertically.


### Train loading

Choosing an entry in Saved trains loads it immediately. A new unsaved design, parameter edits, notes edits, and train-name changes prompt for confirmation before replacement. Cancelling leaves the design, name, and selected train intact. Saving in the browser, exporting JSON, or loading a train establishes the saved state; importing JSON uses the same replacement confirmation.

Load default presets adds the JSON files from the repository's `presets/` folder to the browser library without changing the current design. Existing entries with matching train names are retained, so repeated imports are safe. An empty folder is supported and reports that no defaults are available. The development server generates `presets/index.json` dynamically; static builds generate and include the same manifest and JSON files. Add JSON preset files directly to `presets/` (reserve `index.json` for this generated file); rebuilding includes them in static deployments.


### Cabs and driving ends

Selecting Cab enables the driving end and initializes its occupied length to at least 1 m. If no driving-end gangway is configured, cab activation switches the end aisle off. A driving end can exist without a cab, and driving ends remain optional for a design. Cab driving controls stay on while the cab exists; multi-car set endpoints retain the existing outward-facing orientation rules.

Each full-width cab needs at least 0.8 m interior width. Split cabs require 0.8 m on each side, plus the greater of the minimum aisle width and actual end aisle/gangway width. If a door, stair, or opposite end prevents the 1 m minimum length, the layout is retained and the short cab is flagged instead of repositioning other features. Cab errors appear in their own collapsible Errors group, mark exported train files invalid, and show a translucent red rectangle with a red border across the affected end section in top-down views. Each cab footprint has a SquareUser icon; split cabs show an icon on each side.

Driving-end areas with an enabled end aisle use the train-wide minimum aisle width when the driving-end gangway is disabled, and gangway width when it is enabled. Non-driving end areas retain gangway-width passages. Cab-width validation uses this effective passage width.


Top-down views show only invalid bogie constraint footprints, using the same unfilled dashed red outlines as Cars side-profile errors. They appear on the lower/mid deck plane only, spanning the full external car width for conventional floors. Uniform-low-floor errors use two side bands whose widths match the sidebar wheel housings, leaving the center aisle unmarked. Cars uses the existing union across occurrences of a type; Sets uses each instance's actual bogie intersections, mirrored with reversed cars. Overlays do not intercept section selection.


Lengthwise free margins around longitudinal, transverse, and box seat banks count as standing only when they exceed `ASSUMPTIONS.minStandingLength` (0.25 m). Margins at or below that threshold extend the bank's non-standing footprint to its section boundary, retaining its transverse depth. Required seat-edge buffers remain included before measuring the free margin. Seat positions and counts do not change; standing area, hatching, capacity, and uniform-low-floor housing coverage use the extended footprint. This rule is independent of the adjacent section type; explicitly Empty sections remain standing. Cab and occupied end footprints already qualify as wheel-housing coverage, including where they meet these extended seating footprints.

With longitudinal symmetry enabled, deck-section offset labels omit Front: Transition offset, Stair offset, and Section start/end. Asymmetric layouts retain directional labels.

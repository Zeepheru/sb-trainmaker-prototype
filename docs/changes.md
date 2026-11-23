# Changes to be Added

## Major Changes

### Redesigned Table UI for Car types

### "Presets or Custom Value" UI

may have to be used for gauges, in future power supply config as well

## Bugs

The `Car types` panel previously appeared split initially upon loading, with the header in one column and the contents in the next. This fixes itself when the panel is first interacted with. Seems to be a problem with multicol not applying break-inside: avoid on the initial render. Use flex-wrap? This is still a problem even if it doesn't split initially, but the location changes immediately upon interaction.

## Minor Changes

> Do this all in one go.

Data:

- Set default cabin interior height to 2 m
- Change all height fields' steps to 0.01, coarse step 0.1
- Change these units to mm: rail gauge
- Add a "notes" section to what is currently the `Physical` tab. This is for train-specific comments and notes.
- Change what is currently floor thickness and roof thickness to: roof thickness, internal floor thickness (used between decks), external floor thickness (under the lowest deck) - use more appropriate names if necessary.

UI:

- Set "Both" as the default Set composition view
- Add the following sets of paired fields, where the two are permanently tied to each other by some mathematical operation:
  - Purchase costs: in addition to the current `Purchase cost per car`, add `Purchase cost per x-car set`
  - Car type parameters: in addition to the current `Car length (incl. gap)`, add `Car length (excl. gap)`.
- In the stats sidebar, add a `Cars` statistic under `Cars per set`, with the same "per car (per set) · min-max" format.
- Introduce sub-headings within parameter group panels
- Move `Door Width` from `Cars/Global interior parameters` to `Cars/Door positioning`. Rename `Cars/Door positioning` to simple `Cars/Doors` with sub-headings for Overall (choose a different name) and Positioning.
- For `Cars/Global interior parameters`: Rename to `Cars/Train-wide parameters`. Add External (choose a different name) and Interior sub-headings. Move current parameters to Interior. Add train width (train-wide value) to External.
- Change all parameter group panel headers to have capitalized first letters on every word.
- in `Sets`, The reverse car button should just be a button that switches direction, rather than representing two different "forward" and "reverse" states.

Discussion:

- if the `Physical` tab were to be renamed, what are some appropriate alternatives?

## Other Notes

A more intuitive (perhaps slider-based) way of inputting the acceleration curve parameters!

- Or maybe a directly editable velocity-accel graph omg
- This graph can be reused in future for proper empirical implementations :)))))

Sidebar may need some stat to show lengths of trains/number of sets

### Future

Special red color for errors.

Do a complete review of the current system of constraints. Too complex? Any "circular" constraints?

Subsections in seating sections... Sounds painful tho

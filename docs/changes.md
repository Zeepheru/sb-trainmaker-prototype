# Changes to be Added

## Major Changes

### Redesigned Table UI for Car types [DONE]

A new table component will have to be designed. This shall supersede the current list of car types in the `Car types` panel. A deviation from using the bundled UI elements may be necessary, but keep styling as close as possible.

- Number of cars should be a labelled column.
- Renaming should be done by double-clicking the car's name in the list.
- Overly long names should be truncated with an ellipsis. The "default" asterisk should always show.
- The edit type button should be moved into the lower bar, along with the other lifecycle interaction buttons.
- Change "Use as default type" to "Set as default"; change the greyed-out text when a selected car is a default to "default type".

Also move the panel to be the first in the list of configuration panels for this tab.

### "Presets or Custom Value" UI

may have to be used for gauges, in future power supply config as well

## Bugs

(temporarily ignored by moving panel to the first index) The `Car types` panel previously appeared split initially upon loading, with the header in one column and the contents in the next. This fixes itself when the panel is first interacted with. Seems to be a problem with multicol not applying break-inside: avoid on the initial render. Use flex-wrap? This is still a problem even if it doesn't split initially, but the location changes immediately upon interaction.

## Minor Changes

> Do this all in one go.

Data:

- Set default cabin interior height to 2 m
- Change all height (floor heights, cabin heights, and external heights) fields' steps to 0.01, coarse step 0.1
- Change these units to mm: rail gauge
- Add a "notes" section to what is currently the `Physical` tab. This is for train-specific comments and notes.
- Change what is currently floor thickness and roof thickness to: roof thickness, internal floor thickness (used between decks), external floor thickness (under the lowest deck) - use more appropriate names if necessary.

UI:

- Set "Both" as the default Set composition view
- Add the following sets of paired fields, where the two are permanently tied to each other by some mathematical operation:
  - Purchase costs: in addition to the current `Purchase cost per car`, add `Purchase cost per x-car set`
  - Car type parameters: in addition to the current `Car length (incl. gap)`, add `Car length (excl. gap)`.
- Add the train-wide inter-car gap field to `Car type parameters`.
- In the stats sidebar, add a `Cars` statistic under `Cars per set`, with the same "per car (per set) · min-max" format.
- Introduce sub-headings within parameter group panels
- Move `Door Width` from `Cars/Global interior parameters` to `Cars/Door positioning`. Rename `Cars/Door positioning` to simple `Cars/Doors` with sub-headings for Overall (choose a different name) and Positioning.
- For `Cars/Global interior parameters`: Rename to `Cars/Train-wide parameters`. Add External (choose a different name) and Interior sub-headings. Move current parameters to Interior. Add train width (train-wide value) to External.
- Change all parameter group panel headers to have capitalized first letters on every word.
- in `Sets`, The reverse car button should just be a button that switches direction, rather than representing two different "forward" and "reverse" states.

Discussion:

- if the `Physical` tab were to be renamed, what are some appropriate alternatives?
- What currently limits the length of a train car - assume specifically a uniform low-floor configuration?

## Other Notes

A more intuitive (perhaps slider-based) way of inputting the acceleration curve parameters!

- Or maybe a directly editable velocity-accel graph omg
- This graph can be reused in future for proper empirical implementations :)))))

Sidebar may need some stat to show lengths of trains/number of sets

### Future

Allowing longi seating for ULF raised rail sections - currently there are problems with transverse seating's standable gap as well

Special red color for errors tab?

Do a complete review of the current system of constraints. Too complex? Any "circular" constraints?

Subsections in seating sections... Sounds painful tho:

- This is to allow for mixed longi-transverse sections, maybe transverse-box-transverse sections, definitely wheelchair bays as well.
- There is an alternative way I can think of: basically treat each section as a whole unit, but with end-sections that can be configured.
- The width of the section uses the max width of any subsection.

UI improvements:

- icon-buttons (using SVG top-down seating views) for seating

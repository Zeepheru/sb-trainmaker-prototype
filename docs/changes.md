# Changes to be added

## Major Changes

### Toggleable number input fields [DONE]

Create a variant of the current number field that includes a toggle to enable override.

Layout: {added toggle switch} {existing field label} {existing field control}.

Toggle behavior:

- Off: this field uses the global value
  - Like the current styling for `Car external height`, grey-out the number and prevent interaction. In addition, either make transparent or remove (replace with empty div) the increment/decrement controls, but make sure the number input is aligned with other fields.
  - Subtext: to brainstorm a string that is succinct yet clear. Note that the subtext should be modifiable because the "global" value isn't exactly the same parameter and can vary.
- On: this field uses a local override
  - Subtext: to brainstorm a string that is succinct yet clear

Apply this new UI to these new train-wide height paramters in Cars:

### Adding Customizable lower/upper cabin heights [DONE]

Lower and upper cabin heights are now per-car override parameters, being able to override the default train-wide Cabin default height. This will follow the preciously described control and constraint scheme.

The explanations when a limit is reached should be in the usual place in the tooltip.

### Reworked train front SVG [DONE]

Rework the train front graphic SVG as follows:

- What is shown is now independent of Car type selection, and shows one constant graphic.
- Add a dotted line at the top of the graphic with an annotation for the maximum external height limit.
- The main solid-lined rectangle should be based on the car at the front of the set. It should start at the over-wheel physical height, and end at the physical height of the car. No interior measurements need to be shown.
- Up to two vertical extensions to this rectangle can be added, corresponding to a lower physical external floor or car with a taller physical height. These are shown as translucent lines.
- Add a dimension line at the bottom of the graphic showing the width of the train. Omit extension lines.

### Table UI for Car types

### Different kinds of...?

Idk what this was

May need a brainstorm

### "Presets or Custom Value" UI

may have to be used for gauges, in future electricty

## Minor Changes

> Do this all in one go.

Data:

- Set default cabin interior height to 2 m
- Change all height fields' steps to 0.01, coarse step 0.1
- Change these units to mm: rail gauge
- Add a "notes" section to what is currently the `Physical` tab. This is for train-specific comments and notes.
- Change what is currently floor thickness and roof thickness to: roof thickness, internal floor thickness (used between decks), external floor thickness (under the lowest deck) - use more appropriate names if necessary.

UI:

- Add the following sets of paired fields, where the two are permanently tied to each other by some mathematical operation:
  - Purchase costs: in addition to the current `Purchase cost per car`, add `Purchase cost per x-car set`
  - Car type parameters: in addition to the current `Car length (incl. gap)`, add `Car length (excl. gap)`.
- In the stats sidebar, add a `Cars` statistic under `Cars per set`, with the same "per car (per set) · min-max" format.
- Fix the locations for wheels in side-on view. Their positions seem to be calculated from one of the sides of the wheel rather than the center, resulting in an asymmetric visual position.
- Introduce sub-headings within parameter group panels
- Move `Door Width` from `Cars/Global interior parameters` to `Cars/Door positioning`. Rename `Cars/Door positioning` to simple `Cars/Doors` with sub-headings for Overall (choose a different name) and Positioning.
- For `Cars/Global interior parameters`: Rename to `Cars/Train-wide parameters`. Add External (choose a different name) and Interior sub-headings. Move current parameters to Interior. Add train width (train-wide value) to External.
- Change all paramater group panel headers to have capitalized first letters on every word.

Discussion:

- if the `Physical` tab were to be renamed, what are some appropriate alternatives?

## Other Notes

Add a "car length excluding gap" field?

Physical tab

- Seeing those numbers overlaid would be nice :) What am I referring to?????

A more intuitive (perhaps slider-based) way of inputting the acceleration curve parameters!

- Or maybe a directly editable velocity-accel graph omg
- This graph can be reused in future for proper empirical implementations :)))))

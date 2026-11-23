# Changes that have been completed.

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

### Reworked set navigator views [DONE]

Rework the exploded set composition navigator views on the Set composition panel. The end result should be such that the entire set visually looks like one consistent diagram, with inter-car gaps scaled to match.

- In these exploded set view modes, the cards for the individual cars do not need visible borders. The gaps between cards should also be removed. Hover and selection background color styling remains.
- For all set navigators (in tabs `Sets` and `Cars`), remove the additional outer border that is shown when a car is selected.
- The SVGs for exploded views should have excess horizontal padding trimmed, so the width of the SVG is exactly the scaled width of car length (including inter-car gaps).
- On side views, extend the line representing the rail at the bottom of the diagram to the entire width of the diagram. Diagrams are to be vertically aligned based on this rail.
- On top-down views, vertically align based on the centerline of the deck that is placed lower in the diagram.
- For the "Both" set view, vertically align both the side-on and top-down views separately.
- For all 3 views, also vertically align the car name label above.

### Top-down View Stairs [DONE]

Rework the stairs for `uniform double deck` and `through upper deck` configurations to a simpler representation.

On the top-down view, the stair footprint on the lower and upper deck should take the same area (same side). Further, remove the specific "curved" stair graphic and just use the standard straight stairs representation as found on the other deck configuration diagrams. Keep the other half as empty standing space, as it is currently found.

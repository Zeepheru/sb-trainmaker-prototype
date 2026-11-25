# Changes that have been completed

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

### Wheel Positioning [DONE]

This feature allows users to set wheel configuration in the `Sets` tab. These are to be visualized on set views that include a side-on view.

Wheels can only be placed underneath decks that use mid-floor elevation.

All parameters are set-wide.

- **Bogie/wheel parameters**
  - Wheel diameter in mm. Step of 10 mm, coarse step of 100 mm. Min is 300 mm. Max is 1100 mm.
    - This wheel diameter applies to the sidebar diagram rather than the old figure.
  - Number of axles: 1 (fixed wheelset) or 2
  - Bogie wheelbase in m. Step of 0.05 m, coarse step of 0.2 m. Min is 1.5x wheel diameter. Max is 5 m. Not used if only 1 axle.
    - Diameter cannot be increased beyond 1/1.5 wheelbase.
- **Bogie Placement configuration**
  - **Standard**
    - Two bogies per car.
    - Parameters:
      - Select between two alignment modes: either align based on offsets from the physical ends of a car, or align based on the distance between bogie centers.
      - Show only the relevant parameter for the current mode:
        - Car physical end offset - equal offsets at both ends of every car.
        - Distance between bogie centers.
    - Alignment mode switching behavior:
      - End offset -> Center distance: apply using the shortest car's center distance, clamp to valid ranges
      - Center distance -> end offset: apply using the longest car's offset, clamp to valid ranges
  - **Articulated (Jacobs)**
    - 1 standard bogie on the front/end extremities of a set; an articulated bogie placed on the exact midpoint of all inter-car gaps in the set.
    - Parameters:
      - 1 or 2 axles on articulated bogies, only available when standard bogies have 2 axles. The main bogie configuration cannot be changed to 1 axle if articularted bogies are 2 axles.
      - Front/rear offset for the outer bogie on the front/rear car, follow rules in `Equal distribution`
    - Articulated bogies share all other standard bogie parameters.
    - Not available when setlength = 1. If set length is reduced to 1, placement automatically becomes standard, using the offset that applied to the remaining car.
  - **Equal distribution**
    - Simple distribution mode where bogies are distributed evenly throughout the train set.
    - Parameters:
      - Front offset - distance of front bogie from physical front of front car
      - Rear offset: toggleable override, uses front offset otherwise
      - Number of bogies: min of 2, max of 2 x set length
    - Even spacing remains when bogies are placed under unsuitable floors, flagging an error
- Additional parameter notes
  - Offsets: Min is where a bogie envelope reaches the physical end of a car. This applies to all 3 modes. In the case of Standard, each car's two bogies cannot exceed the physical ends of any car. Max is where a bogie envelope reaches the midpoint of a car.
    - Default offset for all 3 is where the bogie envelope is 1 m away from the end of a car, or less if required.
  - Center distance for `Standard`: Same min/max as offsets, but calculated based on the shortest car in the set. Same default condition as offset.
  - Placement offsets and bogie-center distance use the same steps as carLength.

Visualizations:

- These replace the current simple wheels.
- Side-view in `Sets` - see `./reference/design/bogie/bogies_v1.svg`. Colors used are for ease of description, use more appropriate styling for the diagrams.
  - The 1-axle wheel is in green, scaled at 100 px = 1 m.
  - The 2-axle bogie has several components:
    - Red-border components are scaled according to wheel size
    - The Blue-border component is scaled to fill in the gap between the red-bordered arms. This is shown for both the minimum-length wheelbase of 1.5 m, and another example at 2 m.
    - Yellow-fill components are to be merged into one single shape.
- Since these configurations only apply to set views, in `Cars`, there is a different visualization.
  - Overlay dotted-lined rectangles representing the union of the actual constraint envelopes as currently used.
  - This is only shown on side views.
  - Nothing is shown for unused car types.

Revised constraints:

- Bogie constraints:
  - Horizontal clearance is 0.25D beyond the outer wheel edges, i.e. horizontal envelope of a 2-axle bogie is wheelbase + 1.5D
  - Vertical clearance is 0.1D above the upper wheel edge, i.e. vertical envelope is 1.1D. This cannot intersect with the underfloor, not just the internal floor.
  - This is now the constraint for transition offsets between low and mid floors. However, it is not an automatic limit as described later - the mid-floor section at the ends of a car can have a zero length.
  - Collision checks include the underside of transition stairs between low and mid floors.
- Each car also cannot have more than 2 bogies. By "having a bogie", this refers to the bogie's physical constraint overlapping, not just its rendered shape's footprint.
- Due to expected complexity with trying to manage dynamically calculated constraints with wheels and deck configurations, wheels will be the first parameter to not be automatically constrained, but have invalid configurations highlighted. When a configuration is invalid:
  - Render as normal, but change the colors of all wheel representations (no matter the full wheel diagrams in `Sets` or the limit footprints in `Cars`). Only offending bogies need to be highlighted.
  - Show an error in Errors explaining which constraint was violated.
  - Follow previously-described handling of such saveable errors.

All dimensions and measurements visible to the user (particularly offsets) should be with respect to the center of the bogie/wheel.

These parameters will be used in the future for minimum-radius calculation.

As bogies are not traincar-specific, how should they be rendered? Overlaid above the existing train car SVGs? (One set-wide bogie SVG layer aligned with the shared rail)

#### Uniform Low Floor

New train-wide parameter that allows for uniform low-floor vehicles, by using axle-less wheels and placing them under partially raised sections of the cabin.

A labelled toggle is added to the top of Floor & cabin heights. Disabling will only change back to a uniform floor, with floor height set at the minimum valid level above the existing wheels.

When uniform low floor is enabled:

- On the train's front view on the sidebar, the axle is removed.
- There are no longer options for types of deck configurations.
- Only 1 floor height can be configured.
  - Only low floor height is preserved. Bounds are set to [0.2 m, 1 m]
- Where a bogie is under a car, wheel envelopes have to be completely covered by one or more transverse seating or occupied sections. In the case of seating, count areas within the section that aren't allocated as standing space. Wheel envelopes can be under inter-car gaps, as in the case of jacobs bogies.
  - For simplicity, wheels that may have sufficient vertical clearance are not allowed to be under other floorspace.

Constraints

- Wheel diameter is capped at 800 mm. Enabling uniform low floor reduces larger wheel sizes.
- Horizontal width-wise constraints: minimum width required for wheel underneath, measured inward from the outer surface of the side wall: (train width - gauge) / 2 + 0.2. The available central aisle width is gauge - 0.4 m
- Vertical constraint: remains at 0.1D, though this does not need to be used.
- Gauge changes may conflict with the required minimum aisle width. This is to be treated similarly with the other invalid-design errors. But instead of recoloring bogies, overlay a red dotted-line rectangles representing wheel envelopes on the train's frontal view to show the error.

Other changes:

- Rename the existing "Low floor" deck configuration to "Partial low floor".

### Redesigned Table UI for Car types [DONE]

A new table component will have to be designed. This shall supersede the current list of car types in the `Car types` panel. A deviation from using the bundled UI elements may be necessary, but keep styling as close as possible.

- Number of cars should be a labelled column.
- Renaming should be done by double-clicking the car's name in the list.
- Overly long names should be truncated with an ellipsis. The "default" asterisk should always show.
- The edit type button should be moved into the lower bar, along with the other lifecycle interaction buttons.
- Change "Use as default type" to "Set as default"; change the greyed-out text when a selected car is a default to "default type".

Also move the panel to be the first in the list of configuration panels for this tab.

### Automatic cab creation [DONE]

Changes to cabs:

- Turning on cab should automatically turn on driving end
  - But not the other way around. A driving end can exist without a cab.
- Cabs should have a minimum footprint of 0.8 m (width) by 1 m (length).
  - Whenever a cab is enabled, the car end section is set to this size if it is currently smaller. Also if there is no driving-end gangway, the aisle is automatically disabled.
  - When available interior width < required interior width at end section (min aisle width + 2x min cab width), this is an error, to be flagged in the error tab, and highlighted visually on the top-down view using a red rectangle (borders and fill) over the end section.
- Cabs should be denoted with an additional `lucide-square-user` icon. Where cabs are split, put an icon on both sections.

And generally some other changes to the `Car Ends` panel:

- Add a tooltip for the panel header that succinctly describes:
  - Occupied ends: purely visual
  - Cabs & Driving ends: Driving ends are not mandatory for any design. Cars with driving ends only have directions enforced at the ends of sets in the set composition. Cabs always come with a driving end. Also mention the minimum footprint of a cab.

#### Specific remaining points

4

- If an existing wheelbase/envelope becomes too large for a car, its offset minimum may exceed its maximum. The existing offset should remain editable as an invalid design.
- For Jacobs and Equal distribution, front bounds should use the first car and rear bounds should use the last car. With rear override off, the shared offset must satisfy both.
- Removing cars for equal distribution should reduce the number of bogies automatically if the new maximum is exceeded.

5: When the end deck disappears, what was previously on the mid-floor: occupied/cab areas and gangways moves to the lower floor. When

6: Draw a rectangle starting at low-floor underside. Use dotted lines for the raised wheel housings.

7: Bogie-to-bogie overlap should be an error.

## Minor Changes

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

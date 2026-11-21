# New Additions to Prototype

Variable and section names are suggestions. Rename where necessary.

## Data Type Changes

### Additions

- Floor heights
  - floorHeightMain (over wheels), set to 1.1 m default for now
  - floorHeightLower - to support lowered train sections
  - This allows the height of the interior cabin to be constrained.
- Track gauge

(and others, see below)

### Sets of Cars

This is primarily to support shorter intermediate cars (as found in light rail vehicles) in a fixed set, but is implemented in a flexible manner that can allow for other configurations.
For instance, Trailer, Middle, Trailer - and only Trailer and Middle need to be configured.
What is now designed can be sets of cars, not just 1 singular car. Car parameters are handled as a "type of car", allowing the same type of car showing up multiple times in a set to be modified once.
Sets are discrete units that are combined into full trains.

Different cars can have different lengths.

The only car-specific parameters are those modified in the `Cars` tab, all others are train-wide unless mentioned otherwise.

### Cars

Car ends remain configured from their own panel

- Parameters
  - Length
  - Occupied or cab (this is just visually different)
  - Whether there is an aisle at the end. If there isn't, the entire width of the end footprint is occupied with no gap in the middle. There can be (aisle, no gangway) but no such thing as (no aisle, gangway)
    - This is enabled automatically when required by the relevant global constraint
  - isDrivingEnd
    - This supersedes the previously defined isEndCarType, and is meant to allow for double-ended cars
    - Whether there is a gangway here hence follows the driving end hasOpenGangway parameter
- The width of the aisle at car ends follow train-wide aisle width. Gangways remain their set width (can be wider than aisle)

Car seating sections no longer need to have displayed names.

Changes associated with car configuration:

- Lower limits on carLength and door count are to be reduced to allow for, e.g. light rail vehicles. Zero doors are allowed.
- New parameters:
  - Longitudinally symmetric or asymetric.
    - Symmetry covers seating arrangements, ends (including isDrivingEnd), different-height deck segments and their locations, door offsets. Stairs are not directly affected, but positions may change.
    - When a car type is switched from asymmetric to symetric, ask for a confirmation, take the lower-indexed parameters.
    - Symmetry for seating is only horizontally mirrored. Left-right remains left right. Transverse seating directions are also flipped.
    - Symmetry can only be overruled by deliberately turning off symmetry
- Transverse seating has a direction toggle

#### Changes to Doors

When floor height is uniform:

- Symmetric: same behavior as current
  - If 1 door, centered
- Assymetric: two different offsets
  - If 1 door, only 1 offset control

When floor height is not uniform:

- Each deck section has its own door constraints, constrained by stairs on either side.
- The offset reference points are set as "outer ends", so
  - When there are >= 2 doors on a section, there are two offsets calculated from either end of this deck section
  - When there is 1 door on a section, the offset is calculated from the "front" end of this deck section
- On the door control panel, the user can switch between deck sections. This is not shown if there is only one lowest deck

#### Differing heights

There are two main types of car that are meant to be represented using this feature. In the simple representations below, `o` represent wheels, `s` represent stair locations.

Low floor cars:

```
center lower deck
___       ___
 o s_____s o
```

Double deck, with 4 possible configurations:

```
1x double deck section with end mid decks
    s____s
____      ____
o o s____s o o
```

```
2x double deck sections with end mid decks
    s___s   s___s
____     ___     ____
o o s___s   s___s o o
```

```
uniform double deck
____s____s____
____s____s____
o o        o o
```

```
uniform upper deck with lower deck
____s____s____

o o s____s o o

This is a special case where there is no mid deck. Gangway connections are visually located on the upper deck. End sections are also on the upper deck.
```

There are some decided features & constraints:

- Minimum headroom, deck/floor/roof thicknesses are a global assumed constant.
- Lower and mid decks can be combined in the same horizontal view; the upper deck would be vertically offset, but still aligned.
- The length of the mid deck (at car ends) has a minimum of 1 m (assumption constant).
- For standing passenger calculation, sum space first then only round once per car.

Stairs:

- Area corresponding to stairs is to be visualized. This cannot be stood on. Stairs only takes up space on the lower/upper deck for simplicity.
  - for mid to lower deck, stairs cover the entire width.
  - for mid to upper and lower decks, each upper/lower stair occupies a complementary half of the stair section's width. The other half is shown as occupied. Stairs going up are always on the right relative to the up direction.
  - for the last 2 double-deck configurations, stairs only occupy half-width, with the other half being empty standing space. These stairs should ideally be rendered with turns, i.e. they are entered/exited perpendicularly.
- The length of stairs is dependent on the height difference. Use some appropriate constants.
- Doors cannot intersect with stairs. Doors can only be located on either lower or mid decks.

Rough user interaction:

- Dedicated decks/heights panel
  - Select 1 of 6 modes: uniform deck, 1 type of lower deck, 4 types of double deck
    - For uniform deck, no other configuration should be done
    - For simplicity, when switching modes: ends are preserved
  - The heights of the upper deck can be modified, constrained
  - In asymetric mode, are either 2 offsets, or 4 offsets (in the case of 2x double deck sections)
    - For uniform double deck, the offset just controls the position of the stairs
    - Offset symmetry follows the per-carType symmetry setting

#### Summary of Sequence of Allocations

- Start with car length
- Lengths of deck segments are constrained by minimum end-mid-deck length and stairs.
- Door allocation is then constrained by height transitions and stairs.
- End-area length is constrained by doors/height transitions/stairs (though for stairs it's impossible at the moment).
- The remaining segments are allocated as seating bays.

## UI Changes

Revised UI layout, in preparation for the addition of many more configurable characteristics.

Remove the "super compact" mode. By default all numeric inputs use input fields, with sliders only added for specific fields if required.

See `./reference/design/*.png` for some mockup sketches

### Stats sidebar

Revised train front-view graphic:

- Render a simple set of flanged rail wheels, with an axle in between. The distance between the inner flange should follow the rail gauge.
- The rectangle representing the train's cabin now starts at floorHeightMain.

Stats:

- In roughly the order of: physical, capacity, performance, costs
- For height, show `<normal-height> - <max-height>` if any car has a raised roof
- For Number of Cars in Set, in the tooltip mention that the actual exported per-car statistics are averages across an entire set because of Subway Builder game limitations.
- For certain statistics that take the sum of cars/sets, e.g. length, capacity, number of doors:
  - Show per car(set)
    - When numSetCars = 1: display everything normally, per car
    - When numSetCars > 1: use `<avr-per-car-number> (<total-set-number>)`
      - Show fractional averages as decimals.
    - Operating costs are shown with a `<per-train-cost> +` prepended
  - And show min/maxes for valid train configurations

Notes regarding statistics:

- NIL

### Main Tabs

#### Physical

Separate into sections in an appropriate manner:

- Car Width
- Car Height (defined as top of rail to roof)
  - Mid floor height and minimum cabin height is an assumption constant.
- Inter-car gap
  - Car length (as defined in Cars) includes inter-car gap. This inter-car gap hence reduces the actual physical length of a car, and total set or car lengths are simply sums of car lengths.
- Whether the train has open gangways, at driving ends and non-driving ends
  - This supersedes the current "show gangway" setting
- Gangway width (applies to both types)
- Minimum and maximum number of sets that can make up a train, with a subtitle showing the length of a set
- Rail Gauge

Leave a section for tracks. In the future, specific track types can be assigned

#### Sets

(This tab isn't in the mockup, but has been separated)

Rough idea of the layout:

- A longitudinal view of the entire set,
  - This can be toggled between:
    - A simplified view, using simple rectangles with names. The whole set should fit in the panel without scrolling. Driving ends on cars should still be shown, in some simple manner.
    - An exploded view, using the same interior graphics. Names should still be shown. This can be scrolled (horizontally, using scroll wheel as well) if a set is too long.
  - Each car instance can be selected
- Below allows users to configure parameters that are car instance-specific but not carType-specific.
  - On the right is a list of car types associated with this train. The car type that this instance belongs to is highlighted.
    - In this list, Show an integer column for the number of cars each type has.

Users should be able to:

- Add car instance. Hover between cars, or at the ends, and a "+" shows up.
- Delete current car instance. Show a confirmation.
- Reorder cars by drag-and-drop.
- For this car instance:
  - Change its type by clicking on the types in the list.
  - Reverse it
    - Car types with driving ends, at endpoint instances in set with multiple cars have to have a driving end facing out. Car types with no driving ends however, don't have such a limitation.
  - Set default car type that is used when a new car instance is created.
- In the car type list:
  - Add car type, populates parameters from the default type.
  - Duplicate car type, appends `(copy)` to the name
  - Delete car type.
    - Only car types that have zero instance uses and not default can be deleted.
  - Rename car types.
  - Click on an edit icon that brings user to the `Cars` tab, with the correct car type shown.
- Misc behavior:
  - Car types with only 1 driving end are reversed if they are now at an end position after some change to the set sequence (no matter if it's adding, deleting, reordering - to cover all cases), and after type assignment, copying, or driving-end edits.

Additional notes:

- CarType doesn't have to have a name when numSetCars=1

#### Cars (types of)

In vertical order:

- Interior view | config for selected seating/internal section
  - The interior view should include a small navigator on top that allows selection between cars in a set. Cars of the same type are highlighted and selected together. This navigator, along with the carType name, do not have to be shown when numSetCars=1.
  - The interior view can be swapped between two modes:
    - Top-down: currently implemented mode.
    - Side-on profile: shows deck elevations and doors. Visual door height shall be set to the cabin section's height for now.
- Parameter configuration panels
  - First show a wide panel that's just for selecting main per-car parameters:
    - Copy parameters from a different car type. This includes car length, symmetry, doors, ends, heights, seating. Identity/name and existing instances are preserved.
  - Then for the general parameters, differentiate between global train-wide parameters and per-car parameters.

Global train-wide parameters. While these are global train-wide parameters, these generally concern interiors and as such are only modified in the `Cars` tab:

- Door dimensions
- Aisle width
- Seat dimensions
- Whether to include standing
- Standing density

Per-car parameters:

- Door positioning panel
- Deck/heights configuration panel

#### Performance

(Generally follow in the ingame representation for this)

- Set:
  - Maximum speed
  - Acceleration parameters
  - Uniform deceleration
- Show the same acceleration graphs as ingame.

#### Cost

(These are set manually for now, to be computed based on configuration later; follow ingame representation for train/car costs only - ignore infrastructure-related costs)

Purchase Costs:

- Per-car purchase cost

Operating Costs

- Per-train op cost (per hour)
- Per-car op cost (per hour)

#### Errors

This tab is greyed out and not clickable if no errors are present. Otherwise it shows up as red.

Handling errors:

- For the browser prototype, nothing is blocked. Saving preset to browser or exporting to JSON is allowed.
- Same for the intended game mod application. A draft can be saved, but it's only stored in the mod's storage, but not passed on to the game.
  - It is expected that in normal gameplay, saving custom trains in the mod and applying them to the ingame environment are two discrete actions.
- There hence is a invalid flag added when saving. It is recalculated on loading and edits.

Design errors have now all automatic constraints, so this tab remains as an unused placeholder.

- Door conflicts are automatically constrained (see above)
- Insufficient headroom is automatically constrained
- Overlapping height segments are automatically constrained
- Insufficient room for stairs is automatically constrained when setting lengths of lower/upper sections.

#### Debug

Shows up if a debug flag is enabled.

Debug features:

- Show saved designs in browser storage, with delete button icons; and a delete all stored saved designs

## Revisions

Revisions override any prior stated rules

### Lengths

All lengthwise-offsets calculated from ends of cars are calculated from the physical end, not the footprint end

### Vertical Heights

Constants that are set externally:

- Minimum rail-to-floor height over wheels
- Minimum rail-to-floor height (for low decks)
- Minimum interior floor-to-roof height

Physical tab

- Set mid deck height (rail-to-floor height over wheels)
- Set lower deck height (rail-to-floor height)
  - This is optional, there should be a subtitle saying it's only required for low-floor or double deck designs. It is empty when not set.
- Maximum allowed physical train height (rail to outer roof)
  - Show a subtitle with the lower limit based on existing cars and the car type(s) it's from
- Set cabin internal height (floor to ceiling)

Car tab, deck control panel:

- Set mid deck height (directly set global value)
- Set lower deck height (directly set global value)
  - The default value is used if it wasn't originally set, but a deck config that requires it is now selected.
- Set cabin internal height (directly set global value)
- Set car's external height
  - Toggle between either minimum, maximum, or custom

Cabin internal height is one train-wide floor-to-ceiling value shared by every car type and deck. It specifies the actual internal height, subject to the minimum cabin height constraint.

Minimum external height is the height required to contain the configured deck elevations, shared cabin internal height, and applicable structural thicknesses. Maximum external height uses the global physical train height limit; custom external height is constrained between these bounds. Any excess external height represents unused space above the cabin ceilings and does not increase internal height or usable passenger space.

### Invalid deck configurations

When maximum allowed physical train height is too low, invalid deck configurations cannot be selected. They are greyed out with a relevant tooltip.

When car length is too short, invalid deck configurations cannot be selected. They are greyed out with a relevant tooltip.

Subsequent edits preserve each car type's selected deck mode. Adjust dependent settings automatically in the allocation order where feasible. When those adjustments cannot make the configuration fit, constrain the edited value to the feasible limit rather than changing the selected mode. This applies to car-specific edits such as shortening a car and global edits such as changing floor or cabin heights, accounting for every affected car type.

## Other Matters

Due to the large change, compatibility with existing presets is not required. JSON schema can be completely revised with no provisions for loading older saved presets.

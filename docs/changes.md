# Changes to be Added

## Major Changes

### "Presets or Custom Value" UI

may have to be used for gauges, in future power supply config as well

### Revision of Low Floor handling

(Make uniform low-floor a subset of low-floor again lol)

This would require changing quite a few things though

## Bugs

(**temporarily ignored** by moving panel to the first index) The `Car types` panel previously appeared split initially upon loading, with the header in one column and the contents in the next. This fixes itself when the panel is first interacted with. Seems to be a problem with multicol not applying break-inside: avoid on the initial render. Use flex-wrap? This is still a problem even if it doesn't split initially, but the location changes immediately upon interaction.

## Minor Changes

> Do this all in one go.

Discussion:

- if the `Physical` tab were to be renamed, what are some appropriate alternatives? Geometry or Dimensions. Currently renamed to General.

## Other Notes

A more intuitive (perhaps slider-based) way of inputting the acceleration curve parameters!

- Or maybe a directly editable velocity-accel graph omg
- This graph can be reused in future for proper empirical implementations :)))))

Sidebar may need some stat to show lengths of trains/number of sets

### Future

Allowing longi seating for ULF raised rail sections - currently there are problems with transverse seating's standable gap as well. This would require, yet again, even more automatic offsets or manually-set offsets.

Special red color for errors tab?

Do a complete review of the current system of constraints. Too complex? Any "circular" constraints?

Subsections in seating sections... Sounds painful tho:

- This is to allow for mixed longi-transverse sections, maybe transverse-box-transverse sections, and definitely bicycle space and wheelchair bays as well.
- There is an alternative way I can think of: basically treat each section as a whole unit, but with end-sections that can be configured.
- The width of the section uses the max width of any subsection.

UI improvements:

- icon-buttons (using SVG top-down seating views) for seating

import { Button, Card, CardContent, Label, Switch } from "../../prototype-ui/src/index.js";
import { ASSUMPTIONS as A } from "../config.ts";
import { fmt } from "../format.js";
import { Blueprint } from "./blueprint.jsx";
import { Hint, Panel } from "./controls.jsx";

export function AppHeader({ compact, setCompact, resetAll }) {
  return (
    <header className='page-header'>
      <div>
        <h1>Train interior designer</h1>
        <p className='help'>I like trains.</p>
      </div>
      <div className='header-actions'>
        <Switch id='super-compact' checked={compact} onCheckedChange={setCompact} />
        <Label htmlFor='super-compact'>Super-compact</Label>
        <Button variant='outline' size='sm' onClick={resetAll}>
          Reset all
        </Button>
      </div>
    </header>
  );
}

export function CarLayout({ config, layout, selected, section, copyMode, pickSection, options, message }) {
  return (
    <Panel title='Car layout'>
      <Blueprint
        config={config}
        layout={layout}
        selected={selected}
        copyMode={copyMode}
        onSection={pickSection}
        showStanding={options.showStanding && options.standingAllowed}
        gangways={[options.showGangways, options.showGangways]}
      />
      <div className='legend'>
        <span>
          <i className='key-seat' />
          Seat
        </span>
        <span>
          <i className='key-standing' />
          Standing space
        </span>
        <span>
          <i className='key-selected' />
          Selected section
        </span>
        <span>
          <i className='key-occupied' />
          Occupied
        </span>
      </div>
      <p className='status' role='status'>
        {copyMode && section
          ? `Section ${section.label} is the target. Click another section to copy its arrangement here.`
          : message}
      </p>
    </Panel>
  );
}

export function Statistics({ layout }) {
  return (
    <section className='statistics' aria-label='Calculated statistics'>
      <Card>
        <CardContent className='statistics-content'>
          <dl className='stat-list'>
            {[
              ["Seats", layout.seats, "seats", "One passenger per configured seat."],
              [
                "Standing passengers",
                layout.standingPassengers,
                "standing-passengers",
                "Usable standing area multiplied by configured density, rounded down once for the whole car.",
              ],
              [
                "Total passengers",
                layout.totalPassengers,
                "total-passengers",
                "Seated and standing passenger capacity combined.",
              ],
              [
                "Standing area",
                `${fmt(layout.standingArea)} m²`,
                "standing",
                "Unoccupied floor, including door vestibules and clear end passages.",
              ],
              ["Interior floor", `${fmt(layout.floorArea)} m²`, "floor", "Car floor area inside the walls."],
              [
                "Non-standing area",
                `${fmt(layout.occupiedArea)} m²`,
                "occupied",
                "Seating footprints, reserved seat clearances, occupied fixtures and fixed end strips.",
              ],
            ].map(([label, value, id, help]) => (
              <div key={id} className='stat'>
                <dt>
                  {label}
                  <Hint label={label}>{help}</Hint>
                </dt>
                <dd data-testid={`stat-${id}`}>{value}</dd>
              </div>
            ))}
          </dl>
        </CardContent>
      </Card>
    </section>
  );
}

export function Assumptions() {
  return (
    <details className='assumptions'>
      <summary>Calculation assumptions</summary>
      <p>
        Standing area is interior floor area minus seating footprints, reserved seat clearances and occupied
        footprints. Door vestibules and unused section length count as standing area. Standing capacity is the
        usable standing area multiplied by standing density, rounded down to whole passengers. Total capacity
        adds one passenger per seat. Turning standing off sets standing area and standing capacity to zero.
      </p>
      <p>
        {`Seat depth is 500 mm. Seat-edge clearance is ${A.seatEdgeClearance * 1000} mm: toward the aisle for longitudinal seats and ahead of the leading forward-facing row for same-direction transverse seats. This clearance stays inside the bay and is excluded from standing space. Same-direction transverse seating also reserves the space between its rows; box seating reserves ${A.boxGap * 1000} mm between facing seat edges. The global minimum aisle width limits seating in every bay. The aisle offset and selection boundary are calculated from the widths of those layouts. Standing area uses the actual unoccupied floor, without subtracting a separate aisle strip. Copies adapt seat counts and occupied widths to the destination bay. Box layouts use the same seats-per-row setting. Occupied sections use their configured width measured from the wall, preserving the minimum aisle width.`}
      </p>
      <p>
        Each end is a separate occupied-passage-occupied section. Its passage stays centered and is the
        greater of gangway width and minimum aisle width. End sections cannot be selected and remain occupied
        along the sides regardless of gangway visibility. Adjacent seating bays, including their aisle and
        selection bounds, stop at the end-section edge. The clear end passage counts toward standing capacity
        separately from the seating bays.
      </p>
      <p>
        Each bay has two independent sections: side A at the top and side B at the bottom of the plan. Seat
        rows and banks are centred within each section. Door-count changes preserve section settings by bay
        and side; new sections use longitudinal seating. Values are held in memory for this prototype.
      </p>
    </details>
  );
}

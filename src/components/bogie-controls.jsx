import { Field, CycleSelect, OverrideField } from "./controls.jsx";
import { placementLimits } from "../bogies.ts";

const choices = (values) => values.map(([value, label]) => ({ value, label }));
const parameter = (label, min, max, step, coarseStep, unit = "m") => ({ label, min, max, step, coarseStep, unit });
export function BogieParameters({ designer: d }) {
  const b = d.design.bogies;
  const field = (name, p, props = {}) => <Field key={name} id={`bogie-${name}`} parameter={p}
    value={b[name]} onChange={value => d.updateBogies({ [name]: value })} {...props} />;
  return <div className='fields'>
    {field("diameter", parameter("Wheel diameter", 300,
      Math.min(d.design.globals.uniformLowFloor ? 800 : 1100, b.axles === 2 ? Math.floor(b.wheelbase / 1.5 * 100) * 10 : 1100),
      10, 100, "mm"))}
    <CycleSelect id='bogie-axles' label='Axles per bogie' value={String(b.axles)}
      options={choices(b.mode === "jacobs" && b.articulatedAxles === 2 ? [["2", "2"]] : [["1", "1 (fixed wheelset)"], ["2", "2"]])}
      description='A two-axle articulated bogie requires two-axle standard bogies.'
      onValueChange={v => d.updateBogies({ axles: Number(v) })} />
    {b.axles === 2 && field("wheelbase", parameter("Bogie wheelbase", 0, 5, 0.05, 0.2), {
      min: b.diameter / 1000 * 1.5, description: 'Axle-center spacing. At least 1.5 times the wheel diameter.',
    })}
  </div>;
}
export function BogiePlacement({ designer: d }) {
  const b = d.design.bogies, limits = placementLimits(d.design);
  const field = (name, label, bound) => {
    const impossible = bound.max < bound.min;
    return <Field key={name} id={`bogie-${name}`} value={b[name]}
      parameter={parameter(label, 0, Math.max(40, ...d.design.carTypes.map(t => t.length)), 0.1, 1)}
      min={impossible ? 0 : bound.min} max={impossible ? Math.max(40, b[name]) : bound.max}
      description={impossible ? 'No feasible placement range: the bogie envelope is too large for the car. The value remains editable; see Errors.' : 'Distance measured to the bogie center from the physical car end.'}
      onChange={value => d.updateBogies({ [name]: value })} />;
  };
  return <div className='fields'>
    <CycleSelect id='bogie-placement' label='Bogie placement' value={b.mode}
      options={choices([["standard", "Standard"], ...(d.design.cars.length > 1 ? [["jacobs", "Articulated (Jacobs)"]] : []), ["equal", "Equal distribution"]])}
      description='Jacobs bogies are shared within this set. Invalid floor clearances remain visible and saveable.'
      onValueChange={mode => d.updateBogies({ mode })} />
    {d.design.cars.length === 1 && <p className='help'>Jacobs placement requires at least two cars.</p>}
    {b.mode === "standard" ? <>
      <CycleSelect id='bogie-alignment' label='Alignment' value={b.alignment}
        options={choices([["offset", "End offsets"], ["centers", "Center distance"]])}
        onValueChange={alignment => d.updateBogies({ alignment })} />
      {b.alignment === "offset" ? field("offset", "Car end offset", limits.standard) :
        field("centerDistance", "Bogie center distance", limits.centers)}
    </> : <>
      {b.mode === "jacobs" && b.axles === 2 && <CycleSelect id='articulated-axles' label='Articulated bogie axles'
        value={String(b.articulatedAxles)} options={choices(b.axles === 2 ? [["1", "1"], ["2", "2"]] : [["1", "1"]])}
        onValueChange={v => d.updateBogies({ articulatedAxles: Number(v) })} />}
      {field("frontOffset", "Front bogie offset", limits.front)}
      <OverrideField id='bogie-rearOffset' label='Rear bogie offset' enabled={b.rearOverride}
        value={b.rearOverride ? b.rearOffset : b.frontOffset}
        parameter={parameter("Rear bogie offset", 0, Math.max(40, b.rearOffset), 0.1, 1)}
        min={limits.rear.max >= limits.rear.min ? limits.rear.min : 0}
        max={limits.rear.max >= limits.rear.min ? limits.rear.max : Math.max(40, b.rearOffset)}
        inheritedSubtitle='Using front offset' overrideSubtitle='Separate rear offset'
        onToggle={rearOverride => d.updateBogies({ rearOverride })}
        onChange={rearOffset => d.updateBogies({ rearOffset })} />
      {b.mode === "equal" && <Field id='bogie-count' parameter={parameter("Number of bogies", 2, d.design.cars.length * 2, 1, 2, "")}
        value={b.count} onChange={count => d.updateBogies({ count })} />}
    </>}
  </div>;
}

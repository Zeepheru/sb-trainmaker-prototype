import { useState } from "react";
import { accelerationProfile } from "../performance.ts";
import { Field } from "./controls.jsx";
import { DESIGN_PARAMETERS as P } from "../design-config.ts";
import { ConfigPanel, GlobalField } from "./train-editor.jsx";

export function PerformanceTab({ designer: d }) {
  const points = accelerationProfile(d.design.globals),
    top = points.at(-1);
  const [hover, setHover] = useState(null);
  const sample =
    hover === null ? top : points[Math.min(points.length - 1, Math.round(hover * (points.length - 1)))];
  return (
    <div className='configuration'>
      <ConfigPanel id='performance-inputs' title='Performance'>
        <div className='fields'>
          {["maxSpeed", "a0", "a1", "v1", "v2", "exponent", "deceleration"].map((name) => (
            <GlobalField key={name} designer={d} name={name} />
          ))}
        </div>
      </ConfigPanel>
      <ConfigPanel
        id='performance-graphs'
        title='Acceleration Profile'
        description='The game’s speed-dependent acceleration curve, with 0.5 s simulation ticks and jerk-limited acceleration. Hover or focus a graph to inspect samples.'
      >
        <p className='help'>
          {(top.v * 3.6).toFixed(0)} km/h in {top.t.toFixed(1)} s · {top.s.toFixed(0)} m
        </p>
        {[
          ["v", "Speed", "km/h", 3.6],
          ["a", "Acceleration", "m/s²", 1],
        ].map(([key, label, unit, factor]) => {
          const max = Math.max(0.01, ...points.map((p) => p[key] * factor));
          const sampled = points.filter((_, i) => i % Math.max(1, Math.ceil(points.length / 120)) === 0);
          if (sampled.at(-1) !== top) sampled.push(top);
          return (
            <div key={key}>
              <p className='help'>
                {label}: {(sample[key] * factor).toFixed(2)} {unit} at {sample.t.toFixed(1)} s
              </p>
              <svg
                className='performance-chart'
                viewBox='0 0 360 140'
                role='img'
                aria-label={`${label} over time`}
                tabIndex='0'
                onPointerMove={(e) => {
                  const box = e.currentTarget.getBoundingClientRect();
                  setHover(Math.max(0, Math.min(1, (((e.clientX - box.left) / box.width) * 360 - 40) / 305)));
                }}
                onPointerLeave={() => setHover(null)}
                onKeyDown={(e) => {
                  if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
                    e.preventDefault();
                    setHover(
                      Math.max(0, Math.min(1, (hover ?? 1) + (e.key === "ArrowRight" ? 0.01 : -0.01))),
                    );
                  }
                }}
              >
                <path d='M 40 8 V 112 H 345' fill='none' stroke='currentColor' opacity='.3' />
                <text x='35' y='15' textAnchor='end'>
                  {max.toFixed(1)}
                </text>
                <text x='35' y='115' textAnchor='end'>
                  0
                </text>
                <text x='40' y='132'>
                  0 s
                </text>
                <text x='345' y='132' textAnchor='end'>
                  {top.t.toFixed(0)} s
                </text>
                <polyline
                  points={sampled
                    .map(
                      (p) =>
                        `${40 + (p.t / Math.max(1, top.t)) * 305},${112 - ((p[key] * factor) / max) * 100}`,
                    )
                    .join(" ")}
                  fill='none'
                  stroke='currentColor'
                  strokeWidth='2'
                />
                {hover !== null && (
                  <circle
                    cx={40 + (sample.t / Math.max(1, top.t)) * 305}
                    cy={112 - ((sample[key] * factor) / max) * 100}
                    r='3'
                    fill='currentColor'
                  />
                )}
              </svg>
            </div>
          );
        })}
      </ConfigPanel>
    </div>
  );
}
export function CostTab({ designer: d }) {
  const cars = d.design.cars.length;
  return (
    <div className='configuration'>
      <ConfigPanel id='cost-purchase' title='Purchase Costs'>
        <div className='fields'>
          <GlobalField designer={d} name='carCost' />
          <Field
            name='setCost'
            parameter={{
              ...P.carCost,
              label: `Purchase cost per ${cars}-car set`,
              max: P.carCost.max * cars,
              step: P.carCost.step * cars,
              coarseStep: P.carCost.coarseStep * cars,
            }}
            value={d.design.globals.carCost * cars}
            onChange={(cost) => d.updateGlobal("carCost", cost / cars)}
          />
        </div>
      </ConfigPanel>
      <ConfigPanel id='cost-operating' title='Operating Costs'>
        <div className='fields'>
          {["trainHourlyCost", "carHourlyCost"].map((name) => (
            <GlobalField key={name} designer={d} name={name} />
          ))}
        </div>
      </ConfigPanel>
    </div>
  );
}

import { ASSUMPTIONS as A, PARAMETERS as P, SEATING_TYPES } from "../config.ts";
import { fmt } from "../format.js";

const line = (x1, y1, x2, y2, props = {}) => <line x1={x1} y1={y1} x2={x2} y2={y2} {...props} />;
const text = (x, y, content, props = {}) => (
  <text x={x} y={y} {...props}>
    {content}
  </text>
);

export function Blueprint({ config: c, layout, selected, copyMode, onSection, showStanding, gangways = [] }) {
  const topX = c.width + 1.8,
    topY = 0.7 + (c.height - c.width) / 2;
  const bottom = c.height + 1.5;
  const allOccupied = [...layout.sections.flatMap((s) => s.occupied), ...layout.fixedOccupied];

  const densityFraction = (c.standingDensity - P.standingDensity.min) / (P.standingDensity.max - P.standingDensity.min);
  const hatchSize = 0.2 - 0.1 * Math.max(0, Math.min(1, densityFraction));

  return (
    <div className='blueprint-scroll'>
      <svg
        className='blueprint'
        viewBox={`-0.5 -0.1 ${c.length + c.width + 3} ${c.height + 2.3}`}
        role='group'
        aria-label='Live train cross section and clickable interior plan'
      >
        <defs>
          <pattern
            id='standing-hatch'
            width={hatchSize}
            height={hatchSize}
            patternUnits='userSpaceOnUse'
            patternTransform='rotate(45)'
          >
            {line(0, 0, 0, hatchSize, { stroke: "#63a8b5", strokeWidth: 0.035 })}
          </pattern>
          <mask id='standing-mask' maskUnits='userSpaceOnUse' x={0} y={0} width={c.length} height={c.width}>
            <rect x={A.wall} y={A.wall} width={layout.innerLength} height={layout.innerWidth} fill='white' />
            {allOccupied.map((r, i) => (
              <rect key={i} {...r} fill='black' />
            ))}
          </mask>
        </defs>
        <g transform='translate(0 .7)' className='drawing'>
          <rect x={0} y={0} width={c.width} height={c.height - 0.35} fill='none' />
          {[0.35, c.width - 0.7].map((x, i) => (
            <rect key={i} x={x} y={c.height - 0.35} width={0.35} height={0.35} rx={0.07} fill='#e7eff8' />
          ))}
          {line(-0.2, c.height, c.width + 0.2, c.height)}
          {text(c.width / 2, -0.25, `FRONT · ${fmt(c.width)} m`)}
          {text(c.width / 2, c.height / 2, `${fmt(c.height)} m high`)}
        </g>
        <g transform={`translate(${topX} ${topY})`} className='drawing'>
          <rect x={0} y={0} width={c.length} height={c.width} fill='#f6f9fd' />
          {showStanding && (
            <rect
              x={0}
              y={0}
              width={c.length}
              height={c.width}
              fill='url(#standing-hatch)'
              mask='url(#standing-mask)'
              stroke='none'
            />
          )}
          {layout.sections.map((s) => (
            <g
              key={`section-${s.index}`}
              role={s.hitAreas.length ? "button" : undefined}
              tabIndex={s.hitAreas.length ? 0 : undefined}
              aria-label={`Section ${s.label}, ${SEATING_TYPES[s.config.type]}, ${s.seats.length} seats${copyMode ? ", copy to selected section" : ""}`}
              aria-pressed={selected === s.index}
              className={`seating-section ${selected === s.index ? "selected" : ""}`}
              data-section-selection={s.hitAreas.length ? true : undefined}
              onClick={s.hitAreas.length ? () => onSection(s.index) : undefined}
              onKeyDown={(e) => {
                if (s.hitAreas.length && (e.key === "Enter" || e.key === " ")) {
                  e.preventDefault();
                  onSection(s.index);
                }
              }}
            >
              <title>{`Section ${s.label} · ${fmt(s.length)} m · ${s.seats.length} seats`}</title>
              {s.hitAreas.map((r, i) => (
                <rect key={`hit-${i}`} className='section-hit' {...r} />
              ))}
              {s.config.type === "occupied" && (
                <g className='seat-shapes'>
                  {s.occupied.map((r, i) => (
                    <rect key={i} {...r} fill='#cbd5df' />
                  ))}
                  {s.occupied.flatMap((r) => [
                    line(r.x, r.y, r.x + r.width, r.y + r.height),
                    line(r.x, r.y + r.height, r.x + r.width, r.y),
                  ])}
                </g>
              )}
              <g className='seat-shapes'>
                {s.seats.map((r, i) => {
                  const back =
                    r.facing === "right"
                      ? [r.x + 0.06, r.y + 0.03, r.x + 0.06, r.y + r.height - 0.03]
                      : r.facing === "left"
                        ? [r.x + r.width - 0.06, r.y + 0.03, r.x + r.width - 0.06, r.y + r.height - 0.03]
                        : r.facing === "down"
                          ? [r.x + 0.03, r.y + 0.06, r.x + r.width - 0.03, r.y + 0.06]
                          : [r.x + 0.03, r.y + r.height - 0.06, r.x + r.width - 0.03, r.y + r.height - 0.06];
                  return (
                    <g key={i}>
                      <rect x={r.x} y={r.y} width={r.width} height={r.height} fill='#d7e5f6' />
                      {line(...back, { strokeWidth: 0.05 })}
                    </g>
                  );
                })}
              </g>
              {s.hitAreas.length > 0 && text(s.labelX, s.labelY + 0.07, s.label, { className: "section-label" })}
            </g>
          ))}
          {layout.fixedOccupied.map((r) => (
            <g
              key={`fixed-end-${r.index}-${r.side}`}
              className='fixed-end'
              role='img'
              aria-label={`End ${r.index + 1} always occupied`}
            >
              <title>{`End ${r.index + 1} occupied · ${fmt(r.width)} × ${fmt(r.height)} m`}</title>
              <rect x={r.x} y={r.y} width={r.width} height={r.height} fill='#cbd5df' />
              {line(r.x, r.y, r.x + r.width, r.y + r.height)}
              {line(r.x, r.y + r.height, r.x + r.width, r.y)}
            </g>
          ))}
          {layout.endAreas
            .filter((r) => gangways[r.index])
            .map((r) => {
              const y = r.center - r.gangwayWidth / 2,
                x = r.index === 0 ? -0.25 : c.length;
              return (
                <g key={`gangway-${r.index}`} className='gangway' role='img' aria-label={`End ${r.index + 1} gangway`}>
                  <title>{`Gangway · ${fmt(r.gangwayWidth)} m wide`}</title>
                  {line(r.carEnd, y, r.carEnd, y + r.gangwayWidth, { stroke: "#f6f9fd", strokeWidth: 0.08 })}
                  {line(x, y, x + 0.25, y)}
                  {line(x, y + r.gangwayWidth, x + 0.25, y + r.gangwayWidth)}
                </g>
              );
            })}
          {layout.doors.map((d, i) => (
            <g key={`door-${i}`} className='door'>
              {[0, c.width].map((y, side) => (
                <g key={side}>
                  {line(d.x, y, d.x + d.width, y, { stroke: "#f6f9fd", strokeWidth: 0.1 })}
                  {line(d.x, y, d.x + d.width, y, { strokeDasharray: ".1 .07", strokeWidth: 0.025 })}
                  {line(d.x, y + (side === 0 ? -0.12 : 0.12), d.x + d.width / 2, y + (side === 0 ? -0.12 : 0.12))}
                  {line(
                    d.x + d.width / 2,
                    y + (side === 0 ? -0.12 : 0.12),
                    d.x + d.width,
                    y + (side === 0 ? -0.12 : 0.12),
                  )}
                </g>
              ))}
            </g>
          ))}
          {text(c.length / 2, -0.3, `INTERIOR PLAN · ${fmt(c.length)} × ${fmt(c.width)} m`)}
        </g>
        {text(c.width / 2, bottom, "Cross section")}
        {text(topX + c.length / 2, bottom, `${c.doorCount} doors per side · ${fmt(c.doorWidth)} m opening`)}
      </svg>
    </div>
  );
}

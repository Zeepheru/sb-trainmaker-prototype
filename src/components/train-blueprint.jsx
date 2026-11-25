import { SquareUser } from "lucide-react";
import { useId } from "react";
import { GEOMETRY as A, DESIGN_PARAMETERS as P, wheelGeometry } from "../design-config.ts";
import { subtractRectangles } from "../model.ts";

const levelY = (level, width, hasUpper) => (hasUpper && level !== "upper" ? width + 0.9 : 0);
const FRONT_RAIL = { headWidth: 0.105, headHeight: 0.099, webWidth: 0.027, baseWidth: 0.225, baseHeight: 0.054, height: 0.27 };
const FRONT_VIEW_SCALE = 55; // CSS pixels per metre, including on smaller screens.
export function FrontView({ globals: g, layouts, diameter = 650, aisleError = false }) {
  // Set order, rather than editor selection, determines the solid body outline.
  // All heights are measured above rail; SVG coordinates increase downwards.
  const h = g.maxHeight;
  const gauge = g.gauge / 1000;
  const frontHeight = layouts[0].height;
  const underside = (g.uniformLowFloor ? g.lowerFloorHeight : g.midFloorHeight) - A.externalFloor;
  const lowestFloor = Math.min(
    underside,
    ...layouts.flatMap((layout) => layout.decks.map((deck) => deck.elevation - A.externalFloor)),
  );
  const tallestHeight = Math.max(...layouts.map((layout) => layout.height));
  const top = h - frontHeight;
  const bottom = h - underside;
  const dimensionY = h + 0.4;
  const left = (g.width - gauge) / 2,
    right = left + gauge;
  const wheel = wheelGeometry(diameter);
  const axleY = h - wheel.radius;
  const axleThickness = 0.15 * diameter / 1000;
  return (
    <svg
      className='front-view drawing'
      viewBox={`-.4 -.5 ${g.width + 0.8} ${h + 1.4}`}
      width={(g.width + 0.8) * FRONT_VIEW_SCALE}
      height={(h + 1.4) * FRONT_VIEW_SCALE}
      role='img'
      aria-label={`Set front view: ${g.width} m wide, front car ${frontHeight.toFixed(2)} m high, maximum height ${h.toFixed(2)} m, ${g.gauge} mm rail gauge`}
    >
      <line data-height-limit x1='0' x2={g.width} y1='0' y2='0' strokeDasharray='.025 .075' strokeLinecap='round' />
      <text x={g.width / 2} y={-0.16}>
        Max height {h.toFixed(2)} m
      </text>
      <rect data-front-body x='0' y={top} width={g.width} height={frontHeight - underside} fill='none' />
      {tallestHeight > frontHeight + 1e-6 && (
        <path
          data-upper-extension
          opacity='.35'
          fill='none'
          d={`M0 ${top} V${h - tallestHeight} H${g.width} V${top}`}
        />
      )}
      {lowestFloor < underside - 1e-6 && (
        <path
          data-lower-extension
          opacity='.35'
          fill='none'
          d={`M0 ${bottom} V${h - lowestFloor} H${g.width} V${bottom}`}
        />
      )}
      {g.uniformLowFloor && [0, 1].map(side => {
        const width = (g.width - gauge) / 2 + 0.2;
        const top = 1.1 * diameter / 1000;
        const housingHeight = aisleError ? top : Math.max(0, top - underside);
        return housingHeight > 0 && <rect key={side} data-wheel-housing data-invalid={aisleError}
          x={side === 0 ? 0 : g.width - width} y={h - top} width={width} height={housingHeight}
          fill='none' stroke={aisleError ? 'var(--diagram-error)' : 'currentColor'} strokeDasharray='.05 .05' />;
      })}
      {!g.uniformLowFloor && <rect
        data-wheel-axle
        x={left - wheel.treadWidth / 2}
        y={axleY - axleThickness / 2}
        width={gauge + wheel.treadWidth}
        height={axleThickness}
        fill='var(--diagram-occupied)'
      />}
      {[left - wheel.treadWidth, right].map((x, i) => (
        <g key={i}>
          {/* Gauge is measured between the inner head faces; the head tops stay at rail zero. */}
          <g data-rail transform={`translate(${i === 0 ? left - FRONT_RAIL.headWidth / 2 : right + FRONT_RAIL.headWidth / 2} ${h})`}>
            <path
              data-rail-profile
              fill='var(--diagram-occupied)'
              d={`M${-FRONT_RAIL.headWidth / 2} 0
                H${FRONT_RAIL.headWidth / 2} V${FRONT_RAIL.headHeight}
                H${FRONT_RAIL.webWidth / 2} V${FRONT_RAIL.height - FRONT_RAIL.baseHeight}
                L${FRONT_RAIL.baseWidth / 2} ${FRONT_RAIL.height}
                H${-FRONT_RAIL.baseWidth / 2}
                L${-FRONT_RAIL.webWidth / 2} ${FRONT_RAIL.height - FRONT_RAIL.baseHeight}
                V${FRONT_RAIL.headHeight}
                H${-FRONT_RAIL.headWidth / 2} Z`}
            />
          </g>
          <line
            data-rail-top
            x1={i === 0 ? left - FRONT_RAIL.headWidth : right}
            x2={i === 0 ? left : right + FRONT_RAIL.headWidth}
            y1={h}
            y2={h}
          />
          <polygon
            data-front-wheel
            data-wheel-outline
            points={[
              [i === 0 ? x : x + wheel.treadWidth, h - 2 * wheel.radius],
              [i === 0 ? left : right, h - 2 * wheel.radius],
              [i === 0 ? left + wheel.flangeWidth : right - wheel.flangeWidth, h - 2 * wheel.radius - wheel.flangeDepth],
              [i === 0 ? left + wheel.flangeWidth : right - wheel.flangeWidth, h + wheel.flangeDepth],
              [i === 0 ? left : right, h],
              [i === 0 ? x : x + wheel.treadWidth, h],
            ].map(point => point.join(",")).join(" ")}
            fill='var(--diagram-occupied)'
          />
        </g>
      ))}
      <g data-width-dimension>
        <line x1='0' x2={g.width} y1={dimensionY} y2={dimensionY} />
        <path
          fill='none'
          d={`M.12 ${dimensionY - 0.06} L0 ${dimensionY} L.12 ${dimensionY + 0.06}
          M${g.width - 0.12} ${dimensionY - 0.06} L${g.width} ${dimensionY} L${g.width - 0.12} ${dimensionY + 0.06}`}
        />
        <text x={g.width / 2} y={dimensionY + 0.28}>
          {g.width.toFixed(2)} m
        </text>
      </g>
    </svg>
  );
}

// Deck spans already use interior coordinates. Only physical body ends need
// wall caps; expanding every segment shifts floor transitions past the stairs.
function deckBounds(deck, length) {
  const start = deck.start <= A.wall + 1e-6 ? 0 : deck.start;
  const end = deck.end >= length - A.wall - 1e-6 ? length : deck.end;
  return { x: start, width: end - start };
}
function drawProfile(g, layout, reversed, envelopes = []) {
  const L = layout.physicalLength;
  const railInset = g.interCarGap / 2;
  return (
    <>
      <g transform={reversed ? `translate(${L} 0) scale(-1 1)` : undefined}>
        {layout.ends.filter((end) => end.gangway && railInset > 0).map((end) => {
          const deck = layout.decks.find((deck) =>
            deck.level === end.level &&
            (end.index === 0 ? deck.start <= A.wall + 1e-6 : deck.end >= L - A.wall - 1e-6),
          );
          const x = end.index === 0 ? -railInset : L;
          const y = layout.height - deck.elevation - deck.cabinHeight;
          return (
            <g key={end.index}>
              <rect
                data-side-gangway
                data-end={end.index}
                x={x}
                y={y}
                width={railInset}
                height={deck.cabinHeight}
                fill='var(--diagram-occupied)'
                stroke='none'
              />
              <path
                d={`M${x} ${y} h${railInset} M${x} ${y + deck.cabinHeight} h${railInset}`}
                fill='none'
              />
            </g>
          );
        })}
        <rect
          data-side-body
          x='0'
          y='0'
          width={L}
          height={layout.height - Math.min(...layout.decks.map((d) => d.elevation)) + A.externalFloor}
          fill='var(--diagram-bg)'
        />
        {layout.decks.map((deck) => (
          <g key={deck.id}>
            <rect
              x={deck.start}
              y={layout.height - deck.elevation - deck.cabinHeight}
              width={deck.end - deck.start}
              height={deck.cabinHeight}
              fill='var(--diagram-cabin)'
            />
            <line
              x1={deck.start}
              x2={deck.end}
              y1={layout.height - deck.elevation}
              y2={layout.height - deck.elevation}
            />
          </g>
        ))}
        {layout.doors.map((door, i) => {
          const deck = layout.decks.find((d) => d.id === door.deckId);
          return (
            <rect
              key={i}
              x={door.x}
              y={layout.height - deck.elevation - deck.cabinHeight}
              width={door.width}
              height={deck.cabinHeight}
              fill='var(--diagram-bg)'
              strokeDasharray='.08 .06'
            />
          );
        })}
        {layout.stairs.map((s, i) => {
          const deck = layout.decks.find(
            (d) => d.level === s.level && s.x >= d.start - 1e-6 && s.x + s.width <= d.end + 1e-6,
          );
          const front = s.turn && s.level === "upper" ? !s.front : s.front;
          return (
            <path
              key={i}
              d={`M ${s.x} ${layout.height - (front ? s.targetElevation : deck.elevation)} L ${s.x + s.width} ${layout.height - (front ? deck.elevation : s.targetElevation)}`}
              strokeWidth='.06'
            />
          );
        })}
        <line data-rail-top x1={-railInset} x2={L + railInset} y1={layout.height} y2={layout.height} />
        {envelopes.map((envelope, i) => <rect key={i} data-bogie-envelope data-invalid={envelope.invalid}
          x={envelope.x} y={layout.height - envelope.height} width={envelope.width} height={envelope.height}
          fill='none' stroke={envelope.invalid ? 'var(--diagram-error)' : 'currentColor'} strokeDasharray='.08 .06' />)}
      </g>
      <text x={L / 2} y={layout.height + 0.4}>
        {L.toFixed(2)} m body · {layout.height.toFixed(2)} m high
      </text>
    </>
  );
}
function drawTopDown({ g, layout, id, selected, onSection, onEnd, reversed, readOnly, envelopes }) {
  const L = layout.physicalLength,
    W = g.width;
  const hasUpper = layout.decks.some((d) => d.level === "upper");
  const hatch =
    0.2 - (0.1 * (g.standingDensity - P.standingDensity.min)) / (P.standingDensity.max - P.standingDensity.min);
  // Draw free space directly instead of relying on SVG mask repaint invalidation.
  const standing = Object.fromEntries(
    ["base", "upper"].map((level) => {
      const onLevel = (r) => (r.level === "upper") === (level === "upper");
      const floors = layout.decks.filter(onLevel).map((d) => ({
        x: d.start,
        y: A.wall,
        width: d.end - d.start,
        height: W - 2 * A.wall,
      }));
      const exclusions = [
        ...layout.blocked,
        ...layout.sections.flatMap((s) => s.occupied.map((r) => ({ ...r, level: s.level }))),
      ].filter(onLevel);
      return [level, subtractRectangles(floors, exclusions)];
    }),
  );
  const groupProps = (label, onClick, active) =>
    readOnly
      ? {}
      : {
          role: "button",
          tabIndex: 0,
          "aria-label": label,
          "aria-pressed": active,
          "data-section-selection": true,
          onClick,
          onKeyDown: (e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              onClick();
            }
          },
        };

  return (
    <>
      <defs>
        <pattern
          id={`${id}-hatch`}
          width={hatch}
          height={hatch}
          patternUnits='userSpaceOnUse'
          patternTransform='rotate(45)'
        >
          <line x1='0' x2='0' y1='0' y2={hatch} stroke='var(--diagram-hatch)' strokeWidth='.025' />
        </pattern>
      </defs>
      <g transform={reversed ? `translate(${L} 0) scale(-1 1)` : undefined}>
        {["base", ...(hasUpper ? ["upper"] : [])].map((level) => (
          <g key={level} transform={`translate(0 ${level === "base" && hasUpper ? W + 0.9 : 0})`}>
            {layout.decks
              .filter((d) => (d.level === "upper") === (level === "upper"))
              .map((d) => (
                <rect
                  key={d.id}
                  {...deckBounds(d, L)}
                  data-deck-outline={d.id}
                  data-level={d.level}
                  y='0'
                  height={W}
                  fill='var(--diagram-bg)'
                />
              ))}
            {g.showStanding && g.standingAllowed && (
              <path
                data-standing-level={level}
                d={standing[level].map((r) => `M ${r.x} ${r.y} h ${r.width} v ${r.height} h ${-r.width} Z`).join(" ")}
                fill={`url(#${id}-hatch)`}
                stroke='none'
                pointerEvents='none'
              />
            )}
          </g>
        ))}
        {layout.sections.map((s) => (
          <g
            key={s.key}
            transform={`translate(0 ${levelY(s.level, W, hasUpper)})`}
            className={`seating-section ${selected?.kind === "section" && selected.key === s.key ? "selected" : ""}`}
            {...groupProps(
              `${s.level} seating section, ${s.config.type}, ${s.seats.length} seats`,
              () => onSection(s.key),
              selected?.kind === "section" && selected.key === s.key,
            )}
          >
            <title>{`${s.level} deck · ${s.length.toFixed(2)} m · ${s.seats.length} seats`}</title>
            {s.hitAreas.map((r, i) => (
              <rect key={i} className='section-hit' {...r} />
            ))}
            <g className='seat-shapes'>
              {s.config.type === "occupied" &&
                s.occupied.map((r, i) => (
                  <g key={i}>
                    <rect {...r} fill='var(--diagram-occupied)' />
                    <path d={`M ${r.x} ${r.y} l ${r.width} ${r.height} m 0 ${-r.height} l ${-r.width} ${r.height}`} />
                  </g>
                ))}
              {s.seats.map((r, i) => (
                <g key={i}>
                  <rect x={r.x} y={r.y} width={r.width} height={r.height} fill='var(--diagram-seat)' />
                  {r.facing === "right" || r.facing === "left" ? (
                    <line
                      x1={r.facing === "right" ? r.x + 0.06 : r.x + r.width - 0.06}
                      x2={r.facing === "right" ? r.x + 0.06 : r.x + r.width - 0.06}
                      y1={r.y + 0.03}
                      y2={r.y + r.height - 0.03}
                      strokeWidth='.05'
                    />
                  ) : (
                    <line
                      x1={r.x + 0.03}
                      x2={r.x + r.width - 0.03}
                      y1={r.facing === "down" ? r.y + 0.06 : r.y + r.height - 0.06}
                      y2={r.facing === "down" ? r.y + 0.06 : r.y + r.height - 0.06}
                      strokeWidth='.05'
                    />
                  )}
                </g>
              ))}
            </g>
          </g>
        ))}
        {layout.ends.map((e) => (
          <g
            key={e.index}
            transform={`translate(0 ${levelY(e.level, W, hasUpper)})`}
            className={`seating-section ${selected?.kind === "end" && selected.index === e.index ? "selected" : ""}`}
            {...groupProps(
              `End ${e.index + 1}, ${e.config.kind}${e.config.driving ? ", driving end" : ""}`,
              () => onEnd(e.index),
              selected?.kind === "end" && selected.index === e.index,
            )}
          >
            {e.occupied.map((r, i) => (
              <rect key={i} {...r} fill={e.config.kind === "cab" ? "var(--diagram-cab)" : "var(--diagram-occupied)"} />
            ))}
            {e.config.driving && <path d={`M ${e.index === 0 ? 0.12 : L - 0.12} .1 v ${W - 0.2}`} strokeWidth='.09' />}
            <rect
              x={e.index === 0 ? A.wall : Math.min(e.x, L - A.wall - 0.14)}
              y={A.wall}
              width={Math.max(0.14, e.width)}
              height={W - 2 * A.wall}
              className='section-hit'
            />
            {e.gangway && (
              <g>
                <line
                  x1={e.index === 0 ? 0 : L}
                  x2={e.index === 0 ? 0 : L}
                  y1={(W - g.gangwayWidth) / 2}
                  y2={(W + g.gangwayWidth) / 2}
                  stroke='var(--diagram-bg)'
                  strokeWidth='.09'
                />
                {[-1, 1].map((side) => (
                  <line
                    key={side}
                    data-top-gangway
                    x1={e.index === 0 ? -g.interCarGap / 2 : L}
                    x2={e.index === 0 ? 0 : L + g.interCarGap / 2}
                    y1={(W + side * g.gangwayWidth) / 2}
                    y2={(W + side * g.gangwayWidth) / 2}
                  />
                ))}
              </g>
            )}
            {e.errors.length > 0 && <rect data-cab-error
              x={e.x} y={e.y} width={Math.max(0.14, e.width)} height={e.height}
              fill='var(--diagram-error)' fillOpacity={0.22}
              stroke='var(--diagram-error)' strokeWidth={0.05} pointerEvents='none'>
              <title>{e.errors.join(" ")}</title>
            </rect>}
            {e.config.kind === "cab" && e.occupied.map((r, i) => {
              const size = Math.min(0.45, r.width * 0.65, r.height * 0.65);
              return <SquareUser key={`cab-${i}`} data-cab-icon aria-hidden='true' pointerEvents='none'
                x={r.x + (r.width - size) / 2} y={r.y + (r.height - size) / 2}
                width={size} height={size} strokeWidth={1.5} fill='none' />;
            })}
          </g>
        ))}
        {layout.blocked
          .filter(
            (r) =>
              !layout.ends.some(
                (e) => e.level === r.level && Math.abs(e.x - r.x) < 1e-6 && Math.abs(e.width - r.width) < 1e-6,
              ),
          )
          .map((r, i) => (
            <rect
              key={i}
              x={r.x}
              y={r.y + levelY(r.level, W, hasUpper)}
              width={r.width}
              height={r.height}
              fill='var(--diagram-occupied)'
              pointerEvents='none'
            />
          ))}
        {layout.stairs.map((s, i) => (
          <g
            key={i}
            transform={`translate(${s.x} ${s.y + levelY(s.level, W, hasUpper)})`}
            aria-label={`${s.up ? "Up" : "Down"} stairs`}
            role='img'
          >
            <rect width={s.width} height={s.height} fill='var(--diagram-stair)' />
            {Array.from({ length: Math.max(2, Math.ceil(s.width / 0.22)) }, (_, j) => (
              <line
                key={j}
                x1={((j + 0.5) * s.width) / Math.ceil(s.width / 0.22)}
                x2={((j + 0.5) * s.width) / Math.ceil(s.width / 0.22)}
                y1='0'
                y2={s.height}
              />
            ))}
            <path
              d={`M .1 ${s.height / 2} H ${s.width - 0.1}`}
              fill='none'
              strokeWidth='.05'
            />
          </g>
        ))}
        {layout.doors.map((d, i) => (
          <g key={i} transform={`translate(0 ${levelY(d.level, W, hasUpper)})`}>
            {[0, W].map((y) => (
              <line key={y} x1={d.x} x2={d.x + d.width} y1={y} y2={y} stroke='var(--diagram-bg)' strokeWidth='.12' />
            ))}
            {[0, W].map((y) => (
              <line key={y} x1={d.x} x2={d.x + d.width} y1={y} y2={y} strokeDasharray='.1 .07' />
            ))}
          </g>
        ))}
        {envelopes.filter(envelope => envelope.invalid).flatMap((envelope, i) => {
          const housingWidth = (W - g.gauge / 1000) / 2 + 0.2;
          const bands = g.uniformLowFloor
            ? [{ y: 0, height: housingWidth }, { y: W - housingWidth, height: housingWidth }]
            : [{ y: 0, height: W }];
          return bands.map((band, side) => <rect key={`bogie-${i}-${side}`} data-bogie-footprint data-invalid
            x={envelope.x} y={band.y + (hasUpper ? W + 0.9 : 0)}
            width={envelope.width} height={band.height}
            fill='none' stroke='var(--diagram-error)' strokeDasharray='.08 .06' pointerEvents='none' />);
        })}
      </g>
      {hasUpper && (
        <g>
          <text x={L / 2} y={-0.15}>
            Upper deck
          </text>
          <text x={L / 2} y={W + 0.65}>
            {layout.decks.some((d) => d.level === "mid") ? "Lower / mid deck" : "Lower deck"}
          </text>
        </g>
      )}
    </>
  );
}

export function TrainBlueprint({
  globals: g,
  layout,
  selected,
  onSection,
  onEnd,
  view = "top-down",
  reversed = false,
  readOnly = false,
  setFrame,
  bogieEnvelopes = [],
  topDownBogieEnvelopes = bogieEnvelopes,
}) {
  const id = useId().replace(/:/g, "");
  const L = layout.physicalLength,
    W = g.width;
  const hasUpper = layout.decks.some((d) => d.level === "upper");
  const planHeight = (setFrame?.hasUpper ?? hasUpper) ? 2 * W + 0.9 : W;
  const profileHeight = (setFrame?.profileHeight ?? layout.height) + 0.6;
  const bodyOffset = setFrame ? g.interCarGap / 2 : 0;
  const horizontalPadding = Math.max(0.45, g.interCarGap / 2);
  const profileOffset = setFrame ? setFrame.profileHeight - layout.height : 0;
  // Single-deck plans occupy the lower row when shown beside double-deck cars.
  const lowerRowOffset = setFrame?.hasUpper && !hasUpper ? W + 0.9 : 0;
  const planOffset = view === "both" ? profileHeight + 0.7 : 0;
  const height = view === "side-on" ? profileHeight : planOffset + planHeight;
  const label =
    view === "side-on"
      ? "Car side profile with floor elevations and doors"
      : view === "both"
        ? "Car interior: side-on and top-down"
        : "Car interior plan";
  return (
    <div className='blueprint-scroll'>
      <svg
        className={`train-plan drawing ${view === "side-on" ? "profile-plan" : view === "both" ? "both-plan" : ""}`}
        viewBox={setFrame
          ? `0 -.45 ${L + g.interCarGap} ${height + 0.9}`
          : `${-horizontalPadding} -.45 ${L + 2 * horizontalPadding} ${height + 0.9}`}
        data-set-diagram={setFrame ? true : undefined}
        role={view === "side-on" ? "img" : "group"}
        aria-label={label}
        data-interior-view={view}
      >
        {view !== "top-down" && (
          <g
            data-view='side-on'
            transform={setFrame ? `translate(${bodyOffset} ${profileOffset})` : undefined}
            role={view === "both" ? "img" : undefined}
            aria-label={view === "both" ? "Car side profile with floor elevations and doors" : undefined}
          >
            {drawProfile(g, layout, reversed, bogieEnvelopes)}
          </g>
        )}
        {view !== "side-on" && (
          <g
            transform={`translate(${bodyOffset} ${planOffset + lowerRowOffset})`}
            data-view='top-down'
            role={view === "both" ? "group" : undefined}
            aria-label={view === "both" ? "Car interior plan" : undefined}
          >
            {drawTopDown({ g, layout, id, selected, onSection, onEnd, reversed, readOnly, envelopes: topDownBogieEnvelopes })}
          </g>
        )}
      </svg>
    </div>
  );
}

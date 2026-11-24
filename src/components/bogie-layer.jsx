import { useEffect, useState } from "react";

export function BogieGlyph({ bogie, config, rail }) {
  const D = config.diameter / 1000, base = bogie.axles === 2 ? config.wheelbase : 0;
  const centers = bogie.axles === 2 ? [-base / 2, base / 2] : [0];
  const invalid = bogie.errors.length > 0;
  // Reference art is defined in wheel-diameter units. Only the center span stretches.
  return <g data-bogie={bogie.id} data-invalid={invalid}
    transform={`translate(${bogie.x} ${rail - D})`}
    style={{ color: invalid ? 'var(--diagram-error)' : 'var(--diagram-line)' }}>
    <title>{bogie.id}{invalid ? `: ${bogie.errors.join(' ')}` : ''}</title>
    {centers.map(x => <g key={x}>
      <circle data-wheel-core cx={x} cy={D / 2} r={D / 2} fill='var(--diagram-bg)' />
      <circle cx={x} cy={D / 2} r={0.4 * D} fill='none' />
      <rect x={x - 0.15 * D} y={0.35 * D} width={0.3 * D} height={0.3 * D} fill='var(--diagram-occupied)' />
    </g>)}
    {bogie.axles === 2 && <>
      <path fill='var(--diagram-occupied)' d={`M${-base / 2 - 0.5 * D} ${0.1 * D}
        h${0.9 * D} l${0.3 * D} ${0.2 * D} H${base / 2 - 0.7 * D}
        l${0.3 * D} ${-0.2 * D} h${0.9 * D} v${0.2 * D} h${-0.8 * D}
        l${-0.4 * D} ${0.3 * D} H${-base / 2 + 0.7 * D} l${-0.4 * D} ${-0.3 * D}
        h${-0.8 * D} Z`} />
    </>}
  </g>;
}
export function SetBogieLayer({ navigator, report, config, rail, view, fitAll }) {
  const [bounds, setBounds] = useState(null);
  // The parent navigator ref is attached after child layout effects on mount.
  // Subscribe after the commit so the initial measurement has its DOM element.
  useEffect(() => {
    const element = navigator.current;
    if (!element || view === 'top-down' || view === 'simplified') return;
    const measure = () => {
      const svgs = element.querySelectorAll('[data-set-diagram]');
      if (!svgs.length) return;
      const first = svgs[0].getBoundingClientRect(), last = svgs[svgs.length - 1].getBoundingClientRect();
      const parent = element.getBoundingClientRect();
      const next = { left: first.left - parent.left + element.scrollLeft,
        top: first.top - parent.top + element.scrollTop, width: last.right - first.left,
        height: first.height, worldHeight: svgs[0].viewBox.baseVal.height };
      setBounds(old => old && Object.keys(next).every(k => Math.abs(old[k] - next[k]) < 0.01) ? old : next);
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    element.querySelectorAll('[data-set-diagram]').forEach(svg => observer.observe(svg));
    return () => observer.disconnect();
  }, [navigator, report, view, fitAll]);
  if (!bounds || view === 'top-down' || view === 'simplified') return null;
  return <svg className='set-bogie-layer drawing' aria-label='Set bogies' role='img'
    viewBox={`0 -.45 ${report.length} ${bounds.worldHeight}`}
    preserveAspectRatio='none' style={{ left: bounds.left, top: bounds.top, width: bounds.width, height: bounds.height }}>
    {report.bogies.map(bogie => <BogieGlyph key={bogie.id} bogie={bogie} config={config} rail={rail} />)}
  </svg>;
}

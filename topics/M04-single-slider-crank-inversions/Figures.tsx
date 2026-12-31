// M04 figures for the written sections. Original line drawings made in code: every pin position is the M04 model's pose of the example
// linkage (through content.ts), drawn to scale (1.25 or 1.5 units to the millimetre). Nothing is solved here and no file is copied from any source.
// Colours are the shared role tokens, so both themes work. Letters are 15 units high in a 320 unit frame shown at most 400 px wide,
// which keeps them at 12 px or more down to a 264 px column.
import type { ReactNode } from 'react';
import { ends, position } from './content';
import { EXAMPLE } from './lesson';
import { f } from '../../src/shared/learning/authoring';

const S = 1.25, FONT = 15, WALL = 19, HEAD = 232, MOUTH = 85, BLOCK = { w: 34, h: 32 };
/** Scale and cylinder of the closer view used for the two right triangles: the cylinder is cut short on the right so that the crank can be drawn larger. */
const CLOSE = { s: 1.5, mouth: 150, right: 258 } as const;
type P = readonly [number, number];
const label = (p: P, text: string, anchor: 'start' | 'middle' | 'end' = 'middle', bold = true): ReactNode =>
  <text x={p[0]} y={p[1]} textAnchor={anchor} fontSize={FONT} fontWeight={bold ? 700 : 500} fill="var(--text)">{text}</text>;
/** A symbol (r, l, x, θ), set in italics as in the equations. */
const symbol = (p: P, text: string): ReactNode => <text x={p[0]} y={p[1]} textAnchor="middle" fontSize={FONT} fontStyle="italic" fontWeight={600} fill="var(--text)">{text}</text>;

/** One pose on the row whose line of stroke is at height y0 (SVG units, y down). The rod is drawn thinner than the crank so that both show when they overlap. */
function Pose({ deg, y0, close = false }: { deg: number; y0: number; close?: boolean }) {
  const s = close ? CLOSE.s : S, p = position(EXAMPLE.r, EXAMPLE.l, deg), A: P = [p.A[0] * s, y0 - p.A[1] * s], B: P = [p.x * s, y0];
  const walls = close ? `M${CLOSE.mouth} ${y0 - WALL}H${CLOSE.right}M${CLOSE.mouth} ${y0 + WALL}H${CLOSE.right}` : `M${MOUTH} ${y0 - WALL}H${HEAD}V${y0 + WALL}H${MOUTH}`;
  return <g>
    <line x1={-56} y1={y0} x2={HEAD + 26} y2={y0} stroke="var(--muted)" strokeWidth={1} strokeDasharray="10 4 2 4" />
    <path d={walls} fill="none" stroke="var(--ground)" strokeWidth={4} strokeLinejoin="round" />
    <path d={`M-9 ${y0 + 18}L0 ${y0}L9 ${y0 + 18}ZM-15 ${y0 + 18}H15`} fill="var(--surface)" stroke="var(--ground)" strokeWidth={2.5} strokeLinejoin="round" />
    <rect x={B[0] - BLOCK.w / 2} y={y0 - BLOCK.h / 2} width={BLOCK.w} height={BLOCK.h} rx={3} fill="var(--output)" />
    <line x1={0} y1={y0} x2={A[0]} y2={A[1]} stroke="var(--moving)" strokeWidth={9} strokeLinecap="round" />
    <line x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke="var(--coupler)" strokeWidth={5} strokeLinecap="round" />
    {[[0, y0] as P, A, B].map((q, i) => <circle key={i} cx={q[0]} cy={q[1]} r={4.5} fill="var(--surface)" stroke="var(--text)" strokeWidth={1.75} />)}
  </g>;
}
const Key = () => <ul className="sc-key" aria-label="Key">
  <li><i className="key-ground" aria-hidden="true" />Frame and cylinder (fixed)</li><li><i className="key-in" aria-hidden="true" />Crank OA</li>
  <li><i className="key-co" aria-hidden="true" />Rod AB</li><li><i className="key-out" aria-hidden="true" />Piston</li>
</ul>;
/** A dimension line with end ticks along the row at height y, from x0 to x1. */
const dimension = (x0: number, x1: number, y: number, colour = 'var(--text)', width = 1.5): ReactNode =>
  <path d={`M${x0} ${y}H${x1}M${x0} ${y - 6}V${y + 6}M${x1} ${y - 6}V${y + 6}`} fill="none" stroke={colour} strokeWidth={width} />;

/** The slider-crank at the example angle. `parts` names the pins; `triangles` adds the perpendicular AC, the crank angle and the distance x. */
export function LinkageFigure({ mode }: { mode: 'parts' | 'triangles' }) {
  const triangles = mode === 'triangles', s = triangles ? CLOSE.s : S;
  const p = position(EXAMPLE.r, EXAMPLE.l, EXAMPLE.deg), A: P = [p.A[0] * s, -p.A[1] * s], B: P = [p.x * s, 0], t = EXAMPLE.deg * Math.PI / 180, r = EXAMPLE.r * s;
  const alt = triangles
    ? `Slider-crank with the crank at ${EXAMPLE.deg} degrees. A perpendicular from the crank pin A meets the line of stroke at C. The distance x runs from the crank pivot O to the piston pin B.`
    : 'Slider-crank: the crank OA turns about the fixed pivot O, the rod AB joins the crank pin A to the piston pin B, and the piston slides in the fixed cylinder.';
  return <figure className="sc-figure" data-testid={`sc-figure-${mode}`}>
    <svg viewBox={triangles ? '-62 -62 320 126' : '-56 -56 320 118'} role="img" aria-label={alt}>
      <circle cx={0} cy={0} r={r} fill="none" stroke="var(--grid)" strokeWidth={1.5} strokeDasharray="4 4" />
      <Pose deg={EXAMPLE.deg} y0={0} close={triangles} />
      {triangles ? <>
        <path d={`M${A[0]} ${A[1]}V0M${A[0] - 6} 0V-6H${A[0]}`} fill="none" stroke="var(--text)" strokeWidth={1.5} strokeDasharray="4 3" />
        <path d={`M18 0A18 18 0 0 0 ${18 * Math.cos(t)} ${-18 * Math.sin(t)}`} fill="none" stroke="var(--text)" strokeWidth={1.5} />
        {symbol([30 * Math.cos(t / 2), -30 * Math.sin(t / 2) + 5], 'θ')}
        {label([A[0], 18], 'C')}
        {symbol([A[0] / 2 - 14 * Math.sin(t), A[1] / 2 - 14 * Math.cos(t) + 5], 'r')}
        {symbol([(A[0] + B[0]) / 2, A[1] / 2 - 12], 'l')}
        {dimension(0, B[0], 38)}
        {symbol([B[0] / 2, 56], 'x')}
      </> : null}
      {label([-9, -8], 'O', 'end')}{label([A[0] - 3, A[1] - 10], 'A')}{label([B[0], -25], 'B')}
    </svg>
    <Key />
    <figcaption>{triangles ? 'C is the foot of the perpendicular from A to the line of stroke. Then x = OC + CB. The cylinder is cut short on the right.' : 'The dashed circle is the path of the crank pin A. The long-dashed line is the line of stroke, the straight path of the piston pin B.'}</figcaption>
  </figure>;
}

/** The two dead centres, one above the other on the same scale, with the stroke between them. */
export function EndsFigure() {
  const e = ends(EXAMPLE.r, EXAMPLE.l), far = e.far * S, near = e.near * S, r = EXAMPLE.r * S, ROW = 118;
  return <figure className="sc-figure" data-testid="sc-figure-ends">
    <svg viewBox="-56 -50 320 228" role="img"
      aria-label={`The two dead centres of a slider-crank with a ${EXAMPLE.r} mm crank and a ${EXAMPLE.l} mm rod. At 0 degrees crank and rod are stretched out and the piston pin is ${f(e.far, 0)} mm from the crank pivot. At 180 degrees the rod lies back over the crank and the piston pin is ${f(e.near, 0)} mm from it. The stroke is ${f(e.stroke, 0)} mm.`}>
      <path d={`M${far} 0V${ROW + 34}M${near} ${-WALL}V${ROW + 34}`} fill="none" stroke="var(--text)" strokeWidth={1} strokeDasharray="3 3" />
      <Pose deg={0} y0={0} /><Pose deg={180} y0={ROW} />
      {label([-50, -30], 'θ = 0°', 'start', false)}{label([0, -10], 'O')}{label([r, -10], 'A')}{label([far, -25], 'B')}
      {dimension(0, far, 34)}{label([near / 2, 51], `${f(e.far, 0)} mm`, 'middle', false)}
      {label([-50, ROW - 30], 'θ = 180°', 'start', false)}{label([0, ROW - 10], 'O')}{label([-r, ROW - 10], 'A')}{label([near + 6, ROW - 25], 'B', 'start')}
      {dimension(0, near, ROW + 34)}{label([near / 2, ROW + 51], `${f(e.near, 0)} mm`, 'middle', false)}
      {dimension(near, far, ROW + 34, 'var(--success)', 4)}{label([near + 8, ROW + 51], `Stroke ${f(e.stroke, 0)} mm`, 'start', false)}
    </svg>
    <Key />
    <figcaption>Top: the extended dead centre. Bottom: the folded dead centre. Both are drawn to the same scale.</figcaption>
  </figure>;
}

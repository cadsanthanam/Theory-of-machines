// The drawn rig of V05: two blocks on one straight guide with their springs, or a machine on its mounts (drawn sideways) with a small
// mass on a spring. Drawing only: the displacements are passed in, and nothing here computes a motion. Labels keep their size on screen:
// `u` is stage units per screen pixel.

import { useRef } from 'react';
import type { PointerEvent } from 'react';

export const RIG_W = 320, RIG_H = 118;
/** Stage units for a millimetre of displacement, the same for every case. */
export const PER_MM = 1.2;
export const REST_1 = 104, REST_2 = 216;
const WALL_L = 14, WALL_R = 306, TOP = 52, BOTTOM = 86, AXIS = 69, ARROW_Y = 40, FORCE_Y = 11, FORCE_LEN = 30;

function coil(a: number, b: number): string {
  const lead = 4, turns = 6, step = (b - a - 2 * lead) / (2 * turns);
  let d = `M${a.toFixed(2)} ${AXIS}H${(a + lead).toFixed(2)}`;
  for (let i = 0; i < 2 * turns; i++) d += `L${(a + lead + step * (i + 0.5)).toFixed(2)} ${AXIS + (i % 2 ? 9 : -9)}`;
  return d + `L${(b - lead).toFixed(2)} ${AXIS}H${b.toFixed(2)}`;
}
function Arrow({ from, to, y, colour, name }: { from: number; to: number; y: number; colour: string; name: string }) {
  const head = Math.min(8, Math.abs(to - from)) * (from < to ? -1 : 1);
  return <g data-arrow={name} stroke={colour} strokeWidth={2.5} fill="none"><line x1={from} x2={to} y1={y} y2={y} /><path d={`M${to + head} ${y - 5}L${to} ${y}L${to + head} ${y + 5}`} /></g>;
}
function Wall({ x, side }: { x: number; side: 1 | -1 }) {
  return <g stroke="var(--ground)" data-wall="true">
    <line x1={x} x2={x} y1={TOP - 6} y2={BOTTOM} strokeWidth={3} />
    {[0, 1, 2, 3].map((i) => <line key={i} x1={x} x2={x - 8 * side} y1={TOP + 10 * i - 4} y2={TOP + 10 * i + 4} strokeWidth={1.5} />)}
  </g>;
}

export interface RigProps {
  readonly u: number;
  /** Displacement of each block from its rest place, to the right positive. */
  readonly x1Mm: number;
  readonly x2Mm: number;
  /** The figure under each block, or none. */
  readonly masses?: readonly [string, string] | undefined;
  /** The figure above each spring, or none. A spring to the right wall exists only when `walls` is 2. */
  readonly springs?: { readonly left?: string | undefined; readonly middle?: string | undefined; readonly right?: string | undefined } | undefined;
  readonly walls?: 1 | 2 | undefined;
  /** The second block drawn smaller: the small mass on the machine. */
  readonly small?: boolean | undefined;
  /** The shaking force on the first block as a fraction of its size, to the right positive. */
  readonly force?: number | undefined;
  /** The place on the middle spring that stays still, as a fraction of its length from the first block. */
  readonly node?: number | undefined;
  /** Name the two displacements x₁ and x₂. */
  readonly named?: boolean | undefined;
  /** Dragging the first block along the guide: called with the pull in whole millimetres, from 1 to 10. */
  readonly onDrag?: ((mm: number) => void) | undefined;
  /** Called when a drag begins. */
  readonly onGrab?: (() => void) | undefined;
}
/** The part of the drawing that takes a drag of the first block. */
function DragArea({ x1Mm, onDrag, onGrab }: { x1Mm: number; onDrag: (mm: number) => void; onGrab?: (() => void) | undefined }) {
  const grab = useRef<number | null>(null);
  const mmAt = (e: PointerEvent<SVGElement>) => {
    // The picture fills the box inside the drawing's CSS border, so the border is not part of its width.
    const svg = e.currentTarget.ownerSVGElement!, box = svg.getBoundingClientRect(), css = getComputedStyle(svg);
    const edge = parseFloat(css.borderLeftWidth) || 0, width = box.width - edge - (parseFloat(css.borderRightWidth) || 0);
    return ((e.clientX - box.left - edge) * (RIG_W / (width > 0 ? width : RIG_W)) - REST_1) / PER_MM;
  };
  return <rect className="v05-hit" data-testid="v05-drag" x={REST_1 + PER_MM * x1Mm - 26} y={ARROW_Y - 6} width={52} height={BOTTOM + 4 - (ARROW_Y - 6)}
    onPointerDown={(e) => { e.preventDefault(); e.currentTarget.setPointerCapture?.(e.pointerId); grab.current = mmAt(e) - x1Mm; onGrab?.(); }}
    onPointerMove={(e) => { if (grab.current !== null) onDrag(Math.max(1, Math.min(10, Math.round(mmAt(e) - grab.current)))); }}
    onPointerUp={() => { grab.current = null; }} onPointerCancel={() => { grab.current = null; }} />;
}
export function Rig({ u, x1Mm, x2Mm, masses, springs = {}, walls = 2, small, force, node, named, onDrag, onGrab }: RigProps) {
  const size = 14 * u, half1 = 26, half2 = small ? 19 : 26;
  const c1 = REST_1 + PER_MM * x1Mm, c2 = REST_2 + PER_MM * x2Mm;
  const middle = { fontSize: size, textAnchor: 'middle' } as const;
  // The mark of the rest place is drawn first, so that the block covers it.
  const block = (c: number, half: number, rest: number, n: 1 | 2) => <g data-block={n}>
    <line x1={rest} x2={rest} y1={ARROW_Y - 6} y2={BOTTOM + 4} stroke="var(--muted)" strokeWidth={1.2} strokeDasharray="4 4" />
    <rect x={c - half} y={TOP + (half < 20 ? 6 : 0)} width={2 * half} height={BOTTOM - TOP - (half < 20 ? 6 : 0)} rx={4} fill={n === 1 ? 'var(--accent-soft)' : 'var(--stage)'} stroke={n === 1 ? 'var(--moving)' : 'var(--output)'} strokeWidth={2.5} />
    <text x={c} y={AXIS + size * 0.35 + (half < 20 ? 3 : 0)} {...middle} data-label={'number' + n}>{n}</text>
  </g>;
  const reach = (c: number, rest: number) => (Math.abs(c - rest) >= 1.5 ? c : named ? rest + 18 : null);
  const a1 = reach(c1, REST_1), a2 = reach(c2, REST_2);
  return <g data-rig="true">
    <line x1={WALL_L} x2={WALL_R} y1={BOTTOM + 1} y2={BOTTOM + 1} stroke="var(--ground)" strokeWidth={2} />
    <Wall x={WALL_L} side={1} />
    {walls === 2 ? <Wall x={WALL_R} side={-1} /> : null}
    <path d={coil(WALL_L, c1 - half1)} fill="none" stroke="var(--coupler)" strokeWidth={2.5} strokeLinejoin="round" data-spring="left" />
    <path d={coil(c1 + half1, c2 - half2)} fill="none" stroke="var(--coupler)" strokeWidth={2.5} strokeLinejoin="round" data-spring="middle" />
    {walls === 2 ? <path d={coil(c2 + half2, WALL_R)} fill="none" stroke="var(--coupler)" strokeWidth={2.5} strokeLinejoin="round" data-spring="right" /> : null}
    {block(c1, half1, REST_1, 1)}
    {block(c2, half2, REST_2, 2)}
    {node !== undefined ? <circle cx={c1 + half1 + node * (c2 - half2 - c1 - half1)} cy={AXIS} r={4.5} fill="var(--marker)" stroke="var(--stage)" strokeWidth={1.5} data-node="true" /> : null}
    {a1 !== null ? <Arrow name="x1" from={REST_1} to={a1} y={ARROW_Y} colour="var(--moving)" /> : null}
    {a2 !== null ? <Arrow name="x2" from={REST_2} to={a2} y={ARROW_Y} colour="var(--output)" /> : null}
    {named ? <><text x={REST_1} y={28} {...middle} data-label="x1">x₁</text><text x={REST_2} y={28} {...middle} data-label="x2">x₂</text></> : null}
    {force !== undefined ? <>
      {Math.abs(force * FORCE_LEN) >= 1.5 ? <g data-force={force.toFixed(3)}><Arrow name="force" from={c1} to={c1 + FORCE_LEN * force} y={FORCE_Y} colour="var(--marker)" /></g> : null}
      <text x={44} y={FORCE_Y + size * 0.3} {...middle} data-label="force">force</text>
    </> : null}
    {springs.left ? <text x={46} y={47} {...middle} data-label="left">{springs.left}</text> : null}
    {springs.middle ? <text x={160} y={47} {...middle} data-label="middle">{springs.middle}</text> : null}
    {springs.right ? <text x={274} y={47} {...middle} data-label="right">{springs.right}</text> : null}
    {masses ? <><text x={REST_1} y={107} {...middle} data-label="mass1">{masses[0]}</text><text x={REST_2} y={107} {...middle} data-label="mass2">{masses[1]}</text></> : null}
    {onDrag ? <DragArea x1Mm={x1Mm} onDrag={onDrag} onGrab={onGrab} /> : null}
  </g>;
}

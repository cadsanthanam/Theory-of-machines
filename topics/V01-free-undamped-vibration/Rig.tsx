// The drawn rig of V01 (wall, coil spring, block on a guide) and the two energy bars. Drawing only: the position of the block is passed in,
// already in millimetres, and nothing here computes a motion. Labels keep their size on screen: `u` is stage units per screen pixel.
import type { PointerEvent } from 'react';
import { useRef } from 'react';

/** The stage in its own units. The rest position is at REST, one millimetre of travel is PER_MM units. */
export const RIG_W = 370, RIG_H = 160, REST = 220, PER_MM = 3;
const WALL = 20, HALF = 44, TOP = 60, FLOOR = 112, COIL_Y = 86, COILS = 8;

/** A coil from x = a to x = b. The number of turns is a picture, not a claim about the spring. */
export function coil(a: number, b: number, y: number, turns = COILS, amp = 10): string {
  const lead = 8, step = (b - a - 2 * lead) / (2 * turns);
  let d = `M${a} ${y}H${a + lead}`;
  for (let i = 0; i < 2 * turns; i++) d += `L${(a + lead + step * (i + 0.5)).toFixed(2)} ${y + (i % 2 ? amp : -amp)}`;
  return d + `L${b - lead} ${y}H${b}`;
}
function Arrow({ from, to, y, colour }: { from: number; to: number; y: number; colour: string }) {
  const back = from < to ? -9 : 9;
  return <g stroke={colour} strokeWidth={2.5} fill="none"><line x1={from} x2={to} y1={y} y2={y} /><path d={`M${to + back} ${y - 5}L${to} ${y}L${to + back} ${y + 5}`} /></g>;
}

export interface RigProps {
  readonly xMm: number;
  readonly mass: string;
  readonly spring: string;
  readonly u: number;
  /** A force or velocity arrow above the block, pointing left or right, with its label. */
  readonly arrow?: { readonly way: -1 | 1; readonly label: string } | undefined;
}
export function Rig({ xMm, mass, spring, u, arrow }: RigProps) {
  const cx = REST + PER_MM * xMm, size = 14 * u, text = { fontSize: size, textAnchor: 'middle' } as const;
  return <g data-rig="true">
    <line x1={WALL} x2={WALL} y1={44} y2={FLOOR} stroke="var(--ground)" strokeWidth={3} />
    {[50, 62, 74, 86, 98, 110].map((y) => <line key={y} x1={WALL} x2={WALL - 10} y1={y} y2={y + 8} stroke="var(--ground)" strokeWidth={1.5} />)}
    <line x1={WALL} x2={RIG_W - 6} y1={FLOOR} y2={FLOOR} stroke="var(--ground)" strokeWidth={3} />
    <line x1={REST} x2={REST} y1={46} y2={126} stroke="var(--muted)" strokeWidth={1.5} strokeDasharray="5 4" />
    <path d={coil(WALL, cx - HALF, COIL_Y)} fill="none" stroke="var(--coupler)" strokeWidth={2.5} strokeLinejoin="round" data-spring="true" />
    <rect x={cx - HALF} y={TOP} width={2 * HALF} height={FLOOR - TOP - 1.5} rx={4} fill="var(--accent-soft)" stroke="var(--moving)" strokeWidth={2.5} data-block="true" />
    <text x={cx} y={TOP + 4 + size} {...text} data-label="mass">{mass}</text>
    <circle cx={cx} cy={98} r={5} fill="var(--marker)" stroke="var(--stage)" strokeWidth={1.5} data-dot="true" />
    <text x={WALL + 4} y={16 + size * 0.6} fontSize={size} data-label="spring">{spring}</text>
    <text x={REST} y={130 + size} {...text} data-label="rest">rest</text>
    <Arrow from={REST + 28} to={REST + 86} y={138} colour="var(--text)" />
    <text x={REST + 94} y={138 + size * 0.35} fontSize={size} data-label="plus">+x</text>
    {arrow ? <g data-force={arrow.way}>
      <Arrow from={cx - 26 * arrow.way} to={cx + 26 * arrow.way} y={48} colour="var(--output)" />
      <text x={cx} y={40} {...text} data-label="arrow">{arrow.label}</text>
    </g> : null}
  </g>;
}

/** Dragging the block along the guide, in whole millimetres. The range slider beside the stage does the same from the keyboard. */
export function useBlockDrag(xMm: number, limitMm: number, onPull: (mm: number) => void) {
  const grab = useRef<number | null>(null);
  const mmAt = (e: PointerEvent<SVGElement>) => {
    // The picture fills the box inside the drawing's CSS border, so the border is not part of its width.
    const svg = e.currentTarget.ownerSVGElement!, box = svg.getBoundingClientRect(), css = getComputedStyle(svg);
    const edge = parseFloat(css.borderLeftWidth) || 0, width = box.width - edge - (parseFloat(css.borderRightWidth) || 0);
    return ((e.clientX - box.left - edge) * (RIG_W / (width > 0 ? width : RIG_W)) - REST) / PER_MM;
  };
  return {
    onPointerDown: (e: PointerEvent<SVGRectElement>) => { e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); grab.current = mmAt(e) - xMm; }, // or WebKit selects text and the next drag fails
    onPointerMove: (e: PointerEvent<SVGRectElement>) => { if (grab.current !== null) onPull(Math.max(-limitMm, Math.min(limitMm, Math.round(mmAt(e) - grab.current)))); },
    onPointerUp: () => { grab.current = null; },
    onPointerCancel: () => { grab.current = null; },
  };
}
export function DragArea({ xMm, limitMm, onPull }: { xMm: number; limitMm: number; onPull: (mm: number) => void }) {
  const drag = useBlockDrag(xMm, limitMm, onPull);
  return <rect className="v01-hit" data-testid="v01-drag" x={REST + PER_MM * xMm - HALF} y={TOP} width={2 * HALF} height={FLOOR - TOP} {...drag} />;
}

export const BARS_W = 300, BARS_H = 190;
/** Two bars, spring and moving block, and the line of their total, on a fixed scale. With no values the bars are empty. */
export function EnergyBars({ energies, scaleJ, u, text }: { energies: { spring: number; motion: number; total: number } | null; scaleJ: number; u: number; text: (j: number) => string }) {
  const floor = 150, top = 30, y = (j: number) => floor - ((floor - top) * j) / scaleJ, size = 13 * u;
  const bars = [['Spring', 80, energies?.spring, 'var(--coupler)'], ['Moving block', 210, energies?.motion, 'var(--moving)']] as const;
  return <g data-bars="true">
    <line x1={20} x2={BARS_W - 8} y1={floor} y2={floor} stroke="var(--muted)" strokeWidth={1.5} />
    <text x={4} y={14 + size * 0.3} fontSize={size}>Energy, full height {scaleJ} J</text>
    {bars.map(([name, x, j, colour]) => <g key={name}>
      <rect x={x - 32} y={top} width={64} height={floor - top} fill="none" stroke="var(--border)" />
      {j === undefined ? null : <rect x={x - 32} y={y(j)} width={64} height={floor - y(j)} fill={colour} data-bar={name} data-joule={j.toFixed(4)} />}
      <text x={x} y={floor + size + 2} fontSize={size} textAnchor="middle">{name}</text>
      {j === undefined ? null : <text x={x} y={floor + 2 * size + 5} fontSize={size} textAnchor="middle" fontWeight={600}>{text(j)}</text>}
    </g>)}
    {energies ? <g data-total={energies.total.toFixed(4)}>
      <line x1={20} x2={BARS_W - 8} y1={y(energies.total)} y2={y(energies.total)} stroke="var(--output)" strokeWidth={2} strokeDasharray="8 5" />
      <text x={BARS_W - 8} y={y(energies.total) - 5} fontSize={size} textAnchor="end">Total {text(energies.total)}</text>
    </g> : null}
  </g>;
}

// The drawn rig of V02: a wall, a coil spring, a damper beside it and a block on a guide. Drawing only: the position of the block is passed
// in, already in millimetres, and nothing here computes a motion. The sizes of the damper are a picture, not a claim about one.
// Labels keep their size on screen: `u` is stage units per screen pixel.
import type { PointerEvent } from 'react';
import { useRef } from 'react';

/** The stage in its own units. The rest position is at REST, one millimetre of travel is PER_MM units. */
export const RIG_W = 370, RIG_H = 172, REST = 220, PER_MM = 2.2;
const WALL = 20, HALF = 40, TOP = 52, FLOOR = 122, COIL_Y = 70, DAMPER_Y = 102, COILS = 8;
/** The cylinder of the damper and the rod that carries its piston into it. */
const CYL_FROM = 30, CYL_TO = 130, ROD = 102;

function coil(a: number, b: number, y: number): string {
  const lead = 8, step = (b - a - 2 * lead) / (2 * COILS);
  let d = `M${a} ${y}H${a + lead}`;
  for (let i = 0; i < 2 * COILS; i++) d += `L${(a + lead + step * (i + 0.5)).toFixed(2)} ${y + (i % 2 ? 9 : -9)}`;
  return d + `L${b - lead} ${y}H${b}`;
}
function Arrow({ from, to, y, colour }: { from: number; to: number; y: number; colour: string }) {
  const back = from < to ? -9 : 9;
  return <g stroke={colour} strokeWidth={2.5} fill="none"><line x1={from} x2={to} y1={y} y2={y} /><path d={`M${to + back} ${y - 5}L${to} ${y}L${to + back} ${y + 5}`} /></g>;
}

export interface RigArrow { readonly way: -1 | 1; readonly label: string }
export interface RigProps {
  readonly xMm: number;
  readonly mass: string;
  readonly spring: string;
  readonly u: number;
  /** Stage units for one millimetre; a bigger pull than the rig's is drawn to a smaller scale. */
  readonly perMm?: number | undefined;
  /** Arrows above the block, the velocity first and the damper's force under it. */
  readonly arrows?: readonly RigArrow[] | undefined;
}
export function Rig({ xMm, mass, spring, u, arrows, perMm = PER_MM }: RigProps) {
  const cx = REST + perMm * xMm, face = cx - HALF, piston = face - ROD, size = 14 * u, text = { fontSize: size, textAnchor: 'middle' } as const;
  return <g data-rig="true">
    <line x1={WALL} x2={WALL} y1={48} y2={FLOOR} stroke="var(--ground)" strokeWidth={3} />
    {[54, 66, 78, 90, 102, 114].map((y) => <line key={y} x1={WALL} x2={WALL - 10} y1={y} y2={y + 8} stroke="var(--ground)" strokeWidth={1.5} />)}
    <line x1={WALL} x2={RIG_W - 6} y1={FLOOR} y2={FLOOR} stroke="var(--ground)" strokeWidth={3} />
    <line x1={REST} x2={REST} y1={44} y2={134} stroke="var(--muted)" strokeWidth={1.5} strokeDasharray="5 4" />
    <path d={coil(WALL, face, COIL_Y)} fill="none" stroke="var(--coupler)" strokeWidth={2.5} strokeLinejoin="round" data-spring="true" />
    <g data-damper="true" stroke="var(--output)" strokeWidth={2.5} fill="none">
      <line x1={WALL} x2={CYL_FROM} y1={DAMPER_Y} y2={DAMPER_Y} />
      <path d={`M${CYL_TO} ${DAMPER_Y - 11}H${CYL_FROM}V${DAMPER_Y + 11}H${CYL_TO}`} />
      <line x1={piston} x2={piston} y1={DAMPER_Y - 9} y2={DAMPER_Y + 9} data-piston="true" />
      <line x1={piston} x2={face} y1={DAMPER_Y} y2={DAMPER_Y} />
    </g>
    <rect x={face} y={TOP} width={2 * HALF} height={FLOOR - TOP - 1.5} rx={4} fill="var(--accent-soft)" stroke="var(--moving)" strokeWidth={2.5} data-block="true" />
    <text x={cx} y={TOP + 4 + size} {...text} data-label="mass">{mass}</text>
    <circle cx={cx} cy={102} r={5} fill="var(--marker)" stroke="var(--stage)" strokeWidth={1.5} data-dot="true" />
    <text x={4} y={8 + size * 0.7} fontSize={size} data-label="spring">{spring}</text>
    <text x={CYL_FROM} y={136 + size * 0.6} fontSize={size} data-label="damper">damper</text>
    <text x={REST} y={138 + size} {...text} data-label="rest">rest</text>
    <Arrow from={REST + 28} to={REST + 86} y={148} colour="var(--text)" />
    <text x={REST + 94} y={148 + size * 0.35} fontSize={size} data-label="plus">+x</text>
    {arrows?.map((a, i) => <g key={a.label} data-arrow={a.way}>
      <Arrow from={cx - 20 - 26 * a.way} to={cx - 20 + 26 * a.way} y={i === 0 ? 40 : 18} colour={i === 0 ? 'var(--text)' : 'var(--output)'} />
      <text x={cx + 16} y={(i === 0 ? 40 : 18) + size * 0.35} fontSize={size} data-label="arrow">{a.label}</text>
    </g>)}
  </g>;
}

/** Dragging the block along the guide, in whole millimetres. A pull past the limit stops at it, and the caller is told. */
export function DragArea({ xMm, limitMm, onPull }: { xMm: number; limitMm: number; onPull: (mm: number, stopped: boolean) => void }) {
  const grab = useRef<number | null>(null);
  const mmAt = (e: PointerEvent<SVGElement>) => {
    // The picture fills the box inside the drawing's CSS border, so the border is not part of its width.
    const svg = e.currentTarget.ownerSVGElement!, box = svg.getBoundingClientRect(), css = getComputedStyle(svg);
    const edge = parseFloat(css.borderLeftWidth) || 0, width = box.width - edge - (parseFloat(css.borderRightWidth) || 0);
    return ((e.clientX - box.left - edge) * (RIG_W / (width > 0 ? width : RIG_W)) - REST) / PER_MM;
  };
  return <rect className="v02-hit" data-testid="v02-drag" x={REST + PER_MM * xMm - HALF} y={TOP} width={2 * HALF} height={FLOOR - TOP}
    onPointerDown={(e) => { e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); grab.current = mmAt(e) - xMm; }} // or WebKit selects text and the next drag fails
    onPointerMove={(e) => {
      if (grab.current === null) return;
      const mm = Math.round(mmAt(e) - grab.current), kept = Math.max(-limitMm, Math.min(limitMm, mm));
      onPull(kept, mm !== kept);
    }}
    onPointerUp={() => { grab.current = null; }} onPointerCancel={() => { grab.current = null; }} />;
}

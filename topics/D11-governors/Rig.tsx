// The drawn governors of D11: front view, millimetres, the spindle upright. Drawing only: the radius of the balls and every input come from the
// caller, and the places of the joints come from view.ts, which reads them from model.ts. Nothing here computes a speed or a force.
// Sizes meant for the screen are multiplied by `u`, the stage units per screen pixel, so labels keep their size on every screen.
import type { ReactNode } from 'react';
import { useStageScale } from '../../src/shared/gears/useStageScale';
import { hartnellShape, porterShape } from './view';
import type { HartnellInput, PorterInput, WattInput } from './model';

type Xy = readonly [number, number];
const halo = (u: number) => ({ stroke: 'var(--stage)', strokeWidth: 3.5 * u, strokeLinejoin: 'round' as const, paintOrder: 'stroke' as const });

export function Label({ x, y, u, anchor = 'middle', children }: { x: number; y: number; u: number; anchor?: 'start' | 'middle' | 'end'; children: ReactNode }) {
  return <text x={x} y={y} fontSize={13 * u} textAnchor={anchor} fill="var(--text)" {...halo(u)}>{children}</text>;
}
/** A letter with its subscript, such as r with a small f. */
export const Sub = ({ base, sub, u }: { base: string; sub: string; u: number }) => <>{base}<tspan fontSize={10 * u} dy={3 * u}>{sub}</tspan></>;

/** A straight arrow with a filled head. */
export function Arrow({ from, to, u, colour, dash, name }: { from: Xy; to: Xy; u: number; colour: string; dash?: string; name: string }) {
  const dx = to[0] - from[0], dy = to[1] - from[1], n = Math.hypot(dx, dy) || 1, e: Xy = [dx / n, dy / n], head = Math.min(10 * u, 0.6 * n), half = 0.5 * head;
  const base: Xy = [to[0] - e[0] * head, to[1] - e[1] * head];
  return <g data-arrow={name}>
    <line x1={from[0]} y1={from[1]} x2={base[0]} y2={base[1]} stroke={colour} strokeWidth={3 * u} strokeDasharray={dash} />
    <polygon points={`${to[0]},${to[1]} ${base[0] - e[1] * half},${base[1] + e[0] * half} ${base[0] + e[1] * half},${base[1] - e[0] * half}`} fill={colour} />
  </g>;
}
const Ball = ({ at, u, r = 22 }: { at: Xy; u: number; r?: number }) => <circle cx={at[0]} cy={at[1]} r={r} fill="var(--accent-soft)" stroke="var(--moving)" strokeWidth={2.5 * u} data-ball="true" />;
const Joint = ({ at, u }: { at: Xy; u: number }) => <circle cx={at[0]} cy={at[1]} r={4 * u} fill="var(--surface)" stroke="var(--text)" strokeWidth={1.5 * u} />;
const Link = ({ a, b, u, width = 5 }: { a: Xy; b: Xy; u: number; width?: number }) => <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="var(--ground)" strokeWidth={width * u} strokeLinecap="round" />;

export const PORTER_STAGE = { x: -250, y: -70, width: 500, height: 540 } as const;
const SLEEVE_HALF = 34;

export interface PorterViewProps {
  /** A Porter governor, or a Watt governor (no sleeve and no lower arms). */
  readonly p: PorterInput | WattInput;
  readonly radiusM: number;
  readonly u: number;
  /** Draw h, r, L and the names of the parts. */
  readonly marks?: boolean;
  /** Draw the simple throttle link, open by this share (0 shut, 1 wide open). */
  readonly throttle?: number;
}
export function PorterView({ p, radiusM, u, marks = false, throttle }: PorterViewProps) {
  const { pivot, ball, sleeve } = porterShape(p, radiusM), r = ball[0], h = -ball[1], s = 2 * h, porter = p.governorType === 'porter';
  const stops = porter ? [p.radiusLowM, p.radiusHighM].map((x) => -porterShape(p, x).sleeve[1]) : [];
  return <g data-governor={porter ? 'porter' : 'watt'} data-radius={(radiusM * 1000).toFixed(2)}>
    <line x1={0} x2={0} y1={-45} y2={PORTER_STAGE.y + PORTER_STAGE.height - 10} stroke="var(--muted)" strokeWidth={8 * u} strokeLinecap="round" />
    {stops.map((y) => [-1, 1].map((side) => <line key={`${side}${y}`} x1={side * 44} x2={side * 66} y1={y} y2={y} stroke="var(--ground)" strokeWidth={3 * u} data-stop="true" />))}
    {[-1, 1].map((side) => <g key={side}>
      <Link a={pivot} b={[side * r, h]} u={u} />
      {porter ? <Link a={[side * r, h]} b={[0, s]} u={u} /> : null}
      <Ball at={[side * r, h]} u={u} />
      <Joint at={[side * r, h]} u={u} />
    </g>)}
    <Joint at={pivot} u={u} />
    {porter ? <g data-sleeve={(sleeve[1] + 0).toFixed(2)}>
      <rect x={-SLEEVE_HALF} y={s - 6} width={2 * SLEEVE_HALF} height={46} rx={5} fill="var(--surface)" stroke="var(--moving)" strokeWidth={2.5 * u} />
      <Joint at={[0, s]} u={u} />
    </g> : null}
    {throttle === undefined ? null : <ThrottleLink s={s} open={throttle} u={u} />}
    {marks ? <g stroke="var(--muted)" strokeWidth={u}>
      <line x1={-215} x2={-215} y1={0} y2={h} />
      {[0, h].map((y) => <line key={y} x1={-225} x2={-205} y1={y} y2={y} />)}
      <line x1={-215} x2={-r - 24} y1={h} y2={h} strokeDasharray={`${3 * u} ${4 * u}`} />
      <line x1={-215} x2={-6} y1={0} y2={0} strokeDasharray={`${3 * u} ${4 * u}`} />
      <line x1={0} x2={r} y1={-32} y2={-32} />
      {[0, r].map((x) => <line key={x} x1={x} x2={x} y1={-42} y2={-22} />)}
      <line x1={r} x2={r} y1={-32} y2={h - 24} strokeDasharray={`${3 * u} ${4 * u}`} />
    </g> : null}
    {marks ? <>
      <Label x={-228} y={h / 2 + 5 * u} u={u} anchor="end">h</Label>
      <Label x={r / 2} y={-42} u={u}>r</Label>
      <Label x={-r / 2 - 12 * u} y={h / 2 - 4 * u} u={u} anchor="end">L</Label>
      <Label x={r + 20} y={h + 24 + 15 * u} u={u}>balls</Label>
      {porter ? <Label x={SLEEVE_HALF + 36} y={s + 36} u={u} anchor="start">sleeve</Label> : null}
    </> : null}
  </g>;
}

/** A lever from the sleeve to a flap in the fuel pipe. Only illustrative: the pivot, the flap and their sizes are not part of the model. */
function ThrottleLink({ s, open, u }: { s: number; open: number; u: number }) {
  const pivot: Xy = [118, 355], left: Xy = [SLEEVE_HALF, s + 14], right: Xy = [2 * pivot[0] - left[0], 2 * pivot[1] - left[1]];
  const flap: Xy = [right[0], 418], turn = (Math.PI / 2) * open, half = 24;
  return <g data-throttle={open}>
    <Link a={left} b={right} u={u} width={3} />
    <Link a={right} b={[flap[0], flap[1] - half - 6]} u={u} width={2} />
    <path d={`M${pivot[0] - 9 * u} ${pivot[1] + 14 * u}L${pivot[0]} ${pivot[1]}L${pivot[0] + 9 * u} ${pivot[1] + 14 * u}Z`} fill="var(--surface)" stroke="var(--ground)" strokeWidth={1.3 * u} />
    <Joint at={pivot} u={u} />
    {[-1, 1].map((side) => <line key={side} x1={flap[0] + side * (half + 3)} x2={flap[0] + side * (half + 3)} y1={flap[1] - half - 4} y2={flap[1] + half + 4} stroke="var(--ground)" strokeWidth={3 * u} />)}
    {/* A flap level across the pipe shuts it; turned to stand along the pipe it is wide open. */}
    <line x1={flap[0] - half * Math.cos(turn)} y1={flap[1] - half * Math.sin(turn)} x2={flap[0] + half * Math.cos(turn)} y2={flap[1] + half * Math.sin(turn)} stroke="var(--output)" strokeWidth={5 * u} strokeLinecap="round" />
    <Label x={248} y={462} u={u} anchor="end">throttle (sketch)</Label>
  </g>;
}

export const HARTNELL_STAGE = { x: -185, y: -165, width: 370, height: 260 } as const;
const zigzag = (from: number, to: number) => {
  const turns = 7, step = (from - to) / (turns * 2);
  return `M0 ${from}` + Array.from({ length: turns * 2 - 1 }, (_, i) => `L${(i % 2 ? -1 : 1) * 17} ${from - step * (i + 1)}`).join('') + `L0 ${to}`;
};

export function HartnellView({ p, radiusM, u, marks = false }: { p: HartnellInput; radiusM: number; u: number; marks?: boolean }) {
  const shape = hartnellShape(p, radiusM), f = shape.fulcrum[0];
  // The model's frame has y upward; the drawing has it downward. The left side mirrors the right.
  const ball: Xy = [shape.ball[0], -shape.ball[1]], end: Xy = [shape.sleeveEnd[0], -shape.sleeveEnd[1]];
  const top = end[1] - 9, cap = -100;
  return <g data-governor="hartnell" data-radius={(radiusM * 1000).toFixed(2)}>
    <line x1={0} x2={0} y1={HARTNELL_STAGE.y + 8} y2={80} stroke="var(--muted)" strokeWidth={6 * u} strokeLinecap="round" />
    <line x1={-34} x2={34} y1={cap} y2={cap} stroke="var(--ground)" strokeWidth={5 * u} />
    <path d={zigzag(top, cap)} fill="none" stroke="var(--coupler)" strokeWidth={2.5 * u} strokeLinejoin="round" data-spring={(top - cap).toFixed(2)} />
    <line x1={-f} x2={f} y1={30} y2={30} stroke="var(--ground)" strokeWidth={3 * u} />
    {[-1, 1].map((side) => <g key={side}>
      <path d={`M${side * f - 11} 30L${side * f} 0L${side * f + 11} 30Z`} fill="var(--surface)" stroke="var(--ground)" strokeWidth={1.3 * u} />
      <Link a={[side * f, 0]} b={[side * ball[0], ball[1]]} u={u} />
      <Link a={[side * f, 0]} b={[side * end[0], end[1]]} u={u} />
      <Ball at={[side * ball[0], ball[1]]} u={u} r={17} />
      <Joint at={[side * f, 0]} u={u} />
    </g>)}
    <rect x={-end[0] - 4} y={top} width={2 * end[0] + 8} height={18} rx={4} fill="var(--surface)" stroke="var(--moving)" strokeWidth={2.5 * u} data-sleeve={(end[1] + 0).toFixed(2)} />
    {marks ? <>
      <g stroke="var(--muted)" strokeWidth={u}>
        <line x1={0} x2={f} y1={52} y2={52} />
        {[0, f].map((x) => <line key={x} x1={x} x2={x} y1={44} y2={60} />)}
        <line x1={0} x2={ball[0]} y1={ball[1] - 26} y2={ball[1] - 26} />
        {[0, ball[0]].map((x) => <line key={x} x1={x} x2={x} y1={ball[1] - 34} y2={ball[1] - 18} />)}
      </g>
      <Label x={f / 2} y={52 + 17 * u} u={u}><Sub base="r" sub="f" u={u} /></Label>
      <Label x={ball[0] / 2 + 22} y={ball[1] - 29} u={u}>r</Label>
      <Label x={f + 12 * u} y={ball[1] / 2} u={u} anchor="start">a</Label>
      <Label x={(f + end[0]) / 2} y={end[1] / 2 + 17 * u} u={u}>b</Label>
      <Label x={-26} y={(top + cap) / 2} u={u} anchor="end">spring</Label>
      <Label x={-36} y={52 + 17 * u} u={u} anchor="end">sleeve</Label>
      <line x1={-44} y1={52} x2={-30} y2={end[1] + 12} stroke="var(--muted)" strokeWidth={u} />
    </> : null}
  </g>;
}

interface DrawingProps { readonly label: string; readonly testId?: string }
/** A governor as a drawing of its own: it measures itself when it appears, so its labels keep their size wherever it is put. */
export function PorterDrawing({ label, testId, ...view }: Omit<PorterViewProps, 'u'> & DrawingProps) {
  const { x, y, width, height } = PORTER_STAGE, { svg, u } = useStageScale(width);
  return <svg ref={svg} className="vel-stage d11-porter" viewBox={`${x} ${y} ${width} ${height}`} role="img" aria-label={label} data-testid={testId}><PorterView {...view} u={u} /></svg>;
}
export function HartnellDrawing({ label, testId, ...view }: { p: HartnellInput; radiusM: number; marks?: boolean } & DrawingProps) {
  const { x, y, width, height } = HARTNELL_STAGE, { svg, u } = useStageScale(width);
  return <svg ref={svg} className="vel-stage d11-hartnell" viewBox={`${x} ${y} ${width} ${height}`} role="img" aria-label={label} data-testid={testId}><HartnellView {...view} u={u} /></svg>;
}

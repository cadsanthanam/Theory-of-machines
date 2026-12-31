// The drawn ship and wheel on its stand, each in two plane views. Drawing only: every direction comes from the run or the query through
// view.ts, and arrows have one fixed length each, because H, Ω and M have different units and their sizes are in the table.
// Labels keep their size on screen: `u` is stage units per screen pixel. Screen y runs down; the y of a view's vector runs up.
import { arrowIn, fromAbove, fromStarboard, headOn, shipRun, PUSHED } from './view';
import type { Manoeuvre } from './view';
import type { SpinSense, Vec3 } from './model';

export const SHIP_W = 360, SHIP_H = 250, STAND_W = 360, STAND_H = 300;
export type ViewName = 'above' | 'starboard';
export const PLANE = { above: fromAbove, starboard: fromStarboard } as const;

type Spot = { readonly x: number; readonly y: number };
export function Arrow({ from, to, colour, name, dash, width = 3 }: { from: Spot; to: Spot; colour: string; name: string; dash?: string; width?: number }) {
  const length = Math.hypot(to.x - from.x, to.y - from.y) || 1, ux = (to.x - from.x) / length, uy = (to.y - from.y) / length;
  const at = (back: number, side: number) => `${(to.x - ux * back - uy * side).toFixed(2)} ${(to.y - uy * back + ux * side).toFixed(2)}`;
  return <g data-arrow={name} stroke={colour} fill="none" strokeWidth={width}>
    <line x1={from.x} y1={from.y} x2={to.x} y2={to.y} strokeDasharray={dash} />
    <path d={`M${at(9, 5.5)}L${at(0, 0)}L${at(9, -5.5)}`} />
  </g>;
}
/** A vector at right angles to the view: a dot comes toward the viewer, a cross goes away. */
export function HeadOn({ at, toward, colour, name }: { at: Spot; toward: boolean; colour: string; name: string }) {
  return <g data-arrow={name} data-head={toward ? 'toward' : 'away'} stroke={colour} strokeWidth={2.5} fill="none">
    <circle cx={at.x} cy={at.y} r={10} />
    {toward ? <circle cx={at.x} cy={at.y} r={2.5} fill={colour} /> : <path d={`M${at.x - 6} ${at.y - 6}L${at.x + 6} ${at.y + 6}M${at.x - 6} ${at.y + 6}L${at.x + 6} ${at.y - 6}`} />}
  </g>;
}
export function Label({ x, y, u, anchor = 'middle', size = 14, children, name }: { x: number; y: number; u: number; anchor?: 'start' | 'middle' | 'end'; size?: number; children: string; name?: string }) {
  // No outline: a label inside a group of lines must not be thickened by its stroke.
  return <text x={x} y={y} fontSize={size * u} textAnchor={anchor} stroke="none" data-label={name}>{children}</text>;
}
/** The three axes in the corner of a view: two in the plane, the third toward or away from the viewer. */
export function Triad({ x, y, u, view }: { x: number; y: number; u: number; view: ViewName }) {
  const up = view === 'above' ? 'y' : 'z', out = view === 'above' ? 'z' : 'y';
  return <g data-triad={view}>
    <Arrow from={{ x, y }} to={{ x: x + 30, y }} colour="var(--muted)" name="axis-x" width={2} />
    <Arrow from={{ x, y }} to={{ x, y: y - 30 }} colour="var(--muted)" name={'axis-' + up} width={2} />
    {/* Seen from above, z comes toward the viewer; seen from starboard, y goes away. */}
    <g stroke="var(--muted)" strokeWidth={1.5} fill="var(--stage)"><circle cx={x} cy={y} r={6} />
      {view === 'above' ? <circle cx={x} cy={y} r={1.8} fill="var(--muted)" /> : <path d={`M${x - 4} ${y - 4}L${x + 4} ${y + 4}M${x - 4} ${y + 4}L${x + 4} ${y - 4}`} />}</g>
    <Label x={x + 34} y={y + 5} u={u} anchor="start">x</Label>
    <Label x={x + 9} y={y - 24} u={u} anchor="start">{up}</Label>
    <Label x={x - 8} y={y + 17} u={u} anchor="end">{out}</Label>
  </g>;
}

// ── The ship ─────────────────────────────────────────────────────────────────────────────────────────────────────────
const G = { x: 180, y: 125 };
export interface ShipDrawingProps {
  readonly u: number;
  readonly view: ViewName;
  readonly manoeuvre: Manoeuvre;
  readonly sense?: SpinSense;
  /** Draw the spin arrow H. */
  readonly momentum?: boolean;
  /** Draw the turn of the axis Ω, with its name. */
  readonly turn?: string | null;
  /** Draw the couple on the rotor and what it does to the bow. */
  readonly couple?: boolean;
  /** A given motion of the bow, drawn without its answer. */
  readonly rising?: boolean;
  /** The distance between the bearings, written under them. */
  readonly span?: string;
  /** Seen from above, draw the turn as a curved arrow instead of a dot or a cross. */
  readonly curved?: boolean;
}
/** A turn seen from above: an arc of two thirds of a circle, anticlockwise for Ω toward the viewer. */
function Curve({ at, anticlockwise, colour }: { at: Spot; anticlockwise: boolean; colour: string }) {
  const r = 17, spot = (deg: number) => ({ x: at.x + r * Math.cos((deg * Math.PI) / 180), y: at.y - r * Math.sin((deg * Math.PI) / 180) });
  const [from, to, before] = anticlockwise ? [-30, 210, 188] : [210, -30, -8];
  const a = spot(from), b = spot(to);
  return <g data-curve={anticlockwise ? 'anticlockwise' : 'clockwise'}>
    <path d={`M${a.x.toFixed(2)} ${a.y.toFixed(2)}A${r} ${r} 0 1 ${anticlockwise ? 0 : 1} ${b.x.toFixed(2)} ${b.y.toFixed(2)}`} fill="none" stroke={colour} strokeWidth={3} />
    <Arrow from={spot(before)} to={b} colour={colour} name="turn" />
  </g>;
}
export function ShipDrawing({ u, view, manoeuvre, sense = 1, momentum = true, turn = 'Ω', couple = true, rising, span, curved }: ShipDrawingProps) {
  const run = shipRun(manoeuvre, sense), plane = PLANE[view];
  const spin = arrowIn(plane, run.angularMomentum.vector)!;
  const turning = run.precession.size > 0, pushes = couple && run.tendency !== 'none';
  const inPlane = (v: Vec3) => arrowIn(plane, v);
  const omega = inPlane(run.precession.vector), m = inPlane(run.activeCouple.vector);
  /** Where a vector at right angles to the view is marked. */
  const corner = { x: G.x - 100, y: G.y - 38 };
  const tipX = G.x + spin[0] * 100;
  // The push on the bow is drawn in the view where the bow moves: up and down from starboard, sideways from above.
  const bow = !pushes ? null : (run.tendency === 'pitch-up' || run.tendency === 'pitch-down') === (view === 'starboard')
    ? (run.tendency === 'pitch-up' || run.tendency === 'yaw-port' ? -1 : 1) : null;
  const vertical = (dir: number, colour: string, name: string, label: string, dash: string) => <g>
    <Arrow from={G} to={{ x: G.x, y: G.y - dir * 72 }} colour={colour} name={name} dash={dash} />
    <Label x={G.x + 9} y={dir > 0 ? G.y - 66 : G.y + 80} u={u} anchor="start" name={name}>{label}</Label>
  </g>;
  const headMark = (v: Vec3, colour: string, name: string, label: string) => {
    const side = headOn(plane, v);
    return side ? <g><HeadOn at={corner} toward={side === 'toward'} colour={colour} name={name} /><Label x={corner.x} y={corner.y - 16} u={u} name={name}>{label}</Label></g> : null;
  };
  return <g data-ship={view} data-tendency={run.tendency}>
    {view === 'above'
      ? <path data-hull="true" d="M30 40H268Q326 56 346 125Q326 194 268 210H30Z" fill="none" stroke="var(--ground)" strokeWidth={2.5} />
      : <path data-hull="true" d="M28 101H348Q334 140 296 166H52Z" fill="none" stroke="var(--ground)" strokeWidth={2.5} />}
    <line x1={G.x - 54} x2={G.x + 54} y1={G.y} y2={G.y} stroke="var(--moving)" strokeWidth={4} />
    <rect data-rotor="true" x={G.x - 32} y={G.y - 16} width={64} height={32} rx={5} fill="var(--accent-soft)" stroke="var(--moving)" strokeWidth={2.5} />
    {[-50, 50].map((dx) => <rect key={dx} data-bearing={dx > 0 ? 'front' : 'back'} x={G.x + dx - 5} y={G.y - 17} width={10} height={34} rx={2} fill="var(--stage)" stroke="var(--text)" strokeWidth={2} />)}
    <Label x={86} y={G.y + 32} u={u}>stern</Label>
    <Label x={280} y={G.y + 32} u={u}>bow</Label>
    {span ? <g stroke="var(--muted)" strokeWidth={1.2}><path d={`M${G.x - 50} ${G.y + 36}V${G.y + 48}M${G.x + 50} ${G.y + 36}V${G.y + 48}M${G.x - 50} ${G.y + 42}H${G.x + 50}`} fill="none" />
      <Label x={G.x} y={G.y + 66} u={u} name="span">{span}</Label></g> : null}
    {momentum ? <g>
      <Arrow from={G} to={{ x: tipX, y: G.y }} colour="var(--moving)" name="H" />
      <Label x={tipX} y={G.y - 11} u={u} name="H">H</Label>
    </g> : null}
    {turn && turning ? (omega
      ? (omega[1] !== 0 ? vertical(omega[1], 'var(--coupler)', 'turn', turn, '9 5')
        // Rolling: Ω lies along the axle, so it is drawn a little below it.
        : <g><Arrow from={{ x: G.x, y: G.y + 24 }} to={{ x: G.x + omega[0] * 60, y: G.y + 24 }} colour="var(--coupler)" name="turn" dash="9 5" /><Label x={G.x + omega[0] * 60 + 8} y={G.y + 29} u={u} anchor="start" name="turn">{turn}</Label></g>)
      : curved && view === 'above'
        ? <g><Curve at={corner} anticlockwise={run.precession.vector[2] > 0} colour="var(--coupler)" /><Label x={corner.x} y={corner.y - 23} u={u} name="turn">{turn}</Label></g>
        : headMark(run.precession.vector, 'var(--coupler)', 'turn', turn)) : null}
    {pushes ? (m ? vertical(m[1], 'var(--output)', 'couple', 'M on rotor', '3 4') : headMark(run.activeCouple.vector, 'var(--output)', 'couple', 'M on rotor')) : null}
    {bow !== null ? <g data-push={run.tendency}>
      <path d={`M322 ${G.y + bow * 14}Q354 ${G.y + bow * 40} 334 ${G.y + bow * 74}`} fill="none" stroke="var(--marker)" strokeWidth={3.5} strokeDasharray="10 4 3 4" />
      <Arrow from={{ x: 340, y: G.y + bow * 64 }} to={{ x: 331, y: G.y + bow * 78 }} colour="var(--marker)" name="push" />
      <Label x={356} y={bow < 0 ? G.y - 93 : G.y + 104} u={u} anchor="end" name="push">{run.tendency === 'none' ? '' : PUSHED[run.tendency]}</Label>
    </g> : null}
    {rising ? <g>
      <Arrow from={{ x: 336, y: G.y - 26 }} to={{ x: 336, y: G.y - 78 }} colour="var(--coupler)" name="rising" dash="9 5" />
      <Label x={356} y={G.y - 93} u={u} anchor="end" name="rising">bow rising</Label>
    </g> : null}
    <Triad x={24} y={222} u={u} view={view} />
  </g>;
}

// ── The wheel on its stand ───────────────────────────────────────────────────────────────────────────────────────────
export interface StandDrawingProps {
  readonly u: number;
  /** From above, fixed to the ground; or from the side, turning with the axle. */
  readonly view: 'above' | 'side';
  /** The angle the axle has turned, anticlockwise seen from above. */
  readonly psi?: number;
  readonly sense?: SpinSense;
  readonly momentum?: boolean;
  /** The weight and its couple about the pivot. */
  readonly couple?: boolean;
  /** The turning round the stand: +1 anticlockwise seen from above, −1 clockwise, 0 not drawn. */
  readonly turn?: -1 | 0 | 1;
  /** A curved arrow round the axle, for the way the wheel spins. */
  readonly spin?: boolean;
  /** The distance from the pivot to the wheel, written under it. */
  readonly length?: string;
  /** Held by a string from above instead of resting on a post. */
  readonly hung?: boolean;
  /** A figure beside the turning arrow. */
  readonly turnText?: string;
}
export function StandDrawing(p: StandDrawingProps) {
  return p.view === 'above' ? <Above {...p} /> : <Side {...p} />;
}
function Above({ u, psi = 0, sense = 1, momentum, couple, turn = 0 }: StandDrawingProps) {
  const O = { x: 180, y: 150 }, D = 80, c = Math.cos(psi), s = Math.sin(psi);
  const out = (r: number) => ({ x: O.x + r * c, y: O.y - r * s });
  /** Level, at right angles to the axle, the way the weight's couple points. */
  const across = (r: number) => ({ x: O.x - r * s, y: O.y - r * c });
  const centre = out(D);
  return <g data-stand="above">
    <circle cx={O.x} cy={O.y} r={D} fill="none" stroke="var(--grid)" strokeWidth={2} strokeDasharray="5 6" />
    <line x1={O.x} y1={O.y} x2={centre.x} y2={centre.y} stroke="var(--moving)" strokeWidth={5} />
    <rect data-wheel="true" x={centre.x - 6} y={centre.y - 48} width={12} height={96} rx={4} fill="var(--accent-soft)" stroke="var(--moving)" strokeWidth={2.5} transform={`rotate(${((-psi * 180) / Math.PI).toFixed(3)} ${centre.x.toFixed(2)} ${centre.y.toFixed(2)})`} />
    <circle cx={O.x} cy={O.y} r={7} fill="var(--ground)" />
    {momentum ? <g><Arrow from={centre} to={out(D + sense * 48)} colour="var(--moving)" name="H" /><Label x={out(D + sense * 58).x} y={out(D + sense * 58).y + 5} u={u} name="H">H</Label></g> : null}
    {couple ? <g><Arrow from={O} to={across(62)} colour="var(--output)" name="couple" dash="3 4" /><Label x={across(86).x} y={across(86).y + 5} u={u} name="couple">m g d</Label></g> : null}
    {turn !== 0 ? <g><HeadOn at={{ x: 26, y: 28 }} toward={turn > 0} colour="var(--coupler)" name="turn" /><Label x={44} y={33} u={u} anchor="start" name="turn">Ω</Label></g> : null}
    <Triad x={24} y={274} u={u} view="above" />
  </g>;
}
function Side({ u, sense = 1, momentum, couple, turn = 0, spin, length, hung, turnText }: StandDrawingProps) {
  const P = { x: 80, y: 120 }, centre = { x: 220, y: 120 };
  return <g data-stand="side">
    {hung ? <g><line x1={P.x} x2={P.x} y1={14} y2={P.y} stroke="var(--coupler)" strokeWidth={2} /><Label x={P.x - 8} y={30} u={u} anchor="end">string</Label></g>
      : <g stroke="var(--ground)"><path d={`M${P.x} ${P.y}V262`} strokeWidth={7} fill="none" /><path d={`M${P.x - 40} 264H${P.x + 40}`} strokeWidth={5} /></g>}
    <line x1={P.x} x2={centre.x} y1={P.y} y2={P.y} stroke="var(--moving)" strokeWidth={5} />
    <rect data-wheel="true" x={centre.x - 7} y={36} width={14} height={168} rx={5} fill="var(--accent-soft)" stroke="var(--moving)" strokeWidth={2.5} />
    <circle cx={P.x} cy={P.y} r={7} fill="var(--ground)" />
    {spin ? <g data-spin={sense}>
      <path d={`M162 ${P.y - 22}A9 22 0 1 0 162 ${P.y + 22}`} fill="none" stroke="var(--marker)" strokeWidth={2.5} />
      <Arrow from={{ x: 154, y: P.y + sense * 14 }} to={{ x: 163, y: P.y + sense * 23 }} colour="var(--marker)" name="spin" width={2.5} />
    </g> : null}
    {momentum ? <g>
      <Arrow from={centre} to={{ x: centre.x + sense * 88, y: P.y }} colour="var(--moving)" name="H" />
      <Label x={centre.x + sense * 84} y={P.y - 11} u={u} name="H">H</Label>
    </g> : null}
    {couple ? <g>
      <Arrow from={centre} to={{ x: centre.x, y: 196 }} colour="var(--marker)" name="weight" />
      <Label x={centre.x + 14} y={190} u={u} anchor="start" name="weight">m g</Label>
      {/* The weight’s couple points into the page: level, at right angles to the axle. */}
      <HeadOn at={{ x: 132, y: 70 }} toward={false} colour="var(--output)" name="couple" />
      <Label x={132} y={50} u={u} name="couple">m g d</Label>
    </g> : null}
    {turn !== 0 ? <g>
      <Arrow from={{ x: P.x, y: turn > 0 ? P.y - 8 : 40 }} to={{ x: P.x, y: turn > 0 ? 40 : P.y - 8 }} colour="var(--coupler)" name="turn" dash="9 5" />
      <Label x={P.x - 10} y={66} u={u} anchor="end" name="turn">Ω</Label>
      {turnText ? <Label x={P.x + 8} y={32} u={u} anchor="start" name="turnText">{turnText}</Label> : null}
    </g> : null}
    {length ? <g stroke="var(--muted)" strokeWidth={1.2}>
      <path d={`M${P.x + 8} 228V244M${centre.x} 228V244M${P.x + 8} 236H${centre.x}`} fill="none" />
      <Label x={(P.x + centre.x) / 2 + 6} y={228} u={u} name="length">{length}</Label>
    </g> : null}
    <Label x={352} y={286} u={u} anchor="end">axle →</Label>
    <Arrow from={{ x: 300, y: 250 }} to={{ x: 300, y: 222 }} colour="var(--muted)" name="up" width={2} />
    <Label x={310} y={236} u={u} anchor="start">z</Label>
  </g>;
}

// The drawn engine of D01: cylinder, piston, rod, crank, the force arrows and the torque arm. Drawing only: the pose and every force are passed
// in from view.ts (which reads them from model.ts), and nothing here computes a force. Sizes meant for the screen are multiplied by `u`, the
// stage units per screen pixel, so labels and arrow heads keep their size on every screen.
import { useStageScale } from '../../src/shared/gears/useStageScale';
import type { Vec } from '../../src/shared/kinematics/arrows';
import { SQUARE_MM, forceLine, poseOf, turn } from './view';
import type { ArrowKey, ForceArrow } from './view';
import type { D01Forces } from './model';

export interface Box { readonly x: number; readonly y: number; readonly width: number; readonly height: number }
/** A stage of the engine frame (y up, from view.ts) as the viewBox of a drawing (y down). */
export const svgBox = (stage: Box): Box => ({ x: stage.x, y: -(stage.y + stage.height) + 0, width: stage.width, height: stage.height });

/** How each arrow is drawn. Colour is never the only cue: each has its own dash pattern, its symbol beside it and a line in the key. */
export const ARROW_LOOK: Readonly<Record<ArrowKey, { readonly colour: string; readonly width: number; readonly dash?: readonly number[] }>> = {
  gas: { colour: 'var(--output)', width: 3 },
  weight: { colour: 'var(--output)', width: 3, dash: [2, 3] },
  inertia: { colour: 'var(--marker)', width: 3, dash: [7, 4] },
  effort: { colour: 'var(--accent)', width: 4.5 },
  rod: { colour: 'var(--coupler)', width: 3 },
  wall: { colour: 'var(--ground)', width: 3 },
  pin: { colour: 'var(--coupler)', width: 3 },
  across: { colour: 'var(--moving)', width: 3, dash: [7, 3] },
  along: { colour: 'var(--moving)', width: 3, dash: [3, 3] },
};
/** Arrows that lie along the stroke start in their own lane across the piston (mm), so that none hides another. */
const LANE: Partial<Record<ArrowKey, number>> = { gas: 11, inertia: 24, weight: 35, effort: -13 };

interface Rect { x0: number; y0: number; x1: number; y1: number }
const overlaps = (a: Rect, b: Rect) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;
/** The room a label takes, centred on a point. A letter of 13 px is about 8.5 px wide, a subscript about 6. */
const roomOf = ([x, y]: Vec, chars: number, subs: number, u: number): Rect => {
  const w = (8.8 * chars + 6.5 * subs + 2) * u;
  return { x0: x - w / 2, x1: x + w / 2, y0: y - 8 * u, y1: y + 8 * u };
};
/** The first of the candidate places that is inside the stage and clear of the labels placed before it; otherwise the first one. */
function place(candidates: readonly Vec[], chars: number, subs: number, u: number, box: Box, taken: Rect[]): Vec {
  const fits = (r: Rect) => r.x0 >= box.x && r.x1 <= box.x + box.width && r.y0 >= box.y && r.y1 <= box.y + box.height;
  const found = candidates.find((c) => { const r = roomOf(c, chars, subs, u); return fits(r) && !taken.some((t) => overlaps(r, t)); });
  const at = found ?? (() => {
    const [x, y] = candidates[0]!, w = roomOf([0, 0], chars, subs, u).x1;
    return [Math.min(box.x + box.width - w, Math.max(box.x + w, x)), Math.min(box.y + box.height - 8 * u, Math.max(box.y + 8 * u, y))] as Vec;
  })();
  taken.push(roomOf(at, chars, subs, u));
  return at;
}
const halo = (u: number) => ({ stroke: 'var(--stage)', strokeWidth: 3.5 * u, strokeLinejoin: 'round' as const, paintOrder: 'stroke' as const });

export interface EngineProps {
  readonly crankMm: number;
  readonly rodMm: number;
  readonly betaDeg: number;
  readonly d: D01Forces;
  readonly arrows: readonly ForceArrow[];
  /** The viewBox of the drawing. */
  readonly box: Box;
  readonly u: number;
  /** Draw the torque arm OM on the line through O at right angles to the stroke. */
  readonly arm?: boolean;
}
export function Engine({ crankMm: r, rodMm: l, betaDeg, d, arrows, box, u, arm = false }: EngineProps) {
  const to = (p: Vec): Vec => { const [x, y] = turn(p, betaDeg); return [x, -y + 0]; };
  const pose = poseOf({ crankMm: r, rodMm: l }, d), O = to(pose.O), A = to(pose.A), B = to(pose.B), M = to(pose.M);
  const hw = 0.38 * r, hh = 0.45 * r, from = l - r - hw - 6, end = r + l + hw + 8;
  const line = (a: Vec, b: Vec) => { const [p, q] = [to(a), to(b)]; return { x1: p[0], y1: p[1], x2: q[0], y2: q[1] }; };
  const corners = (pts: readonly Vec[]) => pts.map((p) => to(p).join(',')).join(' ');
  const grid: Vec[] = [];
  for (let x = Math.ceil(box.x / SQUARE_MM) * SQUARE_MM; x <= box.x + box.width; x += SQUARE_MM) grid.push([x, 0]);
  const rows: number[] = [];
  for (let y = Math.ceil(box.y / SQUARE_MM) * SQUARE_MM; y <= box.y + box.height; y += SQUARE_MM) rows.push(y);

  // The names of the joints come first, so that the force symbols keep clear of them.
  const taken: Rect[] = [];
  for (const p of [O, A, B]) taken.push({ x0: p[0] - 5 * u, x1: p[0] + 5 * u, y0: p[1] - 5 * u, y1: p[1] + 5 * u });
  const out = (p: Vec, q: Vec, k: number): Vec => { const x = p[0] - q[0], y = p[1] - q[1], n = Math.hypot(x, y) || 1; return [p[0] + (x / n) * k, p[1] + (y / n) * k]; };
  const around = (p: Vec, k: number): Vec[] => [[p[0] - k, p[1] + k], [p[0] - k, p[1] - k], [p[0] + k, p[1] + k], [p[0] + k, p[1] - k], [p[0], p[1] + 1.6 * k], [p[0], p[1] - 1.6 * k]];
  const showArm = arm && Math.hypot(M[0] - O[0], M[1] - O[1]) > 8 * u;
  // A drawing that shows only part of the engine names only the joints it shows.
  const inside = ([x, y]: Vec) => x > box.x && x < box.x + box.width && y > box.y && y < box.y + box.height;
  const names: [string, Vec][] = ([
    ['O', place(around(O, 12 * u), 1, 0, u, box, taken)],
    ['A', place([out(A, O, 14 * u), ...around(A, 13 * u)], 1, 0, u, box, taken)],
    ['B', place([to([pose.B[0], -hh - (13 * u)]), to([pose.B[0] + hw + 10 * u, -hh]), ...around(B, 16 * u)], 1, 0, u, box, taken)],
    ...(showArm ? [['M', place([[M[0] - 12 * u, M[1]], [M[0] + 12 * u, M[1]], ...around(M, 13 * u)], 1, 0, u, box, taken)] as [string, Vec]] : []),
  ] as [string, Vec][]).filter(([name]) => inside(name === 'O' ? O : name === 'A' ? A : name === 'B' ? B : M));

  const rodWay: Vec = [B[0] - A[0], B[1] - A[1]];
  const drawn = arrows.map((a) => {
    const lane = LANE[a.key] ?? 0, from0 = to([a.atMm[0], a.atMm[1] + lane]), to0 = to([a.atMm[0] + a.vecMm[0], a.atMm[1] + lane + a.vecMm[1]]);
    const dx = to0[0] - from0[0], dy = to0[1] - from0[1], length = Math.hypot(dx, dy) || 1, e: Vec = [dx / length, dy / length], n: Vec = [-e[1], e[0]];
    // The part along the crank lies on the crank itself (and at the stops on the rod force too): it is drawn just beside it, away from the rod.
    const beside = a.key === 'along' ? (n[0] * rodWay[0] + n[1] * rodWay[1] > 0 ? -8 : 8) * u : 0;
    const start: Vec = [from0[0] + n[0] * beside, from0[1] + n[1] * beside], tip: Vec = [to0[0] + n[0] * beside, to0[1] + n[1] * beside];
    const head = Math.min(10 * u, 0.6 * length), half = 0.48 * head, base: Vec = [tip[0] - e[0] * head, tip[1] - e[1] * head];
    const at = (along: number, side: number, from_: Vec = tip): Vec => [from_[0] + e[0] * along * u + n[0] * side * u, from_[1] + e[1] * along * u + n[1] * side * u];
    const mid: Vec = [(start[0] + tip[0]) / 2, (start[1] + tip[1]) / 2];
    const chars = a.symbol[0].length, subs = a.symbol[1].length;
    const tag = place([at(12, 0), at(-6, 13), at(-6, -13), at(0, 13, mid), at(0, -13, mid), at(26, 0), at(10, 15), at(10, -15), at(-6, 27), at(-6, -27), at(0, 28, mid), at(0, -28, mid), at(40, 0), at(20, 24), at(20, -24), at(-20, 24), at(-20, -24)], chars, subs, u, box, taken);
    return { a, start, tip, base, head: `${tip.join(',')} ${base[0] + n[0] * half},${base[1] + n[1] * half} ${base[0] - n[0] * half},${base[1] - n[1] * half}`, tag };
  });

  return <g data-rig="true">
    <g stroke="var(--grid)" strokeWidth={u} data-grid="true">
      {grid.map(([x]) => <line key={x} x1={x} x2={x} y1={box.y} y2={box.y + box.height} />)}
      {rows.map((y) => <line key={y} x1={box.x} x2={box.x + box.width} y1={y} y2={y} />)}
    </g>
    <line {...line([-r - 12, 0], [end, 0])} stroke="var(--muted)" strokeWidth={u} strokeDasharray={`${8 * u} ${4 * u}`} />
    <circle cx={O[0]} cy={O[1]} r={r} fill="none" stroke="var(--muted)" strokeWidth={u} strokeDasharray={`${3 * u} ${5 * u}`} />
    {[hh + 2, -hh - 2].map((y) => <line key={y} {...line([from, y], [end, y])} stroke="var(--ground)" strokeWidth={4 * u} strokeLinecap="round" data-wall="true" />)}
    <polygon points={corners([[pose.B[0] - hw, -hh], [pose.B[0] + hw, -hh], [pose.B[0] + hw, hh], [pose.B[0] - hw, hh]])} fill="var(--accent-soft)" stroke="var(--moving)" strokeWidth={2 * u} data-piston="true" />
    <path d={`M${O[0] - 8 * u} ${O[1] + 13 * u}L${O[0]} ${O[1]}L${O[0] + 8 * u} ${O[1] + 13 * u}Z`} fill="var(--surface)" stroke="var(--ground)" strokeWidth={1.3 * u} />
    <line x1={O[0]} y1={O[1]} x2={A[0]} y2={A[1]} stroke="var(--moving)" strokeWidth={6 * u} strokeLinecap="round" data-crank="true" />
    <line x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke="var(--ground)" strokeWidth={4 * u} strokeLinecap="round" data-rod="true" />
    {arm ? <g data-arm={d.torqueArmM}>
      <line {...line([0, -r - 10], [0, r + 10])} stroke="var(--muted)" strokeWidth={u} strokeDasharray={`${3 * u} ${3 * u}`} />
      <line x1={A[0]} y1={A[1]} x2={M[0]} y2={M[1]} stroke="var(--ground)" strokeWidth={1.5 * u} strokeDasharray={`${4 * u} ${3 * u}`} />
      <line x1={O[0]} y1={O[1]} x2={M[0]} y2={M[1]} stroke="var(--accent)" strokeWidth={5 * u} />
      {showArm ? <circle cx={M[0]} cy={M[1]} r={3.5 * u} fill="var(--accent)" /> : null}
    </g> : null}
    {[O, A, B].map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={3.5 * u} fill="var(--surface)" stroke="var(--text)" strokeWidth={1.5 * u} />)}
    {drawn.map(({ a, start, base, head }) => {
      const look = ARROW_LOOK[a.key];
      return <g key={a.key} data-force={a.key} data-newton={a.valueN.toFixed(3)} data-clipped={a.clipped || undefined}>
        <line x1={start[0]} y1={start[1]} x2={base[0]} y2={base[1]} stroke={look.colour} strokeWidth={look.width * u} strokeDasharray={look.dash?.map((v) => v * u).join(' ')} />
        <polygon points={head} fill={look.colour} />
      </g>;
    })}
    {names.map(([name, [x, y]]) => <text key={name} x={x} y={y + 4.5 * u} fontSize={13 * u} textAnchor="middle" fill="var(--text)" {...halo(u)}>{name}</text>)}
    {drawn.map(({ a, tag }) => <text key={a.key} x={tag[0]} y={tag[1] + 4.5 * u} fontSize={13 * u} fontWeight={700} textAnchor="middle" fill="var(--text)" data-tag={a.key} {...halo(u)}>
      {a.symbol[0]}{a.symbol[1] ? <tspan fontSize={10 * u} dy={3 * u}>{a.symbol[1]}</tspan> : null}
    </text>)}
  </g>;
}

export interface EngineDrawingProps extends Omit<EngineProps, 'u' | 'box'> {
  readonly stage: Box;
  /** The words that stand for the picture. */
  readonly label: string;
  readonly testId?: string;
}
/** The engine as a drawing of its own: it measures itself when it appears, so its labels keep their size wherever it is put. */
export function EngineDrawing({ stage, label, testId, ...engine }: EngineDrawingProps) {
  const box = svgBox(stage), { svg, u } = useStageScale(box.width);
  // Nothing on the drawing is dragged, so a finger on it must still scroll the page.
  return <svg ref={svg} className={box.height > box.width ? 'vel-stage d01-still d01-tall' : 'vel-stage d01-still'} viewBox={`${box.x} ${box.y} ${box.width} ${box.height}`} role="img" aria-label={label} data-testid={testId}
    data-crank-angle={(engine.d.crankAngleRad * 180 / Math.PI).toFixed(1)}>
    <Engine {...engine} box={box} u={u} />
  </svg>;
}

/** A short piece of the line of an arrow, for the key. */
export function ArrowSample({ k }: { k: ArrowKey }) {
  const look = ARROW_LOOK[k];
  return <svg className="d01-sample" width="28" height="10" aria-hidden="true">
    <line x1="0" x2="20" y1="5" y2="5" stroke={look.colour} strokeWidth={Math.min(4, look.width)} strokeDasharray={look.dash?.join(' ')} />
    <path d="M28 5L19 1V9Z" fill={look.colour} />
  </svg>;
}
/** The key of the force arrows: symbol, the body it acts on, its size and which way it pushes. */
export function ForceKey({ arrows, values = true, testId }: { arrows: readonly ForceArrow[]; values?: boolean; testId?: string }) {
  return <ul className="d01-key" aria-label="The forces drawn" data-testid={testId}>
    {arrows.map((a) => <li key={a.key} data-key={a.key}><ArrowSample k={a.key} /><span><strong>{a.symbol[0]}{a.symbol[1] ? <sub>{a.symbol[1]}</sub> : null}</strong> {values ? forceLine(a) : a.name}</span></li>)}
  </ul>;
}

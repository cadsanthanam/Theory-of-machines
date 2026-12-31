// The drawn linkage of D10, its free-body diagrams and force arrows. Drawing only: positions, arrows and couples are passed in from view.ts
// (which reads them from model.ts), and nothing here computes a force. Sizes meant for the screen are multiplied by `u`, the stage units (mm)
// per screen pixel, so labels and arrow heads keep their size on every screen. The linkage is drawn in the style of the Chapter 2 four-bar.
import type { PointerEvent as ReactPointerEvent } from 'react';
import { useEffect, useRef } from 'react';
import { useStageScale } from '../../src/shared/gears/useStageScale';
import { LINKS, MIN_ARROW_PX, POINT_LABEL, SQUARE_MM, freeBodies, poseOf } from './view';
import type { Arrow, Box, Couple, FreeBody, PointName } from './view';
import type { D10Params, D10Query, Vec } from './model';

/** A frame of the linkage (mm, y up) as the viewBox of a drawing (y down). */
export const svgBox = (stage: Box): Box => ({ x: stage.x, y: -(stage.y + stage.height) + 0, width: stage.width, height: stage.height });

export type Pose = Partial<Readonly<Record<PointName, Vec>>>;
export interface Bar { readonly name: 'frame' | 'crank' | 'coupler' | 'rocker'; readonly from: PointName; readonly to: PointName }

/**
 * The letter and subscript beside each arrow and couple. Numbers are written with the subscript digits themselves, as in the lesson's text, so
 * that the words a screen reader meets are those of the page.
 */
const SYMBOLS: Readonly<Record<string, readonly [string, string]>> = {
  F12: ['F', '₁₂'], F32: ['F', '₃₂'], F23: ['F', '₂₃'], F43: ['F', '₄₃'], F34: ['F', '₃₄'], F14: ['F', '₁₄'], F21: ['F', '₂₁'], F41: ['F', '₄₁'], F41b: ['F', '₄₁'],
  inertia3: ['F', 'I₃'], inertia4: ['F', 'I₄'], weight2: ['W', '₂'], weight3: ['W', '₃'], weight4: ['W', '₄'], sum: ['F', 'frame'],
  aA: ['a', 'A'], aB: ['a', 'B'], aG3: ['a', 'G₃'], aG4: ['a', 'G₄'], T: ['T', ''], M4: ['M', '₄'], C3: ['C', 'I₃'], C4: ['C', 'I₄'],
};
/** A subscript as its letters and its subscript digits. */
const partsOf = (sub: string): readonly [string, string] => { const digits = /[₀-₉]*$/.exec(sub)![0]; return [sub.slice(0, sub.length - digits.length), digits]; };
export const symbolOf = (key: string): readonly [string, string] => SYMBOLS[key] ?? [key, ''];

interface Look { readonly colour: string; readonly width: number; readonly dash?: readonly number[]; readonly heads?: 2 }
/** Colour is never the only cue: each arrow has its letter beside it, and the kinds differ in dashes, weight or heads. */
export function lookOf(key: string): Look {
  if (key.startsWith('inertia') || key === 'C3' || key === 'C4') return { colour: 'var(--marker)', width: 3, dash: [7, 4] };
  if (key.startsWith('weight')) return { colour: 'var(--output)', width: 3, dash: [2, 3] };
  if (key.startsWith('a')) return { colour: 'var(--accent)', width: 2.5, heads: 2 };
  if (key === 'sum') return { colour: 'var(--accent)', width: 5 };
  // The second copy of a force, drawn from the tip of another to add the two.
  if (key === 'F41b') return { colour: 'var(--coupler)', width: 2.5, dash: [5, 4] };
  if (key === 'T') return { colour: 'var(--accent)', width: 3 };
  if (key === 'M4') return { colour: 'var(--output)', width: 3 };
  return { colour: 'var(--coupler)', width: 3.5 };
}

interface Rect { x0: number; y0: number; x1: number; y1: number }
const overlaps = (a: Rect, b: Rect) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;
/** The room a label takes, centred on a point. A letter of 13 px is about 8.5 px wide, a subscript about 6.5. */
const roomOf = ([x, y]: Vec, chars: number, subs: number, u: number): Rect => {
  const w = (8.5 * chars + 6.5 * subs + 3) * u;
  return { x0: x - w / 2, x1: x + w / 2, y0: y - 8 * u, y1: y + 8 * u };
};
/**
 * The first of the candidate places inside the stage that is clear of the labels placed before and of the lines; failing that, one clear of the
 * labels; failing that, the first one, brought inside.
 */
function place(candidates: readonly Vec[], chars: number, subs: number, u: number, box: Box, taken: Rect[], lines: readonly Rect[]): Vec {
  const fits = (r: Rect) => r.x0 >= box.x && r.x1 <= box.x + box.width && r.y0 >= box.y && r.y1 <= box.y + box.height;
  const clear = (c: Vec, avoid: readonly Rect[]) => { const r = roomOf(c, chars, subs, u); return fits(r) && !avoid.some((t) => overlaps(r, t)); };
  const inward = ([x, y]: Vec): Vec => {
    const w = roomOf([0, 0], chars, subs, u).x1;
    return [Math.min(box.x + box.width - w, Math.max(box.x + w, x)), Math.min(box.y + box.height - 8 * u, Math.max(box.y + 8 * u, y))];
  };
  const at = candidates.find((c) => clear(c, taken) && clear(c, lines)) ?? candidates.find((c) => clear(c, taken))
    ?? candidates.map(inward).find((c) => clear(c, taken)) ?? inward(candidates[0]!);
  taken.push(roomOf(at, chars, subs, u));
  return at;
}
const halo = (u: number) => ({ stroke: 'var(--stage)', strokeWidth: 3.5 * u, strokeLinejoin: 'round' as const, paintOrder: 'stroke' as const });
/** Small boxes along a line, so that labels keep off it where they can. */
function along(p: Vec, q: Vec, u: number): Rect[] {
  const n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / (6 * u))), out: Rect[] = [];
  for (let i = 0; i <= n; i++) {
    const x = p[0] + ((q[0] - p[0]) * i) / n, y = p[1] + ((q[1] - p[1]) * i) / n;
    out.push({ x0: x - 2.5 * u, x1: x + 2.5 * u, y0: y - 2.5 * u, y1: y + 2.5 * u });
  }
  return out;
}
const ring = (c: Vec, k: number): Vec[] => [[c[0] - k, c[1] - k], [c[0] + k, c[1] - k], [c[0] - k, c[1] + k], [c[0] + k, c[1] + k], [c[0] - 1.3 * k, c[1]], [c[0] + 1.3 * k, c[1]], [c[0], c[1] - 1.4 * k], [c[0], c[1] + 1.4 * k]];

export interface SceneProps {
  readonly pose: Pose;
  readonly bars: readonly Bar[];
  /** The viewBox of the drawing and the stage units per screen pixel. */
  readonly box: Box;
  readonly u: number;
  readonly arrows?: readonly Arrow[];
  readonly couples?: readonly Couple[];
  /** Pivots drawn as fixed to the ground. */
  readonly supports?: readonly PointName[];
  /** The radius of the path of the crank pin, drawn dashed around O₂. */
  readonly crankCircleMm?: number;
  readonly linkNames?: boolean;
  /** Words in the top left corner, one line each. */
  readonly notes?: readonly string[];
  readonly axes?: boolean;
  /** Draws the direction of gravity. */
  readonly gravity?: boolean;
}

/** One drawing: links, joints, arrows and couples, with the labels placed so that they keep apart. */
export function Scene({ pose, bars, box, u, arrows = [], couples = [], supports = [], crankCircleMm, linkNames = false, notes = [], axes = false, gravity = false }: SceneProps) {
  const to = ([x, y]: Vec): Vec => [x, -y + 0];
  const names = Object.keys(pose) as PointName[], point = (n: PointName) => to(pose[n]!);
  const joints = names.filter((n) => !n.startsWith('G')), centres = names.filter((n) => n.startsWith('G'));
  const grid: number[] = [], rows: number[] = [];
  for (let x = Math.ceil(box.x / SQUARE_MM) * SQUARE_MM; x <= box.x + box.width; x += SQUARE_MM) grid.push(x);
  for (let y = Math.ceil(box.y / SQUARE_MM) * SQUARE_MM; y <= box.y + box.height; y += SQUARE_MM) rows.push(y);

  const taken: Rect[] = [], lines: Rect[] = [];
  for (const n of names) { const p = point(n); taken.push({ x0: p[0] - 4.5 * u, x1: p[0] + 4.5 * u, y0: p[1] - 4.5 * u, y1: p[1] + 4.5 * u }); }
  for (const b of bars) lines.push(...along(point(b.from), point(b.to), u));

  // The words in the corners come first: nothing else may stand on them.
  const corner = notes.map((text, i): { text: string; x: number; y: number } => ({ text, x: box.x + 6 * u, y: box.y + (16 + 17 * i) * u }));
  for (const c of corner) taken.push({ x0: c.x, x1: c.x + 7.6 * c.text.length * u, y0: c.y - 12 * u, y1: c.y + 4 * u });
  const axisAt: Vec = [box.x + 8 * u, box.y + box.height - 8 * u];
  if (axes) taken.push({ x0: axisAt[0] - 4 * u, x1: axisAt[0] + 42 * u, y0: axisAt[1] - 42 * u, y1: axisAt[1] + 4 * u });
  const gAt: Vec = [box.x + box.width - 16 * u, box.y + 8 * u];
  if (gravity) taken.push({ x0: gAt[0] - 10 * u, x1: gAt[0] + 10 * u, y0: gAt[1], y1: gAt[1] + 40 * u });

  // Arrows: each starts at its point; one that would lie along a link is drawn just beside it.
  const drawn = arrows.map((a) => {
    let start = to(a.atMm);
    const end = to([a.atMm[0] + a.vecMm[0], a.atMm[1] + a.vecMm[1]]);
    const dx = end[0] - start[0], dy = end[1] - start[1], length = Math.hypot(dx, dy);
    const e: Vec = length > 1e-9 ? [dx / length, dy / length] : [1, 0], n: Vec = [-e[1], e[0]];
    const under = bars.some((b) => {
      const p = point(b.from), q = point(b.to), lx = q[0] - p[0], ly = q[1] - p[1], l = Math.hypot(lx, ly) || 1;
      const offLine = Math.abs((start[0] - p[0]) * ly - (start[1] - p[1]) * lx) / l, turn = Math.abs(e[0] * ly - e[1] * lx) / l;
      if (offLine > 0.5 || turn > 0.17) return false;
      const reach = ((start[0] - p[0]) * lx + (start[1] - p[1]) * ly) / l, way = e[0] * lx + e[1] * ly > 0 ? 1 : -1;
      return way > 0 ? reach < l - 1 : reach > 1;
    });
    let tip = end;
    if (under) { start = [start[0] + n[0] * 7 * u, start[1] + n[1] * 7 * u]; tip = [end[0] + n[0] * 7 * u, end[1] + n[1] * 7 * u]; }
    const small = length < MIN_ARROW_PX * u;
    const head = Math.min(10 * u, 0.6 * length), half = 0.48 * head;
    const triangle = (back: number) => {
      const top: Vec = [tip[0] - e[0] * back, tip[1] - e[1] * back], base: Vec = [top[0] - e[0] * head, top[1] - e[1] * head];
      return `${top.join(',')} ${base[0] + n[0] * half},${base[1] + n[1] * half} ${base[0] - n[0] * half},${base[1] - n[1] * half}`;
    };
    const look = lookOf(a.key), shaft: Vec = [tip[0] - e[0] * head * (look.heads ? 1.9 : 0.9), tip[1] - e[1] * head * (look.heads ? 1.9 : 0.9)];
    if (!small) lines.push(...along(start, tip, u));
    return { a, look, start, tip, shaft, e, n, small, heads: small ? [] : look.heads ? [triangle(0), triangle(head * 0.85)] : [triangle(0)] };
  });

  // Couples: three quarters of a circle round their point, the head showing the sense.
  const arcs = couples.filter((c) => c.sense !== 'none').map((c) => {
    const centre = to(c.atMm), radius = (c.key === 'T' || c.key === 'M4' ? 17 : 13) * u, way = c.sense === 'counter-clockwise' ? 1 : -1;
    const from = c.key === 'M4' ? (way > 0 ? -20 : 200) : (way > 0 ? -45 : 225);
    const at = (deg: number): Vec => [centre[0] + radius * Math.cos((deg * Math.PI) / 180), centre[1] - radius * Math.sin((deg * Math.PI) / 180)];
    const path = Array.from({ length: 28 }, (_, i) => at(from + (way * 250 * i) / 27)), last = from + way * 250, end = at(last);
    const tangent: Vec = [-way * Math.sin((last * Math.PI) / 180), -way * Math.cos((last * Math.PI) / 180)], across: Vec = [-tangent[1], tangent[0]];
    const tip: Vec = [end[0] + tangent[0] * 6 * u, end[1] + tangent[1] * 6 * u], base: Vec = [end[0] - tangent[0] * 3 * u, end[1] - tangent[1] * 3 * u];
    for (const p of path) lines.push({ x0: p[0] - 2 * u, x1: p[0] + 2 * u, y0: p[1] - 2 * u, y1: p[1] + 2 * u });
    return { c, centre, radius, look: lookOf(c.key), d: 'M' + path.map((p) => p.join(' ')).join('L'), head: `${tip.join(',')} ${base[0] + across[0] * 5 * u},${base[1] + across[1] * 5 * u} ${base[0] - across[0] * 5 * u},${base[1] - across[1] * 5 * u}` };
  });

  // Point names, away from the links that meet there.
  const pointNames = names.map((name) => {
    const p = point(name);
    let ax = 0, ay = 0;
    for (const b of bars) {
      const other = b.from === name ? b.to : b.to === name ? b.from : null;
      if (!other) continue;
      const q = point(other), l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      ax += (q[0] - p[0]) / l; ay += (q[1] - p[1]) / l;
    }
    const l = Math.hypot(ax, ay), away: Vec[] = l > 0.1 ? [[p[0] - (ax / l) * 14 * u, p[1] - (ay / l) * 14 * u]] : [];
    const label = POINT_LABEL[name];
    const at = place([...away, ...ring(p, 12 * u), ...ring(p, 20 * u), ...ring(p, 28 * u)], label.length, 0, u, box, taken, lines);
    return { name, label, at };
  });

  const tagged = (key: string, candidates: readonly Vec[]) => {
    const [base, sub] = symbolOf(key);
    return { base, sub, at: place(candidates, base.length, sub.length, u, box, taken, lines) };
  };
  const arcTags = arcs.map(({ c, centre, radius }) => ({ key: c.key, ...tagged(c.key, [
    [centre[0], centre[1] - radius - 10 * u], [centre[0] - radius - 13 * u, centre[1]], [centre[0] + radius + 13 * u, centre[1]], [centre[0], centre[1] + radius + 12 * u],
    ...ring(centre, radius + 9 * u), ...ring(centre, radius + 20 * u),
  ]) }));
  const arrowTags = drawn.map(({ a, start, tip, e, n, small }) => {
    if (small) return { key: a.key, ...tagged(a.key, [...ring(start, 14 * u), ...ring(start, 24 * u)]) };
    const at = (ahead: number, side: number, from: Vec = tip): Vec => [from[0] + e[0] * ahead * u + n[0] * side * u, from[1] + e[1] * ahead * u + n[1] * side * u];
    const mid: Vec = [(start[0] + tip[0]) / 2, (start[1] + tip[1]) / 2];
    return { key: a.key, ...tagged(a.key, [at(13, 0), at(-4, 15), at(-4, -15), at(0, 14, mid), at(0, -14, mid), at(10, 16), at(10, -16), at(26, 0), at(-18, 17), at(-18, -17), at(0, 27, mid), at(0, -27, mid), at(36, 0), at(14, 26), at(14, -26), ...ring(tip, 26 * u)]) };
  });
  const barNames = !linkNames ? [] : bars.filter((b) => b.name !== 'frame' || linkNames).map((b) => {
    const p = point(b.from), q = point(b.to), mid: Vec = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
    const n: Vec = [-(q[1] - p[1]) / l, (q[0] - p[0]) / l], half = 4.3 * b.name.length;
    const off = (k: number): Vec => [mid[0] + n[0] * k * u, mid[1] + n[1] * k * u];
    const beside: Vec[] = [[mid[0] - (half + 8) * u, mid[1]], [mid[0] + (half + 8) * u, mid[1]]];
    return { name: b.name, at: place([off(14), off(-14), ...beside, [mid[0], mid[1] - 16 * u], [mid[0], mid[1] + 18 * u], off(26), off(-26)], b.name.length, 0, u, box, taken, lines) };
  });
  // A letter subscript is set small and low; the subscript digits are glyphs that are small and low already.
  const tag = (t: { base: string; sub: string; at: Vec }, key: string) => {
    const [letters, digits] = partsOf(t.sub);
    return <text key={key} x={t.at[0]} y={t.at[1] + 4.5 * u} fontSize={14 * u} fontWeight={700} textAnchor="middle" fill="var(--text)" data-tag={key} {...halo(u)}>
      {t.base}{letters ? <tspan fontSize={10.5 * u} dy={3 * u}>{letters}{digits ? <tspan fontSize={14 * u}>{digits}</tspan> : null}</tspan> : digits}
    </text>;
  };

  return <g data-rig="true">
    <g stroke="var(--grid)" strokeWidth={u} data-grid="true">
      {grid.map((x) => <line key={'x' + x} x1={x} x2={x} y1={box.y} y2={box.y + box.height} />)}
      {rows.map((y) => <line key={'y' + y} x1={box.x} x2={box.x + box.width} y1={y} y2={y} />)}
    </g>
    {crankCircleMm ? <circle cx={0} cy={0} r={crankCircleMm} fill="none" stroke="var(--muted)" strokeWidth={u} strokeDasharray={`${3 * u} ${4 * u}`} /> : null}
    {supports.map((n) => { const p = point(n); return <path key={n} d={`M${p[0] - 8 * u} ${p[1] + 13 * u}L${p[0]} ${p[1]}L${p[0] + 8 * u} ${p[1] + 13 * u}Z`} fill="var(--surface)" stroke="var(--ground)" strokeWidth={1.3 * u} />; })}
    {bars.map((b) => { const p = point(b.from), q = point(b.to); return <line key={b.name} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={b.name === 'crank' ? 'var(--text)' : 'var(--ground)'} strokeWidth={(b.name === 'crank' ? 5.5 : 4) * u} strokeLinecap="round" data-link={b.name} />; })}
    {joints.map((n) => { const p = point(n); return <circle key={n} cx={p[0]} cy={p[1]} r={4 * u} fill="var(--surface)" stroke="var(--text)" strokeWidth={1.5 * u} data-joint={n} />; })}
    {centres.map((n) => { const p = point(n); return <g key={n} data-centre={n}><circle cx={p[0]} cy={p[1]} r={4.5 * u} fill="var(--surface)" stroke="var(--text)" strokeWidth={1.2 * u} />
      <path d={`M${p[0]} ${p[1]}h${4.5 * u}a${4.5 * u} ${4.5 * u} 0 0 0 ${-4.5 * u} ${-4.5 * u}ZM${p[0]} ${p[1]}h${-4.5 * u}a${4.5 * u} ${4.5 * u} 0 0 0 ${4.5 * u} ${4.5 * u}Z`} fill="var(--text)" /></g>; })}
    {drawn.map(({ a, look, start, shaft, small, heads }) => <g key={a.key} data-arrow={a.key} data-size={a.size.toFixed(3)} data-small={small || undefined}>
      {small ? <circle cx={start[0]} cy={start[1]} r={7 * u} fill="none" stroke={look.colour} strokeWidth={2 * u} />
        : <line x1={start[0]} y1={start[1]} x2={shaft[0]} y2={shaft[1]} stroke={look.colour} strokeWidth={look.width * u} strokeDasharray={look.dash?.map((v) => v * u).join(' ')} />}
      {heads.map((points) => <polygon key={points} points={points} fill={look.colour} />)}
    </g>)}
    {arcs.map(({ c, look, d, head }) => <g key={c.key} data-couple={c.key} data-sense={c.sense}>
      <path d={d} fill="none" stroke={look.colour} strokeWidth={look.width * u} strokeDasharray={c.dashed ? `${5 * u} ${3 * u}` : undefined} />
      <polygon points={head} fill={look.colour} />
    </g>)}
    {axes ? <g stroke="var(--muted)" strokeWidth={1.5 * u} fill="none">
      <path d={`M${axisAt[0]} ${axisAt[1] - 28 * u}V${axisAt[1]}H${axisAt[0] + 28 * u}`} />
      <path d={`M${axisAt[0] + 23 * u} ${axisAt[1] - 4 * u}l${5 * u} ${4 * u}l${-5 * u} ${4 * u}M${axisAt[0] - 4 * u} ${axisAt[1] - 23 * u}l${4 * u} ${-5 * u}l${4 * u} ${5 * u}`} />
      <text x={axisAt[0] + 33 * u} y={axisAt[1] + 1 * u} fontSize={13 * u} fill="var(--text)" stroke="none">x</text>
      <text x={axisAt[0] - 3 * u} y={axisAt[1] - 32 * u} fontSize={13 * u} fill="var(--text)" stroke="none">y</text>
    </g> : null}
    {gravity ? <g data-gravity="true">
      <path d={`M${gAt[0]} ${gAt[1]}v${22 * u}`} stroke="var(--text)" strokeWidth={2 * u} />
      <path d={`M${gAt[0]} ${gAt[1] + 28 * u}l${-5 * u} ${-8 * u}h${10 * u}Z`} fill="var(--text)" />
      <text x={gAt[0]} y={gAt[1] + 40 * u} fontSize={13 * u} textAnchor="middle" fill="var(--text)">g</text>
    </g> : null}
    {pointNames.map(({ name, label, at }) => <text key={name} x={at[0]} y={at[1] + 4.5 * u} fontSize={14 * u} textAnchor="middle" fill="var(--text)" data-point={name} {...halo(u)}>{label}</text>)}
    {arcTags.map((t) => tag(t, t.key))}
    {arrowTags.map((t) => tag(t, t.key))}
    {barNames.map(({ name, at }) => <text key={name} x={at[0]} y={at[1] + 4.5 * u} fontSize={13 * u} textAnchor="middle" fill="var(--muted)" {...halo(u)}>{name}</text>)}
    {corner.map((c) => <text key={c.text} x={c.x} y={c.y} fontSize={13 * u} fontWeight={600} fill="var(--text)" data-note="true" {...halo(u)}>{c.text}</text>)}
  </g>;
}

export type DrawingProps = Omit<SceneProps, 'box' | 'u'> & {
  readonly stage: Box;
  /** The words that stand for the picture. */
  readonly label: string;
  readonly testId?: string;
  readonly className?: string;
  /** Given: the crank pin can be dragged round O₂. */
  readonly onAngle?: (deg: number) => void;
};
/** A drawing of its own: it measures itself when it appears, so its labels keep their size wherever it is put. */
export function Drawing({ stage, label, testId, className, onAngle, ...scene }: DrawingProps) {
  const box = svgBox(stage), { svg, u } = useStageScale(box.width), dragging = useRef(false), hit = useRef<SVGCircleElement>(null), draggable = Boolean(onAngle);
  // A finger that starts on the pin drags the crank; anywhere else on the drawing it scrolls the page. Needs a listener that is not passive.
  useEffect(() => {
    const el = hit.current;
    if (!el) return;
    const hold = (e: TouchEvent) => e.preventDefault();
    el.addEventListener('touchstart', hold, { passive: false });
    return () => el.removeEventListener('touchstart', hold);
  }, [draggable]);
  const angleOf = (e: ReactPointerEvent<SVGElement>) => {
    const m = svg.current?.getScreenCTM();
    if (!m) return;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    onAngle!((Math.round((Math.atan2(-p.y, p.x) * 180) / Math.PI) + 360) % 360);
  };
  const A = scene.pose.A;
  return <svg ref={svg} className={className ? `d10-stage ${className}` : 'd10-stage'} viewBox={`${box.x} ${box.y} ${box.width} ${box.height}`} role="img" aria-label={label} data-testid={testId}>
    <Scene {...scene} box={box} u={u} />
    {onAngle && A ? <circle ref={hit} className="d10-hit" cx={A[0]} cy={-A[1]} r={22 * u} data-testid="d10-hit"
      // Without preventDefault the press starts a text selection, and the next drag only drags that selection. The default would also have
      // moved the keyboard focus to the group round the drawing, so that is done here.
      onPointerDown={(e) => { e.preventDefault(); e.currentTarget.closest<HTMLElement>('[tabindex]')?.focus({ preventScroll: true }); dragging.current = true; e.currentTarget.setPointerCapture?.(e.pointerId); }}
      onPointerMove={(e) => { if (dragging.current) angleOf(e); }}
      onPointerUp={() => { dragging.current = false; }} onPointerCancel={() => { dragging.current = false; }} /> : null}
  </svg>;
}

/** The whole linkage at one query of the model. */
export const linkagePose = (q: D10Query, frameMm?: number): Pose => { const at = poseOf(q, frameMm); return { O2: at.O2, A: at.A, B: at.B, O4: at.O4 }; };
export const LINKAGE_BARS: readonly Bar[] = LINKS;
export const SUPPORTS: readonly PointName[] = ['O2', 'O4'];

// ---- Free-body diagrams.
const bodyBar = (b: FreeBody): Bar => ({ name: b.key, from: b.points[0]!, to: b.points[b.points.length - 1]! });
export const bodyPose = (b: FreeBody, at: Readonly<Record<PointName, Vec>>): Pose => Object.fromEntries(b.points.map((n) => [n, at[n]]));
/** One frame size for all the diagrams, so that they share one scale; each is centred on its own link and arrows. */
export function bodyStages(bodies: readonly FreeBody[], at: Readonly<Record<PointName, Vec>>, margin = 17): readonly Box[] {
  const extents = bodies.map((b) => {
    const points: Vec[] = [...b.points.map((n) => at[n]), ...b.forces.map((a): Vec => [a.atMm[0] + a.vecMm[0], a.atMm[1] + a.vecMm[1]])];
    const xs = points.map((p) => p[0]), ys = points.map((p) => p[1]);
    return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
  });
  const width = Math.max(110, ...extents.map((e) => e.x1 - e.x0 + 2 * margin)), height = Math.max(80, ...extents.map((e) => e.y1 - e.y0 + 2 * margin));
  return extents.map((e) => ({ x: (e.x0 + e.x1 - width) / 2, y: (e.y0 + e.y1 - height) / 2, width, height }));
}
export function BodyDrawing({ body, at, stage, label }: { body: FreeBody; at: Readonly<Record<PointName, Vec>>; stage: Box; label: string }) {
  return <Drawing stage={stage} label={label} pose={bodyPose(body, at)} bars={[bodyBar(body)]} arrows={body.forces} couples={body.couples} />;
}

// ---- Keys.
function Sample({ k }: { k: string }) {
  const look = lookOf(k);
  return <svg className="d10-sample" width="28" height="12" aria-hidden="true">
    <line x1="0" x2="20" y1="6" y2="6" stroke={look.colour} strokeWidth={Math.min(4, look.width)} strokeDasharray={look.dash?.join(' ')} />
    <path d={look.heads ? 'M28 6L21 2V10ZM22 6L15 2V10Z' : 'M28 6L19 2V10Z'} fill={look.colour} />
  </svg>;
}
/** The key of a drawing: the symbol, what it is and its size, from view.ts's label. */
export function Key({ items, testId, label = 'The forces and couples drawn' }: { items: readonly { readonly key: string; readonly label: string }[]; testId?: string; label?: string }) {
  if (!items.length) return null;
  return <ul className="d10-key" aria-label={label} data-testid={testId}>
    {items.map((a) => {
      const [base, sub] = symbolOf(a.key), [letters, digits] = partsOf(sub);
      // An acceleration's own label starts with its symbol.
      return <li key={a.key} data-key={a.key}><Sample k={a.key} /><span>{a.key.startsWith('a') ? null : <><strong>{base}{letters ? <sub>{letters}</sub> : null}{digits}</strong> </>}{a.label}</span></li>;
    })}
  </ul>;
}

const bodyWords = (b: FreeBody, values: boolean): string =>
  `Free-body diagram of the ${b.key} alone: ${[...b.forces, ...b.couples].map((a) => (values ? a.label : a.name)).join('; ')}.`;

/**
 * The three moving links, each drawn alone. In the order of solution they are the rocker, the coupler, the force sums and the crank.
 * Without `values` no size is shown or read out: the diagrams then leave the answers to the learner.
 */
export function FreeBodies({ q, params, nPerSquare, values = true, order = false }: { q: D10Query; params: D10Params; nPerSquare: number; values?: boolean; order?: boolean }) {
  const at = poseOf(q, 1000 * params.frameM), found = freeBodies(q, params, nPerSquare);
  const bodies = order ? [...found].sort((a, b) => a.step - b.step) : found, stages = bodyStages(bodies, at);
  return <div className="d10-bodies" data-testid="d10-bodies">
    {bodies.map((b, i) => <div key={b.key} className="d10-body" data-body={b.key}>
      <p className="d10-body-title">{order ? `Step ${b.step}: ${b.key}` : b.title}, moments about {POINT_LABEL[b.momentsAbout]}</p>
      <BodyDrawing body={b} at={at} stage={stages[i]!} label={bodyWords(b, values)} />
      {values ? <Key items={[...b.forces, ...b.couples]} label={`Forces and couples on the ${b.key}`} /> : null}
      {order && b.key === 'coupler' ? <p className="d10-body-title">Step 3: the force sums on each link then give the forces at O₄, A and O₂.</p> : null}
    </div>)}
  </div>;
}

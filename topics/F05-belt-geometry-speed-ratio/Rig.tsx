// The belt drive drawn in its plane, seen along the shafts, and the belt laid out straight against a ruler. Every position comes from
// view.ts, which takes it from the model; this file only turns positions into shapes. `u` is stage units per screen pixel.
import type { ReactNode, SVGProps } from 'react';
import { TurnArrow } from '../../src/shared/gears/TurnArrow';
import { useStageScale } from '../../src/shared/gears/useStageScale';
import type { Vec } from '../../src/shared/kinematics/arrows';
import type { F05Input } from './model';
import { DRIVE_STAGE, dataOf, driveScene, gammaCorner, jointMarks, markAt, toStage, unrolled } from './view';
import type { Arc } from './view';

/** The four parts of the belt, in the order it runs. The numbers carry the meaning; the colours only help. */
export const PIECE_COLOURS = ['var(--moving)', 'var(--output)', 'var(--coupler)', 'var(--marker)'] as const;

const on = (c: Vec, r: number, rad: number): Vec => [c[0] + r * Math.cos(rad), c[1] - r * Math.sin(rad)];
const pt = (v: Vec): string => `${v[0].toFixed(2)} ${v[1].toFixed(2)}`;
const toward = (from: Vec, to: Vec, f: number): Vec => [from[0] + (to[0] - from[0]) * f, from[1] + (to[1] - from[1]) * f];
const unit = (from: Vec, to: Vec): Vec => { const x = to[0] - from[0], y = to[1] - from[1], n = Math.hypot(x, y) || 1; return [x / n, y / n]; };
/** An arc of the belt, or the first fraction `f` of it. */
export function arcPath(a: Arc, f = 1): string {
  const sweep = a.sweepRad * f;
  return `M${pt(on(a.centre, a.radius, a.startRad))}A${a.radius} ${a.radius} 0 ${Math.abs(sweep) > Math.PI ? 1 : 0} ${sweep > 0 ? 0 : 1} ${pt(on(a.centre, a.radius, a.startRad + sweep))}`;
}
const sectorPath = (a: Arc): string => `M${pt(a.centre)}L${arcPath(a).slice(1)}Z`;
/** The first fraction of each of the four parts: 0 to 1, from the distance along the belt that has been covered. */
export function covered(p: F05Input, lSI: number): readonly number[] {
  return unrolled(p).pieces.map((piece) => Math.min(1, Math.max(0, (lSI - piece.startM) / piece.lengthM)));
}

function SpeedArrow({ from, to, u }: { from: Vec; to: Vec; u: number }) {
  const [dx, dy] = unit(from, to), h = 9 * u;
  const base: Vec = [to[0] - dx * h, to[1] - dy * h];
  return <g data-speed="true">
    <line x1={from[0]} y1={from[1]} x2={base[0]} y2={base[1]} stroke="var(--marker)" strokeWidth={2.5 * u} />
    <path d={`M${pt(to)}L${pt([base[0] - dy * h * 0.5, base[1] + dx * h * 0.5])}L${pt([base[0] + dy * h * 0.5, base[1] - dx * h * 0.5])}Z`} fill="var(--marker)" />
  </g>;
}

/** γ at the small pulley: a dashed line parallel to the line of centres, an arc up to straight part 1, and the letter beside it. */
function GammaMark({ p, u }: { p: F05Input; u: number }) {
  const corner = gammaCorner(p);
  if (!corner) return null;
  const { at, rad } = corner, L = Math.min(170, 0.65 * corner.reach), r = 0.82 * L;
  const end: Vec = [at[0] + r * Math.cos(rad), at[1] + r * Math.sin(rad)];
  // The letter follows the dashed line, but does not sit across the rim of the large pulley: it goes just inside it.
  // The rim is taken at the height of the letter, where the circle is narrower than at its centre.
  const c2 = toStage(dataOf(p).centres[1]), R = 500 * DRIVE_STAGE.unitsPerMm * p.drivenDiameterM, baseline = at[1] + (rad > 0 ? -2 * u : 11 * u);
  const rim = c2[0] - Math.sqrt(Math.max(0, R * R - (baseline - 4 * u - c2[1]) ** 2));
  const next = at[0] + L + 3 * u, letter = next < rim + 3 * u && next + 8 * u > rim - 3 * u ? rim + 4 * u : next;
  return <g data-gamma-mark="true">
    <line x1={at[0]} y1={at[1]} x2={at[0] + L} y2={at[1]} stroke="var(--error)" strokeWidth={u} strokeDasharray={`${4 * u} ${3 * u}`} />
    <path d={`M${pt([at[0] + r, at[1]])}A${r} ${r} 0 0 ${rad > 0 ? 1 : 0} ${pt(end)}`} fill="none" stroke="var(--error)" strokeWidth={1.4 * u} />
    <text x={letter} y={baseline} fontSize={12 * u} textAnchor="start">γ</text>
  </g>;
}

/** The right-angled triangle behind sin γ: the line of centres, the short side along one radius and a line parallel to a straight part. */
function Triangle({ p, u, cLabel }: { p: F05Input; u: number; cLabel: string }) {
  const d = dataOf(p), c1 = toStage(d.centres[0]), c2 = toStage(d.centres[1]), a = toStage(d.tangentPoints[0]);
  const r1 = 500 * DRIVE_STAGE.unitsPerMm * p.driverDiameterM, r2 = 500 * DRIVE_STAGE.unitsPerMm * p.drivenDiameterM;
  const n = unit(c2, a), short = p.drive === 'open' ? r2 - r1 : r2 + r1;
  const foot: Vec = [c2[0] + n[0] * short, c2[1] + n[1] * short];
  const back = unit(foot, c1), up = unit(foot, c2), k = 8 * u;
  const corner = `M${pt([foot[0] + back[0] * k, foot[1] + back[1] * k])}L${pt([foot[0] + (back[0] + up[0]) * k, foot[1] + (back[1] + up[1]) * k])}L${pt([foot[0] + up[0] * k, foot[1] + up[1] * k])}`;
  // On a crossed belt the triangle lies below the line of centres and the straight parts cross over it: the letters keep clear of both.
  const crossed = p.drive === 'crossed', apart = Math.hypot(c2[0] - c1[0], c2[1] - c1[1]);
  const mid = toward(c2, foot, 0.5);
  // γ goes far enough from the small pulley for the angle to hold the letter. On a crossed belt it sits between the
  // line of centres and the straight part that falls below it past the crossing, which is at the same angle γ.
  const rise = short / Math.sqrt(apart * apart - short * short), t = 0.6, side = Math.sign(foot[1] - c1[1]);
  const gamma: Vec = crossed
    ? [c1[0] + (c2[0] - c1[0]) * t, c1[1] + side * rise * (t - r1 / (r1 + r2)) * apart / 2]
    : toward(c1, toward(foot, c2, 0.5), 0.55);
  // The radius to each touching point, and a right angle where straight part 1 meets its two radii (SSOT 1.3, 3.2).
  const points = d.tangentPoints.map(toStage), centres = [c2, c1, c1, c2];
  const square = (at: Vec, centre: Vec, along: Vec) => {
    const i = unit(at, centre), j = unit(at, along);
    return `M${pt([at[0] + i[0] * k, at[1] + i[1] * k])}L${pt([at[0] + (i[0] + j[0]) * k, at[1] + (i[1] + j[1]) * k])}L${pt([at[0] + j[0] * k, at[1] + j[1] * k])}`;
  };
  return <g data-triangle={p.drive}>
    {points.map((q, i) => <line key={i} data-radius={i} x1={centres[i]![0]} y1={centres[i]![1]} x2={q[0]} y2={q[1]} stroke="var(--ground)" strokeWidth={1.2 * u} />)}
    <path data-square="driven" d={square(points[0]!, c2, points[1]!)} fill="none" stroke="var(--ground)" strokeWidth={u} />
    <path data-square="driver" d={square(points[1]!, c1, points[0]!)} fill="none" stroke="var(--ground)" strokeWidth={u} />
    <path d={`M${pt(c1)}L${pt(c2)}L${pt(foot)}Z`} fill="none" stroke="var(--error)" strokeWidth={1.6 * u} />
    <path d={corner} fill="none" stroke="var(--error)" strokeWidth={u} />
    <text x={c1[0] + (c2[0] - c1[0]) * (crossed ? 0.62 : 0.5)} y={c1[1] + (crossed ? -5 * u : 16 * u)} fontSize={12 * u} textAnchor="middle">{cLabel}</text>
    <text x={Math.min(mid[0] + 6 * u, DRIVE_STAGE.width - 40 * u)} y={mid[1] + 4 * u} fontSize={12 * u} textAnchor="start">{p.drive === 'open' ? 'R − r' : 'R + r'}</text>
    <text x={gamma[0]} y={gamma[1] + 4 * u} fontSize={12 * u} textAnchor="middle">γ</text>
  </g>;
}

export interface DriveProps {
  readonly p: F05Input;
  readonly label: string;
  readonly testId?: string;
  /** Show the angles of wrap and the belt-line angle. */
  readonly values?: boolean;
  /** The belt-speed arrows and their scale. */
  readonly speed?: boolean;
  /** The curved arrows of the pulleys, or of the driver alone. */
  readonly senses?: boolean | 'driver';
  /** The shaded angles of wrap; drawn unless this is false. */
  readonly wraps?: boolean;
  /** The straight parts numbered. */
  readonly numbers?: boolean;
  /** The mark on the belt and a spoke on each pulley, at this distance after `loops` whole belt lengths. */
  readonly mark?: { readonly lSI: number; readonly loops: number } | null;
  /** The belt coloured in its four parts, up to this distance. */
  readonly pieces?: number | null;
  readonly triangle?: boolean;
  /** The words along the long side of the triangle. */
  readonly longSide?: string;
  /** The marks where each straight part meets a curve. */
  readonly joints?: boolean;
  /** The belt speed written beside each of its arrows. */
  readonly speedLabels?: boolean;
  /** Lines written above the pulleys, at the left and at the right. */
  readonly heads?: readonly [readonly string[], readonly string[]];
  /** Up to three labels in a line under the drawing. */
  readonly foot?: readonly string[];
  /** A second case drawn dashed behind, for "the shafts move apart". */
  readonly ghost?: F05Input | null;
  readonly names?: boolean;
  readonly pointer?: SVGProps<SVGSVGElement> | undefined;
  readonly className?: string;
  readonly children?: (u: number) => ReactNode;
}

export function DriveDrawing({ p, label, testId, values, speed, senses, wraps = true, numbers, mark, pieces, triangle, longSide = 'C', joints, speedLabels, heads, foot, ghost, names = true, pointer, className, children }: DriveProps) {
  const { width, height } = DRIVE_STAGE, { svg, u } = useStageScale(width);
  const scene = driveScene(p), behind = ghost ? driveScene(ghost) : null;
  const belt = scene?.belt ?? null;
  const font = 12 * u;
  // Room above the drawing for the lines over the pulleys, or to keep the names clear of the numbers of the parts
  // when the shafts are close and the text is large; and below it for the labels in a row.
  const above = heads ? Math.max(heads[0].length, heads[1].length) * 15 * u : names ? 9 * u : 0, below = foot ? 18 * u : 0;

  const beltShape = (s: NonNullable<typeof belt>, dashed: boolean) => {
    const stroke = dashed ? 'var(--ground)' : 'var(--coupler)', w = (dashed ? 1.2 : 2.6) * u, dash = dashed ? `${5 * u} ${4 * u}` : undefined;
    const [s1, s2] = s.spans;
    return <g data-belt={dashed ? 'ghost' : 'live'} fill="none">
      {s.arcs.map((a) => <path key={a.pulley} d={arcPath(a)} stroke={stroke} strokeWidth={w} strokeDasharray={dash} />)}
      <line x1={s1!.from[0]} y1={s1!.from[1]} x2={s1!.to[0]} y2={s1!.to[1]} stroke={stroke} strokeWidth={w} strokeDasharray={dash} />
      {s.over ? <line x1={toward(s2!.from, s2!.to, 0.2)[0]} y1={toward(s2!.from, s2!.to, 0.2)[1]} x2={toward(s2!.from, s2!.to, 0.8)[0]} y2={toward(s2!.from, s2!.to, 0.8)[1]} stroke="var(--stage)" strokeWidth={w * 3.2} data-over="true" /> : null}
      <line x1={s2!.from[0]} y1={s2!.from[1]} x2={s2!.to[0]} y2={s2!.to[1]} stroke={stroke} strokeWidth={w} strokeDasharray={dash} />
    </g>;
  };

  const parts = () => {
    if (!belt || pieces === null || pieces === undefined) return null;
    const f = covered(p, pieces), [s1, s2] = belt.spans;
    const straight = (s: typeof s1, i: number) => { const end = toward(s!.from, s!.to, f[i]!); return <line key={i} data-part={i + 1} x1={s!.from[0]} y1={s!.from[1]} x2={end[0]} y2={end[1]} stroke={PIECE_COLOURS[i]} strokeWidth={5 * u} />; };
    const curve = (a: Arc, i: number) => <path key={i} data-part={i + 1} d={arcPath(a, f[i]!)} fill="none" stroke={PIECE_COLOURS[i]} strokeWidth={5 * u} />;
    return <g data-parts="true">{[straight(s1, 0), curve(belt.arcs[0]!, 1), straight(s2, 2), curve(belt.arcs[1]!, 3)].filter((_, i) => f[i]! > 0)}</g>;
  };

  /** A spoke on each pulley and a dot on the belt. */
  const moving = () => {
    if (!belt || !mark || !scene) return null;
    const now = markAt(p, mark.lSI), round = markAt(p, dataOf(p).beltLengthM);
    const turns = [now.driverTurnRad + mark.loops * round.driverTurnRad, now.drivenTurnRad + mark.loops * round.drivenTurnRad];
    return <g data-moving="true">
      {scene.pulleys.map((q, i) => { const end = on(q.centre, q.radius * 0.92, Math.PI / 2 + turns[i]!); return <line key={q.which} data-spoke={q.which} x1={q.centre[0]} y1={q.centre[1]} x2={end[0]} y2={end[1]} stroke="var(--moving)" strokeWidth={2 * u} />; })}
      <circle cx={now.at[0]} cy={now.at[1]} r={5 * u} fill="var(--marker)" stroke="var(--stage)" strokeWidth={1.5 * u} data-mark="true" data-piece={now.piece} />
    </g>;
  };

  const small = scene ? (p.driverDiameterM <= p.drivenDiameterM ? scene.pulleys[0] : scene.pulleys[1]) : null;
  const large = scene ? (small === scene.pulleys[0] ? scene.pulleys[1] : scene.pulleys[0]) : null;
  const wrapOf = (which: 'driver' | 'driven') => belt?.wraps.find((w) => w.pulley === which)?.label ?? '';

  return <svg ref={svg} className={'vel-stage f05-drive' + (className ? ' ' + className : '')} viewBox={`0 ${-above} ${width} ${height + above + below}`} role="img" aria-label={label} data-testid={testId} {...pointer}>
    {scene ? <>
      <line x1={scene.pulleys[0].centre[0]} y1={scene.pulleys[0].centre[1]} x2={scene.pulleys[1].centre[0]} y2={scene.pulleys[1].centre[1]} stroke="var(--ground)" strokeWidth={0.8 * u} strokeDasharray={`${8 * u} ${3 * u} ${2 * u} ${3 * u}`} />
      {behind ? <g>{behind.pulleys.map((q) => <circle key={q.which} cx={q.centre[0]} cy={q.centre[1]} r={q.radius} fill="none" stroke="var(--ground)" strokeWidth={u} strokeDasharray={`${5 * u} ${4 * u}`} />)}{behind.belt ? beltShape(behind.belt, true) : null}</g> : null}
      {scene.pulleys.map((q) => <circle key={q.which} data-pulley={q.which} cx={q.centre[0]} cy={q.centre[1]} r={q.radius} fill="var(--surface)" fillOpacity={0.75} stroke="var(--ground)" strokeWidth={1.4 * u} />)}
      {belt && wraps ? belt.wraps.map((a) => <path key={a.pulley} data-wrap={a.pulley} d={sectorPath(a)} fill="var(--accent-soft)" fillOpacity={0.7} />) : null}
      {scene.pulleys.map((q) => <circle key={q.which} cx={q.centre[0]} cy={q.centre[1]} r={2.2 * u} fill="var(--ground)" />)}
      {belt ? beltShape(belt, false) : null}
      {parts()}
      {moving()}
      {belt && senses ? scene.senses.filter((s) => senses === true || s.pulley === senses).map((s, i) => <TurnArrow key={s.pulley} centreMm={[scene.pulleys[i]!.centre[0], -scene.pulleys[i]!.centre[1]]} radiusMm={scene.pulleys[i]!.radius * 0.62} sense={s.words === 'anticlockwise' ? 1 : -1} u={u} />) : null}
      {speed ? scene.arrows.map((a, i) => <SpeedArrow key={i} from={a.from} to={a.to} u={u} />) : null}
      {triangle && belt ? <Triangle p={p} u={u} cLabel={longSide} /> : null}
      {joints ? jointMarks(p).map(({ at, out }, i) => <line key={i} data-joint={i} x1={at[0] - out[0] * 6 * u} y1={at[1] - out[1] * 6 * u} x2={at[0] + out[0] * 6 * u} y2={at[1] + out[1] * 6 * u} stroke="var(--text)" strokeWidth={1.6 * u} />) : null}
      {values && belt ? <GammaMark p={p} u={u} /> : null}
      {belt && pieces !== null && pieces !== undefined ? covered(p, pieces).map((f, i) => {
        if (f <= 0) return null;
        // The four parts, numbered as on the ruler: the straight ones outside the belt, the curved ones inside their pulley.
        if (i % 2 === 0) {
          const s = belt.spans[i / 2]!, at = toward(s.from, s.to, 0.5);
          return <text key={i} data-number={i + 1} x={at[0]} y={at[1] + (at[1] < DRIVE_STAGE.originY ? -7 * u : 15 * u)} fontSize={font} fontWeight={700} textAnchor="middle">{i + 1}</text>;
        }
        const a = belt.arcs[(i - 1) / 2]!, at = on(a.centre, Math.max(6, a.radius - 11 * u), a.startRad + a.sweepRad / 2);
        return <text key={i} data-number={i + 1} x={at[0]} y={at[1] + 4 * u} fontSize={font} fontWeight={700} textAnchor="middle">{i + 1}</text>;
      }) : null}
      {numbers && belt ? belt.spans.map((s) => {
        // The number sits outside the belt, a third of the way along, so the two of a crossed belt do not meet in the middle.
        const at = toward(s.from, s.to, belt.over ? 0.3 : 0.5), up = at[1] < DRIVE_STAGE.originY;
        return <text key={s.number} data-span={s.number} x={at[0]} y={at[1] + (up ? -7 * u : 15 * u)} fontSize={font} fontWeight={700} textAnchor="middle">{s.number}</text>;
      }) : null}
      {names ? <>
        <text x={4} y={15 * u - above} fontSize={font} data-label="driver">driver (motor)</text>
        <text x={width - 4} y={15 * u - above} fontSize={font} textAnchor="end" data-label="driven">driven (machine)</text>
      </> : null}
      {heads ? heads.map((lines, side) => lines.map((line, i) => <text key={side + line} data-head={side} x={side === 0 ? 4 : width - 4} y={15 * u * (i + (names ? 2 : 1)) - above}
        fontSize={font} textAnchor={side === 0 ? 'start' : 'end'}>{line}</text>)) : null}
      {speedLabels && belt && small ? scene.arrows.map((a, i) => (i === 0
        // Beside the arrows: under the small pulley on the left, inside the large one on the right.
        ? <text key={i} data-speed-label={i} x={4} y={Math.max(a.from[1], a.to[1], scene.pulleys[0].centre[1] + scene.pulleys[0].radius) + 13 * u} fontSize={font}>{a.label}</text>
        : <text key={i} data-speed-label={i} x={a.from[0] - 9 * u} y={(a.from[1] + a.to[1]) / 2 + 4 * u} fontSize={font} textAnchor="end">{a.label}</text>)) : null}
      {foot ? foot.map((line, i) => <text key={line} data-foot={i} x={[4, width / 2, width - 4][i]} y={height + 13 * u} fontSize={font} textAnchor={(['start', 'middle', 'end'] as const)[i]}>{line}</text>) : null}
      {values && belt && small && large ? <>
        <text x={Math.max(4, small.centre[0] - small.radius - 20 * u)} y={small.centre[1] - small.radius - 6 * u} fontSize={font} fontWeight={700} data-label="wrap-small">{wrapOf(small.which)}</text>
        <text x={large.centre[0]} y={large.centre[1] - 6 * u} fontSize={font} fontWeight={700} textAnchor="middle" data-label="wrap-large">{wrapOf(large.which)}</text>
        <text x={width / 2} y={height - 6} fontSize={font} textAnchor="middle" data-label="gamma">{scene.gamma!.label}</text>
      </> : null}
      {speed && scene.scale && belt ? <g data-scale="true">
        {/* In the middle where the speeds are written at the left. */}
        <line x1={speedLabels ? width / 2 : 6} x2={(speedLabels ? width / 2 : 6) + scene.scale.length} y1={height - 6} y2={height - 6} stroke="var(--marker)" strokeWidth={3 * u} />
        <text x={speedLabels ? width / 2 : 6} y={height - 10 - 3 * u} fontSize={11 * u}>{scene.scale.label}</text>
      </g> : null}
      {children ? children(u) : null}
    </> : null}
  </svg>;
}

/** The belt laid straight against a ruler: the four parts up to `lSI`, numbered in the order the belt runs. */
export function Strip({ p, lSI, label, testId }: { p: F05Input; lSI: number; label: string; testId?: string }) {
  const width = 520, height = 84, left = 14, right = 14, { svg, u } = useStageScale(width);
  const laid = unrolled(p), per = (width - left - right) / Math.ceil(laid.totalM), x = (m: number) => left + per * m;
  const f = covered(p, lSI);
  const ticks = Array.from({ length: 2 * Math.ceil(laid.totalM) + 1 }, (_, i) => i / 2);
  // Once the whole belt is down, its end is read off above the ruler.
  // It sits clear of the parts' numbers, whose size in the drawing grows as the screen narrows.
  const whole = lSI >= laid.totalM, endY = 26 - 14 * u, above = whole ? Math.max(0, 11 * u - endY) : 0;
  return <svg ref={svg} className="vel-stage f05-strip" viewBox={`0 ${-above} ${width} ${height + above}`} role="img" aria-label={label} data-testid={testId}>
    {laid.pieces.map((piece, i) => (f[i]! > 0 ? <g key={piece.number} data-laid={piece.number}>
      <rect x={x(piece.startM)} y={32} width={per * piece.lengthM * f[i]!} height={12} fill={PIECE_COLOURS[i]} stroke="var(--stage)" strokeWidth={1.5 * u} />
      <text x={x(piece.startM + piece.lengthM / 2)} y={26} fontSize={12 * u} fontWeight={700} textAnchor="middle">{piece.number}</text>
    </g> : null))}
    <line x1={x(0)} x2={x(Math.ceil(laid.totalM))} y1={50} y2={50} stroke="var(--ground)" strokeWidth={u} />
    {ticks.map((m) => <line key={m} x1={x(m)} x2={x(m)} y1={50} y2={Number.isInteger(m) ? 58 : 54} stroke="var(--ground)" strokeWidth={u} />)}
    {ticks.filter(Number.isInteger).map((m) => <text key={m} x={x(m)} y={58 + 12 * u} fontSize={11 * u} textAnchor={m === 0 ? 'start' : m === Math.ceil(laid.totalM) ? 'end' : 'middle'}>{m} m</text>)}
    {whole ? <g data-end="true">
      <line x1={x(laid.totalM)} x2={x(laid.totalM)} y1={endY} y2={58} stroke="var(--text)" strokeWidth={1.4 * u} />
      <text x={x(laid.totalM) - 4 * u} y={endY} fontSize={12 * u} textAnchor="end">{laid.totalLabel}</text>
    </g> : null}
  </svg>;
}

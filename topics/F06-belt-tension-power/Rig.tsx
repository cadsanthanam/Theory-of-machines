// The drawings of F06: the pulley with its belt, the two-pulley drive, one short piece of belt, the V-belt in its groove and the range of
// initial tension. Every tension, angle and position comes from view.ts, which takes it from the model; this file only turns them into
// shapes. A belt is drawn thicker where its tension is larger. `u` is stage units per screen pixel.
import type { PointerEvent } from 'react';
import { TurnArrow } from '../../src/shared/gears/TurnArrow';
import { useStageScale } from '../../src/shared/gears/useStageScale';
import type { F06Input } from './model';
import { CURSOR_STEPS, DRIVE, PIECE_STAGE, PULLEY_STAGE, arcParts, driveScene, grooveScene, marker, pieceScene, pulleyScene, rangeLine, wrapLabels } from './view';
import type { Point } from './view';

const pt = (p: Point): string => `${p.x.toFixed(2)} ${p.y.toFixed(2)}`;
const poly = (points: readonly Point[]): string => `M${points.map(pt).join('L')}Z`;
/** The drawn width of a part of the belt whose tension the model does not give; on the pulley such a part is only a dashed line. */
const PLAIN = 5;

/** A straight arrow with a filled head. */
export function Arrow({ from, to, u, colour = 'var(--marker)' }: { from: Point; to: Point; u: number; colour?: string }) {
  const x = to.x - from.x, y = to.y - from.y, n = Math.hypot(x, y) || 1, dx = x / n, dy = y / n, h = Math.min(10 * u, n * 0.6);
  const base = { x: to.x - dx * h, y: to.y - dy * h };
  return <g data-arrow="true">
    <line x1={from.x} y1={from.y} x2={base.x} y2={base.y} stroke={colour} strokeWidth={2.4 * u} />
    <path d={poly([to, { x: base.x - dy * h * 0.5, y: base.y + dx * h * 0.5 }, { x: base.x + dy * h * 0.5, y: base.y - dx * h * 0.5 }])} fill={colour} />
  </g>;
}

/** A pointer's place in the units of a drawing `width` wide. The units fill the content box; the box the browser reports takes in the CSS border too. */
export function pointerAt(svg: Element, e: { clientX: number; clientY: number }, width: number): [number, number] {
  const box = svg.getBoundingClientRect(), css = getComputedStyle(svg), px = (v: string) => parseFloat(v) || 0;
  const left = px(css.borderLeftWidth), inside = box.width - left - px(css.borderRightWidth), k = width / (inside > 0 ? inside : width);
  return [(e.clientX - box.left - left) * k, (e.clientY - box.top - px(css.borderTopWidth)) * k];
}

export interface PulleyProps {
  readonly p: F06Input;
  readonly label: string;
  readonly testId?: string;
  /** Show the tensions on the two straight parts and the key bar. */
  readonly values?: boolean;
  /** The marker, at this angle round the wrap from the slack end. */
  readonly markerRad?: number | null;
  /** Called with an angle from the slack end when the belt is pressed or the marker dragged. */
  readonly onMarker?: ((psiRad: number) => void) | undefined;
  /** Draw the belt's thickness round the wrap only up to this angle from the slack end; all of it when left out. */
  readonly thickToRad?: number | undefined;
}

export function PulleyDrawing({ p, label, testId, values, markerRad, onMarker, thickToRad }: PulleyProps) {
  const { width, height } = PULLEY_STAGE, { svg, u } = useStageScale(width);
  const scene = pulleyScene(p), { centre, radius, arc } = scene;
  const [tight, slack] = scene.spans;
  const loose = tight.thickness === null;

  /** A point of the belt moved outwards from the pulley's centre by `by`. */
  const out = (q: Point, by: number): Point => ({ x: q.x + ((q.x - centre.x) / radius) * by, y: q.y + ((q.y - centre.y) / radius) * by });
  const band = () => {
    // Where no thickness is drawn, because the model gives no tension or the marker has not been there, the belt is a dashed line: it
    // does not read as a thin belt.
    const { thick, plain } = arcParts(p, thickToRad ?? scene.wrapRad);
    const outer = thick.map((a) => out(a, a.thickness!)), inner = [...thick].reverse();
    return <>
      {thick.length ? <path data-belt="arc" data-to={thick[thick.length - 1]!.psiRad.toFixed(4)} d={poly([...outer, ...inner])} fill="var(--coupler)" /> : null}
      {plain.length ? <path data-belt={thick.length ? 'arc-rest' : 'arc'} data-plain="true" d={`M${plain.map((a) => pt(out(a, PLAIN / 2))).join('L')}`} fill="none" stroke="var(--coupler)" strokeWidth={2 * u} strokeDasharray={`${7 * u} ${4 * u}`} /> : null}
    </>;
  };
  const straight = (s: typeof tight, end: Point) => {
    const t = s.thickness ?? PLAIN, shift = (q: Point): Point => { const far = out(end, t); return { x: q.x + far.x - end.x, y: q.y + far.y - end.y }; };
    return <path data-belt={s.label} data-thickness={t.toFixed(2)} d={poly([s.from, s.to, shift(s.to), shift(s.from)])} fill="var(--coupler)" />;
  };
  /** Where a straight part is at a distance across the stage. */
  const spanY = (s: typeof tight, x: number): number => s.from.y + ((s.to.y - s.from.y) * (x - s.from.x)) / (s.to.x - s.from.x);

  const at = markerRad === null || markerRad === undefined || arc[0]!.tensionN === null ? null : marker(markerRad, p);
  const pick = (e: PointerEvent<SVGSVGElement>) => {
    const [x, y] = pointerAt(e.currentTarget, e, width);
    let best = 0;
    for (let i = 1; i < arc.length; i++) if (Math.hypot(arc[i]!.x - x, arc[i]!.y - y) < Math.hypot(arc[best]!.x - x, arc[best]!.y - y)) best = i;
    onMarker!(arc[best]!.psiRad);
  };
  // The default is prevented so that a drag does not start a text selection, which would swallow the next drag.
  const pointer = onMarker ? {
    onPointerDown: (e: PointerEvent<SVGSVGElement>) => { e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); pick(e); },
    onPointerMove: (e: PointerEvent<SVGSVGElement>) => { if (e.currentTarget.hasPointerCapture(e.pointerId)) pick(e); },
  } : {};

  return <svg ref={svg} className={'vel-stage f06-pulley' + (onMarker ? ' f06-grab' : '')} viewBox={`0 0 ${width} ${height}`} role="img" aria-label={label} data-testid={testId} {...pointer}>
    <circle cx={centre.x} cy={centre.y} r={radius} fill="var(--surface)" stroke="var(--ground)" strokeWidth={1.4 * u} />
    {scene.needed ? <path data-needed={scene.needed.endRad.toFixed(4)} d={poly([centre, ...scene.needed.points])} fill="var(--accent-soft)" /> : null}
    <circle cx={centre.x} cy={centre.y} r={2.5 * u} fill="var(--ground)" />
    <TurnArrow centreMm={[centre.x, -centre.y]} radiusMm={radius * 0.62} sense={1} u={u} />
    {loose ? <g data-belt="loose" fill="none" stroke="var(--coupler)" strokeWidth={2 * u} strokeDasharray={`${7 * u} ${4 * u}`}>
      <path d={`M${arc.map((a) => pt(out(a, 9))).join('L')}`} />
      {scene.spans.map((s) => <path key={s.label} d={`M${pt(out(s.from, 9))}Q${(s.from.x + s.to.x) / 2} ${spanY(s, (s.from.x + s.to.x) / 2) + 24} ${pt(s.to)}`} />)}
    </g> : <>
      {band()}
      {straight(tight, arc[arc.length - 1]!)}
      {straight(slack, arc[0]!)}
    </>}
    <text x={width - 8} y={spanY(tight, 380) + 26 * u} fontSize={13 * u} fontWeight={700} textAnchor="end" data-label="tight">{values ? tight.text : tight.label}</text>
    <text x={width - 8} y={spanY(slack, 380) - 14 * u} fontSize={13 * u} fontWeight={700} textAnchor="end" data-label="slack">{values ? slack.text : slack.label}</text>
    {at ? <g data-marker={at.psiRad.toFixed(4)}>
      <line x1={centre.x} y1={centre.y} x2={at.x} y2={at.y} stroke="var(--marker)" strokeWidth={1.4 * u} />
      <circle cx={at.x} cy={at.y} r={6 * u} fill="var(--marker)" stroke="var(--stage)" strokeWidth={1.5 * u} />
      {values ? <text x={centre.x} y={at.y < centre.y - radius * 0.35 ? centre.y + 20 * u : centre.y - 12 * u} fontSize={12 * u} textAnchor="middle" data-label="marker">{at.label}</text> : null}
    </g> : null}
    {values && !loose ? <g data-key="true">
      <rect x={10} y={height - 8 - scene.key.thickness} width={36} height={scene.key.thickness} fill="var(--coupler)" />
      <text x={54} y={height - 8} fontSize={11 * u}>{scene.key.label}</text>
    </g> : null}
  </svg>;
}

/** The slider's steps are the model's points round the wrap. */
export const MARKER_STEPS = CURSOR_STEPS;

/** The open drive of the topic: the tight straight part thicker, and the two wraps shaded when asked. */
export function DriveDrawing({ label, wraps }: { label: string; wraps?: boolean }) {
  const s = driveScene(), { driver, driven, tight, slack } = s, [smallHolds, largeHolds] = wrapLabels();
  const width = driven.x + driven.radius + 20, height = 2 * driver.y, { svg, u } = useStageScale(width);
  const arcs = [
    { pulley: driver, from: tight.to, to: slack.from, large: 0 },
    { pulley: driven, from: slack.to, to: tight.from, large: 1 },
  ] as const;
  const arcD = (a: (typeof arcs)[number]) => `M${pt(a.from)}A${a.pulley.radius} ${a.pulley.radius} 0 ${a.large} 0 ${pt(a.to)}`;
  return <svg ref={svg} className="vel-stage f06-drive" viewBox={`0 0 ${width} ${height}`} role="img" aria-label={label} data-unitspermm={DRIVE.unitsPerMm}>
    {[driver, driven].map((q) => <circle key={q.label} cx={q.x} cy={q.y} r={q.radius} fill="var(--surface)" stroke="var(--ground)" strokeWidth={1.4 * u} />)}
    {wraps ? arcs.map((a) => <path key={a.pulley.label} data-wrap={a.pulley.label} d={`M${a.pulley.x} ${a.pulley.y}L${arcD(a).slice(1)}Z`} fill="var(--accent-soft)" />) : null}
    {arcs.map((a) => <path key={a.pulley.label} d={arcD(a)} fill="none" stroke="var(--coupler)" strokeWidth={2 * u} />)}
    <line x1={tight.from.x} y1={tight.from.y} x2={tight.to.x} y2={tight.to.y} stroke="var(--coupler)" strokeWidth={5 * u} />
    <line x1={slack.from.x} y1={slack.from.y} x2={slack.to.x} y2={slack.to.y} stroke="var(--coupler)" strokeWidth={2 * u} />
    <TurnArrow centreMm={[driver.x, -driver.y]} radiusMm={driver.radius * 0.6} sense={1} u={u} />
    {wraps ? <>
      <text x={4} y={driver.y - driver.radius - 24 * u} fontSize={12 * u}>{smallHolds}</text>
      <text x={driver.x} y={driver.y - driver.radius - 8 * u} fontSize={12 * u} fontWeight={700} textAnchor="middle">{driver.wrap}</text>
      <text x={driven.x} y={driven.y + 4 * u} fontSize={12 * u} fontWeight={700} textAnchor="middle">{driven.wrap}</text>
      <text x={driven.x} y={driven.y + 20 * u} fontSize={12 * u} textAnchor="middle">{largeHolds}</text>
    </> : <>
      <text x={(tight.from.x + tight.to.x) / 2} y={(tight.from.y + tight.to.y) / 2 - 8 * u} fontSize={13 * u} textAnchor="middle">{tight.label}</text>
      <text x={(slack.from.x + slack.to.x) / 2} y={(slack.from.y + slack.to.y) / 2 + 16 * u} fontSize={13 * u} textAnchor="middle">{slack.label}</text>
      <text x={4} y={height - 6} fontSize={12 * u}>{driver.label}</text>
      <text x={width - 4} y={height - 6} fontSize={12 * u} textAnchor="end">{driven.label}</text>
    </>}
  </svg>;
}

/** One short piece of belt on the rim, with the three forces on it to one scale. */
export function PieceDrawing({ label }: { label: string }) {
  const width = 400, height = 340, { svg, u } = useStageScale(width), s = pieceScene();
  const c = { x: 180, y: 180 };
  const tip = (a: (typeof s.arrows)[number]): Point => ({ x: c.x + a.alongN * PIECE_STAGE.unitsPerN, y: c.y - a.outN * PIECE_STAGE.unitsPerN });
  const [pull, push, friction] = s.arrows as readonly [(typeof s.arrows)[number], (typeof s.arrows)[number], (typeof s.arrows)[number]];
  return <svg ref={svg} className="vel-stage f06-piece" viewBox={`0 0 ${width} ${height}`} role="img" aria-label={label}>
    <path d={`M20 236Q180 176 340 236`} fill="none" stroke="var(--ground)" strokeWidth={1.4 * u} />
    <path d={`M108 192Q180 162 252 192`} fill="none" stroke="var(--coupler)" strokeWidth={18} />
    <circle cx={c.x} cy={c.y} r={3.5 * u} fill="var(--text)" />
    {s.arrows.map((a) => <Arrow key={a.label} from={c} to={tip(a)} u={u} />)}
    <text x={tip(push).x + 8 * u} y={tip(push).y + 4 * u} fontSize={13 * u}>{push.label}</text>
    <text x={tip(friction).x} y={tip(friction).y - 22 * u} fontSize={13 * u} textAnchor="end">{friction.label}</text>
    <text x={tip(pull).x + 8 * u} y={tip(pull).y} fontSize={13 * u}>{pull.label}</text>
    <text x={94} y={196} fontSize={13 * u} textAnchor="end">{s.ends.slack}</text>
    <text x={266} y={196} fontSize={13 * u}>{s.ends.tight}</text>
    <line x1={14} x2={14 + s.scaleBar.length} y1={height - 8} y2={height - 8} stroke="var(--marker)" strokeWidth={3 * u} />
    <text x={14} y={height - 12 - 3 * u} fontSize={11 * u}>{s.scaleBar.label}</text>
  </svg>;
}

/** A cut across the V-belt: the groove, the belt, the push of each side and the outward push the two make together. */
export function GrooveDrawing({ label }: { label: string }) {
  const width = 360, height = 320, { svg, u } = useStageScale(width), g = grooveScene();
  const sin = Math.sin(g.halfAngleRad), cos = Math.cos(g.halfAngleRad), x = 180, foot = 290, per = 7;
  /** A point of a side of the groove, `up` along it from the bottom of the V; side −1 is the left one. */
  const wall = (side: 1 | -1, up: number): Point => ({ x: x + side * up * sin, y: foot - up * cos });
  const flank = g.flankPushN * per;
  const touch = 150, tail = (side: 1 | -1): Point => { const at = wall(side, touch); return { x: at.x + side * flank * cos, y: at.y + flank * sin }; };
  return <svg ref={svg} className="vel-stage f06-groove" viewBox={`0 0 ${width} ${height}`} role="img" aria-label={label}>
    <path d={`M${pt(wall(-1, 250))}L${pt(wall(-1, 0))}L${pt(wall(1, 250))}`} fill="none" stroke="var(--ground)" strokeWidth={2 * u} />
    <path d={poly([wall(-1, 100), wall(-1, 200), wall(1, 200), wall(1, 100)])} fill="var(--accent-soft)" stroke="var(--coupler)" strokeWidth={1.6 * u} />
    <line x1={x} y1={foot} x2={x} y2={foot - 80} stroke="var(--ground)" strokeWidth={u} strokeDasharray={`${5 * u} ${3 * u}`} />
    {([-1, 1] as const).map((side) => <g key={side}>
      <Arrow from={tail(side)} to={wall(side, touch)} u={u} />
      <text x={side < 0 ? 6 : width - 6} y={tail(side).y + 16 * u} fontSize={12 * u} textAnchor={side < 0 ? 'start' : 'end'}>{g.flankLabel}</text>
    </g>)}
    <Arrow from={{ x, y: wall(1, touch).y }} to={{ x, y: wall(1, touch).y - g.outwardPushN * per }} u={u} colour="var(--moving)" />
    <text x={x} y={wall(1, touch).y - g.outwardPushN * per - 8 * u} fontSize={12 * u} textAnchor="middle">{g.outwardLabel}</text>
    <text x={x + 8 * u} y={foot - 46} fontSize={13 * u}>{g.angleLabel}</text>
    <text x={x} y={height - 6} fontSize={12 * u} textAnchor="middle">groove angle {g.grooveLabel}</text>
  </svg>;
}

/** A line of initial tension with the range that holds the load shaded and the two settings of the lab marked. */
export function RangeDrawing({ label }: { label: string }) {
  const width = 520, height = 110, { svg, u } = useStageScale(width), r = rangeLine();
  const x = (n: number): number => 24 + ((n - r.fromN) / (r.toN - r.fromN)) * (width - 48);
  return <svg ref={svg} className="vel-stage f06-range-line" viewBox={`0 0 ${width} ${height}`} role="img" aria-label={label}>
    <line x1={x(r.fromN)} x2={x(r.toN)} y1={60} y2={60} stroke="var(--ground)" strokeWidth={1.4 * u} />
    <rect data-holds="true" x={x(r.holds.fromN)} y={50} width={x(r.holds.toN) - x(r.holds.fromN)} height={20} fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth={u} />
    <text x={(x(r.holds.fromN) + x(r.holds.toN)) / 2} y={40} fontSize={12 * u} textAnchor="middle">{r.holds.label}</text>
    {r.marks.map((m, i) => <g key={m.label}>
      <line x1={x(m.atN)} x2={x(m.atN)} y1={48} y2={74} stroke="var(--marker)" strokeWidth={2.4 * u} />
      <text x={x(m.atN)} y={76 + 14 * u} fontSize={12 * u} textAnchor={i === 0 ? 'start' : 'middle'}>{m.label}</text>
    </g>)}
    <text x={width - 4} y={76 + 14 * u} fontSize={12 * u} textAnchor="end">{r.toN} N</text>
  </svg>;
}

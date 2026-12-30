// The drawn rig of F03: the rubbing face seen along the shaft, the same face in section as a cone, the pressure graph and the torque bars.
// Drawing only: every radius, arrow and pressure comes from view.ts, and nothing here works out a result. Labels and line widths keep
// their size on screen: `u` is stage units per screen pixel. Each assumption has its own line style and its name, so colour is never the
// only cue.
import type { ReactNode } from 'react';
import { LinePlot } from '../../src/shared/charts/LinePlot';
import type { PlotPoint } from '../../src/shared/charts/LinePlot';
import { useStageScale } from '../../src/shared/gears/useStageScale';
import {
  ASSUMPTIONS, ASSUMPTION_NAMES, CONE_STAGE, DEG, FACE_NAMES, FORCE_SCALE, NO_LIMIT, RING_STAGE, SLIDING_BADGE, TORQUE_STRIP,
  STRIP_TABLE_CAPTION, coneScene, dataOf, inputOf, sampleOf, size, stripPoints, stripSummary, stripTable, torqueBars,
} from './view';
import type { Case, ringScene } from './view';
import type { Assumption, F03Input } from './model';

export type Point = readonly [number, number];

/** Line styles: the friction radius of each assumption, on the drawing and in its key. */
export const LINES: Readonly<Record<Assumption, { readonly colour: string; readonly dash: readonly number[] }>> = {
  uniformPressure: { colour: 'var(--moving)', dash: [10, 6] },
  uniformWear: { colour: 'var(--output)', dash: [10, 4, 2, 4] },
};

export type ArrowKind = 'load' | 'normal' | 'friction' | 'turn';
const ARROWS: Readonly<Record<ArrowKind, { readonly colour: string; readonly width: number; readonly dash?: readonly number[] }>> = {
  load: { colour: 'var(--output)', width: 3 },
  normal: { colour: 'var(--coupler)', width: 2.5, dash: [8, 5] },
  friction: { colour: 'var(--marker)', width: 4, dash: [3, 3] },
  turn: { colour: 'var(--text)', width: 2 },
};

export function Arrow({ from, to, u, kind }: { from: Point; to: Point; u: number; kind: ArrowKind }) {
  const dx = to[0] - from[0], dy = to[1] - from[1], length = Math.hypot(dx, dy);
  if (length < 0.5) return null;
  const x = dx / length, y = dy / length, head = Math.min(10 * u, 0.6 * length), bx = to[0] - x * head, by = to[1] - y * head, half = 0.5 * head, s = ARROWS[kind];
  return <g data-arrow={kind}>
    <line x1={from[0]} y1={from[1]} x2={bx} y2={by} stroke={s.colour} strokeWidth={s.width * u} {...(s.dash ? { strokeDasharray: s.dash.map((v) => v * u).join(' ') } : {})} />
    <path d={`M${to[0]} ${to[1]}L${bx - y * half} ${by + x * half}L${bx + y * half} ${by - x * half}Z`} fill={s.colour} />
  </g>;
}

/** A label of 14 px on screen with a thin halo, so that it stays readable over a line. */
export function Label({ x, y, u, anchor = 'start', children }: { x: number; y: number; u: number; anchor?: 'start' | 'middle' | 'end'; children: ReactNode }) {
  return <text x={x} y={y} fontSize={14 * u} textAnchor={anchor} paintOrder="stroke" stroke="var(--stage)" strokeWidth={3 * u} fontWeight={600} style={{ fill: 'var(--text)' }}>{children}</text>;
}

/** A pointer's place in the units of a drawing `width` wide. The units fill the content box; the box the browser reports takes in the CSS border too. */
export function pointerAt(svg: Element, e: { clientX: number; clientY: number }, width: number): [number, number] {
  const box = svg.getBoundingClientRect(), css = getComputedStyle(svg), px = (v: string) => parseFloat(v) || 0;
  const left = px(css.borderLeftWidth), inside = box.width - left - px(css.borderRightWidth), k = width / (inside > 0 ? inside : width);
  return [(e.clientX - box.left - left) * k, (e.clientY - box.top - px(css.borderTopWidth)) * k];
}

export type Scene = ReturnType<typeof ringScene>;
export interface RingProps {
  readonly s: Scene;
  readonly u: number;
  /** The inner and outer radius, with their sizes. */
  readonly labels?: boolean;
  /** Friction arrows round the face, with the word "sliding". */
  readonly friction?: boolean;
  /** The friction radii drawn as circles. */
  readonly radii?: readonly Assumption[];
}
export const RING_VIEW = [0, 0, RING_STAGE.width, 364] as const;

/** The face seen along the shaft. The shaft turns anticlockwise on the screen, so friction on the face points clockwise. */
export function Ring({ s, u, labels = true, friction = true, radii = [] }: RingProps) {
  const [cx, cy] = s.centre, turn = s.turnArrow;
  const on = (deg: number): Point => [cx + turn.radius * Math.cos((deg * Math.PI) / 180), cy - turn.radius * Math.sin((deg * Math.PI) / 180)];
  const [from, to] = [on(turn.fromDeg), on(turn.toDeg)];
  return <g data-ring="true">
    <circle cx={cx} cy={cy} r={s.outer} fill="var(--accent-soft)" stroke="var(--text)" strokeWidth={2 * u} data-outer={s.outer.toFixed(1)} />
    {s.inner > 0 ? <circle cx={cx} cy={cy} r={s.inner} fill="var(--stage)" stroke="var(--text)" strokeWidth={2 * u} data-inner={s.inner.toFixed(1)} /> : null}
    <circle cx={cx} cy={cy} r={3 * u} fill="var(--text)" />
    {s.thinRing ? <circle cx={cx} cy={cy} r={s.thinRing.radius} fill="none" stroke="var(--accent)" strokeWidth={Math.max(s.thinRing.width, 6 * u)} data-thin={s.thinRing.radius.toFixed(1)} /> : null}
    {s.frictionRadii.filter((f) => radii.includes(f.assumption)).map((f) => <circle key={f.assumption} cx={cx} cy={cy} r={f.radius} fill="none" stroke={LINES[f.assumption].colour}
      strokeWidth={2.5 * u} strokeDasharray={LINES[f.assumption].dash.map((v) => v * u).join(' ')} data-radius={f.assumption} />)}
    {friction ? s.frictionArrows.map((a, i) => <Arrow key={i} from={a.from} to={a.to} u={u} kind="friction" />) : null}
    <path d={`M${from[0]} ${from[1]}A${turn.radius} ${turn.radius} 0 0 0 ${to[0]} ${to[1]}`} fill="none" stroke={ARROWS.turn.colour} strokeWidth={2 * u} />
    {/* The head at the end of the turning arrow, along the circle. */}
    <Arrow from={on(turn.toDeg - 6)} to={to} u={u} kind="turn" />
    <Label x={from[0] + 8 * u} y={from[1] + 4 * u} u={u}>turning</Label>
    {labels ? <>
      <line x1={cx} y1={cy} x2={cx + s.outer} y2={cy} stroke="var(--muted)" strokeWidth={1.5 * u} />
      <Label x={cx + s.outer - 4 * u} y={cy - 7 * u} u={u} anchor="end">{s.labels.outer}</Label>
      {s.inner > 0 ? <>
        <line x1={cx} y1={cy} x2={cx - s.inner} y2={cy} stroke="var(--muted)" strokeWidth={1.5 * u} />
        <Label x={cx - Math.max(s.inner / 2, 26 * u)} y={cy - 7 * u} u={u} anchor="middle">{s.labels.inner}</Label>
      </> : null}
    </> : null}
    {friction ? <Label x={cx} y={358} u={u} anchor="middle">{SLIDING_BADGE}</Label> : null}
  </g>;
}

/** A sample of a line with its words, under a drawing. */
export function Key({ rows }: { rows: readonly { readonly colour: string; readonly dash?: readonly number[]; readonly width?: number; readonly text: ReactNode }[] }) {
  return <ul className="f03-key">{rows.map((r, i) => <li key={i}>
    <svg viewBox="0 0 34 12" width={34} height={12} aria-hidden="true"><line x1={1} y1={6} x2={33} y2={6} stroke={r.colour} strokeWidth={r.width ?? 2.5} {...(r.dash ? { strokeDasharray: r.dash.join(' ') } : {})} /></svg>
    <span>{r.text}</span>
  </li>)}</ul>;
}
export const radiusRows = (s: Scene, radii: readonly Assumption[]) => s.frictionRadii.filter((f) => radii.includes(f.assumption))
  .map((f) => ({ ...LINES[f.assumption], text: `friction radius, ${f.label}` }));
export const THIN_ROW = { colour: 'var(--accent)', width: 6, text: 'thin ring' } as const;
export const FRICTION_ROW = { colour: ARROWS.friction.colour, width: 4, dash: [3, 3], text: 'friction on the face, against the turning' } as const;

// The cone in section

export type ConeScene = ReturnType<typeof coneScene>;
/** The box of a cone drawing ends below the lowest of the tip and the tails of the normal arrows. */
export function coneHeight(s: ConeScene): number {
  return Math.ceil(Math.max(s.shaft[3]![1] + 36, ...s.normals.map((a) => a.from[1] + 24)));
}
/** The box of a cone drawing is wider than the plain stage: a sharp cone with a large hole has arrows that reach past its sides. */
export const CONE_VIEW = { x: -40, width: 560 } as const;
export interface ConeProps {
  readonly s: ConeScene;
  readonly u: number;
  readonly halfAngleRad: number;
  readonly inner: number;
  readonly outer: number;
  /** A sketch of a problem: not to scale, the normal force marked unknown with arrows of one length. */
  readonly unknown?: boolean;
}
export function Cone({ s, u, halfAngleRad, inner, outer, unknown = false }: ConeProps) {
  const cx = CONE_STAGE.centreX, [right] = s.faces, tip = right!.to[1], rim = right!.from;
  const unitsIn = inner * 1000 * CONE_STAGE.unitsPerMm, unitsOut = outer * 1000 * CONE_STAGE.unitsPerMm;
  const sin = Math.sin(halfAngleRad), cos = Math.cos(halfAngleRad), mx = right!.to[0];
  // The arrows of a sketch keep the direction of the model's arrows and one length, so that they say nothing about the size.
  const normals = unknown ? s.normals.map((a) => {
    const length = Math.hypot(a.to[0] - a.from[0], a.to[1] - a.from[1]);
    return { to: a.to, from: [a.to[0] - ((a.to[0] - a.from[0]) * 70) / length, a.to[1] - ((a.to[1] - a.from[1]) * 70) / length] as const };
  }) : s.normals;
  const loadFrom: Point = unknown ? [cx, 30] : s.load.from;
  // The scale bar moves down as the drawing gets smaller, so that its words stay inside the drawing: a browser that sets text taller
  // than others pushed them out at 320 px.
  const bar = Math.max(44, 30 * u);
  // The seat below each face, hatched by a few short strokes at right angles to it.
  const seat = (side: 1 | -1) => {
    const top: Point = [cx + side * unitsOut, rim[1]], low: Point = [cx + side * unitsIn, tip], out: Point = [side * 16 * cos, 16 * sin];
    return <g key={side}>
      <path d={`M${top[0]} ${top[1]}L${low[0]} ${low[1]}L${low[0] + out[0]} ${low[1] + out[1]}L${top[0] + out[0]} ${top[1] + out[1]}Z`} fill="var(--soft)" stroke="var(--ground)" strokeWidth={1.5 * u} />
      {[0.15, 0.4, 0.65, 0.9].map((t) => {
        const x = top[0] + (low[0] - top[0]) * t, y = top[1] + (low[1] - top[1]) * t;
        return <line key={t} x1={x} y1={y} x2={x + out[0]} y2={y + out[1]} stroke="var(--ground)" strokeWidth={u} />;
      })}
    </g>;
  };
  return <g data-cone="true">
    <path d={`M${s.shaft.map((p) => p.join(' ')).join('L')}Z`} fill="var(--accent-soft)" stroke="var(--moving)" strokeWidth={1.5 * u} />
    {([1, -1] as const).map(seat)}
    {s.faces.map((f, i) => <line key={i} x1={f.from[0]} y1={f.from[1]} x2={f.to[0]} y2={f.to[1]} stroke="var(--text)" strokeWidth={4 * u} data-face="true" />)}
    <line x1={cx} y1={CONE_STAGE.shaftTopY} x2={cx} y2={tip + 24} stroke="var(--muted)" strokeWidth={u} strokeDasharray={`${9 * u} ${3 * u} ${2 * u} ${3 * u}`} />
    <Arrow from={loadFrom} to={s.load.to} u={u} kind="load" />
    <Label x={cx + 10 * u} y={loadFrom[1] + 18 * u} u={u}>{s.labels.load}</Label>
    <line x1={cx} y1={158} x2={cx + unitsOut} y2={158} stroke="var(--muted)" strokeWidth={1.5 * u} />
    <Label x={cx + unitsOut / 2} y={153} u={u} anchor="middle">{`${size(outer)} mm`}</Label>
    {inner > 0 ? <>
      <line x1={cx - unitsIn} y1={180} x2={cx} y2={180} stroke="var(--muted)" strokeWidth={1.5 * u} />
      <Label x={cx - Math.max(unitsIn / 2, 28 * u)} y={175} u={u} anchor="middle">{`${size(inner)} mm`}</Label>
    </> : null}
    {/* The half-angle, between a line along the axis and the face. */}
    <line x1={mx} y1={tip} x2={mx} y2={tip - 40} stroke="var(--text)" strokeWidth={1.5 * u} strokeDasharray={`${5 * u} ${4 * u}`} />
    <path d={`M${mx} ${tip - 28}A28 28 0 0 1 ${mx + 28 * sin} ${tip - 28 * cos}`} fill="none" stroke="var(--text)" strokeWidth={1.5 * u} />
    <Label x={mx + 38 * Math.sin(halfAngleRad / 2)} y={tip - 34 * Math.cos(halfAngleRad / 2)} u={u} anchor="middle">β</Label>
    {normals.map((a, i) => {
      const side = a.to[0] > cx ? 1 : -1;
      return <g key={i}><Arrow from={a.from} to={a.to} u={u} kind="normal" />
        <Label x={a.from[0] + side * 4 * u} y={a.from[1] + 5 * u} u={u} anchor={side > 0 ? 'start' : 'end'}>N</Label></g>;
    })}
    {unknown ? null : <g data-scale="true">
      <path d={`M20 ${bar - 6 * u}v${12 * u}M20 ${bar}h${FORCE_SCALE.length}M${20 + FORCE_SCALE.length} ${bar - 6 * u}v${12 * u}`} stroke="var(--text)" strokeWidth={2 * u} fill="none" />
      <Label x={20} y={bar - 11 * u} u={u}>{s.labels.scale}</Label>
    </g>}
  </g>;
}

/** The face of the lab in section, as a cone, with a stage of its own: it may appear only after a choice. */
export function ConeSection({ innerM, deg, testId }: { innerM: number; deg: number; testId?: string }) {
  const stage = useStageScale(CONE_VIEW.width), s = coneScene(deg * DEG, inputOf({ innerRadiusM: innerM, halfAngleRad: deg * DEG })), outerM = inputOf().outerRadiusM;
  const hole = innerM > 0 ? `from ${size(innerM)} to ${size(outerM)} mm` : `of ${size(outerM)} mm radius with no hole`;
  return <figure className="f03-cone">
    <svg ref={stage.svg} className="vel-stage" viewBox={`${CONE_VIEW.x} 0 ${CONE_VIEW.width} ${coneHeight(s)}`} role="img" data-testid={testId}
      aria-label={`Section through the axis: a conical face ${hole}, half-angle ${deg}°. The load is ${s.labels.load}; the ${s.labels.normal}, at right angles to the face.`}>
      <Cone s={s} u={stage.u} halfAngleRad={deg * DEG} inner={innerM} outer={outerM} />
    </svg>
    <Key rows={[
      { colour: ARROWS.load.colour, width: 3, text: `load ${s.labels.load}, along the shaft` },
      { colour: ARROWS.normal.colour, dash: [8, 5], text: `N, dashed: ${s.labels.normal}` },
    ]} />
    <p className="vel-note">β is the half-angle, {deg}°, between the face and the axis. Both forces are drawn to the {s.labels.scale} scale bar.</p>
  </figure>;
}

// The pressure graph

export interface StripProps {
  readonly c: Case | F03Input;
  /** The assumptions whose curve is drawn. */
  readonly shown: readonly Assumption[];
  /** Curves drawn thin and pale behind the others, for comparison. */
  readonly faint?: readonly Assumption[];
  /** The top of the pressure scale, in MPa: fixed for an activity. */
  readonly top: number;
  /** The curve drawn heavier. */
  readonly lead?: Assumption | null;
  /** The radius of the thin ring, marked on the graph. */
  readonly cursorM?: number | undefined;
  readonly summary?: string;
  /** The heading of the table of values; its own where a page shows more than one graph. */
  readonly caption?: string;
  readonly testId?: string;
}
/** The series names; lab.css finds the leading curve by them. */
export const SERIES: Readonly<Record<Assumption, string>> = {
  uniformPressure: `${ASSUMPTION_NAMES.uniformPressure} (${FACE_NAMES.uniformPressure})`,
  uniformWear: `${ASSUMPTION_NAMES.uniformWear} (${FACE_NAMES.uniformWear})`,
};
export function PressureStrip({ c, shown, faint = [], top, lead = null, cursorM, summary, caption = STRIP_TABLE_CAPTION, testId }: StripProps) {
  const p = 'outerRadiusM' in c ? c : inputOf(c), points = stripPoints(p);
  const series = ASSUMPTIONS.map((a) => ({
    name: SERIES[a],
    faint: faint.includes(a),
    points: shown.includes(a) || faint.includes(a) ? points.map((q): PlotPoint | null => {
      const value = a === 'uniformPressure' ? q.uniformPressureMPa : q.uniformWearMPa;
      return value === null ? null : [q.radiusMm, value];
    }) : [],
  }));
  const at = cursorM === undefined ? null : sampleOf(p, cursorM).pressurePa;
  const noLimit = dataOf(p).faceState !== 'ring' && (shown.includes('uniformWear') || faint.includes('uniformWear'));
  return <div className="f03-strip" data-lead={lead ?? undefined} data-testid={testId} data-curves={ASSUMPTIONS.filter((a) => shown.includes(a)).join(' ')} data-faint={ASSUMPTIONS.filter((a) => faint.includes(a)).join(' ') || undefined}>
    <LinePlot summary={summary ?? stripSummary(p, shown, faint)} height={230}
      x={{ name: 'Radius', unit: 'mm', min: 0, max: 1000 * p.outerRadiusM, step: 10 }} y={{ name: 'Pressure', unit: 'MPa', min: 0, max: top, step: top > 3 ? 2 : 0.5 }}
      series={series}
      table={{ caption, ...stripTable(p, [...shown, ...faint], cursorM), ...(testId ? { testId: testId + '-table' } : {}) }}
      {...(noLimit ? { lines: [{ axis: 'x' as const, at: 0, label: NO_LIMIT }] } : {})}
      {...(at ? { cursor: { x: 1000 * cursorM!, ys: ASSUMPTIONS.filter((a) => shown.includes(a)).map((a) => (a === 'uniformPressure' ? at.uniformPressure : at.uniformWear.valueSI!) / 1e6) } } : {})} />
  </div>;
}

/** The torque of the thin ring for each millimetre of its width: a bar for each assumption, to one labelled scale. */
export function TorqueBars({ radiusM, shown }: { radiusM: number; shown: readonly Assumption[] }) {
  const bars = torqueBars(radiusM), track = 1.8 * TORQUE_STRIP.unitsPerNm;
  return <div className="f03-bars" data-testid="f03-bars">
    <p>Torque of the thin ring for each millimetre of its width</p>
    {bars.filter((b) => shown.includes(b.assumption)).map((b) => <div key={b.assumption} className="f03-bar" data-bar={b.assumption}>
      <span>{ASSUMPTION_NAMES[b.assumption]}</span>
      <span className="f03-track" aria-hidden="true"><i style={{ width: `${(100 * b.length) / track}%` }} /></span>
      <span>{b.text}</span>
    </div>)}
    <div className="f03-bar"><span aria-hidden="true" /><span className="f03-track f03-scale" aria-hidden="true"><i style={{ width: `${(100 * TORQUE_STRIP.scaleNm * TORQUE_STRIP.unitsPerNm) / track}%` }} /></span><span aria-hidden="true" /></div>
    <p className="vel-note">Scale bar: {TORQUE_STRIP.label}.</p>
  </div>;
}

// The drawings of the lesson and of the worked examples, the hints of the problems and the link to the lab. All drawings are original, in the
// style of the Experiment rig. Every force, angle and state comes from model.ts through view.ts and content.ts; nothing here works one out.
// A drawing whose forces are unknown (the worked examples) is not to scale.
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useStageScale } from '../../src/shared/gears/useStageScale';
import { BOARD_SLIDE_DEG, CASES, PROBLEM_FIGURES, items, solved } from './content';
import { Arrow, Badge, Crate, Key, Label, Ramp, ScaleBar, Scene, add, axes, rampY, times } from './Rig';
import type { BadgeKind, Point } from './Rig';
import {
  DEG, FIGURE_SLOPE_DEG, LAB_LINK, LIFT_PULL_N, RAMP_FIGURE, ROPE_FIGURE, SCALE_BAR, TURN_FIGURE_PUSHES, UNITS_PER_N,
  angle, dataOf, effortsOf, familyOf, figureTexts, handleDeg, newtons, rigFrictionAngle, scene, upOrDown,
} from './view';
import type { Case } from './view';

const TEXT = figureTexts();

/** A drawing on the rig's stage, cut to a part of it. */
function Stage({ box: [x, y, w, h], label, children }: { box: readonly [number, number, number, number]; label: string; children: (u: number) => ReactNode }) {
  const { svg, u } = useStageScale(w);
  return <svg ref={svg} viewBox={`${x} ${y} ${w} ${h}`} role="img" aria-label={label}>{children(u)}</svg>;
}
function Fig({ caption, children }: { caption: ReactNode; children: ReactNode }) {
  return <figure className="gear-figure">{children}<figcaption>{caption}</figcaption></figure>;
}

// Figure: the crate on the loading ramp, with the two positive directions.
function LoadingRamp() {
  const c: Case = RAMP_FIGURE, a = c.slopeDeg * DEG, { up, out } = axes(a), centre = scene(c, -1.5).crate.centre;
  const along = add(centre, times(up, 165)), away = add(centre, times(out, 150));
  return <Stage box={[0, 90, 640, 420]} label={TEXT.loadingRamp!.alt}>{(u) => <>
    <Scene c={c} u={u} slidM={-1.5} forces={false} mass={false} scaleBar={false} />
    <Arrow from={add(centre, times(up, 45))} to={along} u={u} kind="axis" />
    <Arrow from={add(centre, times(out, 40))} to={away} u={u} kind="axis" />
    <Label x={10} y={90 + 20 * u} u={u}>Crate, {TEXT.loadingRamp!.labels![1]}</Label>
    <Label x={away[0] - 40} y={away[1] - 10 * u} u={u}>{TEXT.loadingRamp!.labels![3]}</Label>
    <Label x={630} y={rampY(630, a) - 12 * u} u={u} anchor="end">{TEXT.loadingRamp!.labels![2]}</Label>
  </>}</Stage>;
}

// Figure: the crate alone with its four forces.
function FourForces() {
  const c: Case = ROPE_FIGURE, s = scene(c), centre = s.crate.centre, a = c.slopeDeg * DEG, theta = ROPE_FIGURE.ropeDeg * DEG, { up, out } = axes(a);
  const ray = (angleRad: number, r: number): Point => add(centre, [r * Math.cos(angleRad), -r * Math.sin(angleRad)]);
  const axisAt: Point = [400, 500], upTip = add(axisAt, times(up, 70)), outTip = add(axisAt, times(out, 70));
  return <Stage box={[0, 20, 640, 580]} label={TEXT.fourForces!.alt}>{(u) => <>
    <line x1={centre[0]} y1={centre[1]} x2={ray(a, 140)[0]} y2={ray(a, 140)[1]} stroke="var(--muted)" strokeWidth={1.5 * u} strokeDasharray={`${5 * u} ${4 * u}`} />
    <line x1={centre[0]} y1={centre[1]} x2={ray(a + theta, 150)[0]} y2={ray(a + theta, 150)[1]} stroke="var(--muted)" strokeWidth={1.5 * u} />
    <path d={`M${ray(a, 115)[0]} ${ray(a, 115)[1]}A115 115 0 0 0 ${ray(a + theta, 115)[0]} ${ray(a + theta, 115)[1]}`} fill="none" stroke="var(--muted)" strokeWidth={1.5 * u} />
    <Scene c={c} u={u} mass={false} />
    <Label x={ray(a + theta / 2, 124)[0]} y={ray(a + theta / 2, 124)[1] + 5 * u} u={u}>θ = {handleDeg(ROPE_FIGURE.ropeDeg)}</Label>
    <Arrow from={axisAt} to={upTip} u={u} kind="axis" />
    <Arrow from={axisAt} to={outTip} u={u} kind="axis" />
    {/* Each name stands at the tip of its own arrow, in two lines, so that it fits a phone. */}
    <Label x={outTip[0] + 10 * u} y={outTip[1] - 14 * u} u={u}>+ away from</Label>
    <Label x={outTip[0] + 10 * u} y={outTip[1] + 3 * u} u={u}>the ramp</Label>
    <Label x={upTip[0] + 6 * u} y={upTip[1] + 20 * u} u={u} anchor="end">+ up</Label>
    <Label x={upTip[0] + 6 * u} y={upTip[1] + 37 * u} u={u} anchor="end">the slope</Label>
  </>}</Stage>;
}
const valueAfter = (label: string) => label.slice(label.indexOf('=') + 2);
const fourValues = TEXT.fourForces!.labels!;

// Figure: the friction needed and the most available, at three slopes.
function Bars() {
  const { svg, u } = useStageScale(360), floor = 200, labels = TEXT.neededAndAvailable!.labels!;
  return <svg ref={svg} viewBox="0 0 360 250" role="img" aria-label={TEXT.neededAndAvailable!.alt}>
    <line x1={4} x2={356} y1={floor} y2={floor} stroke="var(--muted)" strokeWidth={1.5 * u} />
    <path d={`M8 ${floor}V${floor - 100}M4 ${floor - 100}H12`} stroke="var(--text)" strokeWidth={2 * u} fill="none" />
    <Label x={2} y={floor - 100 - 7 * u} u={u}>{SCALE_BAR.label}</Label>
    {[0, 1, 2].map((i) => {
      const [slope, state, need, limit] = labels.slice(4 * i, 4 * i + 4) as [string, string, string, string], c = 62 + 118 * i;
      const needN = Number.parseFloat(need), limitN = Number.parseFloat(limit);
      return <g key={slope}>
        <rect x={c - 46} y={floor - needN} width={36} height={needN} fill="var(--accent)" data-need={needN} />
        <rect x={c + 10} y={floor - limitN} width={36} height={limitN} fill="var(--accent-soft)" stroke="var(--coupler)" strokeWidth={2.5 * u} strokeDasharray={`${6 * u} ${4 * u}`} data-limit={limitN} />
        <Label x={c - 28} y={floor - needN - 6 * u} u={u} anchor="middle">{need.replace(' N', '')}</Label>
        <Label x={c + 28} y={floor - limitN - 6 * u} u={u} anchor="middle">{limit.replace(' N', '')}</Label>
        <Label x={c} y={floor + 17 * u} u={u} anchor="middle">{slope}</Label>
        <Label x={c} y={floor + 34 * u} u={u} anchor="middle">{state}</Label>
      </g>;
    })}
  </svg>;
}

// Figure: friction turns round as the push grows.
function Pushed({ pushN }: { pushN: number }) {
  const c: Case = { slopeDeg: FIGURE_SLOPE_DEG, pushN }, d = dataOf(c), friction = d.frictionN!, says = `friction ${newtons(Math.abs(friction))} ${upOrDown(friction)}`;
  return <Fig caption={<><Badge kind={familyOf(d.state)} /> Pushed up with {pushN} N: {says}.</>}>
    <Stage box={[0, 40, 640, 560]} label={`On a ${FIGURE_SLOPE_DEG}° ramp, pushed up with ${pushN} N, the crate is held and ${says}.`}>{(u) => <Scene c={c} u={u} mass={false} />}</Stage>
  </Fig>;
}

// Figure: the four state badges.
const LIFT_BOX = [60, 0, 500, 500] as const;
/** The crate drawn just off the ramp, pulled straight away from it: no normal force and no friction are left. */
function Lifted({ label }: { label: string }) {
  const c: Case = { slopeDeg: FIGURE_SLOPE_DEG }, a = c.slopeDeg * DEG, { out } = axes(a), s = scene(c), centre = add(s.crate.centre, times(out, 40));
  const weight = effortsOf(c).weightN;
  return <Stage box={LIFT_BOX} label={label}>{(u) => <>
    <Ramp slopeRad={a} u={u} text={s.slopeLabel} />
    <Crate centre={centre} side={s.crate.side} turnDeg={s.crate.turnDeg} u={u} />
    <Arrow from={centre} to={add(centre, [0, weight * UNITS_PER_N])} u={u} kind="W" />
    <Arrow from={centre} to={add(centre, times(out, LIFT_PULL_N * UNITS_PER_N))} u={u} kind="F" />
    <Label x={centre[0] + 9 * u} y={centre[1] + weight * UNITS_PER_N} u={u}>W</Label>
    <Label x={add(centre, times(out, LIFT_PULL_N * UNITS_PER_N))[0] + 12 * u} y={add(centre, times(out, LIFT_PULL_N * UNITS_PER_N))[1] + 12 * u} u={u}>F</Label>
  </>}</Stage>;
}
function StateBadges() {
  const held = dataOf({ slopeDeg: RAMP_FIGURE.slopeDeg }), phiDeg = rigFrictionAngle() / DEG, edge = dataOf({ slopeDeg: phiDeg }), sliding = dataOf({ slopeDeg: FIGURE_SLOPE_DEG });
  const rows: readonly (readonly [BadgeKind, number, string])[] = [
    ['held', RAMP_FIGURE.slopeDeg, `${handleDeg(RAMP_FIGURE.slopeDeg)} ramp: friction ${newtons(held.frictionN!)} up the slope.`],
    ['about to slip', phiDeg, `${angle(rigFrictionAngle())} ramp: friction ${newtons(edge.frictionN!)} up the slope, at its limit.`],
    ['sliding', FIGURE_SLOPE_DEG, `${handleDeg(FIGURE_SLOPE_DEG)} ramp: sliding down, friction ${newtons(sliding.frictionN!)} up the slope.`],
  ];
  const lost = `${handleDeg(FIGURE_SLOPE_DEG)} ramp: a pull of ${LIFT_PULL_N} N straight off it lifts the crate away. No friction.`;
  return <Fig caption="Each state has its own shape and word.">
    <div className="f01-grid" role="group" aria-label={TEXT.stateBadges!.alt}>
      {rows.map(([kind, slopeDeg, says]) => <div key={kind}><Badge kind={kind} />
        <Stage box={LIFT_BOX} label={says}>{(u) => <Scene c={{ slopeDeg }} u={u} mass={false} scaleBar={false} />}</Stage><p aria-hidden="true">{says}</p></div>)}
      <div><Badge kind="lost" /><Lifted label={lost} /><p aria-hidden="true">{lost}</p></div>
    </div>
  </Fig>;
}

// Figure: the friction-angle wedge.
function Wedge({ slopeDeg }: { slopeDeg: number }) {
  const c: Case = { slopeDeg }, d = dataOf(c), a = slopeDeg * DEG, { up, out } = axes(a), s = scene(c), phi = d.frictionAngleRad, tilt = d.reactionTiltRad!;
  const foot = add(s.crate.centre, times(out, -s.crate.side / 2)), ray = (t: number, r: number): Point => add(foot, times(add(times(out, Math.cos(t)), times(up, Math.sin(t))), r));
  const radius = 190, left = ray(-phi, radius), right = ray(phi, radius), tip = ray(tilt, d.reactionN! * UNITS_PER_N), normalTip = ray(0, 225);
  const state = familyOf(d.state), says = `${angle(a)} ramp: R leans ${angle(tilt)} from the normal, ${state === 'held' ? `inside the wedge of ${angle(phi)}` : 'on the edge of the wedge'}.`;
  // The sentence is the drawing's name; under it the same words are only seen, so that they are not heard twice.
  return <Fig caption={<><Badge kind={state} /> <span aria-hidden="true">{says}</span></>}>
    <Stage box={[70, 40, 460, 370]} label={says}>{(u) => <>
      <Ramp slopeRad={a} u={u} />
      <Crate centre={s.crate.centre} side={s.crate.side} turnDeg={s.crate.turnDeg} u={u} />
      <path d={`M${foot[0]} ${foot[1]}L${left[0]} ${left[1]}A${radius} ${radius} 0 0 1 ${right[0]} ${right[1]}Z`} fill="var(--accent)" fillOpacity={0.16} stroke="var(--accent)" strokeWidth={1.5 * u} data-wedge="true" />
      <line x1={foot[0]} y1={foot[1]} x2={normalTip[0]} y2={normalTip[1]} stroke="var(--text)" strokeWidth={1.5 * u} strokeDasharray={`${5 * u} ${4 * u}`} />
      <Arrow from={foot} to={tip} u={u} kind="R" />
      <Label x={tip[0] + 9 * u} y={tip[1] + 4 * u} u={u}>R</Label>
      <Label x={left[0] - 6 * u} y={left[1] + 12 * u} u={u} anchor="end">φs</Label>
    </>}</Stage>
  </Fig>;
}

// Figure: three ways to start the crate up, to one force scale.
const START: Case = { slopeDeg: FIGURE_SLOPE_DEG, mode: 'start-up' };
function ThreeWays() {
  const s = scene(START), centre = s.crate.centre, a = FIGURE_SLOPE_DEG * DEG;
  const pull = (ropeDeg: number): Point => { const e = scene({ ...START, ropeDeg }).effort!; return [e.to[0] - e.from[0], e.to[1] - e.from[1]]; };
  const one = add(centre, pull(0)), two = add(centre, pull(rigFrictionAngle() / DEG)), three = add(centre, times(pull(-FIGURE_SLOPE_DEG), -1));
  return <Stage box={[0, 60, 640, 540]} label={TEXT.threeWays!.alt}>{(u) => <>
    <Ramp slopeRad={a} u={u} text={s.slopeLabel} />
    <Crate centre={centre} side={s.crate.side} turnDeg={s.crate.turnDeg} u={u} />
    <Arrow from={centre} to={one} u={u} kind="F" />
    <Arrow from={centre} to={two} u={u} kind="F" dash={[9, 5]} />
    <Arrow from={three} to={centre} u={u} kind="F" dash={[3, 3]} />
    <Label x={one[0] + 8 * u} y={one[1] + 2 * u} u={u}>1</Label>
    <Label x={two[0] + 2 * u} y={two[1] - 8 * u} u={u}>2</Label>
    <Label x={three[0] - 8 * u} y={three[1] + 5 * u} u={u} anchor="end">3</Label>
    <ScaleBar u={u} />
  </>}</Stage>;
}
const [ALONG, BEST, FLAT] = TEXT.threeWays!.labels as [string, string, string];

// The worked examples: the body alone, with what is unknown marked so.

/** A force of unknown size on a worked example's sketch: a double-headed dashed line. */
function Either({ at, along, u }: { at: Point; along: Point; u: number }) {
  return <><Arrow from={at} to={add(at, along)} u={u} kind="Ff" /><Arrow from={at} to={add(at, times(along, -1))} u={u} kind="Ff" /></>;
}
const FOOT: Point = [20, 232];
function sketch(slopeDeg: number) {
  const a = slopeDeg * DEG, { up, out } = axes(a), end: Point = [340, FOOT[1] - 320 * Math.tan(a)], on: Point = [178, FOOT[1] - 158 * Math.tan(a)], centre = add(on, times(out, 23));
  return { a, up, out, end, centre };
}
function Piece({ slopeDeg, u, degrees }: { slopeDeg: number; u: number; degrees: string }) {
  const { a, end, centre } = sketch(slopeDeg), r = 54;
  return <>
    <path d={`M${FOOT[0]} ${FOOT[1]}H340`} stroke="var(--muted)" strokeWidth={1.5 * u} strokeDasharray={`${5 * u} ${4 * u}`} />
    <path d={`M${FOOT[0]} ${FOOT[1]}L${end[0]} ${end[1]}`} stroke="var(--ground)" strokeWidth={3 * u} />
    <path d={`M${FOOT[0] + r} ${FOOT[1]}A${r} ${r} 0 0 0 ${FOOT[0] + r * Math.cos(a)} ${FOOT[1] - r * Math.sin(a)}`} fill="none" stroke="var(--muted)" strokeWidth={1.5 * u} />
    <Label x={FOOT[0] + 30} y={FOOT[1] + 17 * u} u={u}>{degrees}</Label>
    <Crate centre={centre} side={46} turnDeg={-slopeDeg} u={u} />
    <Arrow from={centre} to={add(centre, [0, 72])} u={u} kind="W" />
  </>;
}
function CaseSketch({ id, children }: { id: 'p001' | 'p002' | 'p003'; children: (u: number, labels: readonly string[]) => ReactNode }) {
  const { svg, u } = useStageScale(360), f = PROBLEM_FIGURES[id]!;
  return <Fig caption={`${f.title}. Not to scale.`}><svg ref={svg} viewBox={id === 'p003' ? '0 0 360 320' : '0 0 360 270'} role="img" aria-label={f.alt}>{children(u, f.labels)}</svg></Fig>;
}
const first = <CaseSketch id="p001">{(u, [mass, weight, normal, friction, push, slope, mu]) => {
  const { up, out, centre } = sketch(CASES.P001.slopeDeg), normalTip = add(centre, times(out, 82)), face = add(centre, times(up, -23)), tail = add(face, times(up, -72));
  return <>
    <Piece slopeDeg={CASES.P001.slopeDeg} u={u} degrees={slope!} />
    <Arrow from={centre} to={normalTip} u={u} kind="N" />
    <Either at={add(centre, times(out, -40))} along={times(up, 56)} u={u} />
    <Arrow from={tail} to={face} u={u} kind="F" />
    <Label x={8} y={18 * u} u={u}>{mass}</Label>
    <Label x={352} y={18 * u} u={u} anchor="end">{mu}</Label>
    <Label x={centre[0] + 9 * u} y={centre[1] + 72} u={u}>{weight}</Label>
    <Label x={normalTip[0] - 8 * u} y={normalTip[1] + 8 * u} u={u} anchor="end">{normal}</Label>
    <Label x={352} y={262} u={u} anchor="end">{friction}</Label>
    <Label x={tail[0]} y={tail[1] - 14 * u} u={u} anchor="middle">{push}</Label>
  </>;
}}</CaseSketch>;
const second = <CaseSketch id="p002">{(u, [mass, weight, normal, friction, push, slope, ropeDegrees, mu]) => {
  const { a, up, out, centre } = sketch(CASES.P002.slopeDeg), normalTip = add(centre, times(out, 100)), theta = CASES.P002.ropeDeg * DEG;
  const ray = (t: number, r: number): Point => add(centre, [r * Math.cos(t), -r * Math.sin(t)]), rope = ray(a + theta, 112);
  return <>
    <line x1={centre[0]} y1={centre[1]} x2={ray(a, 92)[0]} y2={ray(a, 92)[1]} stroke="var(--muted)" strokeWidth={1.5 * u} strokeDasharray={`${5 * u} ${4 * u}`} />
    <path d={`M${ray(a, 70)[0]} ${ray(a, 70)[1]}A70 70 0 0 0 ${ray(a + theta, 70)[0]} ${ray(a + theta, 70)[1]}`} fill="none" stroke="var(--muted)" strokeWidth={1.5 * u} />
    <Piece slopeDeg={CASES.P002.slopeDeg} u={u} degrees={slope!} />
    <Arrow from={centre} to={normalTip} u={u} kind="N" />
    <Either at={add(centre, times(out, -40))} along={times(up, 56)} u={u} />
    <Arrow from={centre} to={rope} u={u} kind="F" />
    <Label x={8} y={18 * u} u={u}>{mass}</Label>
    <Label x={352} y={18 * u} u={u} anchor="end">{mu}</Label>
    <Label x={centre[0] + 9 * u} y={centre[1] + 72} u={u}>{weight}</Label>
    <Label x={normalTip[0] - 8 * u} y={normalTip[1] + 8 * u} u={u} anchor="end">{normal}</Label>
    <Label x={352} y={262} u={u} anchor="end">{friction}</Label>
    <Label x={rope[0] + 7 * u} y={rope[1]} u={u}>{push}</Label>
    <Label x={ray(a + theta / 2, 82)[0]} y={ray(a + theta / 2, 82)[1] + 5 * u} u={u}>{ropeDegrees}</Label>
  </>;
}}</CaseSketch>;
function Board({ footY, slopeDeg, u }: { footY: number; slopeDeg: number; u: number }) {
  const a = slopeDeg * DEG, { up, out } = axes(a), foot: Point = [30, footY], end = add(foot, times(up, 250)), box = add(add(foot, times(up, 150)), times(out, 19)), r = 56;
  return <>
    <path d={`M${foot[0]} ${footY}H300`} stroke="var(--muted)" strokeWidth={1.5 * u} strokeDasharray={`${5 * u} ${4 * u}`} />
    <path d={`M${foot[0]} ${footY}L${end[0]} ${end[1]}`} stroke="var(--ground)" strokeWidth={4 * u} />
    <path d={`M${foot[0] + r} ${footY}A${r} ${r} 0 0 0 ${foot[0] + r * Math.cos(a)} ${footY - r * Math.sin(a)}`} fill="none" stroke="var(--muted)" strokeWidth={1.5 * u} />
    <Crate centre={box} side={36} turnDeg={-slopeDeg} u={u} />
  </>;
}
const third = <CaseSketch id="p003">{(u, [slides, mass, friction, high, low]) => <>
  <Board footY={132} slopeDeg={BOARD_SLIDE_DEG} u={u} />
  <Board footY={290} slopeDeg={CASES.P003.slopeDeg} u={u} />
  <Label x={60} y={132 + 17 * u} u={u}>{high}</Label>
  <Label x={352} y={132 + 17 * u} u={u} anchor="end">{slides}</Label>
  <Label x={60} y={290 + 17 * u} u={u}>{low}</Label>
  <Label x={132} y={290 - 90} u={u} anchor="middle">{mass}</Label>
  <Label x={352} y={290 + 17 * u} u={u} anchor="end">{friction}</Label>
</>}</CaseSketch>;

/** Two hints, each opened by the learner, the second only worth reading after the first. */
function Hints({ lines }: { lines: readonly [string, string] }) {
  return <div className="f01-hints">{lines.map((line, i) => <details key={line} data-testid="f01-hint"><summary>{i ? 'Second hint' : 'Hint'}</summary><p>{line}</p></details>)}</div>;
}

export const figures: Readonly<Record<string, ReactNode>> = {
  loadingRamp: <Fig caption="The crate on the loading ramp. The two short arrows show the positive directions."><LoadingRamp /></Fig>,
  fourForces: <Fig caption={<><Badge kind="held" /> The crate with its weight, a rope&apos;s pull, the ramp&apos;s push and friction, drawn to one scale.</>}>
    <FourForces />
    <Key values={{ W: valueAfter(fourValues[0]!), F: valueAfter(fourValues[1]!), N: valueAfter(fourValues[2]!), Ff: valueAfter(fourValues[3]!) }} />
  </Fig>,
  neededAndAvailable: <Fig caption="Solid bar: friction needed. Dashed bar: the most the ramp can give, μs N. Both in newtons, to one scale."><Bars /></Fig>,
  frictionTurnsRound: <div className="gear-figures" role="group" aria-label={TEXT.frictionTurnsRound!.alt}>{TURN_FIGURE_PUSHES.map((n) => <Pushed key={n} pushN={n} />)}</div>,
  stateBadges: <StateBadges />,
  frictionAngleWedge: <div className="gear-figures" role="group" aria-label={TEXT.frictionAngleWedge!.alt}><Wedge slopeDeg={RAMP_FIGURE.slopeDeg} /><Wedge slopeDeg={rigFrictionAngle() / DEG} /></div>,
  threeWays: <Fig caption="Three ways to start the crate up, drawn to one scale.">
    <ThreeWays />
    <ol className="f01-ways"><li>Push along the ramp (solid): {ALONG}</li><li>Rope {angle(rigFrictionAngle())} above the ramp (long dashes): {BEST}</li><li>Horizontal push (short dashes): {FLAT}</li></ol>
  </Fig>,
  p001: <>{first}<Link className="gear-link" to={LAB_LINK.to} state={{ activity: LAB_LINK.activity }}>{LAB_LINK.label}</Link></>,
  p002: second,
  p003: third,
  ...Object.fromEntries([...solved, ...items].flatMap((p) => (p.hints ? [['hints-' + p.id, <Hints key={p.id} lines={p.hints} />]] : []))),
};

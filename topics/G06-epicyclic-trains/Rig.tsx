// G06 drawing: the shared gear stage with an arm that carries the planets round, a side view for the train with two suns, and the speed line.
// It computes no gear quantity: places, angles and speeds are passed in.
import { GearStage, StageBadge } from '../../src/shared/gears/GearStage';
import { TurnArrow } from '../../src/shared/gears/TurnArrow';
import { useStageScale } from '../../src/shared/gears/useStageScale';
import { halo } from '../../src/shared/kinematics/ArrowKit';
import type { LinePoint } from './model';
import { STILL, gearsAt, pins, small } from './view';
import type { Layout, Turned } from './view';

/** The sign of each member's speed or torque. A member that is left out shows no arrow. */
export interface Senses { readonly first?: number; readonly planet?: number; readonly last?: number; readonly arm?: number }
export interface RigProps {
  readonly at: Layout;
  /** Width of the square stage in mm, and stage units per screen pixel. */
  readonly width: number;
  readonly u: number;
  readonly turned?: Turned;
  readonly senses?: Senses;
}
export const boxOf = (width: number): string => `${-width / 2} ${-width / 2} ${width} ${width}`;
export function Rig({ at, width, u, turned = STILL, senses = {} }: RigProps) {
  const centres = pins(at, turned), simple = at.kind === 'simple', ring = at.last.rimMm, on = (r: number, a: number) => [r * Math.cos(a), r * Math.sin(a)] as const, bar = Math.max(7 * u, 0.03 * at.armMm);
  const start = at.places[0]! + turned.arm, between = simple ? ((at.places[1] ?? at.places[0]! + Math.PI) + at.places[0]!) / 2 + turned.arm : start + Math.PI / 2;
  const [front, back] = at.first.teeth <= at.last.teeth ? [at.first, at.last] : [at.last, at.first], frontPlanet = front === at.first ? 'B' : 'C';
  // The arrow of a sun that is hidden behind the other one runs round the outside of it.
  const sunArrow = (p: Layout['first']) => (simple || p === front ? Math.max(p.rootMm * 0.72, 20 * u) : p.tipMm + 9 * u);
  const planet = at.planets[0]!.reduce((a, b) => (a.pitchMm > b.pitchMm ? a : b));
  return <>
    <rect x={-width / 2} y={-width / 2} width={width} height={width} fill="var(--stage)" />
    <GearStage gears={gearsAt(at, turned)} u={u} pitchCircles>
      <g data-arm={turned.arm.toFixed(4)}>
        {centres.map((p, i) => <g key={i}><line x1={0} y1={0} x2={p[0]} y2={-p[1]} stroke="var(--text)" strokeWidth={bar + 2.4 * u} strokeLinecap="round" /><line x1={0} y1={0} x2={p[0]} y2={-p[1]} stroke="var(--coupler)" strokeWidth={bar} strokeLinecap="round" /></g>)}
        {centres.map((p, i) => <circle key={i} data-pin={i + 1} cx={p[0]} cy={-p[1]} r={4 * u} fill={i === 0 ? 'var(--marker)' : 'var(--surface)'} stroke="var(--text)" strokeWidth={1.4 * u} />)}
      </g>
      {senses.first ? <TurnArrow centreMm={[0, 0]} radiusMm={sunArrow(at.first)} sense={senses.first} u={u} middleRad={simple ? between + Math.PI / at.places.length : -Math.PI / 2} /> : null}
      {senses.planet ? <TurnArrow centreMm={centres[0]!} radiusMm={Math.max(planet.rootMm * 0.72, 16 * u)} sense={senses.planet} u={u} middleRad={start} colour="var(--marker)" /> : null}
      {senses.last ? <TurnArrow centreMm={[0, 0]} radiusMm={ring === undefined ? sunArrow(at.last) : (at.last.rootMm + ring) / 2} sense={senses.last} u={u} middleRad={ring === undefined ? Math.PI : 0.3} colour="var(--output)" /> : null}
      {senses.arm ? <TurnArrow centreMm={[0, 0]} radiusMm={at.armMm} sense={senses.arm} u={u} middleRad={between} colour="var(--coupler)" /> : null}
      {/* The P stands on the last planet, so that it never covers the turn arrow of the first one. */}
      {simple ? <>
        <StageBadge atMm={[0, 0]} text="S" u={u} />
        <StageBadge atMm={on(at.armMm + planet.pitchMm * 0.5, at.places.at(-1)! + turned.arm)} text="P" u={u} />
        <StageBadge atMm={on((at.last.rootMm + ring!) / 2, -Math.PI / 4)} text="R" u={u} />
        <StageBadge atMm={on(at.armMm * 0.62, at.places[1]! + turned.arm)} text="Arm" u={u} />
      </> : <>
        <StageBadge atMm={[0, 0]} text={front === at.first ? 'A' : 'D'} u={u} />
        <StageBadge atMm={[0, -back.pitchMm]} text={front === at.first ? 'D' : 'A'} u={u} />
        <StageBadge atMm={on(at.armMm + at.planets[0]![frontPlanet === 'B' ? 0 : 1]!.pitchMm * 0.5, start)} text={frontPlanet} u={u} />
        <StageBadge atMm={on(at.armMm, start)} text="B, C" u={u} />
        <StageBadge atMm={on(at.armMm * 0.5, start)} text="Arm" u={u} />
      </>}
    </GearStage>
  </>;
}

/** The train with two suns seen from the side: which gears lie in one plane, and what the pin and the arm carry. */
export function SideView({ at }: { readonly at: Layout }) {
  const [b, c] = at.planets[0]! as [Layout['first'], Layout['first']], size = at.reachMm * 2.3, { svg, u } = useStageScale(size), height = size * 0.62, low = Math.max(at.first.tipMm, at.last.tipMm), top = at.reachMm, k = (height - 44 * u) / (low + top), y = (r: number) => -r * k, mid = ((top - low) * k) / 2;
  const plane = { AB: -size * 0.16, CD: size * 0.16 }, w = size * 0.09, body = { fill: 'var(--surface)', stroke: 'var(--text)', strokeWidth: 1.6 * u }, shaft = { stroke: 'var(--text)', strokeWidth: 5 * u, strokeLinecap: 'round' as const };
  const gear = (x: number, centre: number, r: number) => <rect x={x - w / 2} y={y(centre + r)} width={w} height={2 * r * k} {...body} />;
  return <svg ref={svg} className="g06-side" viewBox={`${-size / 2} ${-mid - height / 2} ${size} ${height}`} role="img" aria-label="Side view. Sun A and planet B lie in one plane. Planet C and sun D lie in a second plane. B and C are fixed to one pin, and the arm carries the pin.">
    <line x1={-size * 0.42} x2={plane.AB} y1={0} y2={0} {...shaft} /><line x1={plane.CD} x2={size * 0.42} y1={0} y2={0} {...shaft} />
    {gear(plane.AB, 0, at.first.pitchMm)}{gear(plane.CD, 0, at.last.pitchMm)}{gear(plane.AB, at.armMm, b.pitchMm)}{gear(plane.CD, at.armMm, c.pitchMm)}
    <line x1={plane.AB - w} x2={plane.CD + w} y1={y(at.armMm)} y2={y(at.armMm)} {...shaft} />
    <line x1={0} x2={0} y1={0} y2={y(at.armMm)} stroke="var(--coupler)" strokeWidth={9 * u} strokeLinecap="round" />
    <StageBadge atMm={[plane.AB, at.first.pitchMm * -0.5 * k]} text="A" u={u} /><StageBadge atMm={[plane.CD, at.last.pitchMm * -0.5 * k]} text="D" u={u} />
    <StageBadge atMm={[plane.AB, (at.armMm + b.pitchMm * 0.55) * k]} text="B" u={u} /><StageBadge atMm={[plane.CD, (at.armMm + c.pitchMm * 0.55) * k]} text="C" u={u} />
    <StageBadge atMm={[0, at.armMm * 0.5 * k]} text="Arm" u={u} />
  </svg>;
}

/** Speeds along one radius through a planet. Radius goes up, speed goes right (anticlockwise) or left (clockwise). */
export function SpeedLine({ points }: { readonly points: readonly [LinePoint, LinePoint, LinePoint] }) {
  const W = 420, H = 190, { svg, u } = useStageScale(W), most = Math.max(...points.map((p) => Math.abs(p.speed_m_s))), x = (v: number) => W / 2 + (most === 0 ? 0 : (v / most) * 130), y = (r: number) => H - 24 - (r / points[2].radius_m) * (H - 50), names = ['sun pitch point', 'planet centre', 'ring pitch point'];
  const told = points.map((p, i) => `${names[i]} ${small(p.speed_m_s, 2)} m/s`);
  return <svg ref={svg} className="g06-line" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Speeds along one radius, anticlockwise positive: ${told.join(', ')}.`} data-testid="g06-line">
    <line x1={W / 2} x2={W / 2} y1={12} y2={H - 14} stroke="var(--text)" strokeWidth={1.4 * u} />
    <text x={W / 2 + 6 * u} y={H - 5} fontSize={12 * u} fill="var(--text)">centre, speed 0</text>
    <text x={W / 2 - 6 * u} y={H - 5} fontSize={12 * u} textAnchor="end" fill="var(--text)">speeds in m/s</text>
    <line data-line="speed" x1={x(points[0].speed_m_s)} y1={y(points[0].radius_m)} x2={x(points[2].speed_m_s)} y2={y(points[2].radius_m)} stroke="var(--accent)" strokeWidth={3 * u} />
    {points.map((p, i) => { const left = p.speed_m_s < 0; return <g key={i}>
      <line x1={W / 2} x2={x(p.speed_m_s)} y1={y(p.radius_m)} y2={y(p.radius_m)} stroke="var(--output)" strokeWidth={1.6 * u} strokeDasharray={`${4 * u} ${3 * u}`} />
      <circle cx={x(p.speed_m_s)} cy={y(p.radius_m)} r={5 * u} fill="var(--accent)" />
      <text x={W / 2 + (left ? 9 : -9) * u} y={y(p.radius_m) + 4 * u} fontSize={12 * u} textAnchor={left ? 'start' : 'end'} fill="var(--text)" {...halo(u)}>{['sun', 'planet centre', 'ring'][i]} {small(p.speed_m_s, 2)}</text>
    </g>; })}
  </svg>;
}

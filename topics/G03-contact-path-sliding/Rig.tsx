// G03 drawings: the shared mesh bench with every pair in contact, the strip that counts pairs, and the plot of sliding speed. Everything drawn is passed in.
import type { ReactNode } from 'react';
import { halo } from '../../src/shared/kinematics/ArrowKit';
import type { Vec } from '../../src/shared/kinematics/arrows';
import { MeshBench } from '../../src/shared/gears/MeshBench';
import { gearNameMm, pitchBadgeMm } from '../../src/shared/gears/benchLabels';
import { TurnArrow } from '../../src/shared/gears/TurnArrow';
import { useStageScale } from '../../src/shared/gears/useStageScale';
import { CLOSE, fig } from './view';
import type { Box, Curve, Layout, Strip } from './view';

export function Letter({ at, dx = 0, dy = 0, u, anchor = 'middle', children }: { at: Vec; dx?: number; dy?: number; u: number; anchor?: 'start' | 'middle' | 'end'; children: string }) {
  return <text x={at[0] + dx * u} y={-at[1] + dy * u} fontSize={14 * u} fontWeight={600} textAnchor={anchor} fill="var(--text)" {...halo(u)}>{children}</text>;
}
export const Dot = ({ at, u, colour = 'var(--text)' }: { at: Vec; u: number; colour?: string }) => <circle cx={at[0]} cy={-at[1]} r={4.5 * u} fill={colour} stroke="var(--surface)" strokeWidth={1.2 * u} />;

/** An svg stage whose labels and lines keep their size on every screen. */
export function Stage({ box, label, testId, data = {}, children }: { box: Box; label: string; testId?: string; data?: Readonly<Record<string, string>>; children: (u: number) => ReactNode }) {
  const { svg, u } = useStageScale(box.width);
  return <svg ref={svg} className="vel-stage" viewBox={`${box.x} ${box.y} ${box.width} ${box.height}`} role="img" aria-label={label} data-testid={testId} {...data}><rect x={box.x} y={box.y} width={box.width} height={box.height} fill="var(--stage)" />{children(u)}</svg>;
}

export interface MeshRigProps {
  readonly at: Layout;
  readonly box: Box;
  readonly u: number;
  readonly angles: readonly [number, number];
  /** Every pair in contact now, with the followed pair marked by its position in the list. */
  readonly contactsMm?: readonly Vec[];
  readonly followed?: number;
  readonly base?: boolean;
  readonly tip?: boolean;
  readonly line?: boolean;
  readonly pitchPoint?: boolean;
  readonly names?: boolean;
  /** False when the driver is at rest: no arrows are drawn. */
  readonly moving?: boolean;
  readonly children?: ReactNode;
}
const same = (a: Vec, b: Vec) => a[0] === b[0] && a[1] === b[1];
const HIDE = { pitchCircles: false, rootCircles: false };
export function MeshRig({ at, box, u, angles, contactsMm = [], followed = 0, base = true, tip = false, line = true, pitchPoint = true, names = true, moving = true, children }: MeshRigProps) {
  const { line: l, sense } = at, inside = ([x, y]: Vec) => x > box.x + 26 * u && x < box.x + box.width - 26 * u && -y > box.y + 22 * u && -y < box.y + box.height - 22 * u;
  const close = box.width < (CLOSE + 0.5) * at.moduleMm, up = sense > 0, main = contactsMm[followed];
  const [first, last] = box.width < 420 * u ? ['first', 'last'] : ['first contact', 'last contact']; // a phone has no room for the long names
  // A label at the height of the badge of P goes past it, and every label stays inside the stage.
  const badge = pitchPoint ? pitchBadgeMm({ gear1: at.gear1, gear2: at.gear2, u, pitchPointMm: at.pitchPointMm, lineOfAction: line ? l : undefined }) : null;
  const beside = ([x, y]: Vec, side: 1 | -1, drop: number): Vec => {
    const inY = Math.min(-box.y - 18 * u, Math.max(-box.y - box.height + 18 * u, y)), meets = badge && Math.abs(inY - (drop - 4) * u - badge[1]) < 20 * u;
    return [meets ? side * Math.max(side * x, side * badge[0]) : x, inY];
  };
  const stage = { x0: box.x, x1: box.x + box.width, y0: -box.y - box.height, y1: -box.y };
  // The line of action runs from one corner to the opposite one. The names of the gears go into the two free corners.
  const top = -box.y - 20 * u, low = -(box.y + box.height) + 14 * u, corner1: Vec = [box.x + 10 * u, up ? top : low], corner2: Vec = [box.x + box.width - 10 * u, up ? low : top];
  const head = (x: number, y: number) => <path d={`M${x - 5 * u} ${-y + (up ? 0 : -8) * u}h${10 * u}l${-5 * u} ${(up ? -9 : 9) * u}Z`} />;
  return <MeshBench u={u} show={{ ...HIDE, baseCircles: base, tipCircles: tip, pitchPoint, lineOfAction: line }} pitchPointMm={at.pitchPointMm} lineOfAction={l} contactPointsMm={contactsMm}
    gear1={{ ...at.gear1, angleRad: angles[0], highlight: true }} gear2={{ ...at.gear2, angleRad: angles[1] }}>
    {names ? <>
      {close && line ? <>
        {inside(l.n1Mm) ? <><Dot at={l.n1Mm} u={u} /><Letter at={l.n1Mm} dx={-16} dy={up ? 14 : -4} u={u}>N1</Letter></> : null}
        {inside(l.n2Mm) ? <><Dot at={l.n2Mm} u={u} /><Letter at={l.n2Mm} dx={18} dy={up ? -6 : 16} u={u}>N2</Letter></> : null}
        {/* a contact that is cut at N1 or N2 has no first or last contact there, so the name of the point is enough */}
        {same(l.firstContactMm, l.n1Mm) ? null : <Letter at={beside(l.firstContactMm, 1, up ? 13 : -4)} dx={12} dy={up ? 13 : -4} u={u} anchor="start">{first}</Letter>}
        {same(l.lastContactMm, l.n2Mm) ? null : <Letter at={beside(l.lastContactMm, -1, up ? -4 : 13)} dx={-12} dy={up ? -4 : 13} u={u} anchor="end">{last}</Letter>}
      </> : null}
      {close ? <>
        <Letter at={corner1} dx={moving ? 12 : 0} u={u} anchor="start">Driver</Letter><Letter at={corner2} dx={moving ? -12 : 0} u={u} anchor="end">Driven</Letter>
        {moving ? <g data-testid="g03-way" data-way={up ? 'up' : 'down'} fill="var(--marker)" aria-hidden="true">{head(corner1[0] + 2 * u, corner1[1])}{head(corner2[0] - 2 * u, corner2[1])}</g> : null}
      </> : <>
        <Letter at={gearNameMm('Driver', at.gear1, at.gear2, stage, u, badge)} u={u}>Driver</Letter><Letter at={gearNameMm('Driven', at.gear2, at.gear1, stage, u, badge)} u={u}>Driven</Letter>
        {moving ? <><TurnArrow centreMm={at.gear1.centreMm} radiusMm={at.gear1.rootMm * 0.66} sense={sense} u={u} middleRad={Math.PI / 2} /><TurnArrow centreMm={at.gear2.centreMm} radiusMm={at.gear2.rootMm * 0.66} sense={-sense} u={u} middleRad={Math.PI / 2} colour="var(--output)" /></> : null}
      </>}
    </> : null}
    {main ? <><Dot at={main} u={u} colour="var(--marker)" /><circle cx={main[0]} cy={-main[1]} r={9 * u} fill="none" stroke="var(--marker)" strokeWidth={2.4 * u} data-testid="g03-followed" /></> : null}
    {children}
  </MeshBench>;
}

/** Pairs in contact against the turn of the driver: one block for each count, as high as the count. */
const STRIP: Box = { x: 0, y: 0, width: 100, height: 26 };
export function PairStrip({ strip, atDeg, label }: { strip: Strip; atDeg?: number; label: string }) {
  const most = Math.max(...strip.parts.map((p) => p.pairs)), x = (d: number) => 3 + (94 * (d - strip.from)) / (strip.to - strip.from);
  return <Stage box={STRIP} label={label} testId="g03-strip" data={atDeg === undefined ? {} : { 'data-at': atDeg.toFixed(3) }}>{(u) => {
    const floor = STRIP.height - 20 * u, unit = (floor - 8 * u) / most;
    return <>
      {strip.parts.map((p) => { const h = p.pairs * unit; return <g key={p.from} data-pairs={p.pairs}>
        <rect x={x(p.from)} y={floor - h} width={x(p.to) - x(p.from)} height={h} fill={p.pairs === most ? 'var(--accent)' : 'var(--coupler)'} opacity={0.85} stroke="var(--surface)" strokeWidth={u} />
      </g>; })}
      <line x1={2} x2={98} y1={floor} y2={floor} stroke="var(--text)" strokeWidth={1.4 * u} />
      <Letter at={[3, -floor]} dy={15} u={u} anchor="start">first contact</Letter><Letter at={[x(0), -floor]} dy={15} u={u}>P</Letter>{strip.parts.at(-1)!.pairs === 0 ? <Letter at={[97, -floor]} dy={15} u={u} anchor="end">next pair</Letter> : <Letter at={[97, -floor]} dy={15} u={u} anchor="end">last contact</Letter>}
      {atDeg === undefined ? null : <line x1={x(atDeg)} x2={x(atDeg)} y1={3 * u} y2={floor} stroke="var(--marker)" strokeWidth={3 * u} data-cursor="true" />}
      {/* the counts come after the cursor, with an edge in the colour of their block, so that the cursor never hides one */}
      {strip.parts.map((p) => { const w = x(p.to) - x(p.from), h = p.pairs * unit; return w > 14 * u ? <text key={p.from} x={x(p.from) + w / 2} y={p.pairs ? floor - h / 2 + 5 * u : floor - 6 * u} fontSize={14 * u} fontWeight={700} textAnchor="middle" stroke={p.pairs === 0 ? 'var(--stage)' : p.pairs === most ? 'var(--accent)' : 'var(--coupler)'} strokeWidth={6 * u} style={{ fill: p.pairs ? 'var(--on-accent)' : 'var(--text)', paintOrder: 'stroke' }}>{p.pairs}</text> : null; })}
    </>; }}</Stage>;
}

/** Sliding speed against the position of the contact point. */
const PLOT: Box = { x: 0, y: 0, width: 100, height: 46 };
export function SlidePlot({ curve, at, label }: { curve: Curve; at?: Vec; label: string }) {
  return <Stage box={PLOT} label={label} testId="g03-plot" data={at ? { 'data-at': at.map((v) => v.toFixed(4)).join(' ') } : {}}>{(u) => {
    const left = 50 * u, right = PLOT.width - 14 * u, top = 26 * u, floor = PLOT.height - 36 * u, x = (mm: number) => left + ((right - left) * (mm - curve.startMm)) / (curve.endMm - curve.startMm), y = (v: number) => floor - (curve.top ? ((floor - top) * v) / curve.top : 0);
    const tick = (mm: number) => <g key={mm}><line x1={x(mm)} x2={x(mm)} y1={floor} y2={floor + 4 * u} stroke="var(--text)" strokeWidth={1.2 * u} /><Letter at={[x(mm), -floor]} dy={17} u={u}>{fig(mm, 1)}</Letter></g>;
    return <>
      <line x1={left} x2={left} y1={top - 6 * u} y2={floor} stroke="var(--text)" strokeWidth={1.4 * u} /><line x1={left} x2={right} y1={floor} y2={floor} stroke="var(--text)" strokeWidth={1.4 * u} />
      {curve.top ? <line x1={left} x2={right} y1={y(curve.top)} y2={y(curve.top)} stroke="var(--border)" strokeWidth={1 * u} strokeDasharray={`${4 * u} ${4 * u}`} /> : null}
      <path d={'M' + curve.points.map(([a, b]) => `${x(a)} ${y(b)}`).join('L')} fill="none" stroke="var(--accent)" strokeWidth={3 * u} data-part="curve" />
      {[curve.startMm, 0, curve.endMm].map(tick)}
      <Letter at={[left, -floor]} dx={-6} dy={5} u={u} anchor="end">0</Letter>{curve.top ? <Letter at={[left, -y(curve.top)]} dx={-6} dy={5} u={u} anchor="end">{fig(curve.top, 2)}</Letter> : null}
      <Letter at={[0, 0]} dx={6} dy={16} u={u} anchor="start">Sliding speed (m/s)</Letter><Letter at={[right, -floor]} dy={32} u={u} anchor="end">Distance from P (mm)</Letter>
      {at ? <circle cx={x(at[0])} cy={y(at[1])} r={6 * u} fill="var(--marker)" stroke="var(--surface)" strokeWidth={1.4 * u} data-cursor="true" /> : null}
    </>; }}</Stage>;
}

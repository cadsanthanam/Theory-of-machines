// G02 drawings: the string on its base circle, and the shared mesh bench with the line of push. Everything drawn is passed in; no gear quantity is computed here.
import type { ReactNode } from 'react';
import { halo } from '../../src/shared/kinematics/ArrowKit';
import type { Vec } from '../../src/shared/kinematics/arrows';
import { GearOutline } from '../../src/shared/gears/GearOutline';
import { MeshBench } from '../../src/shared/gears/MeshBench';
import { useStageScale } from '../../src/shared/gears/useStageScale';
import type { Box, Layout, StringView } from './view';

export const path = (points: readonly Vec[]) => 'M' + points.map((p) => `${p[0].toFixed(3)} ${(-p[1]).toFixed(3)}`).join('L');
const ends = (a: Vec, b: Vec) => ({ x1: a[0], y1: -a[1], x2: b[0], y2: -b[1] });
export function Letter({ at, dx = 0, dy = 0, u, children }: { at: Vec; dx?: number; dy?: number; u: number; children: string }) {
  return <text x={at[0] + dx * u} y={-at[1] + dy * u} fontSize={14 * u} fontWeight={600} textAnchor="middle" fill="var(--text)" {...halo(u)}>{children}</text>;
}
export const Dot = ({ at, u, colour = 'var(--text)' }: { at: Vec; u: number; colour?: string }) => <circle cx={at[0]} cy={-at[1]} r={4.5 * u} fill={colour} stroke="var(--surface)" strokeWidth={1.2 * u} />;
export const Ground = ({ box }: { box: Box }) => <rect x={box.x} y={box.y} width={box.width} height={box.height} fill="var(--stage)" />;
export const viewBox = (b: Box) => `${b.x} ${b.y} ${b.width} ${b.height}`;

/** An svg stage whose labels and lines keep their size on every screen. */
export function Stage({ box, label, testId, data = {}, children }: { box: Box; label: string; testId?: string; data?: Readonly<Record<string, string>>; children: (u: number) => ReactNode }) {
  const { svg, u } = useStageScale(box.width);
  return <svg ref={svg} className="vel-stage" viewBox={viewBox(box)} role="img" aria-label={label} data-testid={testId} {...data}>{children(u)}</svg>;
}
/** The base circle with its centre and the start of the curve. */
export function BaseCircle({ baseMm, u }: { baseMm: number; u: number }) {
  return <>
    <circle cx={0} cy={0} r={baseMm} fill="none" stroke="var(--marker)" strokeWidth={1.8 * u} strokeDasharray={`${2 * u} ${3 * u}`} data-circle="base" />
    <Dot at={[0, 0]} u={u} /><Letter at={[0, 0]} dx={-13} dy={5} u={u}>O</Letter>
  </>;
}
/** Stage for a string on a base circle inside a tip circle of this radius. */
export const stringBox = (tipMm: number): Box => ({ x: -0.1 * tipMm, y: -0.64 * tipMm, width: 1.22 * tipMm, height: 0.8 * tipMm });
export function StringRig({ v, tipMm, box, u, tooth }: { v: StringView; tipMm: number; box: Box; u: number; tooth?: { readonly outlineMm: readonly Vec[]; readonly angleRad: number } | null }) {
  const { baseMm: r, tangentMm: T, endMm: A } = v;
  return <>
    <Ground box={box} />
    {tooth ? <g data-testid="g02-tooth" opacity={0.75}><GearOutline outlineMm={tooth.outlineMm} centreMm={[0, 0]} angleRad={tooth.angleRad} u={u} highlight /></g> : null}
    <BaseCircle baseMm={r} u={u} />
    <circle cx={0} cy={0} r={tipMm} fill="none" stroke="var(--coupler)" strokeWidth={1.4 * u} data-circle="tip" />
    <line {...ends([0, 0], T)} stroke="var(--ground)" strokeWidth={1.4 * u} />
    {v.rollRad > 0 ? <>
      <path d={`M${r} 0A${r} ${r} 0 0 0 ${T[0]} ${-T[1]}`} fill="none" stroke="var(--accent)" strokeWidth={5 * u} data-part="arc" />
      <line {...ends(T, A)} stroke="var(--accent)" strokeWidth={3 * u} data-part="string" />
      <path d={path(v.curveMm)} fill="none" stroke="var(--output)" strokeWidth={4 * u} data-part="curve" />
    </> : null}
    <Dot at={[r, 0]} u={u} /><Letter at={[r, 0]} dx={-11} dy={18} u={u}>S</Letter>
    {v.rollRad > 0 ? <><Dot at={T} u={u} colour="var(--accent)" /><Letter at={T} dx={-10} dy={-10} u={u}>T</Letter><Letter at={A} dx={17} dy={5} u={u}>A</Letter></> : null}
    <Dot at={A} u={u} colour="var(--output)" />
  </>;
}

export interface MeshRigProps {
  readonly at: Layout;
  readonly box: Box;
  readonly u: number;
  readonly angles: readonly [number, number];
  readonly contactMm?: Vec;
  /** Unit vector of the push on the driven tooth, with the length to draw it. */
  readonly push?: { readonly direction: Vec; readonly lengthMm: number };
  readonly base?: boolean;
  readonly tip?: boolean;
  readonly line?: boolean;
  readonly pitchPoint?: boolean;
  readonly names?: boolean;
  readonly paint?: boolean;
  readonly children?: ReactNode;
}
const HIDE = { pitchCircles: false, rootCircles: false };
export function MeshRig({ at, box, u, angles, contactMm, push, base = true, tip = false, line = true, pitchPoint = true, names = true, paint = true, children }: MeshRigProps) {
  const { line: l } = at, inside = ([x, y]: Vec) => x > box.x + 12 * u && x < box.x + box.width - 12 * u && -y > box.y + 14 * u && -y < box.y + box.height - 14 * u;
  const flank = push && contactMm ? { a: [contactMm[0] + push.direction[1] * push.lengthMm, contactMm[1] - push.direction[0] * push.lengthMm] as Vec, b: [contactMm[0] - push.direction[1] * push.lengthMm, contactMm[1] + push.direction[0] * push.lengthMm] as Vec, head: [contactMm[0] + push.direction[0] * push.lengthMm, contactMm[1] + push.direction[1] * push.lengthMm] as Vec } : null;
  const close = box.width < at.gear2.centreMm[0];
  return <>
    <Ground box={box} />
    <MeshBench u={u} show={{ ...HIDE, baseCircles: base, tipCircles: tip, pitchPoint, lineOfAction: line }} pitchPointMm={at.pitchPointMm} lineOfAction={l} {...(contactMm ? { contactPointsMm: [contactMm] } : {})}
      gear1={{ ...at.gear1, angleRad: angles[0], highlight: paint }} gear2={{ ...at.gear2, angleRad: angles[1] }}>
      {flank && push && contactMm ? <g data-testid="g02-push" stroke="var(--marker)" fill="none">
        <line {...ends(flank.a, flank.b)} strokeWidth={1.6 * u} strokeDasharray={`${5 * u} ${3 * u}`} />
        <line {...ends(contactMm, flank.head)} strokeWidth={3 * u} />
        <path fill="var(--marker)" stroke="none" d={`M${flank.head[0] + push.direction[0] * 9 * u} ${-flank.head[1] - push.direction[1] * 9 * u}L${flank.head[0] + push.direction[1] * 6 * u} ${-flank.head[1] + push.direction[0] * 6 * u}L${flank.head[0] - push.direction[1] * 6 * u} ${-flank.head[1] - push.direction[0] * 6 * u}Z`} />
      </g> : null}
      {names && line ? <>
        {inside(l.n1Mm) ? <><Dot at={l.n1Mm} u={u} /><Letter at={l.n1Mm} dx={-16} dy={14} u={u}>N1</Letter></> : null}
        {inside(l.n2Mm) ? <><Dot at={l.n2Mm} u={u} /><Letter at={l.n2Mm} dx={18} dy={-6} u={u}>N2</Letter></> : null}
        {close ? <><Dot at={l.firstContactMm} u={u} colour="var(--coupler)" /><Letter at={l.firstContactMm} dx={50} dy={12} u={u}>first contact</Letter><Dot at={l.lastContactMm} u={u} colour="var(--coupler)" /><Letter at={l.lastContactMm} dx={-50} dy={-2} u={u}>last contact</Letter></>
          : <><Letter at={at.gear1.centreMm} dy={24} u={u}>Driver</Letter><Letter at={at.gear2.centreMm} dy={24} u={u}>Driven</Letter></>}
      </> : null}
      {children}
    </MeshBench>
  </>;
}

// G02 drawings: the string on its base circle, and the shared mesh bench with the line of push. Everything drawn is passed in; no gear quantity is computed here.
import type { ReactNode } from 'react';
import { halo } from '../../src/shared/kinematics/ArrowKit';
import type { Vec } from '../../src/shared/kinematics/arrows';
import { GearOutline } from '../../src/shared/gears/GearOutline';
import { MeshBench } from '../../src/shared/gears/MeshBench';
import { isSmall, pitchBadgeMm, touchesDisc } from '../../src/shared/gears/benchLabels';
import { useStageScale } from '../../src/shared/gears/useStageScale';
import type { Box, Layout, StringView } from './view';

export const path = (points: readonly Vec[]) => 'M' + points.map((p) => `${p[0].toFixed(3)} ${(-p[1]).toFixed(3)}`).join('L');
const ends = (a: Vec, b: Vec) => ({ x1: a[0], y1: -a[1], x2: b[0], y2: -b[1] });
export function Letter({ at, dx = 0, dy = 0, size = 14, u, children }: { at: Vec; dx?: number; dy?: number; size?: number; u: number; children: string }) {
  return <text x={at[0] + dx * u} y={-at[1] + dy * u} fontSize={size * u} fontWeight={600} textAnchor="middle" fill="var(--text)" {...halo(u)}>{children}</text>;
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

/** A label and the places where it may go, best first: centre of the text and its base line, in screen pixels from the top left corner of the stage. */
interface Label { readonly text: string; readonly spots: readonly Vec[] }
interface Block { readonly x0: number; readonly x1: number; readonly y0: number; readonly y1: number }
const halfWidth = (text: string) => text.length * 3.9 + 1;
const around = ([x, y]: Vec, r: number): Block => ({ x0: x - r, x1: x + r, y0: y - r, y1: y + r });
/** Puts each label in its first free place inside the stage, off the marks and off a small gear. A label with no free place is left out. */
function placeLabels(labels: readonly Label[], marks: readonly Block[], small: readonly { readonly at: Vec; readonly r: number }[], width: number, height: number): { text: string; at: Vec }[] {
  const taken = [...marks], placed: { text: string; at: Vec }[] = [];
  for (const { text, spots } of labels) for (const at of spots) {
    const b: Block = { x0: at[0] - halfWidth(text), x1: at[0] + halfWidth(text), y0: at[1] - 11, y1: at[1] + 4 };
    if (b.x0 < 2 || b.x1 > width - 2 || b.y0 < 2 || b.y1 > height - 2 || taken.some((t) => b.x0 < t.x1 && t.x0 < b.x1 && b.y0 < t.y1 && t.y0 < b.y1) || small.some((g) => touchesDisc(b, g.at, g.r))) continue;
    taken.push(b); placed.push({ text, at }); break;
  }
  return placed;
}
/** Places beside a point: on the wanted side first (-1 left, 1 right), then further up and down, then on the other side. */
const beside = ([x, y]: Vec, text: string, side: 1 | -1, down: readonly number[]): Vec[] => [side, -side].flatMap((s) => [8, 16, 28].flatMap((gap) => down.map((dy): Vec => [x + s * (halfWidth(text) + gap), y + dy])));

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
  // The close view does not hold both gears. Labels are placed in screen pixels, so that none covers another or a marked point.
  const close = box.width < at.gear1.tipMm + at.gear2.centreMm[0] + at.gear2.tipMm, width = box.width / u, height = box.height / u;
  const px = ([x, y]: Vec): Vec => [(x - box.x) / u, (-y - box.y) / u], P = px(at.pitchPointMm), low = [12, 5, 18, -4, 28, -14], high = [-2, 5, -10, 14, -20, 24];
  const shaft = (text: string, g: Layout['gear1'], side: -1 | 1): Label => {
    const c = px(g.centreMm), half = halfWidth(text), edge = side < 0 ? 6 + half : width - 6 - half, fits = close || (g.rootMm / u) ** 2 > 28 ** 2 + half ** 2;
    return { text, spots: [...(fits ? [[c[0], c[1] + 24], [c[0], c[1] - 14]] as Vec[] : []), [edge, 18], [edge, height - 8]] };
  };
  const labels: Label[] = !(names && line) ? [] : [
    shaft('Driver', at.gear1, -1), shaft('Driven', at.gear2, 1),
    ...(inside(l.n1Mm) ? [{ text: 'N1', spots: beside(px(l.n1Mm), 'N1', -1, low) }] : []), ...(inside(l.n2Mm) ? [{ text: 'N2', spots: beside(px(l.n2Mm), 'N2', 1, high) }] : []),
    ...(close ? [{ text: 'first contact', spots: beside(px(l.firstContactMm), 'first contact', 1, low) }, { text: 'last contact', spots: beside(px(l.lastContactMm), 'last contact', -1, high) }] : []),
  ];
  const badge = px(pitchBadgeMm({ gear1: at.gear1, gear2: at.gear2, u, pitchPointMm: at.pitchPointMm, lineOfAction: line ? l : undefined })), small = [at.gear1, at.gear2].filter((g) => isSmall(g, u)).map((g) => ({ at: px(g.centreMm), r: g.tipMm / u }));
  const marks = [around(P, 5), around(badge, 10), ...[l.n1Mm, l.n2Mm, ...(close ? [l.firstContactMm, l.lastContactMm] : [])].map((p) => around(px(p), 5))];
  const placed = placeLabels(labels, marks, small, width, height);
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
        {inside(l.n1Mm) ? <Dot at={l.n1Mm} u={u} /> : null}{inside(l.n2Mm) ? <Dot at={l.n2Mm} u={u} /> : null}
        {close ? <><Dot at={l.firstContactMm} u={u} colour="var(--coupler)" /><Dot at={l.lastContactMm} u={u} colour="var(--coupler)" />{contactMm ? <Dot at={contactMm} u={u} colour="var(--marker)" /> : null}</> : null}
        {placed.map(({ text, at: [x, y] }) => <Letter key={text} at={[box.x + x * u, -(box.y + y * u)]} u={u}>{text}</Letter>)}
      </> : null}
      {children}
    </MeshBench>
  </>;
}

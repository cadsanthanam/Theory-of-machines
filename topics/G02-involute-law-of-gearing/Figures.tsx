// Still figures of the G02 written sections, drawn with the same rigs as the Experiment. Sizes come from the model through view.ts and content.ts.
import type { ReactNode } from 'react';
import type { Vec } from '../../src/shared/kinematics/arrows';
import { DEG } from '../../src/shared/learning/authoring';
import { CASES, PART_BUILT, LETTERS } from './content';
import type { LetterId } from './content';
import { BaseCircle, Dot, Ground, Letter, MeshRig, Stage, StringRig, path, stringBox } from './Rig';
import { START, boxOf, contactOf, drawAngles, fig, layout, meshOf, pointOf, stringView } from './view';
import type { Settings, Zoom } from './view';

const Figure = ({ caption, small = false, children }: { caption: string; small?: boolean; children: ReactNode }) => <figure className={small ? 'gear-figure g02-tall' : 'gear-figure'}>{children}<figcaption>{caption}</figcaption></figure>;
const at = (p: Vec, k: number): Vec => [p[0] * k, p[1] * k];
const mid = (a: Vec, b: Vec): Vec => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];

function StringFigure({ caption }: { caption: string }) {
  const g = layout(START, meshOf(START)).gear1, v = stringView(g.baseMm, 34 * DEG), box = stringBox(g.tipMm);
  return <Figure caption={caption}><Stage box={box} label="A taut string leaves the base circle at T and ends at A. The end A has drawn a curve from S on the circle. The arc from S to T and the straight string from T to A have the same colour, because they have the same length.">{(u) => <StringRig v={v} tipMm={g.tipMm} box={box} u={u} />}</Stage></Figure>;
}
/** The right-angled triangle O, T, A that gives every formula of one point. */
function TriangleFigure({ caption }: { caption: string }) {
  const r = 40, v = stringView(r, 50 * DEG), box = { x: -8, y: -36, width: 66, height: 44 }, { tangentMm: T, endMm: A } = v;
  return <Figure caption={caption}><Stage box={box} label="A triangle with its corners at the centre O, the tangent point T and the point A of the curve. The angle at T is a right angle. The angle at O, between OT and OA, is the pressure angle at A.">{(u) => <>
    <Ground box={box} /><BaseCircle baseMm={r} u={u} />
    <path d={path(v.curveMm)} fill="none" stroke="var(--output)" strokeWidth={3.5 * u} />
    <path d={path([[0, 0], T, A]) + 'Z'} fill="none" stroke="var(--accent)" strokeWidth={2.4 * u} />
    <Dot at={T} u={u} /><Dot at={A} u={u} colour="var(--output)" /><Letter at={T} dx={-6} dy={-10} u={u}>T</Letter><Letter at={A} dx={16} dy={5} u={u}>A</Letter>
    <Letter at={mid([0, 0], T)} dx={-14} dy={-4} u={u}>rb</Letter><Letter at={mid(T, A)} dx={26} dy={-8} u={u}>string</Letter><Letter at={mid([0, 0], A)} dx={4} dy={20} u={u}>r</Letter>
    <Letter at={at([Math.cos(33 * DEG), Math.sin(33 * DEG)], 11)} u={u}>α</Letter></>}</Stage></Figure>;
}
function MeshFigure({ s, turnDeg, zoom, caption, says }: { s: Settings; turnDeg: number; zoom: Zoom; caption: string; says: string }) {
  const d = meshOf(s), l = layout(s, d), box = boxOf(s, l, zoom), q = contactOf(s, turnDeg * DEG), c: Vec = [1000 * q.contactPoint_m[0], 1000 * q.contactPoint_m[1]];
  return <Figure caption={caption}><Stage box={box} label={says}>{(u) => <MeshRig at={l} box={box} u={u} angles={drawAngles(s, d, q)} contactMm={c} {...(zoom === 'close' ? { push: { direction: q.commonNormalDirection, lengthMm: 1.3 * s.moduleMm } } : {})} />}</Stage></Figure>;
}
/** A construction with two strings done and four possible ends for the third. */
function PartBuiltFigure() {
  const { baseMm: r, doneDeg, openDeg, ends } = PART_BUILT, box = { x: -34, y: -96, width: 128, height: 106 }, tangent = (deg: number): Vec => [r * Math.cos(deg * DEG), r * Math.sin(deg * DEG)], T = tangent(openDeg);
  return <Figure small caption="Two strings are drawn. The third one starts at T."><Stage box={box} label={`A base circle with its start S on the right. Strings at ${doneDeg.join(' and ')} degrees are drawn, with their end points. From T, at ${openDeg} degrees, four dashed lines run to the points A, B, C and D. ${ends.map((e) => `${e.letter}: ${e.says}`).join('. ')}.`}>{(u) => <>
    <Ground box={box} /><BaseCircle baseMm={r} u={u} /><Dot at={[r, 0]} u={u} /><Letter at={[r, 0]} dx={12} dy={16} u={u}>S</Letter>
    {[...doneDeg, openDeg].map((deg) => <line key={deg} x1={0} y1={0} x2={tangent(deg)[0]} y2={-tangent(deg)[1]} stroke="var(--ground)" strokeWidth={1.3 * u} />)}
    {doneDeg.map((deg) => { const p = pointOf(r, deg * DEG), A: Vec = [1000 * p.x_m, 1000 * p.y_m]; return <g key={deg}><path d={path([tangent(deg), A])} stroke="var(--accent)" strokeWidth={2.4 * u} /><Dot at={tangent(deg)} u={u} /><Dot at={A} u={u} colour="var(--output)" /></g>; })}
    {ends.map((e) => <g key={e.letter}><path d={path([T, e.at])} stroke="var(--text)" strokeWidth={1.6 * u} strokeDasharray={`${5 * u} ${4 * u}`} /><Dot at={e.at} u={u} /><Letter at={e.at} dx={13} dy={-7} u={u}>{e.letter}</Letter></g>)}
    <Dot at={T} u={u} colour="var(--accent)" /><Letter at={T} dx={-14} dy={2} u={u}>T</Letter></>}</Stage></Figure>;
}
/** A meshing pair without names: three numbered lines and four lettered points. */
function LettersFigure() {
  const s = CASES.T3, d = meshOf(s), l = layout(s, d), P = l.pitchPointMm, size = 17 * s.moduleMm, box = { x: P[0] - size / 2, y: -size * 0.36, width: size, height: size * 0.72 }, q = contactOf(s, 0);
  const where: Record<LetterId, Vec> = { A: l.line.lastContactMm, B: l.line.n1Mm, C: P, D: l.line.firstContactMm }, u2 = d.lineOfActionDirection, end = (k: number): Vec => [P[0] + k * u2[0], k * u2[1]], top = size * 0.31;
  return <Figure caption="The left gear drives and turns anticlockwise. Dotted: base circles. Full circles: tip circles."><Stage box={box} label="Two gears in mesh, without names. Line 1 joins the two shafts. Line 2 slopes from lower left to upper right and touches both base circles. Line 3 is upright, at right angles to line 1. The three lines cross at point C. On line 2, point B is where it touches the base circle of the left gear, D is where it cuts the tip circle of the right gear, and A is where it cuts the tip circle of the left gear.">{(u) => <MeshRig at={l} box={box} u={u} angles={drawAngles(s, d, q)} base tip line={false} pitchPoint={false} names={false} paint={false}>
    <line x1={box.x} x2={box.x + box.width} y1={0} y2={0} stroke="var(--text)" strokeWidth={1.8 * u} />
    <line x1={end(-top / u2[1])[0]} y1={top} x2={end(top / u2[1])[0]} y2={-top} stroke="var(--text)" strokeWidth={1.8 * u} />
    <line x1={P[0]} x2={P[0]} y1={top} y2={-top} stroke="var(--text)" strokeWidth={1.8 * u} />
    <Letter at={[box.x + box.width - 14 * u, 0]} dy={-8} u={u}>1</Letter><Letter at={end(top / u2[1])} dx={12} dy={-4} u={u}>2</Letter><Letter at={[P[0], top]} dx={-12} dy={-4} u={u}>3</Letter>
    {(Object.keys(LETTERS) as LetterId[]).map((k) => <g key={k}><Dot at={where[k]} u={u} colour="var(--marker)" /><Letter at={where[k]} dx={k === 'B' ? -16 : 20} dy={k === 'C' ? 20 : k === 'D' ? 12 : 6} u={u}>{k}</Letter></g>)}
  </MeshRig>}</Stage></Figure>;
}
const spreadBy = (extraMm: number): Settings => ({ ...START, extraMm });
export const figures: Readonly<Record<string, ReactNode>> = {
  string: <StringFigure caption="The arc from S to T has become the straight string from T to A." />,
  triangle: <TriangleFigure caption="The string is at right angles to the radius OT. This triangle gives every formula of a point." />,
  law: <MeshFigure s={START} turnDeg={0} zoom="whole" caption="The line of push crosses the line between the shafts at the pitch point P. Dotted: base circles." says="Two gears in mesh. A sloping line touches both base circles and crosses the line between the shafts at the pitch point P." />,
  contact: <MeshFigure s={START} turnDeg={6} zoom="close" caption="The driver, on the left, turns anticlockwise. The arrow is the push at the contact point." says="Close view of two teeth in contact on the line of action, a little after the pitch point P. The thick part of the line runs from the first contact to the last contact." />,
  spread: <div className="gear-figures">{[0, 1.5].map((x) => <MeshFigure key={x} s={spreadBy(x)} turnDeg={0} zoom="close" caption={x ? `Shafts ${x} mm further apart: the thick part is shorter.` : 'Standard distance.'} says={`Close view of the teeth with ${x ? `the shafts ${x} mm further apart` : 'the shafts at the standard distance'}. The part of the line that the teeth use is ${fig(1000 * meshOf(spreadBy(x)).engagedLength_m, 1)} mm long.`} />)}</div>,
  partBuilt: <PartBuiltFigure />,
  letters: <LettersFigure />,
};

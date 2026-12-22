// G04 drawings: the shared mesh bench, or a pinion with a rack, with both ends of the line of action and the tips that reach past them.
// Everything drawn is passed in; no gear quantity is computed here. The labels are placed as in G02: each goes to its first free place.
import type { ReactNode } from 'react';
import { halo } from '../../src/shared/kinematics/ArrowKit';
import type { Vec } from '../../src/shared/kinematics/arrows';
import { GearOutline } from '../../src/shared/gears/GearOutline';
import { MeshBench } from '../../src/shared/gears/MeshBench';
import { isSmall, pitchBadgeMm, touchesDisc } from '../../src/shared/gears/benchLabels';
import { useStageScale } from '../../src/shared/gears/useStageScale';
import { boxOf } from './view';
import type { Box, Layout } from './view';

const ends = (a: Vec, b: Vec) => ({ x1: a[0], y1: -a[1], x2: b[0], y2: -b[1] });
const path = (points: readonly Vec[]) => 'M' + points.map((p) => `${p[0].toFixed(3)} ${(-p[1]).toFixed(3)}`).join('L');
export function Letter({ at, u, children }: { at: Vec; u: number; children: string }) {
  return <text x={at[0]} y={-at[1]} fontSize={14 * u} fontWeight={600} textAnchor="middle" fill="var(--text)" {...halo(u)}>{children}</text>;
}
export const Dot = ({ at, u, colour = 'var(--text)' }: { at: Vec; u: number; colour?: string }) => <circle cx={at[0]} cy={-at[1]} r={4.5 * u} fill={colour} stroke="var(--surface)" strokeWidth={1.2 * u} />;

/** An svg stage whose labels and lines keep their size on every screen. */
export function Stage({ box, label, testId, data = {}, children }: { box: Box; label: string; testId?: string; data?: Readonly<Record<string, string>>; children: (u: number) => ReactNode }) {
  const { svg, u } = useStageScale(box.width);
  return <svg ref={svg} className="vel-stage" viewBox={`${box.x} ${box.y} ${box.width} ${box.height}`} role="img" aria-label={label} data-testid={testId} {...data}><rect x={box.x} y={box.y} width={box.width} height={box.height} fill="var(--stage)" />{children(u)}</svg>;
}

/** A label and the places where it may go, best first: centre of the text and its base line, in screen pixels from the top left corner of the stage. */
interface Label { readonly text: string; readonly spots: readonly Vec[]; /** Tried when the text has no free place. */ readonly short?: Label }
interface Block { readonly x0: number; readonly x1: number; readonly y0: number; readonly y1: number }
const halfWidth = (text: string) => text.length * 3.9 + 1;
const around = ([x, y]: Vec, r: number): Block => ({ x0: x - r, x1: x + r, y0: y - r, y1: y + r });
/** Puts each label in its first free place inside the stage, off the marks and off a small gear. A label with no free place is left out. */
function placeLabels(labels: readonly Label[], marks: readonly Block[], small: readonly { readonly at: Vec; readonly r: number }[], width: number, height: number): { text: string; at: Vec }[] {
  const taken = [...marks], placed: { text: string; at: Vec }[] = [];
  const put = ({ text, spots, short }: Label): void => { for (const at of spots) {
    const b: Block = { x0: at[0] - halfWidth(text), x1: at[0] + halfWidth(text), y0: at[1] - 11, y1: at[1] + 4 };
    if (b.x0 < 2 || b.x1 > width - 2 || b.y0 < 2 || b.y1 > height - 2 || taken.some((t) => b.x0 < t.x1 && t.x0 < b.x1 && b.y0 < t.y1 && t.y0 < b.y1) || small.some((g) => touchesDisc(b, g.at, g.r))) continue;
    taken.push(b); placed.push({ text, at }); return;
  }
  if (short) put(short); };
  labels.forEach(put);
  return placed;
}
/** Places beside a point: on the wanted side first (-1 left, 1 right), then further up and down, then on the other side. */
const beside = ([x, y]: Vec, text: string, side: 1 | -1, down: readonly number[]): Vec[] => [side, -side].flatMap((s) => [8, 16, 28, 44].flatMap((gap) => down.map((dy): Vec => [x + s * (halfWidth(text) + gap), y + dy])));

export interface MeshRigProps {
  readonly at: Layout;
  readonly box: Box;
  readonly u: number;
  readonly base?: boolean;
  readonly tip?: boolean;
  /** Mark where the tip circles cut the line of action, and the stretch beyond an interference point. */
  readonly tips?: boolean;
  readonly children?: ReactNode;
}
const HIDE = { pitchCircles: false, rootCircles: false };
const TITLE = { pinion: 'Pinion', wheel: 'Wheel', rack: 'Rack' } as const;
export function MeshRig({ at, box, u, base = true, tip = true, tips = true, children }: MeshRigProps) {
  // The close view is known by its own width. Comparing it with the gears fails for a small pinion with a rack, which is the case that interferes.
  const close = box.width <= boxOf(at, 'close').width * (1 + 1e-9), width = box.width / u, height = box.height / u;
  const inside = ([x, y]: Vec) => x > box.x + 8 * u && x < box.x + box.width - 8 * u && -y > box.y + 8 * u && -y < box.y + box.height - 8 * u;
  const px = ([x, y]: Vec): Vec => [(x - box.x) / u, (-y - box.y) / u], P = px(at.pitchPointMm), low = [5, 14, -4, 22, 32, -14], high = [5, -4, 14, -14, -24, 24];
  const { n1Mm, n2Mm } = at, second = at.gear2 !== null, marks = tips ? at.tips.filter((t) => inside(t.atMm)) : [];
  const title = (text: string, centre: Vec | null, rootMm: number, side: -1 | 1): Label => {
    const half = halfWidth(text), edge = side < 0 ? 6 + half : width - 6 - half, c = centre && px(centre), fits = c && (close || (rootMm / u) ** 2 > 28 ** 2 + half ** 2);
    return { text, spots: [...(fits ? [[c[0], c[1] + 24], [c[0], c[1] - 14]] as Vec[] : []), [edge, 18], [edge, height - 8]] };
  };
  const labels: Label[] = [
    title(TITLE[at.names[0]], at.gear1.centreMm, at.gear1.rootMm, -1), title(TITLE[at.names[1]], at.gear2?.centreMm ?? null, at.gear2?.rootMm ?? 0, 1),
    ...(inside(n1Mm) ? [{ text: 'N1', spots: beside(px(n1Mm), 'N1', -1, low) }] : []), ...(second && inside(n2Mm) ? [{ text: 'N2', spots: beside(px(n2Mm), 'N2', 1, high) }] : []),
    ...(close ? marks.map((t) => { const first = t.atMm[1] < at.pitchPointMm[1], named = (text: string): Label => ({ text, spots: beside(px(t.atMm), text, first ? 1 : -1, first ? low : high) }), plain = named(`${t.of} tip`); return t.past ? { ...named(`${t.of} tip, too far`), short: plain } : plain; }) : []),
  ];
  // The shared bench places the badge of P for a pair. The drawing with a rack has its own badge, straight above P.
  const badge: Vec = at.gear2 ? px(pitchBadgeMm({ gear1: at.gear1, gear2: at.gear2, u, pitchPointMm: at.pitchPointMm, lineOfAction: { n1Mm, n2Mm, firstContactMm: at.usedMm[0], lastContactMm: at.usedMm[1] } })) : [P[0], P[1] - 18];
  const small = (at.gear2 ? [at.gear1, at.gear2] : []).filter((g) => isSmall(g, u)).map((g) => ({ at: px(g.centreMm), r: g.tipMm / u }));
  const blocks = [around(P, 5), around(badge, 10), ...[n1Mm, ...(second ? [n2Mm] : []), ...(close ? marks.filter((t) => !t.past).map((t) => t.atMm) : [])].map((p) => around(px(p), 5)), ...(close ? marks.filter((t) => t.past).map((t) => around(px(t.atMm), 9)) : [])];
  const over = <>
    {marks.filter((t) => t.past).map((t) => <g key={t.of} data-testid="g04-past" data-of={t.of}>
      <line {...ends(t.limitMm, t.atMm)} stroke="var(--surface)" strokeWidth={8 * u} /><line {...ends(t.limitMm, t.atMm)} stroke="var(--error)" strokeWidth={6 * u} strokeDasharray={`${3 * u} ${2 * u}`} />
    </g>)}
    {close ? marks.map((t) => <g key={t.of} data-tip={t.of} data-past={t.past}><Dot at={t.atMm} u={u} colour={t.past ? 'var(--error)' : 'var(--coupler)'} />{t.past ? <circle cx={t.atMm[0]} cy={-t.atMm[1]} r={8 * u} fill="none" stroke="var(--error)" strokeWidth={2.5 * u} /> : null}</g>) : null}
    {/* N1 and N2 come last: when a tip is only just past one, the point stays visible inside the red ring. */}
    {inside(n1Mm) ? <Dot at={n1Mm} u={u} /> : null}{second && inside(n2Mm) ? <Dot at={n2Mm} u={u} /> : null}
    {placeLabels(labels, blocks, small, width, height).map(({ text, at: [x, y] }) => <Letter key={text} at={[box.x + x * u, -(box.y + y * u)]} u={u}>{text}</Letter>)}
    {children}
  </>;
  if (at.gear2) return <MeshBench u={u} show={{ ...HIDE, baseCircles: base, tipCircles: tip, pitchPoint: true, lineOfAction: true }} pitchPointMm={at.pitchPointMm} lineOfAction={{ n1Mm, n2Mm, firstContactMm: at.usedMm[0], lastContactMm: at.usedMm[1] }}
    gear1={{ ...at.gear1, angleRad: at.angles[0], highlight: at.names[0] === 'pinion' }} gear2={{ ...at.gear2, angleRad: at.angles[1], highlight: at.names[1] === 'pinion' }}>{over}</MeshBench>;
  const rack = at.rack!, top = box.y + box.height, right = box.x + box.width + at.moduleMm, first = rack.outlineMm[0]!, last = rack.outlineMm.at(-1)!;
  return <g data-rig="rack">
    <path d={`${path([[right, first[1]], ...rack.outlineMm, [right, last[1]]])}Z`} fill="var(--surface)" stroke="var(--text)" strokeWidth={1.4 * u} strokeLinejoin="round" data-part="rack" />
    <GearOutline outlineMm={at.gear1.outlineMm} centreMm={at.gear1.centreMm} angleRad={at.angles[0]} u={u} highlight circles={{ ...(base ? { baseMm: at.gear1.baseMm } : {}), ...(tip ? { tipMm: at.gear1.tipMm } : {}) }} />
    {tip ? <line x1={rack.tipXMm} x2={rack.tipXMm} y1={box.y} y2={top} stroke="var(--coupler)" strokeWidth={1.8 * u} data-line="rack-tip" /> : null}
    <line {...ends(n1Mm, n2Mm)} stroke="var(--coupler)" strokeWidth={1.4 * u} data-line="action" /><line {...ends(at.usedMm[0], at.usedMm[1])} stroke="var(--coupler)" strokeWidth={4.5 * u} />
    <Dot at={at.pitchPointMm} u={u} colour="var(--accent)" /><circle cx={at.pitchPointMm[0]} cy={-18 * u} r={9 * u} fill="var(--accent)" stroke="var(--surface)" strokeWidth={1.4 * u} />
    <text x={at.pitchPointMm[0]} y={-13.5 * u} fontSize={13 * u} fontWeight={700} textAnchor="middle" style={{ fill: 'var(--on-accent)' }}>P</text>
    {over}
  </g>;
}

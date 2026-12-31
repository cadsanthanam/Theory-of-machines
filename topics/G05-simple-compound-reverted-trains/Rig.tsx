// G05 drawing: the shared gear stage in end view, and below it the same shafts in side view. It computes no gear quantity.
import { GearStage, StageBadge } from '../../src/shared/gears/GearStage';
import { TurnArrow } from '../../src/shared/gears/TurnArrow';
import { halo } from '../../src/shared/kinematics/ArrowKit';
import { PART, backToFront, labelGroups } from './view';
import type { DrawnGear, Layout } from './view';

export interface RigProps {
  readonly at: Layout;
  /** Width of the stage in mm, and stage units per screen pixel. */
  readonly width: number;
  readonly u: number;
  /** How far each shaft has turned. */
  readonly turned?: readonly number[];
  readonly painted?: boolean;
  /** The sign of each shaft's speed, or null for a shaft whose direction is not shown. */
  readonly senses?: readonly (number | null)[];
  /** The stage whose two gears are marked. */
  readonly marked?: number | null;
}
/** The view box that holds a layout in a stage of this width: the end view round y = 0 and the side view below it. */
export function boxOf(at: Layout, width: number) {
  return { x: (at.left + at.right) / 2 - width / 2, y: (-PART.end * width) / 2, width, height: (PART.end + PART.side) * width };
}
export function Rig({ at, width, u, turned = [], painted = false, senses, marked = null }: RigProps) {
  const box = boxOf(at, width), isMarked = (g: DrawnGear) => marked !== null && (g.stage === marked || g.alsoStage === marked);
  const gears = backToFront(at).map((g) => ({ id: g.id, outlineMm: g.outlineMm, centreMm: [g.xMm, 0] as const, angleRad: at.restAngles[g.shaft]! + (turned[g.shaft] ?? 0), pitchMm: g.pitchMm, paintedTooth: painted, highlight: isMarked(g), ...(g.rimMm === undefined ? {} : { rimMm: g.rimMm }) }));
  const last = at.shaftX.length - 1, all = at.shaftX.map((_, i) => i), front = (shaft: number) => at.gears.filter((g) => g.shaft === shaft).sort((a, b) => b.plane - a.plane)[0]!;
  // Side view: one row for each plane of gears. The input shaft comes in from the top and the output shaft leaves at the bottom.
  const top = (PART.end * width) / 2 + 26 * u, bottom = box.y + box.height - 26 * u, row = (bottom - top) / at.planeCount, thick = Math.min(row * 0.56, 0.05 * width), rowY = (plane: number) => top + row * (plane + 0.5);
  const planesOf = (shaft: number) => at.gears.filter((g) => g.shaft === shaft).map((g) => g.plane), end = 6 * u;
  // Arrows sit above the shaft. When the arrow would run into the one of the shaft before it, or the last shaft lies on the first, it sits below.
  const arrowRadius = (k: number) => { const g = front(k); return Math.max(g.rimMm === undefined ? g.rootMm * 0.62 : (g.rootMm + g.rimMm) / 2, 20 * u); }, below: boolean[] = [];
  for (const k of all) below.push((at.reverted && k === last) || (k > 0 && !below[k - 1] && at.gears.every((g) => g.rimMm === undefined || g.shaft !== k) && Math.abs(at.shaftX[k]! - at.shaftX[k - 1]!) < 0.8 * (arrowRadius(k) + arrowRadius(k - 1))));
  // The pinion of a ring stops at the plate of the ring.
  const drivesRing = (k: number) => at.gears.some((g) => g.rimMm !== undefined && g.shaft === k + 1);
  const body = { stroke: 'var(--text)', strokeWidth: 1.4 * u };
  return <>
    <rect x={box.x} y={box.y} width={box.width} height={box.height} fill="var(--stage)" />
    <GearStage gears={gears} u={u} pitchCircles>
      {senses ? all.map((k) => senses[k] == null ? null : <TurnArrow key={k} centreMm={[at.shaftX[k]!, 0]} radiusMm={arrowRadius(k)} sense={senses[k]!} u={u} middleRad={below[k] ? -Math.PI / 2 : Math.PI / 2} colour={k === 0 ? 'var(--moving)' : 'var(--output)'} />) : null}
      {labelGroups(at.shaftX, all, 24 * u).map((b) => <StageBadge key={b.text} atMm={[b.x, 0]} text={b.text} u={u} />)}
    </GearStage>
    <g data-view="side">
      <line x1={box.x} x2={box.x + box.width} y1={(PART.end * width) / 2} y2={(PART.end * width) / 2} stroke="var(--border)" strokeWidth={u} />
      {all.map((k) => { const p = planesOf(k); return <line key={k} data-shaft={k + 1} x1={at.shaftX[k]} x2={at.shaftX[k]} y1={k === last ? rowY(Math.min(...p)) : k === 0 ? top - 8 * u : rowY(Math.min(...p)) - thick / 2 - end} y2={k === last ? bottom + 8 * u : rowY(Math.max(...p)) + (drivesRing(k) ? 0 : thick / 2 + end)} stroke="var(--text)" strokeWidth={5 * u} strokeLinecap="round" />; })}
      {backToFront(at).map((g) => { const y = rowY(g.plane) - thick / 2, fill = isMarked(g) ? 'var(--accent-soft)' : 'var(--surface)', stroke = isMarked(g) ? { stroke: 'var(--accent)', strokeWidth: 2.4 * u } : body;
        // A ring is cut open: its rim on both sides, and the plate behind that joins it to its shaft.
        return g.rimMm === undefined ? <rect key={g.id} data-side={g.id} x={g.xMm - g.tipMm} y={y} width={2 * g.tipMm} height={thick} fill={fill} {...stroke} />
          : <g key={g.id} data-side={g.id}>{[-g.rimMm, g.tipMm].map((x) => <rect key={x} x={g.xMm + x} y={y} width={g.rimMm! - g.tipMm} height={thick} fill={fill} {...stroke} />)}
            <rect x={g.xMm - g.rimMm} y={y + thick} width={2 * g.rimMm} height={thick * 0.22} fill={fill} {...stroke} /></g>; })}
      {labelGroups(at.shaftX, all.slice(0, -1), 24 * u).map((b) => <StageBadge key={b.text} atMm={[b.x, -(top - 12 * u)]} text={b.text} u={u} />)}
      <StageBadge atMm={[at.shaftX[last]!, -(bottom + 12 * u)]} text={String(last + 1)} u={u} />
    </g>
    <g fontSize={12 * u} fill="var(--text)" aria-hidden="true">
      <text x={box.x + 8 * u} y={box.y + 16 * u} {...halo(u)}>End view</text>
      <text x={box.x + 8 * u} y={box.y + box.height - 8 * u} {...halo(u)}>Side view</text>
    </g>
  </>;
}

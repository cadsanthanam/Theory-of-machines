// G01 drawing: the shared mesh bench with shaft labels, turn arrows, the centre distance and a scale bar. It computes no gear quantity.
import { halo } from '../../src/shared/kinematics/ArrowKit';
import { CIRCLE_STYLES } from '../../src/shared/gears/GearOutline';
import { MeshBench } from '../../src/shared/gears/MeshBench';
import type { BenchShow } from '../../src/shared/gears/MeshBench';
import { TurnArrow } from '../../src/shared/gears/TurnArrow';
import { RATIO, scaleBarMm } from './view';
import type { Layout } from './view';

export const NONE: BenchShow = { pitchCircles: false, baseCircles: false, tipCircles: false, rootCircles: false, pitchPoint: false, lineOfAction: false };
export interface RigProps {
  readonly at: Layout;
  /** Width of the stage in mm, and stage units per screen pixel. */
  readonly width: number;
  readonly u: number;
  readonly show: BenchShow;
  readonly angles: readonly [number, number];
  readonly painted?: boolean;
  /** Signs of the two angular speeds; arrows are drawn only when given. */
  readonly senses?: readonly [number, number];
  /** Text beside each shaft: its name, then an optional second line. */
  readonly names?: readonly [readonly string[], readonly string[]];
  /** The centre distance as it is printed. */
  readonly distance?: string;
  readonly scaleBar?: boolean;
}
/** The view box that holds a layout in a stage of this width. */
export function boxOf(at: Layout, width: number) {
  const x = (at.left + at.right) / 2 - width / 2, height = width * RATIO, y = -height / 2 + 0.035 * width;
  return { x, y, width, height };
}
export function Rig({ at, width, u, show, angles, painted = false, senses, names, distance, scaleBar = false }: RigProps) {
  const box = boxOf(at, width), { gear1, gear2 } = at, ring = gear2.rimMm !== undefined, bar = scaleBarMm(width), low = box.y + box.height - 8 * u; // the scale bar is at the bottom left, its length above it
  // A label goes inside its gear, under the shaft, when it fits there. Otherwise it goes beside the pair, on the side of its gear, or in the top corner of that side when the pair is too wide.
  const shaft = (g: typeof gear1, lines: readonly string[], isRing: boolean) => {
    const w = Math.max(...lines.map((l) => l.length)) * 7.4 * u, depth = (22 + 16 * lines.length) * u, fits = !isRing && g.rootMm > depth && Math.sqrt(g.rootMm ** 2 - depth ** 2) > w / 2 + 4 * u;
    const onLeft = (g === gear1) !== ring, room = onLeft ? at.left - box.x : box.x + box.width - at.right, beside = room >= w + 6 * u;
    const x = fits ? g.centreMm[0] : onLeft ? (beside ? at.left - 4 * u : box.x + w + 6 * u) - w / 2 : (beside ? at.right + 4 * u : box.x + box.width - w - 6 * u) + w / 2;
    const y = fits ? 22 * u : beside ? 6 * u : box.y + 16 * u;
    return lines.map((l, i) => <text key={l + i} x={x} y={y + 16 * i * u} fontSize={13 * u} fontWeight={600} textAnchor="middle" fill="var(--text)" {...halo(u)}>{l}</text>);
  };
  const dimY = at.radius + 12 * u, [xa, xb] = [gear1.centreMm[0], gear2.centreMm[0]].sort((a, b) => a - b) as [number, number];
  return <>
    <rect x={box.x} y={box.y} width={box.width} height={box.height} fill="var(--stage)" />
    <MeshBench u={u} show={show} pitchPointMm={at.pitchPointMm} gear1={{ ...gear1, angleRad: angles[0], paintedTooth: painted }} gear2={{ ...gear2, angleRad: angles[1], paintedTooth: painted }}>
      {senses ? <>
        <TurnArrow centreMm={gear1.centreMm} radiusMm={gear1.rootMm * 0.66} sense={senses[0]} u={u} middleRad={Math.PI / 2} />
        <TurnArrow centreMm={gear2.centreMm} radiusMm={ring ? (gear2.rootMm + gear2.rimMm!) / 2 : gear2.rootMm * 0.66} sense={senses[1]} u={u} middleRad={Math.PI / 2} colour="var(--output)" />
      </> : null}
      {distance ? <g data-testid="g01-distance" stroke="var(--text)" strokeWidth={1.2 * u}>
        {[xa, xb].map((x, i) => <line key={i} x1={x} x2={x} y1={5 * u} y2={dimY + 5 * u} strokeDasharray={`${3 * u} ${3 * u}`} opacity={0.6} />)}
        <line x1={xa} x2={xb} y1={dimY} y2={dimY} />
        {[xa, xb].map((x, i) => <line key={'t' + i} x1={x - 4 * u} x2={x + 4 * u} y1={dimY + 4 * u} y2={dimY - 4 * u} />)}
        <text x={(xa + xb) / 2} y={dimY + 15 * u} fontSize={13 * u} fontWeight={600} textAnchor="middle" fill="var(--text)" {...halo(u)}>{distance}</text>
      </g> : null}
      {names ? <>{shaft(gear1, names[0], false)}{shaft(gear2, names[1], ring)}</> : null}
    </MeshBench>
    {scaleBar ? <g stroke="var(--text)" strokeWidth={2 * u} aria-hidden="true">
      <path fill="none" d={`M${box.x + 10 * u} ${low - 6 * u}v${6 * u}h${bar}v${-6 * u}`} />
      <text x={box.x + 10 * u} y={low - 11 * u} fontSize={12 * u} fill="var(--text)" {...halo(u)}>{bar} mm</text>
    </g> : null}
  </>;
}
/** The line styles of the circles that are switched on. */
export function CircleKeyLine({ show }: { show: BenchShow }) {
  const on = { pitch: show.pitchCircles, base: show.baseCircles, tip: show.tipCircles, root: show.rootCircles };
  return <p className="g01-key" data-testid="g01-key">{CIRCLE_STYLES.filter((c) => on[c.name]).map((c) => <span key={c.name}><svg width="34" height="10" aria-hidden="true"><line x1="0" x2="34" y1="5" y2="5" stroke={c.colour} strokeWidth="2.5" strokeDasharray={c.dash} /></svg>{c.name} circle</span>)}</p>;
}

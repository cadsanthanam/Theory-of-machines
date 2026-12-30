// The drawings of F04: the pack of discs in section, the one pair of faces as a cone or flat, the energy bar and the speeds against time.
// Positions, lengths and numbers come from view.ts (clutchScene, coneScene, slipSeries, energyBar), which asks the models; this file only
// draws them. Each drawing is its own component so that its labels are sized when it appears.
import type { ReactNode } from 'react';
import { LinePlot } from '../../src/shared/charts/LinePlot';
import { useStageScale } from '../../src/shared/gears/useStageScale';
import type { Driving } from './model';
import { PlotTable } from '../../src/shared/charts/PlotTable';
import { SPEED_AXES, SPEED_LINES, SLIP_HEADERS, clutchScene, coneScene, energy, energyBar, sampleOf, slipInput, slipRows, slipSeries, speed, time } from './view';

type P = readonly [number, number];
const ENGINE = 'var(--moving)', GEARBOX = 'var(--output)', FRAME = 'var(--text)', GROUND = 'var(--ground)', FORCE = 'var(--coupler)';

export function Arrow({ from, to, u, colour = FORCE, dash, width = 2.5 }: { from: P; to: P; u: number; colour?: string; dash?: string; width?: number }) {
  const dx = to[0] - from[0], dy = to[1] - from[1], size = Math.hypot(dx, dy) || 1, ux = dx / size, uy = dy / size, head = Math.min(8 * u, size * 0.6), half = head * 0.55;
  const bx = to[0] - ux * head, by = to[1] - uy * head;
  return <g>
    <line x1={from[0]} y1={from[1]} x2={bx} y2={by} stroke={colour} strokeWidth={width * u} {...(dash ? { strokeDasharray: dash } : {})} />
    <polygon points={`${to[0]},${to[1]} ${bx - uy * half},${by + ux * half} ${bx + uy * half},${by - ux * half}`} fill={colour} />
  </g>;
}
export function Label({ at, u, children, anchor = 'middle', colour = 'var(--text)', size = 12 }: { at: P; u: number; children: ReactNode; anchor?: 'start' | 'middle' | 'end'; colour?: string; size?: number }) {
  return <text x={at[0]} y={at[1]} fontSize={size * u} textAnchor={anchor} fill={colour} stroke="var(--surface)" strokeWidth={3 * u} paintOrder="stroke">{children}</text>;
}
/** A disc of one side: the engine's are filled, the gearbox's are hatched, so that colour is never the only cue. */
export function Ring({ x, y, width, height, side, u }: { x: number; y: number; width: number; height: number; side: 'engine' | 'gearbox'; u: number }) {
  if (side === 'engine') return <rect x={x} y={y} width={width} height={height} fill="var(--accent-soft)" stroke={ENGINE} strokeWidth={1.5 * u} />;
  const strokes = Math.max(2, Math.floor(height / 10));
  return <g>
    <rect x={x} y={y} width={width} height={height} fill="var(--surface)" stroke={GEARBOX} strokeWidth={1.5 * u} />
    {Array.from({ length: strokes }, (_, i) => { const top = y + (height * i) / strokes; return <line key={i} x1={x} x2={x + width} y1={top + height / strokes} y2={top} stroke={GEARBOX} strokeWidth={u} />; })}
  </g>;
}
function Spring({ x, y, length, u }: { x: number; y: number; length: number; u: number }) {
  const n = 6, points = Array.from({ length: n + 1 }, (_, i) => `${x + (length * i) / n},${y + (i === 0 || i === n ? 0 : i % 2 ? -8 : 8)}`);
  return <polyline points={points.join(' ')} fill="none" stroke={FRAME} strokeWidth={1.5 * u} />;
}

export interface ClutchViewProps {
  readonly scene: ReturnType<typeof clutchScene>;
  /** The words that replace the drawing. */
  readonly text: string;
  /** Which forces are drawn: none, the spring's alone, or the spring's and the one at every pair. */
  readonly forces?: 'none' | 'spring' | 'all';
  /** Lettering on the arrows: the push of the spring and, at every pair, the same push. */
  readonly springWords?: string;
  readonly pairWords?: string;
  readonly scale?: boolean;
  /** The ring radii and the pair numbers. Left out on the entry of the first activity, where the learner counts. */
  readonly numbered?: boolean;
  /** Curved arrows for the friction torque on the two sides. */
  readonly torques?: boolean;
}
/** The pack in section along the shaft. */
export function ClutchView({ scene, text, forces = 'all', springWords, pairWords, scale = false, torques = false, numbered = true }: ClutchViewProps) {
  const { svg, u } = useStageScale(480);
  const { axisY, inner, outer, discs, pairs, pairForces, springs, springForce } = scene;
  const first = discs[0]!.x, end = springs.x, drum = outer + 10, band = outer - inner;
  const engaged = pairs.length > 0;
  // The room above 0 holds the pair numbers and the side name, which Firefox sets taller.
  return <svg ref={svg} viewBox="0 -10 480 370" role="img" aria-label={text} data-pairs={pairs.length}>
    <line x1={20} x2={472} y1={axisY} y2={axisY} stroke={GROUND} strokeWidth={u} strokeDasharray={`${9 * u} ${3 * u} ${2 * u} ${3 * u}`} />
    {([1, -1] as const).map((side) => <line key={side} x1={first} x2={end} y1={axisY - side * drum} y2={axisY - side * drum} stroke={ENGINE} strokeWidth={3 * u} />)}
    {discs.map((d, i) => <g key={i} data-disc={d.side}>
      {([1, -1] as const).map((side) => <g key={side}>
        <Ring x={d.x} y={side === 1 ? axisY - outer : axisY + inner} width={d.width} height={band} side={d.side} u={u} />
        {d.side === 'engine'
          ? <line x1={d.x + d.width / 2} x2={d.x + d.width / 2} y1={axisY - side * outer} y2={axisY - side * drum} stroke={ENGINE} strokeWidth={3 * u} />
          : <line x1={d.x + d.width / 2} x2={d.x + d.width / 2} y1={axisY - side * inner} y2={axisY} stroke={GEARBOX} strokeWidth={3 * u} />}
      </g>)}
    </g>)}
    {([1, -1] as const).map((side) => <Spring key={side} x={end} y={axisY - side * springs.radius} length={springs.length} u={u} />)}
    {numbered ? pairs.map((p) => <Label key={p.number} u={u} at={[p.x, axisY - drum - 6]} size={11}>{p.number}</Label>) : null}
    {forces !== 'none' && engaged ? <>
      <Arrow from={springForce.from} to={springForce.to} u={u} colour={FRAME} width={3} />
      <Label u={u} at={[(springForce.from[0] + springForce.to[0]) / 2 + 6, axisY + 24]}>{springWords ?? scene.labels.force}</Label>
    </> : null}
    {forces === 'all' ? pairForces.map((a, i) => {
      // Arrows of equal length, one under the other, so that neighbours do not run together.
      const y = axisY - outer + 7 + (pairForces.length === 1 ? (band - 14) / 2 : (i * (band - 14)) / (pairForces.length - 1));
      return <g key={i} data-force="pair">
        <Arrow from={[a.from[0], y]} to={[a.to[0], y]} u={u} />
        {pairWords ? <Label u={u} at={[a.to[0] - 5, y + 4 * u]} anchor="end">{pairWords}</Label> : null}
      </g>;
    }) : null}
    {torques && engaged ? <>
      <path d={`M${first - 40} ${axisY - 46}A46 46 0 0 0 ${first - 40} ${axisY + 46}`} fill="none" stroke={ENGINE} strokeWidth={2.5 * u} />
      <Arrow from={[first - 52, axisY - 45]} to={[first - 38, axisY - 46]} u={u} colour={ENGINE} />
      <path d={`M${end + 60} ${axisY + 46}A46 46 0 0 0 ${end + 60} ${axisY - 46}`} fill="none" stroke={GEARBOX} strokeWidth={2.5 * u} strokeDasharray={`${6 * u} ${3 * u}`} />
      <Arrow from={[end + 72, axisY - 45]} to={[end + 58, axisY - 46]} u={u} colour={GEARBOX} />
    </> : null}
    <Label u={u} at={[10, 354]} anchor="start">{scene.labels.sides[0]}</Label>
    <Label u={u} at={[472, 16]} anchor="end">{scene.labels.sides[1]}</Label>
    {numbered ? ([[outer, scene.labels.outer], [inner, scene.labels.inner]] as const).map(([r, words]) => <g key={words}>
      <line x1={first - 14} x2={first} y1={axisY - r} y2={axisY - r} stroke={GROUND} strokeWidth={u} />
      <Label u={u} at={[first - 18, axisY - r + 4]} anchor="end">{words}</Label>
    </g>) : null}
    {scale ? <g>
      <path d={`M420 320v8M420 324h40M460 320v8`} stroke={FRAME} strokeWidth={1.5 * u} fill="none" />
      <Label u={u} at={[440, 350]}>{scene.labels.scale}</Label>
    </g> : null}
  </svg>;
}

export interface ConeViewProps {
  readonly halfAngleDeg: number;
  readonly scene: ReturnType<typeof coneScene>;
  readonly text: string;
  /** Print the sizes of the forces and the angle. Without it the drawing shows letters only. */
  readonly values?: boolean;
}
/** A section through the one pair of faces at a half-angle to the shaft; at 90° it is a flat pair. */
export function ConeView({ halfAngleDeg, scene, text, values = true }: ConeViewProps) {
  const { svg, u } = useStageScale(480);
  const { axisY, inner, outer, faces, load, normals, labels } = scene;
  const top = faces[0]!, bottom = faces[1]!, rad = (halfAngleDeg * Math.PI) / 180;
  const arc = 34;
  return <svg ref={svg} viewBox="0 0 480 360" role="img" aria-label={text} data-half-angle={halfAngleDeg}>
    <line x1={20} x2={472} y1={axisY} y2={axisY} stroke={GROUND} strokeWidth={u} strokeDasharray={`${9 * u} ${3 * u} ${2 * u} ${3 * u}`} />
    <polygon points={[top.from, top.to, bottom.to, bottom.from].map((p) => p.join(',')).join(' ')} fill="var(--accent-soft)" stroke="none" />
    {faces.map((f, i) => <line key={i} x1={f.from[0]} y1={f.from[1]} x2={f.to[0]} y2={f.to[1]} stroke={ENGINE} strokeWidth={6 * u} />)}
    <line x1={bottom.from[0]} x2={bottom.from[0] + 70} y1={bottom.from[1]} y2={bottom.from[1]} stroke={GROUND} strokeWidth={u} strokeDasharray={`${4 * u} ${3 * u}`} />
    <path d={`M${bottom.from[0] + arc} ${axisY + outer}A${arc} ${arc} 0 0 0 ${bottom.from[0] + arc * Math.cos(rad)} ${axisY + outer - arc * Math.sin(rad)}`} fill="none" stroke={FRAME} strokeWidth={1.5 * u} />
    <Label u={u} at={[bottom.from[0] + 44, axisY + outer + 24]} anchor="start">{values ? labels.angle : 'β'}</Label>
    <Arrow from={load.from} to={load.to} u={u} colour={FRAME} width={3} />
    <Label u={u} at={[12, axisY - 10]} anchor="start">{values ? labels.load : 'W'}</Label>
    {normals.map((a, i) => <g key={i} data-force="normal"><Arrow from={a.from} to={a.to} u={u} dash={`${5 * u} ${3 * u}`} /></g>)}
    {normals.length ? values ? <Label u={u} at={[470, 34]} anchor="end">{labels.normal}</Label>
      : <Label u={u} at={[normals[0]!.from[0] + 10, normals[0]!.from[1] + 14]} anchor="start">N</Label> : null}
    <Label u={u} at={[faces[0]!.from[0] - 10, axisY - outer + 6]} anchor="end">outer</Label>
    <Label u={u} at={[faces[0]!.to[0] + 10, axisY - inner + 4]} anchor="start">inner</Label>
    <path d={`M420 320v8M420 324h40M460 320v8`} stroke={FRAME} strokeWidth={1.5 * u} fill="none" />
    <Label u={u} at={[440, 350]}>{labels.scale}</Label>
  </svg>;
}

/** The energy bar: its two segments, and the same in words with their numbers. */
export function EnergyBar({ driving, timeS }: { driving: Driving; timeS: number }) {
  const bar = energyBar(driving, timeS);
  return <div className="f04-energy" data-testid="f04-energy">
    <p className="f04-energy-total">Energy: {bar.total}</p>
    <div className="f04-bar" aria-hidden="true">{bar.parts.map((p, i) => <span key={p.label} className={i ? 'f04-heat' : 'f04-kept'} style={{ flexGrow: Math.max(0, p.share) }} />)}</div>
    <ul>{bar.parts.map((p, i) => <li key={p.label}><span className={i ? 'f04-swatch f04-heat' : 'f04-swatch f04-kept'} aria-hidden="true" />{p.label}{p.joules === null ? '' : `: ${energy(p.joules)} J`}</li>)}</ul>
  </div>;
}

/** The two speeds against time. With `upTo` the lines are drawn only as far as the time, so the plot does not run ahead of Play. */
export function SpeedPlot({ driving, timeS, upTo = false, testId }: { driving: Driving; timeS?: number; upTo?: boolean; testId?: string }) {
  const s = slipSeries(driving, 60), now = upTo ? timeS ?? 0 : s.endS, met = now >= s.meetS - 1e-9;
  const shown = upTo ? [...s.points.filter((p) => p.timeS < now), sampleOf(slipInput(driving), now)] : s.points;
  const line = (key: 'speedDrivingRadPerS' | 'speedDrivenRadPerS') => shown.map((p) => [p.timeS, p[key]] as const);
  const engine = `The engine side ${driving === 'held' ? 'holds' : 'slows from'} ${speed(s.topRadPerS)} rad/s; the gearbox side speeds up from rest.`;
  return <LinePlot testId={testId ?? 'f04-speeds'}
    summary={`${SPEED_AXES.speed} against ${SPEED_AXES.time}. ${met ? `${engine} They meet at ${speed(s.commonRadPerS)} rad/s after ${time(s.meetS)} s.` : now > 0 ? `${engine} At ${time(now)} s they have not met.` : 'Press Play to draw the two speed lines.'}`}
    x={{ name: 'Time', unit: 's', min: 0, max: s.endS }} y={{ name: 'Angular speed', unit: 'rad/s', min: 0, max: 160, step: 40 }}
    series={[{ name: SPEED_LINES.engine.label, points: line('speedDrivingRadPerS') }, { name: SPEED_LINES.gearbox.label, points: line('speedDrivenRadPerS') }]}
    {...(met ? { lines: [{ axis: 'x' as const, at: s.meetS, label: 'speeds meet' }] } : {})} height={240}
    {...(upTo ? { cursor: { x: now } } : {})} />;
}
export function SpeedTable({ driving }: { driving: Driving }) {
  return <PlotTable testId="f04-slip-table" caption={driving === 'held' ? 'Speeds and heat against time, engine held' : 'Speeds and heat against time'} columns={[...SLIP_HEADERS]} rows={slipRows(driving).map((r) => [...r])} />;
}

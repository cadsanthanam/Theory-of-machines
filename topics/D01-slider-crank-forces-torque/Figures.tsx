// The drawings and plots of the written pages of D01 (figure briefs of the manuscript), the plot against crank angle that the Experiment uses
// too, and the hints of the problems. All drawings are original. Every value comes from model.ts through view.ts and content.ts.
import type { ReactNode } from 'react';
import { LinePlot } from '../../src/shared/charts/LinePlot';
import type { PlotLine, PlotPoint } from '../../src/shared/charts/LinePlot';
import { useStageScale } from '../../src/shared/gears/useStageScale';
import { DEG } from '../../src/shared/learning/authoring';
import { CASES, HINTS, at, items, practice } from './content';
import { Hints } from './Hints';
import { FIGURES, lesson } from './lesson';
import { ArrowSample, Engine, EngineDrawing, ForceKey, svgBox } from './Rig';
import type { Box } from './Rig';
import { RIG, arrowsOf, curveOf, effortAgainstSpeed, fig, forcesOf, niceLimit, rpmOf, runOf, sig, stageOf } from './view';
import type { ArrowKey, Settings } from './view';
import type { D01Forces } from './model';

export interface TurnCurve { readonly name: string; /** One value for every degree from 0. */ readonly values: readonly number[] }
export interface TurnPlotProps {
  /** Drawn solid, dashed, dotted, in this order. */
  readonly curves: readonly TurnCurve[];
  readonly yName: string;
  readonly unit: string;
  /** The vertical axis runs from −limit to +limit. */
  readonly limit: number;
  /** Shades the first curve above and below zero, with these names in the legend. */
  readonly shade?: readonly [above: string, below: string];
  readonly cursorDeg?: number;
  readonly dots?: readonly PlotPoint[];
  readonly lines?: readonly PlotLine[];
  readonly summary: string;
  readonly height?: number;
  readonly testId?: string;
}
/** A plot of values against crank angle over one turn, with the two stops named. */
export function TurnPlot({ curves, yName, unit, limit, shade, cursorDeg, dots, lines = [], summary, height = 240, testId }: TurnPlotProps) {
  const series = curves.map((c, i) => ({ name: c.name, points: c.values.map((v, deg): PlotPoint => [deg, v]), ...(i === 0 && dots ? { dots } : {}) }));
  const cursor = cursorDeg === undefined ? {} : { cursor: { x: cursorDeg, ys: [curves[0]!.values[Math.round(cursorDeg)] ?? 0] } };
  return <LinePlot {...(testId ? { testId } : {})} height={height} summary={summary} series={series} {...cursor}
    x={{ name: 'Crank angle', unit: 'degrees', min: 0, max: 360, step: 30 }} y={{ name: yName, unit, min: -limit, max: limit }}
    // A hair short of 180, so that the shared plot writes this name to the right of its line at every width and the two names never meet.
    lines={[{ axis: 'x', at: 0, label: 'extended stop' }, { axis: 'x', at: 179.999, label: 'folded stop' }, ...lines]}
    {...(shade ? { areas: [{ points: series[0]!.points, level: 0, above: shade[0], below: shade[1] }] } : {})} />;
}

function Fig({ k, note, children }: { k: string; note?: ReactNode; children: ReactNode }) {
  return <figure className="gear-figure" data-figure={k}>{children}<figcaption>{FIGURES[k]!.title}.{note ? <> {note}</> : null}</figcaption></figure>;
}
const words = (k: string) => FIGURES[k]!.text;
const only = (s: Pick<Settings, 'crankMm' | 'rodMm'>, d: D01Forces, keys: readonly ArrowKey[], perSquare?: number) => arrowsOf(s, d, perSquare).filter((a) => keys.includes(a.key));
const scaleNote = (perSquare: number) => `${perSquare} N for each grid square.`;

function EngineFigure() {
  const d = forcesOf(RIG, 30 * DEG), arrows = only(RIG, d, ['gas', 'rod', 'wall', 'pin']);
  return <Fig k="engine" note={`Crank r = ${RIG.crankMm} mm, rod l = ${RIG.rodMm} mm, θ = 30°, rod slant φ = ${fig(d.rodSlantRad / DEG, 3)}°, gas load ${RIG.gasN} N.`}>
    <EngineDrawing crankMm={RIG.crankMm} rodMm={RIG.rodMm} betaDeg={0} d={d} arrows={arrows} stage={stageOf(RIG)} label={words('engine')} />
    <ForceKey arrows={arrows} values={false} />
  </Fig>;
}

/** The crank pin of the rig at 30°, cut out of the engine drawing. */
function SplitFigure() {
  const d = forcesOf(RIG, 30 * DEG), arrows = only(RIG, d, ['pin', 'across', 'along']);
  return <Fig k="split" note={`The angle between crank and rod is θ + φ = ${fig(30 + d.rodSlantRad / DEG, 3)}°.`}>
    <EngineDrawing crankMm={RIG.crankMm} rodMm={RIG.rodMm} betaDeg={0} d={d} arrows={arrows} stage={{ x: -45, y: -35, width: 140, height: 95 }} label={words('split')} />
    <ForceKey arrows={arrows} />
  </Fig>;
}

interface Push { readonly k: ArrowKey; readonly symbol: string; readonly sub: string; readonly name: string; readonly newton: number; readonly toShaft: boolean }
const FB_W = 340;
/** The piston alone, with forces along the stroke. Across the page the shaft is to the left; upright it is below. Lengths follow the sizes. */
function FreeBody({ pushes, upright = false, label }: { pushes: readonly Push[]; upright?: boolean; label: string }) {
  const height = upright ? 320 : 190, { svg, u } = useStageScale(FB_W), size = 13 * u, cx = FB_W / 2, cy = height / 2;
  const top = Math.max(...pushes.map((p) => Math.abs(p.newton)));
  const length = (n: number) => Math.max(26, (upright ? 105 : 125) * (Math.abs(n) / top));
  return <svg ref={svg} viewBox={`0 0 ${FB_W} ${height}`} className={upright ? 'd01-tall' : undefined} role="img" aria-label={label}>
    {upright ? <line x1={cx} x2={cx} y1={8} y2={height - 8} stroke="var(--muted)" strokeDasharray="8 4" /> : <line x1={8} x2={FB_W - 8} y1={cy} y2={cy} stroke="var(--muted)" strokeDasharray="8 4" />}
    <rect x={upright ? cx - 62 : cx - 34} y={upright ? cy - 34 : cy - 62} width={upright ? 124 : 68} height={upright ? 68 : 124} rx={5} fill="var(--accent-soft)" stroke="var(--moving)" strokeWidth={2} />
    <text x={upright ? cx : 8} y={upright ? height - 6 : cy - 70} fontSize={size} textAnchor={upright ? 'middle' : 'start'} fill="var(--text)">{upright ? 'shaft below ↓' : '← shaft'}</text>
    {pushes.map((p, i) => {
      // Each force has its own lane across the piston, and points the way it pushes.
      const lane = (i - (pushes.length - 1) / 2) * (upright ? 42 : 40), way = (p.toShaft ? 1 : -1) * (upright ? 1 : -1), len = length(p.newton);
      const x0 = upright ? cx + lane : cx, y0 = upright ? cy : cy + lane, x1 = upright ? x0 : x0 + way * len, y1 = upright ? y0 + way * len : y0;
      const look = p.k === 'inertia' ? '7 4' : p.k === 'weight' ? '2 3' : undefined, colour = p.k === 'inertia' ? 'var(--marker)' : p.k === 'effort' ? 'var(--accent)' : 'var(--output)';
      const head = upright ? `${x1},${y1} ${x1 - 5},${y1 - way * 10} ${x1 + 5},${y1 - way * 10}` : `${x1},${y1} ${x1 - way * 10},${y1 - 5} ${x1 - way * 10},${y1 + 5}`;
      const anchor = upright ? 'middle' : way > 0 ? 'start' : 'end';
      return <g key={p.k} data-force={p.k}>
        <line x1={x0} y1={y0} x2={upright ? x1 : x1 - way * 8} y2={upright ? y1 - way * 8 : y1} stroke={colour} strokeWidth={p.k === 'effort' ? 4.5 : 3} strokeDasharray={look} />
        <polygon points={head} fill={colour} />
        <circle cx={x0} cy={y0} r={3} fill="var(--text)" />
        <text x={upright ? x1 : x1 + way * 6} y={upright ? y1 + (way > 0 ? size + 2 : -6) : y1 + size * 0.35} fontSize={size} fontWeight={700} textAnchor={anchor} fill="var(--text)">{p.symbol}<tspan fontSize={size * 0.75} dy={size * 0.25}>{p.sub}</tspan></text>
      </g>;
    })}
  </svg>;
}
function PushKey({ pushes }: { pushes: readonly Push[] }) {
  return <ul className="d01-key" aria-label="The forces drawn">
    {pushes.map((p) => <li key={p.k}><ArrowSample k={p.k} /><span><strong>{p.symbol}{p.sub ? <sub>{p.sub}</sub> : null}</strong> {p.name} {sig(Math.abs(p.newton))} N, {p.toShaft ? 'toward' : 'away from'} the shaft</span></li>)}
  </ul>;
}

function PistonFigure() {
  const d = forcesOf(RIG, 30 * DEG);
  const pushes: readonly Push[] = [
    { k: 'gas', symbol: 'F', sub: 'L', name: 'Gas load on piston', newton: d.gasLoadTowardShaftN, toShaft: true },
    { k: 'inertia', symbol: 'F', sub: 'I', name: 'Inertia force on piston', newton: d.inertiaForceAwayFromShaftN, toShaft: false },
    { k: 'effort', symbol: 'F', sub: 'P', name: 'Rod on piston, its part along the stroke', newton: d.pistonEffortTowardShaftN, toShaft: false },
  ];
  return <Fig k="piston"><FreeBody pushes={pushes} label={words('piston')} /><PushKey pushes={pushes} /></Fig>;
}
function UprightFigure() {
  const d = at('P001');
  const pushes: readonly Push[] = [
    { k: 'gas', symbol: 'F', sub: 'L', name: 'Gas load on piston', newton: d.gasLoadTowardShaftN, toShaft: true },
    { k: 'weight', symbol: 'W', sub: '', name: 'Weight of the piston', newton: d.weightTowardShaftN, toShaft: true },
    { k: 'inertia', symbol: 'F', sub: 'I', name: 'Inertia force on piston', newton: d.inertiaForceAwayFromShaftN, toShaft: false },
  ];
  return <Fig k="upright-stroke" note="The weight is drawn longer than to scale, so that it can be seen."><FreeBody pushes={pushes} upright label={words('upright-stroke')} /><PushKey pushes={pushes} /></Fig>;
}

const settingsOfP001: Settings = { crankMm: 1000 * CASES.P001.params.crankRadiusM, rodMm: 1000 * CASES.P001.params.rodLengthM, massKg: CASES.P001.params.reciprocatingMassKg, speedRadS: CASES.P001.params.crankSpeedRadS, gasN: 0, betaDeg: 90, thetaDeg: CASES.P001.angleDeg };
function FourForcesFigure() {
  const d = at('P001'), arrows = only(settingsOfP001, d, ['rod', 'wall', 'pin', 'across', 'along'], 1000);
  const r = settingsOfP001.crankMm, l = settingsOfP001.rodMm, stage: Box = { x: -r - 70, y: -r - 45, width: 2 * r + 140, height: 2 * r + l + 90 };
  return <Fig k="four-forces" note={scaleNote(1000)}>
    <EngineDrawing crankMm={r} rodMm={l} betaDeg={90} d={d} arrows={arrows} stage={stage} label={words('four-forces')} />
    <ForceKey arrows={arrows} />
  </Fig>;
}
function DoubleArmFigure() {
  const p = CASES.P005.params, r = 1000 * p.crankRadiusM, l = 1000 * p.rodLengthM, d = at('P005'), arrows = only({ crankMm: r, rodMm: l }, d, ['effort'], 2000);
  const stage: Box = { x: -r - 30, y: -r - 30, width: 2 * r + l + 70, height: 2 * r + 60 }, box = svgBox(stage), { svg, u } = useStageScale(box.width);
  return <Fig k="double-arm" note={`OM = ${sig(d.torqueArmM)} m. ${scaleNote(2000)}`}>
    <svg ref={svg} viewBox={`${box.x} ${box.y} ${box.width} ${box.height}`} role="img" aria-label={words('double-arm')}><Engine crankMm={r} rodMm={l} betaDeg={0} d={d} arrows={arrows} box={box} u={u} arm /></svg>
    <ForceKey arrows={arrows} />
  </Fig>;
}

function InertiaFigure() {
  const rows = curveOf(RIG), run = runOf(RIG), zero = run.longestTorqueArmAngleRad / DEG, dip = run.largestPistonEffortAngleRad / DEG, low = forcesOf(RIG, run.largestPistonEffortAngleRad).inertiaForceAwayFromShaftN;
  const stop = rows[0]!.inertia, folded = rows[180]!.inertia;
  return <Fig k="inertia" note={`Away from the shaft is positive. Zero at ${fig(zero, 2)}° and ${fig(360 - zero, 1)}°.`}>
    <TurnPlot curves={[{ name: 'Inertia force', values: rows.map((r) => r.inertia) }]} yName="Inertia force" unit="N" limit={niceLimit(rows.map((r) => r.inertia), 500)}
      dots={[[0, stop], [zero, 0], [dip, low], [180, folded], [360 - dip, low], [360 - zero, 0], [360, stop]]} summary={words('inertia')} />
  </Fig>;
}
function ArmFigure() {
  const rows = curveOf(RIG), run = runOf(RIG), most = run.longestTorqueArmAngleRad / DEG, r = RIG.crankMm / 1000;
  return <Fig k="arm" note={`The dashed line is the crank radius, ${fig(r, 3)} m.`}>
    <TurnPlot curves={[{ name: 'Torque arm', values: rows.map((x) => x.arm) }]} yName="Torque arm" unit="m" limit={0.05}
      dots={[[most, run.longestTorqueArmM], [360 - most, -run.longestTorqueArmM]]} lines={[{ axis: 'y', at: r, label: 'crank radius' }]} summary={words('arm')} />
  </Fig>;
}
function TorqueFigure() {
  const rows = curveOf(RIG), run = runOf(RIG), rest = runOf({ ...RIG, speedRadS: 0 }).torqueCurve.torqueNm;
  return <Fig k="torque" note={`Greatest ${sig(run.greatestTorqueNm)} N·m at ${fig(run.greatestTorqueAngleRad / DEG, 1)}°, most negative ${sig(run.mostNegativeTorqueNm)} N·m at ${fig(run.mostNegativeTorqueAngleRad / DEG, 1)}°.`}>
    <TurnPlot curves={[{ name: `At ${RIG.speedRadS} rad/s`, values: rows.map((r) => r.torque) }, { name: 'At rest (gas load alone)', values: rest }]} yName="Torque" unit="N·m" limit={60}
      shade={['driving the crank', 'resisting it']} dots={[[run.greatestTorqueAngleRad / DEG, run.greatestTorqueNm], [run.mostNegativeTorqueAngleRad / DEG, run.mostNegativeTorqueNm]]} summary={words('torque')} />
  </Fig>;
}
function EffortSpeedFigure() {
  const speeds = Array.from({ length: 71 }, (_, i) => 5 * i), stop = forcesOf(RIG, 0), w0 = stop.reversalSpeedRadS.valueSI!, w60 = forcesOf(RIG, 60 * DEG).reversalSpeedRadS.valueSI!;
  const marks = effortAgainstSpeed(RIG, 0, [0.9 * w0, w0, 1.1 * w0]);
  return <Fig k="effort-speed" note={`Zero at ${sig(w0)} rad/s (${sig(rpmOf(w0))} rev/min) at the extended stop and at ${sig(w60)} rad/s at 60°.`}>
    <LinePlot x={{ name: 'Crank speed', unit: 'rad/s', min: 0, max: 350, step: 50 }} y={{ name: 'Piston effort', unit: 'N', min: -1500, max: 1500, step: 500 }} height={240}
      series={[{ name: 'At the extended stop', points: effortAgainstSpeed(RIG, 0, speeds), dots: marks }, { name: 'At 60°', points: effortAgainstSpeed(RIG, 60 * DEG, speeds), dots: effortAgainstSpeed(RIG, 60 * DEG, [w60]) }]}
      summary={words('effort-speed')} />
  </Fig>;
}

/** The figures by the keys of lesson.ts and content.ts, and the hints of every practice problem and question. */
export const figures: Readonly<Record<string, ReactNode>> = {
  [lesson.overview.figure]: <EngineFigure />, piston: <PistonFigure />, inertia: <InertiaFigure />, split: <SplitFigure />, arm: <ArmFigure />, torque: <TorqueFigure />,
  'upright-stroke': <UprightFigure />, 'four-forces': <FourForcesFigure />, 'double-arm': <DoubleArmFigure />, 'effort-speed': <EffortSpeedFigure />,
  ...Object.fromEntries(practice.map((p) => [p.figure!, <Hints key={p.id} lines={HINTS[p.id]!} />])),
  ...Object.fromEntries(items.map((p) => [p.figure!, <Hints key={p.id} lines={HINTS[p.id]!} afterWrong solution={p.methods![0]!.steps} />])),
};

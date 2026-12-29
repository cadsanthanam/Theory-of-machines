// The drawings of the lesson and of the worked examples, and the two-step hints. All drawings are original, in the style of the Experiment
// rig. Positions, forces and curves come from model.ts through view.ts and content.ts; nothing here computes a motion.
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { LinePlot } from '../../src/shared/charts/LinePlot';
import type { PlotPoint } from '../../src/shared/charts/LinePlot';
import { useStageScale } from '../../src/shared/gears/useStageScale';
import { CASES, HINTS } from './content';
import { RIG_H, RIG_W, Rig } from './Rig';
import type { RigProps } from './Rig';
import { HEAVIER_C, RIG, START_AXIS_S, TABLE_SPEEDS, at, fig, fullCurve, growth, lineOf, pointColumns, pointRow, response, sig, solved, startSamples, steady, steadyAt, withCase } from './view';

const MASS = '2.50 kg', SPRING = '1000 N/m';

export function RigPicture({ label, ...rig }: Omit<RigProps, 'u'> & { label: string }) {
  const { svg, u } = useStageScale(RIG_W);
  return <svg ref={svg} viewBox={`0 0 ${RIG_W} ${RIG_H}`} role="img" aria-label={label}><Rig {...rig} u={u} /></svg>;
}
function Fig({ caption, children }: { caption: string; children: ReactNode }) {
  return <figure className="gear-figure v03-figure">{children}<figcaption>{caption}</figcaption></figure>;
}
const rigFigure = <Fig caption="The forced rig: the damped rig with a force on the block that pushes right and left. It has a damper of 10 N·s/m.">
  <RigPicture label="A block of 2.50 kg on a guide joined to a wall by a spring of 1000 N/m and a damper of 10 N·s/m. A force that pushes right and left acts on the block." xMm={0} mass={MASS} spring={SPRING} forceN={20} forceLabel="F₀ sin ωt" />
</Fig>;

const speed = (w: number) => withCase({ forcingRadPerS: w });
const cycle = (2 * Math.PI) / RIG.forcingRadPerS;
const force = <Fig caption={`One cycle of the force F₀ sin ωt with F₀ = 20 N at 20 rad/s: it takes ${sig(cycle)} s.`}>
  <LinePlot x={{ name: 'Time', unit: 's', min: 0, max: cycle }} y={{ name: 'Force', unit: 'N', min: -25, max: 25, step: 10 }} height={200}
    series={[{ name: 'Force', points: Array.from({ length: 101 }, (_, i) => [(cycle * i) / 100, steadyAt(RIG, (cycle * i) / 100).force] as PlotPoint) }]}
    table={{ caption: 'The force every quarter of a cycle', columns: ['t (s)', 'F (N)'], rows: [0, 1, 2, 3, 4].map((i) => [fig((cycle * i) / 4, 4), fig(steadyAt(RIG, (cycle * i) / 4).force, 1)]) }}
    summary="A force that rises to 20 N to the right, falls through zero to 20 N to the left, and returns to zero, once each cycle." />
</Fig>;
/** The rig at the instant the force is largest to the right. */
const atForceTop = (w: number) => 1000 * steadyAt(speed(w), Math.PI / 2 / w).displacement;
const slow = <Fig caption={`Forced at 5 rad/s, at the instant the force is largest: the mass is ${sig(atForceTop(5))} mm right of rest, nearly at its far end.`}>
  <RigPicture label="Forced slowly, the mass moves with the force: the force points right and the block is right of rest." xMm={atForceTop(5)} mass={MASS} spring={SPRING} forceN={20} forceLabel="force" />
</Fig>;
const fast = <Fig caption={`Forced at 60 rad/s, at the instant the force is largest: the mass is ${sig(-atForceTop(60))} mm left of rest, so it moves against the force and swings very little.`}>
  <RigPicture label="Forced fast, the mass moves against the force: the force points right and the block is just left of rest." xMm={atForceTop(60)} mass={MASS} spring={SPRING} forceN={20} forceLabel="force" />
</Fig>;

const SPEED_X = { name: 'Forcing speed ω', unit: 'rad/s', min: 0, max: 60, step: 10 } as const;
const FACTOR_Y = { name: 'MF, times the slow push', min: 0, max: 6, step: 1 } as const;
const NATURAL = { axis: 'x' as const, at: solved(RIG).naturalFrequencyRadPerS, label: 'r = 1' };
const light = fullCurve(RIG.dampingNsPerM), heavy = fullCurve(HEAVIER_C);
const match = response(RIG);
const atSpeeds = { caption: 'The rig at twelve forcing speeds', columns: pointColumns, rows: TABLE_SPEEDS.map(pointRow) };
const curveFigure = <Fig caption={`The response curve of the rig: the swing is near the slow push for slow forcing, ${sig(match.factor)} times it at 20 rad/s, and small for fast forcing.`}>
  <LinePlot x={SPEED_X} y={FACTOR_Y} height={230} series={[{ name: 'ζ = 0.1', points: light.factor, dots: [[20, match.factor]] }]} lines={[NATURAL, { axis: 'y', at: 1, label: 'slow push' }]} table={atSpeeds}
    summary="The swing starts near the slow push, rises to about five times it near the natural frequency, and falls towards zero for fast forcing." />
</Fig>;
const peak = (c: number): PlotPoint => { const s = steady(withCase({ dampingNsPerM: c })); return [s.peakFrequencyRadPerS!, s.peakMagnification!]; };
const rigOut = solved(RIG);
const factorAt = (c: number, w: number) => sig(response(withCase({ dampingNsPerM: c, forcingRadPerS: w })).factor);
const twoDampers = { caption: 'MF of the two dampers, with each top', columns: ['ω (rad/s)', 'MF at ζ = 0.1', 'MF at ζ = 0.2'],
  rows: [...TABLE_SPEEDS.map((w) => [String(w), factorAt(RIG.dampingNsPerM, w), factorAt(HEAVIER_C, w)]),
    ['Top, ζ = 0.1: ' + sig(peak(RIG.dampingNsPerM)[0]!), sig(peak(RIG.dampingNsPerM)[1]!), ''], ['Top, ζ = 0.2: ' + sig(peak(HEAVIER_C)[0]!), '', sig(peak(HEAVIER_C)[1]!)]] };
const peaks = <Fig caption={`Two dampers, ζ = 0.1 and 0.2, each with its top marked. For the rig’s 10 N·s/m damper the peak is at ${sig(rigOut.peakFrequencyRadPerS!)} rad/s, the damped frequency at ${sig(rigOut.dampedFrequencyRadPerS!)} rad/s and the natural frequency at ${sig(rigOut.naturalFrequencyRadPerS)} rad/s.`}>
  <LinePlot x={SPEED_X} y={FACTOR_Y} height={230} lines={[NATURAL]} table={twoDampers} series={[{ name: 'ζ = 0.1', points: light.factor, dots: [peak(RIG.dampingNsPerM)] }, { name: 'ζ = 0.2', points: heavy.factor, dots: [peak(HEAVIER_C)] }]}
    summary="With more damping the top is lower and a little further to the left. The peak, the damped frequency and the natural frequency are three different points, close together." />
</Fig>;
const phase = <Fig caption="The lag against the forcing speed, under the response curve: below 90° for slow forcing, 90° at the natural frequency, near 180° for fast forcing.">
  <LinePlot x={SPEED_X} y={FACTOR_Y} height={180} series={[{ name: 'MF', points: light.factor }]} lines={[NATURAL]} summary="The response curve with the line at the natural frequency." />
  <LinePlot x={SPEED_X} y={{ name: 'Lag', unit: '°', min: 0, max: 180, step: 45 }} height={200} series={[{ name: 'Lag', points: light.lag, dots: [[20, match.lagDeg]] }]} lines={[NATURAL, { axis: 'y', at: 90, label: '90°' }]} table={atSpeeds}
    summary="The lag is near 0 for slow forcing, 90° at the natural frequency and near 180° for fast forcing." />
</Fig>;

const TIME_X = { name: 'Time', unit: 's', min: 0, max: START_AXIS_S, step: 0.5 } as const;
const fromRest = startSamples(RIG, START_AXIS_S);
const start = <Fig caption={`From rest at 20 rad/s. The whole motion, with the steady part dashed and the start part dotted: the start part dies away and the swing settles at ${sig(match.mm)} mm.`}>
  <LinePlot x={TIME_X} y={{ name: 'Displacement', unit: 'mm', min: -125, max: 125, step: 50 }} height={240}
    series={[{ name: 'Whole motion', points: lineOf(fromRest) }, { name: 'Steady part', points: lineOf(fromRest, 'steadyPart') }, { name: 'Start part', points: lineOf(fromRest, 'startPart') }]}
    table={{ caption: 'The motion and its two parts every half second, in mm', columns: ['t (s)', 'Whole', 'Steady', 'Start'],
      rows: [0, 0.5, 1, 1.5, 2, 2.5, 3].map((t) => { const q = at(RIG, t); return [fig(t, 1), fig(1000 * q.displacement, 1), fig(1000 * q.steadyPart!, 1), fig(1000 * q.startPart!, 1)]; }) }}
    summary="With a damper, the swing builds from rest and settles at 100 mm." />
</Fig>;
const free = withCase({ dampingNsPerM: 0 }), END = 1.5, bound = (t: number) => 1000 * at(free, t).swingBoundM!;
const growingLine = Array.from({ length: 601 }, (_, i) => [(END * i) / 600, 1000 * at(free, (END * i) / 600).displacement] as PlotPoint);
const growing = <Fig caption={`With no damper the swing grows by ${sig(growth())} mm every second, between the two straight lines.`}>
  <LinePlot x={{ name: 'Time', unit: 's', min: 0, max: END, step: 0.25 }} y={{ name: 'Displacement', unit: 'mm', min: -350, max: 350, step: 100 }} height={240}
    table={{ caption: 'The motion and the limit of its swing, in mm', columns: ['t (s)', 'x', 'Limit'], rows: [0, 0.25, 0.5, 0.75, 1, 1.25, 1.5].map((t) => [fig(t, 2), fig(1000 * at(free, t).displacement, 1), fig(bound(t), 1)]) }}
    series={[{ name: 'Motion', points: growingLine }, { name: 'Limit of the swing', points: [[0, bound(0)], [END, bound(END)]] }, { name: 'Limit on the left', points: [[0, -bound(0)], [END, -bound(END)]] }]}
    summary="With no damper, the swing grows by the same amount each second without settling." />
</Fig>;

const p = CASES.P001;
const caseP001 = <Fig caption={`The rig of the worked example, drawn at rest with its force of ${p.forceAmplitudeN} N.`}>
  <RigPicture label="A block of 10 kg on a spring of 4000 N/m with a damper, pushed by a force of 50 N." xMm={0} mass={`${p.massKg} kg`} spring={`${fig(p.stiffnessNPerM, 0)} N/m`} forceN={20} forceLabel={`${p.forceAmplitudeN} N`} />
</Fig>;

/** Two hints, each opened on its own. */
function Hints({ lines }: { lines: readonly [string, string] }) {
  return <div className="v03-hints">{lines.map((line, i) => <details key={line} data-testid="v03-hint"><summary>Hint {i + 1}</summary><p>{line}</p></details>)}</div>;
}

const inLab = (id: string) => <p className="v03-try-link"><Link className="gear-link" to={`/lab/V03/experiment?case=${id}`} data-testid={'v03-open-' + id}>Try it in the lab</Link></p>;

export const figures: Readonly<Record<string, ReactNode>> = {
  ...Object.fromEntries(['P002', 'P003', 'P004', 'P005'].map((id) => ['lab-V03-' + id, inLab(id)])),
  rig: rigFigure, force, slow, fast, curve: curveFigure, peaks, phase, start, growing, 'case-P001': <>{caseP001}{inLab('P001')}</>,
  ...Object.fromEntries(Object.entries(HINTS).map(([id, lines]) => ['hints-' + id, <Hints key={id} lines={lines} />])),
};

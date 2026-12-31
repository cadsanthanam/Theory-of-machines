// The drawings of the lesson and of the worked examples, and the two-step hints. All drawings are original, in the style of the Experiment
// stage. Positions, forces and curves come from model.ts through view.ts and content.ts; nothing here computes a motion.
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { LinePlot } from '../../src/shared/charts/LinePlot';
import type { PlotPoint } from '../../src/shared/charts/LinePlot';
import { useStageScale } from '../../src/shared/gears/useStageScale';
import { CASES, HINTS } from './content';
import { CROSSOVER_RATIO } from './model';
import { RIG_H, RIG_W, Rig } from './Rig';
import type { RigProps } from './Rig';
import { INSTRUMENT, MOUNTS, RIG, at, curvePoints, cycle, fig, isolationArea, machine, mountColumns, mountPoints, mountRow, periodOf, ratioLine, sig, sinkCurve, solved, traceOf } from './view';

export function RigPicture({ label, ...rig }: Omit<RigProps, 'u'> & { label: string }) {
  const { svg, u } = useStageScale(RIG_W);
  return <svg ref={svg} viewBox={`0 0 ${RIG_W} ${RIG_H}`} role="img" aria-label={label}><Rig {...rig} u={u} /></svg>;
}
function Fig({ caption, children }: { caption: string; children: ReactNode }) {
  return <figure className="gear-figure v04-figure">{children}<figcaption>{caption}</figcaption></figure>;
}
const rigFigure = <Fig caption="The machine on its mounts: four mounts, 40 kN/m and 400 N·s/m in all, drawn as one spring and one damper.">
  <RigPicture label="A 100 kg machine stands on mounts on a floor. A shaking force acts on the machine up and down, and the mounts pass a force to the floor." mass="100 kg" spring="40 kN/m" yMm={0} forceN={200} scaleN={250} />
</Fig>;

const out = solved(RIG), one = cycle(RIG), T = periodOf(RIG);
const quarters = <T,>(end: number, row: (t: number) => T) => [0, 1, 2, 3, 4].map((i) => row((end * i) / 4));
const RATIOS = [0.5, 1, CROSSOVER_RATIO, 2, 3, 4] as const;
/** TR of the rig against frequency ratio with the named dampers. */
const trTable = (caption: string, dampers: readonly number[]) => ({ caption, columns: ['r', ...dampers.map((c) => `TR at ζ = ${sig(solved(machine({ dampingNsPerM: c })).dampingRatio)}`)],
  rows: RATIOS.map((r) => [fig(r, 2), ...dampers.map((c) => (c === 0 && r === 1 ? 'no steady value' : sig(solved(machine({ dampingNsPerM: c, speedRadPerS: r * out.naturalFrequencyRadPerS })).transmissibility!)))]) });
const paths = <Fig caption={`One cycle at 600 rev/min: the spring part (dashed) peaks at ${sig(out.springPartN!)} N and the damper part (dotted) at ${sig(out.damperPartN!)} N, a quarter of a cycle apart. Their sum, the force on the floor, peaks at ${sig(out.floorForceAmplitudeN!)} N.`}>
  <LinePlot x={{ name: 'Time', unit: 's', min: 0, max: T, step: 0.02 }} y={{ name: 'Force', unit: 'N', min: -30, max: 30, step: 10 }} height={240}
    series={[{ name: 'Force on the floor', points: traceOf(one, 'floorForce') }, { name: 'Spring part', points: traceOf(one, 'springForce') }, { name: 'Damper part', points: traceOf(one, 'damperForce') }]}
    table={{ caption: 'The forces every quarter of a cycle, in N', columns: ['t (s)', 'Floor', 'Spring part', 'Damper part'], rows: quarters(T, (t) => { const q = at(RIG, t); return [fig(t, 3), fig(q.floorForce!, 1), fig(q.springForce!, 1), fig(q.damperForce!, 1)]; }) }}
    summary="The spring part and the damper part are a quarter of a cycle apart, and the force on the floor is their sum." />
</Fig>;

const R_X = { name: 'Frequency ratio r', min: 0, max: 4, step: 1 } as const;
const TR_Y = { name: 'Share of the force TR', min: 0, max: 6, step: 1 } as const;
const UNIT_LINE = { axis: 'y' as const, at: 1, label: 'TR = 1' };
const CROSS_LINE = { axis: 'x' as const, at: CROSSOVER_RATIO, label: 'r = √2' };
const AREA = isolationArea(CROSSOVER_RATIO, 4);
const curveOf = (c: number) => ratioLine(curvePoints(machine({ dampingNsPerM: c })));
const light = curveOf(400);
const curve = <Fig caption={`The share of the shaking force that reaches the floor, for the rig’s damper (ζ = ${sig(out.dampingRatio)}).`}>
  <LinePlot x={R_X} y={TR_Y} height={230} series={[{ name: 'ζ = 0.1', points: light }]} lines={[UNIT_LINE, CROSS_LINE]} areas={[AREA]} table={trTable('TR at chosen frequency ratios', [400])}
    summary="TR starts near 1, rises to about 5 near the natural frequency, passes through 1 at 1.41 times it, and falls towards zero." />
</Fig>;
const regions = <Fig caption="Three regions: slow running, where the floor feels a little more than the shaking force; near r = 1, where it feels much more; and beyond r = √2, where the mounts isolate.">
  <LinePlot x={R_X} y={TR_Y} height={230} series={[{ name: 'ζ = 0.1', points: light }]} lines={[{ axis: 'x', at: 1, label: 'r = 1' }, CROSS_LINE, UNIT_LINE]} areas={[AREA]} table={trTable('TR in the three regions', [400])}
    summary="Below the line at 1.41 the curve is above 1, very high near r = 1; beyond it the curve is below 1." />
</Fig>;
const crossing = <Fig caption="Four dampers, ζ = 0, 0.1, 0.2 and 0.5. Every curve passes through TR = 1 at r = √2. With no damper there is a gap at r = 1.">
  <LinePlot x={R_X} y={TR_Y} height={260} lines={[UNIT_LINE, CROSS_LINE]} table={trTable('TR for the four dampers', [0, 400, 800, 2000])}
    series={[{ name: 'ζ = 0.1', points: light }, { name: 'ζ = 0', points: curveOf(0) }, { name: 'ζ = 0.2', points: curveOf(800) }, { name: 'ζ = 0.5', points: curveOf(2000) }]}
    summary="Curves for different dampers all pass through TR = 1 at 1.41 times the natural frequency." />
</Fig>;
const marked = (c: number): PlotPoint[] => [solved(machine({ dampingNsPerM: c, speedRadPerS: out.naturalFrequencyRadPerS })), solved(machine({ dampingNsPerM: c }))].map((s) => [s.frequencyRatio, s.transmissibility!]);
const damping = <Fig caption={`ζ = 0.1 and ζ = 0.5, marked at 191 rev/min (r = 1) and 600 rev/min (r = ${sig(out.frequencyRatio)}).`}>
  <LinePlot x={R_X} y={TR_Y} height={230} lines={[UNIT_LINE, CROSS_LINE]} table={trTable('TR with the light and the heavy damper', [400, 2000])} series={[{ name: 'ζ = 0.1', points: light, dots: marked(400) }, { name: 'ζ = 0.5', points: curveOf(2000), dots: marked(2000) }]}
    summary="The heavier damper gives the lower curve near the natural frequency and the higher curve beyond 1.41 times it." />
</Fig>;
const mounts = MOUNTS.map((m) => ({ ...m, s: solved(machine({ stiffnessNPerM: m.k })) }));
const sink = <Fig caption={`How far the weight squeezes the mounts, against the isolation at 600 rev/min: ${mounts.map((m) => `${m.name} ${sig(1000 * m.s.staticDeflectionM)} mm for ${fig(m.s.isolationPercent!, 0)} %`).join(', ')}.`}>
  <LinePlot x={{ name: 'Isolation', unit: '%', min: 0, max: 100, step: 20 }} y={{ name: 'Squeeze δst', unit: 'mm', min: 0, max: 50, step: 10 }} height={220}
    series={[{ name: 'Mounts with the rig’s damper', points: sinkCurve(), dots: mountPoints() }]}
    table={{ caption: 'The three mounts', columns: mountColumns, rows: MOUNTS.map(mountRow) }}
    summary="The curve rises ever more steeply: softer mounts sink further and isolate more. The three mounts are marked on it." />
</Fig>;
const benchTop = periodOf(INSTRUMENT) / 4, still = at(INSTRUMENT, benchTop);
const floor = <Fig caption="An instrument on its mounts on a moving bench, drawn at the instant the bench is highest. y is the motion of the bench and x that of the instrument.">
  <RigPicture label="An instrument on spring mounts on a bench that moves up and down." mass="2 kg" spring="800 N/m" yMm={1000 * still.displacement!} benchMm={1000 * still.baseDisplacement!} />
</Fig>;
const instrumentCurve = curvePoints(INSTRUMENT);
const stretch = <Fig caption="X/Y, the motion of the instrument, and Z/Y, the stretch of its mounts, for ζ = 0.2.">
  <LinePlot x={R_X} y={{ name: 'Times the bench motion', min: 0, max: 3, step: 1 }} height={240}
    series={[{ name: 'X/Y, instrument', points: ratioLine(instrumentCurve) }, { name: 'Z/Y, stretch', points: ratioLine(instrumentCurve, 'stretchRatio') }]}
    table={{ caption: 'X/Y and Z/Y at chosen frequency ratios', columns: ['r', 'X/Y', 'Z/Y'], rows: RATIOS.map((r) => { const s = solved({ ...INSTRUMENT, speedRadPerS: r * solved(INSTRUMENT).naturalFrequencyRadPerS }); return [fig(r, 2), sig(s.absoluteMotionRatio!), sig(s.stretchRatio!)]; }) }}
    summary="X/Y starts at 1, rises near the natural frequency and falls towards zero. Z/Y starts at zero and settles at 1." />
</Fig>;

const p = CASES.P001;
const caseP001 = <Fig caption="The machine of the worked example on its mounts, drawn at rest.">
  <RigPicture label="A machine of 200 kg on mounts of 320 kN/m and 800 N·s/m on a floor." mass={`${p.massKg} kg`} spring={`${p.stiffnessNPerM / 1000} kN/m`} yMm={0} />
</Fig>;
const caseP004 = <Fig caption="The instrument of the worked example on its bench, drawn at rest.">
  <RigPicture label="An instrument of 2 kg on mounts on a bench." mass="2 kg" spring="800 N/m" yMm={0} benchMm={0} />
</Fig>;

/** Two hints, each opened on its own. */
function Hints({ lines }: { lines: readonly [string, string] }) {
  return <div className="v04-hints">{lines.map((line, i) => <details key={line} data-testid="v04-hint"><summary>Hint {i + 1}</summary><p>{line}</p></details>)}</div>;
}

const inLab = (id: string) => <p className="v04-try-link"><Link className="gear-link" to={`/lab/V04/experiment?case=${id}`} data-testid={'v04-open-' + id}>Try it in the lab</Link></p>;

export const figures: Readonly<Record<string, ReactNode>> = {
  'lab-V04-P002': inLab('P002'), 'lab-V04-P003': inLab('P003'),
  rig: rigFigure, paths, curve, regions, crossing, damping, sink, floor, stretch, 'case-P001': <>{caseP001}{inLab('P001')}</>, 'case-P004': <>{caseP004}{inLab('P004')}</>,
  ...Object.fromEntries(Object.entries(HINTS).map(([id, lines]) => ['hints-' + id, <Hints key={id} lines={lines} />])),
};

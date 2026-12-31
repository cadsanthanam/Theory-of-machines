// The drawings of the lesson and of the worked examples, the two-step hints and the table of question 7. All drawings are original, in the
// style of the Experiment rig. Positions and curves come from model.ts through view.ts and content.ts; nothing here computes a motion.
import type { ReactNode } from 'react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { LinePlot } from '../../src/shared/charts/LinePlot';
import type { LinePlotProps } from '../../src/shared/charts/LinePlot';
import { PlotTable } from '../../src/shared/charts/PlotTable';
import { useStageScale } from '../../src/shared/gears/useStageScale';
import { CASES, HINTS, traceTable } from './content';
import { RIG_H, RIG_W, Rig } from './Rig';
import type { RigProps } from './Rig';
import { AXIS_S, DAMPERS, MEASURE_C, RIG, bandTime, curve, falls, fig, positionTable, sig, solved, tops, withDamper } from './view';

const MASS = '2.50 kg', SPRING = '1000 N/m';

export function RigPicture({ label, ...rig }: Omit<RigProps, 'u'> & { label: string }) {
  const { svg, u } = useStageScale(RIG_W);
  return <svg ref={svg} viewBox={`0 0 ${RIG_W} ${RIG_H}`} role="img" aria-label={label}><Rig {...rig} u={u} /></svg>;
}
function Fig({ caption, children }: { caption: string; children: ReactNode }) {
  return <figure className="gear-figure v02-figure">{children}<figcaption>{caption}</figcaption></figure>;
}
const rigFigure = <Fig caption="The damped rig: a block on a guide, joined to a wall by a spring with a damper beside it. The position x is measured from rest, right positive.">
  <RigPicture label="A block of 2.50 kg on a guide, joined to a wall by a spring of 1000 N/m and a damper beside it. Position x is measured from rest, right positive." xMm={0} mass={MASS} spring={SPRING} />
</Fig>;
const force = <Fig caption="The damper’s force always opposes the motion.">
  <RigPicture label="Moving right, the block is pushed left by the damper." xMm={0} mass={MASS} spring={SPRING} arrows={[{ way: 1, label: 'v' }, { way: -1, label: 'damper force' }]} />
  <RigPicture label="Moving left, the block is pushed right by the damper." xMm={0} mass={MASS} spring={SPRING} arrows={[{ way: -1, label: 'v' }, { way: 1, label: 'damper force' }]} />
</Fig>;

/** A trace against time on the scale of the rig. */
function Trace({ end = AXIS_S, step, ...plot }: Omit<LinePlotProps, 'x' | 'y' | 'height'> & { end?: number; step?: number }) {
  return <LinePlot x={{ name: 'Time', unit: 's', min: 0, max: end, ...(step ? { step } : {}) }} y={{ name: 'Position', unit: 'mm', min: -25, max: 25, step: 10 }} height={220} {...plot} />;
}
const trace = (c: number, end = AXIS_S) => curve(withDamper(c), end);
const dots = (c: number, n: number) => tops(withDamper(c)).slice(0, n).map((t) => [t.timeS, 1000 * t.displacementM] as const);
const heights = tops(RIG).slice(0, 4).map((t) => sig(1000 * t.displacementM));
const topTimes = (c: number, which: readonly number[]) => which.map((i) => tops(withDamper(c))[i]!.timeS);
const light = ['Light, 10 N·s/m', withDamper(DAMPERS.light)] as const, critical = ['Critical, 100 N·s/m', withDamper(DAMPERS.critical)] as const;
const heavy = ['Heavy, 200 N·s/m', withDamper(DAMPERS.heavy)] as const;
const topsFigure = <Fig caption={`With a light damper the tops are ${heights.slice(0, 3).join(', ')} and ${heights[3]} mm: each a little over half the one before.`}>
  <Trace series={[{ name: 'Light damper', points: trace(DAMPERS.light), dots: dots(DAMPERS.light, 4) }]} table={positionTable('The first four tops', [light], topTimes(DAMPERS.light, [0, 1, 2, 3]))}
    summary={`The light damper’s trace swings and dies away. Its tops are ${heights.join(', ')} mm; from each to the next it falls ${falls(RIG).map(sig).join(', ')} mm.`} />
</Fig>;

const settle = (c: number) => bandTime(withDamper(c));
const [tLight, tCritical, tHeavy] = [settle(DAMPERS.light), settle(DAMPERS.critical), settle(DAMPERS.heavy)];
const three = <Fig caption={`The three dampers on one scale. The shaded band is 1 mm each side of rest. Light settles in it after ${sig(tLight)} s, critical after ${sig(tCritical)} s, heavy after ${sig(tHeavy)} s.`}>
  <Trace series={[{ name: 'Light, 10 N·s/m', points: trace(DAMPERS.light) }, { name: 'Critical, 100 N·s/m', points: trace(DAMPERS.critical) }, { name: 'Heavy, 200 N·s/m', points: trace(DAMPERS.heavy) }]}
    table={positionTable('Positions of the three at chosen times', [light, critical, heavy], [0, 0.1, 0.2, 0.3, 0.4, 0.5, 1, 1.5])}
    areas={[{ points: [[0, 1], [AXIS_S, 1]], level: -1 }]} lines={[{ axis: 'x', at: tCritical, label: `${sig(tCritical)} s` }, { axis: 'x', at: tHeavy, label: `${sig(tHeavy)} s` }, { axis: 'x', at: tLight, label: `${sig(tLight)} s` }]}
    summary={`The light damper’s trace swings across the centre many times and settles within 1 mm after ${sig(tLight)} s. The critical trace falls straight back, within 1 mm after ${sig(tCritical)} s. The heavy trace creeps back, within 1 mm after ${sig(tHeavy)} s.`} />
</Fig>;

const undamped = solved(RIG).undampedPeriodS, damped = solved(RIG).dampedPeriodS!;
const periods = <Fig caption={`With no damper the first top after release comes at ${sig(undamped)} s; with the light damper at ${sig(damped)} s.`}>
  <Trace end={0.4} step={0.1} series={[{ name: 'No damper', points: trace(0, 0.4) }, { name: 'Light damper', points: trace(DAMPERS.light, 0.4) }]}
    table={positionTable('Positions with and without the damper', [['No damper', withDamper(0)], light], [0, 0.1, 0.2, undamped, damped, 0.4].sort((a, b) => a - b))}
    summary={`With no damper a swing takes ${sig(undamped)} s; with the light damper ${sig(damped)} s. The damped swing is lower but hardly slower.`} />
</Fig>;

const measure = tops(withDamper(MEASURE_C));
const twoTops = <Fig caption={`Two tops, two whole cycles apart. δ = (1/n) ln(x_i/x_(i+n)) with n = 2.`}>
  <Trace series={[{ name: '16 N·s/m', points: trace(MEASURE_C), dots: dots(MEASURE_C, 3).filter((_, i) => i !== 1) }]}
    lines={[{ axis: 'x', at: measure[2]!.timeS, label: 'two cycles later' }]} table={positionTable('The two marked tops', [['16 N·s/m', withDamper(MEASURE_C)]], topTimes(MEASURE_C, [0, 2]))}
    summary="Two marked tops of a damped trace, two whole cycles apart. δ is half the log of their ratio." />
</Fig>;
const noTops = <Fig caption="The critical damper: no tops to compare.">
  <Trace series={[{ name: 'Critical damper', points: trace(DAMPERS.critical) }]} table={positionTable('Positions at chosen times', [critical], [0, 0.1, 0.2, 0.3, 0.4, 0.5])} summary="A critically damped trace returns to rest without swinging, so there is no second top to measure." />
</Fig>;

const c = CASES.P001;
const caseP001 = <Fig caption="The start of the worked example: pulled right of rest and held.">
  <RigPicture label="A block of 4 kg, spring of 2500 N/m and a damper, pulled 10 mm right of rest." xMm={1000 * c.x0M} mass={`${c.massKg} kg`} spring={`${fig(c.stiffnessNPerM, 0)} N/m`} />
</Fig>;

/** Two hints, each opened on its own. */
function Hints({ lines }: { lines: readonly [string, string] }) {
  return <div className="v02-hints">{lines.map((line, i) => <details key={line} data-testid="v02-hint"><summary>Hint {i + 1}</summary><p>{line}</p></details>)}</div>;
}
const question7 = <>
  <PlotTable caption="Positions of the mass, in mm" columns={['Time', 'Trace A', 'Trace B', 'Trace C']} rows={traceTable()} testId="v02-p107-table" />
  <Hints lines={HINTS['V02-P107']!} />
</>;

const inLab = (id: 'P001' | 'P004' | 'P005' | 'P007') => <p className="v02-try-link"><Link className="gear-link" to={`/lab/V02/experiment?case=${id}`} data-testid={'v02-open-' + id}>Try it in the lab</Link></p>;
/** The way into the lab of a practice problem, whose block shows marked answers: only after a right answer, or once the solution is shown. */
function LabAfter({ id }: { id: 'P005' | 'P007' }) {
  const box = useRef<HTMLDivElement>(null), [open, setOpen] = useState(false);
  // The shared card gives its figure no news of the answer, so this reads what the card prints.
  useEffect(() => {
    const card = box.current?.closest('article');
    if (!card) return;
    const look = () => setOpen(!!card.querySelector('[data-testid=gear-solution]') || !!card.querySelector('[data-testid=gear-result]')?.textContent?.startsWith('Right.'));
    look();
    const seen = new MutationObserver(look);
    seen.observe(card, { subtree: true, childList: true, characterData: true });
    return () => seen.disconnect();
  }, []);
  return <div ref={box}>{open ? inLab(id) : null}</div>;
}

export const figures: Readonly<Record<string, ReactNode>> = {
  rig: rigFigure, force, tops: topsFigure, three, periods, 'two-tops': twoTops, 'no-tops': noTops, 'case-P001': <>{caseP001}{inLab('P001')}</>, 'lab-V02-P004': inLab('P004'),
  ...Object.fromEntries(Object.entries(HINTS).map(([id, lines]) => ['hints-' + id, <Hints key={id} lines={lines} />])),
  'hints-V02-P107': question7,
  'hints-V02-P005': <><Hints lines={HINTS['V02-P005']!} /><LabAfter id="P005" /></>,
  'hints-V02-P007': <><Hints lines={HINTS['V02-P007']!} /><LabAfter id="P007" /></>,
};

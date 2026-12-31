// The drawings and plots of the written pages of D06 (figure briefs of the manuscript) and the hints of the problems. All drawings are original.
// Every value comes from model.ts through view.ts.
import type { ReactNode } from 'react';
import { HINTS, items, practice } from './content';
import { Hints } from './Hints';
import { FIGURES, lesson } from './lesson';
import { D06_PRESET } from './model';
import type { D06Params, PunchOperation } from './model';
import { AlignedPlots, EnergyChart, ForceChart, SlowdownChart, SpeedChart, SpeedNote, TorqueChart } from './Plots';
import { CycleLine, EnergyBars, PunchSection } from './Rig';
import { PRESETS, TABLE_HEAD, WEAK_MOTOR_W, anglePlot, energyBars, fig, paramsOf, sig, slowdownPlot, speedPlot, solved, stallParams, tableRows, tenPercentInertia } from './view';

function Fig({ k, note, children }: { k: string; note?: ReactNode; children: ReactNode }) {
  return <figure className="gear-figure" data-figure={k}>{children}<figcaption>{FIGURES[k]!.title}.{note ? <> {note}</> : null}</figcaption></figure>;
}
const words = (k: string) => FIGURES[k]!.text;
const punch = D06_PRESET.operation as PunchOperation;
const press = () => {
  const d = solved(D06_PRESET);
  return { d, punchS: d.operationTimeS.valueSI!, cycleS: d.cycleTimeS.valueSI! };
};

/** The time line of one cycle with its energy bars. */
function CycleDrawing({ label, hidden, hiddenText }: { label: string; hidden?: readonly string[]; hiddenText?: string }) {
  const { punchS, cycleS } = press(), bars = energyBars(D06_PRESET)!;
  return <>
    <CycleLine punchS={punchS} cycleS={cycleS} label={label} />
    <EnergyBars bars={bars.bars} maxJ={bars.maxJ} {...(hidden ? { hidden } : {})} {...(hiddenText ? { hiddenText } : {})} />
  </>;
}
/** The Overview's figure: the two shares stay hidden until the learner has guessed, which is done in the Experiment. The Overview prints the title, so there is no caption. */
function CycleHidden() {
  return <figure className="gear-figure" data-figure="cycle">
    <CycleDrawing label={words('cycle')} hidden={['motor', 'flywheel']} hiddenText="hidden until your guess in the Experiment" />
  </figure>;
}
function CycleAgain() {
  return <Fig k="cycle-again"><CycleDrawing label={words('cycle-again')} /></Fig>;
}

function PunchFigure() {
  return <Fig k="punch"><PunchSection holeMm={punch.holeDiameterM * 1000} thicknessMm={punch.plateThicknessM * 1000} label={words('punch')} /></Fig>;
}
function ForceFigure() {
  const { d } = press();
  return <Fig k="force-travel"><ForceChart forceKN={d.largestForceN.valueSI! / 1000} travelMm={punch.plateThicknessM * 1000} summary={words('force-travel')} /></Fig>;
}

/** The exact values of a press at the turns of its flywheel, to stand closed under a plot. */
const numbers = (caption: string, p: D06Params) => ({ caption, columns: TABLE_HEAD, rows: tableRows(p) });
/** The one value of the plots the columns leave out. Short, so that it can be read above a table that scrolls on a phone. */
const motorTorque = (p: D06Params) => `Motor torque ${sig(solved(p).motorTorqueNm.valueSI!)} N·m, steady`;

/** The press on the flywheel shaft, with the flywheel that keeps it within 10 %: torque, stored energy and, against time, the speed. */
function PlotsFigure() {
  const p = { ...D06_PRESET, inertiaKgM2: tenPercentInertia() };
  const angle = anglePlot(p)!, speed = speedPlot(p)!;
  return <Fig k="press-plots" note="The last plot has time on its axis, not angle.">
    <AlignedPlots plots={[
      { key: 'torque', y: angle.torqueRange, height: 190, node: <TorqueChart plot={angle} summary={words('press-plots')} /> },
      { key: 'energy', y: angle.energyRange, height: 180, node: <EnergyChart plot={angle} /> },
    ]} />
    <SpeedChart plot={speed} table={numbers(motorTorque(p), p)} />
    <SpeedNote plot={speed} />
  </Fig>;
}

/** The same share of the time line and of the angle axis. */
function ShareFigure() {
  const { punchS, cycleS } = press();
  return <Fig k="cycle-share">
    <CycleLine punchS={punchS} cycleS={cycleS} label={words('cycle-share')} />
    <TorqueChart plot={anglePlot(D06_PRESET)!} table={numbers(motorTorque(D06_PRESET), D06_PRESET)} />
  </Fig>;
}

/** A motor too small, hole by hole, and a flywheel too light, inside one punch. */
function FailuresFigure() {
  const slow = slowdownPlot(paramsOf({ ...PRESETS[1], motorW: WEAK_MOTOR_W }))!, stall = speedPlot(stallParams())!;
  return <Fig k="two-failures">
    <p className="d06-note">A motor too small:</p>
    <SlowdownChart plot={slow} summary={words('two-failures')} table={{ caption: 'The motor too small, in numbers', columns: ['Hole', 'Speed at its start (rev/min)'], rows: slow.starts.map(([hole, v]) => [String(hole), fig(v, 1)]) }} />
    <p className="d06-note">A flywheel too light:</p>
    <SpeedChart plot={stall} table={numbers('The flywheel too light, in numbers', stallParams())} />
    <SpeedNote plot={stall} />
  </Fig>;
}

const drawings: Readonly<Record<string, ReactNode>> = {
  [lesson.overview.figure]: <CycleHidden />, punch: <PunchFigure />, 'force-travel': <ForceFigure />, 'cycle-again': <CycleAgain />,
  'press-plots': <PlotsFigure />, 'cycle-share': <ShareFigure />, 'two-failures': <FailuresFigure />,
};
/** The slot of a practice problem or a question: its hints. */
export const slotOf = (id: string): string => `slot-${id}`;
/** The figures by the keys of lesson.ts and content.ts, and the slot of every practice problem and question. */
export const figures: Readonly<Record<string, ReactNode>> = {
  ...drawings,
  ...Object.fromEntries(practice.map((p) => [slotOf(p.id), <Hints key={p.id} lines={HINTS[p.id]!} />])),
  ...Object.fromEntries(items.map((p) => [slotOf(p.id), <Hints key={p.id} lines={HINTS[p.id]!} afterWrong solution={p.methods![0]!.steps} />])),
};

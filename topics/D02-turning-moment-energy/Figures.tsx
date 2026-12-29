// The drawings and plots of the written pages of D02 (figure briefs of the manuscript) and the hints of the problems. All drawings are original.
// Every value comes from model.ts through view.ts and content.ts.
import { useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { LinePlot } from '../../src/shared/charts/LinePlot';
import { PlotTable } from '../../src/shared/charts/PlotTable';
import { DEG } from '../../src/shared/learning/authoring';
import { Button } from '../../src/shared/ui/Button';
import { CASES, HINTS, items, practice } from './content';
import { Hints } from './Hints';
import { LedgerSheet } from './LedgerSheet';
import { FIGURES, lesson } from './lesson';
import { AlignedPlots, EnergyChart, EnergyNote, LedgerChart, NetChart, SIDE_FILLS, TorqueChart } from './Plots';
import { EngineDrawing } from './Rig';
import {
  CROSSING_HEAD, HIGH_LOAD_NM, LEDGER, LEDGER_HEAD, PRESET, crossingRows, energyPlot, ledgerRows, ledgerView, netPoints, plain, rangeOf, readingAt, runOf, sig, solve, torquePlot,
} from './view';
import type { TorquePlot } from './view';
import type { D02CurveRun } from './model';

function Fig({ k, note, children }: { k: string; note?: ReactNode; children: ReactNode }) {
  return <figure className="gear-figure" data-figure={k}>{children}<figcaption>{FIGURES[k]!.title}.{note ? <> {note}</> : null}</figcaption></figure>;
}
const words = (k: string) => FIGURES[k]!.text;
const xOf = (plot: TorquePlot, step = 30) => ({ name: plot.xLabel, min: 0, max: plot.spanDeg, step });
const pointsOf = (plot: TorquePlot) => plot.torque.map((p) => [p.deg, p.value] as const);

/** The exact values at the crossings, to stand closed under a stored-energy plot. */
const crossingsOf = (run: D02CurveRun) => ({ caption: 'Where the curve crosses the load', columns: CROSSING_HEAD, rows: crossingRows(run) });

/** The Overview's figure: the upper plot alone, until the learner has made a guess in the Experiment. The words for its two areas say only
    where the curve lies, because what happens to the energy there answers that guess. */
function PairHidden() {
  const plot = torquePlot(runOf(PRESET));
  // The Overview prints the figure's title above it, so there is no caption here.
  return <figure className="gear-figure" data-figure="energy-pair">
    <TorqueChart plot={plot} fills={SIDE_FILLS} summary={words('energy-pair')} />
    <p className="d02-hidden">The stored-energy plot is hidden until your guess in the Experiment.</p>
  </figure>;
}

/** The area under the whole curve, down to zero, with the mean. */
function TorqueFigure() {
  const run = runOf(PRESET), plot = torquePlot(run), points = pointsOf(plot);
  return <Fig k="torque">
    <LinePlot height={240} summary={words('torque')} x={xOf(plot)} y={{ name: 'Torque', unit: 'N·m', ...plot.y }} series={[{ name: 'Engine torque', points }]}
      areas={[{ points, level: 0, above: 'work per turn' }]} lines={[{ axis: 'y', at: run.meanTorqueNm, label: 'mean' }]} />
  </Fig>;
}
function TorqueLoadFigure() {
  return <Fig k="torque-load"><TorqueChart plot={torquePlot(runOf(PRESET))} summary={words('torque-load')} /></Fig>;
}

/** The torque above and the stored energy below, with the crossings and, for the second figure, the two ends of the fluctuation. */
function PairFigure({ k, bracket }: { k: 'pair-crossings' | 'pair-bracket'; bracket: boolean }) {
  const run = runOf(PRESET), torque = torquePlot(run), energy = energyPlot(run);
  return <Fig k={k}>
    <AlignedPlots plots={[
      { key: 'torque', y: torque.y, height: 220, node: <TorqueChart plot={torque} crossingsDeg={energy.markers.map((m) => m.deg)} height={220} /> },
      { key: 'energy', y: energy.y, height: 220, node: <EnergyChart plot={energy} bracket={bracket} summary={words(k)} height={220} table={crossingsOf(run)} /> },
    ]} />
    {bracket ? <EnergyNote plot={energy} /> : null}
  </Fig>;
}

function LedgerFigure() {
  const view = ledgerView();
  return <Fig k="ledger" note="The line is the running total.">
    <LedgerChart curve={LEDGER} added={view.count} summary={words('ledger')} />
    <PlotTable caption="Areas and running totals" columns={LEDGER_HEAD} rows={ledgerRows(view)} />
    <p className="d02-note">{view.scaleText}.</p>
  </Fig>;
}

function NeverMetFigure() {
  const run = runOf({ ...PRESET, loadNm: HIGH_LOAD_NM }), turns = energyPlot(run, { turns: 2 });
  return <Fig k="never-met" note="The stored energy is drawn over two turns.">
    <TorqueChart plot={torquePlot(run)} height={220} />
    <EnergyChart plot={turns} endLabel="after two turns" summary={words('never-met')} height={220} />
  </Fig>;
}

function EngineFigure() {
  const run = runOf({ ...PRESET, curve: 'engine' }), plot: TorquePlot = { ...torquePlot(run), loadLabel: 'mean torque' };
  return <Fig k="engine" note={`The dashed line is the mean torque, ${sig(run.meanTorqueNm)} N·m. The engine is drawn at a crank angle of 60°.`}>
    <EngineDrawing thetaDeg={60} label="The engine rig from the side: the crank at 60°, the rod, and the piston in its horizontal cylinder." />
    <TorqueChart plot={plot} fills={['above the mean', 'below the mean']} summary={words('engine')} />
  </Fig>;
}

/** A straight-line curve with its corners, the areas down to zero marked plus and minus. */
function CornersFigure() {
  const plot = torquePlot(solve(CASES.P001), { load: false }), points = pointsOf(plot);
  return <Fig k="corners">
    <LinePlot height={240} summary={words('corners')} x={xOf(plot)} y={{ name: 'Torque', unit: 'N·m', ...plot.y }}
      series={[{ name: 'Engine torque', points, dots: plot.corners.map((p) => [p.deg, p.value] as const) }]} areas={[{ points, level: 0, above: '+ work done', below: '− work taken back' }]} />
  </Fig>;
}

/** Engine and load both change: the two curves, the gap between them on its own axis, and the stored energy. */
function EngineLoadFigure() {
  const run = solve(CASES.P003), torque = torquePlot(run), net = netPoints(run), netY = rangeOf(net.map((p) => p.value)), energy = energyPlot(run);
  return <Fig k="engine-load" note="The middle plot is the gap between the two curves, torque less load.">
    <AlignedPlots plots={[
      { key: 'torque', y: torque.y, height: 220, node: <TorqueChart plot={torque} height={220} /> },
      { key: 'net', y: netY, height: 220, node: <NetChart values={net} y={netY} like={torque} height={220} summary={`The engine torque less the load torque, in newton metres, against crank angle. It is zero at ${run.crossingsRad.map((a) => sig(a / DEG) + '°').join(', ')}.`} /> },
      { key: 'energy', y: energy.y, height: 220, node: <EnergyChart plot={energy} bracket={false} summary={words('engine-load')} height={220} table={crossingsOf(run)} /> },
    ]} />
    <EnergyNote plot={{ ...energy, bracket: null }} />
  </Fig>;
}

function TwoTurnsFigure() {
  return <Fig k="two-turns"><TorqueChart plot={torquePlot(solve(CASES.P102), { load: false })} stepDeg={180} summary={words('two-turns')} /></Fig>;
}

/** Puts a value into an input of the card around the figure, the way typing would. */
function answerWith(from: HTMLElement | null, id: string, value: string): void {
  const input = from?.closest('article')?.querySelector<HTMLInputElement>(`#${id}`);
  if (!input) return;
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(input, value);
  input.dispatchEvent(new Event('input', { bubbles: true }));
}

/** A marker that the learner moves along the curve (by slider or keys) and can hand to the answer box. No load line is drawn. */
function MarkFigure() {
  const run = solve(CASES.P104), plot = torquePlot(run, { load: false }), points = pointsOf(plot);
  const [deg, setDeg] = useState(0), box = useRef<HTMLDivElement>(null), torque = readingAt(run, deg).torqueNm;
  const at = `${plain(deg)}°, where the torque is ${sig(torque)} N·m`;
  return <div ref={box}><Fig k="mark">
    <LinePlot testId="d02-mark" height={240} summary={`${words('mark')} The marker is at ${at}.`} x={xOf(plot)} y={{ name: 'Torque', unit: 'N·m', ...plot.y }}
      series={[{ name: 'Engine torque', points, dots: plot.corners.map((p) => [p.deg, p.value] as const) }]}
      cursor={{ x: deg, ys: [torque], onMove: setDeg, step: 0.5, label: 'Marker: crank angle', text: at }} />
    <div className="d02-row">
      <Button onClick={() => answerWith(box.current, 'D02-P104-angle', String(deg))} data-testid="d02-mark-use">Use {plain(deg)}° as my answer</Button>
      <span role="status">Marker at {at}.</span>
    </div>
  </Fig></div>;
}

function StoredEnergyFigure() {
  return <Fig k="stored-energy"><EnergyChart plot={energyPlot(solve(CASES.P108))} crossings={false} bracket={false} summary={words('stored-energy')} /></Fig>;
}

const drawings: Readonly<Record<string, ReactNode>> = {
  [lesson.overview.figure]: <PairHidden />, torque: <TorqueFigure />, 'torque-load': <TorqueLoadFigure />,
  'pair-crossings': <PairFigure k="pair-crossings" bracket={false} />, 'pair-bracket': <PairFigure k="pair-bracket" bracket />,
  ledger: <LedgerFigure />, 'never-met': <NeverMetFigure />, engine: <EngineFigure />, corners: <CornersFigure />, 'engine-load': <EngineLoadFigure />,
  'two-turns': <TwoTurnsFigure />, mark: <MarkFigure />, 'stored-energy': <StoredEnergyFigure />,
};
/** A practice problem or a question on a printed diagram gets the table of running totals to fill in. */
const sheetOf = (id: string): ReactNode => {
  const curve = CASES[id.slice(4) as keyof typeof CASES].curve;
  return curve.kind === 'areas' ? <LedgerSheet id={id} curve={curve} /> : null;
};
/** The slot of a practice problem or a question: its drawing or table, if it has one, and then its hints. */
export const slotOf = (id: string): string => `slot-${id}`;
/** The figures by the keys of lesson.ts and content.ts, and the slot of every practice problem and question. */
export const figures: Readonly<Record<string, ReactNode>> = {
  ...drawings,
  ...Object.fromEntries(practice.map((p) => [slotOf(p.id), <div key={p.id} className="d02-slot">{sheetOf(p.id)}<Hints lines={HINTS[p.id]!} /></div>])),
  ...Object.fromEntries(items.map((p) => [slotOf(p.id), <div key={p.id} className="d02-slot">{p.figure ? drawings[p.figure] : sheetOf(p.id)}<Hints lines={HINTS[p.id]!} afterWrong solution={p.methods![0]!.steps} /></div>])),
};

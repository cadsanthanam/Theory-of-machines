// The drawings of the written pages of D04 (figure briefs of the manuscript), the plots and tables that some problems ask the learner to read,
// and the hints. Every curve, table and number comes from model.ts through view.ts and content.ts.
import type { ReactNode } from 'react';
import { PlotTable } from '../../src/shared/charts/PlotTable';
import { HINTS, WAVES_THREE, items, numbers, solved } from './content';
import { Hints } from './Hints';
import { FIGURES, lesson } from './lesson';
import type { D04Run } from './model';
import { SwingBars, TorquePlot, ValuesTable, rangeFor } from './Plots';
import { CYCLE_2, curve, delayed, delaysDeg, evenSumText, ordered, params, runOf, wavesText, whole } from './view';

const words = (k: string) => FIGURES[k]!.text;
function Fig({ k, children }: { k: string; children: ReactNode }) {
  return <figure className="gear-figure" data-figure={k}>{children}<figcaption>{FIGURES[k]!.title}.{FIGURES[k]!.note ? <> {FIGURES[k]!.note}</> : null}</figcaption></figure>;
}
const two = runOf(params(2)), close = runOf(params(2, delayed(0, 180)));
const orderA = runOf(params(4, ordered(1, 3, 4, 2))), orderB = runOf(params(4, ordered(1, 2, 4, 3)));
const oneWave = runOf(params(1, { kind: 'even' }, WAVES_THREE, CYCLE_2)), threeWaves = runOf(params(3, { kind: 'even' }, WAVES_THREE, CYCLE_2));
const waveRange = rangeFor([...curve(oneWave).map((p) => p.torqueNm), ...curve(threeWaves).map((p) => p.torqueNm)]);

const TwoFigure = () => <Fig k="two-cylinders"><TorquePlot run={two} cursorDeg={90} summary={words('two-cylinders')} /></Fig>;
const OrderFigure = () => <Fig k="order">
  <PlotTable caption="Firing delays by cylinder for two firing orders: the same sum"
    columns={['Cylinder', 'Order 1-3-4-2', 'Order 1-2-4-3']}
    rows={delaysDeg(orderA).map((d, i) => [String(i + 1), `${whole(d)}°`, `${whole(delaysDeg(orderB)[i]!)}°`])} />
  <TorquePlot run={orderA} summary={words('order')} height={240} />
</Fig>;
const TimingFigure = () => <Fig k="timing"><TorquePlot run={close} summary={words('timing')} height={240} /></Fig>;
const BarsFigure = () => <Fig k="bars"><SwingBars runs={numbers.groups} /></Fig>;
const WavesFigure = () => <Fig k="waves">
  <p className="d04-note">One cylinder: {wavesText(WAVES_THREE)} N·m.</p>
  <TorquePlot run={oneWave} y={waveRange} shade={false} summary="One cylinder: a curve with waves that repeat once, twice, three and six times a cycle." height={220} />
  <p className="d04-note">Three cylinders 120° apart: {evenSumText(WAVES_THREE, 3)} N·m.</p>
  <TorquePlot run={threeWaves} y={waveRange} shade={false} summary={words('waves')} height={220} />
</Fig>;

/** The plot and the table a problem asks the learner to read, closed until opened. */
function Read({ name, run }: { name: string; run: D04Run }) {
  return <details className="d04-read"><summary>Plot and table: {name}</summary>
    <TorquePlot run={run} shade={false} summary={`Torque of the shaft for ${name}.`} height={240} />
    <ValuesTable run={run} parts={false} caption={`Values for ${name}: the sum and the stored energy`} />
  </details>;
}
const READS: Readonly<Record<string, readonly (readonly [string, D04Run])[]>> = {
  'D04-P005': [['one cylinder', numbers.w3one], ['three cylinders', numbers.w3]],
  'D04-P006': [['one cylinder of the practice problem', numbers.p3one]],
  'D04-P007': numbers.groups.map((r) => [`${r.params.cylinders} cylinder${r.params.cylinders === 1 ? '' : 's'}`, r] as const),
  'D04-P008': [['one rig', numbers.rig], ['two rigs', numbers.rigs]],
  'D04-P105': [['three cylinders', numbers.itemThree]],
  'D04-P108': [['four cylinders 90° apart', numbers.itemNinety], ['four cylinders 180° apart', numbers.itemSpread]],
};

const placed = [...solved, ...items].filter((p) => p.figure);
/** The figures by the keys of lesson.ts and content.ts. A problem shows the plots it asks to be read, then its hints. */
export const figures: Readonly<Record<string, ReactNode>> = {
  [lesson.overview.figure]: <TwoFigure />, order: <OrderFigure />, timing: <TimingFigure />, bars: <BarsFigure />, waves: <WavesFigure />,
  ...Object.fromEntries(placed.map((p) => [p.figure!, <>
    {(READS[p.id] ?? []).map(([name, run]) => <Read key={name} name={name} run={run} />)}
    {HINTS[p.id] ? <Hints key={p.id} lines={HINTS[p.id]!} /> : null}
  </>])),
};

// The running-total table that the learner fills in, under the bars of a diagram's areas (topic SSOT 1.3 and 4), for a problem card of the
// shared Solved-problems and Assessment pages (the card shows this in its figure place). The line draws what has been typed. Nothing in the table
// is marked, and it shows neither the model's totals nor the joules in one mm², which are what the problem and its hints are about.
import { useState } from 'react';
import { LinePlot } from '../../src/shared/charts/LinePlot';
import type { PlotArea, PlotPoint } from '../../src/shared/charts/LinePlot';
import type { AreasCurve } from './model';
import { filledLedger, scaleSteps, signedPlain } from './view';

/** What has been typed, by problem, for the visit, as the cards keep their answers (master U8). */
const typed = new Map<string, readonly string[]>();
/** Forget every table of this visit (tests). */
export function resetLedgerSheets(): void { typed.clear(); }

export function LedgerSheet({ id, curve }: { id: string; curve: AreasCurve }) {
  const [texts, setTexts] = useState<readonly string[]>(() => typed.get(id) ?? curve.signedAreasMm2.map(() => ''));
  const plot = filledLedger(curve, texts);
  const put = (i: number, value: string) => {
    const next = texts.map((t, k) => (k === i ? value : t));
    typed.set(id, next);
    setTexts(next);
  };
  return <div className="d02-sheet" data-testid="d02-sheet">
    <LinePlot height={220} summary={plot.alt} x={{ name: 'Area number', min: plot.x.min, max: plot.x.max, step: 1 }} y={{ name: 'Area and running total', unit: 'mm²', ...plot.y }}
      series={[{ name: 'Your running total', points: plot.steps.map((p): PlotPoint | null => (p ? [p[0], p[1]] : null)) }]}
      areas={plot.bars.map((b): PlotArea => ({ points: [[b.fromX, b.areaMm2], [b.toX, b.areaMm2]], level: 0 }))} />
    <table className="plot-table">
      <caption>Your running total: start at 0 and add one area at a time</caption>
      <thead><tr><th scope="col">Area number</th><th scope="col">Area (mm²)</th><th scope="col">Running total (mm²)</th></tr></thead>
      <tbody>{curve.signedAreasMm2.map((area, i) => <tr key={i}>
        <th scope="row">{i + 1}</th>
        <td>{signedPlain(area)}</td>
        <td><input type="text" inputMode="text" autoComplete="off" spellCheck={false} aria-label={`Running total after area ${i + 1}, mm²`} id={`${id}-total-${i + 1}`} value={texts[i]} onChange={(e) => put(i, e.target.value)} /></td>
      </tr>)}</tbody>
    </table>
    <p className="d02-note">{scaleSteps(curve)}, in joules. The line draws what you type; this table is not marked.</p>
  </div>;
}

// The controls of Explore (topic SSOT 2.2): the number of cylinders, the curve of each, how they fire, and a run kept for comparison.
// The model judges every entry; this file only holds what was typed and shows the model's sentence when it refuses.
import { useId } from 'react';
import { NumberControl } from '../../src/shared/gears/NumberControl';
import { Button } from '../../src/shared/ui/Button';
import { CURVES, EXPLORE_COUNTS, degOf, evenDelays, shaftOf, shaftParams } from './view';
import type { FiringKind, Shaft, ShaftCurve } from './view';

const FIRING: readonly (readonly [FiringKind, string])[] = [['even', 'Evenly spaced'], ['order', 'In a firing order'], ['delays', 'A delay for each cylinder']];

export function Explore({ shaft, onShaft, kept, onKeep }: { shaft: Shaft; onShaft: (next: Shaft) => void; kept: boolean; onKeep: () => void }) {
  const answer = shaftParams(shaft), span = Math.round(degOf(CURVES[shaft.curve].cycleSpanRad));
  const refused = 'message' in answer ? answer : undefined, messageId = useId();
  return <fieldset className="d04-shaft" data-testid="d04-shaft">
    <legend>Explore: set the shaft yourself</legend>
    <div className="d04-picks">
      <label>Cylinders on the shaft<select value={shaft.cylinders} onChange={(e) => onShaft(shaftOf(shaft.curve, Number(e.target.value), shaft.kind))}>{EXPLORE_COUNTS.map((n) => <option key={n} value={n}>{n}</option>)}</select></label>
      <label>Curve of each cylinder<select value={shaft.curve} onChange={(e) => onShaft(shaftOf(e.target.value as ShaftCurve, shaft.cylinders, shaft.kind))}>{Object.entries(CURVES).map(([k, c]) => <option key={k} value={k}>{c.label}</option>)}</select></label>
      <label>How they fire<select value={shaft.kind} onChange={(e) => onShaft({ ...shaft, kind: e.target.value as FiringKind, delayTexts: evenDelays(shaft.cylinders, CURVES[shaft.curve].cycleSpanRad) })}>{FIRING.map(([k, text]) => <option key={k} value={k}>{text}</option>)}</select></label>
    </div>
    <p className="vel-note">{CURVES[shaft.curve].says}</p>
    {shaft.kind === 'order' ? <label className="d04-order">Firing order, for example 1-3-4-2
      <input type="text" inputMode="numeric" autoComplete="off" value={shaft.orderText} onChange={(e) => onShaft({ ...shaft, orderText: e.target.value })} data-testid="d04-order"
        aria-invalid={refused?.field === 'firing.order' ? true : undefined} aria-describedby={refused?.field === 'firing.order' ? messageId : undefined} /></label> : null}
    {shaft.kind === 'delays' ? <div className="d04-delays">{shaft.delayTexts.map((text, i) =>
      <NumberControl key={i} label={`Firing delay of cylinder ${i + 1}`} unit="°" min={0} max={span - 10} step={10} testId={`d04-x-delay-${i}`} text={text}
        error={refused?.field === `firing.delaysRad.${i}` ? refused.message : undefined}
        onText={(t) => onShaft({ ...shaft, delayTexts: shaft.delayTexts.map((old, k) => (k === i ? t : old)) })} />)}</div> : null}
    {refused ? <p id={messageId} className="d04-invalid" role="alert" data-testid="d04-shaft-invalid">{refused.message} The plots and the numbers still show the previous values.</p> : null}
    <Button onClick={onKeep} aria-pressed={kept} data-testid="d04-keep">{kept ? 'Stop comparing' : 'Keep this run to compare'}</Button>
  </fieldset>;
}

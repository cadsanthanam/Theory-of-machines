// What an arrow diagram of D09 says to a reader who cannot see it. The arrows, their angles and arms and whether they close come from
// view.ts, which takes them from model.ts.
import type { Order, Params } from './model';
import { fig, terms, trimmed } from './view';
import type { ArrowDiagram } from './view';

/** A cylinder on the middle plane has no arm, so the couple diagram has no arrow for it. */
export function noArmNote(params: Params, order: Order): string {
  const none = terms(params, order).filter((t) => Math.abs(t.zMm) < 1e-9).map((t) => t.number);
  return none.length ? ` Cylinder ${none.join(' and ')} is at the middle, so its arm is zero and it has no arrow.` : '';
}

export function diagramWords(diagram: ArrowDiagram, params: Params, order: Order, arms = false): string {
  const arrows = terms(params, order).map((t) => `cylinder ${t.number} at ${fig(t.angleDeg, 0)}°${arms ? ` times its arm ${trimmed(t.zMm, 1)} mm` : ''}`);
  const end = diagram.closedMarker ? 'They close.' : `They do not close; the dashed ${diagram.sum!.label.replace('sum: ', 'sum is ')}.`;
  return `${diagram.title}: arrows head to tail, ${arrows.join(', ')}. ${end}`;
}

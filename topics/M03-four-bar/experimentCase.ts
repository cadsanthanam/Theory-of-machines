// M03 Experiment case: which length set and which fixed link the 2D Experiment shows. One page session, above the route-switched views,
// so the Plant station can hand its frame over to the Experiment (chapter SSOT N6, audit A-19) and the Experiment keeps its case when
// the learner opens another section and comes back. No React and no rendering here. Nothing is saved: a reload starts again.
import { createStore } from '../../src/shared/plant/store';
import type { Store } from '../../src/shared/plant/store';
import { BEAM_MM, FRAME_MM, ROD_MM, START_CRANK } from './station';

// Link lengths in cyclic order L1..L4. Chapter SSOT M03: 30, 60, 70, 80 mm (Grashof) and 40, 50, 60, 80 mm (not Grashof).
// The notes do not fix the cyclic order; this order is a proposal (chapter SSOT OI-02) and is stated in More.
export const lengthSets = [
  { id: 'grashof', label: '30, 60, 70 and 80 mm: a link can turn fully', mm: [30, 60, 70, 80] },
  { id: 'rocking', label: '40, 50, 60 and 80 mm: no link can turn fully', mm: [40, 50, 60, 80] }
] as const;
export type LengthSetId = (typeof lengthSets)[number]['id'];

export interface ExperimentCase { readonly setId: LengthSetId; readonly ground: number }
/** The case a direct visit opens on: the first length set with the 60 mm link fixed. */
export const startCase: ExperimentCase = { setId: 'grashof', ground: 2 };
export type ExperimentStore = Store<ExperimentCase>;
export const experimentSession: ExperimentStore = createStore<ExperimentCase>(startCase);
export const resetExperimentCase = (): void => experimentSession.set({ ...startCase });

/** The Experiment case that is the station's engine at its start crank: the same four lengths in the same order, with the station's frame as the fixed link.
 * Undefined if the station's lengths were ever changed to a set the Experiment does not have (then the link opens the Experiment as it stands). */
export function stationCase(): ExperimentCase | undefined {
  const engine = [START_CRANK, ROD_MM, BEAM_MM, FRAME_MM];
  const set = lengthSets.find(s => s.mm.every((l, i) => l === engine[i]));
  return set ? { setId: set.id, ground: engine.indexOf(FRAME_MM) + 1 } : undefined;
}
/** Called by the station's "Open the 2D experiment" link: the Experiment then opens on the station's fixed link. */
export function openOnStationFrame(): void {
  const next = stationCase();
  if (next) experimentSession.set(next);
}

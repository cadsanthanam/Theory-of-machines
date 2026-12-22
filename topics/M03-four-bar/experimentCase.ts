// M03 Experiment case: which length set and which fixed link the 2D Experiment opens on. The opening case is named by the route, never by
// memory: a plain visit opens on the Experiment's own case, and the Plant station's link carries a subsection id (master U1: a validated
// `sub=<id>` on one of the six routes, no new route) that opens it on the station's linkage (chapter SSOT N6, audit A-19). Because the case
// is in the address, a reload, a bookmark and a new tab all open the same case, and every other way into the Experiment opens the plain one.
// The learner's own choices after that are the Experiment's own state and start again each time it is opened. No React and no rendering here.
import { BEAM_MM, FRAME_MM, ROD_MM, START_CRANK } from './station';

// Link lengths in cyclic order L1..L4. Chapter SSOT M03: 30, 60, 70, 80 mm (Grashof) and 40, 50, 60, 80 mm (not Grashof).
// The notes do not fix the cyclic order; this order is a proposal (chapter SSOT OI-02) and is stated in More.
export const lengthSets = [
  { id: 'grashof', label: '30, 60, 70 and 80 mm: a link can turn fully', mm: [30, 60, 70, 80] },
  { id: 'rocking', label: '40, 50, 60 and 80 mm: no link can turn fully', mm: [40, 50, 60, 80] }
] as const;
export type LengthSetId = (typeof lengthSets)[number]['id'];

export interface ExperimentCase { readonly setId: LengthSetId; readonly ground: number }
/** The case a plain visit opens on: the first length set with the 60 mm link fixed. */
export const startCase: ExperimentCase = { setId: 'grashof', ground: 2 };

/** The Experiment case that is the station's engine at its start crank: the same four lengths in the same order, with the station's frame as the fixed link.
 * Undefined if the station's lengths were ever changed to a set the Experiment does not have (then the link opens the Experiment as it stands). */
export function stationCase(): ExperimentCase | undefined {
  const engine = [START_CRANK, ROD_MM, BEAM_MM, FRAME_MM];
  const set = lengthSets.find(s => s.mm.every((l, i) => l === engine[i]));
  return set ? { setId: set.id, ground: engine.indexOf(FRAME_MM) + 1 } : undefined;
}

/** Subsection id on the Experiment route for "the beam engine's linkage" (topic SSOT section 2B, draft). `plant` is the Plant visit's own id and is never used here. */
export const STATION_SUB = 'beam-engine';
const EXPERIMENT_PATH = '/lab/M03/experiment';
/** Where the station's "Open the 2D experiment" link goes. */
export const stationExperimentPath = (): string => (stationCase() ? `${EXPERIMENT_PATH}?sub=${STATION_SUB}` : EXPERIMENT_PATH);
/** The opening case for the `sub` value of the address. Only the one known id changes the case; anything else opens the plain case. */
export const caseFor = (sub: string | null): ExperimentCase => (sub === STATION_SUB ? stationCase() ?? startCase : startCase);

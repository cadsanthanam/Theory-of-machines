// M03 Experiment case: which length set and which fixed link the 2D Experiment opens on. The opening case is named by the route, never by
// memory: a plain visit opens on the Experiment's own case, and the Plant station's link carries a named case (`?case=beam-engine` on the
// Experiment route; owner decision of 22 December 2026, master U1; no new route) that opens it on the station's linkage (chapter SSOT N6,
// audit A-19). Because the case is in the address, a reload, a bookmark and a new tab all open the same case, and every other way into the
// Experiment opens the plain one. A `case` value this Experiment does not know opens the plain case and says so (master U1: the default
// valid case with an explicit diagnostic, nothing applied in part). `sub` is not read here: `sub=plant` is the Plant visit, served by the
// application before this lesson is shown. The learner's own choices after that are the Experiment's own state and start again each time it
// is opened. No React and no rendering here.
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

/** The address parameter that names a case on the Experiment route (master U1), and this Experiment's one named case: the beam engine's linkage
 * (topic SSOT section 2B). Shared pages use the same parameter with a problem's id (`M03-P…` would be this topic's); those are not cases of
 * this Experiment, share no value with this one, and are treated here like any other unknown value. */
export const CASE_PARAM = 'case';
export const STATION_CASE = 'beam-engine';
const EXPERIMENT_PATH = '/lab/M03/experiment';
/** Where the station's "Open the 2D experiment" link goes: the full hand-over path. The parameter name is written here and nowhere else. */
export const stationExperimentPath = (): string => (stationCase() ? `${EXPERIMENT_PATH}?${CASE_PARAM}=${STATION_CASE}` : EXPERIMENT_PATH);

export interface Opening { readonly start: ExperimentCase; /** True when the address names a case this Experiment does not have. */ readonly unknown: boolean }
/** The opening for the address's `case` value (null when the address has none). The one known id opens the station's case; no value opens
 * the plain case; any other value, an empty one included, opens the plain case and is reported as unknown. The id is matched whole and exactly. */
export function openingFor(id: string | null): Opening {
  if (id === null) return { start: startCase, unknown: false };
  const station = id === STATION_CASE ? stationCase() : undefined;
  return station ? { start: station, unknown: false } : { start: startCase, unknown: true };
}
/** The case alone, for callers that do not show the diagnostic. */
export const caseFor = (id: string | null): ExperimentCase => openingFor(id).start;

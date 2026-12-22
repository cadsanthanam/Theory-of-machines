// M03 Experiment case: which length set and which fixed link the 2D Experiment opens on. The opening case is named by the route, never by
// memory: a plain visit opens on the Experiment's own case, and the Plant station's link carries the case in the address (chapter SSOT N6,
// audit A-19), so a reload, a bookmark and a new tab all open the same case and every other way into the Experiment opens the plain one.
//
// The address carries master U1's share-case envelope: `?case=<base64url of UTF-8 JSON>` on the Experiment route (owner decision of
// 22 December 2026; no new route). Master names no schema for the envelope, so it is the one versioned parameter record master does define,
// the S2 snapshot, with this topic's own input schema (topic SSOT 2.1 and 2.2: lengths in metres on the whole-millimetre grid). Every field
// is checked, unknown and missing keys and other versions are refused, and the value is capped at 2048 characters (master E1). A payload
// that fails any check opens the plain case and says so; nothing from it is applied (master U1). A valid payload must also be a case this
// Experiment can show: one of its length sets, a fixed link, and the input, branch and coupler point the Experiment itself uses.
// `sub` is not read here: `sub=plant` is the Plant visit, served by the application before this lesson is shown.
// The learner's own choices after opening are the Experiment's own state and start again each time it is opened. No React and no rendering here.
import { canonicalJson } from '../../src/shared/scientific-run';
import { validateInput } from './model';
import type { FourBarInput } from './model';
import { BEAM_MM, FRAME_MM, ROD_MM, START_CRANK } from './station';

// Link lengths in cyclic order L1..L4. Chapter SSOT M03: 30, 60, 70, 80 mm (Grashof) and 40, 50, 60, 80 mm (not Grashof);
// change point 40, 60, 60, 80 mm (40 + 80 = 60 + 60; no source, working convention C1-11 of 22 December 2026, for faculty review).
// The notes do not fix the cyclic order; this order is a proposal (chapter SSOT OI-02) and is stated in More.
export const lengthSets = [
  { id: 'grashof', label: '30, 60, 70 and 80 mm: a link can turn fully', mm: [30, 60, 70, 80] },
  { id: 'rocking', label: '40, 50, 60 and 80 mm: no link can turn fully', mm: [40, 50, 60, 80] },
  { id: 'change', label: '40, 60, 60 and 80 mm: all four links can line up', mm: [40, 60, 60, 80] }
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

/** A link of a set as the fixed-link choice names it. Two links of one length are told apart by the link before or after them in the loop. */
export function linkName(mm: readonly number[], i: number): string {
  const l = mm[i]!;
  if (mm.indexOf(l) === mm.lastIndexOf(l)) return `${l} mm`;
  const before = mm[(i + 3) % 4]!, after = mm[(i + 1) % 4]!;
  return `${l} mm, next to the ${before === l ? after : before} mm link`;
}
/** The input is the shortest link when it touches the fixed link, otherwise the next link round. */
export function inputFor(mm: readonly number[], ground: number): number {
  const wrap = (k: number) => 1 + ((((k - 1) % 4) + 4) % 4), shortest = mm.indexOf(Math.min(...mm)) + 1;
  return wrap(ground + 1) === shortest ? shortest : wrap(ground - 1) === shortest ? shortest : wrap(ground + 1);
}
/** The model input the Experiment uses for a length set and a fixed link. */
export const inputOf = (mm: readonly number[], ground: number, branch: 1 | -1 = 1): FourBarInput =>
  ({ lengthsMm: mm as [number, number, number, number], groundIndex: ground, inputIndex: inputFor(mm, ground), branch, couplerU: 0.5, couplerV: 0 });

// ---- The case envelope (master U1, E1, S2; topic SSOT 2.1, 2.2) ----
/** The address parameter that carries a case on the Experiment route (master U1). */
export const CASE_PARAM = 'case';
/** Master E1: "Case links capped at 2048 encoded parameter characters". Counted on the value of `case` as it stands in the address. */
export const CASE_CAP = 2048;
/** Identity and versions of the model the parameters belong to (topic SSOT 2.1). Any other value is refused, not migrated. */
export const CASE_IDENTITY = { topicId: 'M03', modelId: 'M03-planar-four-bar-exact', modelVersion: '1.0.0-draft', schemaVersion: 1, conventionId: 'planar-ccw-x-right-y-up' } as const;
/** Topic SSOT 2.2: the solver configuration has exactly this one key with exactly this value (pi/180). */
export const SAMPLE_STEP_RAD = 0.017453292519943295;
const SNAPSHOT_KEYS = ['topicId', 'modelId', 'modelVersion', 'schemaVersion', 'conventionId', 'parametersSI', 'solverConfig'] as const;
const PARAMETER_KEYS = ['lengthsSI', 'groundIndex', 'inputIndex', 'branch', 'couplerU', 'couplerV'] as const;

/** Why a payload was refused. For tests and for whoever reads a report; the learner sees one plain sentence, not these. */
export type CaseRefusal =
  | 'too-long' | 'not-base64url' | 'not-utf8' | 'not-json' | 'not-canonical'
  | 'wrong-shape' | 'wrong-identity' | 'unsupported-version' | 'out-of-range' | 'not-an-experiment-case';
export type Decoded = { readonly ok: true; readonly value: ExperimentCase } | { readonly ok: false; readonly refusal: CaseRefusal };
const refuse = (refusal: CaseRefusal): Decoded => ({ ok: false, refusal });

const toBase64Url = (bytes: Uint8Array): string => btoa(Array.from(bytes, b => String.fromCharCode(b)).join('')).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
/** Bytes of an unpadded base64url text, or null. Only the one spelling that encodes those bytes is accepted (no padding, no stray bits). */
function fromBase64Url(text: string): Uint8Array | null {
  if (!/^[A-Za-z0-9_-]+$/.test(text) || text.length % 4 === 1) return null;
  let binary: string;
  try { binary = atob(text.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (text.length % 4)) % 4)); } catch { return null; }
  const bytes = Uint8Array.from(binary, c => c.charCodeAt(0));
  return toBase64Url(bytes) === text ? bytes : null;
}
const plain = (v: unknown): v is Record<string, unknown> => v !== null && typeof v === 'object' && Object.getPrototypeOf(v) === Object.prototype;
const exactly = (v: unknown, keys: readonly string[]): v is Record<string, unknown> => plain(v) && Object.keys(v).length === keys.length && keys.every(k => Object.hasOwn(v, k));
const isNumber = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

/** The envelope for a case of this Experiment: base64url of the canonical JSON (master S2) of its snapshot, lengths in metres. */
export function encodeCase(c: ExperimentCase): string {
  const mm = lengthSets.find(s => s.id === c.setId)!.mm, x = inputOf(mm, c.ground);
  const snapshot = {
    ...CASE_IDENTITY,
    parametersSI: { lengthsSI: mm.map(l => l / 1000), groundIndex: x.groundIndex, inputIndex: x.inputIndex, branch: x.branch, couplerU: x.couplerU, couplerV: x.couplerV },
    solverConfig: { sampleStepRad: SAMPLE_STEP_RAD }
  };
  return toBase64Url(new TextEncoder().encode(canonicalJson(snapshot)));
}

/** Read an envelope. Every check must pass; the first that fails names the refusal, and nothing is returned from a refused payload. */
export function decodeCase(payload: string): Decoded {
  if (payload.length > CASE_CAP) return refuse('too-long');
  const bytes = fromBase64Url(payload);
  if (!bytes) return refuse('not-base64url');
  let text: string;
  try { text = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes); } catch { return refuse('not-utf8'); }
  let raw: unknown;
  try { raw = JSON.parse(text); } catch { return refuse('not-json'); }
  // One spelling per case: sorted keys, no spaces, no repeated key, no byte-order mark, plain number spelling (master S2's canonical JSON).
  let canonical: string;
  try { canonical = canonicalJson(raw); } catch { return refuse('not-canonical'); }
  if (canonical !== text) return refuse('not-canonical');

  if (!exactly(raw, SNAPSHOT_KEYS)) return refuse('wrong-shape');
  const p = raw.parametersSI, config = raw.solverConfig, lengths = plain(p) ? p.lengthsSI : undefined;
  if (typeof raw.topicId !== 'string' || typeof raw.modelId !== 'string' || typeof raw.modelVersion !== 'string' || typeof raw.conventionId !== 'string' || !isNumber(raw.schemaVersion)) return refuse('wrong-shape');
  if (!exactly(p, PARAMETER_KEYS) || !exactly(config, ['sampleStepRad'])) return refuse('wrong-shape');
  if (!Array.isArray(lengths) || lengths.length !== 4 || !lengths.every(isNumber)) return refuse('wrong-shape');
  if (![p.groundIndex, p.inputIndex, p.branch, p.couplerU, p.couplerV, config.sampleStepRad].every(isNumber)) return refuse('wrong-shape');

  if (raw.topicId !== CASE_IDENTITY.topicId || raw.modelId !== CASE_IDENTITY.modelId || raw.conventionId !== CASE_IDENTITY.conventionId) return refuse('wrong-identity');
  if (raw.schemaVersion !== CASE_IDENTITY.schemaVersion || raw.modelVersion !== CASE_IDENTITY.modelVersion) return refuse('unsupported-version');

  // Topic SSOT 2.2: a length is accepted only on the whole-millimetre grid (within 1e-9 mm), from 10 to 300 mm; the model checks the rest.
  const mm = (lengths as number[]).map(l => Math.round(l * 1000));
  if ((lengths as number[]).some((l, i) => Math.abs(l * 1000 - mm[i]!) > 1e-9)) return refuse('out-of-range');
  const x = { lengthsMm: mm, groundIndex: p.groundIndex, inputIndex: p.inputIndex, branch: p.branch, couplerU: p.couplerU, couplerV: p.couplerV } as unknown as FourBarInput;
  if (validateInput(x) !== null) return refuse('out-of-range');
  if (config.sampleStepRad !== SAMPLE_STEP_RAD) return refuse('out-of-range');

  // A valid input of the model is still not a case of this Experiment unless the Experiment can show every part of it.
  const set = lengthSets.find(s => s.mm.every((l, i) => l === mm[i]));
  if (!set) return refuse('not-an-experiment-case');
  const own = inputOf(set.mm, x.groundIndex);
  if (x.inputIndex !== own.inputIndex || x.branch !== own.branch || x.couplerU !== own.couplerU || x.couplerV !== own.couplerV) return refuse('not-an-experiment-case');
  return { ok: true, value: { setId: set.id, ground: x.groundIndex } };
}

const EXPERIMENT_PATH = '/lab/M03/experiment';
/** The Experiment's address for a case. */
export const experimentPathFor = (c: ExperimentCase): string => `${EXPERIMENT_PATH}?${CASE_PARAM}=${encodeCase(c)}`;
/** Where the station's "Open the 2D experiment" link goes: the full hand-over path. The address format is written in this file and nowhere else. */
export function stationExperimentPath(): string { const c = stationCase(); return c ? experimentPathFor(c) : EXPERIMENT_PATH; }

export interface Opening { readonly start: ExperimentCase; /** True when the address carries a case that was refused. */ readonly unknown: boolean; readonly refusal?: CaseRefusal }
/** The opening for the address's `case` value (null when the address has none). No value opens the plain case; a valid envelope opens its
 * case; any other value, an empty one included, opens the plain case and is reported as unknown. */
export function openingFor(payload: string | null): Opening {
  if (payload === null) return { start: startCase, unknown: false };
  const d = decodeCase(payload);
  return d.ok ? { start: d.value, unknown: false } : { start: startCase, unknown: true, refusal: d.refusal };
}
/** The case alone, for callers that do not show the diagnostic. */
export const caseFor = (payload: string | null): ExperimentCase => openingFor(payload).start;

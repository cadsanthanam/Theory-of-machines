// M02 nominal planar mobility: exact integer topology accounting. Pure model, no rendering, no clock.
// Source: draft topic SSOT section 2 (branch harden/m02, commit 2bf73d18; case table F01 to F23), status DRAFT:
// not faculty-approved, rights open. Counts are NOMINAL: they assume ordinary independent planar constraints
// and do not prove the actual mobility of special geometry (SSOT section 2.1). Convention planar-fixed-frame-v1.
//
// Counting rule (Kutzbach/Grubler, planar): n bodies including the frame, so 3(n-1) coordinates. A pin shared by
// k bodies equals k-1 binary revolute pairs; each binary revolute or prismatic pair removes 2; a maintained
// smooth contact (H) removes 1. Mnom = 3(n-1) - 2 j1 - j2, never clamped.

export type JointType = 'R' | 'P' | 'H';
export interface JointLocation { readonly id: string; readonly type: JointType; readonly members: readonly number[] }
export type GeometryClass = 'not-assessed' | 'regular-triangle' | 'redundant-compatible' | 'singular-locked' | 'incompatible';
export interface MobilityCase { readonly id: string; readonly name: string; readonly n: number; readonly joints: readonly JointLocation[]; readonly geometry?: GeometryClass }

export type NominalClass = 'nominal-positive' | 'nominal-zero' | 'nominal-excess' | 'frame-only';
export interface EquivalentPair { readonly joint: string; readonly type: JointType; readonly anchor: number; readonly other: number }
export interface MobilityCount {
  readonly ok: true;
  readonly n: number;
  readonly movingBodies: number;
  readonly physicalJoints: number;
  readonly j1: number;
  readonly j2: number;
  readonly freeCoordinates: number;
  readonly constraints: number;
  readonly mobility: number;
  readonly nominalClass: NominalClass;
  readonly pairs: readonly EquivalentPair[];
  readonly geometry: GeometryClass;
}
export type MobilityReject = { readonly ok: false; readonly status: 'INVALID_CASE' | 'DISCONNECTED_GRAPH' | 'INCOMPATIBLE_GUIDES'; readonly reason: string; readonly components?: readonly (readonly number[])[] };

const R = (id: string, ...members: number[]): JointLocation => ({ id, type: 'R', members });
const P = (id: string, a: number, b: number): JointLocation => ({ id, type: 'P', members: [a, b] });
const H = (id: string, a: number, b: number): JointLocation => ({ id, type: 'H', members: [a, b] });
const c = (id: string, name: string, n: number, joints: JointLocation[], geometry?: GeometryClass): MobilityCase => ({ id, name, n, joints, ...(geometry ? { geometry } : {}) });

/** The reviewed finite case table (SSOT 2.2). Ground is body 0; joint ids J1, J2, ... follow the stated order. */
export const CASES: readonly MobilityCase[] = [
  c('F01', 'Four-link loop', 4, [R('J1', 0, 1), R('J2', 1, 2), R('J3', 2, 3), R('J4', 3, 0)]),
  c('F02', 'Five-link loop', 5, [R('J1', 0, 1), R('J2', 1, 2), R('J3', 2, 3), R('J4', 3, 4), R('J5', 4, 0)]),
  c('F03', 'Shared pin with a free arm', 4, [R('J1', 0, 1), R('J2', 0, 2), R('J3', 1, 2, 3)]),
  c('F04', 'Slider linkage', 4, [R('J1', 0, 1), R('J2', 1, 2), R('J3', 2, 3), P('J4', 0, 3)]),
  c('F05', 'Triangular frame', 3, [R('J1', 0, 1), R('J2', 1, 2), R('J3', 2, 0)], 'regular-triangle'),
  c('F06', 'Smooth disk on guide', 2, [H('J1', 0, 1)]),
  c('F07', 'Compatible double guide', 2, [P('J1', 0, 1), P('J2', 0, 1)], 'redundant-compatible'),
  c('F08', 'Open two-arm chain', 3, [R('J1', 0, 1), R('J2', 1, 2)]),
  c('F09', 'Six-body closed linkage', 6, [R('J1', 0, 1), R('J2', 1, 2, 3), R('J3', 2, 4), R('J4', 3, 5), R('J5', 4, 5), R('J6', 5, 0)]),
  c('F10', 'Four bodies on one pin', 4, [R('J1', 0, 1, 2, 3)]),
  c('F11', 'Frame only', 1, []),
  c('F12', 'Detached arm', 3, [R('J1', 0, 1)]),
  c('F13', 'Pivoted cam and translating follower', 3, [R('J1', 0, 1), P('J2', 0, 2), H('J3', 1, 2)]),
  c('F14', 'Straight-line locked triangle', 3, [R('J1', 0, 1), R('J2', 1, 2), R('J3', 2, 0)], 'singular-locked'),
  c('F15', 'Incompatible double guide', 2, [P('J1', 0, 1), P('J2', 0, 1)], 'incompatible'),
  c('F16', 'Hinged arm and disk', 3, [R('J1', 0, 1), R('J2', 1, 2), H('J3', 0, 2)]),
  c('F17', 'Three-arm serial linkage', 4, [R('J1', 0, 1), R('J2', 1, 2), R('J3', 2, 3)]),
  c('F18', 'Shared grounded pin and distal arm', 4, [R('J1', 0, 1, 2), R('J2', 2, 3)]),
  c('F19', 'Two guided blocks in smooth contact', 3, [P('J1', 0, 1), P('J2', 0, 2), H('J3', 1, 2)]),
  c('F20', 'Detached pair', 4, [R('J1', 0, 1), R('J2', 2, 3)]),
  c('F21', 'Four moving bodies in an open chain', 5, [R('J1', 0, 1), P('J2', 1, 2), R('J3', 2, 3), R('J4', 3, 4)]),
  c('F22', 'Common grounded four-body pin and distal arm', 5, [R('J1', 0, 1, 2, 3), R('J2', 3, 4)]),
  c('F23', 'Unequal straight-line locked triangle', 3, [R('J1', 0, 1), R('J2', 1, 2), R('J3', 2, 0)], 'singular-locked')
];

const bad = (status: MobilityReject['status'], reason: string, components?: readonly (readonly number[])[]): MobilityReject => ({ ok: false, status, reason, ...(components ? { components } : {}) });

/** Structural validation (SSOT 2.3): bounded sizes, known bodies, unique members, right member counts. */
export function validateCase(k: MobilityCase): MobilityReject | null {
  if (!Number.isInteger(k.n) || k.n < 1 || k.n > 12) return bad('INVALID_CASE', 'n must be an integer from 1 to 12');
  if (k.joints.length > 20) return bad('INVALID_CASE', 'at most 20 joint locations');
  const seen = new Set<string>();
  for (const j of k.joints) {
    if (seen.has(j.id)) return bad('INVALID_CASE', `repeated joint id ${j.id}`);
    seen.add(j.id);
    if (j.type !== 'R' && j.type !== 'P' && j.type !== 'H') return bad('INVALID_CASE', `unknown joint type at ${j.id}`);
    const m = j.members;
    if (j.type === 'R' ? m.length < 2 || m.length > 4 : m.length !== 2) return bad('INVALID_CASE', `wrong member count at ${j.id}`);
    if (new Set(m).size !== m.length) return bad('INVALID_CASE', `duplicate member at ${j.id}`);
    if (m.some((b) => !Number.isInteger(b) || b < 0 || b >= k.n)) return bad('INVALID_CASE', `unknown body at ${j.id}`);
  }
  return null;
}

/** Connected components of the body graph (bodies joined when a joint location contains both), least member first. */
export function components(k: MobilityCase): number[][] {
  const parent = Array.from({ length: k.n }, (_, i) => i);
  const find = (a: number): number => (parent[a] === a ? a : (parent[a] = find(parent[a]!)));
  for (const j of k.joints) for (const b of j.members.slice(1)) parent[find(b)] = find(j.members[0]!);
  const groups = new Map<number, number[]>();
  for (let b = 0; b < k.n; b++) { const r = find(b); groups.set(r, [...(groups.get(r) ?? []), b]); }
  return [...groups.values()].sort((a, b) => a[0]! - b[0]!);
}

/** Nominal planar mobility of one case. Disconnected and incompatible cases are reported, not counted. */
export function countMobility(k: MobilityCase): MobilityCount | MobilityReject {
  const invalid = validateCase(k);
  if (invalid) return invalid;
  const comps = components(k);
  if (comps.length > 1) return bad('DISCONNECTED_GRAPH', 'some bodies have no path to the frame', comps);
  if (k.geometry === 'incompatible') return bad('INCOMPATIBLE_GUIDES', 'the constraints contradict each other: no assembly exists');
  const pairs: EquivalentPair[] = [];
  let j1 = 0, j2 = 0;
  for (const j of k.joints) {
    const members = [...j.members].sort((a, b) => a - b), anchor = members[0]!;
    if (j.type === 'H') { j2 += 1; pairs.push({ joint: j.id, type: 'H', anchor, other: members[1]! }); continue; }
    // A pin shared by m bodies is m-1 binary pairs from the smallest body to each of the others; a guide is one pair.
    for (const other of members.slice(1)) { j1 += 1; pairs.push({ joint: j.id, type: j.type, anchor, other }); }
  }
  const freeCoordinates = 3 * (k.n - 1), constraints = 2 * j1 + j2, mobility = freeCoordinates - constraints;
  const nominalClass: NominalClass = k.n === 1 ? 'frame-only' : mobility > 0 ? 'nominal-positive' : mobility === 0 ? 'nominal-zero' : 'nominal-excess';
  return { ok: true, n: k.n, movingBodies: k.n - 1, physicalJoints: k.joints.length, j1, j2, freeCoordinates, constraints, mobility, nominalClass, pairs, geometry: k.geometry ?? 'not-assessed' };
}

export const caseById = (id: string): MobilityCase | undefined => CASES.find((k) => k.id === id);

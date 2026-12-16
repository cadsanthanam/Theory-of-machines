// M02 Experiment mechanisms for "How many hands?" (chapter SSOT M02). Drawn from the case table in model.ts.
// Poses come from exact planar circle intersection, local to this topic (cross-topic model ownership, OI-09:
// M03 will own the general four-bar solver; nothing here is shared). Drawing units are arbitrary, not SI.
import { caseById, countMobility } from './model';
import type { MobilityCase, MobilityCount } from './model';

export type Pt = { readonly x: number; readonly y: number };
export type MechanismId = 'triangle' | 'fourbar' | 'fivebar' | 'braced';
export interface Handle { readonly label: string; readonly min: number; readonly max: number; readonly start: number }
export interface Mechanism {
  readonly id: MechanismId;
  readonly name: string;
  readonly caseRecord: MobilityCase;
  readonly handles: readonly Handle[]; // empty for rigid assemblies, which get a "push" that cannot move anything
  readonly sentence: string;       // observation after the first action, from the counted mobility
}

// Braced four-bar: the four-bar loop of F01 plus a diagonal brace pinned at B and D. B then joins three bodies
// (crank, coupler, brace) and D joins three (frame, rocker, brace): each shared pin counts as two joints, so
// n = 5, j1 = 6 and Mnom = 12 - 12 = 0 (chapter SSOT M02 what-if, arithmetic checked in model tests).
export const BRACED: MobilityCase = {
  id: 'E4', name: 'Braced four-bar', n: 5,
  joints: [
    { id: 'A', type: 'R', members: [0, 1] }, { id: 'B', type: 'R', members: [1, 2, 4] },
    { id: 'C', type: 'R', members: [2, 3] }, { id: 'D', type: 'R', members: [0, 3, 4] }
  ]
};
const F = (id: string) => caseById(id)!;

export const MECHANISMS: readonly Mechanism[] = [
  { id: 'fourbar', name: 'Four-bar', caseRecord: F('F01'), handles: [{ label: 'Crank angle', min: 0, max: 359, start: 60 }], sentence: 'One handle moves every bar: it needs one hand.' },
  { id: 'triangle', name: 'Triangle', caseRecord: F('F05'), handles: [], sentence: 'Nothing moves however you push: the triangle is rigid, so it needs no hands.' },
  { id: 'fivebar', name: 'Five-bar', caseRecord: F('F02'), handles: [{ label: 'Left crank angle', min: 0, max: 180, start: 70 }, { label: 'Right crank angle', min: 0, max: 180, start: 110 }], sentence: 'Hold one handle and the other still moves the linkage: it needs two hands.' },
  { id: 'braced', name: 'Braced four-bar', caseRecord: BRACED, handles: [], sentence: 'Nothing moves: the brace locks the frame, so it needs no hands.' }
] as const;

export const mechanismById = (id: string): Mechanism => MECHANISMS.find((m) => m.id === id) ?? MECHANISMS[0]!;
export function counted(m: Mechanism): MobilityCount {
  const r = countMobility(m.caseRecord);
  if (!r.ok) throw new Error('experiment case must count: ' + m.id + ' ' + r.reason);
  return r;
}

const rad = (d: number) => (d * Math.PI) / 180;
const dist = (a: Pt, b: Pt) => Math.hypot(b.x - a.x, b.y - a.y);

/** Intersection of two circles about p and q, the one on the left of p to q (cross product positive), or null. */
export function circleLeft(p: Pt, rp: number, q: Pt, rq: number): Pt | null {
  const d = dist(p, q);
  if (d === 0 || d > rp + rq || d < Math.abs(rp - rq)) return null;
  const a = (rp * rp - rq * rq + d * d) / (2 * d), h2 = rp * rp - a * a;
  if (h2 < 0) return null;
  const h = Math.sqrt(h2), ux = (q.x - p.x) / d, uy = (q.y - p.y) / d;
  return { x: p.x + a * ux - h * uy, y: p.y + a * uy + h * ux };
}

// Fixed dimensions (drawing units).
export const FOURBAR = { A: { x: 0, y: 0 }, D: { x: 4, y: 0 }, crank: 1.2, coupler: 3.6, rocker: 2.8 } as const;
export const FIVEBAR = { A: { x: 0, y: 0 }, E: { x: 4, y: 0 }, crank: 1.5, link: 2.6 } as const;
export const TRIANGLE = { A: { x: 0, y: 0 }, B: { x: 2, y: 0 }, C: { x: 1, y: 1 } } as const;

export interface Pose { readonly joints: Readonly<Record<string, Pt>>; readonly bars: readonly (readonly [string, string])[]; readonly pivots: readonly string[]; readonly brace?: readonly [string, string] }

/** Pose for a mechanism and handle values in degrees. Returns null when the handles ask for an impossible closure. */
export function poseOf(id: MechanismId, handles: readonly number[]): Pose | null {
  if (id === 'triangle') return { joints: { A: TRIANGLE.A, B: TRIANGLE.B, C: TRIANGLE.C }, bars: [['A', 'C'], ['B', 'C']], pivots: ['A', 'B'] };
  if (id === 'fivebar') {
    const [a = 0, b = 0] = handles, { A, E, crank, link } = FIVEBAR;
    const B = { x: A.x + crank * Math.cos(rad(a)), y: A.y + crank * Math.sin(rad(a)) }, D = { x: E.x + crank * Math.cos(rad(b)), y: E.y + crank * Math.sin(rad(b)) };
    const C = circleLeft(B, link, D, link);
    return C ? { joints: { A, B, C, D, E }, bars: [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'E']], pivots: ['A', 'E'] } : null;
  }
  const { A, D, crank, coupler, rocker } = FOURBAR, phi = id === 'fourbar' ? rad(handles[0] ?? 0) : rad(60);
  const B = { x: A.x + crank * Math.cos(phi), y: A.y + crank * Math.sin(phi) }, C = circleLeft(B, coupler, D, rocker);
  if (!C) return null;
  const base = { joints: { A, B, C, D }, bars: [['A', 'B'], ['B', 'C'], ['C', 'D']] as const, pivots: ['A', 'D'] };
  return id === 'braced' ? { ...base, brace: ['B', 'D'] } : base;
}

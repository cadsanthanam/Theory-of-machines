import { describe, it, expect } from 'vitest';
import reference from './reference-mobility.json';
import { CASES, caseById, components, countMobility, validateCase } from '../model';
import type { MobilityCase } from '../model';
import { BRACED, MECHANISMS, counted, poseOf, circleLeft, FOURBAR, FIVEBAR } from '../mechanisms';

// Independent scalar-restriction ledger (test only): every joint contributes (members-1) pairs of 2 equalities (R, P) or 1 (H).
function ledger(k: MobilityCase) {
  let eq = 0;
  for (const j of k.joints) eq += j.type === 'H' ? 1 : 2 * (j.members.length - 1);
  return { free: 3 * (k.n - 1), eq };
}

describe('M02 nominal mobility against the SSOT fixture ledger', () => {
  it('has all 23 reviewed cases with unique ids', () => {
    expect(CASES.map((k) => k.id)).toEqual(Array.from({ length: 23 }, (_, i) => 'F' + String(i + 1).padStart(2, '0')));
  });
  for (const [id, row] of Object.entries(reference.valid)) {
    it(`${id}: counts match`, () => {
      const r = countMobility(caseById(id)!);
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      expect([r.n, r.physicalJoints, r.j1, r.j2, r.freeCoordinates, r.constraints, r.mobility]).toEqual(row);
      const l = ledger(caseById(id)!);
      expect([l.free, l.eq, l.free - l.eq]).toEqual([row[4], row[5], row[6]]);
    });
  }
  it('reports detached and incompatible cases instead of counting them', () => {
    for (const [id, want] of Object.entries(reference.unsupported)) {
      const r = countMobility(caseById(id)!);
      expect(r.ok).toBe(false);
      if (!r.ok) { expect(r.status).toBe(want.status); expect(r.components).toEqual(want.components); }
    }
    const f15 = countMobility(caseById('F15')!);
    expect(f15.ok === false && f15.status).toBe('INCOMPATIBLE_GUIDES');
  });
  it('keeps the minus sign for nominal excess and labels the frame-only case', () => {
    const f07 = countMobility(caseById('F07')!), f11 = countMobility(caseById('F11')!);
    expect(f07.ok && [f07.mobility, f07.nominalClass]).toEqual([-1, 'nominal-excess']);
    expect(f11.ok && f11.nominalClass).toBe('frame-only');
  });
  it('is invariant under relabelling the moving bodies and reordering joints', () => {
    for (const k of CASES) {
      const perm = (b: number) => (b === 0 ? 0 : k.n - b); // reverses 1..n-1, keeps the frame
      const relabelled: MobilityCase = { ...k, joints: [...k.joints].reverse().map((j) => ({ ...j, members: j.members.map(perm) })) };
      const a = countMobility(k), b = countMobility(relabelled);
      expect(a.ok).toBe(b.ok);
      if (a.ok && b.ok) expect([b.j1, b.j2, b.mobility]).toEqual([a.j1, a.j2, a.mobility]);
    }
  });
  it('counts a shared pin as members minus one for k = 2, 3, 4 whatever the anchor', () => {
    for (const k of [2, 3, 4]) {
      const r = countMobility({ id: 'T', name: 't', n: k, joints: [{ id: 'J', type: 'R', members: Array.from({ length: k }, (_, i) => i) }] });
      expect(r.ok && r.j1).toBe(k - 1);
    }
  });
  it('rejects malformed cases', () => {
    const base: MobilityCase = { id: 'X', name: 'x', n: 3, joints: [] };
    for (const bad of [
      { ...base, n: 0 }, { ...base, n: 13 },
      { ...base, joints: [{ id: 'J', type: 'R' as const, members: [0, 0] }] },
      { ...base, joints: [{ id: 'J', type: 'R' as const, members: [0, 5] }] },
      { ...base, joints: [{ id: 'J', type: 'P' as const, members: [0, 1, 2] }] },
      { ...base, joints: [{ id: 'J', type: 'R' as const, members: [0, 1] }, { id: 'J', type: 'R' as const, members: [1, 2] }] }
    ]) expect(validateCase(bad)).not.toBeNull();
    expect(components({ ...base, joints: [] })).toEqual([[0], [1], [2]]);
  });
});

describe('M02 experiment mechanisms', () => {
  it('count triangle 0, four-bar 1, five-bar 2, braced four-bar 0 (n, j1: 3,3 / 4,4 / 5,5 / 5,6)', () => {
    const got = Object.fromEntries(MECHANISMS.map((m) => { const c = counted(m); return [m.id, [c.n, c.j1, c.mobility]]; }));
    expect(got).toEqual({ triangle: [3, 3, 0], fourbar: [4, 4, 1], fivebar: [5, 5, 2], braced: [5, 6, 0] });
    expect(BRACED.joints.filter((j) => j.members.length === 3).length).toBe(2);
  });
  it('four-bar closes for every crank angle with constant bar lengths', () => {
    for (let d = 0; d < 360; d += 5) {
      const p = poseOf('fourbar', [d])!;
      expect(p).not.toBeNull();
      const dist = (a: string, b: string) => Math.hypot(p.joints[a]!.x - p.joints[b]!.x, p.joints[a]!.y - p.joints[b]!.y);
      expect(dist('A', 'B')).toBeCloseTo(FOURBAR.crank, 9);
      expect(dist('B', 'C')).toBeCloseTo(FOURBAR.coupler, 9);
      expect(dist('C', 'D')).toBeCloseTo(FOURBAR.rocker, 9);
    }
  });
  it('five-bar keeps lengths, two handles give different poses, and an over-reach is refused', () => {
    const p = poseOf('fivebar', [70, 110])!, q = poseOf('fivebar', [70, 80])!;
    const d = (pose: typeof p, a: string, b: string) => Math.hypot(pose.joints[a]!.x - pose.joints[b]!.x, pose.joints[a]!.y - pose.joints[b]!.y);
    expect(d(p, 'B', 'C')).toBeCloseTo(FIVEBAR.link, 9);
    expect(d(p, 'C', 'D')).toBeCloseTo(FIVEBAR.link, 9);
    expect(p.joints.C).not.toEqual(q.joints.C);
    expect(poseOf('fivebar', [180, 0])).toBeNull(); // |BD| = 7 > 2 x 2.6
  });
  it('triangle and braced four-bar are rigid: no handles, one fixed pose', () => {
    expect(MECHANISMS.filter((m) => m.handles.length === 0).map((m) => m.id)).toEqual(['triangle', 'braced']);
    expect(poseOf('braced', [])).toEqual(poseOf('braced', [123]));
  });
  it('circleLeft returns the left-hand intersection and refuses disjoint circles', () => {
    expect(circleLeft({ x: 0, y: 0 }, 5, { x: 6, y: 0 }, 5)).toEqual({ x: 3, y: 4 });
    expect(circleLeft({ x: 0, y: 0 }, 1, { x: 6, y: 0 }, 1)).toBeNull();
  });
});

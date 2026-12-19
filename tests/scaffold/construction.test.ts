import { describe, expect, it } from 'vitest';
import { KC4, apply, clipLine, crossing, describeDirection, directionFor, nextHint, redo, senseOrder, start, undo, withinDirection, withinPoint, withinRelative } from '../../src/shared/construction/construction';
import type { Action, LinkRef, Vec } from '../../src/shared/construction/construction';

const links: LinkRef[] = [{ id: 'crank', name: 'O2A', dir: [0, 1] }, { id: 'rod', name: 'AB', dir: [1, 1] }, { id: 'rocker', name: 'O4B', dir: [1, 0] }];
const o: Vec = [0, 0];
const close = (a: Vec, b: Vec, d = 1e-9) => { expect(a[0]).toBeCloseTo(b[0], -Math.log10(d)); expect(a[1]).toBeCloseTo(b[1], -Math.log10(d)); };

describe('construction kit: directions', () => {
  it('perpendicular turns the link by +90 or -90 degrees; parallel keeps or reverses it', () => {
    close(directionFor(links[0]!, 'perpendicular', 1), [-1, 0]); close(directionFor(links[0]!, 'perpendicular', -1), [1, 0]);
    close(directionFor(links[2]!, 'parallel', 1), [1, 0]); close(directionFor(links[2]!, 'parallel', -1), [-1, 0]);
    const r = Math.SQRT1_2; close(directionFor(links[1]!, 'perpendicular', 1), [-r, r]);
  });
  it('names the eight compass directions in words', () => {
    expect([[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]].map(([x, y]) => describeDirection([x!, y!]))).toEqual(['right', 'up and right', 'up', 'up and left', 'left', 'down and left', 'down', 'down and right']);
  });
  it('lists the two senses in an order that does not depend on which one is physically right (left first)', () => {
    expect(senseOrder(links[0]!, 'perpendicular')).toEqual([1, -1]); // [-1,0] is left of [1,0]
    expect(senseOrder({ ...links[0]!, dir: [0, -1] }, 'perpendicular')).toEqual([-1, 1]);
  });
  it('rejects a zero direction instead of inventing one', () => { expect(() => directionFor({ id: 'z', name: 'Z', dir: [0, 0] }, 'parallel', 1)).toThrow(RangeError); });
});

describe('construction kit: crossing and clipping', () => {
  it('finds the crossing of two lines', () => { close(crossing([0, 0], [1, 0], [2, -3], [0, 1])!, [2, 0]); });
  it('says parallel lines do not cross, also when almost parallel (0.5 degree)', () => {
    expect(crossing([0, 0], [1, 0], [0, 1], [1, 0])).toBeNull();
    expect(crossing([0, 0], [1, 0], [0, 1], [Math.cos(0.4 * Math.PI / 180), Math.sin(0.4 * Math.PI / 180)])).toBeNull();
    expect(crossing([0, 0], [1, 0], [0, 1], [Math.cos(0.6 * Math.PI / 180), Math.sin(0.6 * Math.PI / 180)])).not.toBeNull();
  });
  it('clips an infinite line to the box and returns null when it misses', () => {
    const box = { x0: -10, y0: -5, x1: 10, y1: 5 };
    const c = clipLine([0, 0], [1, 0], box)!; close(c[0], [-10, 0]); close(c[1], [10, 0]);
    const d = clipLine([0, 0], [1, 1], box)!; close(d[0], [-5, -5]); close(d[1], [5, 5]);
    expect(clipLine([0, 20], [1, 0], box)).toBeNull();
    const v = clipLine([3, 0], [0, 1], box)!; close(v[0], [3, -5]); close(v[1], [3, 5]);
  });
});

describe('construction kit: building, wrong choices, undo', () => {
  const vecA: Action = { tool: 'vector', from: 'o', link: 'crank', relation: 'perpendicular', sense: 1, size: 0.3, name: 'a' };
  it('draws a vector of the given size from a point, in the chosen direction', () => {
    const r = apply(start({ o }), links, vecA);
    expect(r.ok).toBe(true);
    if (r.ok) { close(r.history.present.points['a']!, [-0.3, 0]); expect(r.history.present.items).toHaveLength(1); }
  });
  it('draws a wrong choice as chosen and does not correct it (KC3)', () => {
    const r = apply(start({ o }), links, { ...vecA, relation: 'parallel' });
    expect(r.ok).toBe(true);
    if (r.ok) close(r.history.present.points['a']!, [0, 0.3]);
  });
  it('makes the triangle: two lines and their crossing', () => {
    let h = start({ o });
    const steps: Action[] = [vecA, { tool: 'line', through: 'a', link: 'rod', relation: 'perpendicular', id: 'l1' }, { tool: 'line', through: 'o', link: 'rocker', relation: 'perpendicular', id: 'l2' }, { tool: 'cross', lines: ['l1', 'l2'], name: 'b' }];
    for (const s of steps) { const r = apply(h, links, s); expect(r.ok).toBe(true); if (r.ok) h = r.history; }
    // line l2 through o along +y (rocker at right angles); l1 through a=(-0.3,0) in direction (-1,1)/sqrt2: crossing at x = 0 -> y = 0.3... check by hand
    close(h.present.points['b']!, [0, -0.3]);
  });
  it('refuses an impossible tool with its reason, and leaves the construction as it was', () => {
    const h = start({ o });
    expect(apply(h, links, { tool: 'vector', from: 'zz', link: 'crank', relation: 'parallel', sense: 1, size: 1, name: 'a' })).toEqual({ ok: false, reason: 'no-point' });
    expect(apply(h, links, { tool: 'line', through: 'o', link: 'nope', relation: 'parallel', id: 'l' })).toEqual({ ok: false, reason: 'no-link' });
    expect(apply(h, links, { tool: 'cross', lines: ['x', 'y'], name: 'b' })).toEqual({ ok: false, reason: 'no-line' });
    expect(apply(h, links, { ...vecA, name: 'o' })).toEqual({ ok: false, reason: 'name-taken' });
  });
  it('reports parallel lines instead of a point', () => {
    let h = start({ o });
    for (const a of [{ tool: 'line', through: 'o', link: 'rocker', relation: 'parallel', id: 'l1' }, { tool: 'line', through: 'o', link: 'rocker', relation: 'parallel', id: 'l2' }] as Action[]) { const r = apply(h, links, a); if (r.ok) h = r.history; }
    expect(apply(h, links, { tool: 'cross', lines: ['l1', 'l2'], name: 'b' })).toEqual({ ok: false, reason: 'parallel' });
  });
  it('undoes and redoes, and a new action clears what could be redone', () => {
    const a = apply(start({ o }), links, vecA); if (!a.ok) throw new Error('x');
    const u = undo(a.history); expect(u.present.items).toHaveLength(0); expect(u.future).toHaveLength(1);
    expect(redo(u).present.items).toHaveLength(1);
    const again = apply(u, links, { ...vecA, relation: 'parallel' }); if (!again.ok) throw new Error('x');
    expect(again.history.future).toHaveLength(0);
    expect(undo(start({ o })).present.items).toHaveLength(0); // nothing to undo is not an error
    expect(redo(start({ o })).present.items).toHaveLength(0);
  });
});

describe('construction kit: marking (KC4)', () => {
  it('holds the tolerances of the chapter SSOT', () => { expect(KC4).toEqual({ directionDeg: 2, lengthOfLargest: 0.03, measured: 0.05, calculated: 0.02 }); });
  it('accepts a direction within 2 degrees and not beyond', () => {
    const a = (deg: number): Vec => [Math.cos(deg * Math.PI / 180), Math.sin(deg * Math.PI / 180)];
    expect(withinDirection(a(0), a(1.99))).toBe(true); expect(withinDirection(a(0), a(2.01))).toBe(false); expect(withinDirection(a(10), a(-1.99 + 10))).toBe(true);
  });
  it('accepts a point within 3 percent of the largest vector', () => {
    expect(withinPoint([0.0089, 0], [0, 0], 0.3)).toBe(true); expect(withinPoint([0.0091, 0], [0, 0], 0.3)).toBe(false);
  });
  it('accepts a value within a relative tolerance', () => { expect(withinRelative(0.2619, 0.25, 0.05)).toBe(true); expect(withinRelative(0.2626, 0.25, 0.05)).toBe(false); });
  it('climbs the hint ladder to three and stops', () => { expect([0, 1, 2, 3].map((l) => nextHint(l as 0 | 1 | 2 | 3))).toEqual([1, 2, 3, 3]); });
});

import { firstWrongStep } from '../../src/shared/construction/construction';
import type { Expect } from '../../src/shared/construction/construction';
describe('construction kit: checking against the model (KC3, KC4)', () => {
  const run = (actions: Action[]) => { let h = start({ o }); for (const a of actions) { const r = apply(h, links, a); if (!r.ok) throw new Error(r.reason); h = r.history; } return h.present; };
  const good: Action[] = [{ tool: 'vector', from: 'o', link: 'crank', relation: 'perpendicular', sense: 1, size: 0.3, name: 'a' }, { tool: 'line', through: 'a', link: 'rod', relation: 'perpendicular', id: 'l1' },
    { tool: 'line', through: 'o', link: 'rocker', relation: 'perpendicular', id: 'l2' }, { tool: 'cross', lines: ['l1', 'l2'], name: 'b' }];
  const r = Math.SQRT1_2, expect: Expect[] = [{ kind: 'vector', point: 'a', at: [-0.3, 0] }, { kind: 'line', id: 'l1', through: 'a', dir: [-r, r] }, { kind: 'line', id: 'l2', through: 'o', dir: [0, 1] }, { kind: 'cross', point: 'b', at: [0, -0.3] }];
  it('finds nothing wrong in the right construction at every step', () => { for (let n = 0; n <= 4; n++) expect_(firstWrongStep(run(good.slice(0, n)), links, expect, 0.3)).toBeNull(); });
  it('finds the first wrong step: the arrow, a line along the wrong link, a line through the wrong point', () => {
    expect_(firstWrongStep(run([{ ...(good[0] as Extract<Action, { tool: 'vector' }>), relation: 'parallel' }]), links, expect, 0.3)).toBe(0);
    expect_(firstWrongStep(run([good[0]!, { ...(good[1] as Extract<Action, { tool: 'line' }>), link: 'crank' }]), links, expect, 0.3)).toBe(1);
    expect_(firstWrongStep(run([good[0]!, good[1]!, { ...(good[2] as Extract<Action, { tool: 'line' }>), through: 'a' }]), links, expect, 0.3)).toBe(2);
  });
  it('takes a line in either sense and rejects a line 3 degrees off', () => {
    const turned: LinkRef[] = [links[0]!, { ...links[1]!, dir: [Math.cos(Math.PI / 4 + 0.05), Math.sin(Math.PI / 4 + 0.05)] }, links[2]!]; // 2.9 degrees off
    expect_(firstWrongStep(run(good.slice(0, 2)), turned, expect, 0.3)).toBe(1);
    expect_(firstWrongStep(run(good.slice(0, 2)), links, [expect[0]!, { ...(expect[1] as Extract<Expect, { kind: 'line' }>), dir: [r, -r] }], 0.3)).toBeNull();
  });
});
const expect_ = expect;

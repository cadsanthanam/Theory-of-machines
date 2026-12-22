// K04 gives the pin and piston velocities of its engine from its own centres (engineVelocities in the K04 model). These checks do not use that code's own
// algebra: (1) the signed values of K04's reference file, which come from the chapter's reference script (no code shared with the application); (2) the closed
// form typed below; (3) a central difference of the piston position; (4) the slider-crank velocity layer of K02, which K04 may consume in tests only.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { velocitiesAt as sliderVelocities } from '../../topics/K02-slider-crank-velocity/model';
import { engineCentres, engineVelocities } from '../../topics/K04-instantaneous-centres/model';
import { ENGINE } from '../../topics/K04-instantaneous-centres/view';

interface EngineFixture { readonly id: string; readonly rMm: number; readonly lMm: number; readonly thetaRad: number; readonly omega: number; readonly pistonSpeed: number; readonly I24y: number }
const reference = JSON.parse(readFileSync('topics/K04-instantaneous-centres/tests/reference.json', 'utf8')) as { tolerance: { relative: number; floor: number }; engines: EngineFixture[] };

const DEG = Math.PI / 180, TURN = 2 * Math.PI;
const own = (rMm: number, lMm: number, theta: number, omega: number) => engineVelocities(engineCentres(rMm, lMm, theta, omega), omega);
/** Closed form, typed here: v_A = r w (-sin t, cos t); v_B = -r w (sin t + sin t cos t / sqrt(n^2 - sin^2 t)), n = l / r. Lengths in mm, result in m/s. */
const closed = (rMm: number, lMm: number, theta: number, omega: number) => {
  const r = rMm / 1000, n = lMm / rMm, s = Math.sin(theta), c = Math.cos(theta);
  return { vA: [-r * omega * s, r * omega * c] as const, vB: -r * omega * (s + (s * c) / Math.sqrt(n * n - s * s)) };
};
/** Rigs inside the slider-crank's range (crank 20 to 120 mm, rod 40 to 300 mm): the preset, a long rod, the largest sizes turned clockwise, and a short rod (n = 1.25). */
const RIGS = [[40, 140, 100], [25, 100, 50], [120, 300, -10], [60, 75, 250]] as const;
const ANGLES = [0, 90, 180, 270, 17, 60, 133, 211, 300, 345];

describe('K04 engine velocities from the centres', () => {
  it('the reference file holds signed piston velocities of both signs', () => {
    expect(reference.engines.length).toBeGreaterThanOrEqual(5);
    expect(reference.engines.some((e) => e.pistonSpeed < 0)).toBe(true);
    expect(reference.engines.some((e) => e.pistonSpeed > 0)).toBe(true);
  });
  for (const e of reference.engines) it(`${e.id}: the piston velocity has the sign and size of the reference file`, () => {
    const v = own(e.rMm, e.lMm, e.thetaRad, e.omega)!, scale = (e.rMm / 1000) * Math.abs(e.omega), tol = reference.tolerance.relative * scale + reference.tolerance.floor;
    expect(Math.abs(v.vB[0] - e.pistonSpeed)).toBeLessThanOrEqual(tol);
    expect(Math.sign(v.vB[0])).toBe(Math.sign(e.pistonSpeed));
    expect(v.vB[1]).toBe(0);
    expect(Math.abs(Math.hypot(v.vA[0], v.vA[1]) - scale)).toBeLessThanOrEqual(tol);
  });

  for (const [rMm, lMm, omega] of RIGS) it(`crank ${rMm} mm, rod ${lMm} mm at ${omega} rad/s: equals the closed form, the dead centres and quarter turns included`, () => {
    const scale = (rMm / 1000) * Math.abs(omega), tol = 1e-9 * scale + 1e-12;
    for (const deg of ANGLES) {
      const v = own(rMm, lMm, deg * DEG, omega)!, x = closed(rMm, lMm, deg * DEG, omega);
      expect(Math.abs(v.vA[0] - x.vA[0]), `vA x at ${deg}`).toBeLessThanOrEqual(tol);
      expect(Math.abs(v.vA[1] - x.vA[1]), `vA y at ${deg}`).toBeLessThanOrEqual(tol);
      expect(Math.abs(v.vB[0] - x.vB), `vB at ${deg}`).toBeLessThanOrEqual(tol);
      expect(v.vB[1]).toBe(0);
    }
    // the anchors that need no formula: the piston is still at both dead centres and moves at the pin's speed at the quarter turns, toward the crank shaft at 90 degrees for a counter-clockwise crank
    expect(Math.abs(own(rMm, lMm, 0, omega)!.vB[0])).toBeLessThanOrEqual(tol);
    expect(Math.abs(own(rMm, lMm, Math.PI, omega)!.vB[0])).toBeLessThanOrEqual(tol);
    expect(Math.abs(own(rMm, lMm, 90 * DEG, omega)!.vB[0] - -(rMm / 1000) * omega)).toBeLessThanOrEqual(tol);
    expect(Math.abs(own(rMm, lMm, 270 * DEG, omega)!.vB[0] - (rMm / 1000) * omega)).toBeLessThanOrEqual(tol);
  });

  for (const [rMm, lMm, omega] of RIGS) it(`crank ${rMm} mm, rod ${lMm} mm at ${omega} rad/s: equals the rate of change of the pin and piston positions`, () => {
    const h = 1e-5, wrap = (t: number) => ((t % TURN) + TURN) % TURN, scale = (rMm / 1000) * Math.abs(omega), tol = 1e-6 * scale;
    for (const deg of ANGLES) {
      const before = engineCentres(rMm, lMm, wrap(deg * DEG - h), omega), after = engineCentres(rMm, lMm, wrap(deg * DEG + h), omega), v = own(rMm, lMm, deg * DEG, omega)!;
      const rate = (p: readonly [number, number], q: readonly [number, number], k: 0 | 1) => (omega * (q[k] - p[k])) / (2 * h) / 1000; // mm per rad to m/s
      expect(Math.abs(v.vB[0] - rate(before.B!, after.B!, 0)), `piston at ${deg}`).toBeLessThanOrEqual(tol);
      expect(Math.abs(v.vA[0] - rate(before.A!, after.A!, 0)), `pin x at ${deg}`).toBeLessThanOrEqual(tol);
      expect(Math.abs(v.vA[1] - rate(before.A!, after.A!, 1)), `pin y at ${deg}`).toBeLessThanOrEqual(tol);
    }
  });

  it('equals the slider-crank velocity layer at 3600 crank positions of the preset', () => {
    const scale = (ENGINE.r / 1000) * ENGINE.omega, tol = 1e-9 * scale + 1e-12;
    let checked = 0;
    for (let i = 0; i < 3600; i++) {
      const theta = (TURN * i) / 3600, v = own(ENGINE.r, ENGINE.l, theta, ENGINE.omega), ref = sliderVelocities(ENGINE.r, ENGINE.l, theta, ENGINE.omega);
      expect(ref.status).toBe('valid');
      expect(v).not.toBeNull();
      for (const [p, q] of [[v!.vA, ref.vA!], [v!.vB, ref.vB!]] as const) { expect(Math.abs(p[0] - q[0])).toBeLessThanOrEqual(tol); expect(Math.abs(p[1] - q[1])).toBeLessThanOrEqual(tol); }
      checked++;
    }
    expect(checked).toBe(3600);
  });
  it('a reversed crank reverses both velocities', () => {
    const theta = Math.PI / 3, fwd = own(ENGINE.r, ENGINE.l, theta, 100)!, back = own(ENGINE.r, ENGINE.l, theta, -100)!;
    expect(back.vA[0]).toBe(-fwd.vA[0]); expect(back.vA[1]).toBe(-fwd.vA[1]); expect(back.vB[0]).toBe(-fwd.vB[0]);
    expect(fwd.vB[0]).toBeLessThan(0); expect(back.vB[0]).toBeGreaterThan(0);
  });
  it('no velocities where the centres are not found', () => {
    expect(own(ENGINE.r, ENGINE.l, 1, 0)).toBeNull();
    expect(own(150, 140, 1, 100)).toBeNull();
  });
});

import { describe, expect, it } from 'vitest';
import { ARM_CASES, ARM_PRESET, accelerationsAt, armAccel, coriolisZeros, peakCoriolis } from '../model';
import type { Shaper } from '../model';
import { velocitiesAt } from '../../K03-compound-linkage-velocity/model';
import { validateCsl } from '../../M05-quick-return-mechanisms/model';
import ref from './reference.json';

const DEG = Math.PI / 180, W = Math.PI, RPM = (2 * Math.PI) / 60;
const PRESET: Shaper = { dMm: 200, rMm: 100, LMm: 180, rodMm: 270 };
const at = (deg: number, s: Shaper = PRESET, w = W) => accelerationsAt(s, deg * DEG, w);
type Key = 'coriolis' | 'towardO' | 'path' | 'slide' | 'alphaL' | 'aR';
const KEYS: readonly Key[] = ['coriolis', 'towardO', 'path', 'slide', 'alphaL', 'aR'];
// Topic SSOT 2.1 (KM3): 1e-9 relative to the natural scale, r ω² for accelerations and ω² for the lever's angular acceleration, floor 1e-12.
const scale = (k: Key, s: Shaper, w: number) => (k === 'alphaL' ? w * w : (s.rMm / 1000) * w * w);
const near = (a: number, b: number, natural: number, what: string) => expect(Math.abs(a - b), what).toBeLessThanOrEqual(Math.max(1e-9 * natural, 1e-12));
// A value printed in the SSOT is matched to its last printed digit: |actual - printed| <= half a unit of that digit.
// A printed 0 is an exact zero of the SSOT, so it gets the KM3 tolerance instead (1e-9 of the natural scale, floor 1e-12).
const printed = (actual: number, text: string, what: string, natural = 1) => { const d = (text.split('.')[1] ?? '').length; expect(Math.abs(actual - Number(text)), `${what} against the printed ${text}`).toBeLessThanOrEqual(Number(text) === 0 ? Math.max(1e-9 * natural, 1e-12) : 0.5 * 10 ** -d + 1e-12); };
const refCase = (s: Shaper, deg: number, w: number) => {
  const c = ref.cases.find((x) => x.rig.dMm === s.dMm && x.rig.rMm === s.rMm && x.rig.LMm === s.LMm && x.rig.rodMm === s.rodMm && x.degrees === deg && Math.abs(x.omega - w) < 1e-12);
  if (!c) throw new Error(`no reference case for ${JSON.stringify(s)} at ${deg} degrees, ${w} rad/s`);
  return c.expected;
};
/** Checks every acceleration against the reference case (model tolerance) and against the SSOT printed values given (to their last digit). */
const check = (id: string, s: Shaper, deg: number, w: number, print: Partial<Record<Key, string>>) => {
  const a = accelerationsAt(s, deg * DEG, w), e = refCase(s, deg, w);
  expect(a.status, id).toBe('valid');
  for (const k of KEYS) near(a[k]!, e[k], scale(k, s, w), `${id} ${k}`);
  for (const [k, text] of Object.entries(print) as [Key, string][]) printed(a[k]!, text, `${id} ${k}`, scale(k, s, w));
};

describe('K07 shaper against the topic SSOT fixtures (preset at 30 rev/min)', () => {
  // SSOT 5.1, K07-F2 to K07-F8: Coriolis, lever point toward O, along its path, slide acceleration, α_L, ram acceleration
  const rows: [string, number, Partial<Record<Key, string>>][] = [
    ['K07-F2', 0, { coriolis: '0.353', towardO: '0.0883', path: '0.53', slide: '-0.353', alphaL: '2.37', aR: '-0.414' }],
    ['K07-F3', 30, { coriolis: '0.369', towardO: '0.213', path: '0.277', slide: '-0.533', alphaL: '1.05', aR: '-0.239' }],
    ['K07-F4', 90, { coriolis: '0', towardO: '0.329', path: '0', slide: '-0.658', alphaL: '0', aR: '0' }],
    ['K07-F5', 150, { coriolis: '-0.369', towardO: '0.213', path: '-0.277', slide: '-0.533', alphaL: '-1.05', aR: '0.212' }],
    ['K07-F6', 210, { coriolis: '0', towardO: '0', path: '-0.987', slide: '0', alphaL: '-5.7', aR: '0.934' }],
    ['K07-F7', 270, { coriolis: '0', towardO: '0.987', path: '0', slide: '1.97', alphaL: '0', aR: '0' }],
    ['K07-F8', 330, { coriolis: '0', towardO: '0', path: '0.987', slide: '0', alphaL: '5.7', aR: '-0.842' }]
  ];
  for (const [id, deg, print] of rows) it(`${id} at ${deg} degrees: every part equals the reference to 1e-9 of r ω², and the SSOT 5.1 printed values to their last digit`, () => check(id, PRESET, deg, W, print));
  it('the pin acceleration is 0.987 m/s2 (r ω²) at every angle, pointing at the crank centre (0, d)', () => {
    for (let i = 0; i < 3600; i++) {
      const a = at(i / 10), B = a.B!, toCentre = [0 - B[0], 0.2 - B[1]];
      near(Math.hypot(a.aB![0], a.aB![1]), 0.1 * W * W, 0.1 * W * W, 'size');
      near(a.aB![0], W * W * toCentre[0]!, 0.1 * W * W, 'x'); near(a.aB![1], W * W * toCentre[1]!, 0.1 * W * W, 'y');
    }
  });
  it('the four parts close on the pin acceleration to 2^-48 of the sum of their sizes at 3600 positions, both as the model reports it and summed here from the parts (K07-F16)', () => {
    // Topic SSOT 2.4: with S the sum of the sizes of the four parts and u = 2^-53 the rounding unit of a double, the limit is 32 u S = 2^-48 S.
    // It follows the size of the numbers added, so it holds for a fast or a large machine and after a harmless reordering.
    for (const [s, w] of [[PRESET, W], [PRESET, -4 * W], [{ dMm: 260, rMm: 110, LMm: 280, rodMm: 400 }, 4]] as const) for (let i = 0; i < 3600; i++) {
      const a = at(i / 10, s, w), e = a.e!, t = a.t!, along = a.slide! - a.towardO!, across = a.path! + a.coriolis!;
      const limit = 2 ** -48 * (Math.abs(a.slide!) + Math.abs(a.towardO!) + Math.abs(a.path!) + Math.abs(a.coriolis!));
      expect(a.residual!).toBeLessThanOrEqual(limit);
      expect(Math.hypot(a.aB![0] - along * e[0] - across * t[0], a.aB![1] - along * e[1] - across * t[1])).toBeLessThanOrEqual(limit);
    }
  });
  it('the Coriolis part is zero at 90, 210, 270 and 330 degrees (K07-F9 property) and changes sign nowhere else', () => {
    const z = coriolisZeros(PRESET, W); expect(z).toHaveLength(4);
    [90, 210, 270, 330].forEach((d, i) => { expect(z[i]!).toBeCloseTo(d, 8); near(at(d).coriolis!, 0, scale('coriolis', PRESET, W), `zero at ${d}`); });
    // a grid offset from the zeros: every sign change brackets one of the four zeros, there are exactly four, and away from them the part is not near zero
    const grid = Array.from({ length: 7200 }, (_, i) => 0.025 + i * 0.05), value = grid.map((d) => at(d).coriolis!);
    const changes = grid.filter((_, i) => Math.sign(value[i]!) !== Math.sign(value[(i + 1) % grid.length]!)).map((d) => d + 0.025);
    expect(changes.map((d) => Math.round(d * 1000) / 1000)).toEqual([90, 210, 270, 330]);
    grid.forEach((d, i) => { if (z.every((zz) => Math.abs(d - zz) > 1)) expect(Math.abs(value[i]!), `${d} degrees`).toBeGreaterThan(1e-3); });
  });
  it('the four extremes of the Coriolis part are the reference ones: +0.3905 at 16.20, -0.3905 at 163.80 (cut side), +0.8618 at 248.65, -0.8618 at 291.35 (return side); SSOT 5.1 prints 0.391 and 0.862 (K07-F9)', () => {
    const rows: [number, number, number, number][] = [[0, 90, 0.3905, 16.2], [90, 210, -0.3905, 163.8], [210, 270, 0.8618, 248.65], [270, 330, -0.8618, 291.35]];
    for (const [from, to, value, deg] of rows) {
      const p = peakCoriolis(PRESET, W, from, to)!;
      expect(Math.abs(p.size - Math.abs(value)), `size near ${deg}`).toBeLessThanOrEqual(5e-5); expect(Math.abs(p.deg - deg), `angle near ${deg}`).toBeLessThanOrEqual(5e-3);
      expect(Math.sign(at(p.deg).coriolis!)).toBe(Math.sign(value));
      expect(Number(p.size.toPrecision(3))).toBe(Math.abs(value) < 0.5 ? 0.391 : 0.862);
    }
    // the largest over the return side is the same peak, and at 60 rev/min it is four times larger (3.45 in the SSOT): the part goes with ω²
    expect(Math.abs(peakCoriolis(PRESET, W, 180, 360)!.size - 0.8618)).toBeLessThanOrEqual(5e-5);
    const fast = peakCoriolis(PRESET, 2 * W, 180, 360)!.size;
    near(fast, 4 * peakCoriolis(PRESET, W, 180, 360)!.size, 0.1 * 4 * W * W, '60 rev/min'); printed(fast, '3.45', '60 rev/min');
  });
  it('reversing the crank leaves every acceleration unchanged and flips the sliding speed (K07-F14 at 30 degrees, K07-F15 at 300 degrees)', () => {
    for (const deg of [30, 300]) {
      const a = at(deg), b = at(deg, PRESET, -W);
      for (const k of KEYS) near(b[k]!, a[k]!, scale(k, PRESET, W), `${deg} ${k}`);
      near(b.s!, -a.s!, 0.1 * W, `${deg} s`);
    }
    near(at(30, PRESET, -W).s!, refCase(PRESET, 30, -W).s, 0.1 * W, 'F14 reversed s');
    printed(at(30).coriolis!, '0.369', 'F14 coriolis'); printed(at(30).aR!, '-0.239', 'F14 ram'); printed(at(30).s!, '0.2057', 'F14 s'); printed(at(30, PRESET, -W).s!, '-0.2057', 'F14 reversed s');
    printed(at(300).coriolis!, '-0.759', 'F15 coriolis'); printed(at(300).aR!, '-2.24', 'F15 ram'); printed(at(300).s!, '0.2535', 'F15 s'); printed(at(300, PRESET, -W).s!, '-0.2535', 'F15 reversed s');
  });
  it('takes the sense of the crank from the K03 velocities and adds no sign of its own: s, ω_L and the parts are those of K03 at the signed speed', () => {
    for (const w of [W, -W]) for (const deg of [30, 100, 240, 300]) {
      const a = at(deg, PRESET, w), v = velocitiesAt(PRESET, deg * DEG, w);
      expect(v.status).toBe('valid'); expect(a.s).toBe(v.along); expect(a.omegaL).toBe(v.omegaL); expect(a.coriolis).toBe(2 * v.along! * v.omegaL!);
    }
    expect(Math.sign(at(30, PRESET, -W).omegaL!)).toBe(-1);
  });
  it('invalid input (crank speed 0.5 rad/s, below the M05 range) carries the M05 range message (π/3 to 4π rad/s) and no numbers (K07-F17)', () => {
    const a = at(30, PRESET, 0.5);
    expect(a.status).toBe('invalid-input');
    // the sentence belongs to M05, so it is read from its model and not repeated here
    const m05 = validateCsl({ d: 0.2, r: 0.1, L: 0.18, rodLength: 0.27, omega: 0.5 });
    expect(m05.ok).toBe(false); expect(a.message).toBe(m05.ok ? '' : m05.reason); expect(a.message).toMatch(/rad\/s/);
    for (const k of [...KEYS, 's', 'omegaL', 'aB', 'residual'] as const) expect(a[k], k).toBeUndefined();
  });
});

describe('K07 solved problem and item cases (fixtures K07-F11, K07-F12 and the unseen items T5, T6)', () => {
  it('W2 (K07-F11): 240/90/300/400 mm, 45 degrees, 40 rev/min: reference to 1e-9, SSOT prints 0.42, 0.321, 0.444, -1, 1.43, -0.497', () =>
    check('K07-F11', { dMm: 240, rMm: 90, LMm: 300, rodMm: 400 }, 45, 40 * RPM, { coriolis: '0.42', towardO: '0.321', path: '0.444', slide: '-1', alphaL: '1.43', aR: '-0.497' }));
  it('P1 (K07-F12): 260/110/280/400 mm, 230 degrees, 4 rad/s: reference to 1e-9, SSOT prints 0.849, 0.226, -2.4, 1.05, -12.7, 3.44', () =>
    check('K07-F12', { dMm: 260, rMm: 110, LMm: 280, rodMm: 400 }, 230, 4, { coriolis: '0.849', towardO: '0.226', path: '-2.4', slide: '1.05', alphaL: '-12.7', aR: '3.44' }));
  it('T5: 220/80/200/300 mm, 50 degrees, 40 rev/min: reference to 1e-9, SSOT prints 0.338, 0.297, 0.357, -0.923, 1.25, -0.289', () =>
    check('K07-T5', { dMm: 220, rMm: 80, LMm: 200, rodMm: 300 }, 50, 40 * RPM, { coriolis: '0.338', towardO: '0.297', path: '0.357', slide: '-0.923', alphaL: '1.25', aR: '-0.289' }));
  it('T6: 180/90/160/240 mm, 250 degrees, 3 rad/s: reference to 1e-9, SSOT prints 0.705, -12, 1.09, 2', () =>
    check('K07-T6', { dMm: 180, rMm: 90, LMm: 160, rodMm: 240 }, 250, 3, { coriolis: '0.705', alphaL: '-12', slide: '1.09', aR: '2' }));
});

describe('K07 plain turning arm (K07-F0, K07-F1, K07-F13, K07-T3, K07-T4)', () => {
  it('K07-F0 starter hand-check: ω = 3 k rad/s, sliding 0.2 i m/s gives a Coriolis part 2 ω v of 1.2 m/s² on the anticlockwise side (+j for an arm along +x), whatever the distance out', () => {
    for (const rho of [0.05, 0.3, 1]) {
      const a = armAccel({ omega: 3, rho, s: 0.2 });
      // the arm lies along +x, so a positive Coriolis part on the anticlockwise side is +j
      expect(Math.abs(a.coriolis - 1.2)).toBeLessThanOrEqual(1e-12); expect(a.size).toBeCloseTo(1.2, 12); expect(a.side).toBe('anticlockwise');
    }
  });
  it('the preset arm (K07-F1): Coriolis 2.00 m/s2 anticlockwise side, 1.20 m/s2 toward the pivot', () => { const a = armAccel(ARM_PRESET); expect(a.size).toBeCloseTo(2, 12); expect(a.side).toBe('anticlockwise'); expect(a.towardPivot).toBeCloseTo(1.2, 12); expect(a.half).toBeCloseTo(1, 12); });
  it('the four cases: the side of the arm follows the product of the two signs, the size stays 2.00', () => {
    expect(ARM_CASES.map((c) => armAccel(c).side)).toEqual(['anticlockwise', 'clockwise', 'clockwise', 'anticlockwise']);
    for (const c of ARM_CASES) expect(armAccel(c).size).toBeCloseTo(2, 12);
  });
  it('P2 (K07-F13): clockwise 3 rad/s, 0.25 m out, inward at 0.4 m/s: 2.40, 2.25 toward the pivot, anticlockwise side', () => { const a = armAccel({ omega: -3, rho: 0.25, s: -0.4 }); expect(a.size).toBeCloseTo(2.4, 12); expect(a.towardPivot).toBeCloseTo(2.25, 12); expect(a.side).toBe('anticlockwise'); });
  it('T3 4.8 m/s2 anticlockwise; T4 4 m/s2 anticlockwise', () => {
    const a = armAccel({ omega: 4, rho: 0.35, s: 0.6 }); expect(a.size).toBeCloseTo(4.8, 12); expect(a.side).toBe('anticlockwise');
    const b = armAccel({ omega: -2.5, rho: 0.3, s: -0.8 }); expect(b.size).toBeCloseTo(4, 12); expect(b.side).toBe('anticlockwise');
  });
  it('no sliding or no turning: no Coriolis part', () => { expect(armAccel({ omega: 2, rho: 0.3, s: 0 }).side).toBe('none'); expect(armAccel({ omega: 0, rho: 0.3, s: 0.5 }).side).toBe('none'); });
});

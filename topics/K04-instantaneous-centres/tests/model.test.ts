import { describe, expect, it } from 'vitest';
import ref from './reference.json';
import { centreCount, engineCentres, fourBarCentres, meet, wheelAt, wheelVelocity } from '../model';
import { velocitiesAt as slider } from '../../K02-slider-crank-velocity/model';
import { velocitiesAt as fourbar } from '../../K01-relative-velocity-four-bar/model';
import { armPerHandle, toggleAt } from '../../M07-special-linkages/model';
import type { ToggleDims } from '../../M07-special-linkages/model';

const DEG = Math.PI / 180;
const tol = (natural: number) => Math.max(ref.tolerance.relative * natural, ref.tolerance.floor);
const near = (a: number, b: number, natural: number) => expect(Math.abs(a - b)).toBeLessThanOrEqual(tol(natural));

describe('K04 wheel (F1): the contact point is still, speeds are omega times the distance from it', () => {
  const w = wheelAt(0.1, 1)!;
  it('10 rad/s; contact 0.00, centre 1.00, rim point level with the centre 1.41, top 2.00 m/s', () => {
    expect(w.omega).toBeCloseTo(10, 12); expect(w.contact.speed).toBe(0); expect(w.centre).toBeCloseTo(1, 12); expect(w.side.speed).toBeCloseTo(1.4142135623, 9); expect(w.top.speed).toBeCloseTo(2, 12);
    expect(w.side.distance).toBeCloseTo(0.1414213562, 9); expect(w.top.distance).toBeCloseTo(0.2, 12);
  });
  it('the velocity of a point is the centre velocity plus the turning part: the side point goes right and down, the top goes right at twice the centre speed', () => {
    const v = wheelVelocity(0.1, 1, [0.1, 0.1]), t = wheelVelocity(0.1, 1, [0, 0.2]), c = wheelVelocity(0.1, 1, [0, 0.1]), k = wheelVelocity(0.1, 1, [0, 0]);
    expect(v[0]).toBeCloseTo(1, 12); expect(v[1]).toBeCloseTo(-1, 12); expect(t[0]).toBeCloseTo(2, 12); expect(Math.abs(t[1])).toBeLessThan(1e-12); expect(c[0]).toBeCloseTo(1, 12); expect(Math.hypot(...k)).toBe(0);
  });
  it('K04-P2: radius 0.3 m at 2 m/s gives 6.67 rad/s, top 4.0 and side 2.83 m/s', () => {
    const p = wheelAt(0.3, 2)!; expect(p.omega).toBeCloseTo(6.6667, 4); expect(p.top.speed).toBeCloseTo(4, 12); expect(p.side.speed).toBeCloseTo(2.8284, 4);
  });
  it('rejects a zero radius or a zero or non-finite speed', () => { expect(wheelAt(0, 1)).toBeNull(); expect(wheelAt(0.1, 0)).toBeNull(); expect(wheelAt(0.1, NaN)).toBeNull(); });
});

// reference.json (topic reference/make_reference_json.py) carries three cases that topic SSOT 5.1 does not list: K04-F4b (the engine at 270 degrees),
// K04-F18 (the engine at 120 degrees) and K04-F19 (the four-bar at 150 degrees). Their labels are the generator's, not SSOT fixtures.
const SSOT_FIXTURES = new Set(['K04-F2', 'K04-F3', 'K04-F4', 'K04-F5', 'K04-F6']);
const label = (id: string) => (SSOT_FIXTURES.has(id) ? id : id === 'K04-P1' ? 'K04-P1 (fixture K04-F16)' : `extra reference case labelled ${id} (not a topic SSOT 5.1 fixture)`);
describe('K04 slider-crank centres against the independent reference (F2 to F4, and extra reference cases at 120 and 270 degrees)', () => {
  for (const e of ref.engines) it(`${label(e.id)}: theta ${(e.thetaRad / DEG).toFixed(0)} deg`, () => {
    const c = engineCentres(e.rMm, e.lMm, e.thetaRad, e.omega);
    near(c.I24y!, e.I24y, e.rMm); near(c.pistonSpeed!, Math.abs(e.pistonSpeed), e.rMm / 1000 * e.omega);
    if (e.id === 'K04-F4' || e.id === 'K04-F4b') { expect(c.status).toBe('at-infinity'); expect(c.I13).toBeUndefined(); expect(c.omega3).toBe(0); return; }
    expect(c.status).toBe('valid');
    near(c.I13![0], e.I13![0]!, 311); near(c.I13![1], e.I13![1]!, 311); near(c.distA!, e.distA!, 311); near(c.omega3!, Math.abs(e.omega3), e.omega);
  });
  it('the SSOT figures: 30 degrees gives I13 (173.21, 100.00), 160.00 mm, 25.00 rad/s, I24 25.00 mm, piston 2.50 m/s; 60 degrees gives 271.29 mm, 14.74 rad/s, 39.75 mm, 3.97 m/s', () => {
    const a = engineCentres(40, 140, 30 * DEG, 100), b = engineCentres(40, 140, 60 * DEG, 100);
    expect(a.I13![0]).toBeCloseTo(173.21, 2); expect(a.I13![1]).toBeCloseTo(100, 2); expect(a.distA!).toBeCloseTo(160, 2); expect(a.omega3!).toBeCloseTo(25, 2); expect(a.I24y!).toBeCloseTo(25, 2); expect(a.pistonSpeed!).toBeCloseTo(2.5, 2);
    expect(b.distA!).toBeCloseTo(271.29, 2); expect(b.omega3!).toBeCloseTo(14.74, 2); expect(b.I24y!).toBeCloseTo(39.75, 2); expect(b.pistonSpeed!).toBeCloseTo(3.975, 3);
  });
  it('the centres agree with K02 over 3600 angles: the rod turns at v_BA / AB and the piston at omega times the height of I24', () => {
    for (let i = 0; i < 3600; i++) {
      const t = (2 * Math.PI * i) / 3600, c = engineCentres(40, 140, t, 100), v = slider(40, 140, t, 100);
      if (c.status === 'infeasible' || v.status !== 'valid') continue;
      near(c.pistonSpeed!, Math.abs(v.vB![0]), 4); near(Math.abs(c.omega3 ?? 0), Math.abs(v.omega3!), 100);
    }
  });
  it('the rod is not turning at 90 and 270 degrees: the two lines are parallel, the centre is at infinity, no point is returned (F4)', () => {
    for (const d of [90, 270]) { const c = engineCentres(40, 140, d * DEG, 100); expect(c.status).toBe('at-infinity'); expect(c.I13).toBeUndefined(); }
    expect(engineCentres(40, 140, 90 * DEG, 100).pistonSpeed).toBeCloseTo(4, 12);
  });
  it('invalid input: l <= r, bad speeds, a crank outside the M04 range or an angle outside 0 to 2 pi', () => {
    expect(engineCentres(60, 50, 1, 100).status).toBe('invalid-input'); for (const w of [0, NaN, 1001]) expect(engineCentres(40, 140, 1, w).status).toBe('invalid-input');
    expect(engineCentres(10, 140, 1, 100).status).toBe('invalid-input'); expect(engineCentres(40, 140, 7, 100).status).toBe('invalid-input');
  });
});

describe('K04 four-bar centres against the independent reference (F5 with its coupler centre F7, F6, P1, an extra case at 150 degrees) and K01', () => {
  for (const f of ref.fourbars) it(`${label(f.id)}: ${f.lengthsMm.join('/')} theta ${(f.thetaRad / DEG).toFixed(0)} deg`, () => {
    const c = fourBarCentres(f.lengthsMm as [number, number, number, number], f.thetaRad, f.omega2);
    expect(c.status).toBe('valid');
    near(c.I24!, f.I24x, 300); near(c.d12!, f.d12, 300); near(c.d14!, f.d14, 300); near(c.ratio!, Math.abs(f.ratio), 1);
    near(c.I13![0], f.I13[0]!, 300); near(c.I13![1], f.I13[1]!, 300); near(c.omega3!, Math.abs(f.omega3), f.omega2); near(c.omega4!, Math.abs(f.omega4), f.omega2);
    expect(c.sameSense).toBe(f.ratio > 0);
  });
  it('the SSOT figures: at 300 degrees I24 is 16.63 mm from O2 and 63.37 mm from O4, omega4 2.62 rad/s opposite to the crank, I13 (-37.58, 65.09), omega3 2.85; at 60 degrees I24 is 13.02 mm outside O2, omega4 1.40 the same way', () => {
    const a = fourBarCentres([30, 60, 70, 80], 300 * DEG, 10), b = fourBarCentres([30, 60, 70, 80], 60 * DEG, 10);
    expect(a.d12!).toBeCloseTo(16.63, 2); expect(a.d14!).toBeCloseTo(63.37, 2); expect(a.omega4!).toBeCloseTo(2.62, 2); expect(a.sameSense).toBe(false); expect(a.I13![0]).toBeCloseTo(-37.58, 2); expect(a.I13![1]).toBeCloseTo(65.09, 2); expect(a.omega3!).toBeCloseTo(2.85, 2);
    expect(b.I24!).toBeCloseTo(-13.02, 2); expect(b.omega4!).toBeCloseTo(1.4, 2); expect(b.sameSense).toBe(true);
    expect(fourBarCentres([50, 120, 100, 150], 45 * DEG, 8).d12!).toBeCloseTo(20.97, 2); expect(fourBarCentres([50, 120, 100, 150], 45 * DEG, 8).omega4!).toBeCloseTo(0.98, 2);
  });
  it('the ratio from the centre equals omega4 / omega2 of K01 over 3600 angles, with the same sense', () => {
    for (let i = 0; i < 3600; i++) {
      const t = (2 * Math.PI * i) / 3600, c = fourBarCentres([30, 60, 70, 80], t, 10), v = fourbar([30, 60, 70, 80], t, 10);
      if (c.status !== 'valid' || v.status !== 'valid') continue;
      near(c.omega4!, Math.abs(v.omega4!), 10); expect(c.sameSense).toBe(v.omega4! > 0);
    }
  });
  it('invalid and infeasible inputs are reported, not hidden', () => {
    expect(fourBarCentres([50, 40, 30, 100], Math.PI / 2, 10).status).toBe('infeasible'); expect(fourBarCentres([8, 60, 70, 80], 1, 10).status).toBe('invalid-input');
    for (const w of [0, NaN, 1001]) expect(fourBarCentres([30, 60, 70, 80], 1, w).status).toBe('invalid-input');
  });
});

describe('K04 geometry and counting (F13)', () => {
  it('two lines cross, or are parallel', () => { expect(meet([0, 0], [1, 0], [2, -1], [0, 1])).toEqual([2, 0]); expect(meet([0, 0], [1, 0], [0, 1], [2, 0])).toBeNull(); expect(meet([0, 0], [0, 0], [0, 1], [1, 0])).toBeNull(); });
  it('N = n (n - 1) / 2: 4 links 6, 5 links 10, 6 links 15; fewer than two links is refused', () => {
    expect([4, 5, 6].map(centreCount)).toEqual([6, 10, 15]); expect(() => centreCount(1)).toThrow(); expect(() => centreCount(2.5)).toThrow();
  });
});

// Open for the owner: topic SSOT 5.1 lists the toggle clamp fixtures K04-F8 to K04-F12 (the crossing point I24 on the line DA, the arm/handle speed
// ratio and the jaw travel per handle degree), but no K04 code computes clamp centres. The only executable part is the speed ratio, which the SSOT
// says equals M07 armPerHandle to four decimals. This test checks that part against the chapter reference output and pins that K04 itself has no
// clamp model; it does not settle where the clamp centres belong.
describe('K04 toggle clamp fixtures (F8 to F12): no K04 implementation; the M07 ratio against the reference (open for the owner)', () => {
  // The clamp of the chapter reference script (ch02_reference.py, TOG): pivots, links and jaw in metres; the handle angle H is 5 degrees over the model
  // angle, so the links are in line at H = 5. The jaw moves |ratio| x jaw x (1 degree in radians) per handle degree, the formula of the script.
  const CLAMP: ToggleDims = { A: [0.083, 0.02], a: 0.032, b: 0.081, c: [0.03, -0.02], jaw: 0.105 }, OVER = 5;
  const ratioAt = (H: number) => armPerHandle(CLAMP, toggleAt(CLAMP, (H - OVER) * DEG));
  const jawPerDegree = (H: number) => Math.abs(ratioAt(H) ?? 0) * CLAMP.jaw * DEG * 1000;
  // chapters/CH02-kinematics/reference/ch02_reference_output.txt, "[K04 clamp]" rows: handle angle, arm/handle speed ratio, jaw mm per handle degree
  const rows: [string, number, number, number][] = [['K04-F8', 100, -0.7061, 1.294], ['K04-F9', 55, -1.182, 2.166], ['K04-F10', 15, -0.4363, 0.8], ['K04-F11', 6, -0.0396, 0.072]];
  for (const [id, H, ratio, jaw] of rows) it(`${id}, handle ${H} degrees: M07 armPerHandle gives ${ratio} and the jaw ${jaw} mm per handle degree, the ratio to the four decimals of the reference and the jaw to its three`, () => {
    expect(Math.abs(ratioAt(H)! - ratio)).toBeLessThanOrEqual(5e-5); expect(Math.abs(jawPerDegree(H) - jaw)).toBeLessThanOrEqual(5e-4);
  });
  it('K04-F12, handle 5 degrees (the links in line): the ratio and the jaw travel are zero', () => {
    expect(Math.abs(ratioAt(OVER)!)).toBeLessThanOrEqual(1e-12); expect(jawPerDegree(OVER)).toBeLessThanOrEqual(1e-12);
  });
  it('the K04 model exports no toggle clamp function: the crossing-point values of F8 to F12 have no implementation to test', async () => {
    const k04 = await import('../model');
    expect(Object.keys(k04).filter((k) => /clamp|toggle/i.test(k))).toEqual([]);
  });
});

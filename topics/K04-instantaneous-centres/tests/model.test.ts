import { describe, expect, it } from 'vitest';
import ref from './reference.json';
import { CLAMP, CLAMP_IN_LINE, CLAMP_OPEN, centreCount, clampCentres, engineCentres, fourBarCentres, meet, wheelAt, wheelVelocity } from '../model';
import { velocitiesAt as slider } from '../../K02-slider-crank-velocity/model';
import { velocitiesAt as fourbar } from '../../K01-relative-velocity-four-bar/model';
import { armPerHandle, toggleAt } from '../../M07-special-linkages/model';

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

// The clamp of topic SSOT 5.1, K04-F8 to K04-F12. The expected values come from the chapter reference script through reference.json: the crossing of two lines,
// and `rate`, the arm's turn per handle turn by central differences, which uses no centre (its own error is about 1e-9).
describe('K04 toggle clamp (F8 to F12): the centre of the handle and the arm, found from the M07 pose', () => {
  const at = (deg: number) => clampCentres(deg * DEG), SPAN = Math.hypot(83, 20);
  // topic SSOT 5.1: handle angle, distance from the arm pivot D, from the handle pivot A, speed ratio, jaw travel per handle degree
  const rows: [string, number, string, string, string, string][] = [
    ['K04-F8', 100, '50.04', '35.33', '0.706', '1.29'], ['K04-F9', 55, '39.13', '46.25', '1.18', '2.17'], ['K04-F10', 15, '59.44', '25.94', '0.436', '0.80'],
    ['K04-F11', 6, '82.13', '3.248', '0.0396', '0.0725'], ['K04-F12', 5, '85.38', '0', '0', '0']];
  const digits = (a: number, text: string, what: string) => expect(Math.abs(a - Number(text)), `${what} against ${text}`).toBeLessThanOrEqual(text === '0' ? 1e-9 : 0.5 * 10 ** -(text.split('.')[1] ?? '').length + 1e-12);
  it.each(rows)('%s, handle %d degrees: the values of the reference and the printed ones', (id, deg, d14, d12, ratio, jaw) => {
    const c = at(deg), e = ref.clamps.find((x) => x.id === id)!;
    expect(e.handleDeg).toBe(deg); expect(c.status).toBe('valid');
    for (const k of ['B', 'C', 'J', 'I24'] as const) for (const j of [0, 1] as const) near(c[k]![j], e[k][j]!, 105);
    near(c.d12!, e.d12, SPAN); near(c.d14!, e.d14, SPAN); near(c.ratio!, e.ratio, 1); near(c.jawPerDegree!, e.jawPerDegree, 1);
    expect(Math.abs(c.ratio! - Math.abs(e.rate))).toBeLessThanOrEqual(1e-8);
    digits(c.d14!, d14, 'to D'); digits(c.d12!, d12, 'to A'); digits(c.ratio!, ratio, 'ratio'); digits(c.jawPerDegree!, jaw, 'jaw');
    // the arm turns against the handle; in line it does not turn at all, so there is no sense to name
    expect(c.sameSense).toBe(deg === 5 ? undefined : false);
  });
  it('over the whole swing: the assembly is the built one, the centre is between the pivots and on the link line, and the ratio is the one M07 gives', () => {
    for (let i = 0; i <= 1000; i++) {
      const deg = 5 + i / 10, c = at(deg), pose = toggleAt(CLAMP, (deg - 5) * DEG);
      expect(c.status, String(deg)).toBe('valid');
      // the built clamp has pin C anticlockwise from pin B seen from the arm pivot; the mirror assembly has it the other way
      expect(c.B![0] * c.C![1] - c.B![1] * c.C![0], String(deg)).toBeGreaterThan(0);
      expect(Math.hypot(c.C![0] - c.B![0], c.C![1] - c.B![1])).toBeCloseTo(81, 9);
      expect(c.d12! + c.d14!).toBeCloseTo(SPAN, 9); expect(c.d12!).toBeLessThanOrEqual(SPAN);
      const off = (c.C![0] - c.B![0]) * (c.I24![1] - c.B![1]) - (c.C![1] - c.B![1]) * (c.I24![0] - c.B![0]); expect(Math.abs(off) / 81).toBeLessThan(1e-9);
      expect(Math.abs(c.ratio! - Math.abs(armPerHandle(CLAMP, pose)!))).toBeLessThanOrEqual(1e-9);
    }
  });
  it('the sizes and the two end angles are the ones the topic SSOT 2.2 lists for the clamp of station 7', () => {
    expect(CLAMP).toEqual({ A: [0.083, 0.02], a: 0.032, b: 0.081, c: [0.03, -0.02], jaw: 0.105 }); expect(CLAMP_IN_LINE / DEG).toBeCloseTo(5, 12); expect(CLAMP_OPEN / DEG).toBeCloseTo(105, 12);
  });
  it('a handle angle outside 5 to 105 degrees, or not a number, is invalid input with no numbers', () => {
    for (const deg of [4.9, 105.1, -10, NaN, Infinity]) { const c = at(deg); expect(c.status, String(deg)).toBe('invalid-input'); expect(Object.keys(c).sort()).toEqual(['message', 'status']); }
  });
});

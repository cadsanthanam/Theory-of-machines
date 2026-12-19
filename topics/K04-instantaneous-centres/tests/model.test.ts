import { describe, expect, it } from 'vitest';
import ref from './reference.json';
import { centreCount, engineCentres, fourBarCentres, meet, wheelAt, wheelVelocity } from '../model';
import { velocitiesAt as slider } from '../../K02-slider-crank-velocity/model';
import { velocitiesAt as fourbar } from '../../K01-relative-velocity-four-bar/model';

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

describe('K04 slider-crank centres against the independent reference (F2 to F4, F18)', () => {
  for (const e of ref.engines) it(`${e.id} theta ${(e.thetaRad / DEG).toFixed(0)} deg`, () => {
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
    for (let i = 0; i < 3600; i += 7) {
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

describe('K04 four-bar centres against the independent reference (F5, F6, F7, P1) and K01', () => {
  for (const f of ref.fourbars) it(`${f.id} ${f.lengthsMm.join('/')} theta ${(f.thetaRad / DEG).toFixed(0)} deg`, () => {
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
    for (let i = 0; i < 3600; i += 5) {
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

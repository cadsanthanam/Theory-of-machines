import { describe, expect, it } from 'vitest';
import ref from './reference.json';
import { peakPistonSpeed, reachOf, rigInput, shortFormulaSpeed, stationaryAngle, velocitiesAt } from '../model';
import { bench } from '../bench';
import { items, solved } from '../content';
import { queryAt } from '../../M04-single-slider-crank-inversions/model';

const tol = (natural: number) => Math.max(ref.tolerance.relative * natural, ref.tolerance.floor);
const near = (a: number, b: number, natural: number) => expect(Math.abs(a - b)).toBeLessThanOrEqual(tol(natural));

describe('K02 velocities against the independent reference (fixtures K02-F0 to F7, F15 to F18)', () => {
  for (const c of ref.cases) it(`${c.id} r ${c.rMm} l ${c.lMm} theta ${(c.thetaRad * 180 / Math.PI).toFixed(2)} deg omega ${c.omega.toFixed(3)}`, () => {
    const v = velocitiesAt(c.rMm, c.lMm, c.thetaRad, c.omega), natural = (c.rMm / 1000) * Math.abs(c.omega);
    expect(v.status).toBe('valid');
    near(v.xMm!, c.expected.xMm, c.expected.xMm);
    near(v.vA![0], c.expected.vA[0]!, natural); near(v.vA![1], c.expected.vA[1]!, natural);
    near(v.vB![0], c.expected.vB[0]!, natural); expect(v.vB![1]).toBe(0);
    near(v.omega3!, c.expected.omega3, Math.abs(c.omega));
    // closing the triangle: v_B = v_A + v_BA, and v_BA is at right angles to the rod (the rod from A to B, rebuilt from the reference position)
    near(v.vB![0], v.vA![0] + v.vBA![0], natural); near(v.vB![1], v.vA![1] + v.vBA![1], natural);
    const r = c.rMm / 1000, rod = [c.expected.xMm / 1000 - r * Math.cos(c.thetaRad), -r * Math.sin(c.thetaRad)] as const;
    near(v.vBA![0] * rod[0] + v.vBA![1] * rod[1], 0, natural * (c.lMm / 1000));
  });
  it('a sign mutation would be caught: the piston moves toward the crank shaft (negative) for 0 < theta < 180 degrees', () => {
    for (let d = 1; d < 180; d++) expect(velocitiesAt(40, 140, (d * Math.PI) / 180, 100).vB![0]).toBeLessThan(0);
    for (let d = 181; d < 360; d++) expect(velocitiesAt(40, 140, (d * Math.PI) / 180, 100).vB![0]).toBeGreaterThan(0);
  });
});

describe('K02 properties (SSOT 5.1, 5.2)', () => {
  it('the piston is at rest at both stops; the rod turns at -omega r / l at the extended stop and +omega r / l at the folded stop (F1, F7)', () => {
    for (const [d, sign] of [[0, -1], [180, 1]] as const) { const v = velocitiesAt(40, 140, (d * Math.PI) / 180, 100); near(v.vB![0], 0, 4); near(v.omega3!, sign * 100 * 40 / 140, 100); }
  });
  it('at 90 and 270 degrees the rod is not turning and the piston speed equals the pin speed (F5, F9)', () => {
    for (const d of [90, 270]) { const v = velocitiesAt(40, 140, (d * Math.PI) / 180, 100); near(v.omega3!, 0, 100); near(Math.abs(v.vB![0]), 4, 4); }
  });
  it('the velocity of B relative to A is at right angles to the rod over 3600 crank positions', () => {
    for (let i = 0; i < 3600; i++) {
      const t = (2 * Math.PI * i) / 3600, v = velocitiesAt(40, 140, t, 100), q = queryAt(rigInput(40, 140), t);
      if (v.status !== 'valid') continue;
      const rod: [number, number] = [q.B![0] - q.A![0], q.B![1] - q.A![1]];
      expect(Math.abs(v.vBA![0] * rod[0] + v.vBA![1] * rod[1])).toBeLessThan(1e-9);
    }
  });
  it('reversing the crank (omega -> -omega) reverses every velocity at the same angle: v_A, v_B, v_BA and omega3', () => {
    for (const t of [0.3, 1.1, 2.5, 4.0, 5.6]) {
      const a = velocitiesAt(40, 140, t, 100), b = velocitiesAt(40, 140, t, -100);
      for (const k of ['vA', 'vB', 'vBA'] as const) for (const j of [0, 1]) near(b[k]![j]!, -a[k]![j]!, 4);
      near(b.omega3!, -a.omega3!, 100);
    }
  });
});

describe('K02 greatest piston speed (F8, F10 to F14) and the pin-speed crossing (F9)', () => {
  for (const p of ref.peaks) it(`${p.id} r ${p.rMm} l ${p.lMm} omega ${p.omega}`, () => {
    const k = peakPistonSpeed(p.rMm, p.lMm, p.omega)!;
    near(k.speed, p.speed, (p.rMm / 1000) * p.omega);
    const mirror = 2 * Math.PI - p.thetaRad, expectedTheta = p.thetaRad <= Math.PI ? p.thetaRad : mirror;
    expect(Math.abs(k.theta - expectedTheta)).toBeLessThan(1e-6);
  });
  it('matches the SSOT figures: 4.161 m/s at 75.14 degrees (1.04 times the pin), 3.068 at 78.40, 5.313 at 72.26, 4.314 at 70.73, 4.041 at 82.03, 8.322 at 75.14 for 200 rad/s', () => {
    const rows: [number, number, number, number, number][] = [[40, 140, 100, 4.161, 75.14], [30, 140, 100, 3.068, 78.4], [50, 140, 100, 5.313, 72.26], [40, 100, 100, 4.314, 70.73], [40, 280, 100, 4.041, 82.03], [40, 140, 200, 8.322, 75.14]];
    for (const [r, l, w, speed, deg] of rows) { const k = peakPistonSpeed(r, l, w)!; expect(k.speed).toBeCloseTo(speed, 3); expect((k.theta * 180) / Math.PI).toBeCloseTo(deg, 2); }
    const k = peakPistonSpeed(40, 140, 100)!; expect(k.speed / 4).toBeCloseTo(1.04, 2);
  });
  it('the model first reaches the pin speed on the way up where the reference says, 61.04 degrees, and stays at or above it up to 90 degrees (F9)', () => {
    const excess = (t: number) => Math.abs(velocitiesAt(40, 140, t, 100).vB![0]) - 4;
    // the model's own crossing, by bisection between 60 and 62 degrees, against the reference crossing
    let lo = (60 * Math.PI) / 180, hi = (62 * Math.PI) / 180;
    expect(excess(lo)).toBeLessThan(0); expect(excess(hi)).toBeGreaterThan(0);
    for (let i = 0; i < 100; i++) { const mid = (lo + hi) / 2; if (excess(mid) < 0) lo = mid; else hi = mid; }
    expect(Math.abs((lo + hi) / 2 - ref.f9RiseRad)).toBeLessThanOrEqual(1e-9);
    near(excess(ref.f9RiseRad) + 4, 4, 4);
    expect((ref.f9RiseRad * 180) / Math.PI).toBeCloseTo(61.04, 2);
    for (let d = 1; d < 61; d++) expect(excess((d * Math.PI) / 180)).toBeLessThan(0);
    for (let d = 62; d < 90; d++) expect(excess((d * Math.PI) / 180)).toBeGreaterThan(0);
  });
});

describe('K02 rubbing speed (F19) and the short formula (F20)', () => {
  it('K02-W2 pins: relative angular speed 35.44 and 4.022 rad/s, rubbing speeds 0.5316 and 0.04022 m/s', () => {
    const v = velocitiesAt(60, 240, Math.PI / 3, 300 * 2 * Math.PI / 60), w2 = 300 * 2 * Math.PI / 60;
    const crank = Math.abs(v.omega3! - w2), piston = Math.abs(v.omega3!);
    near(crank, ref.f19.crankPin.relative, w2); near(piston, ref.f19.pistonPin.relative, w2);
    expect(crank).toBeCloseTo(35.44, 2); expect(piston).toBeCloseTo(4.022, 3);
    expect(0.015 * crank).toBeCloseTo(0.5316, 4); expect(0.010 * piston).toBeCloseTo(0.04022, 5);
  });
  it('the short formula differs from the exact speed by at most 0.40 percent of r omega for n = 3.5', () => {
    let worst = 0;
    for (let i = 0; i < 7200; i++) { const t = (2 * Math.PI * i) / 7200; worst = Math.max(worst, Math.abs(shortFormulaSpeed(40, 140, t, 100) - velocitiesAt(40, 140, t, 100).vB![0]) / 4); }
    expect(worst).toBeCloseTo(ref.f20WorstShortFormula, 9); expect(worst * 100).toBeCloseTo(0.40, 2);
  });
});

describe('K02 boundaries (F21 to F23)', () => {
  // Ruled on 22 December 2026 (working decision, provisional): inside the length ranges a pose that cannot be assembled is 'infeasible', and a pose with
  // the rod at right angles to the stroke is 'singular'. The right-hand sides come from l^2 - r^2 sin^2 theta, not from the model.
  const F22 = Math.asin(5 / 6);
  it('K02-F21 (r 60, l 50 mm, 90 degrees): infeasible, with no numbers and no invalid-input sentence', () => {
    expect(50 ** 2 - (60 * Math.sin(Math.PI / 2)) ** 2).toBe(-1100);
    expect(velocitiesAt(60, 50, Math.PI / 2, 100)).toEqual({ status: 'infeasible' });
  });
  it('K02-F22 (the same links, exactly arcsin(5/6)): singular, with the piston position and no velocity', () => {
    const v = velocitiesAt(60, 50, F22, 100);
    expect(v.status).toBe('singular'); expect(Math.abs(v.xMm! - Math.sqrt(60 ** 2 - 50 ** 2))).toBeLessThan(1e-9);
    expect(Object.keys(v).sort()).toEqual(['status', 'xMm']);
  });
  it('K02-F22 is that one angle: the printed 56.4427 degrees is just outside it (infeasible), and one part in a million inside it is valid', () => {
    expect((F22 * 180) / Math.PI).toBeCloseTo(56.4427, 4);
    expect(velocitiesAt(60, 50, (56.4427 * Math.PI) / 180, 100).status).toBe('infeasible');
    expect(velocitiesAt(60, 50, F22 * (1 - 1e-6), 100).status).toBe('valid');
  });
  it('a rod as long as the crank is singular at 90 and 270 degrees only, and assembled everywhere else', () => {
    for (let d = 0; d <= 360; d++) expect(velocitiesAt(60, 60, (d * Math.PI) / 180, 100).status, String(d)).toBe(d === 90 || d === 270 ? 'singular' : 'valid');
  });
  it('reachOf: a full turn for a longer rod; for a shorter one the angles with r |sin theta| <= l, singular at every end', () => {
    expect(reachOf(40, 140)).toEqual({ status: 'valid', domain: { intervals: [[0, 2 * Math.PI]], events: [], fullAngularCoverage: true } });
    expect(reachOf(10, 140)).toBeNull();
    const { status, domain } = reachOf(60, 50)!;
    expect(status).toBe('event-limited'); expect(domain.fullAngularCoverage).toBe(false);
    for (let i = 0; i <= 3600; i++) {
      const t = (2 * Math.PI * i) / 3600, open = 60 * Math.abs(Math.sin(t)) <= 50;
      expect(domain.intervals.some(([a, b]) => t >= a && t <= b), String(i)).toBe(open);
      expect(velocitiesAt(60, 50, t, 100).status, String(i)).toBe(open ? 'valid' : 'infeasible');
    }
    expect(domain.events).toHaveLength(4);
    for (const e of domain.events) expect(velocitiesAt(60, 50, e.theta, 100).status).toBe('singular');
    expect(reachOf(60, 60)!.domain.events.map((e) => (e.theta * 180) / Math.PI)).toEqual([90, 270]);
  });
  it('the search over a full turn refuses a rod no longer than the crank, although some angles have a speed', () => {
    for (const l of [50, 60]) { expect(velocitiesAt(60, l, 0.5, 100).status).toBe('valid'); expect(peakPistonSpeed(60, l, 100)).toBeNull(); expect(stationaryAngle(60, l, 100)).toBeNull(); }
  });
  it('every case the station offers has a rod longer than the crank, and so has every solved problem and item', () => {
    for (const choice of [0, 1, 2, 3]) { const last = bench(choice).frame(0).parts, rod = last.find((p) => p.name === 'Rod')!, crank = last.find((p) => p.name === 'Crank')!; const len = (p: typeof rod) => Math.hypot(p.q[0] - p.p[0], p.q[1] - p.p[1]); expect(len(rod)).toBeGreaterThan(len(crank)); }
    let pairs = 0;
    for (const p of [...solved, ...items]) for (const m of [p.prompt, ...(p.given ?? [])].join('. ').matchAll(/crank (\d+) mm(?:,| and) rod (\d+) mm/gi)) { pairs++; expect(+m[2]!, p.id).toBeGreaterThan(+m[1]!); }
    expect(pairs).toBe(11); // four solved problems and seven items name both lengths
  });
  it('a crank below the M04 range is invalid and names the range (F23)', () => { const v = velocitiesAt(10, 140, 1, 100); expect(v.status).toBe('invalid-input'); expect(v.message).toBe('Crank from 20 to 120 mm, rod from 40 to 300 mm.'); });
  it('rejects a zero, infinite or oversized crank speed', () => { for (const w of [0, Infinity, NaN, 1001, -1001]) expect(velocitiesAt(40, 140, 1, w).status).toBe('invalid-input'); });
  it('rejects an angle outside 0 to 2 pi through the M04 validation', () => { expect(velocitiesAt(40, 140, -0.1, 100).status).toBe('invalid-input'); expect(velocitiesAt(40, 140, 7, 100).status).toBe('invalid-input'); });
});

import { it, expect } from 'vitest';
import { markField, feedback, markAll } from '../../src/shared/learning/grade';
import {
  items as first,
  motionFor,
  solved as examples,
} from '../../topics/K01-relative-velocity-four-bar/content';
import { velocitiesAt } from '../../topics/K03-compound-linkage-velocity/model';
import { fourBarCentres, wheelAt, wheelVelocity } from '../../topics/K04-instantaneous-centres/model';
import { solved, items } from '../../topics/K04-instantaneous-centres/content';
import { accelerationsAt as piston, zeroAcceleration } from '../../topics/K06-slider-crank-acceleration/model';
import { accelerationsAt } from '../../topics/K07-coriolis-acceleration/model';

it('preserves every four-bar case and explains the small relative speed from the velocities', () => {
  for (const p of examples) expect(motionFor(p.id)).toBeDefined();
  expect(motionFor('K01-W2')).toEqual({ rig: [50, 120, 100, 150], thetaDeg: 45, omega2: 8 });
  const text = examples.find((p) => p.id === 'K01-P2')!.explanation;
  expect(text).toContain('3.70°');
  expect(text).toContain('0.03991 m/s');
});
it('diagnoses rpm conversion separately from a wrong direction', () => {
  const p = first[0]!;
  const cue = (v: string[]) => feedback(p.fields, v, markAll(v, p.fields), p.slip);
  expect(cue(['10.8', '2'])).toContain('rev/min');
  expect(cue(['1.131', '0'])).toContain('at right angles to the crank');
});
it('distinguishes a rank loss from distinct parallel centre lines', () => {
  const change = fourBarCentres([40, 100, 60, 120], Math.PI, 10);
  expect(change.status).toBe('singular');
  expect(change.ratio).toBeUndefined();
  expect(change.omega4).toBeUndefined();
  expect(fourBarCentres([40, 100, 40, 100], Math.PI / 2, 10)).toMatchObject({
    status: 'at-infinity',
    ratio: 1,
    omega4: 10,
  });
});
it('marks centre counts exactly even inside the usual numerical tolerance', () => {
  const counts = [...solved, ...items].flatMap((p) => p.fields).filter((f) => /^n[456]$/.test(f.id));
  expect(counts).toHaveLength(4);
  for (const f of counts) {
    const n = Number(f.id[1]),
      value = (n * (n - 1)) / 2;
    expect(markField(String(value), f)).toBe('right');
    expect(markField(String(value + 0.09), f)).toBe('wrong');
  }
});
it('guards the rightward rolling contract before dividing by radius', () => {
  for (const [r, v] of [
    [0, 2],
    [-1, 2],
    [0.3, -1],
    [Infinity, 1],
    [1, NaN],
  ] as const) {
    expect(wheelAt(r, v)).toBeNull();
    expect(() => wheelVelocity(r, v, [0, 0])).toThrow(RangeError);
  }
  expect(Math.hypot(...wheelVelocity(0.3, 2, [0, 0]))).toBe(0);
});
it('brackets both horizontal velocity tangents and excludes the end stops', () => {
  for (const l of [100, 140, 200]) {
    const t = zeroAcceleration(40, l, 100)!;
    const a = (x: number) => piston(40, l, x, 100).aB![0];
    for (const angle of [t, 2 * Math.PI - t]) {
      expect(Math.abs(a(angle))).toBeLessThan(4e-7);
      expect(a(angle - 1e-6) * a(angle + 1e-6)).toBeLessThan(0);
    }
    expect(a(0)).toBeLessThan(0);
    expect(a(Math.PI)).toBeGreaterThan(0);
  }
});
it('separates stroke from acceleration and the Coriolis component from transverse acceleration', () => {
  const rig = { dMm: 200, rMm: 100, LMm: 180, rodMm: 270 };
  expect(velocitiesAt(rig, (2 * Math.PI) / 3, Math.PI).vR).toBeLessThan(0);
  expect(accelerationsAt(rig, (2 * Math.PI) / 3, Math.PI).aR).toBeGreaterThan(0);
  const reversal = accelerationsAt(rig, (7 * Math.PI) / 6, Math.PI);
  expect(Math.abs(reversal.coriolis!)).toBeLessThan(1e-12);
  expect(Math.abs(reversal.path!)).toBeGreaterThan(0.1);
});

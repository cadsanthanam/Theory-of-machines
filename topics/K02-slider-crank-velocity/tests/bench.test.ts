import { it, expect } from 'vitest';
import { bench } from '../bench';
import { lesson } from '../lesson';
import { trace } from '../../../src/shared/plant/bench/spec';
import { project } from '../../../src/shared/plant/bench/Plate';
import ref from './reference.json';
// The station's finding against the independent reference peaks: case 0 is the 140 mm rod (K02-F8), case 1 the 100 mm rod (K02-F12), case 2 the 280 mm rod (K02-F13).
const peakOf = (id: string) => { const p = ref.peaks.find((x) => x.id === id)!; return { speed: p.speed, theta: p.thetaRad <= Math.PI ? p.thetaRad : 2 * Math.PI - p.thetaRad }; };
it.each([[0, 'K02-F8'], [1, 'K02-F12'], [2, 'K02-F13']] as const)('case %i: the peak stop and the outcome speed are those of reference fixture %s', (choice, id) => {
  const s = bench(choice), p = peakOf(id);
  expect(Math.abs(s.stops[1]! * Math.PI - p.theta)).toBeLessThan(1e-6);
  expect(s.outcome).toContain(p.speed.toFixed(2) + ' m/s');
  expect(s.outcome).toContain('4.00 m/s');
  expect(s.why[0]).toContain(Math.round((p.theta * 180) / Math.PI) + '°');
});
it('the lesson has the six Concepts blocks of topic SSOT 3.1 (C1 to C6)', () => { expect(lesson.concepts.length).toBe(6); });
it.each([0, 1, 2, 3])('case %i is finite, reachable, stops in order and has concise copy', (choice) => {
  const s = bench(choice);
  expect(s.stops[0]).toBeGreaterThan(0);
  expect(s.stops[1]).toBeGreaterThan(s.stops[0]);
  expect(s.stops[2]).toBe(1);
  expect(s.id).toBe(lesson.id);
  for (const sentence of [s.question, s.outcome, ...s.why, s.learned, ...s.captions, ...s.cases]) {
    expect(sentence).not.toMatch(/NaN|undefined|Infinity|\b(force|power|load)\b/i);
    for (const phrase of sentence.split(/[.?!] +/))
      expect(phrase.split(/\s+/).length, phrase).toBeLessThanOrEqual(25);
  }
  const dots = trace(s);
  if (s.interval > 0) expect(dots[0]!.length).toBe(Math.floor((1 + 1e-10) / s.interval) + 1);
  for (const t of [...s.stops, ...Array.from({ length: 61 }, (_, i) => i / 60)]) {
    const f = s.frame(t);
    expect(JSON.stringify(f)).not.toContain('null');
    expect(f.read).not.toMatch(/NaN|Infinity|undefined/);
    for (const p of f.parts) {
      const [x, y] = project(s, p.p);
      expect(x >= 0 && x <= 640 && y >= 0 && y <= 360, JSON.stringify([p, t, x, y])).toBe(true);
    }
    for (const a of f.arrows ?? []) expect(Math.hypot(...a.value)).toBeLessThanOrEqual(a.max + 1e-7);
  }
});

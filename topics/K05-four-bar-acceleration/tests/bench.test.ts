import { it, expect } from 'vitest';
import { bench } from '../bench';
import { lesson } from '../lesson';
import { trace } from '../../../src/shared/plant/bench/spec';
import { project } from '../../../src/shared/plant/bench/Plate';
import ref from './reference.json';
// The station finding against the chapter reference output: at the rocker end's stops a_B = 5.2827 m/s2 (48.19 degrees) and 1.5155 m/s2 (240 degrees)
// at 10 rad/s, and 21.13 m/s2 at 20 rad/s (K05-F10); the crank pin's a_A is omega2^2 a = 3 and 12 m/s2. The bench prints three significant figures.
it.each([[0, '5.28', '3'], [1, '1.52', '3'], [2, String(Number(ref.f10.extended.toPrecision(3))), '12']] as const)('case %i: the outcome gives the reference a_B %s m/s² at the stop and a_A %s m/s²', (choice, aB, aA) => {
  expect(bench(choice).outcome).toBe('At the stop B has zero speed and acceleration ' + aB + ' m/s², while A accelerates at ' + aA + ' m/s².');
});
it('the lesson has the seven Concepts blocks of topic SSOT 3.1', () => { expect(lesson.concepts.length).toBe(7); });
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

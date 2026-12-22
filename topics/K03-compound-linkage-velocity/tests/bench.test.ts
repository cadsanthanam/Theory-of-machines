import { it, expect } from 'vitest';
import { bench } from '../bench';
import { lesson } from '../lesson';
import { trace } from '../../../src/shared/plant/bench/spec';
import { project } from '../../../src/shared/plant/bench/Plate';
// The station finding against the chapter reference output for the 100 mm crank (K03-F9): peak ratio 3.000, time ratio 2.000 (the return takes
// 50 percent of the forward time) and the ram stops at 210 and 330 degrees, so the forward stroke uses 240 degrees of crank travel.
it('case 0: the outcome and Why? give the K03-F9 peak ratio 3.00, the 50 percent return time and the 240 / 120 degree split of the reference', () => {
  const s = bench(0);
  // reference output, crank 100: peak ratio 3.000 and time ratio 2.000, so the return takes 50 percent of the forward time
  expect(s.outcome).toBe('The return peak is 3.00 times the forward peak, in 50% of the forward time.');
  expect(s.why[0]).toBe('Forward uses 240° of crank travel. Return uses 120°.');
});
it('the lesson has the five Concepts blocks of topic SSOT 3.1', () => { expect(lesson.concepts.length).toBe(5); });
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

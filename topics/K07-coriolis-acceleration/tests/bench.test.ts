import { it, expect } from 'vitest';
import { bench } from '../bench';
import { lesson } from '../lesson';
import { trace } from '../../../src/shared/plant/bench/spec';
import { project } from '../../../src/shared/plant/bench/Plate';
// The station finding against the chapter reference output ("K07 Experiment preset: arm 2 rad/s, block sliding 0.5 m/s ... Coriolis 2 w v = 2.0 m/s2"),
// which is fixture K07-F1: the size is printed to three significant figures by the bench, so 2.0 reads "2.00 m/s²".
it('case 0 gives the reference Coriolis part, 2 ω v = 2.0 m/s² on the anticlockwise side (K07-F1); sliding inward (case 3) gives the same size on the clockwise side', () => {
  const s = bench(0), inward = bench(3);
  expect(s.outcome).toBe('Turning and sliding together add 2.00 m/s² across the slot, anticlockwise from the outward direction.');
  expect(s.why[1]).toBe('Twice the turn rate times the sliding speed gives 2.00 m/s².');
  expect(inward.outcome).toBe('Turning and sliding together add 2.00 m/s² across the slot, clockwise from the outward direction.');
});
it('with the block locked (case 1) or the arm stopped (case 2) the outcome names no Coriolis part', () => {
  expect(bench(1).outcome).toBe('The locked block follows a circle with no Coriolis acceleration.');
  expect(bench(2).outcome).toBe('With the arm stopped the block slides steadily and has zero acceleration.');
});
it('the lesson has the six Concepts blocks of topic SSOT 3.1', () => { expect(lesson.concepts.length).toBe(6); });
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

import { peakRockerEndSpeed } from '../model';
import { PRESET } from '../view';
import { it, expect } from 'vitest';
import { bench } from '../bench';
import { lesson } from '../lesson';
import { trace } from '../../../src/shared/plant/bench/spec';
import { project } from '../../../src/shared/plant/bench/Plate';
it('uses the independent chapter reference for the station finding', () => {
  const s = bench();
  expect([s.outcome, ...s.why].join(' ')).toContain('0.43 m/s');
  expect(lesson.concepts.length).toBe(7);
});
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

it('resolves the two rocker peaks using the two signed extrema from the chapter reference', () => {
  const forward = peakRockerEndSpeed(PRESET, 10, 3600, 1)!;
  const back = peakRockerEndSpeed(PRESET, 10, 3600, -1)!;
  expect(forward.speed).toBeCloseTo(0.3037, 4);
  expect(back.speed).toBeCloseTo(0.4265, 4);
  expect((forward.theta * 180) / Math.PI).toBeCloseTo(123.88, 2);
  expect((back.theta * 180) / Math.PI).toBeCloseTo(354.52, 2);
  expect(peakRockerEndSpeed(PRESET, 10)).toEqual(back);
});

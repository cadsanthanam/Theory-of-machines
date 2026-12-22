import { peakRockerEndSpeed } from '../model';
import { PRESET } from '../view';
import { it, expect } from 'vitest';
import { bench } from '../bench';
import { lesson } from '../lesson';
import { trace } from '../../../src/shared/plant/bench/spec';
import { project } from '../../../src/shared/plant/bench/Plate';
import reference from './reference.json';
// The station finding against the reference: the greatest rocker-end speed K01-F10 (0.4265 m/s at 354.52 degrees, 10 rad/s), the crank pin's
// 0.30 m/s (K01-F1) and the two rocker stops of the chapter reference output (48.19 and 240.00 degrees). The bench prints m/s to two decimals.
it.each([[0, 10], [1, 20]] as const)('case %i (%i rad/s): the outcome and Why? give the K01-F10 peak, the pin speed and the two stops of the reference', (choice, w) => {
  const s = bench(choice), f10 = reference.peaks.find((p) => p.id === 'K01-F10')!, pin = Math.hypot(...(reference.cases.find((c) => c.id === 'K01-F1')!.expected.vA as [number, number]));
  expect(s.outcome).toBe('The crank pin keeps moving at ' + ((pin * w) / 10).toFixed(2) + ' m/s while the rocker end stops twice each turn.');
  expect(s.why[0]).toBe('At its fastest B reaches ' + ((f10.speed * w) / 10).toFixed(2) + ' m/s at ' + Math.round((f10.thetaRad * 180) / Math.PI) + '° of crank turn.');
  // 48.19 and 240.00 degrees in the reference output round to the whole degrees the bench prints (the model's stops are tested in model.test.ts)
  expect(s.why[1]).toBe('The crank and coupler line up at 48° and 240°.');
});
it('the first caption about the dots says that the flashes are equal times apart, and they are', () => {
  const s = bench(0);
  expect(s.captions[0]).toBe('Each dot marks one flash, and the flashes are equal times apart. Wide gaps mean fast motion. Close gaps mean slow motion.');
  // one flash every 0.02 s: at 10 rad/s the crank pin turns 0.2 rad between neighbours, so its dots are all 2 x 30 sin(0.1) mm apart
  const a = trace(s)[0]!;
  for (let i = 1; i < a.length; i++) expect(Math.hypot(a[i]![0] - a[i - 1]![0], a[i]![1] - a[i - 1]![1])).toBeCloseTo(60 * Math.sin(0.1), 6);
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

it('resolves the two rocker peaks using the two signed extrema from the chapter reference', () => {
  const forward = peakRockerEndSpeed(PRESET, 10, 3600, 1)!;
  const back = peakRockerEndSpeed(PRESET, 10, 3600, -1)!;
  expect(forward.speed).toBeCloseTo(0.3037, 4);
  expect(back.speed).toBeCloseTo(0.4265, 4);
  expect((forward.theta * 180) / Math.PI).toBeCloseTo(123.88, 2);
  expect((back.theta * 180) / Math.PI).toBeCloseTo(354.52, 2);
  expect(peakRockerEndSpeed(PRESET, 10)).toEqual(back);
});

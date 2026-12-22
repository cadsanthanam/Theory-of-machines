import { it, expect } from 'vitest';
import { bench } from '../bench';
import { lesson } from '../lesson';
import { trace } from '../../../src/shared/plant/bench/spec';
import { project } from '../../../src/shared/plant/bench/Plate';
import ref from './reference.json';
// The station finding against the reference: the stop accelerations of K06-F9 (100 rad/s) and K06-F11 (200 rad/s), printed by the bench to three
// significant figures below 1000 m/s² and as whole numbers above; the zero of K06-F4 and the piston speed there for the Why? line.
// Piston speed by hand from the slider-crank closed form: |v| = r ω |sin θ + r sin θ cos θ / sqrt(l² - r² sin² θ)|, r 0.04 m, l 0.14 m, ω 100 rad/s.
const pistonSpeed = (t: number) => 0.04 * 100 * Math.abs(Math.sin(t) + (0.04 * Math.sin(t) * Math.cos(t)) / Math.sqrt(0.14 ** 2 - (0.04 * Math.sin(t)) ** 2));
const accText = (a: number) => (Math.abs(a) >= 1000 ? String(Math.round(Math.abs(a))) : String(Number(Math.abs(a).toPrecision(3)))) + ' m/s²';
it.each([[0, 'K06-F9'], [3, 'K06-F11']] as const)('case %i: the outcome gives the stop accelerations of reference fixture %s', (choice, id) => {
  const f = ref.stops.find((x) => x.id === id)!;
  expect(bench(choice).outcome).toBe('The slider reverses at ' + accText(f.extended) + ' at the extended stop and ' + accText(f.folded) + ' at the folded stop.');
});
it('case 0: the first pause and the Why? line are at the reference zero of the acceleration (K06-F4), with the hand closed-form piston speed there', () => {
  const s = bench(0);
  expect(Math.abs(s.stops[0]! * 2 * Math.PI - ref.zero.thetaRad)).toBeLessThan(1e-9);
  expect(s.why[0]).toBe('At ' + Math.round((ref.zero.thetaRad * 180) / Math.PI) + '° the speed reaches ' + pistonSpeed(ref.zero.thetaRad).toFixed(2) + ' m/s and acceleration vanishes.');
  expect(pistonSpeed(ref.zero.thetaRad)).toBeCloseTo(4.161, 3); // the greatest piston speed K02-F8 prints in topic SSOT 5.1 of K02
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

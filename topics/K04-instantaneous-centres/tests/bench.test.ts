import { it, expect } from 'vitest';
import { bench } from '../bench';
import { lesson } from '../lesson';
import { trace } from '../../../src/shared/plant/bench/spec';
import { project } from '../../../src/shared/plant/bench/Plate';
// Fixture K04-F1 (topic SSOT 5.1), closed form: R 0.100 m, centre 1.00 m/s, so 10 rad/s; the top is 0.2 m from the contact.
it('case 0 wheel: the outcome names the contact point and the Why? gives the K04-F1 speeds, top 2.00 m/s and hub 1.00 m/s', () => {
  const s = bench(0), w = 1.0 / 0.1;
  expect(s.outcome).toBe('For this instant the whole wheel turns about the point that touches the track, and no pin holds it there.');
  expect(s.why[0]).toBe('The top moves at ' + (w * 0.2).toFixed(2) + ' m/s while the hub moves at ' + (w * 0.1).toFixed(2) + ' m/s.');
  expect(s.why[0]).toContain('2.00 m/s');
  expect(s.why[0]).toContain('1.00 m/s');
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

it.each([0, 3])('wheel case %i keeps velocity arrows and normals at the current contact', (choice) => {
  const s = bench(choice);
  for (const t of [0, 0.17, ...s.stops, 0.93]) {
    const x = (100 * (choice === 3 ? 90 : 5) * t * Math.PI) / 180;
    const f = s.frame(t);
    const hub = f.parts.find((p) => p.kind === 'wheel')!.p;
    expect(hub[0]).toBeCloseTo(x, 10);
    expect(hub[1]).toBe(100);
    const contact = [hub[0], 0];
    const positions = [contact, hub, [hub[0], 200], [hub[0] + 100, 100]];
    const velocities = [[0, 0], [1, 0], [2, 0], [1, -1]];
    expect(f.targets!.map(([name]) => name)).toEqual(['P', 'C', 'T', 'S']);
    expect(f.targets!.map(([, p]) => p)).toEqual(positions);
    expect(f.arrows!.map((a) => a.at)).toEqual(positions);
    for (const [i, a] of f.arrows!.entries()) {
      expect(a.value[0]).toBeCloseTo(velocities[i]![0]!, 10);
      expect(a.value[1]).toBeCloseTo(velocities[i]![1]!, 10);
    }
    const [top, crossing, side] = f.paths![0]!.pts;
    expect(crossing).toEqual(contact);
    expect(top![0]).toBeCloseTo(x, 10);
    expect(side![0] - x).toBeCloseTo(side![1], 10);
    expect(f.handle).toEqual(contact);
    expect(s.frame(t, 3).handle).toEqual(positions[3]);
  }
});

it('keeps previous 30 degree contacts on the track while the latest trace ends at each live target', () => {
  const s = bench(3);
  for (const [i, t] of [0, ...s.stops].entries()) {
    const f = s.frame(t);
    expect(f.flags).toHaveLength(i + 1);
    f.flags!.forEach(([[x, y]], j) => {
      expect(x).toBeCloseTo((100 * j * Math.PI) / 6, 10);
      expect(y).toBe(0);
    });
    const paths = f.paths!.slice(1);
    expect(paths).toHaveLength(6);
    for (const [j, path] of paths.entries()) {
      const target = f.targets![1 + Math.floor(j / 2)]![1];
      expect(path.pts.at(-1)![0]).toBeCloseTo(target[0], 10);
      expect(path.pts.at(-1)![1]).toBeCloseTo(target[1], 10);
    }
  }
});

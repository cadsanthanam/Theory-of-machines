// D04 written sections: every number against draft/fixtures.json and tests/content-reference.json (both written by Python without the
// model), the choices, and the rules for questions.
import { describe, expect, it } from 'vitest';
import { adviceFor } from '../../../src/shared/gears/lesson';
import type { GearProblem } from '../../../src/shared/gears/lesson';
import { markAll } from '../../../src/shared/learning/grade';
import type { NumberField } from '../../../src/shared/learning/grade';
import file from '../draft/fixtures.json';
import extra from './content-reference.json';
import { items, solved, HINTS } from '../content';
import { lesson } from '../lesson';
import { metadata } from '../topic';

const fx = (id: string) => file.fixtures.find((f) => f.id === `D04-${id}`)!;
// A figure of the reference holds one value; a list may hold one value list or a list of figures.
const val = (id: string, ...path: (string | number)[]): number => {
  const node = path.reduce((o: unknown, k) => {
    const held = (o as { value?: unknown }).value;
    return typeof k === 'number' && Array.isArray(held) ? held[k] : (o as Record<string | number, unknown>)[k];
  }, fx(id).expected as unknown);
  return typeof node === 'number' ? node : (node as { value: number }).value;
};
const all = [...solved, ...items];
const byId = (id: string) => all.find((p) => p.id === `D04-${id}`)!;
const DEG = 180 / Math.PI;

type Row = readonly [problem: string, field: string, fixture: string, path: readonly (string | number)[], factor?: number];
const delays = (p: string, prefix: string, f: string, path: readonly (string | number)[], n: number): Row[] => Array.from({ length: n }, (_, i) => [p, `${prefix}${i + 1}`, f, [...path, i], DEG] as const);
const rows: readonly Row[] = [
  ['P001', 'W', 'F2-2', ['workPerCycleJ']], ['P001', 'Tm', 'F2-2', ['meanTorqueNm']],
  ['P002', 'W', 'F10', ['workPerCycleJ']], ['P002', 'Tm', 'F10', ['meanTorqueNm']], ['P002', 'dE', 'F10', ['fluctuationJ']], ['P002', 'T450', 'F10', ['largestAndSmallestTorqueNm', 0]],
  ...delays('P004', 'd', 'F11', ['firingDelaysRad'], 6),
  ['P005', 'dE1', 'F1', ['oneCylinderFluctuationJ']], ['P005', 'dE3', 'F1', ['fluctuationJ']], ['P005', 'dEeq', 'F1', ['equalBasisFluctuationJ']], ['P005', 'r', 'F1', ['equalBasisRatio']],
  ['P006', 'dE2', 'F12', ['fluctuationJ']], ['P006', 'dE1', 'F12', ['oneCylinderFluctuationJ']], ['P006', 'r', 'F12', ['equalBasisRatio']],
  ['P007', 'r2', 'F2-2', ['equalBasisRatio']], ['P007', 'r3', 'F2-3', ['equalBasisRatio']], ['P007', 'r4', 'F2-4', ['equalBasisRatio']], ['P007', 'r6', 'F2-6', ['equalBasisRatio']],
  ['P012', 'dEeq', 'F10', ['equalBasisFluctuationJ']], ['P012', 'r', 'F10', ['equalBasisRatio']],
  ['P008', 'Tm2', 'F4', ['meanTorqueNm']], ['P008', 'dE2', 'F4', ['fluctuationJ']], ['P008', 'r', 'F4', ['equalBasisRatio']],
  ['P009', 'dE', 'F2-2u', ['fluctuationJ']], ['P009', 'CE', 'F2-2u', ['coefficientOfFluctuationOfEnergy']],
  ['P010', 'dE', 'F9', ['fluctuationJ']], ['P010', 'CE', 'F9', ['coefficientOfFluctuationOfEnergy']],
  ['P011', 'dE', 'F6', ['fluctuationJ']], ['P011', 'r', 'F6', ['equalBasisRatio']],
  ['P101', 'T420', 'F13', ['torqueNm']], ['P102', 'W', 'F14', ['workPerCycleJ']], ['P102', 'Tm', 'F14', ['meanTorqueNm']],
  ...delays('P103', 'd', 'F15', ['firingDelaysRad'], 5), ...delays('P104', 'a', 'F16', ['delaysOrder132Rad'], 3), ...delays('P104', 'b', 'F16', ['delaysOrder123Rad'], 3),
  ['P105', 'dE', 'F14', ['fluctuationJ']], ['P105', 'CE', 'F14', ['coefficientOfFluctuationOfEnergy']], ['P106', 'r', 'F14', ['equalBasisRatio']],
  ['P108', 'dE90', 'F17', ['at90Deg', 'fluctuationJ']], ['P108', 'dE180', 'F17', ['at180Deg', 'fluctuationJ']],
];
// Figures the fixtures do not hold: written by reference/make_content_reference.py.
const others: readonly (readonly [string, string, number])[] = [
  ['P001', 'T90', extra.values.pair_at_90], ['P001', 'T450', extra.values.pair_at_90], ['P001', 'T540', 0], ['P001', 'T630', extra.values.pair_at_630],
  ['P010', 'times', extra.values.bunched_over_even], ['P009', 'extra', extra.values.close_less_one], ['P108', 'ratio', extra.values.ninety_over_half_turn],
];

describe('answers against the independent reference', () => {
  it.each(rows.map((r) => [r[0], r[1], r] as const))('%s %s', (_p, _f, [problem, field, fixture, path, factor]) => {
    const want = val(fixture, ...path) * (factor ?? 1), got = (byId(problem).fields.find((f) => f.id === field) as NumberField).expected;
    // The fixtures print torques and energies to six decimals.
    expect(Math.abs(got - want)).toBeLessThanOrEqual(2e-6 * Math.max(1, Math.abs(want)));
  });
  it.each(others.map((r) => [r[0], r[1], r] as const))('%s %s (hand figure)', (_p, _f, [problem, field, want]) => {
    expect((byId(problem).fields.find((f) => f.id === field) as NumberField).expected).toBeCloseTo(want, 5);
  });
  it('has a reference for every number asked', () => {
    const listed = [...rows.map(([p, f]) => `D04-${p} ${f}`), ...others.map(([p, f]) => `D04-${p} ${f}`)];
    expect(listed.sort()).toEqual(all.flatMap((p) => p.fields.filter((f) => f.kind === 'number').map((f) => `${p.id} ${f.id}`)).sort());
  });
  it('chooses what the reference gives', () => {
    const picked = (p: string, f: string) => { const c = byId(p).fields.find((x) => x.id === f)!; return c.kind === 'choice' ? c.options[c.answer]! : ''; };
    const degreesOf = (id: string, key: string, n: number) => Array.from({ length: n }, (_, i) => `${Math.round(val(id, key, i) * DEG)}°`).join(', ');
    expect([picked('P003', 'a3'), picked('P003', 'a4'), picked('P003', 'a6')]).toEqual([degreesOf('F2-3', 'firingDelaysRad', 3), degreesOf('F2-4', 'firingDelaysRad', 4), degreesOf('F2-6', 'firingDelaysRad', 6)]);
    expect([picked('P003', 'b3'), picked('P003', 'b2')]).toEqual(['0°, 120°, 240°', '0°, 180°']);
    const order = (fx('F3').expected as unknown as { delaysOrder1342Rad: { value: number[] } }).delaysOrder1342Rad.value;
    expect(picked('P003', 'c')).toBe(order.map((r) => `${Math.round(r * DEG)}°`).join(', '));
    expect(picked('P104', 'change')).toBe('no');
    expect(picked('P107', 'pick')).toMatch(/^A\. /);
    expect(val('F2-2', 'fluctuationJ')).toBeLessThan(val('F2-2u', 'fluctuationJ'));
  });
});

const strings = (v: unknown): string[] => (typeof v === 'string' ? [v] : v && typeof v === 'object' ? Object.values(v).flatMap(strings) : []);
const { topicId: _topic, overview: { prior, ...overview }, recap: { recall, ...recap }, ...rest } = lesson; void _topic;
const learner = [
  ...strings({ overview, recap, ...rest }), ...prior.flatMap((p) => [p.label, p.text]), ...recall.flatMap((r) => [r.prompt, r.answer]),
  ...all.flatMap((p) => [p.prompt, p.hint ?? '', p.explanation, ...(p.given ?? []), ...(p.methods ?? []).flatMap((m) => m.steps), ...p.fields.flatMap((f) => [f.label, ...(f.kind === 'choice' ? f.options : [])]), ...strings(p.advice), ...(HINTS[p.id] ?? [])]),
];

describe('numbers in the text', () => {
  // Every number of two or more digits a learner reads is a value of the reference, at the digits printed (or to four figures).
  const pool: number[] = [];
  const collect = (v: unknown): void => {
    if (typeof v === 'number') { const x = Math.abs(v); pool.push(x, x * DEG); } else if (v && typeof v === 'object') Object.values(v).forEach(collect);
  };
  collect(file.fixtures); collect(extra.values);
  const found = (token: string) => {
    const digits = token.split('.')[1]?.length ?? 0, t = Number(token);
    return pool.some((p) => Math.abs(p - t) <= 0.5 * 10 ** -digits + 1e-9 * t || Number(p.toPrecision(4)) === t);
  };
  const tokens = (s: string) => [...s.matchAll(/(?<![\w./])\d+(?:\.\d+)?(?![\w])/g)].map((m) => m[0]);
  it('is in the reference', () => {
    expect(learner.flatMap((s) => tokens(s).filter((t) => t.replace('.', '').length > 1 && !found(t)).map((t) => `${t} in "${s.slice(0, 60)}"`))).toEqual([]);
  });
  it('would notice a wrong one', () => { expect(found('679.5')).toBe(true); expect(found('683.1')).toBe(false); });
});

describe('questions and feedback', () => {
  it('has a worked or practice problem for every method and two questions for every objective', () => {
    expect([solved.filter((p) => p.kind === 'worked').length, solved.filter((p) => p.kind === 'practice').length]).toEqual([7, 5]);
    expect(items.map((p) => p.lo)).toEqual(metadata.objectives.flatMap((o) => [o.id, o.id]));
    expect(new Set(all.map((p) => p.id)).size).toBe(all.length);
  });
  const answers = (p: GearProblem) => p.fields.map((f) => (f.kind === 'choice' ? String(f.answer) : f.expected.toFixed(f.decimals)));
  it.each(all.filter((p) => p.kind !== 'worked').map((p) => [p.id, p] as const))('%s: the printed answers are right, and every slip is wrong and is named by its own reply', (_, p) => {
    const good = answers(p);
    expect(markAll(good, p.fields).allRight).toBe(true);
    p.fields.forEach((f, i) => {
      const advice = p.advice![f.id]!;
      const reply = (v: string) => { const values = good.map((x, k) => (k === i ? v : x)), res = markAll(values, p.fields); expect(res.marks[i], `${f.id} ${v}`).toBe('wrong'); return adviceFor(p, values, res); };
      if (f.kind === 'choice') {
        if ('slips' in advice) throw new Error('A choice needs one reply per option');
        expect(f.answer).toBeGreaterThanOrEqual(0);
        expect(advice).toHaveLength(f.options.length);
        f.options.forEach((_o, k) => { if (k !== f.answer) { expect(advice[k]!.length).toBeGreaterThan(20); expect(reply(String(k))).toContain(advice[k]); } });
        return;
      }
      if (!('slips' in advice)) throw new Error('A number needs its slips');
      for (const s of advice.slips) expect(reply(String(s.value))).toContain(s.says);
      expect(reply(String(f.expected + 0.37 * Math.abs(f.expected) + 111.3))).toContain(advice.otherwise);
    });
  });
});

describe('hints', () => {
  it('gives every practice problem and question its hints, opened from the figure place of its card', () => {
    const asked = [...solved, ...items].filter((p) => p.kind !== 'worked');
    expect(Object.keys(HINTS).sort()).toEqual(asked.map((p) => p.id).sort());
    for (const p of asked) { expect(HINTS[p.id]!.length).toBeGreaterThanOrEqual(2); expect([p.figure, p.hint]).toEqual(['hints-' + p.id, undefined]); }
  });
});

describe('language', () => {
  it('has no internal names', () => { for (const s of learner) expect(s).not.toMatch(/\bD0\d\b|\bLO\d|\bF\d\d?\b|fixture|infeasible|underdetermined|singular|unsupported|undefined|NaN/); });
  it('gives each concept check one reply per option, and only the right one says so', () => {
    for (const c of lesson.concepts) { const k = c.check!; expect(k.replies).toHaveLength(k.options.length); k.replies.forEach((r, i) => expect(r.startsWith('Right')).toBe(i === k.answer)); }
  });
  it('recalls every objective, links to the earlier lesson by title and ends the scope line as agreed', () => {
    expect(lesson.recap.recall.map((r) => r.objective)).toEqual(metadata.objectives.map((o) => o.id));
    expect(lesson.overview.prior.map((p) => p.label)).toEqual(['Four-stroke idealized torque']);
    expect(lesson.scope.endsWith('Draft content, faculty review pending.')).toBe(true);
  });
});

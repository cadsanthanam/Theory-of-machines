// D11 written sections: every number against draft/fixtures.json and tests/content-reference.json (both written by Python without the model),
// the printed arithmetic, and the rules for questions.
import { describe, expect, it } from 'vitest';
import { adviceFor } from '../../../src/shared/gears/lesson';
import type { GearProblem } from '../../../src/shared/gears/lesson';
import { markAll } from '../../../src/shared/learning/grade';
import type { NumberField } from '../../../src/shared/learning/grade';
import file from '../draft/fixtures.json';
import extra from './content-reference.json';
import { HINTS, items, numbers, solved, w3Middle } from '../content';
import { lesson } from '../lesson';
import { metadata } from '../topic';
import { PORTER, WATT_SAME_ARMS, pointOf, rpmOf, runOf } from '../view';

const fx = (id: string) => file.fixtures.find((f) => f.id === `D11-${id}`)!;
const val = (id: string, ...path: (string | number)[]) => (path.reduce((o, k) => (o as Record<string | number, unknown>)[k], fx(id).expected as unknown) as { value: number | string }).value;
const all = [...solved, ...items];
const byId = (id: string) => all.find((p) => p.id === `D11-${id}`)!;
const CLASSES = ['stable', 'isochronous', 'unstable'];

describe('answers against the independent reference', () => {
  // [problem, field, fixture, path, factor from the fixture's unit to the page's]
  const M = 1000;
  type Row = readonly [problem: string, field: string, fixture: string, path: readonly (string | number)[], factor?: number];
  const rows: readonly Row[] = [
    ['P001', 'h1', 'F19', ['low', 'heightM'], M], ['P001', 'h2', 'F19', ['high', 'heightM'], M], ['P001', 'N1', 'F19', ['low', 'speed']], ['P001', 'N2', 'F19', ['high', 'speed']], ['P001', 'lift', 'F19', ['sleeveLiftM'], M], ['P001', 'range', 'F19', ['speedRange']], ['P001', 'sens', 'F19', ['sensitiveness']], ['P001', 'watt', 'F19', ['wattSpeedAtLow']],
    ['P002', 'Nr', 'F20', ['at_0_18', 'rise', 'speed']], ['P002', 'Nf', 'F20', ['at_0_18', 'fall', 'speed']], ['P002', 'band', 'F20', ['at_0_18', 'deadBand']], ['P002', 'share', 'F20', ['at_0_18', 'deadBandShare']],
    ['P003', 'S1', 'F21', ['springForceLowN']], ['P003', 'S2', 'F21', ['springForceHighN']], ['P003', 'lift', 'F21', ['liftM'], M], ['P003', 'k', 'F21', ['springStiffnessNPerM']],
    ['P004', 'h75', 'F22', ['at75', 'heightM'], M], ['P004', 'r75', 'F22', ['at75', 'radiusM'], M], ['P004', 'h80', 'F22', ['at80', 'heightM'], M], ['P004', 'r80', 'F22', ['at80', 'radiusM'], M], ['P004', 'rise', 'F22', ['riseM'], M],
    ['P005', 'h', 'F23', ['heightM'], M], ['P005', 'Nr', 'F23', ['rise', 'speed']], ['P005', 'Nf', 'F23', ['fall', 'speed']], ['P005', 'band', 'F23', ['deadBand']], ['P005', 'share', 'F23', ['deadBandShare']],
    ['P006', 'S1', 'F24', ['springForceLowN']], ['P006', 'S2', 'F24', ['springForceHighN']], ['P006', 'lift', 'F24', ['liftM'], M], ['P006', 'k', 'F24', ['springStiffnessNPerM']],
    ['P101', 'N', 'F25', ['speed']], ['P102', 'N1', 'F26', ['low', 'speed']], ['P102', 'N2', 'F26', ['high', 'speed']], ['P102', 'range', 'F26', ['speedRange']], ['P102', 'sens', 'F26', ['sensitiveness']],
    ['P103', 'Nr', 'F27', ['rise', 'speed']], ['P103', 'Nf', 'F27', ['fall', 'speed']], ['P104', 'Nr', 'F28', ['riseSpeed']], ['P104', 'Nf', 'F28', ['fallSpeed']],
    ['P105', 'S1', 'F29', ['springForceLowN']], ['P105', 'S2', 'F29', ['springForceHighN']], ['P105', 'k', 'F29', ['springStiffnessNPerM']], ['P106', 'Siso', 'F30', ['isochronousSpringForceN']],
  ];
  it.each(rows.map((r) => [r[0], r[1], r] as const))('%s %s', (_p, _f, row) => {
    const [problem, field, fixture, path, factor = 1] = row;
    const want = (val(fixture, ...path) as number) * factor, got = (byId(problem).fields.find((f) => f.id === field) as NumberField).expected;
    expect(Math.abs(got - want)).toBeLessThanOrEqual(1e-8 * Math.max(1, Math.abs(want)));
  });
  it('has a reference row for every number asked', () => {
    expect(rows.map(([p, f]) => `D11-${p} ${f}`).sort()).toEqual(all.flatMap((p) => p.fields.filter((f) => f.kind === 'number').map((f) => `${p.id} ${f.id}`)).sort());
  });
  it('chooses the classes and devices of the reference', () => {
    const picked = (p: string, f: string) => { const c = byId(p).fields.find((x) => x.id === f)!; return c.kind === 'choice' ? c.options[c.answer] : ''; };
    expect(picked('P003', 'class')).toBe(val('F21', 'designClass'));
    expect(picked('P006', 'class')).toBe(val('F24', 'designClass'));
    expect([picked('P106', 'a'), picked('P106', 'b')]).toEqual([val('F30', 'cases', 0, 'stabilityClass'), val('F30', 'cases', 2, 'stabilityClass')]);
    expect(CLASSES).toContain(picked('P106', 'a'));
    expect([picked('P007', 'ripple'), picked('P007', 'mean'), picked('P008', 'mean'), picked('P008', 'ripple')]).toEqual(['the flywheel', 'the governor', 'the governor', 'the flywheel']);
    expect([picked('P107', 'dev'), picked('P108', 'dev'), picked('P108', 'fly')]).toEqual(['a heavier flywheel', 'a governor', 'no']);
    expect(w3Middle).toBeCloseTo(val('F21', 'speedAt0_135') as number, 8);
    // The text says the Watt governor with the same arms runs three times slower, in the lesson's example and in the first worked problem.
    expect(numbers.w1.N1 / numbers.w1watt).toBeCloseTo(3, 9);
    expect(rpmOf(runOf(PORTER).speedLow) / rpmOf(pointOf(WATT_SAME_ARMS, PORTER.radiusLowM).equilibriumSpeed)).toBeCloseTo(3, 9);
    expect(numbers.t6.high).toBeCloseTo(val('F30', 'cases', 0, 'speed_0_11') as number, 8);
  });
});

const strings = (v: unknown): string[] => (typeof v === 'string' ? [v] : v && typeof v === 'object' ? Object.values(v).flatMap(strings) : []);
const { topicId: _topic, overview: { prior, ...overview }, recap: { recall, ...recap }, ...rest } = lesson; void _topic;
const learner = [
  ...strings({ overview, recap, ...rest }), ...prior.flatMap((p) => [p.label, p.text]), ...recall.flatMap((r) => [r.prompt, r.answer]),
  ...all.flatMap((p) => [p.prompt, p.hint ?? '', p.explanation, ...(p.given ?? []), ...(p.methods ?? []).flatMap((m) => m.steps), ...p.fields.flatMap((f) => [f.label, ...(f.kind === 'choice' ? f.options : [])]), ...strings(p.advice), ...(HINTS[p.id] ?? [])]),
];

describe('numbers in the text', () => {
  // Every number of two or more digits a learner reads is a value of the reference, at the digits printed.
  const pool: number[] = [];
  const collect = (v: unknown): void => {
    if (typeof v === 'number') { const x = Math.abs(v); pool.push(x, x * 1000, x * (30 / Math.PI)); } else if (v && typeof v === 'object') Object.values(v).forEach(collect);
  };
  collect(file.fixtures); collect(extra.values);
  const found = (token: string) => {
    const digits = token.split('.')[1]?.length ?? 0, t = Number(token);
    return pool.some((p) => Math.abs(p - t) <= 0.5 * 10 ** -digits + 1e-9 * t);
  };
  it('is in the reference', () => {
    const missing = learner.flatMap((s) => [...s.matchAll(/(?<![\w./])\d+(?:\.\d+)?(?![\w])/g)].map((m) => m[0]).filter((t) => t.replace('.', '').length > 1 && !found(t)).map((t) => `${t} in "${s.slice(0, 60)}"`));
    expect(missing).toEqual([]);
  });
  it('would notice a wrong one', () => { expect(found('200.6')).toBe(true); expect(found('207.77')).toBe(false); });
});

describe('questions and feedback', () => {
  it('has a worked example and a practice problem for each method, and two questions for every objective', () => {
    expect(solved.map((p) => p.kind)).toEqual(['worked', 'worked', 'worked', 'practice', 'practice', 'practice', 'worked', 'practice']);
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
        expect(advice).toHaveLength(f.options.length);
        f.options.forEach((_o, k) => { if (k !== f.answer) { expect(advice[k]!.length).toBeGreaterThan(20); expect(reply(String(k))).toContain(advice[k]); } });
        return;
      }
      if (!('slips' in advice)) throw new Error('A number needs its slips');
      for (const s of advice.slips) expect(reply(String(s.value))).toContain(s.says);
      expect(reply(String(f.expected * 1.37 + 11.3))).toContain(advice.otherwise);
    });
  });
});

describe('hints', () => {
  it('gives every practice problem and question two hints, opened from the figure place of its card', () => {
    const asked = all.filter((p) => p.kind !== 'worked');
    expect(Object.keys(HINTS).sort()).toEqual(asked.map((p) => p.id).sort());
    for (const p of asked) { expect(HINTS[p.id]).toHaveLength(2); expect([p.figure, p.hint]).toEqual(['hints-' + p.id, undefined]); }
  });
});

describe('language', () => {
  it('has no internal names', () => { for (const s of learner) expect(s).not.toMatch(/\bD1[12]\b|\bLO\d|\bF\d\d\b|fixture|infeasible|undefined|NaN/); });
  it('gives each concept check one reply per option, and only the right one says so', () => {
    for (const c of lesson.concepts) { const k = c.check!; expect(k.replies).toHaveLength(k.options.length); k.replies.forEach((r, i) => expect(r.startsWith('Right.')).toBe(i === k.answer)); }
  });
  it('recalls every objective, links to earlier lessons by title and ends the scope line as agreed', () => {
    expect(lesson.recap.recall.map((r) => r.objective)).toEqual(metadata.objectives.map((o) => o.id));
    expect(lesson.overview.prior.map((p) => p.label)).toEqual(['Links, joints and constrained motion', 'Friction and inclined plane']);
    expect(lesson.scope.endsWith('Draft content, faculty review pending.')).toBe(true);
  });
});

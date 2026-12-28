// D12 written sections: every number against draft/fixtures.json and tests/content-reference.json (both written by Python without the model),
// the directions, and the rules for questions.
import { describe, expect, it } from 'vitest';
import { adviceFor } from '../../../src/shared/gears/lesson';
import type { GearProblem } from '../../../src/shared/gears/lesson';
import { markAll } from '../../../src/shared/learning/grade';
import type { NumberField } from '../../../src/shared/learning/grade';
import file from '../draft/fixtures.json';
import extra from './content-reference.json';
import { HINTS, items, solved } from '../content';
import { lesson } from '../lesson';
import { metadata } from '../topic';

const fx = (id: string) => file.fixtures.find((f) => f.id === `D12-${id}`)!;
// A vector of the reference holds one value list; a single figure holds one value.
const val = (id: string, ...path: (string | number)[]) => {
  const at = path.reduce((o: unknown, k) => (typeof k === 'number' ? ((o as { value: unknown[] }).value)[k] : (o as Record<string, unknown>)[k]), fx(id).expected as unknown);
  return (typeof at === 'number' ? at : (at as { value: number | string }).value);
};
const all = [...solved, ...items];
const byId = (id: string) => all.find((p) => p.id === `D12-${id}`)!;

type Row = readonly [problem: string, field: string, fixture: string, path: readonly (string | number)[]];
const rows: readonly Row[] = [
  ['W1', 'I', 'F6', ['I']], ['W1', 'H', 'F6', ['H', 0]], ['W1', 'Om', 'F6', ['Omega', 2]], ['W1', 'M', 'F6', ['size']], ['W1', 'F', 'F6', ['pair']], ['W1', 'front', 'F6', ['downwardFront']], ['W1', 'back', 'F6', ['downwardBack']],
  ['W2', 'I', 'F17', ['I']], ['W2', 'H', 'F17', ['H', 0]], ['W2', 'Om', 'F17', ['Omega', 2]], ['W2', 'M', 'F17', ['size']],
  ['W3', 'I', 'F19', ['I']], ['W3', 'H', 'F19', ['Iomega']], ['W3', 'Mw', 'F19', ['weightCouple']], ['W3', 'Om', 'F19', ['Omega_z']], ['W3', 'N', 'F19', ['Omega_rpm']], ['W3', 'T', 'F19', ['period']],
  ['P1', 'M', 'F15', ['size']], ['P1', 'F', 'F15', ['pair']],
  ['P2', 'I', 'F18', ['I']], ['P2', 'H', 'F18', ['H', 0]], ['P2', 'Om', 'F18', ['Omega', 2]], ['P2', 'M', 'F18', ['size']], ['P2', 'F', 'F18', ['pair']], ['P2', 'share', 'F18', ['weightShare']], ['P2', 'front', 'F18', ['rotorOnFront', 2]], ['P2', 'back', 'F18', ['rotorOnBack', 2]],
  ['P3', 'I', 'F20', ['I']], ['P3', 'Mw', 'F20', ['weightCouple']], ['P3', 'w', 'F20', ['omega']], ['P3', 'N', 'F20', ['omega_rpm']],
  ['T1', 'M', 'F21', ['size']], ['T2', 'N1200', 'F22', ['Omega_rpm_1200']], ['T2', 'N600', 'F22', ['Omega_rpm_600']], ['T3', 'M', 'F23', ['P103', 'size']],
  ['T7', 'front', 'F25', ['downwardFront']], ['T7', 'back', 'F25', ['downwardBack']], ['T8', 'F', 'F26', ['pair']],
];

describe('answers against the independent reference', () => {
  it.each(rows.map((r) => [r[0], r[1], r] as const))('%s %s', (_p, _f, [problem, field, fixture, path]) => {
    // A turn rate is asked as a size; the reference gives the component about its axis.
    const raw = val(fixture, ...path) as number, want = field === 'Om' ? Math.abs(raw) : raw, got = (byId(problem).fields.find((f) => f.id === field) as NumberField).expected;
    expect(Math.abs(got - want)).toBeLessThanOrEqual(1e-8 * Math.max(1, Math.abs(want)));
  });
  it('has a reference for every number asked', () => {
    // The turn rate of the toy gyroscope is given in the question itself, as half a revolution a second.
    const listed = [...rows.map(([p, f]) => `D12-${p} ${f}`), 'D12-P3 Om'];
    expect(listed.sort()).toEqual(all.flatMap((p) => p.fields.filter((f) => f.kind === 'number').map((f) => `${p.id} ${f.id}`)).sort());
    expect((byId('P3').fields.find((f) => f.id === 'Om') as NumberField).expected).toBeCloseTo(Math.PI, 12);
  });
  it('chooses the directions of the reference', () => {
    const picked = (p: string, f: string) => { const c = byId(p).fields.find((x) => x.id === f)!; return c.kind === 'choice' ? c.options[c.answer]!.replace('−', '-') : ''; };
    const BOW: Record<string, string> = { 'pitch-up': 'rises', 'pitch-down': 'falls', 'yaw-port': 'swings to port', 'yaw-starboard': 'swings to starboard' };
    expect(picked('W1', 'axisRotor')).toBe(val('F6', 'M_active_axis'));
    expect(picked('W1', 'axisShip')).toBe(val('F6', 'M_reactive_axis'));
    expect(picked('W1', 'bow')).toBe(BOW[val('F6', 'tendency') as string]);
    expect(picked('W2', 'axisRotor')).toBe(val('F17', 'M_active_axis'));
    expect([val('F17', 'tendency'), picked('W2', 'nose')]).toEqual(['pitch-down', 'drops']);
    expect(picked('P1', 'axisRotor')).toBe(val('F15', 'M_active_axis'));
    expect(picked('P1', 'bow')).toBe(BOW[val('F15', 'tendency') as string]);
    expect([picked('P1', 'frontWay'), (val('F15', 'rotorOnFront', 1) as number) < 0]).toEqual(['to starboard', true]);
    expect(picked('P2', 'axisDisc')).toBe(val('F18', 'M_active_axis'));
    expect(picked('W3', 'sense')).toBe((val('F19', 'sense') as string).split(' ')[0]);
    expect(picked('P3', 'sense')).toBe('clockwise');
    expect([picked('T3', 'axisRotor'), picked('T3', 'axisFrame')]).toEqual([val('F23', 'P103', 'M_active_axis'), val('F23', 'P103', 'M_reactive_axis')]);
    expect(['a', 'b', 'c'].map((f) => picked('T4', f))).toEqual(['spinReversed', 'turnReversed', 'bothReversed'].map((k) => val('F23', 'P104', k, 'M_active_axis')));
    expect([val('F24', 'P105'), picked('T5', 'bow')]).toEqual(['pitch-up', 'rises']);
    expect([val('F24', 'P106'), picked('T6', 'nose')]).toEqual(['yaw-starboard', 'swings right']);
    expect([picked('T8', 'frontWay'), (val('F26', 'rotorOnFront', 1) as number) < 0]).toEqual(['to starboard', true]);
  });
});

const strings = (v: unknown): string[] => (typeof v === 'string' ? [v] : v && typeof v === 'object' ? Object.values(v).flatMap(strings) : []);
const { topicId: _topic, overview: { prior, ...overview }, recap: { recall, ...recap }, ...rest } = lesson; void _topic;
const learner = [
  ...strings({ overview, recap, ...rest }), ...prior.flatMap((p) => [p.label, p.text]), ...recall.flatMap((r) => [r.prompt, r.answer]),
  ...all.flatMap((p) => [p.prompt, ...(HINTS[p.id] ?? []), p.explanation, ...(p.given ?? []), ...(p.methods ?? []).flatMap((m) => m.steps), ...p.fields.flatMap((f) => [f.label, ...(f.kind === 'choice' ? f.options : [])]), ...strings(p.advice)]),
];

describe('numbers in the text', () => {
  // Every number of two or more digits a learner reads is a value of the reference, at the digits printed (or to three figures).
  const pool: number[] = [];
  const collect = (v: unknown): void => {
    if (typeof v === 'number') { const x = Math.abs(v); pool.push(x, x * 1000, x * (30 / Math.PI)); } else if (v && typeof v === 'object') Object.values(v).forEach(collect);
  };
  collect(file.fixtures); collect(extra.values);
  const found = (token: string) => {
    const digits = token.split('.')[1]?.length ?? 0, t = Number(token);
    return pool.some((p) => Math.abs(p - t) <= 0.5 * 10 ** -digits + 1e-9 * t || Number(p.toPrecision(3)) === t);
  };
  const tokens = (s: string) => [...s.replace(/(\d) (?=\d{3}(?!\d))/g, '$1').matchAll(/(?<![\w./])\d+(?:\.\d+)?(?![\w])/g)].map((m) => m[0]);
  it('is in the reference', () => {
    expect(learner.flatMap((s) => tokens(s).filter((t) => t.replace('.', '').length > 1 && !found(t)).map((t) => `${t} in "${s.slice(0, 60)}"`))).toEqual([]);
  });
  it('would notice a wrong one', () => { expect(found('4156')).toBe(true); expect(found('4987.3')).toBe(false); });
});

describe('hints', () => {
  it('gives every practice problem and question steps to open one at a time', () => {
    const asked = [...solved.filter((p) => p.kind === 'practice'), ...items];
    expect(Object.keys(HINTS).sort()).toEqual(asked.map((p) => p.id).sort());
    for (const p of asked) {
      expect(HINTS[p.id]!.length, p.id).toBeGreaterThanOrEqual(2);
      expect([p.figure, p.hint]).toEqual(['hints-' + p.id, undefined]);
    }
  });
});

describe('questions and feedback', () => {
  it('has three worked examples, three practice problems and two questions for every objective', () => {
    expect(solved.map((p) => p.kind)).toEqual(['worked', 'worked', 'worked', 'practice', 'practice', 'practice']);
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
      expect(reply(String(f.expected * 1.37 + 11.3))).toContain(advice.otherwise);
    });
  });
});

describe('language', () => {
  it('has no internal names', () => { for (const s of learner) expect(s).not.toMatch(/\bD1[12]\b|\bLO\d|\bF\d\d\b|fixture|infeasible|underdetermined|undefined|NaN/); });
  it('gives each concept check one reply per option, and only the right one says so', () => {
    for (const c of lesson.concepts) { const k = c.check!; expect(k.replies).toHaveLength(k.options.length); k.replies.forEach((r, i) => expect(r.startsWith('Right.')).toBe(i === k.answer)); }
  });
  it('recalls every objective, links to the earlier lesson by title and ends the scope line as agreed', () => {
    expect(lesson.recap.recall.map((r) => r.objective)).toEqual(metadata.objectives.map((o) => o.id));
    expect(lesson.overview.prior.map((p) => p.label)).toEqual(['Links, joints and constrained motion']);
    expect(lesson.scope.endsWith('Draft content, faculty review pending.')).toBe(true);
  });
});

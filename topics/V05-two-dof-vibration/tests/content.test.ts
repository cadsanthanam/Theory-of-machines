// V05 written sections: every number against draft/fixtures.json and tests/content-reference.json (both written by Python without the
// model), the choices, and the rules for questions.
import { createElement, isValidElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { adviceFor } from '../../../src/shared/gears/lesson';
import type { GearProblem } from '../../../src/shared/gears/lesson';
import { markAll } from '../../../src/shared/learning/grade';
import type { NumberField } from '../../../src/shared/learning/grade';
import file from '../draft/fixtures.json';
import extra from './content-reference.json';
import { items, solved, HINTS } from '../content';
import { figures } from '../Figures';
import { lesson } from '../lesson';
import { metadata } from '../topic';

const fx = (id: string) => file.fixtures.find((f) => f.id === `V05-${id}`)!;
// A figure of the reference holds one value; a list may hold one value list or a list of figures.
const val = (id: string, ...path: (string | number)[]): number => {
  const node = path.reduce((o: unknown, k) => {
    const held = (o as { value?: unknown }).value;
    return typeof k === 'number' && Array.isArray(held) ? held[k] : (o as Record<string | number, unknown>)[k];
  }, fx(id).expected as unknown);
  return typeof node === 'number' ? node : (node as { value: number }).value;
};
const all = [...solved, ...items];
const byId = (id: string) => all.find((p) => p.id === `V05-${id}`)!;
const MM = 1000;

type Row = readonly [problem: string, field: string, fixture: string, path: readonly (string | number)[], factor?: number];
const w = (p: string, f: string): Row[] => [[p, 'w1', f, ['mode1', 'naturalFrequencyRadPerS']], [p, 'w2', f, ['mode2', 'naturalFrequencyRadPerS']]];
const r = (p: string, f: string): Row[] => [[p, 'r1', f, ['mode1', 'shapeRatio']], [p, 'r2', f, ['mode2', 'shapeRatio']]];
const news = (p: string, f: string): Row[] => [[p, 'w1', f, ['newNaturalFrequenciesRadPerS', 0]], [p, 'w2', f, ['newNaturalFrequenciesRadPerS', 1]]];
const rows: readonly Row[] = [
  ...w('P001', 'F12'), ...r('P001', 'F12'), ['P001', 's', 'F12', ['nodeFraction']],
  ['P002', 'A1', 'F13', ['modeSharesM', 0], MM], ['P002', 'A2', 'F13', ['modeSharesM', 1], MM], ['P002', 'x1', 'F13', ['queries', 0, 'x1M'], MM], ['P002', 'x2', 'F13', ['queries', 0, 'x2M'], MM],
  ['P003', 'w', 'F14', ['mode2', 'naturalFrequencyRadPerS']], ['P003', 'r', 'F14', ['mode2', 'shapeRatio']], ['P003', 'pos', 'F14', ['nodeFromRotor1M']],
  ['P004', 'k2', 'F25', ['absorberStiffnessNPerM']], ['P004', 'm2', 'F25', ['absorberMassKg']], ...news('P004', 'F25'),
  ...w('P005', 'F15'), ...r('P005', 'F15'), ['P005', 's', 'F15', ['nodeFraction']], ['P005', 'x1', 'F15', ['queries', 0, 'x1M'], MM], ['P005', 'x2', 'F15', ['queries', 0, 'x2M'], MM],
  ['P006', 'w', 'F16', ['mode2', 'naturalFrequencyRadPerS']], ['P006', 'f', 'F16', ['mode2', 'naturalFrequencyHz']], ['P006', 's', 'F16', ['nodeFraction']],
  ['P007', 'k2', 'F26', ['absorberStiffnessNPerM']], ['P007', 'X2', 'F26', ['absorberSwingM'], MM], ...news('P007', 'F26'), ['P007', 'X1', 'F26', ['offTune', 'amplitude1M'], MM],
  ...w('P101', 'F27'),
  ...r('P103', 'F28'), ['P103', 's', 'F28', ['nodeFraction']],
  ['P104', 'w', 'F29', ['mode2', 'naturalFrequencyRadPerS']], ['P104', 'pos', 'F29', ['nodeFromRotor1M'], MM],
  ['P105', 'A1', 'F30', ['modeSharesM', 0], MM], ['P105', 'A2', 'F30', ['modeSharesM', 1], MM], ['P105', 'x1', 'F30', ['queries', 0, 'x1M'], MM],
  ['P106', 'low', 'F31', ['x20ForLowerModeM'], MM], ['P106', 'high', 'F31', ['x20ForHigherModeM'], -MM],
  ['P107', 'k2', 'F32', ['absorberStiffnessNPerM']], ['P107', 'm2', 'F32', ['absorberMassKg']], ['P108', 'b', 'F33', ['at66', 'amplitude1M'], MM],
];

describe('answers against the independent reference', () => {
  it.each(rows.map((row) => [row[0], row[1], row] as const))('%s %s', (_p, _f, [problem, field, fixture, path, factor]) => {
    const want = val(fixture, ...path) * (factor ?? 1), got = (byId(problem).fields.find((f) => f.id === field) as NumberField).expected;
    expect(Math.abs(got - want)).toBeLessThanOrEqual(1e-9 * Math.max(1, Math.abs(want)));
  });
  it('has a reference for every number asked', () => {
    expect(rows.map(([p, f]) => `V05-${p} ${f}`).sort()).toEqual(all.flatMap((p) => p.fields.filter((f) => f.kind === 'number').map((f) => `${p.id} ${f.id}`)).sort());
  });
  it('chooses what the reference gives', () => {
    const picked = (p: string, f: string) => { const c = byId(p).fields.find((x) => x.id === f)!; return c.kind === 'choice' ? c.options[c.answer]! : ''; };
    expect(picked('P102', 'pick')).toBe('m₁x₁″ + (kA + kc)x₁ − kc x₂ = 0 and m₂x₂″ − kc x₁ + (kc + kB)x₂ = 0');
    expect([picked('P106', 'lowway'), picked('P106', 'highway')]).toEqual([val('F31', 'x20ForLowerModeM') > 0 ? 'right' : 'left', val('F31', 'x20ForHigherModeM') > 0 ? 'right' : 'left']);
    expect([picked('P108', 'a'), picked('P108', 'c')]).toEqual(['stands still', 'has no steady swing']);
    expect(JSON.stringify(fx('F33').expected)).toContain('"machine-still"');
  });
});

const strings = (v: unknown): string[] => (typeof v === 'string' ? [v] : v && typeof v === 'object' ? Object.values(v).flatMap(strings) : []);
const { topicId: _topic, overview: { prior, ...overview }, recap: { recall, ...recap }, ...rest } = lesson; void _topic;
/** What the drawings say in words: their captions and what a screen reader is told. */
const drawn = Object.values(figures).flatMap((figure) => {
  const html = isValidElement(figure) ? renderToStaticMarkup(createElement(MemoryRouter, null, figure)) : '';
  return [...html.matchAll(/aria-label="([^"]*)"|<figcaption>(.*?)<\/figcaption>/g)].map((m) => m[1] ?? m[2]!);
});
const learner = [
  ...drawn, ...metadata.objectives.map((o) => o.title),
  ...strings({ overview, recap, ...rest }), ...prior.flatMap((p) => [p.label, p.text]), ...recall.flatMap((q) => [q.prompt, q.answer]),
  ...all.flatMap((p) => [p.prompt, ...(HINTS[p.id] ?? []), p.explanation, ...(p.given ?? []), ...(p.methods ?? []).flatMap((m) => m.steps), ...p.fields.flatMap((f) => [f.label, ...(f.kind === 'choice' ? f.options : [])]), ...strings(p.advice)]),
];

describe('numbers in the text', () => {
  // Every number of two or more digits a learner reads is a value of the reference, at the digits printed (or to three figures).
  const pool: number[] = [];
  // A displacement is held in metres and read in millimetres.
  const collect = (v: unknown): void => {
    if (typeof v === 'number') { const x = Math.abs(v); pool.push(x, ...(x < 1 ? [x * MM] : [])); } else if (v && typeof v === 'object') Object.values(v).forEach(collect);
  };
  // Only the cases the written sections are about.
  const USED = new Set(['F1', 'F4', 'F6', 'F12', 'F13', 'F14', 'F15', 'F16', 'F18', 'F21', 'F24', 'F25', 'F26', 'F27', 'F28', 'F29', 'F30', 'F31', 'F32', 'F33'].map((id) => `V05-${id}`));
  collect(file.fixtures.filter((f) => USED.has(f.id))); collect(extra.values);
  const found = (token: string) => {
    const digits = token.split('.')[1]?.length ?? 0, t = Number(token);
    return pool.some((p) => Math.abs(p - t) <= 0.5 * 10 ** -digits + 1e-9 * t || Number(p.toPrecision(3)) === t);
  };
  // Thousands are written with a space.
  const tokens = (s: string) => [...s.replace(/(?<=\d) (?=\d{3}(?!\d))/g, '').matchAll(/(?<![\w./])\d+(?:\.\d+)?(?![\w])/g)].map((m) => m[0]);
  it('reads the drawings too', () => expect(drawn.length).toBeGreaterThan(20));
  it('is in the reference', () => {
    expect(learner.flatMap((s) => tokens(s).filter((t) => t.replace('.', '').length > 1 && !found(t)).map((t) => `${t} in "${s.slice(0, 60)}"`))).toEqual([]);
  });
  it('would notice a wrong one', () => { expect(found('16.0')).toBe(true); expect(found('17.3')).toBe(false); });
});

describe('questions and feedback', () => {
  it('has four worked and three practice problems and two questions for every objective', () => {
    expect([solved.filter((p) => p.kind === 'worked').length, solved.filter((p) => p.kind === 'practice').length]).toEqual([4, 3]);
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

describe('language', () => {
  it('has no internal names', () => { for (const s of learner) expect(s).not.toMatch(/\bV0\d\b|\bLO\d|\bF\d\d\b|fixture|infeasible|underdetermined|singular|unsupported|undefined|NaN/); });
  it('gives each concept check one reply per option, and only the right one says so', () => {
    for (const c of lesson.concepts) { const k = c.check!; expect(k.replies).toHaveLength(k.options.length); k.replies.forEach((q, i) => expect(q.startsWith('Right')).toBe(i === k.answer)); }
  });
  it('recalls every objective, links to the earlier lessons by title and ends the scope line as agreed', () => {
    expect(lesson.recap.recall.map((q) => q.objective)).toEqual(metadata.objectives.map((o) => o.id));
    expect(lesson.overview.prior.map((p) => p.label)).toEqual(['Free undamped vibration', 'Forced vibration and resonance']);
    expect(lesson.scope.endsWith('Draft content, faculty review pending.')).toBe(true);
  });
});

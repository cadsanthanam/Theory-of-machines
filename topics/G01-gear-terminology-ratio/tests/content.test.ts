// G01 written sections: every number against tests/content-reference.json (written without the model), the printed arithmetic, and the rules for questions.
import { describe, expect, it } from 'vitest';
import { adviceFor } from '../../../src/shared/gears/lesson';
import type { GearProblem } from '../../../src/shared/gears/lesson';
import { markAll } from '../../../src/shared/learning/grade';
import type { NumberField } from '../../../src/shared/learning/grade';
import { sentences, words } from '../../../src/shared/learning/authoring';
import ref from './content-reference.json';
import { DESIGNS, LETTERS, MATES, PAIRS, design, items, mates, show, solved } from '../content';
import type { PairId } from '../content';
import { lesson } from '../lesson';
import { metadata } from '../topic';

const pairs = ref.pairs as Record<string, Record<string, number | string>>, all = [...solved, ...items], byId = (id: string) => all.find((p) => p.id === 'G01-' + id)!;
const expected = (id: string, field: string) => (byId(id).fields.find((f) => f.id === field) as NumberField).expected;
const answers = (p: GearProblem) => p.fields.map((f) => (f.kind === 'choice' ? String(f.answer) : f.expected.toFixed(f.decimals)));

describe('numbers against the independent reference', () => {
  it('the same pairs are used', () => { expect(Object.keys(PAIRS).sort()).toEqual(Object.keys(pairs).sort()); for (const [id, p] of Object.entries(PAIRS)) expect(pairs[id]).toMatchObject(p); });
  it.each(Object.keys(PAIRS) as PairId[])('pair %s', (id) => { const s = show(id), r = pairs[id]!; for (const k of ['d1', 'd2', 'a', 'p', 'pb', 'e', 'n2', 'v'] as const) expect(Math.abs(s[k] - (r[k] as number)), k).toBeLessThan(1e-9 * Math.max(1, Math.abs(r[k] as number))); });
  it('each answer field holds the reference value of its own quantity', () => {
    const fields = [['W1', 'W1'], ['P1', 'P1'], ['W2', 'W2'], ['P2', 'P2']].flatMap(([p, r]) => byId(p!).fields.map((f) => [p!, f.id, pairs[r!]![f.id === 'ratio' ? 'e' : f.id]] as const));
    const rest = [['T2', 'd', pairs.T2!.d1], ['T2', 'p', pairs.T2!.p], ['T2', 'pb', pairs.T2!.pb], ['T3', 'ratio', pairs.T3!.e], ['T3', 'n2', pairs.T3!.n2], ['T4', 'speed', pairs.T4!.n2], ['T5', 'ae', pairs.T5e!.a], ['T5', 'ai', pairs.T5i!.a], ['T6', 'pbA', ref.basePitch.module3at20], ['T6', 'pbD', ref.basePitch['module3at14.5']], ['T8', 'sum', ref.designs.T8.sum]] as const;
    for (const [p, f, want] of [...fields, ...rest]) expect(expected(p, f), p + ' ' + f).toBeCloseTo(want as number, 8);
  });
  it.each(['W3', 'P3', 'T7'] as const)('design %s has exactly the searched answer', (id) => { const { answer, sum: _s, ...asked } = ref.designs[id]; void _s; expect(DESIGNS[id]).toEqual(asked); expect([expected(id, 'z1'), expected(id, 'z2')]).toEqual(answer); });
  it('the last question has no pair, and each offered pair fails exactly as its reply says', () => {
    expect(ref.designs.T8.answer).toBeNull(); expect(design('T8').status).toBe('infeasible');
    const pick = byId('T8').fields[1]!; if (pick.kind !== 'choice') throw new Error();
    const facts = pick.options.slice(0, 3).map((o) => { const [a, b] = o.split(' and ').map(Number) as [number, number]; return [a + b === ref.designs.T8.sum, a * 5 === b * 2]; });
    expect(facts).toEqual([[true, false], [false, true], [true, false]]);
    expect(pick.answer).toBe(3);
  });
  it('the letters are on the right circles, and the meshing question has one gear that fits', () => {
    const t = pairs.T1!; expect(t.rootRadius1 as number).toBeLessThan(t.baseRadius1 as number); expect(t.baseRadius1 as number).toBeLessThan((t.d1 as number) / 2);
    expect(byId('T1').fields.map((f) => (f.kind === 'choice' ? f.options[f.answer] : ''))).toEqual([LETTERS.A, LETTERS.B, LETTERS.C, LETTERS.D]);
    expect((['B', 'C', 'D'] as const).map((x) => mates(x).status)).toEqual(['valid', 'infeasible', 'infeasible']);
    expect(MATES.C.moduleMm * MATES.C.z).toBe(MATES.A.moduleMm * MATES.A.z); // the same pitch diameter, as its reply says
    expect(MATES.D.z).toBe(MATES.A.z);
  });
  it('the way each driven gear turns', () => { expect(byId('T4').fields[1]).toMatchObject({ options: ['clockwise', 'anticlockwise'], answer: (pairs.T4!.n2 as number) > 0 ? 1 : 0 }); expect(byId('P1').explanation).toContain('turns anticlockwise'); expect(pairs.P1!.n2).toBe(600); expect(byId('P2').explanation).toContain('turns clockwise'); });
});

/** Every "expression = number" in a text, worked out again from the printed figures. */
function printedSums(text: string): { shown: string; got: number; want: number; digits: number }[] {
  return [...text.matchAll(/(?<![\w.ω])((?:[−(]?[\dπ])[\dπ .×/+−()]*(?:cos 20°)?) = (−?\d+(?:\.(\d+))?)/g)].map((m) => {
    const js = m[1]!.replace(/(\d)π/g, '$1*π').replace(/π/g, 'Math.PI').replace(/×/g, '*').replace(/−/g, '-').replace(/cos 20°/g, 'Math.cos(Math.PI/9)');
    return { shown: m[0], got: new Function('return ' + js)() as number, want: Number(m[2]!.replace('−', '-')), digits: m[3]?.length ?? 0 };
  });
}
describe('printed arithmetic can be repeated from the printed figures', () => {
  const texts = [...solved.flatMap((p) => (p.methods?.[0]?.steps ?? []).map((s) => [p.id, s] as const)), ...lesson.concepts.filter((c) => c.example).map((c) => [c.id, c.example!] as const)];
  it.each(texts)('%s: %s', (_, text) => { for (const s of printedSums(text)) expect(Math.abs(s.got - s.want), s.shown).toBeLessThanOrEqual(0.5 * 10 ** -s.digits + 1e-9); });
  it('the check sees the sums, and would see a wrong one', () => {
    expect(texts.reduce((n, [, t]) => n + printedSums(t).length, 0)).toBeGreaterThan(35);
    const [bad] = printedSums('a = 4 × (18 + 45) / 2 = 127.00 mm'); expect(Math.abs(bad!.got - bad!.want)).toBeGreaterThan(0.5);
  });
});

describe('questions and feedback', () => {
  it('has three worked examples with a practice problem each, and two questions for every objective', () => {
    expect(solved.map((p) => p.kind)).toEqual(['worked', 'practice', 'worked', 'practice', 'worked', 'practice']);
    expect(items.map((p) => p.lo)).toEqual(metadata.objectives.flatMap((o) => [o.id, o.id]));
    expect(new Set(all.map((p) => p.id)).size).toBe(all.length);
  });
  const asked = all.filter((p) => p.kind !== 'worked');
  it.each(asked.map((p) => [p.id, p] as const))('%s: the printed answers are right, and every slip is wrong and is named by its own reply', (_, p) => {
    const good = answers(p); expect(markAll(good, p.fields).allRight).toBe(true);
    p.fields.forEach((f, i) => {
      const advice = p.advice![f.id]!, reply = (v: string) => { const values = good.map((x, k) => (k === i ? v : x)), res = markAll(values, p.fields); expect(res.marks[i], `${f.id} ${v}`).toBe('wrong'); return adviceFor(p, values, res); };
      if (f.kind === 'choice') {
        if ('slips' in advice) throw new Error('A choice needs one reply per option');
        expect(advice).toHaveLength(f.options.length); expect(new Set(f.options).size).toBe(f.options.length);
        f.options.forEach((_o, k) => { if (k !== f.answer) { expect(advice[k]!.length).toBeGreaterThan(20); expect(reply(String(k))).toContain(advice[k]); } });
        return;
      }
      if (!('slips' in advice)) throw new Error('A number needs its slips');
      for (const s of advice.slips) expect(reply(String(s.value))).toContain(s.says);
      expect(reply(String(f.expected * 1.37 + 11.3))).toContain(advice.otherwise);
      const printed = f.expected.toFixed(f.decimals); // no reply gives the answer away
      for (const says of [advice.otherwise, ...advice.slips.map((s) => s.says)]) expect(says.split(/[^\d.]+/).filter(Boolean).map((x) => x.replace(/\.$/, ''))).not.toContain(printed);
    });
  });
  it('an empty answer and a word get their own reply', () => {
    const p = byId('T3'); expect(adviceFor(p, ['', ''], markAll(['', ''], p.fields))).toBe('Fill in every answer, then check.');
    expect(adviceFor(p, ['x', '1'], markAll(['x', '1'], p.fields))).toContain('type a number only');
  });
  it('signed answers say which direction is positive', () => { for (const p of all) for (const f of p.fields) if (f.kind === 'number' && f.unit === 'rev/min') expect(f.label).toMatch(/anticlockwise positive|without a sign/); });
});

describe('language', () => {
  const strings = (v: unknown): string[] => (typeof v === 'string' ? [v] : v && typeof v === 'object' ? Object.values(v).flatMap(strings) : []);
  const { topicId: _t, ...text } = lesson; void _t;
  const learner = [...strings(text), ...all.flatMap((p) => [p.prompt, p.hint ?? '', p.explanation, ...(p.given ?? []), ...strings(p.methods), ...p.fields.flatMap((f) => [f.label, ...(f.kind === 'choice' ? f.options : [])]), ...strings(p.advice)])];
  it('uses the words of the chapter and no internal names', () => { for (const s of learner) { expect(s).not.toMatch(/counter-?clockwise|speed ratio|fixture|infeasible|invalid|undefined|NaN/i); if (!s.startsWith('/lab/')) expect(s).not.toMatch(/\bG0\d|\bLO\d.+/); } });
  it('worked steps have at most two sentences, each of at most 25 words', () => { for (const p of solved) for (const s of p.methods![0]!.steps) { expect(sentences(s).length).toBeLessThanOrEqual(2); for (const x of sentences(s)) expect(words(x.replace(/[=×/+−():]/g, ' ')), x).toBeLessThanOrEqual(25); } });
  it('concept checks have one reply per option, and only the right one says so', () => { for (const c of lesson.concepts) { const k = c.check!; expect(k.replies).toHaveLength(k.options.length); k.replies.forEach((r, i) => expect(r.startsWith('Right.')).toBe(i === k.answer)); } });
  it('recalls every objective', () => { expect(lesson.recap.recall.map((r) => r.objective)).toEqual(metadata.objectives.map((o) => o.id)); });
});

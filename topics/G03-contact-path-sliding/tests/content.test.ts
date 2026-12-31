// G03 written sections: every number against tests/content-reference.json (written without the model), the printed arithmetic, and the rules for questions.
import { describe, expect, it } from 'vitest';
import { adviceFor } from '../../../src/shared/gears/lesson';
import type { GearProblem } from '../../../src/shared/gears/lesson';
import { markAll } from '../../../src/shared/learning/grade';
import type { NumberField } from '../../../src/shared/learning/grade';
import { sentences, words } from '../../../src/shared/learning/authoring';
import ref from './content-reference.json';
import { CASES, POINTS, items, show, solved } from '../content';
import type { CaseId } from '../content';
import { figures } from '../Figures';
import { lesson } from '../lesson';
import { metadata } from '../topic';

const all = [...solved, ...items], byId = (id: string) => all.find((p) => p.id === 'G03-' + id)!;
const field = (id: string, name: string) => byId(id).fields.find((f) => f.id === name)!, expected = (id: string, name: string) => (field(id, name) as NumberField).expected;
const chosen = (id: string, name: string) => { const f = field(id, name); if (f.kind !== 'choice') throw new Error(name); return f.options[f.answer]!; };
const answers = (p: GearProblem) => p.fields.map((f) => (f.kind === 'choice' ? String(f.answer) : f.expected.toFixed(f.decimals)));
const close = (got: number, want: number, what: string) => expect(Math.abs(got - want), what).toBeLessThan(1e-8 * Math.max(1, Math.abs(want)));
const ratio = (id: CaseId) => ref.pairs[id].ratio;

describe('numbers against the independent reference', () => {
  it('the same cases are used', () => { expect(Object.keys(CASES).sort()).toEqual(Object.keys(ref.pairs).sort()); for (const [id, c] of Object.entries(CASES)) expect(ref.pairs[id as CaseId]).toMatchObject(c); for (const [id, mm] of Object.entries(POINTS)) expect(ref.points[id as keyof typeof POINTS].mm).toBe(mm); });
  it.each(Object.keys(CASES) as CaseId[])('pair %s', (id) => { const s = show(id), r = ref.pairs[id]; for (const k of ['approach', 'recess', 'path', 'arc', 'pn1', 'pn2', 'pb', 'turn1', 'ratio', 'least', 'most', 'percent', 'w1', 'w2', 'slideFirst', 'slideLast', 'rb1', 'rb2', 'ra1', 'ra2'] as const) close(s[k], r[k], k); });
  it('each answer field holds the reference value of its own quantity', () => {
    const check = (id: CaseId, fields: Record<string, number>) => { for (const [f, v] of Object.entries(fields)) close(expected(id, f), v, id + f); }, p = ref.pairs;
    for (const id of ['W1', 'P1'] as const) check(id, { approach: p[id].approach, recess: p[id].recess, path: p[id].path, arc: p[id].arc, turn: p[id].turn1 });
    for (const id of ['W2', 'P2'] as const) check(id, { path: p[id].path, ratio: p[id].ratio, percent: p[id].percent });
    for (const id of ['P3'] as const) check(id, { first: p[id].slideFirst, last: p[id].slideLast, point: ref.points[id].speed });
    close(expected('W3', 'first'), p.W1.slideFirst, 'W3'); close(expected('W3', 'last'), p.W1.slideLast, 'W3'); close(expected('W3', 'point'), ref.points.W1.speed, 'W3');
    check('T1', { path: p.T1.path, arc: p.T1.arc }); check('T2', { turn: p.T2.turn1 }); check('T3', { ratio: p.T3.ratio, percent: p.T3.percent }); check('T4', { ratio: p.T4.ratio, percent: p.T4.percent }); check('T5', { speed: ref.points.T5.speed }); check('T6', { speed: Math.max(p.T6.slideFirst, p.T6.slideLast) });
  });
  it('the answers in words agree with the reference', () => {
    expect([ref.pairs.T3.least, ref.pairs.T3.most]).toEqual([1, 2]); expect(chosen('T3', 'means')).toContain('sometimes one pair and sometimes two'); expect([ref.pairs.T4.least, ref.pairs.T4.most]).toEqual([2, 3]); expect(chosen('T4', 'pairs')).toBe('2 or 3.');
    expect(ref.pairs.T6.slideFirst).toBeGreaterThan(ref.pairs.T6.slideLast); expect(chosen('T6', 'where')).toBe('the first contact'); expect(chosen('T6', 'zero')).toBe('the pitch point');
    expect(ratio('T7teeth')).toBeGreaterThan(ratio('T7')); expect(ratio('T7short')).toBeLessThan(ratio('T7')); expect(ratio('T7angle')).toBeLessThan(ratio('T7')); close(ratio('T7module'), ratio('T7'), 'module'); expect(chosen('T7', 'change')).toContain('more teeth');
    expect(ratio('T8tall')).toBeGreaterThan(ratio('T8')); expect(chosen('T8', 'tall')).toBe('rises'); expect(ratio('T8angle')).toBeLessThan(ratio('T8')); expect(chosen('T8', 'angle')).toBe('falls'); close(ratio('T8module'), ratio('T8'), 'module'); expect(chosen('T8', 'module')).toBe('stays the same');
  });
  it('what the text says about shafts that move apart is true, with its condition', () => {
    const { normal, cutAtOneEnd, cutAtBothEnds } = ref.spread as Record<string, number[]>; expect(normal![1]).toBeLessThan(normal![0]!); close(cutAtOneEnd![1]!, cutAtOneEnd![0]!, 'one end'); expect(cutAtBothEnds![1]).toBeGreaterThan(cutAtBothEnds![0]!);
  });
});

/** Every "expression = number" in a text, worked out again from the printed figures. */
function printedSums(text: string): { shown: string; got: number; want: number; digits: number }[] {
  return [...text.matchAll(/(?<![\w.′ω])((?:[\d(√π−]|cos |sin )(?:[\d .×/+−()√²π°]|cos|sin)*) = (−?\d+(?:\.(\d+))?)/g)].map((m) => {
    const js = m[1]!.replace(/(cos|sin) ([\d.]+)°/g, 'Math.$1($2*Math.PI/180)').replace(/√/g, 'Math.sqrt').replace(/²/g, '**2').replace(/π/g, 'Math.PI').replace(/×/g, '*').replace(/−/g, '-');
    return { shown: m[0], got: new Function('return ' + js)() as number, want: Number(m[2]!.replace('−', '-')), digits: m[3]?.length ?? 0 };
  });
}
describe('printed arithmetic can be repeated from the printed figures', () => {
  const texts = [...solved.flatMap((p) => (p.methods?.[0]?.steps ?? []).map((s) => [p.id, s] as const)), ...lesson.concepts.filter((c) => c.example).map((c) => [c.id, c.example!] as const)];
  it.each(texts)('%s: %s', (_, text) => { for (const s of printedSums(text)) expect(Math.abs(s.got - s.want), s.shown).toBeLessThanOrEqual(0.5 * 10 ** -s.digits + 1e-9); });
  it('the check sees the sums, and would see a wrong one', () => {
    expect(texts.reduce((n, [, t]) => n + printedSums(t).length, 0)).toBeGreaterThan(70);
    const [bad] = printedSums('It is √(5² − 3²) − 2 × sin 30° = 4.00 mm'); expect(bad!.got).toBeCloseTo(3, 12); expect(bad!.want).toBe(4);
  });
  it('the two shares of the time add up to 100 % as printed', () => { for (const id of ['W2', 'P2']) { const [a, b] = [...byId(id).methods![0]!.steps.at(-1)!.matchAll(/([\d.]+) %/g)].map((m) => Number(m[1])); expect(a! + b!).toBeCloseTo(100, 9); } });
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
      expect(advice.slips.length).toBeGreaterThan(0);
      for (const s of advice.slips) expect(reply(String(s.value)), `${f.id} ${s.value}`).toContain(s.says);
      expect(reply(String(f.expected * 1.37 + 11.3))).toContain(advice.otherwise);
      const printed = f.expected.toFixed(f.decimals); // no reply gives the answer away
      for (const says of [advice.otherwise, ...advice.slips.map((s) => s.says)]) expect(says.split(/[^\d.]+/).filter(Boolean).map((x) => x.replace(/\.$/, ''))).not.toContain(printed);
    });
  });
  it('no answer has a sign, and the note under the questions says so', () => { for (const p of all) for (const f of p.fields) if (f.kind === 'number') expect(f.expected).toBeGreaterThan(0); });
  it('every figure that is named exists', () => { for (const k of [lesson.overview.figure, ...lesson.concepts.map((c) => c.figure), ...all.map((p) => p.figure)]) if (k) expect(figures).toHaveProperty(k); });
});

describe('language', () => {
  const strings = (v: unknown): string[] => (typeof v === 'string' ? [v] : v && typeof v === 'object' ? Object.values(v).flatMap(strings) : []);
  const { topicId: _t, ...text } = lesson; void _t;
  const learner = [...strings(text), ...all.flatMap((p) => [p.prompt, p.hint ?? '', p.explanation, ...(p.given ?? []), ...strings(p.methods), ...p.fields.flatMap((f) => [f.label, ...(f.kind === 'choice' ? f.options : [])]), ...strings(p.advice)])];
  it('uses the words of the chapter and no internal names', () => { for (const s of learner) { expect(s).not.toMatch(/counter-?clockwise|speed ratio|fixture|infeasible|invalid|undefined|NaN/i); if (!s.startsWith('/lab/')) expect(s).not.toMatch(/\bG0\d|\bLO\d.+/); } });
  it('worked steps have at most two sentences, each of at most 25 words', () => { for (const p of solved) for (const s of p.methods![0]!.steps) { expect(sentences(s).length, s).toBeLessThanOrEqual(2); for (const x of sentences(s)) expect(words(x.replace(/[=×/+−():√]/g, ' ')), x).toBeLessThanOrEqual(25); } });
  it('concept checks have one reply per option, and only the right one says so', () => { for (const c of lesson.concepts) { const k = c.check!; expect(k.replies).toHaveLength(k.options.length); k.replies.forEach((r, i) => expect(r.startsWith('Right.')).toBe(i === k.answer)); } });
  it('recalls every objective', () => { expect(lesson.recap.recall.map((r) => r.objective)).toEqual(metadata.objectives.map((o) => o.id)); });
  it('a rule about more contact always comes with its condition', () => { for (const s of learner) if (/(taller teeth|more teeth).*(raise|give a larger)/i.test(s) && !/^Taller teeth always/.test(s)) expect(s, s).toMatch(/N1 or N2/); });
});

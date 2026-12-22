// G05 written sections: every number against tests/content-reference.json (written without the model), the printed arithmetic, and the rules for questions.
import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { adviceFor } from '../../../src/shared/gears/lesson';
import type { GearProblem } from '../../../src/shared/gears/lesson';
import { sentences, words } from '../../../src/shared/learning/authoring';
import { markAll } from '../../../src/shared/learning/grade';
import type { NumberField } from '../../../src/shared/learning/grade';
import ref from './content-reference.json';
import { CASES, DESIGNS, LIMITS, design, items, reachable, show, solved } from '../content';
import type { CaseId } from '../content';
import { figures as drawn } from '../Figures';
import { lesson } from '../lesson';
import { loopCanTurn } from '../model';
import { metadata } from '../topic';

const figures = drawn as Readonly<Record<string, ReactElement>> & { readonly loop: ReactElement };
type Ref = { rpm: number; reverted: boolean; stages: object[]; n: number[]; a: number[]; r: number[]; e: number };
const cases = ref.cases as Record<string, Ref>, all = [...solved, ...items], byId = (id: string) => all.find((p) => p.id === 'G05-' + id)!;
const answers = (p: GearProblem) => p.fields.map((f) => (f.kind === 'choice' ? String(f.answer) : f.expected.toFixed(f.decimals)));
const close = (got: number, want: number, what: string) => expect(Math.abs(got - want), what).toBeLessThan(1e-9 * Math.max(1, Math.abs(want)));

describe('numbers against the independent reference', () => {
  it('the same trains are used', () => { expect(Object.keys(CASES).sort()).toEqual(Object.keys(cases).sort()); for (const [id, s] of Object.entries(CASES)) expect(cases[id]).toMatchObject(s); });
  it.each(Object.keys(CASES) as CaseId[])('train %s', (id) => { const s = show(id), r = cases[id]!; close(s.e, r.e, 'e'); for (const k of ['n', 'a', 'r'] as const) { expect(s[k]).toHaveLength(r[k].length); s[k].forEach((x, i) => close(x, r[k][i]!, `${k} ${i}`)); } });
  it('each speed, distance and train value field holds the reference value of its own quantity', () => {
    const trainOf: Record<string, string> = { T3: 'T3b' }; let checked = 0;
    for (const p of all) { const id = p.id.slice(4), c = cases[trainOf[id] ?? id]; if (!c) continue;
      for (const f of p.fields) { if (f.kind !== 'number') continue;
        const k = Number(f.id.slice(1)), want = f.id === 'e' ? c.e : f.id[0] === 'n' ? c.n[k - 1] : f.id[0] === 'a' ? c.a[k - 1] : f.id === 'size' ? Math.abs(c.n.at(-1)!) : f.id === 'count' ? 1 : f.id === 'ring' ? 80 : undefined;
        expect(want, p.id + f.id).toBeDefined(); close(f.expected, want!, p.id + f.id); checked++; } }
    expect(checked).toBe(29);
  });
  it.each(['W4', 'P4', 'T7'] as const)('design %s has the searched answer, count and smallest train', (id) => {
    const { count, smallest, answer, ...asked } = ref.designs[id]; expect(DESIGNS[id]).toEqual(asked); expect(design(DESIGNS[id])).toEqual({ count, smallest, answer });
    expect(byId(id).fields.map((f) => (f as NumberField).expected)).toEqual([answer[0]! + answer[1]!, ...answer]);
  });
  it('exactly one offered train value is out of reach, and the examples in the replies are right', () => {
    const [least, none] = byId('T8').fields; if (least?.kind !== 'number' || none?.kind !== 'choice') throw new Error();
    close(least.expected, ref.limits.least, 'least'); expect(LIMITS.offered.map((n) => reachable(n))).toEqual(LIMITS.offered.map((n) => ref.limits.answers[`${n}`] > 0));
    expect(LIMITS.offered.map((n) => ref.limits.answers[`${n}`] === 0)).toEqual([false, false, false, true]); expect(none.answer).toBe(3); expect(none.options[3]).toBe('1/20');
    expect([[15, 45, 15, 45], [15, 45, 15, 60], [15, 60, 16, 60]].map(([a, b, c, d]) => (b! * d!) / (a! * c!))).toEqual([9, 12, 15]);
  });
  it('the choices agree with the reference', () => {
    expect(byId('T2').fields[1]).toMatchObject({ options: ['clockwise', 'anticlockwise'], answer: cases.T2!.n[3]! > 0 ? 1 : 0 });
    expect(cases.T3a!.n[2]).toBeCloseTo(cases.T3b!.n[2]!, 9); expect(cases.T3a!.n[1]).not.toBeCloseTo(cases.T3b!.n[1]!, 3); expect(byId('T3').fields[1]).toMatchObject({ answer: 0 });
    expect(cases.T5!.a[0]).toBe(cases.T5!.a[1]); expect(24 + 60).not.toBe(18 + 45); expect(byId('T5').fields[2]).toMatchObject({ answer: 0 });
    expect(byId('T1').explanation).toContain('turns clockwise'); expect(cases.T1!.n[2]).toBeLessThan(0);
  });
  it('the loop of the concepts is locked, and four gears are free', () => {
    const loop = (n: number) => loopCanTurn({ gears: [20, 26, 32, 20].slice(0, n), meshes: Array.from({ length: n }, (_, i) => [i, (i + 1) % n] as const) }).status;
    expect([loop(3), loop(4)]).toEqual(['infeasible', 'valid']);
  });
});

/** Every "expression = number" in a text, worked out again from the printed figures. */
function printedSums(text: string): { shown: string; got: number; want: number; digits: number }[] {
  return [...text.matchAll(/(?<![\w.ω])((?:[−(]?\d)[\d .×/+−()]*) = (−?\d+(?:\.(\d+))?)(?![\d/])/g)].map((m) => ({ shown: m[0], got: new Function('return ' + m[1]!.replace(/×/g, '*').replace(/−/g, '-'))() as number, want: Number(m[2]!.replace('−', '-')), digits: m[3]?.length ?? 0 }));
}
describe('printed arithmetic can be repeated from the printed figures', () => {
  const texts = [...solved.flatMap((p) => (p.methods?.[0]?.steps ?? []).map((s) => [p.id, s] as const)), ...lesson.concepts.flatMap((c) => [...(c.example ? [[c.id, c.example] as const] : []), ...(c.check?.replies ?? []).map((r) => [c.id, r] as const)])];
  it.each(texts)('%s: %s', (_, text) => { for (const s of printedSums(text)) expect(Math.abs(s.got - s.want), s.shown).toBeLessThanOrEqual(0.5 * 10 ** -s.digits + 1e-9); });
  it('every speed, distance and design step holds a sum that is checked, and a wrong one would be seen', () => {
    expect(texts.reduce((n, [, t]) => n + printedSums(t).length, 0)).toBeGreaterThan(55);
    for (const p of solved) for (const s of p.methods![0]!.steps) if (/\d = |n\d = |a\d = /.test(s) && !/z2 = z3/.test(s)) expect(printedSums(s).length, s).toBeGreaterThan(0);
    const [bad] = printedSums('n2 = −18 / 54 × 1260 = −410.0 rev/min'); expect(Math.abs(bad!.got - bad!.want)).toBeGreaterThan(9);
  });
});

describe('questions and feedback', () => {
  it('has four worked examples with a practice problem each, and two questions for every objective', () => {
    expect(solved.map((p) => p.kind)).toEqual(['worked', 'practice', 'worked', 'practice', 'worked', 'practice', 'worked', 'practice']);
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
  // Each value is worked out here from the tooth counts by the wrong method, not taken from content.ts.
  it.each([
    ['T1', 'e', 16 / 48 + 25 / 60, 'were added'], ['T1', 'e', (48 * 60) / (16 * 25), 'upside down'], ['T1', 'n3', -1440 * (16 / 48) * -(25 / 60), 'the sign is not'], ['T1', 'n3', -1440 * -(25 / 60), 'only the last mesh'], ['T1', 'n3', 480, 'the shaft before'],
    ['T2', 'size', 1500 * (15 / 45 + 20 / 50 + 18 / 90), 'were added'], ['T3', 'n3', -1200 * (25 / 60), 'speed of the idler'], ['T4', 'count', 0, 'opposite ways'], ['T5', 'a1', 3 * (24 + 60), 'twice the answer'], ['T5', 'a2', (4 * (45 - 18)) / 2, 'were subtracted'],
    ['T6', 'ring', 18 + 42 - 20, 'tooth sums equal'], ['T7', 'S', 84, 'fewer than 16 teeth'], ['T7', 'z1', 72, 'swapped'], ['T8', 'least', 15 / 60, 'one stage only'], ['P2', 'n3', 1000 * (20 / 50) * (16 / 80), 'the sign is not'], ['P4', 'S', 80, 'fewer than 18 teeth'],
  ] as const)('%s %s = %s is refused and the slip is named', (id, field, value, says) => {
    const p = byId(id), i = p.fields.findIndex((f) => f.id === field);
    const values = answers(p).map((x, k) => (k === i ? String(value) : x)), res = markAll(values, p.fields);
    expect(res.marks[i]).toBe('wrong'); expect(adviceFor(p, values, res)).toContain(says);
  });
  // Wrong methods worked out here from the tooth counts of each problem, for every speed, train value and distance that is asked: none may be accepted.
  it('no tolerance is wide enough to accept a wrong method', () => {
    let tried = 0;
    const refused = (p: GearProblem, i: number, value: number, method: string) => { const f = p.fields[i] as NumberField, values = answers(p).map((x, k) => (k === i ? String(value) : x)); expect(markAll(values, p.fields).marks[i], `${p.id} ${f.id}: ${method} gives ${value}, right is ${f.expected}`).toBe('wrong'); tried++; };
    for (const p of asked) { const c = cases[{ T3: 'T3b' }[p.id.slice(4)] ?? p.id.slice(4)] as (Omit<Ref, 'stages'> & { stages: { driver: number; driven: number; moduleMm: number; mesh: string }[] }) | undefined; if (!c) continue;
      p.fields.forEach((f, i) => { if (f.kind !== 'number' || !/^(n\d|e|size|a\d)$/.test(f.id)) return;
        if (f.id[0] === 'a') { const s = c.stages[Number(f.id[1]) - 1]!, [z1, z2, m] = [s.driver, s.driven, s.moduleMm]; for (const [method, v] of [['diameters', m * (z1 + z2)], ['no module', (z1 + z2) / 2], ['tooth sum', z1 + z2], ['subtracted', (m * (z2 - z1)) / 2], ['driven radius only', (m * z2) / 2], ['outside radii', (m * (z1 + z2 + 4)) / 2]] as const) refused(p, i, v, method); return; }
        const k = f.id === 'e' || f.id === 'size' ? c.stages.length : Number(f.id[1]) - 1, used = c.stages.slice(0, k), q = used.map((s) => s.driver / s.driven), unit = f.id === 'e' ? 1 : c.rpm, sense = Math.sign(f.expected);
        const all = q.reduce((x, y) => x * y, 1), wrong: [string, number][] = [['sign forgotten or added', -f.expected], ['all ratios inverted', sense * Math.abs(unit / all)], ['rounded ratios to one digit', sense * Math.abs(unit) * q.reduce((x, y) => x * Number(y.toFixed(1)), 1)]];
        if (k > 1) { const sum = q.reduce((x, y) => x + y, 0), first = q[0]!, last = q.at(-1)!, rest = q.slice(1).reduce((x, y) => x * y, 1); wrong.push(['stages added', sense * Math.abs(unit) * sum], ['stages divided', sense * Math.abs(unit) * (first / rest)], ['last stage inverted the other way', sense * Math.abs(unit) * (rest / first)], ['first mesh only', sense * Math.abs(unit) * first], ['last mesh only', sense * Math.abs(unit) * last]);
          if (!used.slice(1).every((s, j) => s.driver === used[j]!.driven)) wrong.push(['inner gears taken for idlers', sense * Math.abs(unit) * (used[0]!.driver / used.at(-1)!.driven)]); }
        // Rounding 1/3 to 0.3 is a rounding slip only where it changes the figure; two methods that agree with the right method are not wrong methods here.
        for (const [method, v] of wrong) if (Math.abs(v - f.expected) > 1e-9 * Math.abs(f.expected)) refused(p, i, v, method); }); }
    expect(tried).toBeGreaterThan(80);
  });
  it('the sum of the ratios is named as a slip with either sign', () => {
    const p = byId('P2'), at = (id: string, v: number) => { const i = p.fields.findIndex((f) => f.id === id), values = answers(p).map((x, k) => (k === i ? String(v) : x)); return adviceFor(p, values, markAll(values, p.fields)); };
    for (const s of [1, -1]) { expect(at('e', s * (20 / 50 + 16 / 80))).toContain('were added'); expect(at('n3', s * 1000 * (20 / 50 + 16 / 80))).toContain('were added'); }
  });
  it('equal distances are said to allow the reverted layout, never to make a train reverted', () => {
    const texts = [byId('W3'), byId('P3'), byId('T5')].flatMap((p) => [p.prompt, p.explanation, ...(p.methods?.[0]?.steps ?? [])]);
    for (const t of texts) expect(t).not.toMatch(/train is reverted|only condition|brings the motion back/);
    expect(texts.filter((t) => /can (lie|be reverted)/.test(t)).length).toBeGreaterThanOrEqual(5);
  });
  it('the loop figure and its caption leave the question open', () => { expect(renderToStaticMarkup(figures.loop)).toMatch(/which way\?/); expect(/<figcaption>(.*)<\/figcaption>/.exec(renderToStaticMarkup(figures.loop))![1]).not.toMatch(/both ways|cannot|lock/); });
  it('signed answers say which direction is positive', () => { for (const p of all) for (const f of p.fields) if (f.kind === 'number' && f.unit === 'rev/min') expect(f.label).toMatch(/anticlockwise positive|without a sign/); });
});

describe('language', () => {
  const strings = (v: unknown): string[] => (typeof v === 'string' ? [v] : v && typeof v === 'object' ? Object.values(v).flatMap(strings) : []);
  const { topicId: _t, ...text } = lesson; void _t;
  const learner = [...strings(text), ...all.flatMap((p) => [p.prompt, p.hint ?? '', p.explanation, ...(p.given ?? []), ...strings(p.methods), ...p.fields.flatMap((f) => [f.label, ...(f.kind === 'choice' ? f.options : [])]), ...strings(p.advice)])];
  it('uses the words of the chapter and no internal names', () => { for (const s of learner) { expect(s).not.toMatch(/counter-?clockwise|speed ratio|fixture|infeasible|invalid|undefined|NaN/i); if (!s.startsWith('/lab/')) expect(s).not.toMatch(/\bG0\d|\bLO\d.+/); } });
  it('worked steps have at most two sentences, each of at most 25 words', () => { for (const p of solved) for (const s of p.methods![0]!.steps) { expect(sentences(s).length, s).toBeLessThanOrEqual(2); for (const x of sentences(s)) expect(words(x.replace(/[=×/+−():]/g, ' ')), x).toBeLessThanOrEqual(25); } });
  it('concept checks have one reply per option, and only the right one says so', () => { for (const c of lesson.concepts) { const k = c.check!; expect(k.replies).toHaveLength(k.options.length); k.replies.forEach((r, i) => expect(r.startsWith('Right.')).toBe(i === k.answer)); } });
  it('recalls every objective', () => { expect(lesson.recap.recall.map((r) => r.objective)).toEqual(metadata.objectives.map((o) => o.id)); });
});

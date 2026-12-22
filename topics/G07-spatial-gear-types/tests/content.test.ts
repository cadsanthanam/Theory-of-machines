// G07 written sections: every number against tests/content-reference.json (written without the model), the printed arithmetic, the named slips, and the rules for questions.
import { describe, expect, it } from 'vitest';
import { adviceFor } from '../../../src/shared/gears/lesson';
import type { GearProblem } from '../../../src/shared/gears/lesson';
import { markAll } from '../../../src/shared/learning/grade';
import type { NumberField } from '../../../src/shared/learning/grade';
import { sentences, words } from '../../../src/shared/learning/authoring';
import ref from './content-reference.json';
import { BEVEL, HELICAL, WORM, items, showBevel, showHelical, showWorm, solved } from '../content';
import { lesson } from '../lesson';
import { metadata } from '../topic';

const all = [...solved, ...items], byId = (id: string) => all.find((p) => p.id === 'G07-' + id)!;
const answers = (p: GearProblem) => p.fields.map((f) => (f.kind === 'choice' ? String(f.answer) : f.expected.toFixed(f.decimals)));
const pairs: Record<string, Record<string, number>> = { ...ref.helical, ...ref.bevel, ...ref.worm };

describe('numbers against the independent reference', () => {
  it('the same cases are used', () => { for (const [mine, theirs] of [[HELICAL, ref.helical], [BEVEL, ref.bevel], [WORM, ref.worm]] as const) { expect(Object.keys(mine).sort()).toEqual(Object.keys(theirs).sort()); for (const [id, c] of Object.entries(mine)) expect((theirs as Record<string, unknown>)[id]).toMatchObject(c); } });
  it('every number of every case', () => {
    const rows: [string, Record<string, unknown>][] = [...(Object.keys(HELICAL) as (keyof typeof HELICAL)[]).map((k) => [k, showHelical(k)] as [string, Record<string, unknown>]), ...(Object.keys(BEVEL) as (keyof typeof BEVEL)[]).map((k) => [k, showBevel(k)] as [string, Record<string, unknown>]), ...(Object.keys(WORM) as (keyof typeof WORM)[]).map((k) => [k, showWorm(k)] as [string, Record<string, unknown>])];
    expect(rows).toHaveLength(13);
    for (const [id, got] of rows) for (const [key, want] of Object.entries(pairs[id]!)) expect(Math.abs((got[key] as number) - want), id + ' ' + key).toBeLessThan(1e-7 * Math.max(1, Math.abs(want)));
  });
  it('each answer field holds the reference value of its own quantity', () => {
    let seen = 0;
    for (const p of all) for (const f of p.fields) { if (f.kind !== 'number') continue; const id = p.id.slice(4), want = f.id === 'gap' ? ref.layouts.T3.distance : id === 'T4' && f.id === 'n2' ? -pairs.T4!.n2! : pairs[id]![f.id === 'ratio' ? 'e' : f.id]!; expect(f.expected, p.id + ' ' + f.id).toBeCloseTo(want, 6); seen++; }
    expect(seen).toBe(32);
  });
  it('the shaft questions have the reference answer', () => { const kinds = ['parallel', 'intersecting', 'skew']; for (const id of ['T1', 'T2', 'T3'] as const) for (const f of byId(id).fields) if (f.kind === 'choice') expect(kinds[f.answer]).toBe(ref.layouts[id].classification); });
});

describe('values that known slips give, worked out without the model', () => {
  it.each(ref.slips as unknown as [string, string, string, number, string][])('%s %s: %s', (id, field, _slip, value, phrase) => {
    const p = byId(id), i = p.fields.findIndex((f) => f.id === field), values = answers(p).map((x, k) => (k === i ? value.toFixed((p.fields[i] as NumberField).decimals) : x)), res = markAll(values, p.fields);
    expect(res.marks[i]).toBe('wrong'); expect(adviceFor(p, values, res)).toContain(phrase);
  });
});

/** More wrong methods, worked out here from the given data and not from the content. None may be accepted, so no tolerance is too wide. */
describe('other wrong methods are refused', () => {
  const D = Math.PI / 180, at = (x: number) => Math.atan(x) / D, sin = (x: number) => Math.sin(x * D), cos = (x: number) => Math.cos(x * D);
  it.each([
    ['P1', 'beta', 'sum of the radii not halved', Math.acos(170 / 360) / D], ['P1', 'beta', 'radians', Math.acos(170 / 180)], ['P1', 'd1', 'radius', (50 * 180) / 170], ['P1', 'd1', 'driven gear', (240 * 180) / 170], ['P1', 'ratio', 'teeth over the sum of the teeth', -25 / 85], ['P1', 'ratio', 'cosine kept', (-25 / 60) * (170 / 180)], ['P1', 'n2', 'cosine kept', -400 * (170 / 180)],
    ['T7', 'beta', 'tangent for cosine', at(0.95)], ['T7', 'beta', 'tangent of the inverse', at(1 / 0.95)], ['T4', 'ratio', 'cosine kept', -0.4 * (122.5 / 130)],
    ['P2', 'g1', 'cos left out', at((sin(110) * 18) / 30)], ['P2', 'g1', 'sin left out', at(1 / (30 / 18 + cos(110)))], ['P2', 'g1', 'sin and cos swapped', 180 + at(cos(110) / (30 / 18 + sin(110)))], ['P2', 'g2', 'rule for 90 degrees', at(30 / 18)], ['P2', 'g2', 'angle shared like the teeth', (110 * 30) / 48], ['P2', 'n2', 'by the cone angles', (800 * 35.35) / 74.65],
    ['T8', 'g1', 'cos left out', at((sin(60) * 20) / 50)], ['T8', 'g1', 'cos subtracted', at(sin(60) / (2.5 - 0.5))], ['T8', 'g1', 'angle shared like the teeth', (60 * 20) / 70], ['T8', 'g2', 'rule for 90 degrees', at(2.5)], ['T5', 'n2', 'sin kept', 360 * sin(80)],
    ['P3', 'lead', 'starts squared', 16 * Math.PI], ['P3', 'lambda', 'sine for tangent', Math.asin(2 / 12) / D], ['P3', 'lambda', 'π lost above', at(8 / (48 * Math.PI))], ['T9', 'lambda', 'sine for tangent', Math.asin(3 / 11) / D], ['T9', 'lambda', 'one pitch', at(1 / 11)], ['T6', 'n2', 'diameters', (1500 * 60) / 300],
    ['T3', 'gap', 'one coordinate only', 80], ['T3', 'gap', 'along the shaft', 250],
  ] as [string, string, string, number][])('%s %s: %s', (id, field, _slip, value) => { const p = byId(id), i = p.fields.findIndex((f) => f.id === field); expect(markAll(answers(p).map((x, k) => (k === i ? String(value) : x)), p.fields).marks[i]).toBe('wrong'); });
});

/** Every "expression = number" in a text, worked out again from the printed figures. Angles are in degrees. */
function printedSums(text: string): { shown: string; got: number; want: number; digits: number }[] {
  const D = Math.PI / 180;
  return [...text.matchAll(/(?<![\w.ωγβλ])(?<![/×+−] )((?:(?:sin|cos|tan(?:⁻¹)?) ?|cos⁻¹|[−(]*[\dπ])(?:[\dπ .×/+−()°]|(?:sin|cos|tan)(?:⁻¹)?)*) = (−?\d+(?:\.(\d+))?)/g)].map((m) => {
    const js = m[1]!.replace(/°/g, '').replace(/(sin|cos|tan)⁻¹\(/g, 'a$1(').replace(/(?<!a)(sin|cos|tan) (\d+)/g, '$1($2)').replace(/π/g, 'P').replace(/×/g, '*').replace(/−/g, '-');
    const got = new Function('P', 'sin', 'cos', 'tan', 'acos', 'atan', 'return ' + js)(Math.PI, (x: number) => Math.sin(x * D), (x: number) => Math.cos(x * D), (x: number) => Math.tan(x * D), (x: number) => Math.acos(x) / D, (x: number) => Math.atan(x) / D) as number;
    return { shown: m[0], got, want: Number(m[2]!.replace('−', '-')), digits: m[3]?.length ?? 0 };
  });
}
describe('printed arithmetic can be repeated from the printed figures', () => {
  const texts = [...solved.flatMap((p) => (p.methods?.[0]?.steps ?? []).map((s) => [p.id, s] as const)), ...lesson.concepts.filter((c) => c.example).map((c) => [c.id, c.example!] as const)];
  it.each(texts)('%s: %s', (_, text) => { for (const s of printedSums(text)) expect(Math.abs(s.got - s.want), s.shown + ' gives ' + s.got).toBeLessThanOrEqual(0.5 * 10 ** -s.digits + 1e-9); });
  it('the check sees the sums, and would see a wrong one', () => {
    expect(texts.reduce((n, [, t]) => n + printedSums(t).length, 0)).toBeGreaterThanOrEqual(45);
    for (const bad of ['β = cos⁻¹(0.96250) = 15.84°', 'tan γ1 = sin 75° / (48 / 20 + cos 75°) = 0.36432', 'a = 3 × (22 + 55) / 2 = 115.60 mm']) { const [s] = printedSums(bad); expect(Math.abs(s!.got - s!.want), bad).toBeGreaterThan(0.5 * 10 ** -s!.digits); }
  });
  it('every worked answer is reached in the steps, to the printed digit', () => { for (const p of solved) { const said = [...p.methods![0]!.steps.join(' ').matchAll(/\d+(?:\.\d+)?/g)].map((m) => Number(m[0])); for (const f of p.fields) if (f.kind === 'number') expect(said.some((x) => Math.abs(x - Math.abs(f.expected)) <= 0.5 * 10 ** -f.decimals + 1e-9), p.id + ' ' + f.id).toBe(true); } });
});

describe('questions and feedback', () => {
  it('has three worked examples with a practice problem each, and three questions for every objective', () => {
    expect(solved.map((p) => p.kind)).toEqual(['worked', 'practice', 'worked', 'practice', 'worked', 'practice']);
    expect(items.map((p) => p.lo)).toEqual(metadata.objectives.flatMap((o) => [o.id, o.id, o.id]));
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
  it('a speed says which direction is positive, or that it has no sign', () => { for (const p of all) for (const f of p.fields) if (f.kind === 'number' && (f.unit === 'rev/min' || f.id === 'ratio')) expect(f.label).toMatch(/anticlockwise positive|without a sign|with its sign/); });
});

describe('language', () => {
  const strings = (v: unknown): string[] => (typeof v === 'string' ? [v] : v && typeof v === 'object' ? Object.values(v).flatMap(strings) : []);
  const { topicId: _t, ...text } = lesson; void _t;
  const learner = [...strings(text), ...all.flatMap((p) => [p.prompt, p.hint ?? '', p.explanation, ...(p.given ?? []), ...strings(p.methods), ...p.fields.flatMap((f) => [f.label, ...(f.kind === 'choice' ? f.options : [])]), ...strings(p.advice)])];
  it('uses the words of the chapter and no internal names', () => { for (const s of learner) { expect(s).not.toMatch(/counter-?clockwise|speed ratio|fixture|efficient drive|self-locking|infeasible|invalid|undefined|NaN/i); if (!s.startsWith('/lab/')) expect(s).not.toMatch(/\bG0\d|\bLO\d.+/); } });
  it('worked steps have at most two sentences, each of at most 25 words', () => { for (const p of solved) for (const s of p.methods![0]!.steps) { expect(sentences(s).length).toBeLessThanOrEqual(2); for (const x of sentences(s)) expect(words(x.replace(/[=×/+−():]/g, ' ').replace(/\d+(?:\.\d+)?/g, '')), x).toBeLessThanOrEqual(25); } });
  it('concept checks have one reply per option, and only the right one says so', () => { for (const c of lesson.concepts) { const k = c.check!; expect(k.replies).toHaveLength(k.options.length); k.replies.forEach((r, i) => expect(r.startsWith('Right.')).toBe(i === k.answer)); } });
  it('each term is explained in text that is always open, not only under "Full explanation"', () => {
    const gist = (id: string) => lesson.concepts.find((c) => c.id === id)!.gist;
    expect(gist('count')).toContain('starts are its separate threads'); expect(gist('helical')).toMatch(/tilted .* helix angle β/); expect(gist('bevel')).toMatch(/cone angle γ goes from .* shaft angle Σ is/); expect(gist('worm')).toMatch(/lead is the distance .* lead angle λ is/);
    expect(lesson.concepts.find((c) => c.id === 'helical')!.body.join(' ')).toContain('Right-hand teeth rise to the right'); expect(lesson.symbols.find((s) => s[0] === 'Σ')![1]).toContain('on the side where the cones touch');
  });
  it('a pair of another size is a new pair: no worm is fitted to an old wheel, and no gear is called wider', () => {
    for (const s of learner) expect(s).not.toMatch(/\bwid(?:er|ens)\b|one set of teeth/);
    expect(byId('T6').prompt).toMatch(/new pair .* wheel has the same number of teeth/); expect(lesson.overview.guess).toMatch(/new pair.* wheel has the same number of teeth/); expect(lesson.concepts.find((c) => c.id === 'worm')!.body.join(' ')).toMatch(/shafts cross at 90°.* needs its own wheel/);
  });
  it('question 3 gives two points of the second shaft and leaves the learner to see that it is parallel', () => { expect(byId('T3').prompt).toContain('(60, 80, 250) and (60, 80, 400)'); expect(byId('T3').prompt).not.toMatch(/parallel/); });
  it('recalls every objective', () => { expect(lesson.recap.recall.map((r) => r.objective)).toEqual(metadata.objectives.map((o) => o.id)); });
});

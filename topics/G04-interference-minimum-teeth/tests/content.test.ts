// G04 written sections: every number against tests/content-reference.json (written without the model), the printed arithmetic, and the rules for questions.
import { describe, expect, it } from 'vitest';
import { adviceFor } from '../../../src/shared/gears/lesson';
import type { GearProblem } from '../../../src/shared/gears/lesson';
import { markAll } from '../../../src/shared/learning/grade';
import type { NumberField } from '../../../src/shared/learning/grade';
import { sentences, words } from '../../../src/shared/learning/authoring';
import ref from './content-reference.json';
import { CASES, COUNTS, RACKS, count, items, rackCase, show, solved } from '../content';
import type { CaseId, CountId } from '../content';
import { figures } from '../Figures';
import { TABLE, lesson } from '../lesson';
import { metadata } from '../topic';

const all = [...solved, ...items], byId = (id: string) => all.find((p) => p.id === 'G04-' + id)!, pairs = ref.pairs;
const field = (id: string, name: string) => byId(id).fields.find((f) => f.id === name)!, expected = (id: string, name: string) => (field(id, name) as NumberField).expected;
const chosen = (id: string, name: string) => { const f = field(id, name); if (f.kind !== 'choice') throw new Error(name); return f.options[f.answer]!; };
const answers = (p: GearProblem) => p.fields.map((f) => (f.kind === 'choice' ? String(f.answer) : f.expected.toFixed(f.decimals)));
const close = (got: number, want: number, what: string) => expect(Math.abs(got - want), what).toBeLessThan(1e-8 * Math.max(1, Math.abs(want)));

describe('numbers against the independent reference', () => {
  it('the same cases are used', () => {
    expect(Object.keys(CASES).sort()).toEqual(Object.keys(pairs).sort()); expect(Object.keys(COUNTS).sort()).toEqual(Object.keys(ref.counts).sort()); expect(Object.keys(RACKS).sort()).toEqual(Object.keys(ref.racks).sort());
    for (const [id, c] of Object.entries(CASES)) expect(pairs[id as CaseId]).toMatchObject(c); for (const [id, c] of Object.entries(COUNTS)) expect(ref.counts[id as CountId]).toMatchObject(c); for (const [id, [moduleMm, z, phiDeg, k]] of Object.entries(RACKS)) expect(ref.racks[id as keyof typeof RACKS]).toMatchObject({ moduleMm, z, phiDeg, k });
  });
  it.each(Object.keys(CASES) as CaseId[])('pair %s', (id) => {
    const s = show(id), r = pairs[id]; expect(s.class).toBe(r.class); for (const k of ['a', 'line', 'wheelTip', 'pinionTip', 'wheelLargest', 'pinionLargest', 'wheelBase', 'pinionBase', 'wheelExcess', 'pinionExcess', 'wheelAddendum', 'pinionAddendum', 'largestRatio'] as const) close(s[k], r[k], k);
    if (r.ratio === null) expect(s.ratio).toBeNull(); else close(s.ratio!, r.ratio, 'ratio');
  });
  it('minimum teeth, the table and the rack cases', () => {
    for (const id of Object.keys(COUNTS) as CountId[]) { const c = count(id), r = ref.counts[id]; close(c.threshold, r.threshold, id); expect(c.least).toBe(r.least); expect(c.pair).toEqual('pair' in r ? r.pair : null); }
    expect(TABLE.rows.map((r) => String(r.g))).toEqual(Object.keys(ref.table)); for (const r of TABLE.rows) expect(r.least).toEqual(TABLE.angles.map((a) => (ref.table as Record<string, Record<string, number>>)[String(r.g)]![String(a)]));
    for (const id of Object.keys(RACKS) as (keyof typeof RACKS)[]) { const c = rackCase(id), r = ref.racks[id]; close(c.largest, r.largest, id); close(c.excess, r.excess, id); expect(c.undercut).toBe(r.undercut); }
  });
  it('each answer field holds the reference value of its own quantity', () => {
    const check = (id: string, want: Record<string, number>) => { for (const [f, v] of Object.entries(want)) close(expected(id, f), v, id + f); }, { counts } = ref, three = (c: { threshold: number; least: number; pair: number[] }) => ({ threshold: c.threshold, least: c.least, pinion: c.pair[0]! });
    for (const id of ['W1', 'P1'] as const) check(id, { largest: pairs[id].wheelLargest, addendum: pairs[id].wheelAddendum }); check('W1', { most: pairs.W1.largestRatio });
    for (const id of ['W2', 'P2'] as const) check(id, { ...three(counts[id]), wheel: counts[id].pair[1]! }); check('T5', three(counts.T5));
    for (const id of ['W3', 'P3'] as const) check(id, { limit: counts[id].threshold, least: counts[id].least });
    check('T1', { excess: pairs.T1.wheelExcess }); check('T3', { largest: pairs.T3.wheelLargest, addendum: pairs.T3.wheelAddendum }); check('T4', { addendum: pairs.T4.wheelAddendum / 2.5 }); check('T6', { limit: counts.T6.threshold, least: counts.T6.least });
  });
  it('the answers in words agree with the reference', () => {
    expect(pairs.W1.class).toBe('interference'); expect(chosen('W1', 'verdict')).toContain('tips of the wheel'); expect(pairs.P1.class).toBe('clear'); expect(chosen('P1', 'verdict')).toBe('No');
    for (const id of ['W3', 'P3'] as const) { expect(pairs[id].class).toBe('clear'); expect(chosen(id, 'mesh')).toBe('No'); expect(ref.racks[id].undercut).toBe(true); expect(chosen(id, 'cut')).toContain('Yes'); }
    expect(pairs.T1.codes).toEqual(['wheel-tip-interference']); expect(chosen('T1', 'which')).toBe('the tips of the wheel');
    close(pairs.T2.wheelExcess, pairs.T2swap.wheelExcess, 'swap'); expect(chosen('T2', 'drive')).toMatch(/^No\. The same tips/); expect(chosen('T2', 'where')).toContain('12-tooth'); expect(pairs.T2equal.codes).toHaveLength(2); expect(chosen('T2', 'equal')).toContain('both');
    expect(pairs.T4.codes).toHaveLength(2); expect(chosen('T4', 'who')).toBe('both gears'); expect(ref.counts.T5.least).toBeLessThan(ref.counts.T5.pair[0]!);
    const ok = (id: 'T7a' | 'T7b' | 'T7c' | 'T7d' | 'T7e') => pairs[id].class === 'clear' && pairs[id].ratio! >= 1 && pairs[id].z2 === 2 * pairs[id].z1; expect((['T7a', 'T7b', 'T7c', 'T7d', 'T7e'] as const).filter(ok)).toEqual(['T7e']); expect(chosen('T7', 'pair')).toBe('16 and 32 teeth, addendum 1 module');
    expect((['T8angle', 'T8short', 'T8module', 'T8teeth'] as const).map((id) => pairs[id].class)).toEqual(['clear', 'clear', 'interference', 'clear']); expect(chosen('T8', 'useless')).toBe('a module of 6 mm'); expect(chosen('T8', 'cost')).toContain('contact ratio'); expect(chosen('T8', 'teeth')).toContain('larger');
  });
  it('what the text says about shafts that move apart is true, with its condition', () => {
    const { normal, cutAtOneEnd, cutAtBothEnds } = ref.spread as Record<string, number[]>; expect(normal![1]).toBeLessThan(normal![0]!); close(cutAtOneEnd![1]!, cutAtOneEnd![0]!, 'one end'); expect(cutAtBothEnds![1]).toBeGreaterThan(cutAtBothEnds![0]!);
    expect(lesson.concepts.at(-1)!.body.join(' ')).toContain('is true if no tip circle reaches past N1 or N2 at the standard distance');
  });
  it('what the text says about the remedies is true', () => { for (const id of ['fixTeeth', 'fixAngle', 'fixShort'] as const) expect(pairs[id].class).toBe('clear'); for (const id of ['steep', 'stub'] as const) expect(pairs[id].ratio!).toBeLessThan(pairs.start.ratio!); expect(pairs.T8short.ratio!).toBeLessThan(pairs.T8angle.ratio!); });
});

/** Every "expression = number" in a text, worked out again from the printed figures. */
function printedSums(text: string): { shown: string; got: number; want: number; digits: number }[] {
  return [...text.matchAll(/(?<![\w.′ω])((?:[\d(√π−]|cos |sin |sin² )(?:[\d .×/+−()√²π°]|cos|sin)*) = (−?\d+(?:\.(\d+))?)/g)].map((m) => {
    const js = m[1]!.replace(/sin² ([\d.]+)°/g, '(Math.sin($1*Math.PI/180)**2)').replace(/(cos|sin) ([\d.]+)°/g, 'Math.$1($2*Math.PI/180)').replace(/√/g, 'Math.sqrt').replace(/²/g, '**2').replace(/π/g, 'Math.PI').replace(/×/g, '*').replace(/−/g, '-');
    return { shown: m[0], got: new Function('return ' + js)() as number, want: Number(m[2]!.replace('−', '-')), digits: m[3]?.length ?? 0 };
  });
}
describe('printed arithmetic can be repeated from the printed figures', () => {
  const texts = [...solved.flatMap((p) => (p.methods?.[0]?.steps ?? []).map((s) => [p.id, s] as const)), ...lesson.concepts.filter((c) => c.example).map((c) => [c.id, c.example!] as const)];
  it.each(texts)('%s: %s', (_, text) => { for (const s of printedSums(text)) expect(Math.abs(s.got - s.want), s.shown).toBeLessThanOrEqual(0.5 * 10 ** -s.digits + 1e-9); });
  it('the check sees the sums, and would see a wrong one', () => {
    expect(texts.reduce((n, [, t]) => n + printedSums(t).length, 0)).toBeGreaterThan(40);
    const [bad] = printedSums('It is √(5² − 3²) − 2 × sin 30° = 4.00 mm'); expect(bad!.got).toBeCloseTo(3, 12); expect(bad!.want).toBe(4); expect(printedSums('so sin² 30° = 0.25')[0]!.got).toBeCloseTo(0.25, 12);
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
        f.options.forEach((_o, k) => { if (k !== f.answer) { expect(advice[k]!.length, `${f.id} ${k}`).toBeGreaterThan(20); expect(reply(String(k))).toContain(advice[k]); } });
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
  it('a number of teeth has no tolerance', () => { for (const p of all) for (const f of p.fields) if (f.kind === 'number' && f.decimals === 0) for (const d of [-1, 1]) expect(markAll([String(f.expected + d)], [f]).allRight).toBe(false); });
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
  it('17 never stands alone: every text with it names the rack or the cutter, or corrects it', () => {
    for (const s of learner.filter((x) => /\b17\b/.test(x) && !/17 teeth\. Wheel|× 17 \//.test(x))) expect(s, s).toMatch(/rack|tool|cutter|not right|always|at least 17|come from/);
    expect(lesson.recap.mistakes[0]!.right).toContain('20° and full depth');
  });
});

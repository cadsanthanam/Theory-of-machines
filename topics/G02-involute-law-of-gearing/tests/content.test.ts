// G02 written sections: every number against tests/content-reference.json (written without the model), the printed arithmetic, and the rules for questions.
import { describe, expect, it } from 'vitest';
import { adviceFor } from '../../../src/shared/gears/lesson';
import type { GearProblem } from '../../../src/shared/gears/lesson';
import { markAll } from '../../../src/shared/learning/grade';
import type { NumberField } from '../../../src/shared/learning/grade';
import { DEG, sentences, words } from '../../../src/shared/learning/authoring';
import ref from './content-reference.json';
import { CASES, LAW, LETTERS, PART_BUILT, POINTS, gearPoint, items, point, show, solved } from '../content';
import type { CaseId, LetterId } from '../content';
import { layout, meshOf } from '../view';
import { lesson } from '../lesson';
import { metadata } from '../topic';

const all = [...solved, ...items], byId = (id: string) => all.find((p) => p.id === 'G02-' + id)!;
const field = (id: string, name: string) => byId(id).fields.find((f) => f.id === name)!, expected = (id: string, name: string) => (field(id, name) as NumberField).expected;
const chosen = (id: string, name: string) => { const f = field(id, name); if (f.kind !== 'choice') throw new Error(name); return f.options[f.answer]!; };
const answers = (p: GearProblem) => p.fields.map((f) => (f.kind === 'choice' ? String(f.answer) : f.expected.toFixed(f.decimals)));
const close = (got: number, want: number, what: string) => expect(Math.abs(got - want), what).toBeLessThan(1e-8 * Math.max(1, Math.abs(want)));

describe('numbers against the independent reference', () => {
  it('the same cases are used', () => { expect(Object.keys(CASES).sort()).toEqual(Object.keys(ref.pairs).sort()); for (const [id, c] of Object.entries(CASES)) expect(ref.pairs[id as CaseId]).toMatchObject(c); expect(Object.keys(POINTS).sort()).toEqual(Object.keys(ref.points).sort()); });
  it.each(Object.keys(CASES) as CaseId[])('pair %s', (id) => { const s = show(id), r = ref.pairs[id]; for (const k of ['a', 'phiOpDeg', 'xp', 'before', 'after', 'length', 'pb', 'pitches', 'e', 'pn1', 'rb1', 'ra1'] as const) close(s[k], r[k], k); });
  it.each(Object.keys(POINTS) as (keyof typeof POINTS)[])('point %s', (id) => { const p = point(POINTS[id].baseMm, POINTS[id].roll), r = ref.points[id]; for (const k of ['baseMm', 'roll', 'string', 'radius', 'alphaDeg', 'x', 'y'] as const) close(p[k], r[k], k); });
  it.each(['W2', 'P2'] as const)('gear point %s', (id) => { const p = gearPoint(id), r = ref.gearPoints[id]; for (const k of ['baseMm', 'roll', 'string', 'radius', 'alphaDeg'] as const) close(p[k], r[k], k); expect(p.tip).toBe(r.radius); });
  it('each answer field holds the reference value of its own quantity', () => {
    for (const id of ['W1', 'P1'] as const) { const r = ref.points[id]; for (const [f, v] of [['string', r.string], ['radius', r.radius], ['alpha', r.alphaDeg], ['x', r.x], ['y', r.y]] as const) close(expected(id, f), v, id + f); }
    for (const id of ['W2', 'P2'] as const) { const r = ref.gearPoints[id]; for (const [f, v] of [['rb', r.baseMm], ['alpha', r.alphaDeg], ['roll', r.roll], ['string', r.string]] as const) close(expected(id, f), v, id + f); }
    for (const id of ['W3', 'P3'] as const) { const r = ref.pairs[id]; for (const [f, v] of [['phi', r.phiOpDeg], ['ratio', r.e], ['length', r.length], ['pitches', r.pitches]] as const) close(expected(id, f), v, id + f); }
    close(expected('W3', 'xp'), ref.pairs.W3.xp, 'xp');
    close(expected('T1', 'string'), ref.points.T1.string, 'T1'); close(expected('T2', 'radius'), ref.points.T2.radius, 'T2'); close(expected('T2', 'alpha'), ref.points.T2.alphaDeg, 'T2');
    expect([LAW.a, LAW.x]).toEqual([ref.law.a, ref.law.x]); close(expected('T4', 'ratio'), ref.law.ratio, 'T4');
    close(expected('T5', 'ratio'), ref.pairs.T5.e, 'T5'); close(expected('T5', 'phi'), ref.pairs.T5.phiOpDeg, 'T5'); close(expected('T6', 'pitches'), ref.pairs.T6.pitches, 'T6');
  });
  it('the answers in words agree with the reference', () => {
    expect(ref.pairs.P3.pitches).toBeGreaterThan(1); expect(chosen('P3', 'hand')).toMatch(/^Yes/);
    expect(ref.pairs.T6.pitches).toBeLessThan(1); expect(ref.pairs.T6std.pitches).toBeGreaterThan(1); expect(chosen('T6', 'hand')).toMatch(/^No/);
    expect(ref.pairs.T5.length).toBeLessThan(ref.pairs.T5std.length); expect(chosen('T5', 'length')).toBe('shorter');
    expect(ref.pairs.W3.length).toBeLessThan(ref.pairs.W3std.length);
  });
  it('only one end of the half-finished construction is on the curve', () => {
    const r = ref.points.T1, near = PART_BUILT.ends.map((e) => Math.hypot(e.at[0] - r.x, e.at[1] - r.y));
    expect(PART_BUILT.ends[near.findIndex((d) => d < 1e-9)]!.letter).toBe(chosen('T1', 'end').slice(-1));
    expect(near.filter((d) => d < 10)).toHaveLength(1);
  });
  it('the letters are where their names say: tip circles, base circle and the line of centres', () => {
    const l = layout(CASES.T3, meshOf(CASES.T3)), r = ref.pairs.T3, c2 = l.gear2.centreMm[0], from = (p: readonly [number, number], x: number) => Math.hypot(p[0] - x, p[1]), { line } = l;
    close(from(line.lastContactMm, 0), r.ra1, 'last contact on the driver tip circle'); close(from(line.firstContactMm, c2), l.gear2.tipMm, 'first contact on the driven tip circle'); close(from(line.n1Mm, 0), r.rb1, 'N1 on the driver base circle');
    expect(line.firstContactMm[1]).toBeLessThan(0); expect(line.lastContactMm[1]).toBeGreaterThan(0); expect(l.pitchPointMm[1]).toBe(0);
    for (const k of Object.keys(LETTERS) as LetterId[]) expect(chosen('T3', k)).toBe(LETTERS[k]);
    expect(chosen('T3', 'line')).toBe('Line 2');
  });
});

/** Every "expression = number" in a text, worked out again from the printed figures. */
function printedSums(text: string): { shown: string; got: number; want: number; digits: number }[] {
  return [...text.matchAll(/(?<![\w.′ω])((?:[\d(√π−]|cos |tan )(?:[\d .×/+−()√²π°]|cos|tan)*) = (−?\d+(?:\.(\d+))?)/g)].map((m) => {
    const js = m[1]!.replace(/(cos|tan) ([\d.]+)°/g, 'Math.$1($2*Math.PI/180)').replace(/√/g, 'Math.sqrt').replace(/²/g, '**2').replace(/π/g, 'Math.PI').replace(/×/g, '*').replace(/−/g, '-');
    return { shown: m[0], got: new Function('return ' + js)() as number, want: Number(m[2]!.replace('−', '-')), digits: m[3]?.length ?? 0 };
  });
}
/** Every "cos x = … = c, so x = d°" (or tan): the printed angle must follow from the printed cosine or tangent. */
const printedAngles = (text: string) => [...text.matchAll(/(cos|tan) [αφ]′? = [^=]+ = ([\d.]+), so [αφ]′? = ([\d.]+)°/g)].map((m) => ({ shown: m[0], got: (m[1] === 'cos' ? Math.acos(+m[2]!) : Math.atan(+m[2]!)) / DEG, want: m[3]! }));
describe('printed arithmetic can be repeated from the printed figures', () => {
  const texts = [...solved.flatMap((p) => (p.methods?.[0]?.steps ?? []).map((s) => [p.id, s] as const)), ...lesson.concepts.filter((c) => c.example).map((c) => [c.id, c.example!] as const)];
  it.each(texts)('%s: %s', (_, text) => {
    for (const s of printedSums(text)) expect(Math.abs(s.got - s.want), s.shown).toBeLessThanOrEqual(0.5 * 10 ** -s.digits + 1e-9);
    for (const a of printedAngles(text)) expect(a.got.toFixed(a.want.split('.')[1]!.length), a.shown).toBe(a.want);
  });
  it('the check sees the sums and angles, and would see a wrong one', () => {
    expect(texts.reduce((n, [, t]) => n + printedSums(t).length, 0)).toBeGreaterThan(40); expect(texts.reduce((n, [, t]) => n + printedAngles(t).length, 0)).toBe(8);
    const [bad] = printedSums('It is √(5² − 3²) + 1 × tan 45° = 6.00 mm'); expect(bad!.got).toBeCloseTo(5, 12); expect(bad!.want).toBe(6);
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
      expect(advice.slips.length).toBeGreaterThan(0);
      for (const s of advice.slips) expect(reply(String(s.value))).toContain(s.says);
      expect(reply(String(f.expected * 1.37 + 11.3))).toContain(advice.otherwise);
      const printed = f.expected.toFixed(f.decimals); // no reply gives the answer away
      for (const says of [advice.otherwise, ...advice.slips.map((s) => s.says)]) expect(says.split(/[^\d.]+/).filter(Boolean).map((x) => x.replace(/\.$/, ''))).not.toContain(printed);
    });
  });
  it('refuses values that wrong methods give, worked out here and not copied from the content', () => {
    const { cos, sin, tan, sqrt, acos, asin, atan, PI } = Math, c20 = cos(20 * DEG), refuse = (id: string, name: string, values: readonly number[]) => { const f = field(id, name) as NumberField; for (const v of values) expect(markAll([v.toFixed(f.decimals)], [f]).marks[0], `${id} ${name} ${v}`).toBe('wrong'); return values.length; };
    const pairSlips = (id: string, m: number, z1: number, z2: number, extra: number) => {
      const std = (m * (z1 + z2)) / 2, a = std + extra, rb = [z1, z2].map((z) => (m * z * c20) / 2) as [number, number], ra = [z1, z2].map((z) => (m * z) / 2 + m) as [number, number], phi = acos((rb[0] + rb[1]) / a), pb = PI * m * c20;
      const part = (i: 0 | 1, f: number) => sqrt(ra[i] ** 2 - rb[i] ** 2) - rb[i] * tan(f), right = part(0, phi) + part(1, phi), std20 = part(0, 20 * DEG) + part(1, 20 * DEG);
      const lengths = [std20, part(0, phi), part(1, phi), part(0, phi) + part(1, 20 * DEG), part(0, 20 * DEG) + part(1, phi), part(0, phi) - part(1, phi), a * sin(phi), a * sin(20 * DEG), pb];
      let n = 0; const has = (name: string) => byId(id).fields.some((f) => f.id === name && f.kind === 'number');
      if (has('phi')) n += refuse(id, 'phi', [20, (20 * a) / std, (20 * std) / a, asin((rb[0] + rb[1]) / a) / DEG, acos((c20 * a) / std) / DEG, phi]);
      if (has('ratio')) n += refuse(id, 'ratio', [z1 / z2, -z2 / z1, z2 / z1, -(z1 / (z1 + z2)), -ra[0] / ra[1]]);
      if (has('length')) n += refuse(id, 'length', lengths);
      if (has('pitches')) n += refuse(id, 'pitches', [std20 / pb, pb / right, right / (PI * m), right / (PI * m * cos(phi)), part(0, phi) / pb, part(1, phi) / pb, right / m]);
      return n;
    };
    let n = pairSlips('P3', 5, 20, 30, 1.5) + pairSlips('T5', 5, 24, 36, 2) + pairSlips('T6', 4, 20, 20, 3);
    const curve = (id: string, r: number, t: number) => { let k = 0; const all = { string: [(r * t) / DEG, 2 * r * sin(t / 2), r * sin(t), r * tan(t), r * t * DEG], radius: [r + r * t, r * t, r / cos(t), r * sqrt(1 - t * t), 2 * r], alpha: [t / DEG, atan(t), asin(t) / DEG, acos(t) / DEG, 90 - atan(t) / DEG], x: [r * (cos(t) - t * sin(t)), r * cos(t), r * sqrt(1 + t * t), r * (cos(t * DEG) + t * sin(t * DEG))], y: [r * (sin(t) + t * cos(t)), r * sin(t), r * t, r * (sin(t * DEG) - t * cos(t * DEG))] }; for (const [name, v] of Object.entries(all)) if (byId(id).fields.some((f) => f.id === name)) k += refuse(id, name, v); return k; };
    n += curve('P1', 45, 0.8) + curve('T2', 60, 0.7) + refuse('T1', 'string', [50 * 60, 100 * sin(30 * DEG), 50 * sin(60 * DEG), 50 * tan(60 * DEG), (50 * 40 * PI) / 180, (50 * 20 * PI) / 180, 50]);
    const rb = 45 * c20, tip = 48, al = acos(rb / tip);
    n += refuse('P2', 'rb', [45, 90 * c20, 45 * sin(20 * DEG), tip * c20, 45 / c20]) + refuse('P2', 'alpha', [20, 90 - al / DEG, al, acos(45 / tip) / DEG, atan(rb / tip) / DEG]) + refuse('P2', 'roll', [al, tan(al) / DEG, sin(al), 1 / tan(al), tan(20 * DEG)]) + refuse('P2', 'string', [tip - rb, rb * al, tip * tan(al), 45 * tan(al), sqrt(tip ** 2 - 45 ** 2)]);
    n += refuse('T4', 'ratio', [2, 50 / 150, 100 / 150, -0.5]);
    expect(n).toBe(109);
  });
  it('signed answers say which direction is positive', () => { for (const p of all) for (const f of p.fields) if (f.kind === 'number' && f.expected < 0) expect(f.label).toBe('ω2/ω1, with its sign'); });
});

describe('language', () => {
  const strings = (v: unknown): string[] => (typeof v === 'string' ? [v] : v && typeof v === 'object' ? Object.values(v).flatMap(strings) : []);
  const { topicId: _t, ...text } = lesson; void _t;
  const learner = [...strings(text), ...all.flatMap((p) => [p.prompt, p.hint ?? '', p.explanation, ...(p.given ?? []), ...strings(p.methods), ...p.fields.flatMap((f) => [f.label, ...(f.kind === 'choice' ? f.options : [])]), ...strings(p.advice)])];
  it('the rule that the contact gets shorter always carries its condition, and the words of the law are explained where they first appear', () => {
    for (const s of learner) if (/shorter part of the line|shortens the contact|length of contact falls/.test(s)) expect(s).toMatch(/no tip circle (reaches|reached) past N1 or N2|falls from/);
    expect(learner.join(' ')).not.toContain('normal pair');
    const by = (id: string) => lesson.concepts.find((c) => c.id === id)!; expect(by('law').gist).toMatch(/\(the line of push\).*\(the line of centres\)/); expect(by('line').body.join(' ')).toContain('is the pressure angle in use, φ′');
  });
  it('uses the words of the chapter and no internal names', () => { for (const s of learner) { expect(s).not.toMatch(/counter-?clockwise|speed ratio|fixture|infeasible|invalid|undefined|NaN/i); if (!s.startsWith('/lab/')) expect(s).not.toMatch(/\bG0\d|\bLO\d.+/); } });
  it('worked steps have at most two sentences, each of at most 25 words', () => { for (const p of solved) for (const s of p.methods![0]!.steps) { expect(sentences(s).length, s).toBeLessThanOrEqual(2); for (const x of sentences(s)) expect(words(x.replace(/[=×/+−():√]/g, ' ')), x).toBeLessThanOrEqual(25); } });
  it('concept checks have one reply per option, and only the right one says so', () => { for (const c of lesson.concepts) { const k = c.check!; expect(k.replies).toHaveLength(k.options.length); k.replies.forEach((r, i) => expect(r.startsWith('Right.')).toBe(i === k.answer)); } });
  it('recalls every objective', () => { expect(lesson.recap.recall.map((r) => r.objective)).toEqual(metadata.objectives.map((o) => o.id)); });
});

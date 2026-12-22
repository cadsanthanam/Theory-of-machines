// G06 written sections: every number against tests/content-reference.json (written without the model), the printed arithmetic, and the rules for questions.
import { describe, expect, it } from 'vitest';
import { adviceFor } from '../../../src/shared/gears/lesson';
import type { GearProblem } from '../../../src/shared/gears/lesson';
import { sentences, words } from '../../../src/shared/learning/authoring';
import { markAll } from '../../../src/shared/learning/grade';
import ref from './content-reference.json';
import { DOUBLES, FITS, SIMPLE, TORQUES, items, show, showDouble, showTorque, solved } from '../content';
import type { Cond } from '../view';
import { bestCount, rpmOf, solveDouble, solveTrain } from '../view';
import { lesson } from '../lesson';
import { metadata } from '../topic';

type Speeds = Record<string, number>;
type Ref = { teeth: number[]; given: Speeds; x: number; y: number; speeds: Speeds; e?: number; torques?: Speeds; held?: string; output?: string; input?: number };
const simple = ref.simple as unknown as Record<string, Ref>, double = ref.double as unknown as Record<string, Ref>, torque = ref.torque as unknown as Record<string, Ref>, fits = ref.assembly as Record<string, { teeth: number[]; usable: number[]; most: number }>;
const all = [...solved, ...items], byId = (id: string) => all.find((p) => p.id === 'G06-' + id)!;
const answers = (p: GearProblem) => p.fields.map((f) => (f.kind === 'choice' ? String(f.answer) : f.expected.toFixed(f.decimals)));
const close = (got: number, want: number, what: string) => expect(Math.abs(got - want), what).toBeLessThan(1e-9 * Math.max(1, Math.abs(want)));
const givenOf = (cs: readonly Cond<string>[]) => Object.fromEntries(cs.map((c) => [c.member, c.kind === 'speed' ? c.rpm : NaN]));
const each = (got: Speeds, want: Speeds) => { expect(Object.keys(got).sort()).toEqual(Object.keys(want).sort()); for (const k of Object.keys(want)) close(got[k]!, want[k]!, k); };

describe('numbers against the independent reference', () => {
  it('the same trains are used', () => {
    expect(Object.keys(SIMPLE).sort()).toEqual(Object.keys(simple).sort()); expect(Object.keys(DOUBLES).sort()).toEqual(Object.keys(double).sort()); expect(Object.keys(TORQUES).sort()).toEqual(Object.keys(torque).sort());
    for (const [id, c] of Object.entries(SIMPLE)) { expect([c.train.sun, c.train.planet, c.train.ring]).toEqual(simple[id]!.teeth); expect(givenOf(c.given)).toEqual(simple[id]!.given); }
    for (const [id, c] of Object.entries(DOUBLES)) { expect([c.train.a, c.train.b, c.train.c, c.train.d]).toEqual(double[id]!.teeth); expect(givenOf(c.given)).toEqual(double[id]!.given); }
    for (const [id, c] of Object.entries(TORQUES)) { const r = torque[id]!; expect([c.train.sun, c.train.planet, c.train.ring, c.held, c.torque]).toEqual([...r.teeth, r.held, r.input]); expect({ [c.held]: 0, [c.driven]: c.rpm }).toEqual(r.given); }
  });
  it.each(Object.keys(SIMPLE) as (keyof typeof SIMPLE)[])('simple train %s', (id) => { const s = show(id), r = simple[id]!; each(s.n, r.speeds); close(s.x, r.x, 'x'); close(s.y, r.y, 'y'); });
  it.each(Object.keys(DOUBLES) as (keyof typeof DOUBLES)[])('two suns %s', (id) => { const s = showDouble(id), r = double[id]!; each(s.n, r.speeds); close(s.x, r.x, 'x'); close(s.e, r.e!, 'e'); });
  it.each(Object.keys(TORQUES) as (keyof typeof TORQUES)[])('torques %s', (id) => { const s = showTorque(id), r = torque[id]!; each(s.T, r.torques!); each({ ...s.n, planet: r.speeds.planet! }, r.speeds); expect(s.output).toBe(r.output); });
  it.each(Object.keys(FITS) as (keyof typeof FITS)[])('planets that fit %s', (id) => { const t = FITS[id]; expect([t.sun, t.planet, t.ring]).toEqual(fits[id]!.teeth); expect(bestCount(t)).toBe(fits[id]!.most); });
  it('each number field holds the reference value of its own quantity', () => {
    let checked = 0;
    for (const p of all) for (const f of p.fields) { if (f.kind !== 'number') continue;
      const id = p.id.slice(4), s = simple[id], d = double[id], t = torque[id], a = fits[id];
      const want = a ? (f.id === 'ring' ? a.teeth[2] : a.most) : t ? (f.id === 'n' ? t.speeds[t.output!] : f.id === 'out' ? t.torques![t.output!] : f.unit && /without a sign/.test(f.label) ? Math.abs(t.torques![t.held!]!) : t.torques![t.held!]) : d ? (f.id === 'e' ? d.e : f.id === 'planet' ? d.speeds.planets : d.speeds[d.given.A === 0 ? 'D' : 'A']) : f.id === 'ratio' ? s!.speeds.ring! / s!.speeds.sun! : s!.speeds[f.id];
      expect(want, p.id + f.id).toBeDefined(); close(f.expected, want!, p.id + f.id); checked++; }
    expect(checked).toBe(33);
  });
  it('the choices agree with the reference', () => {
    const T2 = byId('T2').fields[1]!; if (T2.kind !== 'choice') throw new Error(); expect(T2.options.map((o) => fits.T2!.usable.includes(Number(o)))).toEqual([true, false, false]); expect(T2.answer).toBe(0);
    const kind = (out: number, drive: number) => (out / drive < 0 ? 2 : Math.abs(out / drive) < 1 ? 0 : 1);
    expect(byId('T3').fields.map((f) => f.kind === 'choice' && f.answer)).toEqual([kind(simple.UP!.speeds.sun!, simple.UP!.speeds.arm!), kind(simple.P1!.speeds.arm!, simple.P1!.speeds.ring!), kind(simple.H2!.speeds.ring!, simple.H2!.speeds.sun!)]);
    expect(kind(simple.T4!.speeds.ring!, simple.T4!.speeds.sun!)).toBe(2); expect(Math.abs(simple.T4!.speeds.ring!)).toBeLessThan(simple.T4!.speeds.sun!);
    const t = SIMPLE.T6.train, lock = { kind: 'lock', member: 'sun', with: 'ring' } as const, at = (member: 'arm' | 'ring' | 'sun', rpm: number) => ({ kind: 'speed', member, rpm }) as const;
    expect([[lock], [at('ring', 0), at('sun', 325), at('arm', 90)], [lock, at('arm', 120)]].map((cs) => ['valid', 'underdetermined', 'infeasible'].indexOf(solveTrain(t, cs).status))).toEqual(byId('T6').fields.map((f) => f.kind === 'choice' && f.answer));
    expect(simple.T6!.speeds.arm).toBe(100); expect(byId('T6').explanation).toContain('at 100 rev/min');
    expect(byId('T8').fields[2]).toMatchObject({ options: ['clockwise', 'anticlockwise'], answer: torque.T8!.torques!.sun! > 0 ? 1 : 0 });
  });
});

/** Every "expression = number" in a text, worked out again from the printed figures. */
function printedSums(text: string): { shown: string; got: number; want: number; digits: number }[] {
  return [...text.matchAll(/(?<![\w.ω])((?:[−(]?\d)[\d .×/+−()]*) = (−?\d+(?:\.(\d+))?)(?![\d/])/g)].map((m) => ({ shown: m[0], got: new Function('return ' + m[1]!.replace(/×/g, '*').replace(/−/g, '-').replace(/- ?-/g, '- -'))() as number, want: Number(m[2]!.replace('−', '-')), digits: m[3]?.length ?? 0 }));
}
describe('printed arithmetic can be repeated from the printed figures', () => {
  const texts = [...solved.flatMap((p) => (p.methods?.[0]?.steps ?? []).map((s) => [p.id, s] as const)), ...lesson.concepts.flatMap((c) => [...(c.example ? [[c.id, c.example] as const] : []), ...(c.check?.replies ?? []).map((r) => [c.id, r] as const)])];
  it.each(texts)('%s: %s', (_, text) => { for (const s of printedSums(text)) expect(Math.abs(s.got - s.want), s.shown).toBeLessThanOrEqual(0.5 * 10 ** -s.digits + 1e-9); });
  it('every worked solution holds sums that are checked, and a wrong one would be seen', () => {
    expect(texts.reduce((n, [, t]) => n + printedSums(t).length, 0)).toBeGreaterThan(60);
    for (const p of solved) expect(p.methods![0]!.steps.reduce((n, s) => n + printedSums(s).length, 0), p.id).toBeGreaterThan(3);
    const [bad] = printedSums('Planet: −1.3333 × 250.0 + 100.0 = −333.3 rev/min'); expect(Math.abs(bad!.got - bad!.want)).toBeGreaterThan(9);
  });
  it('every printed answer of a worked solution is a reference value', () => {
    for (const p of solved) { const text = p.methods![0]!.steps.join(' '); for (const f of p.fields) if (f.kind === 'number') expect(text, p.id + f.id).toContain(f.expected.toFixed(f.decimals).replace('-', '−')); }
  });
});

describe('questions and feedback', () => {
  it('has five worked examples with a practice problem each, and two questions for every objective', () => {
    expect(solved.map((p) => p.kind)).toEqual(Array.from({ length: 10 }, (_, i) => (i % 2 ? 'practice' : 'worked')));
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
      const printed = Math.abs(f.expected).toFixed(f.decimals); // no reply gives the answer away
      for (const says of [advice.otherwise, ...advice.slips.map((s) => s.says)]) expect(says.split(/[^\d.]+/).filter(Boolean).map((x) => x.replace(/\.$/, ''))).not.toContain(printed);
    });
  });
  // Each value is worked out here from the tooth counts by the wrong method, not taken from content.ts.
  it.each([
    ['T1', 'arm', (660 * 28) / 60, 'tooth ratio of sun and ring'], ['T1', 'arm', (660 * 60) / 88, 'teeth of the ring are on top'], ['T1', 'arm', -210, 'the sign is not'], ['T1', 'planet', (-28 / 16) * 450, 'this is row 2'], ['T1', 'planet', (-28 / 16) * 660, 'turning of the arm is left out'], ['T1', 'planet', (28 / 16) * 450 + 210, 'sign in row 1 is wrong'],
    ['T2', 'ring', 20 + 28, 'counted once'], ['T2', 'ring', 2 * (20 + 28), 'sun was counted twice'], ['T4', 'ratio', 26 / 78, 'the sign is not'], ['T4', 'ratio', -78 / 26, 'upside down'], ['T4', 'ratio', 26 / 104, 'with the ring held'],
    ['T5', 'e', 36 / 40, 'treated as one gear'], ['T5', 'e', (24 * 40) / (36 * 20), 'upside down'], ['T5', 'e', -0.75, 'the sign is not'], ['T5', 'n', -0.75 * 240, 'this is row 2'], ['T5', 'n', 0.75 * 240, 'multiplied by the arm speed'], ['T5', 'n', 240 / 0.75, 'divided by the row 1 entry'],
    ['T7', 'out', 80, 'the sign is not'], ['T7', 'out', -20, 'passed on unchanged'], ['T7', 'out', (-20 * 100) / 400, 'upside down'], ['T7', 'out', (-20 * 90) / 30, 'tooth ratio of sun and ring'], ['T7', 'hold', 20 + 80, 'sizes were added'], ['T7', 'hold', 0, 'no power'],
    ['T8', 'out', (-45 * 150) / 220, 'upside down'], ['T8', 'hold', 45 + 66, 'sizes were added'], ['T8', 'hold', (45 * 60) / 28, 'upside down'], ['T8', 'hold', -21, 'size only'],
    ['P1', 'arm', (255 * 30) / 102, 'teeth of the sun are on top'], ['P2', 'ring', (-30 / 72) * -300, 'this is row 2'], ['P2', 'ring', (-30 / 72) * -240, 'arm is left out'], ['P3', 'most', 6, 'neighbours would overlap'], ['P4', 'n', 120 - (50 * 30 * 120) / (25 * 45), 'x was set to minus y'], ['P5', 'out', -40 * 1.4, 'upside down'], ['P5', 'n', (100 * 60) / 84, 'upside down'],
    // The sign of the ring dropped in row 1: 1 - 28/60 for 1 + 28/60, and so on.
    ['T1', 'arm', 660 - 660 / (1 - 28 / 60), 'minus sign of the ring'], ['P1', 'arm', 0 + 255 / (1 - 30 / 72), 'minus sign of the ring'], ['P2', 'ring', (30 / 72) * -300 + 60, 'minus sign of the ring'],
    ['T7', 'hold', (20 * 30) / 90, 'tooth ratio is upside down'], ['P5', 'hold', (-40 / 1.4) * (60 / 24), 'tooth ratio is upside down'],
  ] as const)('%s %s = %s is refused and the slip is named', (id, field, value, says) => {
    const p = byId(id), i = p.fields.findIndex((f) => f.id === field);
    const values = answers(p).map((x, k) => (k === i ? String(value) : x)), res = markAll(values, p.fields);
    expect(res.marks[i]).toBe('wrong'); expect(adviceFor(p, values, res)).toContain(says);
  });
  // Wrong methods that have no reply of their own must still be refused: none may fall inside the tolerance.
  it.each([
    ['T1', 'arm', [660 * (60 / 28), 660 / (60 / 28), 660 / (60 / 28 - 1), 450, 660]], ['T1', 'planet', [660 * (16 / 28), -660 * (16 / 28), -787.5 - 210, 210 - 450 * (16 / 28), 577.5]], ['P1', 'arm', [255 * (72 / 30), 255 / (1 + 72 / 30), 255 / (72 / 30), 255 * (1 + 30 / 72)]], ['P1', 'planet', [180 * (30 / 21), -(30 / 21) * 180 + 180, 255 * (72 / 21)]],
    ['P2', 'ring', [-0.4167 * -180 + 60, -300 * (72 / 30) + 60, 125, 100]], ['P2', 'planet', [(30 / 21) * -300 + 60, (30 / 21) * 240 + 60, (30 / 21) * 180 + 60]], ['T5', 'n', [-180, 420, 240 * 1.75, 240 - 240 / 0.75, 240 * 0.9]], ['P4', 'n', [120 - 120 * 1.3333, 120 / 1.3333, 160, 210]],
    ['T7', 'out', [-60, 60, -(20 * 30) / 90, -20 * (1 + 30 / 90)]], ['T7', 'hold', [100, 20, 80, -60, 20 / 4 - 20]], ['T8', 'out', [-45 * (60 / 28), -45 * (1 + 60 / 28), 66, -45 / (1 + 28 / 60)]], ['T8', 'hold', [66, 45, 111, (45 * 60) / 28]], ['P5', 'out', [-40 * (84 / 60), -40 * (24 / 60), -40 * (60 / 24), 28.57]], ['P5', 'hold', [11.43, -68.57, -28.57, -40]],
  ] as const)('%s %s: wrong methods are refused', (id, field, values) => { const f = byId(id).fields.find((x) => x.id === field)!; for (const v of values) expect(markAll([String(v)], [f]).marks[0], `${id} ${field} ${v}`).toBe('wrong'); });
  it('every problem about torques says that it is a draft part, and so do the recap entries', () => {
    for (const p of all) expect(p.prompt.startsWith('Draft part. '), p.id).toBe(/W5|P5|T7|T8/.test(p.id));
    expect(lesson.concepts.find((c) => c.id === 'torque')!.title).toContain('(draft)'); expect(lesson.recap.recall.find((r) => r.objective === 'LO4')!.prompt).toMatch(/^Draft part\./);
    for (const m of lesson.recap.mistakes) if (/torque/.test(m.wrong)) expect(m.right).toMatch(/^Draft part\./); for (const f of lesson.recap.formulas) if (/T_/.test(f[1]!)) expect(f[0]).toContain('(draft)');
  });
  it('the rule about held members names its train, because with two suns a held sun can reverse the direction', () => {
    const t = DOUBLES.P4.train, back = solveDouble(t, [{ kind: 'speed', member: 'A', rpm: 0 }, { kind: 'speed', member: 'arm', rpm: 120 }]); expect(rpmOf(back.data!.omegaD_rad_s!)).toBeCloseTo(-40, 9); // 120 x (1 - 4/3)
    for (const s of [lesson.concepts.find((c) => c.id === 'held')!.gist, lesson.recap.ideas.find((x) => x.includes('reverses'))!, lesson.recap.recall.find((r) => r.objective === 'LO2')!.prompt, byId('T4').explanation]) expect(s).toMatch(/sun, planets and ring/);
  });
  it('the picture of a worked example does not show its answer', () => { expect(byId('W3').figure).toBeUndefined(); });
  it('signed answers say which direction is positive', () => { for (const p of all) for (const f of p.fields) if (f.kind === 'number' && f.unit) expect(f.label).toMatch(/anticlockwise positive|without a sign/); });
});

describe('language', () => {
  const strings = (v: unknown): string[] => (typeof v === 'string' ? [v] : v && typeof v === 'object' ? Object.values(v).flatMap(strings) : []);
  const { topicId: _t, ...text } = lesson; void _t;
  const learner = [...strings(text), ...all.flatMap((p) => [p.prompt, p.hint ?? '', p.explanation, ...(p.given ?? []), ...strings(p.methods), ...p.fields.flatMap((f) => [f.label, ...(f.kind === 'choice' ? f.options : [])]), ...strings(p.advice)])];
  it('uses the words of the chapter and no internal names', () => { for (const s of learner) { expect(s).not.toMatch(/counter-?clockwise|speed ratio|fixture|infeasible|invalid|undefined|NaN/i); if (!s.startsWith('/lab/')) expect(s).not.toMatch(/\bG0\d|\bLO\d.+/); } });
  it('worked steps have at most two sentences, each of at most 25 words', () => { for (const p of solved) for (const s of p.methods![0]!.steps) { expect(sentences(s).length, s).toBeLessThanOrEqual(2); for (const x of sentences(s)) expect(words(x.replace(/[=×/+−():]/g, ' ')), x).toBeLessThanOrEqual(25); } });
  it('concept checks have one reply per option, and only the right one says so', () => { for (const c of lesson.concepts) { const k = c.check!; expect(k.replies).toHaveLength(k.options.length); k.replies.forEach((r, i) => expect(r.startsWith('Right.')).toBe(i === k.answer)); } });
  it('prints a true minus sign, and calls the driven side input: a driven gear is the output in the topics before', () => { for (const s of learner) { if (!s.startsWith('/lab/')) expect(s, s).not.toMatch(/(?<![\w/])-\d/); expect(s).not.toMatch(/driven (gear|member)/); } });
  it('recalls every objective', () => { expect(lesson.recap.recall.map((r) => r.objective)).toEqual(metadata.objectives.map((o) => o.id)); });
});

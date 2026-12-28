// D10 written sections against draft/fixtures.json, which the Python reference writes without the model: the cases used,
// every answer and slip, every number printed in the text, and the rules for questions and feedback.
import { describe, expect, it } from 'vitest';
import { adviceFor } from '../../../src/shared/gears/lesson';
import type { GearProblem } from '../../../src/shared/gears/lesson';
import { markAll } from '../../../src/shared/learning/grade';
import type { NumberField } from '../../../src/shared/learning/grade';
import file from '../draft/fixtures.json';
import { BARS, CASES, HINTS, TITLES, items, practice, worked } from '../content';
import { ACTIVITIES, FIGURES, lesson } from '../lesson';
import { metadata } from '../topic';

type Fixture = { id: string; inputs: Record<string, unknown>; expected: Record<string, unknown> };
const fixtures = file.fixtures as unknown as Fixture[], written = (file as unknown as { written: Record<string, { value: number | number[] }> }).written;
const fixture = (id: string) => fixtures.find((c) => c.id === 'D10-' + id)!;
/** A number of a fixture by name; a vector gives its size, or the part asked for. */
function value(id: string, name: string, index?: number): number {
  const got = (fixture(id).expected[name] as { value: number | number[] } | undefined)?.value;
  if (got === undefined) throw new Error(`${id} has no ${name}`);
  if (!Array.isArray(got)) return got;
  return index === undefined ? Math.hypot(...got) : got[index]!;
}
const own = (key: string): number => { const v = written[key]?.value; if (typeof v !== 'number') throw new Error('no written number ' + key); return v; };

const all = [...worked, ...practice, ...items], byId = (id: string) => all.find((p) => p.id === 'D10-' + id)!;
const answers = (p: GearProblem) => p.fields.map((f) => (f.kind === 'choice' ? String(f.answer) : f.expected.toFixed(f.decimals)));

/** Which fixture holds each case. */
const SOURCE: Readonly<Record<keyof typeof CASES, string>> = {
  P001: 'F2', P002: 'F8-1', P003: 'F9', P004: 'F10', P005: 'F3', P006: 'F11', P103: 'F19', P104: 'F20', P105: 'F21', P106: 'F22', P107: 'F23', P108: 'F24',
};

/** Each number field's value, then the absolute and relative parts of its tolerance. */
type Want = readonly [number, number, number];
const N = (v: number, rtol = 0.02): Want => [v, 0.01, rtol], T = (v: number, rtol = 0.02): Want => [v, 0.001, rtol];
const WANT: Readonly<Record<string, Record<string, Want>>> = {
  P001: { fi3: N(value('F2', 'inertiaForce3'), 0.01), ci3: T(value('F2', 'inertiaCouple3'), 0.01), fi4: N(value('F2', 'inertiaForce4'), 0.01), ci4: T(value('F2', 'inertiaCouple4'), 0.01),
    f43: N(value('F2', 'F43size')), f12: N(value('F2', 'F12size')), f14: N(value('F2', 'F14size')), torque: T(value('F2', 'T')) },
  P002: { f12: N(value('F8-1', 'F12size')), f32: N(value('F8-1', 'F32size')), f43: N(value('F8-1', 'F43size')), f14: N(value('F8-1', 'F14size')), torque: T(value('F8-1', 'T')) },
  P005: { torque: T(value('F3', 'T')), pin: N(value('F3', 'F12size')) },
  P003: { f12: N(value('F9', 'F12size')), f43: N(value('F9', 'F43size')), f14: N(value('F9', 'F14size')), torque: T(value('F9', 'T'), 0.01) },
  P004: { f12: N(value('F10', 'F12size')), f43: N(value('F10', 'F43size')), f14: N(value('F10', 'F14size')), torque: T(value('F10', 'T')) },
  P006: { torque: T(value('F11', 'T')), f43: N(value('F11', 'F43size')) },
  P101: { fx: N(value('F17', 'inertiaForce', 0), 0.01), fy: N(value('F17', 'inertiaForce', 1), 0.01), couple: T(value('F17', 'inertiaCouple'), 0.01) },
  P102: { couple: T(value('F18', 'inertiaCouple'), 0.01), fx: N(value('F18', 'inertiaForce', 0), 0.01), fy: N(value('F18', 'inertiaForce', 1), 0.01) },
  P103: { f43: N(value('F19', 'F43size')), torque: T(value('F19', 'T'), 0.01) },
  P104: { f12: N(value('F20', 'F12size')), torque: T(value('F20', 'T')) },
  P105: { torque: T(value('F21', 'T')) },
  P106: { torque: T(value('F22', 'T'), 0.01) },
  P107: { torque: T(value('F23', 'T'), 0.01), f43: N(value('F23', 'F43size'), 0.01) },
  P108: { mean: [value('F24', 'meanTWithLoad'), 0.01, 0] },
};
/** The values the named slips must have. */
const four = (field: string) => [own(`p004.slipNoLoad.${field}`), own(`p004.slipLoadSign.${field}`), own(`p004.slipNoCouples.${field}`)];
const SLIPS: Readonly<Record<string, readonly number[]>> = {
  'P003.f12': [own('p003.slipNoCouples.F12')], 'P003.f43': [own('p003.slipNoCouples.F43')], 'P003.f14': [own('p003.slipNoCouples.F14')],
  'P003.torque': [own('p003.slipSign'), own('p003.slipNoCouples.T')],
  'P004.f12': four('F12'), 'P004.f43': four('F43'), 'P004.f14': four('F14'), 'P004.torque': four('T'),
  'P006.torque': [own('p006.slipHalvedT')], 'P006.f43': [own('p006.slipSizes'), own('p006.slipHalvedF43')],
  'P101.fx': [-value('F17', 'inertiaForce', 0)], 'P101.fy': [-value('F17', 'inertiaForce', 1)], 'P101.couple': [-value('F17', 'inertiaCouple'), own('p101.slipEndCouple')],
  'P102.couple': [-value('F18', 'inertiaCouple')],
  'P103.f43': [own('p103.slipNoCouples.F43')], 'P103.torque': [own('p103.slipSign'), own('p103.slipNoCouples.T')],
  'P104.f12': [own('p104.slipNoCrankWeight')], 'P104.torque': [own('p104.slipNoWeights')],
  'P105.torque': [own('p105.slipLoadSign'), own('p105.slipNoLoad')],
  'P106.torque': [own('p106.slipDivided'), -value('F22', 'T')],
  'P107.torque': [own('p107.slipT')], 'P107.f43': [own('p107.slipF43')],
  'P108.mean': [value('F3', 'T')],
};

/** Sums of the reference and of the model are the same number up to rounding. */
const rounded = (x: unknown): unknown => (typeof x === 'number' ? Number(x.toPrecision(12)) + 0 : Array.isArray(x) ? x.map(rounded) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, rounded(v)])) : x);

describe('the problems use the cases of the reference', () => {
  it.each(Object.keys(CASES) as (keyof typeof CASES)[])('%s', (id) => {
    const { query, ...inputs } = fixture(SOURCE[id]).inputs as { query?: { crankAngleRad: number } } & Record<string, unknown>;
    expect(rounded(CASES[id].params)).toEqual(rounded(inputs));
    if (query) expect((CASES[id].thetaDeg * Math.PI) / 180).toBeCloseTo(query.crankAngleRad, 12);
  });
  it.each([['P101', 'F17'], ['P102', 'F18']] as const)('%s', (id, source) => { expect(rounded(BARS[id])).toEqual(rounded(fixture(source).inputs)); });
});

describe('answers and tolerances', () => {
  it('has an expected value for every number field', () => {
    const asked = all.map((p) => [p.id.slice(4), p.fields.filter((f) => f.kind === 'number').map((f) => f.id)] as const);
    expect(Object.fromEntries(asked)).toEqual(Object.fromEntries(Object.entries(WANT).map(([id, w]) => [id, Object.keys(w)])));
  });
  it.each(Object.entries(WANT).flatMap(([p, fields]) => Object.entries(fields).map(([f, w]) => [p, f, w] as const)))('%s %s', (p, f, [want, atol, rtol]) => {
    const field = byId(p).fields.find((x) => x.id === f) as NumberField;
    expect(field.expected).toBeCloseTo(want, 6);
    expect(field.abs).toBeCloseTo(atol + rtol * Math.abs(want), 8);
    // What the page prints as the answer is itself accepted.
    expect(Math.abs(Number(field.expected.toFixed(field.decimals)) - want)).toBeLessThanOrEqual(field.abs! + 1e-9);
  });
  it('every named slip has the value of the reference', () => {
    const found = Object.fromEntries([...practice, ...items].flatMap((p) => Object.entries(p.advice!).flatMap(([f, a]) => ('slips' in a && a.slips.length ? [[`${p.id.slice(4)}.${f}`, a.slips.map((s) => s.value)] as const] : []))));
    expect(Object.keys(found).sort()).toEqual(Object.keys(SLIPS).sort());
    for (const [key, want] of Object.entries(SLIPS)) { expect(found[key], key).toHaveLength(want.length); want.forEach((w, i) => expect(found[key]![i], key).toBeCloseTo(w, 6)); }
  });
  it('gives the right choice by the reference', () => {
    const chosen = (p: string, f: string) => { const x = byId(p).fields.find((y) => y.id === f)!; return x.kind === 'choice' ? x.options[x.answer] : ''; };
    expect(Math.abs(own('shared.weightT'))).toBeGreaterThan(Math.abs(own('p002.inertiaT')));
    expect(chosen('P002', 'which')).toBe('the weights of the links');
    expect(chosen('P102', 'place')).toBe('at the middle, 50 mm from A');
    expect(value('F24', 'T15NoLoad')).toBeLessThan(0);
    expect(value('F24', 'T330NoLoad')).toBeGreaterThan(0);
    expect(chosen('P108', 'hold')).toBe('at 15°');
  });
});

// ---- Every number printed in a text must be a number of the reference, to the printed places.
/** The numbers of a fixture and, in the units of the page, of each value: degrees and millimetres. */
function collect(x: unknown, key: string, unit: string, into: number[]): void {
  if (typeof x === 'number') {
    into.push(x);
    if (unit === 'rad' || /Rad$/.test(key)) into.push((x * 180) / Math.PI);
    if (unit === 'm' || /M$/.test(key)) into.push(1000 * x);
    return;
  }
  if (!x || typeof x !== 'object') return;
  const held = x as { value?: unknown; unit?: string };
  if (held.value !== undefined) { collect(held.value, key, held.unit ?? unit, into); return; }
  for (const [k, v] of Object.entries(x)) if (k !== 'tolerance' && k !== 'line') collect(v, Array.isArray(x) ? key : k, unit, into);
}
/** The written numbers are already in the units of the page. */
const poolOf = (ids: readonly string[], keys: RegExp, more: readonly number[]): number[] => {
  const pool: number[] = [...more];
  for (const id of ids) { collect(fixture(id).inputs, '', '', pool); collect(fixture(id).expected, '', '', pool); }
  for (const [key, w] of Object.entries(written)) if (keys.test(key)) pool.push(...[w.value].flat());
  return pool;
};
/** Counts, link numbers and plain angles. */
const CONSTANTS = [0, 1, 2, 3, 4, 12, 90, 180, 360];
function strangers(text: string, pool: readonly number[]): string[] {
  return [...text.matchAll(/(?<![\w.])(−)?(\d+(?:\.(\d+))?)/g)].filter((m) => {
    const n = Number(m[2]), places = m[3]?.length ?? 0, room = 0.5 * 10 ** -places + 1e-9;
    if (CONSTANTS.includes(n)) return false;
    // A whole number of a thousand or more that ends in 0 may be a value rounded to tens.
    const figures = !m[3] && n >= 1000 && n % 10 === 0 ? 5 + 1e-9 : room;
    return !pool.some((v) => Math.abs(Math.abs(v) - n) <= figures);
  }).map((m) => m[0]);
}
const strings = (x: unknown, skip = /^(id|kind|lo|to|figure|topicId|objective)$/): string[] =>
  typeof x === 'string' ? [x] : x && typeof x === 'object' ? Object.entries(x).filter(([k]) => !skip.test(k)).flatMap(([, v]) => strings(v, skip)) : [];
/** A problem's words: prompt, given, labels, options, steps, explanation, feedback and hints. Accepted values are checked above. */
const words = (p: GearProblem) => [p.prompt, ...(p.given ?? []), ...p.fields.flatMap((f) => [f.label, ...(f.kind === 'choice' ? f.options : [])]), ...strings(p.methods), p.explanation, ...strings(p.hint),
  ...strings(HINTS[p.id]), ...Object.values(p.advice ?? {}).flatMap((a) => ('slips' in a ? [a.otherwise, ...a.slips.map((s) => s.says)] : [...a])), TITLES[p.id]!];

/** The fixtures each problem's words may quote, and the numbers its statement gives that no fixture holds. */
const PROBLEM: Readonly<Record<string, { readonly ids: readonly string[]; readonly given?: readonly number[] }>> = {
  P001: { ids: ['F2', 'F1'], given: [30, 60, 70, 80, 100, 0.2, 0.24, 0.06, 0.07] },
  P002: { ids: ['F8-1', 'F8-3', 'F2'], given: [10, 100, 0.15, 0.2, 0.24, 9.80665] },
  P003: { ids: ['F9'], given: [100, 0.2, 0.24] },
  P004: { ids: ['F10'], given: [50, 120, 100, 150, 40, 45, 0.4, 0.3] },
  P005: { ids: ['F3'], given: [1.5, 0.07] },
  P006: { ids: ['F11', 'F2', 'F3'], given: [50, 100, 1.5, 0.25] },
  P101: { ids: ['F17'], given: [0.3, 90, 40, 25, 1500, 0.09] },
  P102: { ids: ['F18'], given: [0.25, 100, 50, 0.1, 800, 5, 120] },
  P103: { ids: ['F19'], given: [40, 100, 90, 110, 60, 0.3, 0.25, 0.09] },
  P104: { ids: ['F20'], given: [45, 110, 85, 120, 200, 6, 0.2, 0.35, 0.28, 9.80665] },
  P105: { ids: ['F21'], given: [100, 300, 0.2, 0.24] },
  P106: { ids: ['F22'], given: [50, 120, 100, 150, 45, 8] },
  P107: { ids: ['F23', 'F2'], given: [100, 150, 1.5, 2.25] },
  P108: { ids: ['F24', 'F3'], given: [100, 1.5, 15, 330] },
};
const problemPool = (p: string) => poolOf(PROBLEM[p]!.ids, new RegExp(`^(${p.toLowerCase()}\\.|shared\\.)`), PROBLEM[p]!.given ?? []);
/** The lesson pages, figures and activities speak of the preset linkage and the activities' cases. */
const LESSON_POOL = poolOf(['F1', 'F2', 'F3', 'F4', 'F5-10', 'F5-50', 'F5-100', 'F6', 'F7-1', 'F7-2', 'F7-3', 'F8-1', 'F8-3'], /^(shared|p001|p005)\./,
  // Given values of the linkage, the concept examples, quick checks and activities, and the estimate of the time.
  [5, 8, 10, 15, 20, 30, 50, 60, 70, 80, 100, 1000, 9.80665, 0.2, 0.24, 1.5, metadata.estimatedMinutes]);

describe('every printed number is a number of the reference', () => {
  it.each(all.map((p) => [p.id, p] as const))('%s', (id, p) => { for (const text of words(p)) expect(strangers(text, problemPool(id.slice(4))), text).toEqual([]); });
  it('the Overview, Concepts and Recap', () => { for (const text of strings(lesson)) expect(strangers(text, LESSON_POOL), text).toEqual([]); });
  it('the figure captions', () => {
    for (const [key, f] of Object.entries(FIGURES)) for (const text of [f.title.replace(/^Figure \d+(, part \d)?/, 'Figure'), f.text]) expect(strangers(text, LESSON_POOL), `${key}: ${text}`).toEqual([]);
  });
  it('the words of the activities', () => { for (const text of strings(ACTIVITIES)) expect(strangers(text, LESSON_POOL), text).toEqual([]); });
  it('the check would see a wrong figure', () => {
    expect(strangers('F = 52.5 N and T = 0.931 N·m', problemPool('P001'))).toEqual(['0.931']);
    expect(strangers('F = 61.4 N, F = 62.4 N', problemPool('P003'))).toEqual(['62.4']);
    expect(strangers('pin A carries 53.5 N', LESSON_POOL)).toEqual(['53.5']);
  });
});

describe('questions and feedback', () => {
  it('has the worked examples, the practice problems and the questions in the order of the objectives', () => {
    expect(worked.map((p) => p.id.slice(4))).toEqual(['P001', 'P002', 'P005']);
    expect(practice.map((p) => p.id.slice(4))).toEqual(['P003', 'P004', 'P006']);
    expect(items.map((p) => p.id.slice(4))).toEqual(['P101', 'P102', 'P103', 'P104', 'P105', 'P106', 'P107', 'P108']);
    expect(items.map((p) => p.lo)).toEqual(['LO1', 'LO1', 'LO2', 'LO2', 'LO3', 'LO3', 'LO4', 'LO4']);
    expect(new Set(all.map((p) => p.id)).size).toBe(all.length);
    expect(Object.keys(TITLES).sort()).toEqual(all.map((p) => p.id).sort());
    for (const p of all) if (p.figure) expect(FIGURES).toHaveProperty(p.figure);
    // The shared card shows the first method only, so a worked example has one, with its second way of getting there under a check line.
    for (const p of worked) {
      expect(p.methods, p.id).toHaveLength(1);
      expect(p.explanation, p.id).toBe('');
      expect(p.methods![0]!.steps.length, p.id).toBeGreaterThan(2);
      expect(p.methods![0]!.steps.filter((s) => s.startsWith('Check')), p.id).toHaveLength(1);
    }
    // The pin force asked in the third example is derived in the steps a learner sees.
    expect(byId('P005').methods![0]!.steps.join(' ')).toContain('every pin carries 21.65 N');
    for (const p of [...practice, ...items]) expect(p.methods![0]!.steps.length).toBeGreaterThan(1);
    for (const p of [...practice, ...items]) for (const hint of HINTS[p.id]!) expect(p.hint).toContain(hint);
    expect(Object.keys(HINTS).sort()).toEqual([...practice, ...items].map((p) => p.id).sort());
  });
  it.each([...practice, ...items].map((p) => [p.id, p] as const))('%s: the printed answers are right, and every slip is wrong and is named by its own reply', (_, p) => {
    const good = answers(p);
    expect(markAll(good, p.fields).allRight).toBe(true);
    p.fields.forEach((f, i) => {
      const advice = p.advice![f.id]!, reply = (v: string) => { const values = good.map((x, k) => (k === i ? v : x)), res = markAll(values, p.fields); expect(res.marks[i], `${f.id} ${v}`).toBe('wrong'); return adviceFor(p, values, res); };
      if (f.kind === 'choice') {
        if ('slips' in advice) throw new Error('A choice needs one reply per option');
        expect(advice).toHaveLength(f.options.length);
        f.options.forEach((_o, k) => { if (k !== f.answer) { expect(advice[k]!.length).toBeGreaterThan(20); expect(reply(String(k))).toContain(advice[k]); } });
        return;
      }
      if (!('slips' in advice)) throw new Error('A number needs its slips');
      for (const s of advice.slips) { const said = reply(String(s.value)); expect(said).toContain(s.says); }
      const other = reply(String(f.expected * 1.7 + 13));
      expect(other).toContain(advice.otherwise);
    });
  });
  it('no reply to a wrong answer states the value or settles the choice', () => {
    const said = (p: GearProblem) => Object.values(p.advice ?? {}).flatMap((a) => ('slips' in a ? [a.otherwise, ...a.slips.map((s) => s.says)] : [...a]));
    expect(said(byId('P108')).join(' ')).not.toMatch(/work is zero|average torque is|torque is positive|torque is negative/);
    expect(said(byId('P102')).join(' ')).not.toMatch(/middle/);
    for (const id of ['P003', 'P101', 'P106']) expect(said(byId(id)).join(' '), id).not.toMatch(/crank holds back|is counter-clockwise|T is positive/);
  });
  it('each concept check has one reply for each option, and only the right one says so', () => {
    for (const c of lesson.concepts) {
      expect(c.check!.replies).toHaveLength(c.check!.options.length);
      c.check!.replies.forEach((r, k) => expect(r.startsWith('Right.'), r).toBe(k === c.check!.answer));
      expect(FIGURES).toHaveProperty(c.figure!);
    }
    expect(lesson.concepts).toHaveLength(8);
    expect(FIGURES).toHaveProperty(lesson.overview.figure);
  });
  it('asks for recall of every objective and ends the scope line with the draft notice', () => {
    expect(lesson.recap.recall.map((r) => r.objective)).toEqual(metadata.objectives.map((o) => o.id));
    expect(lesson.scope.endsWith('Draft content, faculty review pending.')).toBe(true);
    expect(lesson.topicId).toBe(metadata.id);
  });
});

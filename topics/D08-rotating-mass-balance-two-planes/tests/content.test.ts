// D08 written sections against draft/fixtures.json, which the Python reference writes without the model: the givens, every answer and
// slip, every number printed in the text, the printed arithmetic, and the rules for questions and feedback.
import { describe, expect, it } from 'vitest';
import { adviceFor } from '../../../src/shared/gears/lesson';
import type { GearProblem } from '../../../src/shared/gears/lesson';
import { markAll } from '../../../src/shared/learning/grade';
import type { NumberField } from '../../../src/shared/learning/grade';
import file from '../draft/fixtures.json';
import { ASSESSMENT_NOTE, CASES, HINTS, SOLVE_NOTE, TITLES, TRY_IN_LAB, items, practice, worked } from '../content';
import type { Given } from '../content';
import { FIGURES, PREDICTIONS, TABLES, lesson } from '../lesson';
import { metadata } from '../topic';

type Fixture = { id: string; inputs: Record<string, unknown>; expected: Record<string, unknown> };
const fixtures = file.fixtures as unknown as Fixture[], written = file.written as unknown as Record<string, { value: unknown }>;
const fixture = (id: string) => fixtures.find((c) => c.id === 'D08-' + id)!;
const num = (id: string, key: string): number => { const v = fixture(id).expected[key]; if (typeof v !== 'number') throw new Error(`${id} has no ${key}`); return v; };
const text = (key: string): number => { const v = written[key]?.value; if (typeof v !== 'number') throw new Error('no written number ' + key); return v; };

const DEG = Math.PI / 180, RPM = Math.PI / 30;
const all = [...worked, ...practice, ...items], byId = (id: string) => all.find((p) => p.id === 'D08-' + id)!;
const answers = (p: GearProblem) => p.fields.map((f) => (f.kind === 'choice' ? String(f.answer) : f.expected.toFixed(f.decimals)));

describe('the givens are those of the reference', () => {
  type Mass = { massKg: number; radiusM: number; angleRad: number; axialM: number };
  const same = (given: readonly Given[], masses: Mass[]) => {
    expect(given).toHaveLength(masses.length);
    given.forEach((g, i) => {
      expect(g.kg).toBeCloseTo(masses[i]!.massKg, 12); expect(g.mm / 1000).toBeCloseTo(masses[i]!.radiusM, 12);
      expect(g.deg * DEG).toBeCloseTo(masses[i]!.angleRad, 12); expect(g.z / 1000).toBeCloseTo(masses[i]!.axialM, 12);
    });
  };
  const input = <T>(id: string, key: string) => fixture(id).inputs[key] as T;
  const SOLVED = [['P001', 'F24'], ['P002', 'F25'], ['P003', 'F26'], ['P004', 'F27'], ['P005', 'F28'], ['P006', 'F29'], ['P007', 'F30'], ['P008', 'F31'], ['P102', 'F33'],
    ['P103', 'F34'], ['P104', 'F35'], ['P105', 'F36'], ['P106', 'F37'], ['P107', 'F38'], ['P108', 'F39']] as const;
  it('lists of masses', () => {
    for (const [p, id] of SOLVED) same(CASES[p].masses, input<Mass[]>(id, 'masses'));
    const shafts = input<Record<'P' | 'Q' | 'R', { masses: Mass[] }>>('F32', 'shafts');
    for (const name of ['P', 'Q', 'R'] as const) same(CASES.P101[name], shafts[name].masses);
  });
  it('planes, bearings, balance radii, speeds and drawing scales', () => {
    for (const [p, id] of SOLVED) {
      const c = CASES[p] as { planes?: readonly number[]; bearings?: readonly number[]; balanceMm?: number; rpm?: number; unitKgmm?: number; unitKgmm2?: number };
      if (c.planes) expect(input<{ lM: number; mM: number }>(id, 'planes'), p).toEqual({ lM: c.planes[0]! / 1000, mM: c.planes[1]! / 1000 });
      if (c.bearings) expect(input<{ aM: number; bM: number }>(id, 'bearings'), p).toEqual({ aM: c.bearings[0]! / 1000, bM: c.bearings[1]! / 1000 });
      if (c.balanceMm) expect(input<{ lM: number; mM: number }>(id, 'correctionRadii'), p).toEqual({ lM: c.balanceMm / 1000, mM: c.balanceMm / 1000 });
      if (c.rpm) expect(input<number>(id, 'speedRadPerS'), p).toBeCloseTo(c.rpm * RPM, 10);
      if (c.unitKgmm) expect(input<number>(id, 'constructionForceKgMPerUnit'), p).toBeCloseTo(c.unitKgmm / 1000, 12);
      if (c.unitKgmm2) expect(input<number>(id, 'constructionCoupleKgM2PerUnit'), p).toBeCloseTo(c.unitKgmm2 / 1e6, 12);
    }
    expect(input<{ lM: number; mM: number }[]>('F39', 'planePairs').slice(0, 2)).toEqual([CASES.P108.wide, CASES.P108.close].map(([lM, mM]) => ({ lM: lM / 1000, mM: mM / 1000 })));
  });
});

/** Which value of the reference each number field asks for, in the unit of the page, and the absolute part of its tolerance (SSOT 3.6). */
type Want = readonly [number, number];
const KG = 0.0005, N = 0.05, NM = 0.05, KGMM2 = 5;
const mass = (id: string, plane: 'L' | 'M'): Want => [num(id, `correctionMass${plane}`), KG];
const balance = (id: string) => ({ massL: mass(id, 'L'), massM: mass(id, 'M') });
const load = (id: string) => ({ forceA: [num(id, 'bearingForceA'), N] as Want, forceB: [num(id, 'bearingForceB'), N] as Want });
const WANT: Readonly<Record<string, Readonly<Record<string, Want>>>> = {
  P001: { ...balance('F24'), ...load('F24') }, P002: balance('F25'), P003: { ...balance('F26'), ...load('F26') },
  P004: { ...balance('F27'), force: [num('F27', 'bearingForceA'), N] },
  P005: { ...balance('F28'), ...load('F28') }, P006: balance('F29'), P007: balance('F30'),
  P008: { ...balance('F31'), force: [num('F31', 'bearingForceA'), N] },
  P101: {}, P102: { couple: [1e6 * num('F33', 'couple'), KGMM2] }, P103: balance('F34'), P104: balance('F35'),
  P105: load('F36'), P106: { force: [num('F37', 'bearingForceA'), N] },
  P107: { couple: [num('F38', 'coupleMoment'), NM], force: [num('F38', 'residualBearingForceA'), N] },
  P108: { mass: [num('F39', 'pair1.correctionMassL'), KG] },
};
/** The angle fields, in degrees: marked within 0.5° on the circle. */
const angles = (id: string) => ({ angleL: num(id, 'correctionAngleL') / DEG, angleM: num(id, 'correctionAngleM') / DEG });
const ANGLES: Readonly<Record<string, Readonly<Record<string, number>>>> = {
  P001: angles('F24'), P002: angles('F25'), P003: angles('F26'), P004: angles('F27'), P005: angles('F28'), P006: angles('F29'), P007: angles('F30'), P008: angles('F31'),
  P102: { coupleAngle: num('F33', 'coupleAngle') / DEG }, P103: angles('F34'), P104: angles('F35'),
};
/** The values the named slips must have. */
const SLIPS: Readonly<Record<string, readonly number[]>> = {
  'P005.massL': [text('p005SlipCouple500MassL'), text('p005SlipNoMMassL')], 'P005.angleL': [text('p005SlipNoMAngleDeg')], 'P005.massM': [text('p005SlipCouple500MassM')],
  'P007.massL': [text('p007SlipZAsArmMassL')], 'P007.angleL': [text('p007SlipAlongClosingDeg')],
  'P102.couple': [1e6 * text('p102SlipCouple')], 'P102.coupleAngle': [text('p102SlipCoupleAngleDeg')],
  'P103.massL': [text('p103SlipNoMMassL')], 'P103.angleL': [text('p103SlipOutwardAngleLDeg')], 'P103.massM': [text('p103SlipFromZeroMassM')], 'P103.angleM': [text('p103SlipOutwardAngleMDeg')],
  'P104.massL': [text('p104SlipAllPositiveMassL')], 'P104.angleL': [text('p104SlipAllPositiveAngleLDeg')],
  'P105.forceA': [num('F36', 'bearingForceB'), text('p105SlipEqualShareN')], 'P105.forceB': [num('F36', 'bearingForceA'), text('p105SlipEqualShareN')],
  'P106.force': [text('p106SlipRevPerMinN'), text('p106SlipBearingSpanN')],
  'P107.couple': [0],
  'P108.mass': [num('F39', 'pair0.correctionMassL')],
};

describe('answers and tolerances', () => {
  it('has an expected value for every number field', () => {
    for (const p of all) {
      const id = p.id.slice(4);
      expect(p.fields.filter((f) => f.kind === 'number').map((f) => f.id).sort(), id).toEqual(Object.keys({ ...WANT[id], ...ANGLES[id] }).sort());
    }
  });
  it.each(Object.entries(WANT).flatMap(([p, fields]) => Object.entries(fields).map(([f, w]) => [p, f, w] as const)))('%s %s', (p, f, [want, atol]) => {
    const field = byId(p).fields.find((x) => x.id === f) as NumberField;
    expect(field.expected).toBeCloseTo(want, 8);
    // atol plus 0.5 % of the answer, neither looser nor tighter
    expect(field.abs).toBeCloseTo(atol + 0.005 * Math.abs(want), 9);
    expect(Math.abs(Number(field.expected.toFixed(field.decimals)) - want)).toBeLessThanOrEqual(field.abs!);
  });
  it.each(Object.entries(ANGLES).flatMap(([p, fields]) => Object.entries(fields).map(([f, w]) => [p, f, w] as const)))('%s %s', (p, f, want) => {
    const field = byId(p).fields.find((x) => x.id === f) as NumberField;
    expect(field.expected).toBeCloseTo(want, 8);
    expect(field.abs).toBe(0.5);
    expect(Math.abs(Number(field.expected.toFixed(field.decimals)) - want)).toBeLessThanOrEqual(0.5);
    expect(field.also).toEqual([expect.closeTo(want - 360, 8), expect.closeTo(want + 360, 8)]);
  });
  it('the choices are those of the reference', () => {
    const chosen = (p: string, f: string) => { const x = byId(p).fields.find((y) => y.id === f)!; return x.kind === 'choice' ? x.options[x.answer] : undefined; };
    const state: Record<string, string> = { unbalanced: 'Unbalanced', 'balanced-at-rest-only': 'Balanced at rest only', 'fully-balanced': 'Fully balanced' };
    for (const name of ['P', 'Q', 'R'] as const) expect(chosen('P101', `shaft${name}`)).toBe(state[fixture('F32').expected[`${name}.balanceState`] as string]);
    expect([fixture('F33').expected['forceBalanced'], fixture('F33').expected['balanceState']]).toEqual([true, 'balanced-at-rest-only']);
    expect([chosen('P102', 'forceCloses'), chosen('P102', 'coupleCloses'), chosen('P102', 'state')]).toEqual(['Yes', 'No', 'Balanced at rest only']);
    for (const [p, id] of [['P004', 'F27'], ['P008', 'F31']] as const) {
      expect(fixture(id).expected['balanceState']).toBe('balanced-at-rest-only');
      expect([chosen(p, 'rest'), chosen(p, 'running'), chosen(p, 'direction')]).toEqual(['Yes', 'No', 'In opposite directions']);
    }
    expect(chosen('P008', 'reason')).toContain('would add to U');
    expect(fixture('F36').expected['bearingForcesAfterTwoPlaneBalancing']).toBe('zero');
    expect([fixture('F36').expected['bearingForcesAfterTwoPlaneBalancing'], chosen('P105', 'after')]).toEqual(['zero', 'Nothing']);
    expect([fixture('F37').expected['bearingForceDirections'], chosen('P106', 'direction')]).toEqual(['opposite', 'In opposite directions']);
    expect([fixture('F38').expected['residualForceBalanced'], chosen('P107', 'rolls')]).toEqual([true, 'No']);
    expect([fixture('F38').expected['bearingForceDirections'], chosen('P107', 'direction')]).toEqual(['opposite', 'In opposite directions']);
    expect(chosen('P108', 'same')).toMatch(/^No/);
  });
  it('every named slip has the value of the reference', () => {
    const found = Object.fromEntries([...practice, ...items].flatMap((p) => Object.entries(p.advice!).flatMap(([f, a]) => ('slips' in a && a.slips.length ? [[`${p.id.slice(4)}.${f}`, a.slips.map((s) => s.value)] as const] : []))));
    expect(Object.keys(found).sort()).toEqual(Object.keys(SLIPS).sort());
    for (const [key, want] of Object.entries(SLIPS)) { expect(found[key], key).toHaveLength(want.length); want.forEach((w, i) => expect(found[key]![i], key).toBeCloseTo(w, 6)); }
  });
  it('takes and refuses the typed answers as the manuscript says', () => {
    const mark = (p: string, f: string, typed: string) => { const q = byId(p), i = q.fields.findIndex((x) => x.id === f); return markAll(q.fields.map((_, k) => (k === i ? typed : answers(q)[k]!)), q.fields).marks[i]; };
    expect(mark('P105', 'forceA', '1640')).toBe('right');
    expect(mark('P105', 'forceB', '1840')).toBe('right');
    expect(mark('P105', 'forceA', '1430')).toBe('wrong');
    for (const typed of ['86400', '1421']) expect(mark('P106', 'force', typed)).toBe('wrong');
    expect(mark('P103', 'massM', '0.668')).toBe('right');
    expect(mark('P103', 'massM', '0.674')).toBe('wrong');
    expect(mark('P103', 'massL', '0.112')).toBe('wrong');
    expect(mark('P104', 'massL', '0.610')).toBe('wrong');
    expect(mark('P007', 'massL', '0.517')).toBe('wrong');
    expect(mark('P007', 'angleL', '43.9')).toBe('wrong');
    expect(mark('P005', 'massM', '0.541')).toBe('wrong');
    expect(mark('P005', 'massL', '0.438')).toBe('wrong');
    expect(mark('P108', 'mass', '0.167')).toBe('wrong');
    expect(mark('P107', 'couple', '452')).toBe('right');
    expect(mark('P001', 'angleL', '−163.1')).toBe('right');
  });
});

// ---- Every number printed in a text must be a number of the reference case it speaks of, to the printed places.
const poolOf = (ids: readonly string[], keys: readonly RegExp[] = [], more: readonly number[] = []): number[] => {
  const raw: number[] = [...more];
  const walk = (x: unknown) => { if (typeof x === 'number') raw.push(x); else if (x && typeof x === 'object') Object.values(x).forEach(walk); };
  for (const id of ids) { const c = fixture(id); walk(c.inputs); walk(c.expected); }
  for (const [key, w] of Object.entries(written)) if (keys.some((k) => k.test(key))) walk(w.value);
  // The same quantity in the units of the page: degrees, mm and kg·mm, kg·mm², rev/min.
  return raw.flatMap((v) => [v, v / DEG, v * 1000, v * 1e6, v / RPM]);
};
/** Small counts, the constants of the formulas, and the angles of the circle. */
const CONSTANTS = [0, 1, 2, 3, 4, 5, 30, 90, 180, 270, 360, 1000];
function strangers(line: string, pool: readonly number[]): string[] {
  return [...line.matchAll(/(?<![\w.])(−)?(\d+(?:\.(\d+))?)/g)].filter((m) => {
    const n = Number(m[2]), places = m[3]?.length ?? 0, room = 0.5 * 10 ** -places + 1e-9;
    const signed = !!m[1];
    if (!signed && CONSTANTS.includes(n)) return false;
    // a whole number that ends in a nought was rounded: to four figures (48120, 15800), or to three when it has four digits (1640)
    const rounded = places === 0 && m[2]!.length >= 4 && m[2]!.endsWith('0') ? 0.5 * 10 ** Math.max(1, m[2]!.length - 4) + 1e-9 : room;
    return !pool.some((v) => (signed ? Math.abs(v + n) <= rounded : Math.abs(Math.abs(v) - n) <= rounded));
  }).map((m) => m[0]);
}
const strings = (x: unknown, skip = /^(id|kind|lo|to|figure|topicId|objective)$/): string[] =>
  typeof x === 'string' ? [x] : x && typeof x === 'object' ? Object.entries(x).filter(([k]) => !skip.test(k)).flatMap(([, v]) => strings(v, skip)) : [];
/** A problem's words: prompt, givens, labels, options, steps, explanation, feedback, hints and title. */
const words = (p: GearProblem) => [p.prompt, p.slip, ...(p.given ?? []), ...p.fields.flatMap((f) => [f.label, ...(f.kind === 'choice' ? f.options : [])]), ...strings(p.methods), p.explanation, ...strings(p.hint),
  ...strings(HINTS[p.id]), ...strings(TRY_IN_LAB[p.id]), ...Object.values(p.advice ?? {}).flatMap((a) => ('slips' in a ? [a.otherwise, ...a.slips.map((s) => s.says)] : [...a])), TITLES[p.id]!];

const LESSON_POOL = poolOf(['F1', 'F2', 'F4', 'F5', 'F6', 'F11', 'F19'], [/^c\d/], [100, 120, 150, 200, 400, 600, 700, 800, 250, 300, 10, 0.4, 0.8]);
const PROBLEM: Readonly<Record<string, string>> = {
  P001: 'F24', P002: 'F25', P003: 'F26', P004: 'F27', P005: 'F28', P006: 'F29', P007: 'F30', P008: 'F31',
  P101: 'F32', P102: 'F33', P103: 'F34', P104: 'F35', P105: 'F36', P106: 'F37', P107: 'F38', P108: 'F39',
};
/** What the text takes straight from a case: the distance from plane L to plane M, and the scale bars of a drawing (10 units). */
const stated = (p: string): number[] => {
  const c = CASES[p as keyof typeof CASES] as { planes?: readonly number[]; unitKgmm?: number; unitKgmm2?: number };
  return [...(c.planes ? [c.planes[1]! - c.planes[0]!] : []), ...(c.unitKgmm && c.unitKgmm2 ? [10, 10 * c.unitKgmm, 10 * c.unitKgmm2] : [])];
};
const POOLS: Readonly<Record<string, number[]>> = Object.fromEntries(Object.entries(PROBLEM).map(([p, id]) => [p, poolOf([id], [new RegExp(`^${p.toLowerCase()}`)], stated(p))]));

describe('every printed number is a number of the reference', () => {
  it.each(all.map((p) => [p.id, p] as const))('%s', (id, p) => { for (const line of words(p)) expect(strangers(line, POOLS[id.slice(4)]!), line).toEqual([]); });
  it('the Overview, Concepts and Recap', () => { for (const line of [...strings(lesson), ...strings(Object.values(TABLES))]) expect(strangers(line, LESSON_POOL), line).toEqual([]); });
  it('the figure captions and text alternatives', () => {
    const pools: Readonly<Record<string, number[]>> = { p001Shaft: POOLS.P001!, p002Drawing: POOLS.P002!, p003Overhung: POOLS.P003!, p004Pair: POOLS.P004! };
    for (const [key, f] of Object.entries(FIGURES)) for (const line of [f.title, f.text]) expect(strangers(line, pools[key] ?? LESSON_POOL), `${key}: ${line}`).toEqual([]);
  });
  it('the notes above the problems', () => { for (const line of [ASSESSMENT_NOTE, ...SOLVE_NOTE]) expect(strangers(line, [0.5, 6]), line).toEqual([]); });
  it('the check would see a wrong figure', () => {
    expect(strangers('U = 0.1759 kg·m at 353.5°', POOLS.P001!)).toEqual(['353.5']);
    expect(strangers('the force is 139 N', POOLS.P001!)).toEqual(['139']);
    expect(strangers('mass 1.06 kg at −196.9°', POOLS.P001!)).toEqual(['−196.9']);
  });
});

// ---- The arithmetic printed in the working is right for the figures it prints.
function printedSums(line: string): { sum: string; got: number; want: number; places: number }[] {
  const flat = line.replace(/°/g, '');
  // a right-hand side that is itself a product or a fraction is not a result
  return [...flat.matchAll(/ = (−?\d+(?:\.(\d+))?)(?!\.?\d| ?[×/÷])/g)].flatMap((m) => {
    let left = /(?:[\d.π×÷/+−()²√ ]|cos |sin )*$/.exec(flat.slice(0, m.index))![0].trim();
    // drop what is left of a bracket or a letter that began outside the sum
    const unbalanced = () => left.split('(').length !== left.split(')').length;
    while (left && (unbalanced() || /^[+×÷/)²]/.test(left))) left = left.slice(1).trim();
    if (!/\d.*[×÷/+−²].*|√/.test(left)) return [];
    const code = left.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-').replace(/π/g, 'Math.PI').replace(/²/g, '**2').replace(/√\(/g, 'Math.sqrt(').replace(/(cos|sin) ([\d.]+)/g, `Math.$1($2*${DEG})`);
    const got = Function(`"use strict"; return (${code});`)() as number;
    return [{ sum: `${left} = ${m[1]}`, got, want: Number(m[1]!.replace('−', '-')), places: m[2]?.length ?? 0 }];
  });
}
/** Working values are shown to about four figures but carried in full, so the last figure may differ by one. */
const offBy = (s: { got: number; want: number; places: number }) => Math.abs(s.got - s.want) > Math.max(1.5 * 10 ** -s.places, 0.002 * Math.abs(s.want));

describe('printed arithmetic', () => {
  const lines = [...all.flatMap(words), ...strings(lesson)];
  it('is right wherever a sum is printed', () => {
    const sums = lines.flatMap(printedSums);
    expect(sums.length).toBeGreaterThan(40);
    expect(sums.filter(offBy)).toEqual([]);
  });
  it('the check would see a wrong one', () => {
    expect(printedSums('F = 94.25² × 0.04484 = 389 N').filter(offBy)).toHaveLength(1);
    expect(printedSums('m r = 36590 ÷ 600 = 71.34 kg·mm').filter(offBy)).toHaveLength(1);
    expect(printedSums('x: 30.00 − 30.00 − 30.78 = −30.78 and 75° + 90° = 165°').filter(offBy)).toEqual([]);
  });
});

describe('questions and feedback', () => {
  it('ends every reply to a wrong choice before the right one', () => {
    // What each right choice says, typed from the specification: no reply to a wrong option of that field may say it.
    const gives: Readonly<Record<string, RegExp>> = {
      'P008.rest': /closed triangle/, 'P008.running': /different places/, 'P008.direction': /opposite/, 'P008.reason': /adds to U/,
      'P101.shaftP': /no couple/, 'P101.shaftQ': /make a couple/, 'P101.shaftR': /not equal m r/,
      'P102.forceCloses': /polygon closes/, 'P102.coupleCloses': /does not/, 'P102.state': /balanced at rest|couple polygon does not/,
      'P105.after': /neither|no force|not pushed|nothing/i, 'P106.direction': /opposite/,
      'P107.rolls': /cannot turn|U = 0/, 'P107.direction': /opposite/, 'P108.same': /no mass|makes a couple there/,
    };
    const choices = [...practice, ...items].flatMap((p) => p.fields.flatMap((f) => (f.kind === 'choice' ? [[`${p.id.slice(4)}.${f.id}`, f.answer, p.advice![f.id] as readonly string[]] as const] : [])));
    expect(choices.map(([key]) => key).sort()).toEqual(Object.keys(gives).sort());
    for (const [key, answer, replies] of choices) replies.forEach((said, k) => { if (k !== answer) { expect(said.length, key).toBeGreaterThan(0); expect(said, key).not.toMatch(gives[key]!); } });
  });
  it('has four worked examples with a practice problem each, and two questions for every objective', () => {
    expect(worked.map((p) => p.id.slice(4))).toEqual(['P001', 'P002', 'P003', 'P004']);
    expect(practice.map((p) => p.id.slice(4))).toEqual(['P005', 'P006', 'P007', 'P008']);
    expect(items.map((p) => p.lo)).toEqual(metadata.objectives.flatMap((o) => [o.id, o.id]));
    expect(new Set(all.map((p) => p.id)).size).toBe(all.length);
    expect(Object.keys(TITLES).sort()).toEqual(all.map((p) => p.id).sort());
    for (const p of worked) expect(FIGURES).toHaveProperty(p.figure!);
    for (const p of [...practice, ...items]) for (const hint of HINTS[p.id]!) expect(p.hint).toContain(hint);
    expect(Object.keys(HINTS).sort()).toEqual([...practice, ...items].map((p) => p.id).sort());
    for (const p of [...practice, ...items]) expect(Object.keys(p.advice!)).toEqual(p.fields.map((f) => f.id));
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
      // a reply does not hand over the answer; a number the question itself states is not a secret
      const hidden = (said: string) => { if (!p.prompt.includes(good[i]!)) expect(said.replace(f.label, '')).not.toMatch(new RegExp(`(?<![\\d.])${good[i]!.replace('.', '\\.')}(?![\\d]|\\.\\d)`)); };
      for (const s of advice.slips) { const said = reply(String(s.value)); expect(said).toContain(s.says); if (good[i] !== '0') hidden(said); }
      const other = reply(String(f.expected * 1.7 + 13));
      expect(other).toContain(advice.otherwise);
      if (good[i] !== '0') hidden(other);
    });
  });
  it('each concept check has one reply for each option, and only the right one says so', () => {
    expect(lesson.concepts).toHaveLength(7);
    for (const c of lesson.concepts) {
      expect(c.check!.replies).toHaveLength(c.check!.options.length);
      c.check!.replies.forEach((r, k) => expect(r.startsWith('Right.'), r).toBe(k === c.check!.answer));
      if (c.figure) expect(FIGURES).toHaveProperty(c.figure);
    }
    expect(FIGURES).toHaveProperty(lesson.overview.figure);
  });
  it('asks six of them before the text that answers them, and holds the three tables of the manuscript', () => {
    expect(lesson.concepts.filter((c) => PREDICTIONS.has(c.id)).map((c) => c.id)).toEqual(['couple', 'arm', 'states', 'planes', 'anyPlane', 'bearings']);
    expect(Object.keys(TABLES)).toEqual(['states', 'bearings', 'limits']);
    for (const [id, table] of Object.entries(TABLES)) {
      expect(table.after, id).toBeLessThanOrEqual(lesson.concepts.find((c) => c.id === id)!.body.length);
      for (const row of table.rows) expect(row, id).toHaveLength(table.head.length);
    }
    expect(TABLES.bearings!.rows.map((r) => r[3])).toEqual(['0.250', '0.500', '0.750']);
    expect(TABLES.limits!.rows).toEqual([['600 mm', '0.571 kg', '0.488 kg'], ['300 mm', '1.09 kg', '1.01 kg'], ['100 mm', '3.19 kg', '3.10 kg'], ['10 mm', '31.5 kg', '31.4 kg']]);
  });
  it('asks for recall of every objective, and ends the scope line with the draft notice', () => {
    expect(lesson.recap.recall.map((r) => r.objective)).toEqual(metadata.objectives.map((o) => o.id));
    expect(lesson.scope.endsWith('Draft content, faculty review pending.')).toBe(true);
    expect(lesson.topicId).toBe(metadata.id);
  });
});

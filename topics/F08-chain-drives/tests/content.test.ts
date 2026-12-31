// F08 written sections against draft/fixtures.json, which the Python reference writes without the model: the givens, every answer and
// slip, every number printed in the text, the printed arithmetic, and the rules for questions and feedback.
import { describe, expect, it } from 'vitest';
import { adviceFor } from '../../../src/shared/gears/lesson';
import type { GearProblem } from '../../../src/shared/gears/lesson';
import { markAll, tolerance } from '../../../src/shared/learning/grade';
import type { NumberField } from '../../../src/shared/learning/grade';
import file from '../draft/fixtures.json';
import { ASSESSMENT_NOTE, CASES, FIGURE_CASES, HINTS, RULE, SOLVE_NOTE, TRY_IN_LAB, items, practice, worked } from '../content';
import { FIGURES, lesson } from '../lesson';
import { metadata } from '../topic';
import { fig } from '../view';

type Case = { inputs: Record<string, unknown>; expected: Record<string, unknown> };
type Answer = { name: string; quantity: string; answer: number; expected: number; atol: number; rtol: number; accept: boolean };
type Fixture = Case & { id: string; cases?: Case[]; answerRule?: Answer[] };
const fixtures = file.fixtures as unknown as Fixture[], written = ((file as unknown as { written?: unknown }).written ?? {}) as Record<string, { value: number | number[] }>;
const fixture = (id: string) => fixtures.find((c) => c.id === 'F08-' + id)!;
const casesOf = (id: string): Case[] => fixture(id).cases ?? [fixture(id)];
const answerRule = fixture('F33').answerRule!;
const rule = (name: string) => answerRule.find((c) => c.name === name)!;
const out = (id: string, key: string, at = 0): number => {
  const v = casesOf(id)[at]!.expected[key];
  if (typeof v !== 'number') throw new Error(`${id} has no ${key}`);
  return v;
};
const diameterMm = (id: string, which: 0 | 1, at = 0): number => 1000 * (casesOf(id)[at]!.expected.pitchDiameterM as number[])[which]!;

const all = [...worked, ...practice, ...items], byId = (id: string) => all.find((p) => p.id === 'F08-' + id)!;
const answers = (p: GearProblem) => p.fields.map((f) => (f.kind === 'choice' ? String(f.answer) : f.expected.toFixed(f.decimals)));
const RPM = Math.PI / 30, DEG = Math.PI / 180;

describe('the givens are those of the reference', () => {
  const drive = (g: { pitchMm?: number; z1?: number; z2?: number; rpm?: number; sense?: string }, id: string, at = 0) => {
    const inputs = casesOf(id)[at]!.inputs;
    if (g.pitchMm !== undefined) expect(inputs.pitchM, id).toBeCloseTo(g.pitchMm / 1000, 12);
    if (g.z1 !== undefined) expect(inputs.driverTeeth, id).toBe(g.z1);
    if (g.z2 !== undefined) expect(inputs.drivenTeeth, id).toBe(g.z2);
    if (g.rpm !== undefined) expect(inputs.driverSpeedRadS, id).toBeCloseTo((g.sense === 'cw' ? -1 : 1) * g.rpm * RPM, 10);
  };
  it('worked and practice cases', () => {
    drive(CASES.P001, 'F1');
    drive(CASES.P001, 'F6');
    expect(fixture('F6').inputs.centreDistanceM).toBe(CASES.P002.centreMm / 1000);
    drive(CASES.P003, 'F9');
    expect(casesOf('F9')[0]!.inputs.centreDistanceM).toBe(CASES.P003.centreMm / 1000);
    expect(casesOf('F9')[1]!.inputs.links).toBe(CASES.P003.links);
    const c4 = CASES.P004;
    drive({ pitchMm: c4.pitchMm, rpm: c4.rpm, ...c4.a }, 'F10');
    drive({ pitchMm: c4.pitchMm, rpm: c4.rpm, ...c4.b }, 'F10', 1);
    expect([c4.a.z2 / c4.a.z1, c4.b.z2 / c4.b.z1]).toEqual([c4.reduction, c4.reduction]);
    expect(casesOf('F11')[0]!.inputs.rippleTargetShare).toBe(CASES.P005.limit);
    drive({ pitchMm: CASES.P005.pitchMm, rpm: CASES.P005.rpm }, 'F11', 1);
    expect((casesOf('F11')[1]!.inputs.drivenTeeth as number) / (casesOf('F11')[1]!.inputs.driverTeeth as number)).toBe(CASES.P005.reduction);
    expect(casesOf('F12')[0]!.inputs.rippleTargetShare).toBe(CASES.P006.limit);
    drive(CASES.P006.a, 'F12', 1);
    drive(CASES.P006.b, 'F12', 2);
  });
  it('assessment cases', () => {
    drive(CASES.P101, 'F13');
    drive(CASES.P102, 'F14');
    expect((casesOf('F14')[0]!.inputs.driverSpeedRadS as number) / out('F14', 'drivenSpeedRadS')).toBeCloseTo(CASES.P102.rpm / CASES.P102.drivenRpm, 12);
    drive(CASES.P103, 'F15');
    expect(casesOf('F16')[0]!.inputs.rippleTargetShare).toBe(CASES.P105.limit);
    drive(CASES.P106, 'F17');
    expect(fixture('F17').inputs.centreDistanceM).toBe(CASES.P106.centreMm / 1000);
    drive(CASES.P107, 'F18');
    drive(CASES.P108, 'F19');
    expect([casesOf('F19')[0]!.inputs.links, casesOf('F19')[1]!.inputs.links]).toEqual([CASES.P108.links, CASES.P108.tooFew]);
  });
});

/** Which value of the reference each number field asks for, in the unit of its box, and the answer rule it is marked by. */
type Want = readonly [number, keyof typeof RULE | 'count'];
const dia = (v: number): Want => [v, 'diameter'], whole = (v: number): Want => [v, 'count'];
const shaft = (radS: number): Want => [Math.abs(radS) / RPM, 'shaft'], speed = (v: number): Want => [v, 'speed'], ripple = (share: number): Want => [100 * share, 'ripple'];
const rise = (m: number): Want => [1000 * m, 'rise'], rate = (v: number): Want => [v, 'rate'], length = (m: number): Want => [1000 * m, 'length'];
const speeds = (id: string, at = 0, tail = '') => ({
  ['vmax' + tail]: speed(out(id, 'chainSpeedMaxMPerS', at)), ['vmin' + tail]: speed(out(id, 'chainSpeedMinMPerS', at)), ['vmean' + tail]: speed(out(id, 'chainSpeedMeanMPerS', at)),
});
const drive4 = (k: 'A' | 'B', at: number): Record<string, Want> => ({
  ['d' + k]: dia(diameterMm('F10', 0, at)), ...speeds('F10', at, k), ['ripple' + k]: ripple(out('F10', 'rippleShare', at)),
  ['rise' + k]: rise(out('F10', 'strandRiseM', at)), ['rate' + k]: rate(out('F10', 'rippleRateHz', at)), ['n2' + k]: shaft(out('F10', 'drivenSpeedRadS', at)),
});
const WANT: Readonly<Record<string, Readonly<Record<string, Want>>>> = {
  P001: {
    d1: dia(diameterMm('F1', 0)), d2: dia(diameterMm('F1', 1)), n2: shaft(out('F1', 'drivenSpeedRadS')), ...speeds('F1'),
    ripple: ripple(out('F1', 'rippleShare')), rise: rise(out('F1', 'strandRiseM')), rate: rate(out('F1', 'rippleRateHz')),
  },
  P002: { links: whole(out('F6', 'linksChosen')), chain: length(out('F6', 'chainLengthM')), centres: length(out('F6', 'centreDistanceForLinksM')) },
  P005: {
    z1: whole(out('F11', 'leastDriverTeeth')), d1: dia(diameterMm('F11', 0, 1)), ...speeds('F11', 1),
    z2: whole(casesOf('F11')[1]!.inputs.drivenTeeth as number), n2: shaft(out('F11', 'drivenSpeedRadS', 1)),
  },
  P003: {
    d1: dia(diameterMm('F9', 0)), d2: dia(diameterMm('F9', 1)), n2: shaft(out('F9', 'drivenSpeedRadS')), ...speeds('F9'),
    ripple: ripple(out('F9', 'rippleShare')), links: whole(out('F9', 'linksChosen')), centres: length(out('F9', 'centreDistanceForLinksM')),
  },
  P004: { ...drive4('A', 0), ...drive4('B', 1) },
  P006: {
    teeth: whole(out('F12', 'leastDriverTeeth')), dA: dia(diameterMm('F12', 0, 1)), dB: dia(diameterMm('F12', 0, 2)),
    rippleA: ripple(out('F12', 'rippleShare', 1)), rippleB: ripple(out('F12', 'rippleShare', 2)),
  },
  P101: { d1: dia(diameterMm('F13', 0)), d2: dia(diameterMm('F13', 1)), n2: shaft(out('F13', 'drivenSpeedRadS')) },
  P102: { z2: whole(casesOf('F14')[0]!.inputs.drivenTeeth as number), d2: dia(diameterMm('F14', 1)) },
  P103: speeds('F15'),
  P104: {},
  P105: { teeth: whole(out('F16', 'leastDriverTeeth')) },
  P106: { links: whole(out('F17', 'linksChosen')), chain: length(out('F17', 'chainLengthM')), centres: length(out('F17', 'centreDistanceForLinksM')) },
  P107: { rise: rise(out('F18', 'strandRiseM')), rate: rate(out('F18', 'rippleRateHz')) },
  P108: { centres: length(out('F19', 'centreDistanceForLinksM')) },
};
/** The value each named slip must have. */
const slip = (name: string) => rule(name).answer;
const SLIPS: Readonly<Record<string, readonly number[]>> = {
  'P003.d1': [slip('P003 driver diameter from the arc')], 'P003.d2': [slip('P003 driven diameter from the arc')],
  'P003.vmean': [out('F9', 'chainSpeedMaxMPerS')], 'P003.links': [slip('P003 links rounded down to 119')],
  'P006.teeth': [slip('P006 teeth 31')], 'P006.dA': [slip('P006 sprocket A diameter from the arc')],
  // sprocket B has half the teeth at twice the pitch, so the pitch taken along the arc gives it the same diameter
  'P006.dB': [slip('P006 sprocket A diameter from the arc')],
  'P101.d1': [slip('P101 driver diameter from the arc')], 'P101.d2': [slip('P101 driven diameter from the arc')],
  'P101.n2': [slip('P101 driven speed from diameters'), slip('P101 driven speed upside down')],
  'P102.z2': [slip('P102 teeth 5')], 'P102.d2': [slip('P102 diameter as 3 x driver, diameter rule'), slip('P102 diameter from the arc')],
  'P103.vmax': [slip('P103 least given as the greatest')], 'P103.vmin': [rule('P103 least given as the greatest').expected],
  'P103.vmean': [slip('P103 greatest given as the mean')], 'P105.teeth': [slip('P105 teeth 18')], 'P106.links': [slip('P106 links rounded down')],
  'P107.rise': [slip('P107 pitch used as the radius')], 'P107.rate': [slip('P107 turns per second')],
};
/** Every case of the answer rule, and the box it is typed into. The ratio of the teeth is printed, never typed. */
const TYPED: Readonly<Record<string, readonly [string, string] | null>> = {
  'P101 driven speed 291.1': ['P101', 'n2'], 'P101 driven speed from diameters': ['P101', 'n2'], 'P101 driven speed upside down': ['P101', 'n2'],
  'P102 teeth 45': ['P102', 'z2'], 'P102 teeth 44': ['P102', 'z2'], 'P102 teeth 5': ['P102', 'z2'],
  'P103 greatest 1.667': ['P103', 'vmax'], 'P103 least 1.619': ['P103', 'vmin'], 'P103 mean 1.651': ['P103', 'vmean'],
  'P103 greatest given as the mean': ['P103', 'vmean'], 'P103 least given as the greatest': ['P103', 'vmax'],
  'P105 teeth 19': ['P105', 'teeth'], 'P105 teeth 18': ['P105', 'teeth'], 'P106 links 102': ['P106', 'links'], 'P106 links rounded down': ['P106', 'links'],
  'P107 rise 1.83 mm': ['P107', 'rise'], 'P107 ripples per second 27.5': ['P107', 'rate'], 'P107 turns per second': ['P107', 'rate'], 'P107 pitch used as the radius': ['P107', 'rise'],
  'P108 centres 563.3 mm': ['P108', 'centres'], 'F08 preset ripple 1.70 %': ['P001', 'ripple'], 'F08 preset ratio of teeth vs of diameters': null,
  'P101 driver diameter 77.2 mm, diameter rule': ['P101', 'd1'], 'P101 driven diameter 190.1 mm': ['P101', 'd2'],
  'P101 driver diameter from the arc': ['P101', 'd1'], 'P101 driven diameter from the arc': ['P101', 'd2'],
  'P102 diameter 227.6 mm, diameter rule': ['P102', 'd2'], 'P102 diameter from the arc': ['P102', 'd2'], 'P102 diameter as 3 x driver, diameter rule': ['P102', 'd2'],
  'P003 driver diameter 127.8 mm': ['P003', 'd1'], 'P003 driver diameter from the arc': ['P003', 'd1'], 'P003 driven diameter 345.8 mm': ['P003', 'd2'],
  'P003 driven diameter from the arc': ['P003', 'd2'], 'P003 links rounded down to 119': ['P003', 'links'],
  'P004 drive A diameter 45.1 mm': ['P004', 'dA'], 'P004 drive B diameter 101.3 mm': ['P004', 'dB'],
  'P006 sprocket A diameter 259.1 mm': ['P006', 'dA'], 'P006 sprocket B diameter 260.4 mm': ['P006', 'dB'], 'P006 sprocket A diameter from the arc': ['P006', 'dA'],
  'P006 teeth 31': ['P006', 'teeth'],
};

describe('answers and tolerances', () => {
  it('has an expected value for every number field', () => {
    expect(Object.keys(WANT).map((k) => 'F08-' + k).sort()).toEqual(all.map((p) => p.id).sort());
    for (const p of all) expect(p.fields.filter((f) => f.kind === 'number').map((f) => f.id).sort(), p.id).toEqual(Object.keys(WANT[p.id.slice(4)]!).sort());
  });
  it('the rule of each kind of quantity is that of the reference; pitch-circle diameters have no relative part', () => {
    expect(RULE.diameter).toEqual([0.06, 0]);
    for (const c of answerRule) {
      if (c.quantity === 'count') expect([c.atol, c.rtol], c.name).toEqual([0, 0]);
      else if (c.quantity !== 'ratio') expect([c.atol, c.rtol], c.name).toEqual([...RULE[c.quantity as keyof typeof RULE]]);
    }
  });
  it.each(Object.entries(WANT).flatMap(([p, fields]) => Object.entries(fields).map(([f, w]) => [p, f, w] as const)))('%s %s', (p, f, [want, kind]) => {
    const field = byId(p).fields.find((x) => x.id === f) as NumberField;
    expect(field.expected / want).toBeCloseTo(1, 9);
    // atol plus rtol of the answer, neither looser nor tighter; teeth and links are exact
    if (kind === 'count') { expect(field.integer).toBe(true); expect(tolerance(field)).toBe(0); }
    else expect(field.abs).toBeCloseTo(RULE[kind][0] + RULE[kind][1] * Math.abs(want), 9);
    expect(Math.abs(Number(field.expected.toFixed(field.decimals)) - want)).toBeLessThanOrEqual(tolerance(field));
  });
  it('the units of the boxes', () => {
    const unit: Record<string, readonly string[]> = { diameter: ['mm'], length: ['mm'], rise: ['mm'], shaft: ['rev/min'], speed: ['m/s'], ripple: ['%'], rate: [''], count: ['teeth', 'links'] };
    for (const [p, fields] of Object.entries(WANT)) for (const [f, [, kind]] of Object.entries(fields)) expect(unit[kind], `${p} ${f}`).toContain((byId(p).fields.find((x) => x.id === f) as NumberField).unit);
  });
  it('the shared pages print each answer rounded as the working does', () => {
    for (const p of all) for (const f of p.fields) if (f.kind === 'number') expect(f.expected.toFixed(f.decimals), `${p.id} ${f.id}`).toBe(fig(f.expected, f.decimals));
  });
  it('the choices', () => {
    const chosen = (p: string, f: string) => { const x = byId(p).fields.find((y) => y.id === f)!; return x.kind === 'choice' ? x.options[x.answer] : undefined; };
    // the sense follows the sign of the reference's driven speed
    for (const [p, id] of [['P001', 'F1'], ['P003', 'F9'], ['P101', 'F13']] as const) expect(chosen(p, 'turn'), p).toBe(out(id, 'drivenSpeedRadS') > 0 ? 'counter-clockwise' : 'clockwise');
    expect([casesOf('F9')[1]!.expected.code, chosen('P003', 'short')]).toEqual(['f08.chain-too-short', 'no']);
    expect([casesOf('F19')[1]!.expected.code, chosen('P108', 'short')]).toEqual(['f08.chain-too-short', 'no']);
    expect([chosen('P004', 'smooth'), out('F10', 'rippleShare', 1) < out('F10', 'rippleShare', 0)]).toEqual(['drive B', true]);
    expect([chosen('P006', 'smooth'), out('F12', 'rippleShare', 1) < out('F12', 'rippleShare', 2)]).toEqual(['sprocket A', true]);
    expect(chosen('P104', 'why')).toMatch(/^The pin carrying the chain moves on a circle/);
  });
  it('every named slip has the value of the reference', () => {
    const found = Object.fromEntries([...practice, ...items].flatMap((p) => Object.entries(p.advice!).flatMap(([f, a]) => ('slips' in a && a.slips.length ? [[`${p.id.slice(4)}.${f}`, a.slips.map((s) => s.value)] as const] : []))));
    expect(Object.keys(found).sort()).toEqual(Object.keys(SLIPS).sort());
    for (const [key, want] of Object.entries(SLIPS)) {
      expect(found[key], key).toHaveLength(want.length);
      want.forEach((w, i) => expect(found[key]![i]! / w, key).toBeCloseTo(1, 9));
    }
  });
  it('takes and refuses every typed answer of the reference as it says', () => {
    expect(Object.keys(TYPED).sort()).toEqual(answerRule.map((c) => c.name).sort());
    for (const c of answerRule) {
      const at = TYPED[c.name];
      if (!at) continue;
      const q = byId(at[0]), i = q.fields.findIndex((x) => x.id === at[1]);
      const mark = markAll(q.fields.map((_, k) => (k === i ? String(c.answer) : answers(q)[k]!)), q.fields).marks[i];
      expect(mark, c.name).toBe(c.accept ? 'right' : 'wrong');
    }
  });
});

// ---- Every number printed in a text must be a number of the reference case it speaks of, to the printed places.
const poolOf = (ids: readonly string[], keys: readonly RegExp[] = []): number[] => {
  const raw: number[] = [];
  // the lists of pin centres are for drawing and would match almost any figure, so they are left out
  const walk = (x: unknown) => { if (typeof x === 'number') raw.push(x); else if (x && typeof x === 'object') Object.entries(x).forEach(([k, v]) => { if (!/PinOffsets|pinPositions/.test(k)) walk(v); }); };
  for (const id of ids) for (const c of casesOf(id)) { walk(c.inputs); walk(c.expected); }
  for (const [key, w] of Object.entries(written)) if (keys.some((k) => k.test(key))) walk(w.value);
  // The same quantity in the units of the page: degrees, mm, rev/min and percent.
  return raw.flatMap((v) => [v, v / DEG, v * 1000, v / RPM, v * 100]);
};
/** Small counts, the constants of the formulas and the numbers of the question's parts. */
const CONSTANTS = [0, 1, 2, 3, 4, 8, 30, 60, 180, 360];
function strangers(line: string, pool: readonly number[]): string[] {
  return [...line.matchAll(/(?<![\w.^])(\d+(?:\.(\d+))?)/g)].filter((m) => {
    const n = Number(m[1]), places = m[2]?.length ?? 0, room = 0.5 * 10 ** -places + 1e-9;
    return !CONSTANTS.includes(n) && !pool.some((v) => Math.abs(Math.abs(v) - n) <= room);
  }).map((m) => m[0]);
}
const strings = (x: unknown, skip = /^(id|kind|lo|to|figure|topicId|objective)$/): string[] =>
  typeof x === 'string' ? [x] : x && typeof x === 'object' ? Object.entries(x).filter(([k]) => !skip.test(k)).flatMap(([, v]) => strings(v, skip)) : [];
/** A problem's words: prompt, labels, options, steps, explanation, feedback, hints and title. */
const words = (p: GearProblem) => [p.prompt, p.slip, ...(p.given ?? []), ...p.fields.flatMap((f) => [f.label, ...(f.kind === 'choice' ? f.options : [])]), ...strings(p.methods), p.explanation, ...strings(p.hint),
  ...strings(HINTS[p.id]), ...strings(TRY_IN_LAB[p.id]), ...Object.values(p.advice ?? {}).flatMap((a) => ('slips' in a ? [a.otherwise, ...a.slips.map((s) => s.says)] : [...a]))];

const PROBLEM: Readonly<Record<string, readonly string[]>> = {
  P001: ['F1'], P002: ['F6'], P005: ['F11'], P003: ['F9'], P004: ['F10'], P006: ['F12'],
  P101: ['F13'], P102: ['F14'], P103: ['F15'], P104: ['F1'], P105: ['F16'], P106: ['F17'], P107: ['F18'], P108: ['F19'],
};
const POOLS: Readonly<Record<string, number[]>> = Object.fromEntries(Object.entries(PROBLEM).map(([p, ids]) => [p, poolOf(ids, [new RegExp(`^${p.toLowerCase()}`)])]));
const LESSON_POOL = poolOf(['F1', 'F2', 'F3', 'F4', 'F6', 'F8'], [/^lesson/]);
const FIGURE_POOL: Readonly<Record<string, number[]>> = { p001Drive: POOLS.P001!, p002Drive: POOLS.P002!, p005Drive: POOLS.P005!, p003Drive: POOLS.P003!, p101Drive: POOLS.P101! };

describe('every printed number is a number of the reference', () => {
  it.each(all.map((p) => [p.id, p] as const))('%s', (id, p) => { for (const line of words(p)) expect(strangers(line, POOLS[id.slice(4)]!), line).toEqual([]); });
  it('the Overview, Concepts and Recap', () => { for (const line of strings(lesson)) expect(strangers(line, LESSON_POOL), line).toEqual([]); });
  it('the figure captions and text alternatives', () => {
    for (const [key, f] of Object.entries(FIGURES)) for (const line of [f.title, f.text]) expect(strangers(line, FIGURE_POOL[key] ?? LESSON_POOL), `${key}: ${line}`).toEqual([]);
  });
  it('the notes above the problems', () => { for (const line of [ASSESSMENT_NOTE, ...SOLVE_NOTE]) expect(strangers(line, []), line).toEqual([]); });
  it('the check would see a wrong figure', () => {
    expect(strangers('d = 86.5 mm and 1.357 m/s', POOLS.P001!)).toEqual(['86.5']);
    expect(strangers('shafts 509.4 mm apart', POOLS.P002!)).toEqual(['509.4']);
  });
});

// The check above would pass a number of the right case but the wrong quantity, so the main sentences are pinned to their own values.
describe('the Concepts quote the reference’s own quantity', () => {
  const fx = (x: number, d: number) => x.toFixed(d), text = (i: number) => strings(lesson.concepts[i]).join(' ');
  it('the preset, the ripples and the chain', () => {
    const vmax = fx(out('F1', 'chainSpeedMaxMPerS'), 3), vmin = fx(out('F1', 'chainSpeedMinMPerS'), 3), pc = (id: string, at = 0) => fx(100 * out(id, 'rippleShare', at), 2);
    expect(text(0)).toContain(`d = ${fx(diameterMm('F1', 0), 1)} mm`);
    expect(text(1)).toContain(`The diameters here are ${fx(diameterMm('F1', 0), 1)} mm and ${fx(diameterMm('F1', 1), 1)} mm. Their ratio, ${fx(out('F1', 'pitchDiameterRatio'), 3)}, is close to the ratio of the teeth, ${fx(out('F1', 'toothRatio'), 3)}`);
    expect(text(1)).toContain(`the driven sprocket makes ${fx(out('F1', 'drivenSpeedRadS') / RPM, 1)} rev/min, the same way round. This is the average speed.`);
    expect(text(2)).toContain(`all of its speed goes along the chain: ${vmax} m/s`);
    expect(text(2)).toContain(`and only ${vmin} m/s goes along the chain`);
    expect(text(2)).toContain(`rises and falls ${fx(1000 * out('F1', 'strandRiseM'), 2)} mm`);
    expect(text(3)).toContain(`9 teeth give a ripple of ${pc('F3', 0)} %, 17 teeth ${pc('F1')} % and 25 teeth ${pc('F3', 1)} %`);
    expect(text(4)).toContain(`= ${fx(out('F1', 'chainSpeedMeanMPerS'), 3)} m/s. This is a little less than the greatest speed, ${vmax} m/s`);
    expect(text(4)).toContain(`give ${out('F1', 'rippleRateHz').toFixed(0)} ripples a second`);
    expect(text(5)).toContain(`needs ${fx(out('F6', 'pitchesShortFormula'), 2)} pitches. So use ${out('F6', 'linksChosen')} links and set the shafts ${fx(1000 * out('F6', 'centreDistanceForLinksM'), 1)} mm apart`);
    expect(text(5)).toContain(`which gives ${fx(out('F6', 'touchingPitches'), 2)} pitches`);
    const [links, apart] = written['lesson nearest even links']!.value as number[];
    expect(text(5)).toContain(`would give ${links} links, with the shafts ${fx(apart!, 1)} mm apart`);
  });
});

// ---- The arithmetic printed in the working is right for the figures it prints.
function printedSums(line: string): { sum: string; got: number; want: number; places: number }[] {
  // sines, cosines, roots and squares are turned into single calls before the sums are read
  const flat = line.replace(/ m ×/g, ' ×').replace(/(sin|cos) (\d+(?:\.\d+)?)°/g, '$1($2)').replace(/°/g, '');
  // a right-hand side that is itself a product or a fraction is not a result
  return [...flat.matchAll(/ = \+?(−?\d+(?:\.(\d+))?)(?!\.?\d| ?[×/])( %)?/g)].flatMap((m) => {
    const before = flat.slice(0, m.index);
    let left = /(?:[\d.π×/+−()√² ]|sin|cos)*$/.exec(before)![0].trim();
    const unbalanced = () => left.split('(').length !== left.split(')').length;
    while (left && (unbalanced() || /^(?:[+×/)²]|\.(?!\d))/.test(left))) left = left.slice(1).trim();
    if (!/\d.*[×/+−]|sin|cos|√/.test(left)) return [];
    const code = left.replace(/×/g, '*').replace(/−/g, '-').replace(/(\d)π/g, '$1*π').replace(/π/g, 'Math.PI').replace(/²/g, '**2')
      .replace(/√/g, 'Math.sqrt').replace(/(sin|cos)\(/g, 'Math.$1(Math.PI/180*');
    const got = Function(`"use strict"; return (${code});`)() as number;
    return [{ sum: `${left} = ${m[1]}`, got: m[3] ? 100 * got : got, want: Number(m[1]!.replace('−', '-')), places: m[2]?.length ?? 0 }];
  });
}
/** Working values are carried in full, so the last printed figure may differ by one. */
const offBy = (s: { got: number; want: number; places: number }) => Math.abs(s.got - s.want) > Math.max(1.5 * 10 ** -s.places, 0.002 * Math.abs(s.want));

describe('printed arithmetic', () => {
  const lines = [...all.flatMap(words), ...strings(lesson)];
  it('is right wherever a sum is printed', () => {
    const sums = lines.flatMap(printedSums);
    expect(sums.length).toBeGreaterThan(35);
    expect(sums.filter(offBy)).toEqual([]);
  });
  it('the check would see a wrong one', () => {
    expect(printedSums('v = 31.42 × 0.04320 = 1.375 m/s').filter(offBy)).toHaveLength(1);
    expect(printedSums('Ripple: 1 − cos 10.588° = 1.90 %').filter(offBy)).toHaveLength(1);
    expect(printedSums('√(64.5² − 89.37) = 64.80').filter(offBy)).toHaveLength(1);
    expect(printedSums('C = (15.875/4) × (64.5 + 63.80) = 509.2 and 1.357 × cos 10.588° = 1.334 and 8 − 3 = 5').filter(offBy)).toEqual([]);
  });
});

describe('questions and feedback', () => {
  it('has three worked examples, three practice problems, and questions for every objective', () => {
    expect(worked.map((p) => p.id.slice(4))).toEqual(['P001', 'P002', 'P005']);
    // the shared page sets each practice problem beside the worked example in the same place: M1 and M2, then M3, then M4 (SSOT 3.4)
    expect(practice.map((p) => p.id.slice(4))).toEqual(['P004', 'P003', 'P006']);
    expect(items.map((p) => p.lo)).toEqual(['LO1', 'LO1', 'LO2', 'LO2', 'LO3', 'LO3', 'LO2', 'LO3']);
    expect(new Set(items.map((p) => p.lo))).toEqual(new Set(metadata.objectives.map((o) => o.id)));
    expect(new Set(all.map((p) => p.id)).size).toBe(all.length);
    for (const p of worked) expect(FIGURES).toHaveProperty(p.figure!);
    // a key `hints-…` holds the hints of a question that has no drawing; every other key is a drawing with a caption and a case
    for (const p of all) if (p.figure && !p.figure.startsWith('hints-')) { expect(FIGURES).toHaveProperty(p.figure); expect(FIGURE_CASES).toHaveProperty(p.figure); }
    for (const p of items) expect(p.figure, p.id).toBe(p.id === 'F08-P101' ? 'p101Drive' : `hints-${p.id}`);
    for (const p of [...practice, ...items]) for (const hint of HINTS[p.id]!) expect(p.hint).toContain(hint);
    expect(Object.keys(HINTS).sort()).toEqual([...practice, ...items].map((p) => p.id).sort());
    for (const p of [...practice, ...items]) expect(Object.keys(p.advice!).sort()).toEqual(p.fields.map((f) => f.id).sort());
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
      const hidden = (said: string) => {
        if (!p.prompt.includes(good[i]!)) expect(said.replace(f.label, '')).not.toMatch(new RegExp(`(?<![\\d.])${good[i]!.replace('.', '\\.')}(?![\\d]|\\.\\d)`));
      };
      for (const s of advice.slips) { const said = reply(String(s.value)); expect(said).toContain(s.says); hidden(said); }
      const other = reply(String(Math.round(f.expected * 1.7 + 13)));
      expect(other).toContain(advice.otherwise);
      hidden(other);
    });
  });
  /** The reply to a wrong value or option of one field, with every other field right. */
  const replyTo = (id: string, fieldId: string, typed: string): string => {
    const p = byId(id), i = p.fields.findIndex((f) => f.id === fieldId), values = answers(p).map((v, k) => (k === i ? typed : v));
    return adviceFor(p, values, markAll(values, p.fields));
  };
  it('a reply ends before the value: no figure that is the answer or gives it at a glance', () => {
    // one link too few: neither the 102 links nor the 101.51 pitches it is rounded from
    expect(replyTo('P106', 'links', '101')).toBe('Not yet. Number of links: Round the pitches up, not down, and finish on an even number of links.');
    // one tooth too few: the bound (18.12, 31.40) is the answer but for rounding up
    expect(replyTo('P105', 'teeth', '18')).toContain('18 teeth give 1.52 %, just above 1.5 %.');
    expect(replyTo('P105', 'teeth', '18')).not.toMatch(/18\.12|19/);
    expect(replyTo('P006', 'teeth', '31')).toContain('31 teeth ripple by 0.51 %, still above 0.5 %.');
    expect(replyTo('P006', 'teeth', '31')).not.toMatch(/31\.40|32/);
    // the yes-or-no questions: the reply says what to work out, not the figure that settles it
    for (const [id, links] of [['P003', 60], ['P108', 64]] as const) {
      const said = replyTo(id, 'short', '0');
      expect(said).toContain(`Find the pitches needed with the two pitch circles just touching, and compare that with ${links}.`);
      expect(said).not.toMatch(/\d\.\d|will not|already needs/);
    }
  });
  it('the working prints figures that give its result', () => {
    // 27.5 + 62.99 + 0.355 would be 90.845; three decimals in 2C/p give the printed 90.85 (SSOT 3.4)
    expect(words(byId('P002')).join(' ')).toContain('K = 27.5 + 62.992 + 0.355 = 90.85 pitches.');
    expect((27.5 + 62.992 + 0.355).toFixed(2)).toBe('90.85');
  });
  it('does not promise one question at a time, since the page lists all eight', () => {
    expect(ASSESSMENT_NOTE).not.toMatch(/at a time/);
  });
  it('says nothing on the Overview that settles its opening guess or its question', () => {
    const shown = [...metadata.objectives.map((o) => o.title), lesson.scope, lesson.overview.figureTitle, FIGURES.drive!.text];
    for (const line of shown) expect(line).not.toMatch(/ripple|steadi|speed variation|not steady|smooth|uneven/i);
  });
  it('each concept check has one reply for each option, and only the right one says so', () => {
    expect(lesson.concepts).toHaveLength(6);
    for (const c of lesson.concepts) {
      expect(c.check!.replies).toHaveLength(c.check!.options.length);
      c.check!.replies.forEach((r, k) => expect(r.startsWith('Right.'), r).toBe(k === c.check!.answer));
      expect(FIGURES).toHaveProperty(c.figure!);
    }
    expect(FIGURES).toHaveProperty(lesson.overview.figure);
  });
  it('asks for recall of every objective and ends the scope line with the draft notice', () => {
    expect(lesson.recap.recall.map((r) => r.objective)).toEqual(metadata.objectives.map((o) => o.id));
    expect(lesson.scope.endsWith('Draft content, faculty review pending.')).toBe(true);
    expect(lesson.topicId).toBe(metadata.id);
    expect(lesson.overview.prior.map((p) => p.label)).toEqual(['Gear terminology and ratio']);
  });
});

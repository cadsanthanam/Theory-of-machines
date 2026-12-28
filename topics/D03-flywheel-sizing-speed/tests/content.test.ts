// D03 written sections against draft/fixtures.json, which the Python reference writes without the model: the cases used,
// every answer and slip, every number printed in the text, and the rules for questions and feedback.
import { describe, expect, it } from 'vitest';
import { adviceFor } from '../../../src/shared/gears/lesson';
import type { GearProblem } from '../../../src/shared/gears/lesson';
import { markAll } from '../../../src/shared/learning/grade';
import type { NumberField } from '../../../src/shared/learning/grade';
import file from '../draft/fixtures.json';
import { CASES, HINTS, RIMS, TITLES, items, practice, worked } from '../content';
import type { CaseId } from '../content';
import { ACTIVITIES, FIGURES, REFERENCE_WITH_MOVING_MASS, lesson } from '../lesson';
import { metadata } from '../topic';

type Fixture = { id: string; inputs: Record<string, unknown>; expected: Record<string, unknown> };
const fixtures = file.fixtures as unknown as Fixture[], written = file.written as Record<string, { value: number }>;
const fixture = (id: string) => fixtures.find((c) => c.id === 'D03-' + id)!;
/** A number of a fixture by path; the wrappers that carry units are looked through. */
function value(id: string, path: string): number {
  let node: unknown = fixture(id).expected;
  for (const step of path.split('.')) node = (node as Record<string, unknown>)[step];
  if (node && typeof node === 'object') node = (node as { value: unknown }).value;
  if (typeof node !== 'number') throw new Error(`${id} has no ${path}`);
  return node;
}
const DEG = Math.PI / 180, RPM = Math.PI / 30;
const degrees = (id: string, path: string) => value(id, path) / DEG;
const revMin = (id: string, path: string) => value(id, path) / RPM;
const own = (key: string): number => { const v = written[key]?.value; if (typeof v !== 'number') throw new Error('no written number ' + key); return v; };

const all = [...worked, ...practice, ...items], byId = (id: string) => all.find((p) => p.id === 'D03-' + id)!;
const answers = (p: GearProblem) => p.fields.map((f) => (f.kind === 'choice' ? String(f.answer) : f.expected.toFixed(f.decimals)));

/** Which fixture holds each problem's case. */
const SOURCE: Readonly<Record<CaseId, string>> = {
  P001: 'F1', P002: 'F8', P003: 'F2b', P004: 'F9', P005: 'F3', P006: 'F10', P007: 'F2b', P008: 'F11', P009: 'F4', P010: 'F12',
  P101: 'F14', P102: 'F15', P103: 'F16', P104: 'F17', P105: 'F18', P106: 'F28', P107: 'F19', P108: 'F20', P109: 'F29',
};
/** Each number field's value, then the absolute and the relative part of its tolerance. */
type Want = readonly [number, number, number];
const inertia = (v: number): Want => [v, 0.005, 0.005], speedRad = (v: number): Want => [v, 0.01, 0], speedRev = (v: number): Want => [v, 0.1, 0], ratio = (v: number): Want => [v, 0.00005, 0.005];
const percent = (v: number): Want => [v, 0.005, 0.005], energy = (v: number): Want => [v, 0.5, 0.005], angle = (v: number, tol: number): Want => [v, tol, 0];
const estimates = (id: string) => ({ exact: speedRad(value(id, 'speedMaxRadS')), estimate: speedRad(value(id, 'speedLinearisedAtMaxRadS')), error: percent(100 * value(id, 'linearisedErrorAtMaxShare')) });
const rim = (id: string) => ({ mass: [value(id, 'massKg'), 0.005, 0.005] as Want, thickness: [1000 * value(id, 'thicknessM'), 0.05, 0.005] as Want, width: [1000 * value(id, 'widthM'), 0.05, 0.005] as Want,
  rimspeed: [value(id, 'rimSpeedMS'), 0.005, 0.005] as Want, stress: [value(id, 'hoopStressPa') / 1e6, 0.005, 0.005] as Want });
const WANT: Readonly<Record<string, Record<string, Want>>> = {
  P001: { inertia: inertia(value('F1', 'inertiaKgM2')), lowest: speedRev(revMin('F1', 'speedMinRadS')), highest: speedRev(revMin('F1', 'speedMaxRadS')) },
  P003: { coefficient: ratio(value('F2b', 'coefficientOfFluctuationOfSpeed')), highest: speedRad(value('F2b', 'speedMaxRadS')), lowest: speedRad(value('F2b', 'speedMinRadS')), angle: angle(degrees('F2b', 'speedMaxAngleRad'), 0.1) },
  P005: estimates('F3'),
  P007: { time: [value('F2b', 'cycleTimeS'), 0.0005, 0.005], average: speedRad(value('F2b', 'timeMeanSpeedRadS')), gap: percent(-100 * value('F2b', 'timeMeanLessMidpointShare')) },
  P009: { held: energy(value('F4', 'flywheelEnergyAtReferenceJ')), stall: angle(degrees('F4', 'stallAngleRad'), 0.5), smallest: inertia(value('F4', 'smallestInertiaKgM2')) },
  P011: rim('F6'),
  P002: { inertia: inertia(value('F8', 'inertiaKgM2')), lowest: speedRev(revMin('F8', 'speedMinRadS')), highest: speedRev(revMin('F8', 'speedMaxRadS')) },
  P004: { coefficient: ratio(value('F9', 'coefficientOfFluctuationOfSpeed')), highest: speedRad(value('F9', 'speedMaxRadS')), lowest: speedRad(value('F9', 'speedMinRadS')) },
  P006: estimates('F10'),
  P008: { coefficient: ratio(value('F11', 'coefficientOfFluctuationOfSpeed')), lowest: speedRad(value('F11', 'speedMinRadS')), highest: speedRad(value('F11', 'speedMaxRadS')),
    average: speedRad(value('F11', 'timeMeanSpeedRadS')), gap: percent(-100 * value('F11', 'timeMeanLessMidpointShare')) },
  P010: { stall: angle(degrees('F12', 'stallAngleRad'), 0.5), smallest: inertia(value('F12', 'smallestInertiaKgM2')) },
  P012: rim('F13'),
  P101: { coefficient: ratio(value('F14', 'coefficientOfFluctuationOfSpeed')) },
  P102: { inertia: inertia(value('F15', 'inertiaKgM2')) },
  P103: { highest: speedRad(value('F16', 'speedMaxRadS')), lowest: speedRad(value('F16', 'speedMinRadS')) },
  P104: { angle: angle(degrees('F17', 'speedMaxAngleRad'), 1) },
  P105: estimates('F18'),
  P109: { coefficient: ratio(value('F29', 'coefficientOfFluctuationOfSpeed')), average: speedRad(own('p109GivenTimeMean')), gap: percent(own('p109GivenTimeShare')) },
  P107: { held: energy(value('F19', 'flywheelEnergyAtReferenceJ')), smallest: inertia(value('F19', 'smallestInertiaKgM2')) },
  P108: { limit: inertia(value('F20', 'smallestInertiaKgM2')) },
};
/** The values the named slips must have. */
const SLIPS: Readonly<Record<string, readonly number[]>> = {
  'P002.inertia': [own('p002SlipRevMin'), own('p002SlipHalfBand'), own('p002SlipPercent')], 'P002.lowest': [own('p002SlipLowest')], 'P002.highest': [own('p002SlipHighest')],
  'P004.coefficient': [own('p004SlipRevMin')], 'P004.highest': [own('p004SlipHighest')], 'P004.lowest': [own('p004SlipLowest')],
  'P006.exact': [own('p006SlipNoRoot'), own('p006SlipNoTwo'), value('F10', 'speedLinearisedAtMaxRadS')], 'P006.error': [own('p006SlipOverEstimate')],
  'P008.coefficient': [own('p008SlipRevMin')], 'P008.lowest': [own('p008SlipLowest')], 'P008.highest': [own('p008SlipHighest')], 'P008.average': [value('F1', 'speedMidRadS'), own('p008SlipDegrees')],
  'P010.stall': [degrees('F9', 'speedMinAngleRad')], 'P010.smallest': [value('F12', 'smallestInertiaKgM2') / 2, own('p010SlipRevMin')],
  'P012.mass': [own('p012SlipOneRadius')], 'P012.rimspeed': [own('p012SlipRimSpeed')], 'P012.stress': [own('p012SlipStress')],
  'P101.coefficient': [value('F14', 'slipRevPerMinAsRadPerS')],
  'P102.inertia': [value('F15', 'slipHalfSpreadInertiaKgM2')],
  'P103.highest': [value('F16', 'speedMinRadS'), own('p103SlipWholeHigh')], 'P103.lowest': [value('F16', 'speedMaxRadS'), own('p103SlipWholeLow')],
  'P104.angle': [degrees('F17', 'largestNetTorqueAngleRad'), degrees('F17', 'speedMinAngleRad'), degrees('F17', 'secondSpeedMinAngleRad')],
  'P105.exact': [value('F18', 'speedLinearisedAtMaxRadS')], 'P105.error': [own('p105SlipOverEstimate')],
  'P109.coefficient': [own('p109SlipRevMin')], 'P109.average': [own('p109Mid'), own('p109SlipDegrees')], 'P109.gap': [own('p109SlipOverAverage')],
  'P107.smallest': [own('p107SlipHalf')],
  'P108.limit': [value('F20', 'slipCoefficientOneKgM2'), own('p108SlipFour')],
};

/** Angles of the reference are sums of degrees turned to radians: the same number up to rounding. */
const rounded = (x: unknown): unknown => (typeof x === 'number' ? Number(x.toFixed(9)) : Array.isArray(x) ? x.map(rounded) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, rounded(v)])) : x);

describe('the problems use the cases of the reference', () => {
  it.each(Object.keys(CASES) as CaseId[])('%s', (id) => {
    const source = fixture(SOURCE[id]), mine = CASES[id];
    expect(rounded(mine.energy)).toEqual(rounded(source.inputs.energy));
    expect(rounded(mine.speed)).toEqual(rounded(source.inputs.speed));
    const given = source.inputs.inertiaKgM2 ?? value(SOURCE[id], 'inertiaKgM2');
    expect(mine.inertiaKgM2).toBeCloseTo(given as number, 9);
  });
  it.each([['P011', 'F6'], ['P012', 'F13']] as const)('the rim of %s', (p, id) => {
    for (const [key, v] of Object.entries(RIMS[p])) expect(v).toBeCloseTo(fixture(id).inputs[key] as number, 9);
  });
});

describe('answers and tolerances', () => {
  it('has an expected value for every number field', () => {
    const asked = all.map((p) => [p.id.slice(4), p.fields.filter((f) => f.kind === 'number').map((f) => f.id)] as const).filter(([, fields]) => fields.length);
    expect(Object.fromEntries(asked)).toEqual(Object.fromEntries(Object.entries(WANT).map(([id, w]) => [id, Object.keys(w)])));
  });
  it.each(Object.entries(WANT).flatMap(([p, fields]) => Object.entries(fields).map(([f, w]) => [p, f, w] as const)))('%s %s', (p, f, [want, atol, rtol]) => {
    const field = byId(p).fields.find((x) => x.id === f) as NumberField;
    expect(field.expected).toBeCloseTo(want, 6);
    expect(field.abs).toBeCloseTo(atol + rtol * Math.abs(want), 6);
    // What the page prints as the answer is itself accepted.
    expect(Math.abs(Number(field.expected.toFixed(field.decimals)) - want)).toBeLessThanOrEqual(field.abs! + 1e-9);
  });
  it('accepts either angle of the highest speed', () => {
    const field = byId('P003').fields.find((x) => x.id === 'angle') as NumberField;
    expect(field.also).toHaveLength(1);
    expect(field.also![0]).toBeCloseTo(degrees('F2b', 'speedMaxAngleRad') + 180, 6);
  });
  it('every named slip has the value of the reference', () => {
    const found = Object.fromEntries([...practice, ...items].flatMap((p) => Object.entries(p.advice!).flatMap(([f, a]) => ('slips' in a && a.slips.length ? [[`${p.id.slice(4)}.${f}`, a.slips.map((s) => s.value)] as const] : []))));
    expect(Object.keys(found).sort()).toEqual(Object.keys(SLIPS).sort());
    for (const [key, want] of Object.entries(SLIPS)) { expect(found[key], key).toHaveLength(want.length); want.forEach((w, i) => expect(found[key]![i], key).toBeCloseTo(w, 6)); }
  });
  it('gives the right choice by the reference', () => {
    const chosen = (p: string, f: string) => { const x = byId(p).fields.find((y) => y.id === f)!; return x.kind === 'choice' ? x.options[x.answer] : ''; };
    expect(chosen('P004', 'where')).toContain(degrees('F9', 'speedMaxAngleRad').toFixed(2));
    expect(chosen('P103', 'where')).toContain(degrees('F16', 'speedMaxAngleRad').toFixed(1));
    for (const [p, id] of [['P007', 'F2b'], ['P008', 'F11'], ['P109', 'F29']] as const) expect(chosen(p, 'larger')).toBe(value(id, 'timeMeanLessMidpointShare') < 0 ? 'the middle speed' : 'the time-average speed');
    // A flywheel lighter than the smallest one that can finish the turn stops.
    expect(fixture('F4').inputs.inertiaKgM2 as number).toBeLessThan(value('F4', 'smallestInertiaKgM2'));
    expect(chosen('P009', 'completes')).toBe('no');
    expect(fixture('F19').inputs.inertiaKgM2 as number).toBeLessThan(value('F19', 'smallestInertiaKgM2'));
    expect(chosen('P107', 'completes')).toBe('no, it holds less energy than the turn takes out');
    expect(chosen('P106', 'factor')).toBe('it becomes 4/3 as large');
    expect(value('F28', 'coefficientRatio')).toBeCloseTo(4 / 3, 9);
  });
});

// ---- Every number printed in a text must be a number of the reference, to the printed places.
/** The numbers of a fixture and, in the units of the page, of each value: degrees, rev/min, per cent, millimetres, megapascals. */
function collect(x: unknown, key: string, unit: string, into: number[]): void {
  if (typeof x === 'number') {
    into.push(x);
    if (unit === 'rad' || /Rad$/.test(key) || key === 'vertices') into.push(x / DEG);
    if (unit === 'rad/s' || /RadS$/.test(key)) into.push(x / RPM);
    if (/Share|share|coefficient|Coefficient/.test(key)) into.push(100 * x);
    if (unit === 'm' || /M$/.test(key)) into.push(1000 * x);
    if (unit === 'm2' || /M2$/.test(key)) into.push(1e6 * x);
    if (unit === 'Pa' || /Pa$/.test(key)) into.push(x / 1e6);
    return;
  }
  if (!x || typeof x !== 'object') return;
  const own = x as { value?: unknown; unit?: string };
  if (own.value !== undefined) { collect(own.value, key, own.unit ?? unit, into); return; }
  for (const [k, v] of Object.entries(x)) if (k !== 'tolerance' && k !== 'line') collect(v, Array.isArray(x) ? key : k, unit, into);
}
const poolOf = (ids: readonly string[], keys: readonly RegExp[] = [], more: readonly number[] = []): number[] => {
  const pool: number[] = [...more];
  for (const id of ids) { collect(fixture(id).inputs, '', '', pool); collect(fixture(id).expected, '', '', pool); }
  for (const [key, w] of Object.entries(written)) if (keys.some((k) => k.test(key))) pool.push(w.value);
  return pool;
};
/** Counts, plain angles and the numbers of the units: one turn in radians. */
const CONSTANTS = [0, 0.5, 1, 2, 3, 4, 6.2832, 6.283, 6.283185, 90, 180, 360];
function strangers(text: string, pool: readonly number[]): string[] {
  return [...text.matchAll(/(?<![\w.])(−)?(\d+(?:\.(\d+))?)/g)].filter((m) => {
    const n = Number(m[2]), places = m[3]?.length ?? 0, room = 0.5 * 10 ** -places + 1e-9;
    // A minus written against a factor that is then multiplied is the sign of the formula, as in ½ × (−300) × 1.0472.
    const signed = !!m[1] && !/^\)? ×/.test(text.slice(m.index! + m[0].length));
    if (!signed && CONSTANTS.includes(n)) return false;
    // A whole number of a thousand or more that ends in 0 may be a value rounded to tens, as 10610 J is.
    const figures = !m[3] && n >= 1000 && n % 10 === 0 ? 5 + 1e-9 : room;
    return !pool.some((v) => (signed ? Math.abs(v + n) <= figures : Math.abs(Math.abs(v) - n) <= figures));
  }).map((m) => m[0]);
}
const strings = (x: unknown, skip = /^(id|kind|lo|to|figure|topicId|objective)$/): string[] =>
  typeof x === 'string' ? [x] : x && typeof x === 'object' ? Object.entries(x).filter(([k]) => !skip.test(k)).flatMap(([, v]) => strings(v, skip)) : [];
/** A problem's words: prompt, given, labels, options, steps, explanation, feedback and hints. Accepted values are checked above. */
const words = (p: GearProblem) => [p.prompt, ...(p.given ?? []), ...p.fields.flatMap((f) => [f.label, ...(f.kind === 'choice' ? f.options : [])]), ...strings(p.methods), p.explanation, ...strings(p.hint),
  ...strings(HINTS[p.id]), ...Object.values(p.advice ?? {}).flatMap((a) => ('slips' in a ? [a.otherwise, ...a.slips.map((s) => s.says)] : [...a])), TITLES[p.id]!];

const PROBLEM_FIXTURES: Readonly<Record<string, readonly string[]>> = {
  P001: ['F1'], P002: ['F8'], P003: ['F2b', 'F1'], P004: ['F9'], P005: ['F3', 'F2b', 'F1'], P006: ['F10'], P007: ['F2b', 'F2a', 'F1'], P008: ['F11', 'F1'], P009: ['F4', 'F2b', 'F1'], P010: ['F12', 'F9'],
  P011: ['F6', 'F1'], P012: ['F13'], P101: ['F14'], P102: ['F15'], P103: ['F16'], P104: ['F17'], P105: ['F18'], P106: ['F28'], P107: ['F19', 'F8'], P108: ['F20', 'F1'], P109: ['F29', 'F8'],
};
/** Angles given in a problem, at which the energy formula is tried. */
const GIVEN: Readonly<Record<string, readonly number[]>> = { P009: [160, 165] };
const problemPool = (p: string) => poolOf(PROBLEM_FIXTURES[p]!, [new RegExp(`^(${p.toLowerCase()}|shared)`)], GIVEN[p] ?? []);
/** The lesson pages, figures and activities speak of the concept examples and of the activities' flywheels. */
const LESSON_POOL = poolOf(['F0', 'F1', 'F2a', 'F2b', 'F3', 'F4', 'F4b', 'F5', 'F6', 'F7', 'F9', 'F11', 'F17', 'F26', 'F28'], [/^c\d/, /^shared/], [
  // Given values of the concept examples and quick checks.
  5, 8, 9, 10, 12, 20, 29, 30, 31, 40, 45, 60, 100, 150, 200, 300, 400, 0.01, 0.005, 0.02, 0.04, 0.05, 1000,
]);

describe('every printed number is a number of the reference', () => {
  it.each(all.map((p) => [p.id, p] as const))('%s', (id, p) => { for (const text of words(p)) expect(strangers(text, problemPool(id.slice(4))), text).toEqual([]); });
  it('the Overview, Concepts and Recap', () => { for (const text of strings(lesson)) expect(strangers(text, [...LESSON_POOL, metadata.estimatedMinutes]), text).toEqual([]); });
  it('the figure captions', () => {
    const pools: Readonly<Record<string, number[]>> = { mark: problemPool('P104'), 'rim-case': problemPool('P011'), 'estimate-angle': problemPool('P005') };
    for (const [key, f] of Object.entries(FIGURES)) for (const text of [f.title.replace(/^Figure \d+/, 'Figure'), f.text]) expect(strangers(text, pools[key] ?? LESSON_POOL), `${key}: ${text}`).toEqual([]);
  });
  it('the words of the activities', () => { for (const text of strings(ACTIVITIES)) expect(strangers(text, LESSON_POOL), text).toEqual([]); });
  it('quotes the reference for what the model does not compute', () => {
    expect(REFERENCE_WITH_MOVING_MASS.coefficient).toBeCloseTo(value('F7', 'referenceOnlyWithMovingMassCoefficient'), 5);
    expect(REFERENCE_WITH_MOVING_MASS.excessShare).toBeCloseTo(value('F7', 'referenceOnlyUsualExcessShare'), 3);
  });
  it('the check would see a wrong figure', () => {
    expect(strangers('I = 21.51 kg·m², speed 31.83 rad/s', problemPool('P001'))).toEqual(['31.83']);
    expect(strangers('E is −12.26 J and +413.26 J', problemPool('P005'))).toEqual(['413.26']);
    expect(strangers('The angle is 82.12°', problemPool('P003'))).toEqual(['82.12']);
  });
});

describe('questions and feedback', () => {
  it('has the worked examples, the practice problems and the questions in the order of the objectives', () => {
    expect(worked.map((p) => p.id.slice(4))).toEqual(['P001', 'P003', 'P005', 'P007', 'P009', 'P011']);
    expect(practice.map((p) => p.id.slice(4))).toEqual(['P002', 'P004', 'P006', 'P008', 'P010', 'P012']);
    expect(items.map((p) => p.id.slice(4))).toEqual(['P101', 'P102', 'P106', 'P103', 'P104', 'P105', 'P109', 'P107', 'P108']);
    expect(items.map((p) => p.lo)).toEqual(['LO1', 'LO1', 'LO1', 'LO2', 'LO2', 'LO3', 'LO3', 'LO4', 'LO4']);
    expect(new Set(all.map((p) => p.id)).size).toBe(all.length);
    expect(Object.keys(TITLES).sort()).toEqual(all.map((p) => p.id).sort());
    for (const p of worked) { expect(p.methods![0]!.steps.at(-1)).toMatch(/^Check\./); expect(FIGURES).toHaveProperty(p.figure!); }
    for (const p of items) if (p.figure) expect(FIGURES).toHaveProperty(p.figure);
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
      for (const s of advice.slips) { const said = reply(String(s.value)); expect(said).toContain(s.says); expect(said).not.toContain(good[i]); }
      const other = reply(String(f.expected * 1.7 + 13));
      expect(other).toContain(advice.otherwise);
    });
  });
  it('each concept check has one reply for each option, and only the right one says so', () => {
    for (const c of lesson.concepts) {
      expect(c.check!.replies).toHaveLength(c.check!.options.length);
      c.check!.replies.forEach((r, k) => expect(r.startsWith('Right.'), r).toBe(k === c.check!.answer));
      if (c.figure) expect(FIGURES).toHaveProperty(c.figure);
    }
    expect(lesson.concepts).toHaveLength(7);
    expect(FIGURES).toHaveProperty(lesson.overview.figure);
  });
  it('asks for recall of every objective and ends the scope line with the draft notice', () => {
    expect(lesson.recap.recall.map((r) => r.objective)).toEqual(metadata.objectives.map((o) => o.id));
    expect(lesson.scope.endsWith('Draft content, faculty review pending.')).toBe(true);
    expect(lesson.topicId).toBe(metadata.id);
  });
});

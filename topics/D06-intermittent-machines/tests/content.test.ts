// D06 written sections against draft/fixtures.json, which the Python reference writes without the model: the cases used,
// every answer and slip, every number printed in the text, and the rules for questions and feedback.
import { describe, expect, it } from 'vitest';
import { adviceFor } from '../../../src/shared/gears/lesson';
import type { GearProblem } from '../../../src/shared/gears/lesson';
import { markAll } from '../../../src/shared/learning/grade';
import type { NumberField } from '../../../src/shared/learning/grade';
import file from '../draft/fixtures.json';
import { CASES, HINTS, items, practice, worked } from '../content';
import type { CaseId } from '../content';
import { ACTIVITIES, FIGURES, REFERENCE_ASSUMPTIONS, lesson } from '../lesson';
import { metadata } from '../topic';

type Fixture = { id: string; inputs: Record<string, unknown>; expected: Record<string, unknown> };
const fixtures = file.fixtures as unknown as Fixture[], written = (file as unknown as { written: Record<string, { value: number }> }).written;
const fixture = (id: string) => fixtures.find((c) => c.id === 'D06-' + id)!;
/** A number of a fixture by path; the wrappers that carry units are looked through. */
function value(id: string, path: string): number {
  let node: unknown = fixture(id).expected;
  for (const step of path.split('.')) node = (node as Record<string, unknown>)[step];
  if (node && typeof node === 'object') node = (node as { value: unknown }).value;
  if (typeof node !== 'number') throw new Error(`${id} has no ${path}`);
  return node;
}
const DEG = Math.PI / 180, RPM = Math.PI / 30;
const own = (key: string): number => { const v = written[key]?.value; if (typeof v !== 'number') throw new Error('no written number ' + key); return v; };

const all = [...worked, ...practice, ...items], byId = (id: string) => all.find((p) => p.id === 'D06-' + id)!;
const answers = (p: GearProblem) => p.fields.map((f) => (f.kind === 'choice' ? String(f.answer) : f.expected.toFixed(f.decimals)));

/** Which fixture holds each case. P002 and the run entries of the others add what a run needs and the fixture leaves out. */
const SOURCE: Readonly<Record<CaseId, string>> = {
  P001: 'F1', P002: 'F9', P003: 'F10', P004: 'F11', P005: 'F1', P006: 'F12', P007: 'F13', P008: 'F14', P009: 'F5', P010: 'F15', P011a: 'F3', P011b: 'F4', P012: 'F16',
  P101: 'F17', P102: 'F18', P103: 'F19', P104: 'F20', P106: 'F22', P107a: 'F23', P107b: 'F30', P108: 'F24',
};

/** Each number field's value, then the absolute part of its tolerance; the relative part is 0.5 % everywhere. */
type Want = readonly [number, number];
const J = (v: number): Want => [v, 0.5], W = (v: number): Want => [v, 0.5], I = (v: number): Want => [v, 0.005], rev = (radS: number): Want => [radS / RPM, 0.05];
const deg = (rad: number): Want => [rad / DEG, 0.05], sec = (v: number): Want => [v, 0.005], ratio = (v: number): Want => [v, 0.0005], kN = (n: number): Want => [n / 1000, 0.05], count = (v: number): Want => [v, 0.5];
const WANT: Readonly<Record<string, Record<string, Want>>> = {
  P001: { force: kN(value('F1', 'largestForceN')), energy: J(value('F1', 'energyPerOperationJ')) },
  P003: { power: W(value('F10', 'motorPowerW')) },
  P005: { share: ratio(value('F1', 'dutyFraction')), flywheel: J(value('F1', 'flywheelEnergyJ')), inertia: I(value('F1', 'inertiaKgM2')), before: rev(value('F1', 'speedBeforeRadS')), after: rev(value('F1', 'speedAfterRadS')) },
  P007: { flywheel: J(value('F13', 'flywheelEnergyJ')), inertia: I(value('F13', 'inertiaKgM2')) },
  P009: { after: rev(value('F5', 'speedAfterRadS')), recharge: sec(value('F5', 'rechargeTimeS')), rate: count(3600 * value('F5', 'fastestSteadyRatePerS')) },
  P011: { held: J(value('F3', 'energyHeldJ')), stall: deg(value('F3', 'stallAngleRad')), smallest: I(value('F3', 'smallestInertiaKgM2')), short: J(value('F4', 'shortfallJ')) },
  P002: { force: kN(value('F9', 'largestForceN')), energy: J(value('F9', 'energyPerOperationJ')) },
  P004: { power: W(value('F11', 'motorPowerW')) },
  P006: { share: ratio(value('F12', 'dutyFraction')), motor: J(value('F12', 'motorEnergyDuringOperationJ')), flywheel: J(value('F12', 'flywheelEnergyJ')), inertia: I(value('F12', 'inertiaKgM2')),
    before: rev(value('F12', 'speedBeforeRadS')), after: rev(value('F12', 'speedAfterRadS')) },
  P008: { power: W(value('F14', 'motorPowerW')), flywheel: J(value('F14', 'flywheelEnergyJ')), inertia: I(value('F14', 'inertiaKgM2')) },
  P010: { flywheel: J(value('F15', 'flywheelEnergyJ')), after: rev(value('F15', 'speedAfterRadS')), recharge: sec(value('F15', 'rechargeTimeS')), rate: count(3600 * value('F15', 'fastestSteadyRatePerS')) },
  P012: { held: J(value('F16', 'energyHeldJ')), stall: deg(value('F16', 'stallAngleRad')), smallest: I(value('F16', 'smallestInertiaKgM2')) },
  P101: { energy: J(value('F17', 'energyPerOperationJ')) },
  P102: { power: W(value('F18', 'motorPowerW')) },
  P103: { motor: J(value('F19', 'motorEnergyDuringOperationJ')), flywheel: J(value('F19', 'flywheelEnergyJ')) },
  P104: { inertia: I(value('F20', 'inertiaKgM2')) },
  P105: { factor: ratio(value('F21', 'energyRatio')) },
  P106: { after: rev(value('F22', 'speedAfterRadS')), recharge: sec(value('F22', 'rechargeTimeS')) },
  P107: { held: J(value('F23', 'energyHeldJ')), stall: deg(value('F23', 'stallAngleRad')), smallest: I(value('F23', 'smallestInertiaKgM2')), short: J(value('F30', 'shortfallJ')) },
  P108: { motor: J(value('F24', 'motorEnergyDuringOperationJ')) },
};
/** The values the named slips must have. */
const SLIPS: Readonly<Record<string, readonly number[]>> = {
  'P002.force': [own('p002SlipRadius'), own('p002SlipFace')], 'P002.energy': [own('p002SlipNoHalf')],
  'P004.power': [own('p004SlipTimesRate'), own('p004SlipByRate')],
  'P006.share': [own('p006SlipShare')], 'P006.motor': [own('p006SlipMotor')], 'P006.flywheel': [own('p006SlipFlywheel')],
  'P006.inertia': [own('p006SlipWholeEnergy'), own('p006SlipHalfBand'), own('p006SlipRevMin')], 'P006.before': [own('p006SlipBefore')], 'P006.after': [own('p006SlipAfter')],
  'P008.power': [own('p008SlipTimesRate')], 'P008.flywheel': [3000], 'P008.inertia': [own('p008SlipWholeInertia'), own('p008SlipRevMin')],
  'P010.flywheel': [5000], 'P010.after': [own('p010SlipSpeed')], 'P010.recharge': [own('p010SlipRefill')], 'P010.rate': [own('p010SlipRate')],
  'P012.held': [own('p012SlipNoHalf')], 'P012.stall': [own('p012SlipPunchOnly')], 'P012.smallest': [own('p012SlipWholeEnergy')],
  'P101.energy': [value('F17', 'slipWithoutHalfJ'), own('p101SlipRadius')],
  'P102.power': [own('p102SlipTimesRate'), own('p102SlipByRate')],
  'P103.motor': [0], 'P103.flywheel': [1800],
  'P104.inertia': [own('p104SlipWholeEnergy'), own('p104SlipHalfBand')],
  'P105.factor': [own('p105SlipRatio'), own('p105SlipCube')],
  'P106.after': [own('p106SlipSpeed')], 'P106.recharge': [own('p106SlipRefill')],
  'P107.stall': [own('p107SlipPunchOnly')], 'P107.smallest': [own('p107SlipWholeEnergy')], 'P107.short': [1000],
  'P108.motor': [own('p108SlipShafts'), 1800],
};

/** Angles and speeds of the reference are sums turned to radians: the same number up to rounding. */
const rounded = (x: unknown): unknown => (typeof x === 'number' ? Number(x.toPrecision(12)) : Array.isArray(x) ? x.map(rounded) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, rounded(v)])) : x);

describe('the problems use the cases of the reference', () => {
  it.each(Object.keys(CASES) as CaseId[])('%s', (id) => {
    const source = fixture(SOURCE[id]).inputs, mine = CASES[id] as unknown as Record<string, unknown>;
    // Every entry the fixture gives to the model is given alike; an entry it leaves out may be any the run needs.
    const op = (mine.operation ?? {}) as Record<string, unknown>;
    if (source.kind === 'punch') {
      for (const [k, v] of Object.entries(source)) if (k !== 'strokeM' || id !== 'P101') expect(rounded(op[k]), k).toEqual(rounded(v));
      return;
    }
    if (source.operation) expect(rounded(op)).toEqual(rounded(source.operation));
    else expect(rounded(op.energyPerOperationJ)).toEqual(rounded(source.energyPerOperationJ));
    for (const k of ['cycleTimeS', 'motor', 'flywheelTurnsPerCycle', 'speed', 'inertiaKgM2', 'pulseShape'] as const) {
      if (mine[k] === undefined || source[k] === undefined) continue;
      expect(rounded(mine[k]), k).toEqual(rounded(source[k]));
    }
  });
});

describe('answers and tolerances', () => {
  it('has an expected value for every number field', () => {
    const asked = all.map((p) => [p.id.slice(4), p.fields.filter((f) => f.kind === 'number').map((f) => f.id)] as const).filter(([, fields]) => fields.length);
    expect(Object.fromEntries(asked)).toEqual(Object.fromEntries(Object.entries(WANT).map(([id, w]) => [id, Object.keys(w)])));
  });
  it.each(Object.entries(WANT).flatMap(([p, fields]) => Object.entries(fields).map(([f, w]) => [p, f, w] as const)))('%s %s', (p, f, [want, atol]) => {
    const field = byId(p).fields.find((x) => x.id === f) as NumberField;
    expect(field.expected).toBeCloseTo(want, 6);
    expect(field.abs).toBeCloseTo(atol + 0.005 * Math.abs(want), 6);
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
    expect(value('F3', 'energyHeldJ')).toBeLessThan(value('F3', 'energyNeededJ'));
    expect(chosen('P011', 'finishes')).toBe('no');
    expect(value('F4', 'shortfallJ')).toBeGreaterThan(0);
    expect(chosen('P011', 'keeps')).toBe('no');
    expect(value('F23', 'energyHeldJ')).toBeLessThan(value('F23', 'energyNeededJ'));
    expect(chosen('P107', 'finishes')).toBe('no, because it holds less than the punch takes from it');
    expect(value('F24', 'dutyFraction')).toBeCloseTo(36 / 360, 9);
    expect(chosen('P108', 'error')).toBe('the crank angle and the flywheel angle are on different shafts');
  });
});

// ---- Every number printed in a text must be a number of the reference, to the printed places.
/** The numbers of a fixture and, in the units of the page, of each value: degrees, rev/min, per cent, millimetres, kilonewtons, megapascals. */
function collect(x: unknown, key: string, unit: string, into: number[]): void {
  if (typeof x === 'number') {
    into.push(x);
    if (unit === 'rad' || /Rad$/.test(key)) into.push(x / DEG);
    if (unit === 'rad/s' || /RadS$/.test(key)) into.push(x / RPM);
    if (/Share|share|[Cc]oefficient|Fraction/.test(key)) into.push(100 * x);
    if (unit === 'm' || /M$/.test(key)) into.push(1000 * x);
    if (unit === 'm2') into.push(1e6 * x);
    if (unit === 'N' || /N$/.test(key)) into.push(x / 1000);
    if (unit === 'W' || /W$/.test(key)) into.push(x / 1000);
    if (unit === 'Pa' || /Pa$/.test(key)) into.push(x / 1e6);
    if (unit === '1/s' || /PerS$/.test(key)) into.push(60 * x, 3600 * x);
    if (unit === 'J' || /J$/.test(key)) into.push(x / 1000);
    return;
  }
  if (!x || typeof x !== 'object') return;
  const held = x as { value?: unknown; unit?: string };
  if (held.value !== undefined) { collect(held.value, key, held.unit ?? unit, into); return; }
  for (const [k, v] of Object.entries(x)) if (k !== 'tolerance' && k !== 'line') collect(v, Array.isArray(x) ? key : k, unit, into);
}
const poolOf = (ids: readonly string[], keys: readonly RegExp[] = [], more: readonly number[] = []): number[] => {
  const pool: number[] = [...more];
  for (const id of ids) { collect(fixture(id).inputs, '', '', pool); collect(fixture(id).expected, '', '', pool); }
  for (const [key, w] of Object.entries(written)) if (keys.some((k) => k.test(key))) collect(w, key, '', pool);
  return pool;
};
/** Counts and plain angles. */
const CONSTANTS = [0, 0.5, 1, 2, 3, 4, 90, 180, 360];
function strangers(text: string, pool: readonly number[]): string[] {
  return [...text.matchAll(/(?<![\w.])(−)?(\d+(?:\.(\d+))?)/g)].filter((m) => {
    const n = Number(m[2]), places = m[3]?.length ?? 0, room = 0.5 * 10 ** -places + 1e-9;
    if (CONSTANTS.includes(n)) return false;
    // A whole number of a thousand or more that ends in 0 may be a value rounded to tens, as 3770 J is.
    const figures = !m[3] && n >= 1000 && n % 10 === 0 ? 5 + 1e-9 : room;
    return !pool.some((v) => Math.abs(Math.abs(v) - n) <= figures);
  }).map((m) => m[0]);
}
const strings = (x: unknown, skip = /^(id|kind|lo|to|figure|topicId|objective)$/): string[] =>
  typeof x === 'string' ? [x] : x && typeof x === 'object' ? Object.entries(x).filter(([k]) => !skip.test(k)).flatMap(([, v]) => strings(v, skip)) : [];
/** A problem's words: prompt, given, labels, options, steps, explanation, feedback and hints. Accepted values are checked above. */
const words = (p: GearProblem) => [p.prompt, ...(p.given ?? []), ...p.fields.flatMap((f) => [f.label, ...(f.kind === 'choice' ? f.options : [])]), ...strings(p.methods), p.explanation, ...strings(p.hint),
  ...strings(HINTS[p.id]), ...Object.values(p.advice ?? {}).flatMap((a) => ('slips' in a ? [a.otherwise, ...a.slips.map((s) => s.says)] : [...a]))];

/** The fixtures each problem's words may quote, and the numbers its statement gives that no fixture holds. */
const PROBLEM: Readonly<Record<string, { readonly ids: readonly string[]; readonly given?: readonly number[] }>> = {
  P001: { ids: ['F1'], given: [20, 12, 300, 3, 8, 0.02, 0.012] },
  P002: { ids: ['F9'], given: [25, 10, 350, 3.5, 8, 0.025, 0.01] },
  P003: { ids: ['F10'], given: [24, 2.5, 2500, 60] },
  P004: { ids: ['F11'], given: [20, 60] },
  P005: { ids: ['F1'], given: [20, 12, 100, 30, 9, 270, 10, 0.1, 1.05, 0.95, 200, 27] },
  P006: { ids: ['F12', 'F9'], given: [25, 10, 80, 20, 15, 300, 8, 0.08, 4, 5, 160] },
  P007: { ids: ['F13'], given: [1000, 2500, 2.5, 0.6, 240, 216, 228, 24] },
  P008: { ids: ['F14'], given: [30, 3, 0.4, 300, 285, 3000, 60] },
  P009: { ids: ['F5'], given: [2.2, 2200, 8, 8000, 0.8, 30, 320] },
  P010: { ids: ['F15'], given: [1.5, 1500, 5, 5000, 0.5, 20, 300, 3600] },
  P011: { ids: ['F1', 'F3', 'F4'], given: [30, 9, 270, 500] },
  P012: { ids: ['F16'], given: [300] },
  P101: { ids: ['F17'], given: [16, 8, 10, 400, 0.016, 0.008] },
  P102: { ids: ['F18'], given: [1.2, 1200, 45, 60] },
  P103: { ids: ['F19'], given: [1800, 8, 0.08] },
  P104: { ids: ['F20'], given: [2350, 190, 6, 220, 0.06] },
  P105: { ids: ['F21'], given: [10, 15, 1.5] },
  P106: { ids: ['F22'], given: [1.8, 1800, 6, 6000, 0.6, 25, 280] },
  P107: { ids: ['F23', 'F30'], given: [3.5, 230, 400, 3, 1400, 500, 20, 1000, 1200] },
  P108: { ids: ['F24'], given: [2.5, 0.25, 2, 2000, 9, 36, 3240, 22.2, 0.1, 324] },
};
const problemPool = (p: string) => poolOf(PROBLEM[p]!.ids, [new RegExp(`^(${p.toLowerCase()}|shared)`)], PROBLEM[p]!.given);
/** The lesson pages, figures and activities speak of the concept examples and of the activities' cases. */
const LESSON_POOL = poolOf(['F1', 'F2', 'F3', 'F4', 'F8', 'F9', 'F25'], [/^shared/, /^slowdown/], [
  // Given values of the concept examples, quick checks and activities, and the estimate of the time.
  5, 8, 9, 10, 12, 16, 20, 27, 30, 45, 100, 270, 300, 600, 900, 1000, 1200, 0.27, 27,
  metadata.estimatedMinutes, 500, 0.075, 0.113, 0.038, 5.6, 2.3, 94, 146,
  value('F8', 'endingAtDeadCentre.share'),
]);

describe('every printed number is a number of the reference', () => {
  it.each(all.map((p) => [p.id, p] as const))('%s', (id, p) => { for (const text of words(p)) expect(strangers(text, problemPool(id.slice(4))), text).toEqual([]); });
  it('the Overview, Concepts and Recap', () => { for (const text of strings(lesson)) expect(strangers(text, LESSON_POOL), text).toEqual([]); });
  it('the figure captions', () => {
    for (const [key, f] of Object.entries(FIGURES)) for (const text of [f.title.replace(/^Figures? [\d and]+/, 'Figure'), f.text]) expect(strangers(text, LESSON_POOL), `${key}: ${text}`).toEqual([]);
  });
  it('the words of the activities', () => { for (const text of strings(ACTIVITIES)) expect(strangers(text, LESSON_POOL), text).toEqual([]); });
  it('quotes the reference for what the model does not compute', () => {
    expect(REFERENCE_ASSUMPTIONS.crankShareAtBottom).toBeCloseTo(value('F8', 'endingAtDeadCentre.share'), 3);
    expect(REFERENCE_ASSUMPTIONS.crankShareAtMidStroke).toBeCloseTo(value('F8', 'centredOnMidStroke.share'), 3);
    expect(REFERENCE_ASSUMPTIONS.flywheelShareLessAtBottom).toBeCloseTo(1 - value('F8', 'endingAtDeadCentre.flywheelEnergyJ') / value('F8', 'uniformSpeed.flywheelEnergyJ'), 3);
    expect(REFERENCE_ASSUMPTIONS.flywheelShareMoreAtMidStroke).toBeCloseTo(value('F8', 'centredOnMidStroke.flywheelEnergyJ') / value('F8', 'uniformSpeed.flywheelEnergyJ') - 1, 3);
    expect(REFERENCE_ASSUMPTIONS.fallingForceStallDeg).toBeCloseTo(own('fallingForceStallDeg'), 0);
  });
  it('prints the energy of a punch as the product of its printed force and travel, in kilojoules and then joules', () => {
    for (const id of ['P001', 'P002', 'P101']) {
      const line = byId(id).methods![0]!.steps.find((s) => s.includes('½ ×'))!;
      const m = line.match(/½ × ([\d.]+) kN × ([\d.]+) m = ([\d.]+) kJ = ([\d.]+) J\.$/)!;
      expect(m, line).not.toBeNull();
      const [kN, metres, kJ, J] = m.slice(1).map(Number) as [number, number, number, number];
      expect(Math.abs(0.5 * kN * metres - kJ), line).toBeLessThanOrEqual(0.5 * 10 ** -(m[3]!.split('.')[1]!.length));
      expect(kJ * 1000).toBeCloseTo(J, 6);
    }
  });
  it('writes a subscript as a subscript wherever there is one', () => {
    const texts = [...strings(lesson), ...strings(FIGURES), ...strings(ACTIVITIES), ...all.flatMap(words)];
    for (const text of texts) expect(text).not.toMatch(/F_max|t_op|C_s|T_m|T_p|ω_max|ω_min/);
    expect(texts.join(' ')).toContain('Fₘₐₓ = τ π d t');
  });
  it('the check would see a wrong figure', () => {
    expect(strangers('F = 226.2 kN and E = 1358 J', problemPool('P001'))).toEqual(['1358']);
    expect(strangers('I = 15.96 kg·m², speed 283.6 rev/min', problemPool('P005'))).toEqual(['283.6']);
    expect(strangers('The angle is 146.8°', problemPool('P011'))).toEqual(['146.8']);
  });
});

describe('questions and feedback', () => {
  it('has the worked examples, the practice problems and the questions in the order of the objectives', () => {
    expect(worked.map((p) => p.id.slice(4))).toEqual(['P001', 'P003', 'P005', 'P007', 'P009', 'P011']);
    expect(practice.map((p) => p.id.slice(4))).toEqual(['P002', 'P004', 'P006', 'P008', 'P010', 'P012']);
    expect(items.map((p) => p.id.slice(4))).toEqual(['P101', 'P102', 'P103', 'P104', 'P105', 'P106', 'P107', 'P108']);
    expect(items.map((p) => p.lo)).toEqual(['LO1', 'LO2', 'LO2', 'LO3', 'LO1', 'LO4', 'LO4', 'LO3']);
    expect(new Set(all.map((p) => p.id)).size).toBe(all.length);
    for (const p of all) if (p.figure) expect(FIGURES).toHaveProperty(p.figure);
    for (const p of worked) expect(p.methods![0]!.steps.length).toBeGreaterThan(2);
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
  it('each concept check has one reply for each option, and only the right one says so', () => {
    for (const c of lesson.concepts) {
      expect(c.check!.replies).toHaveLength(c.check!.options.length);
      c.check!.replies.forEach((r, k) => expect(r.startsWith('Right.'), r).toBe(k === c.check!.answer));
      if (c.figure) expect(FIGURES).toHaveProperty(c.figure);
    }
    expect(lesson.concepts).toHaveLength(6);
    expect(FIGURES).toHaveProperty(lesson.overview.figure);
  });
  it('leaves the answer to the opening guess off the Overview and gives it in the Concepts', () => {
    const overview = [lesson.overview.question, ...lesson.overview.paragraphs].join(' ');
    expect(overview).not.toMatch(/does the punching|gives it out|stores (its|the motor)|steady power/);
    expect(overview).toContain('How can a small motor drive a press that needs such a large force?');
    expect(lesson.concepts.find((c) => c.id === 'flywheel')!.body.join(' ')).toContain('The flywheel does the punching.');
  });
  it('asks for recall of every objective and ends the scope line with the draft notice', () => {
    expect(lesson.recap.recall.map((r) => r.objective)).toEqual(metadata.objectives.map((o) => o.id));
    expect(lesson.scope.endsWith('Draft content, faculty review pending.')).toBe(true);
    expect(lesson.topicId).toBe(metadata.id);
  });
});

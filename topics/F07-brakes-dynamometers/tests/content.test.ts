// F07 written sections against draft/fixtures.json, which the Python reference writes without the model: the givens, every answer and
// slip, every number printed in the text, the printed arithmetic, and the rules for questions and feedback.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { adviceFor } from '../../../src/shared/gears/lesson';
import type { GearProblem } from '../../../src/shared/gears/lesson';
import { markAll } from '../../../src/shared/learning/grade';
import type { NumberField } from '../../../src/shared/learning/grade';
import file from '../draft/fixtures.json';
import { ASSESSMENT_NOTE, CASES, FIGURE_CASES, HINTS, RULE, SOLVE_NOTE, TRY_IN_LAB, items, practice, worked } from '../content';
import { ACTIVITIES } from '../activities';
import { FIGURES, lesson } from '../lesson';
import { metadata } from '../topic';

type Case = { inputs: Record<string, unknown>; expected: Record<string, unknown>; name?: string; tolerance: Record<string, unknown> };
type Fixture = Case & { id: string; cases?: Case[]; learnerAnswer?: { value: number }; normalForceRatioCcwToCw?: number };
const fixtures = file.fixtures as unknown as Fixture[], written = file.written as unknown as Record<string, { value: number | number[] }>;
const fixture = (id: string) => fixtures.find((c) => c.id === 'F07-' + id)!;
const casesOf = (id: string): Case[] => fixture(id).cases ?? [fixture(id)];
/** The case of a fixture whose inputs hold these values. */
const caseWhere = (id: string, where: Record<string, unknown> = {}): Case => {
  const c = casesOf(id).find((x) => Object.entries(where).every(([k, v]) => x.inputs[k] === v));
  if (!c) throw new Error(`${id} has no case ${JSON.stringify(where)}`);
  return c;
};
const out = (id: string, key: string, where: Record<string, unknown> = {}): number => {
  const v = caseWhere(id, where).expected[key];
  if (typeof v !== 'number') throw new Error(`${id} has no ${key}`);
  return v;
};
const text = (key: string): number => { const v = written[key]?.value; if (typeof v !== 'number') throw new Error('no written number ' + key); return v; };
/** A case of the answer rule: the value the text prints or the slip it names, and the reference answer it is compared with. */
const rule = (name: string) => caseWhere('F36', {}).inputs && (casesOf('F36').find((c) => c.name === name)!.inputs as { quantity: keyof typeof RULE; expected: number; answer: number });

const all = [...worked, ...practice, ...items], byId = (id: string) => all.find((p) => p.id === 'F07-' + id)!;
const answers = (p: GearProblem) => p.fields.map((f) => (f.kind === 'choice' ? String(f.answer) : f.expected.toFixed(f.decimals)));
const RPM = Math.PI / 30, DEG = Math.PI / 180;
const ccw = { drumSense: 'ccw' }, cw = { drumSense: 'cw' };

describe('the givens are those of the reference', () => {
  const block = (g: { F?: number; M?: number; a: number; b: number; r: number; mu: number; rpm?: number }, c: number, inputs: Record<string, unknown>) => {
    if (g.F !== undefined) expect(inputs.pullN).toBe(g.F);
    if (g.M !== undefined) expect(inputs.targetTorqueNm).toBe(g.M);
    for (const [key, want] of [['leverArmM', g.a / 1000], ['blockArmM', g.b / 1000], ['faceHeightM', c / 1000], ['drumRadiusM', g.r / 1000], ['mu', g.mu]] as const) expect(inputs[key], key).toBeCloseTo(want, 12);
    if (g.rpm !== undefined) expect(inputs.drumSpeedRadS).toBeCloseTo(g.rpm * RPM, 10);
  };
  const band = (g: { F?: number; M?: number; a: number; b: number; r: number; mu: number; wrap: number; rpm?: number }, inputs: Record<string, unknown>) => {
    if (g.F !== undefined) expect(inputs.pullN).toBe(g.F);
    if (g.M !== undefined) expect(inputs.targetTorqueNm).toBe(g.M);
    for (const [key, want] of [['leverArmM', g.a / 1000], ['bandArmM', g.b / 1000], ['drumRadiusM', g.r / 1000], ['mu', g.mu], ['wrapRad', g.wrap * DEG]] as const) expect(inputs[key], key).toBeCloseTo(want, 12);
    if (g.rpm !== undefined) expect(inputs.drumSpeedRadS).toBeCloseTo(g.rpm * RPM, 10);
  };
  const rope = (g: { W: number; S: number; D: number; d: number; rpm: number; turns?: number }, inputs: Record<string, unknown>) => {
    expect([inputs.deadWeightN, inputs.springReadingN]).toEqual([g.W, g.S]);
    expect(inputs.drumDiameterM).toBeCloseTo(g.D, 12); expect(inputs.ropeDiameterM).toBeCloseTo(g.d / 1000, 12);
    expect(inputs.drumSpeedRadS).toBeCloseTo(g.rpm * RPM, 10);
    if (g.turns !== undefined) expect(inputs.ropeTurns).toBe(g.turns);
  };
  it('block brakes', () => {
    block(CASES.P001, CASES.P001.c, fixture('F1').inputs);
    block(CASES.P004, CASES.P004.c, caseWhere('F12', ccw).inputs);
    block(CASES.P007, CASES.P007.c, casesOf('F15')[0]!.inputs);
    block(CASES.P007, CASES.P007.lowered, casesOf('F15')[2]!.inputs);
    block({ ...CASES.P007, mu: CASES.P007.newMu }, CASES.P007.lowered, casesOf('F15')[4]!.inputs);
    block(CASES.P101, CASES.P101.c, fixture('F16').inputs);
    block(CASES.P102, CASES.P102.c, caseWhere('F17', ccw).inputs);
    block(CASES.P103, CASES.P103.c, casesOf('F18')[0]!.inputs);
    block({ ...CASES.P103, mu: CASES.P103.newMu }, CASES.P103.c, casesOf('F18')[2]!.inputs);
    block(CASES.P104, -CASES.P104.below, caseWhere('F19', ccw).inputs);
  });
  it('band brakes', () => {
    band(CASES.P002, fixture('F6').inputs);
    expect(caseWhere('F8', cw).inputs.targetTorqueNm).toBe(CASES.P002.wanted);
    band(CASES.P005, caseWhere('F13', cw).inputs);
    band(CASES.P105, fixture('F20').inputs);
    band(CASES.P106, caseWhere('F21', cw).inputs);
  });
  it('rope brakes', () => {
    rope(CASES.P003, caseWhere('F10', { ropeTurns: CASES.P003.turns }).inputs);
    rope(CASES.P006, fixture('F14').inputs);
    rope(CASES.P107, fixture('F22').inputs);
    rope(CASES.P108, fixture('F23').inputs);
  });
});

/** Which value of the reference each number field asks for, in the unit of its box. */
type Want = readonly [number, keyof typeof RULE | 'watts'];
const force = (v: number): Want => [v, 'force'], torque = (v: number): Want => [v, 'torque'], power = (watts: number): Want => [watts / 1000, 'power'];
const length = (metres: number): Want => [Math.abs(metres) * 1000, 'length'];
const WANT: Readonly<Record<string, Readonly<Record<string, Want>>>> = {
  P001: {
    normalCcw: force(out('F1', 'normalForceN')), torqueCcw: torque(out('F1', 'brakingTorqueNm')), normalCw: force(out('F2', 'normalForceN')), torqueCw: torque(out('F2', 'brakingTorqueNm')),
    height: length(out('F1', 'selfLockHeightM')), heatCcw: [out('F1', 'heatRateW'), 'watts'], heatCw: [out('F2', 'heatRateW'), 'watts'],
  },
  P002: {
    tightCw: force(out('F6', 'tightTensionN')), slackCw: force(out('F6', 'slackTensionN')), torqueCw: torque(out('F6', 'brakingTorqueNm')),
    tightCcw: force(out('F7', 'tightTensionN')), slackCcw: force(out('F7', 'slackTensionN')), torqueCcw: torque(out('F7', 'brakingTorqueNm')),
    pullCw: force(out('F8', 'pullN', cw)), pullCcw: force(out('F8', 'pullN', ccw)), heatCw: power(out('F6', 'heatRateW')), heatCcw: power(out('F7', 'heatRateW')),
  },
  P003: {
    torque: torque(out('F10', 'brakingTorqueNm', { ropeTurns: 1.5 })), power: power(out('F10', 'heatRateW', { ropeTurns: 1.5 })),
    thin: power(out('F10', 'heatRateThinW', { ropeTurns: 1.5 })), mu: [out('F10', 'inferredMu', { ropeTurns: 1.5 }), 'coefficient'],
  },
  P004: { normal: force(out('F12', 'normalForceN', ccw)), pullCcw: force(out('F12', 'pullN', ccw)), pullCw: force(out('F12', 'pullN', cw)) },
  P005: { tight: force(out('F13', 'tightTensionN', cw)), slack: force(out('F13', 'slackTensionN', cw)), pullPin: force(out('F13', 'pullN', cw)), pullLever: force(out('F13', 'pullN', ccw)) },
  P006: { torque: torque(out('F14', 'brakingTorqueNm')), power: power(out('F14', 'heatRateW')), thin: power(out('F14', 'heatRateThinW')), mu: [out('F14', 'inferredMu'), 'coefficient'] },
  P007: {
    normalCcw: force(casesOf('F15')[0]!.expected.normalForceN as number), torqueCcw: torque(casesOf('F15')[0]!.expected.brakingTorqueNm as number),
    normalCw: force(casesOf('F15')[1]!.expected.normalForceN as number), torqueCw: torque(casesOf('F15')[1]!.expected.brakingTorqueNm as number),
    height: length(casesOf('F15')[0]!.expected.selfLockHeightM as number), mu: [casesOf('F15')[0]!.expected.selfLockMu as number, 'coefficient'],
    torqueLow: torque(casesOf('F15')[2]!.expected.brakingTorqueNm as number), times: [casesOf('F15')[2]!.expected.selfEnergisingFactor as number, 'ratio'],
  },
  P101: { normal: force(out('F16', 'normalForceN')), torque: torque(out('F16', 'brakingTorqueNm')), heat: power(out('F16', 'heatRateW')) },
  P102: { pullCcw: force(out('F17', 'pullN', ccw)), pullCw: force(out('F17', 'pullN', cw)) },
  P103: { times: [fixture('F18').normalForceRatioCcwToCw!, 'ratio'], height: length(casesOf('F18')[0]!.expected.selfLockHeightM as number), torque: torque(casesOf('F18')[2]!.expected.brakingTorqueNm as number) },
  P104: { torqueCw: torque(out('F19', 'brakingTorqueNm', cw)), torqueCcw: torque(out('F19', 'brakingTorqueNm', ccw)), height: [fixture('F19').learnerAnswer!.value, 'length'] },
  P105: { tight: force(out('F20', 'tightTensionN')), slack: force(out('F20', 'slackTensionN')), torque: torque(out('F20', 'brakingTorqueNm')) },
  P106: { pullSlack: force(out('F21', 'pullN', cw)), pullTight: force(out('F21', 'pullN', ccw)) },
  P107: { torque: torque(out('F22', 'brakingTorqueNm')), power: power(out('F22', 'heatRateW')) },
  P108: { mu: [out('F23', 'inferredMu'), 'coefficient'], power: power(out('F23', 'heatRateW')) },
};
/** The value each named slip must have. */
const slip = (name: string) => rule(name).answer, right = (name: string) => rule(name).expected;
const SLIPS: Readonly<Record<string, readonly number[]>> = {
  'P004.pullCcw': [slip('P004 slip, the two pulls swapped')], 'P004.pullCw': [right('P004 slip, the two pulls swapped')],
  'P005.pullPin': [slip('P005 slip, the two pulls swapped')], 'P005.pullLever': [right('P005 slip, the two pulls swapped')],
  'P006.power': [slip('P006 slip, diameter in place of radius')], 'P006.thin': [text('p006SlipDiameterThinKW')], 'P006.mu': [slip('P006 slip, turns in place of radians')],
  'P101.normal': [slip('P101 slip, friction taken as helping (force)')], 'P101.torque': [slip('P101 slip, friction taken as helping (torque)')],
  'P102.pullCcw': [slip('P102 slip, clockwise pull for the ccw drum'), slip("P102 slip, friction's moment left out")], 'P102.pullCw': [slip("P102 slip, friction's moment left out")],
  'P103.times': [slip('P103 slip, compared with a level face')],
  'P104.torqueCw': [slip('P104 slip, ccw torque given for cw')], 'P104.torqueCcw': [slip('P104 slip, cw torque given for ccw')],
  'P105.tight': [slip('P105 slip, degrees in the exponent (tight tension)')], 'P105.torque': [slip('P105 slip, lever end taken as tight')],
  'P106.pullSlack': [slip('P106 slip, the two ends swapped')], 'P106.pullTight': [right('P106 slip, the two ends swapped')],
  'P107.power': [slip('P107 slip, rope thickness left out'), slip('P107 slip, W in place of W - S'), slip('P107 slip, diameter in place of radius')],
  'P108.mu': [slip('P108 slip, turns in place of radians'), slip('P108 slip, one turn in place of two')],
};
/** Every case of the answer rule, and the box it is typed into. */
const TYPED: Readonly<Record<string, readonly [string, string]>> = {
  'P101 torque printed': ['P101', 'torque'], 'P101 slip, friction taken as helping (torque)': ['P101', 'torque'], 'P101 heat rate printed': ['P101', 'heat'],
  'P102 pull printed': ['P102', 'pullCcw'], 'P102 slip, clockwise pull for the ccw drum': ['P102', 'pullCcw'], "P102 slip, friction's moment left out": ['P102', 'pullCcw'],
  'P103 normal-force ratio printed': ['P103', 'times'], 'P103 self-grip height printed': ['P103', 'height'],
  'P104 cw torque printed': ['P104', 'torqueCw'], 'P104 slip, ccw torque given for cw': ['P104', 'torqueCw'],
  'P105 torque printed': ['P105', 'torque'], 'P105 slip, lever end taken as tight': ['P105', 'torque'],
  'P106 pull, slack end on lever, two decimals': ['P106', 'pullSlack'], 'P106 slip, the two ends swapped': ['P106', 'pullSlack'],
  'P107 power printed': ['P107', 'power'], 'P107 slip, rope thickness left out': ['P107', 'power'], 'P107 slip, W in place of W - S': ['P107', 'power'],
  'P108 mu printed': ['P108', 'mu'], 'P108 slip, one turn in place of two': ['P108', 'mu'], 'P108 power printed': ['P108', 'power'],
  'P106 pull, slack end on lever, one decimal': ['P106', 'pullSlack'], 'P101 slip, friction taken as helping (force)': ['P101', 'normal'],
  'P103 slip, compared with a level face': ['P103', 'times'], 'P104 slip, cw torque given for ccw': ['P104', 'torqueCcw'], 'P104 distance printed': ['P104', 'height'],
  'P105 slip, degrees in the exponent (tight tension)': ['P105', 'tight'], 'P107 slip, diameter in place of radius': ['P107', 'power'],
  'P108 slip, turns in place of radians': ['P108', 'mu'], 'P004 slip, the two pulls swapped': ['P004', 'pullCcw'], 'P005 slip, the two pulls swapped': ['P005', 'pullPin'],
  'P006 slip, diameter in place of radius': ['P006', 'power'], 'P006 slip, turns in place of radians': ['P006', 'mu'],
};

describe('answers and tolerances', () => {
  it('has an expected value for every number field', () => {
    expect(Object.keys(WANT).map((k) => 'F07-' + k).sort()).toEqual(all.map((p) => p.id).sort());
    for (const p of all) expect(p.fields.filter((f) => f.kind === 'number').map((f) => f.id).sort(), p.id).toEqual(Object.keys(WANT[p.id.slice(4)]!).sort());
  });
  it('the rule of each kind of quantity is that of the reference', () => {
    for (const c of casesOf('F36')) expect([c.tolerance.atol, c.tolerance.rtol], c.name).toEqual([...RULE[(c.inputs as { quantity: keyof typeof RULE }).quantity]]);
  });
  it.each(Object.entries(WANT).flatMap(([p, fields]) => Object.entries(fields).map(([f, w]) => [p, f, w] as const)))('%s %s', (p, f, [want, kind]) => {
    const field = byId(p).fields.find((x) => x.id === f) as NumberField;
    expect(field.expected / want).toBeCloseTo(1, 9);
    // atol plus rtol of the answer, neither looser nor tighter; a worked example's watts are shown, never typed
    if (kind !== 'watts') expect(field.abs).toBeCloseTo(RULE[kind][0] + RULE[kind][1] * Math.abs(want), 9);
    expect(Math.abs(Number(field.expected.toFixed(field.decimals)) - want)).toBeLessThanOrEqual(field.abs!);
  });
  it('the units of the boxes are N, N·m, kW and mm', () => {
    const unit: Record<string, string> = { force: 'N', torque: 'N·m', power: 'kW', length: 'mm', ratio: '', coefficient: '', watts: 'W' };
    for (const [p, fields] of Object.entries(WANT)) for (const [f, [, kind]] of Object.entries(fields)) expect((byId(p).fields.find((x) => x.id === f) as NumberField).unit, `${p} ${f}`).toBe(unit[kind]);
  });
  it('the choices are those of the reference', () => {
    const chosen = (p: string, f: string) => { const x = byId(p).fields.find((y) => y.id === f)!; return x.kind === 'choice' ? x.options[x.answer] : undefined; };
    const say: Record<string, string> = { 'toward-pivot': 'toward the pivot', 'away-from-pivot': 'away from the pivot' };
    expect(chosen('P101', 'onBlock')).toBe(say[fixture('F16').expected.frictionOnBlock as string]);
    expect(chosen('P101', 'onDrum')).toBe(say[fixture('F16').expected.frictionOnDrum as string]);
    expect([casesOf('F18')[0]!.expected.frictionRole, casesOf('F18')[1]!.expected.frictionRole, chosen('P103', 'helps')]).toEqual(['helps', 'opposes', 'counter-clockwise']);
    expect([casesOf('F18')[2]!.expected.frictionRole, chosen('P103', 'grips')]).toEqual(['helps', 'No']);
    expect([caseWhere('F19', cw).expected.frictionRole, chosen('P104', 'helps')]).toEqual(['helps', 'clockwise']);
    expect([casesOf('F15')[4]!.expected.frictionRole, chosen('P007', 'lining')]).toEqual(['self-locking', 'grips by itself']);
    expect([fixture('F20').expected.tightEnd, chosen('P105', 'end')]).toEqual(['pin', 'the pin end']);
    expect(chosen('P108', 'direct')).toBe('No');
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
    expect(Object.keys(TYPED).sort()).toEqual(casesOf('F36').map((c) => c.name!).sort());
    for (const c of casesOf('F36')) {
      const [p, f] = TYPED[c.name!]!, q = byId(p), i = q.fields.findIndex((x) => x.id === f);
      const mark = markAll(q.fields.map((_, k) => (k === i ? String((c.inputs as { answer: number }).answer) : answers(q)[k]!)), q.fields).marks[i];
      expect(mark, c.name).toBe(c.expected.accepted ? 'right' : 'wrong');
    }
  });
});

// ---- Every number printed in a text must be a number of the reference case it speaks of, to the printed places.
const poolOf = (ids: readonly string[], keys: readonly RegExp[] = [], more: readonly number[] = []): number[] => {
  const raw: number[] = [...more];
  const walk = (x: unknown) => { if (typeof x === 'number') raw.push(x); else if (x && typeof x === 'object') Object.values(x).forEach(walk); };
  for (const id of ids) for (const c of casesOf(id)) { walk(c.inputs); walk(c.expected); }
  for (const [key, w] of Object.entries(written)) if (keys.some((k) => k.test(key))) walk(w.value);
  // The same quantity in the units of the page: degrees, mm, kW and rev/min.
  return raw.flatMap((v) => [v, v / DEG, v * 1000, v / 1000, v / RPM]);
};
/** Small counts, the constants of the formulas, the numbers of the question's parts and a face level with the pivot. */
const CONSTANTS = [0, 1, 2, 3, 30, 60];
function strangers(line: string, pool: readonly number[]): string[] {
  return [...line.matchAll(/(?<![\w.^])(−)?(\d+(?:\.(\d+))?)/g)].filter((m) => {
    const n = Number(m[2]), places = m[3]?.length ?? 0, room = 0.5 * 10 ** -places + 1e-9;
    if (!m[1] && CONSTANTS.includes(n)) return false;
    return !pool.some((v) => (m[1] ? Math.abs(v + n) <= room || Math.abs(v - n) <= room : Math.abs(Math.abs(v) - n) <= room));
  }).map((m) => m[0]);
}
const strings = (x: unknown, skip = /^(id|kind|lo|to|figure|topicId|objective)$/): string[] =>
  typeof x === 'string' ? [x] : x && typeof x === 'object' ? Object.entries(x).filter(([k]) => !skip.test(k)).flatMap(([, v]) => strings(v, skip)) : [];
/** A problem's words: prompt, labels, options, steps, explanation, feedback, hints and title. */
const words = (p: GearProblem) => [p.prompt, p.slip, ...(p.given ?? []), ...p.fields.flatMap((f) => [f.label, ...(f.kind === 'choice' ? f.options : [])]), ...strings(p.methods), p.explanation, ...strings(p.hint),
  ...strings(HINTS[p.id]), ...strings(TRY_IN_LAB[p.id]), ...Object.values(p.advice ?? {}).flatMap((a) => ('slips' in a ? [a.otherwise, ...a.slips.map((s) => s.says)] : [...a]))];

const PROBLEM: Readonly<Record<string, readonly string[]>> = {
  P001: ['F1', 'F2', 'F3'], P002: ['F6', 'F7', 'F8'], P003: ['F10'], P004: ['F12'], P005: ['F13'], P006: ['F14'], P007: ['F15'],
  P101: ['F16'], P102: ['F17'], P103: ['F18'], P104: ['F19'], P105: ['F20'], P106: ['F21'], P107: ['F22'], P108: ['F23'],
};
const POOLS: Readonly<Record<string, number[]>> = Object.fromEntries(Object.entries(PROBLEM).map(([p, ids]) => [p, poolOf(ids, [new RegExp(`^${p.toLowerCase()}`)])]));
const LESSON_POOL = poolOf(['F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F10'], [/^c\d/]);

describe('every printed number is a number of the reference', () => {
  it.each(all.map((p) => [p.id, p] as const))('%s', (id, p) => { for (const line of words(p)) expect(strangers(line, POOLS[id.slice(4)]!), line).toEqual([]); });
  it('the Overview, Concepts and Recap', () => { for (const line of [...strings(lesson), ...metadata.objectives.map((o) => o.title)]) expect(strangers(line, LESSON_POOL), line).toEqual([]); });
  it('the figure captions and text alternatives', () => {
    for (const [key, f] of Object.entries(FIGURES)) {
      const pool = key in FIGURE_CASES ? POOLS[key.slice(0, 4).toUpperCase()]! : LESSON_POOL;
      for (const line of [f.title, f.text]) expect(strangers(line, pool), `${key}: ${line}`).toEqual([]);
    }
  });
  it('the notes above the problems', () => { for (const line of [ASSESSMENT_NOTE, ...SOLVE_NOTE]) expect(strangers(line, []), line).toEqual([]); });
  it('the check would see a wrong figure', () => {
    expect(strangers('N = 477.8 N and M = 26.76 N·m', POOLS.P001!)).toEqual(['477.8']);
    expect(strangers('a ratio of 2.679', POOLS.P002!)).toEqual(['2.679']);
    expect(strangers('the power is 5.93 kW', POOLS.P003!)).toEqual(['5.93']);
  });
});

// ---- The arithmetic printed in the working is right for the figures it prints. A product is stated in the unit it comes out in (watts,
// never kilowatts straight after the sum), and a change of watts into kilowatts is checked on its own.
function printedSums(line: string): { sum: string; got: number; want: number; places: number }[] {
  const flat = line.replace(/°/g, '').replace(/\*/g, '');
  const changes = [...flat.matchAll(/(\d+(?:\.\d+)?) W = (\d+\.(\d+)) kW/g)]
    .map((m) => ({ sum: m[0], got: Number(m[1]) / 1000, want: Number(m[2]), places: m[3]!.length }));
  // a right-hand side that is itself a product or a fraction is not a result
  return [...changes, ...[...flat.matchAll(/ = (−?\d+(?:\.(\d+))?)(?!\.?\d| ?[×/])/g)].flatMap((m) => {
    const before = flat.slice(0, m.index);
    let left = /(?:[\d.π×/+−() ]|ln|e\^)*$/.exec(before)![0].trim();
    // a bracket straight after a symbol is a product with that symbol, which the figures alone cannot repeat
    if (left.startsWith('(') && /[NT₁₂μ] ?$/.test(before.slice(0, before.length - left.length).trimEnd())) return [];
    // drop what is left of a bracket or a letter that began outside the sum
    const unbalanced = () => left.split('(').length !== left.split(')').length;
    while (left && (unbalanced() || /^(?:[+×/)]|\.(?!\d))/.test(left))) left = left.slice(1).trim();
    if (!/\d.*[×/+−].*|ln|e\^/.test(left)) return [];
    const code = left.replace(/×/g, '*').replace(/−/g, '-').replace(/(\d)π/g, '$1*π').replace(/π/g, 'Math.PI').replace(/ln/g, 'Math.log').replace(/e\^/g, 'Math.exp');
    const got = Function(`"use strict"; return (${code});`)() as number;
    return [{ sum: `${left} = ${m[1]}`, got, want: Number(m[1]!.replace('−', '-')), places: m[2]?.length ?? 0 }];
  })];
}
/** The figures as printed give the result as printed: no more than half a unit of its last place apart. */
const offBy = (s: { got: number; want: number; places: number }) => Math.abs(s.got - s.want) > 0.5 * 10 ** -s.places + 1e-9;

const manuscript = readFileSync(new URL('../draft/content.md', import.meta.url), 'utf8');

describe('printed arithmetic', () => {
  const lines = [...all.flatMap(words), ...strings(lesson)];
  it('is right wherever a sum is printed', () => {
    const sums = lines.flatMap(printedSums);
    expect(sums.length).toBeGreaterThan(50);
    expect(sums.filter(offBy)).toEqual([]);
  });
  it('is right in the manuscript wherever a power is printed', () => {
    const sums = manuscript.split('\n').filter((l) => / k?W\b/.test(l)).flatMap(printedSums);
    expect(sums.length).toBeGreaterThan(8);
    expect(sums.filter(offBy)).toEqual([]);
  });
  it('the check would see a wrong one', () => {
    expect(printedSums('M = 0.35 × 477.9 × 0.160 = 27.76 N·m').filter(offBy)).toHaveLength(1);
    expect(printedSums('P = 222.65 × 26.18 = 5829 W = 5.93 kW').filter(offBy)).toHaveLength(1);
    // watts labelled as kilowatts
    expect(printedSums('P = 222.65 × 26.18 = 5.83 kW').filter(offBy)).toHaveLength(1);
    expect(printedSums('P = 200.3 × 31.42 = 6292 W').filter(offBy)).toHaveLength(1);
    expect(printedSums('μ = ln(11.43) / 9.425 = 0.268').filter(offBy)).toHaveLength(1);
    expect(printedSums('F = 1333.3 × (0.300 − 0.015) / 0.750 = 506.7 and e^(0.25 × 3.927) = 2.669 and 8 − 3 = 5').filter(offBy)).toEqual([]);
  });
});

describe('the words shared with the specification', () => {
  it('lists as objectives the manuscript’s "What you will be able to do", none of which answers the opening guess', () => {
    const block = manuscript.split('**What you will be able to do.**')[1]!.split('**A note')[0]!;
    const bullets = block.split('\n').filter((l) => l.startsWith('- ')).map((l) => l.slice(2).replace(/\.$/, ''));
    const titles = metadata.objectives.map((o) => o.title);
    expect(titles).toEqual(bullets);
    for (const t of titles) expect(t).not.toMatch(/rotation|way the drum turns|drum turns/i);
  });
  it('prints in the manuscript the opening guess of the Overview and the question of each quick check', () => {
    const plain = manuscript.replace(/’/g, "'");
    expect(plain).toContain(lesson.overview.guess.replace(/’/g, "'"));
    expect(manuscript.match(/\*\*Quick check\.\*\*/g)).toHaveLength(lesson.concepts.length);
    // the second check says which layout it means, and the sixth first states that the lever end is slack
    for (const c of lesson.concepts) expect(plain).toContain(c.check!.task.replace(', in the layout drawn', '').replace('The band brake has its lever end slack. ', '').replace(/’/g, "'"));
  });
  it('gives each activity the instruction, guess, steps and line to remember of the manuscript', () => {
    const plain = manuscript.replace(/\*\*/g, '').replace(/’/g, "'");
    const said = (s: string) => expect(plain).toContain(s.replace(/’/g, "'"));
    for (const a of Object.values(ACTIVITIES)) {
      said(`Your task. ${a.instruction}`);
      said(`Guess first. ${a.guess.question} ${a.guess.options.join(' / ').toLowerCase()}.`);
      a.steps.forEach((step, i) => said(`${i + 1}. ${step}`));
      said(`Remember. ${a.remember}`);
    }
  });
});

describe('questions and feedback', () => {
  it('has three worked examples, four practice problems, and two questions for every objective', () => {
    expect(worked.map((p) => p.id.slice(4))).toEqual(['P001', 'P002', 'P003']);
    expect(practice.map((p) => p.id.slice(4))).toEqual(['P004', 'P005', 'P006', 'P007']);
    expect(items.map((p) => p.lo)).toEqual(metadata.objectives.flatMap((o) => [o.id, o.id]));
    expect(new Set(all.map((p) => p.id)).size).toBe(all.length);
    for (const p of worked) expect(FIGURES).toHaveProperty(p.figure!);
    for (const p of all) if (p.figure) { expect(FIGURES).toHaveProperty(p.figure); expect(FIGURE_CASES).toHaveProperty(p.figure); }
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
      for (const s of advice.slips) { const said = reply(String(s.value)); expect(said).toContain(s.says); hidden(said); }
      const other = reply(String(f.expected * 1.7 + 13));
      expect(other).toContain(advice.otherwise);
      hidden(other);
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
  it('asks for recall of every objective and ends the scope line with the draft notice', () => {
    expect(lesson.recap.recall.map((r) => r.objective)).toEqual(metadata.objectives.map((o) => o.id));
    expect(lesson.scope.endsWith('Draft content, faculty review pending.')).toBe(true);
    expect(lesson.topicId).toBe(metadata.id);
    expect(lesson.overview.prior.map((p) => p.label)).toEqual(['Friction and inclined plane', 'Belt tension and power']);
  });
});

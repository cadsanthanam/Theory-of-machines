// D02 written sections against draft/fixtures.json, which the Python reference writes without the model: the curves used,
// every answer and slip, every number printed in the text, and the rules for questions and feedback.
import { describe, expect, it } from 'vitest';
import { adviceFor } from '../../../src/shared/gears/lesson';
import type { GearProblem } from '../../../src/shared/gears/lesson';
import { markAll } from '../../../src/shared/learning/grade';
import type { NumberField } from '../../../src/shared/learning/grade';
import file from '../draft/fixtures.json';
import { CASES, HINTS, items, practice, worked } from '../content';
import type { CaseId } from '../content';
import { ACTIVITIES, FIGURES, lesson } from '../lesson';
import { metadata } from '../topic';

type Fixture = { id: string; inputs: Record<string, unknown>; expected: Record<string, unknown> };
const fixtures = file.fixtures as unknown as Fixture[], written = file.written as Record<string, { value: number }>;
const fixture = (id: string) => fixtures.find((c) => c.id === 'D02-' + id)!;
/** A number of a fixture by path, such as energyMax.valueJ or crossingsRad.1; the wrappers that carry units are looked through. */
function value(id: string, path: string): number {
  let node: unknown = fixture(id).expected;
  for (const step of path.split('.')) {
    const o = node as Record<string, unknown>;
    node = o[step] === undefined && 'value' in o ? (o.value as Record<string, unknown>)[step] : o[step];
  }
  if (node && typeof node === 'object') node = (node as { value: unknown }).value;
  if (typeof node !== 'number') throw new Error(`${id} has no ${path}`);
  return node;
}
const DEG = Math.PI / 180;
const degrees = (id: string, path: string) => value(id, path) / DEG;
const slip = (key: string): number => { const v = written[key]?.value; if (typeof v !== 'number') throw new Error('no written number ' + key); return v; };

const all = [...worked, ...practice, ...items], byId = (id: string) => all.find((p) => p.id === 'D02-' + id)!;
const answers = (p: GearProblem) => p.fields.map((f) => (f.kind === 'choice' ? String(f.answer) : f.expected.toFixed(f.decimals)));

/** Which fixture holds each problem's curve and load. */
const SOURCE: Readonly<Record<CaseId, string>> = {
  P001: 'F3', P002: 'F11', P011: 'F28', P003: 'F2', P004: 'F12', P005: 'F1', P006: 'F13', P007: 'F4', P008: 'F14', P009: 'F7', P010: 'F15',
  P101: 'F16', P102: 'F29', P103: 'F17', P104: 'F18', P105: 'F19', P106: 'F20', P107: 'F21', P108: 'F22',
};
/** Which fixture value each number field asks for: the value, then the absolute and the relative part of its tolerance. */
type Want = readonly [number, number, number];
const energy = (v: number): Want => [v, 0.5, 0.005], torque = (v: number): Want => [v, 0.05, 0.005], ratio = (v: number): Want => [v, 0.0005, 0.005], angle = (v: number): Want => [v, 0.5, 0], exact = (v: number): Want => [v, 0, 0];
const curve = (id: string) => ({ work: energy(value(id, 'workPerCycleJ')), mean: torque(value(id, 'meanTorqueNm')) });
const swing = (id: string) => ({ dE: energy(value(id, 'fluctuationOfEnergyJ')), CE: ratio(value(id, 'coefficientOfFluctuationOfEnergy')) });
const total = (id: string, which: 'highestAfterArea' | 'lowestAfterArea') => exact(value(id, 'runningTotalsMm2.' + value(id, which)));
const WANT: Readonly<Record<string, Record<string, Want>>> = {
  P001: curve('F3'),
  P002: { ...curve('F11'), crossUp: angle(degrees('F11', 'crossingsRad.0')), crossDown: angle(degrees('F11', 'crossingsRad.1')) },
  P011: curve('F28'),
  P003: { highAngle: angle(degrees('F2', 'energyMax.angleRad')), high: energy(value('F2', 'energyMax.valueJ')), lowAngle: angle(degrees('F2', 'energyMin.angleRad')), dE: energy(value('F2', 'fluctuationOfEnergyJ')) },
  P004: { cross: angle(degrees('F12', 'crossingsRad.1')), energy: energy(value('F12', 'energyAtCrossingsJ.1.value')) },
  P005: swing('F1'),
  P006: swing('F13'),
  P007: { dE: energy(value('F4', 'fluctuationOfEnergyJ')) },
  P008: { dE: energy(value('F14', 'fluctuationOfEnergyJ')) },
  P009: { net: energy(value('F7', 'netWorkPerCycleJ')) },
  P010: { net: energy(value('F15', 'netWorkPerCycleJ')) },
  P101: curve('F16'),
  P102: { mean: torque(value('F29', 'meanTorqueNm')) },
  P103: { angle: angle(degrees('F17', 'energyMax.angleRad')), energy: energy(value('F17', 'energyMax.valueJ')) },
  P104: { angle: angle(degrees('F18', 'energyMax.angleRad')) },
  P105: swing('F19'),
  P106: { high: total('F20', 'highestAfterArea'), low: total('F20', 'lowestAfterArea'), dE: energy(value('F20', 'fluctuationOfEnergyJ')) },
  P107: { net: energy(value('F21', 'netWorkPerCycleJ')) },
};
/** The values the named slips must have. */
const SLIPS: Readonly<Record<string, readonly number[]>> = {
  'P002.work': [slip('p002SlipDegrees'), slip('p002SlipAreasAdded')], 'P002.mean': [slip('p002SlipAverage')], 'P002.crossUp': [slip('p002SlipZeroUp')], 'P002.crossDown': [slip('p002SlipZeroDown')],
  'P011.mean': [slip('p011SlipOneTurn'), slip('p011SlipAverage')],
  'P004.cross': [slip('p004SlipSine'), degrees('F12', 'crossingsRad.3')], 'P004.energy': [-value('F12', 'energyAtCrossingsJ.1.value')],
  'P006.dE': [value('F13', 'energyMax.valueJ'), slip('p006SlipSineAlone')], 'P006.CE': [slip('p006SlipOverMean')],
  'P008.dE': [slip('p008SlipDegrees'), slip('p008SlipHighestOnly'), slip('p008SlipPositiveAreas')],
  'P010.net': [-value('F15', 'netWorkPerCycleJ'), value('F15', 'workPerCycleJ')],
  'P101.work': [slip('p101SlipHalfTurn'), slip('p101SlipDegrees')], 'P101.mean': [slip('p101SlipOverPi')],
  'P102.mean': [slip('p102SlipOneTurn'), slip('p102SlipAverage')],
  'P103.angle': [degrees('F17', 'energyMin.angleRad'), slip('p103TorqueMaxDeg')], 'P103.energy': [value('F17', 'energyMin.valueJ')],
  'P104.angle': [90, degrees('F18', 'energyMin.angleRad')],
  'P105.dE': [slip('p105SlipDegrees'), slip('p105SlipHalfTurn')], 'P105.CE': [slip('p105SlipOverMean')],
  'P106.dE': [slip('p106SlipDegrees'), value('F20', 'fluctuationMm2'), slip('p106SlipOneArea')],
  'P107.net': [-value('F21', 'netWorkPerCycleJ')],
};

/** Angles of the reference are sums of degrees turned to radians: the same number up to rounding. */
const rounded = (x: unknown): unknown => (typeof x === 'number' ? Number(x.toFixed(9)) : Array.isArray(x) ? x.map(rounded) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, rounded(v)])) : x);

describe('the problems use the curves of the reference', () => {
  it.each(Object.keys(CASES) as CaseId[])('%s', (id) => {
    const want = fixture(SOURCE[id]).inputs as { curve: unknown; load?: unknown }, mine = CASES[id] as { curve: unknown; load?: unknown };
    expect(rounded(mine.curve)).toEqual(rounded(want.curve));
    expect(rounded(mine.load ?? { kind: 'mean' })).toEqual(rounded(want.load ?? { kind: 'mean' }));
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
  it('accepts either of the two equal highs', () => {
    const field = byId('P103').fields[0] as NumberField;
    expect(field.also).toHaveLength(1);
    expect(field.also![0]).toBeCloseTo(degrees('F17', 'crossingsRad.3'), 6);
  });
  it('every named slip has the value of the reference', () => {
    const found = Object.fromEntries([...practice, ...items].flatMap((p) => Object.entries(p.advice!).flatMap(([f, a]) => ('slips' in a && a.slips.length ? [[`${p.id.slice(4)}.${f}`, a.slips.map((s) => s.value)] as const] : []))));
    expect(Object.keys(found).sort()).toEqual(Object.keys(SLIPS).sort());
    for (const [key, want] of Object.entries(SLIPS)) { expect(found[key], key).toHaveLength(want.length); want.forEach((w, i) => expect(found[key]![i], key).toBeCloseTo(w, 6)); }
  });
  it('gives the right choice by the reference', () => {
    const chosen = (p: string, f: string) => { const x = byId(p).fields.find((y) => y.id === f)!; return x.kind === 'choice' ? x.options[x.answer] : ''; };
    const kinds = (id: string) => (fixture(id).expected.crossingKinds as { value: string[] }).value;
    expect(chosen('P003', 'at180')).toBe('a ' + kinds('F2')[3]);
    expect(chosen('P004', 'at90')).toBe('a ' + kinds('F12')[0]);
    expect(chosen('P004', 'atCross')).toBe('a ' + kinds('F12')[1]);
    expect((fixture('F22').expected.coefficientOfFluctuationOfEnergy as { status: string }).status).toBe('singular');
    expect(chosen('P108', 'CE')).toBe('It has no value');
    for (const [p, id] of [['P009', 'F7'], ['P010', 'F15'], ['P107', 'F21']] as const) {
      expect((fixture(id).expected.fluctuationOfEnergyJ as { status: string }).status).toBe('infeasible');
      expect(chosen(p, p === 'P107' ? 'what' : 'steady')).toMatch(/^(No|The machine slows)/);
    }
  });
});

// ---- Every number printed in a text must be a number of the reference case it speaks of, to the printed places.
const poolOf = (ids: readonly string[], keys: readonly RegExp[] = [], more: readonly number[] = []): number[] => {
  const raw: number[] = [...more];
  const walk = (x: unknown) => {
    if (typeof x === 'number') raw.push(x);
    else if (x && typeof x === 'object') for (const [k, v] of Object.entries(x)) if (k !== 'tolerance' && k !== 'line') walk(v);
  };
  for (const id of ids) { walk(fixture(id).inputs); walk(fixture(id).expected); }
  for (const [key, w] of Object.entries(written)) if (keys.some((k) => k.test(key))) raw.push(w.value);
  // The same quantity in the units of the page: degrees and millimetres.
  return raw.flatMap((v) => [v, v / DEG, v * 1000]);
};
/** Counts, plain angles and the numbers of the units: one degree and one turn in radians. */
const CONSTANTS = [0, 1, 2, 3, 4, 6.2832, 6.283, 12.566, 12.57, 0.0174533, 0.01745, 1.5708, 3.1416, 45, 90, 180, 270, 360, 720];
function strangers(text: string, pool: readonly number[]): string[] {
  return [...text.matchAll(/(?<![\w.])(−)?(\d+(?:\.(\d+))?)/g)].filter((m) => {
    const n = Number(m[2]), places = m[3]?.length ?? 0, room = 0.5 * 10 ** -places + 1e-9;
    // A minus written against a factor that is then multiplied is the sign of the formula, as in ½ × (−300) × 1.0472.
    const signed = !!m[1] && !/^\)? ×/.test(text.slice(m.index! + m[0].length));
    if (!signed && CONSTANTS.includes(n)) return false;
    // A value printed to four figures may be rounded at its tens, as 17100 J and 11870 J are.
    const figures = !m[3] && n >= 1000 && n % 10 === 0 ? 5 + 1e-9 : room;
    return !pool.some((v) => (signed ? Math.abs(v + n) <= figures : Math.abs(Math.abs(v) - n) <= figures));
  }).map((m) => m[0]);
}
const strings = (x: unknown, skip = /^(id|kind|lo|to|figure|topicId|objective)$/): string[] =>
  typeof x === 'string' ? [x] : x && typeof x === 'object' ? Object.entries(x).filter(([k]) => !skip.test(k)).flatMap(([, v]) => strings(v, skip)) : [];
/** A problem's words: prompt, given, labels, options, steps, explanation, feedback and hints. Accepted values are checked above. */
const words = (p: GearProblem) => [p.prompt, ...(p.given ?? []), ...p.fields.flatMap((f) => [f.label, ...(f.kind === 'choice' ? f.options : [])]), ...strings(p.methods), p.explanation, ...strings(p.hint),
  ...strings(HINTS[p.id]), ...Object.values(p.advice ?? {}).flatMap((a) => ('slips' in a ? [a.otherwise, ...a.slips.map((s) => s.says)] : [...a]))];

/** Beside its fixture and its written numbers, a text may name the coefficients of the worked integrals. */
const PROBLEM_POOLS: Readonly<Record<string, number[]>> = {
  P001: poolOf(['F3'], [/^p001/, /^rad/], [30, 60, 150, 240, 330, 0.5236]),
  P002: poolOf(['F11'], [/^p002/], [800, 100, -100, 900]),
  P011: poolOf(['F28'], [/^p011/]),
  P003: poolOf(['F2'], [], [1170, 1800, 0.65, 150, 180]),
  P004: poolOf(['F12'], [/^p004/], [150, -1]),
  P005: poolOf(['F1'], [/^p005/], [-1, 200, 37.5, 300, 400, 150, 7200]),
  P006: poolOf(['F13'], [/^p006/], [250, 50, 200, 100, 14]),
  P007: poolOf(['F4'], [/^c6Degrees/, /^degreesPerRadian/], [5, 6]),
  P008: poolOf(['F14'], [/^p008/], [4, 6]),
  P009: poolOf(['F7', 'F1'], [/^p009/, /^f1TorqueMax/]),
  P010: poolOf(['F15']),
  P101: poolOf(['F16'], [/^p101/]),
  P102: poolOf(['F29'], [/^p102/]),
  P103: poolOf(['F17'], [/^p103/], [120]),
  P104: poolOf(['F18'], [/^p104/, /^rad/], [600, 75, 525, 78.75]),
  P105: poolOf(['F19'], [/^p105/], [600, 400, 100, 200]),
  P106: poolOf(['F20'], [/^p106/], [5, 6]),
  P107: poolOf(['F21'], [/^p107/]),
  P108: poolOf(['F22'], [], [300]),
};
/** The lesson pages and figures speak of the concept examples; their given numbers are named here. */
const LESSON_POOL = poolOf(['F1', 'F1b-1', 'F1b-2', 'F2', 'F3', 'F4', 'F5', 'F7', 'F9', 'F11', 'F17', 'F18', 'F22', 'F29'], [/^f1/, /^rad/, /^c\d/, /^fourPi/, /^degreesPerRadian/, /^a001/], [
  // Givens of the concept examples and quick checks.
  -50, 8, 9, 15, 37.5, 50, 60, 76, 80, 81, 100, 140, 150, 160, 189, 200, 250, 300, 350, 400, 500, 550, 600, 900, 1000, 1400, 1500, 1600,
]);

describe('every printed number is a number of the reference', () => {
  it.each(all.map((p) => [p.id, p] as const))('%s', (id, p) => { for (const text of words(p)) expect(strangers(text, PROBLEM_POOLS[id.slice(4)]!), text).toEqual([]); });
  it('the Overview, Concepts and Recap', () => { for (const text of strings(lesson)) expect(strangers(text, LESSON_POOL), text).toEqual([]); });
  it('the figure captions', () => {
    const pools: Readonly<Record<string, number[]>> = {
      corners: PROBLEM_POOLS.P001!, 'engine-load': PROBLEM_POOLS.P003!, 'two-turns': PROBLEM_POOLS.P102!, mark: PROBLEM_POOLS.P104!, 'stored-energy': PROBLEM_POOLS.P108!,
    };
    for (const [key, f] of Object.entries(FIGURES)) for (const text of [f.title.replace(/^Figure \d+/, 'Figure'), f.text]) expect(strangers(text, pools[key] ?? LESSON_POOL), `${key}: ${text}`).toEqual([]);
  });
  it('the words of the activities', () => { for (const text of strings(ACTIVITIES)) expect(strangers(text, [...LESSON_POOL, 81]), text).toEqual([]); });
  it('the check would see a wrong figure', () => {
    expect(strangers('W = 1099.56 J, mean 176.0 N·m', PROBLEM_POOLS.P001!)).toEqual(['176.0']);
    expect(strangers('E is −12.26 J and +413.26 J', PROBLEM_POOLS.P005!)).toEqual(['413.26']);
    expect(strangers('ΔE = 17300 J', PROBLEM_POOLS.P007!)).toEqual(['17300']);
  });
});

describe('questions and feedback', () => {
  it('has five worked examples, six practice problems and two questions for every objective', () => {
    expect(worked.map((p) => p.id.slice(4))).toEqual(['P001', 'P003', 'P005', 'P007', 'P009']);
    // In the order of the worked examples whose method they use; the sixth, over two turns, has no worked example of its own.
    expect(practice.map((p) => p.id.slice(4))).toEqual(['P002', 'P004', 'P006', 'P008', 'P010', 'P011']);
    expect(items.map((p) => p.lo)).toEqual(metadata.objectives.flatMap((o) => [o.id, o.id]));
    expect(new Set(all.map((p) => p.id)).size).toBe(all.length);
    for (const p of worked) { expect(p.methods![0]!.steps.at(-1)).toMatch(/^Check\./); expect(FIGURES).toHaveProperty(p.figure!); }
    for (const p of items) if (p.figure) expect(FIGURES).toHaveProperty(p.figure);
    for (const p of [...practice, ...items]) expect(p.methods![0]!.steps.length).toBeGreaterThan(2);
    for (const p of practice) for (const hint of HINTS[p.id]!) expect(p.hint).toContain(hint);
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
      expect(other).not.toContain(good[i]);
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
  it('marks as right the values of the reference in the quick checks that have numbers', () => {
    const right = (id: string) => { const c = lesson.concepts.find((x) => x.id === id)!.check!; return c.options[c.answer]!; };
    expect(right('mean')).toBe(`${slip('c2QuickMean').toFixed(0)} N·m`);
    expect(right('fluctuation')).toBe(`${slip('c5QuickSwing').toFixed(0)} J`);
    expect(right('ledger')).toBe(`${slip('c6Quick').toFixed(2)} J`);
  });
  it('does not answer the guess of the Overview on the Overview, in its words, its figure or its objectives', () => {
    // The guess asks where the shaft holds the most energy: nothing above it may say that energy comes in above the load and goes out below.
    const shown = [lesson.overview.question, ...lesson.overview.paragraphs, lesson.overview.figureTitle, FIGURES[lesson.overview.figure]!.text, ...metadata.objectives.map((o) => o.title)].join(' ');
    expect(shown).not.toMatch(/takes? in|taken in|gives? (it |energy )?back|given back|go(es)? into the moving parts and they speed|cross(es|ing)? the load line, and say/i);
    expect(metadata.objectives[1].title).not.toMatch(/cross|load/i);
    // The estimated time, the list of objectives and the reminder of the earlier topic are printed once, by the shared page.
    expect(shown).not.toMatch(/Time: about|By the end you can|Before you start/);
  });
  it('asks for recall of every objective and ends the scope line with the draft notice', () => {
    expect(lesson.recap.recall.map((r) => r.objective)).toEqual(metadata.objectives.map((o) => o.id));
    expect(lesson.scope.endsWith('Draft content, faculty review pending.')).toBe(true);
    expect(lesson.topicId).toBe(metadata.id);
  });
});

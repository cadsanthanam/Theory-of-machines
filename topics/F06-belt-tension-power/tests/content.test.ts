// Every answer, margin, common slip and printed number of content.ts and lesson.ts against ../draft/fixtures.json, which the
// independent reference wrote without the model. A number that the fixtures do not hold must be given data of the case, arithmetic
// on given data or on reference values that this file works out itself, or a constant of a formula; anything else fails.
import { describe, expect, it } from 'vitest';
import { adviceFor } from '../../../src/shared/gears/lesson';
import { markAll, markNumber, tolerance } from '../../../src/shared/learning/grade';
import type { ChoiceField, NumberField } from '../../../src/shared/learning/grade';
import { ASSESSMENT_NOTE, CASES, items, solved } from '../content';
import type { F06Problem } from '../content';
import { glossary, lesson, neighbours } from '../lesson';
import { metadata } from '../topic';
import { ACTIVITIES, figureTexts, foundSentence, moreLines, observeLines, startLines } from '../view';
import { inputOfCase, lessonValue as L, out, pool, property, strangers, strings } from './reference';

const all = [...solved, ...items];
const byId = (id: string): F06Problem => all.find((p) => p.id === id)!;

// SSOT 3.6: the fixed part and the part of the value of each margin, in the units of the box.
const TENSION = [0.5, 0.002], POWER = [0.005, 0.005], RATIO = [0.002, 0.002], SPEED = [0.02, 0.002], ANGLE = [0.1, 0.002], PERCENT = [0.1, 0.02], COUNT = [0, 0];

interface Num { readonly value: number; readonly decimals: number; readonly margin: readonly number[]; readonly slips: readonly number[] }
type Ref = Readonly<Record<string, Num | string>>;
const n = (value: number, margin: readonly number[], decimals: number, slips: readonly number[] = []): Num => ({ value, decimals, margin, slips });
const force = (x: number, slips: readonly number[] = [], decimals = 1) => n(x, TENSION, decimals, slips);
const power = (w: number, slips: readonly number[] = []) => n(w / 1000, POWER, 2, slips.map((s) => s / 1000));
const ratio = (r: number, slips: readonly number[] = []) => n(r, RATIO, 3, slips);
const speed = (v: number, slips: readonly number[] = []) => n(v, SPEED, 2, slips);
const count = (x: number, slips: readonly number[] = []) => n(x, COUNT, 0, slips);
const deg = (rad: number): number => (rad * 180) / Math.PI;
const G = 'centrifugalTensionN', T1 = 'tightTensionN', T2 = 'slackTensionN', T0 = 'initialTensionN', R = 'limitingRatio', P = 'powerW';
const VB = 'bestSpeedMPerS', PB = 'bestPowerW', V0 = 'noPowerSpeedMPerS', ME = 'effectiveCoefficient', NO = 'powerMassIgnoredW';
const SMALL = 'The small pulley', HOLDS = 'holds', SLIPS = 'slips', IMPOSSIBLE = 'is impossible';

/** Every field of every problem, from the fixtures. A string is the right option of a choice. */
const REFERENCE: Readonly<Record<string, Ref>> = {
  'F06-P001': {
    pulley: SMALL, tc: force(out('F1', G)), t2: force(out('F1', T2)), p: power(out('F1', P)), t0: force(out('F1', T0)), p0: power(out('F1', NO)),
    err: n(out('F1', 'massErrorPercent'), PERCENT, 1),
  },
  'F06-P002': {
    vb: speed(out('F2', VB)), pb: power(out('F2', PB)), v0: speed(out('F2', V0)), me: ratio(out('F4', ME)), r: ratio(out('F4', R)),
    t2: force(out('F4', T2)), pv: power(out('F4', P)), nf: count(out('F4', 'beltsNeeded', 2)), nv: count(out('F4', 'beltsNeeded', 1)),
  },
  'F06-P005': {
    t1: force(out('F10', T1, 4)), t2: force(out('F10', T2, 4)), r: ratio(out('F10', 'grippingRatio', 4)), state: HOLDS,
    wrap: n(deg(out('F10', 'wrapNeededRad', 4)), ANGLE, 1), state400: SLIPS, ps: power(out('F11', 'slipPowerW')),
    lo: force(out('F13', 'leastInitialTensionN')), hi: force(out('F13', 'mostInitialTensionN')),
  },
  'F06-P003': {
    r: ratio(out('F8', R), [L('p003.degreesRatio')]), tc: force(out('F8', G), [L('p003.tensionAsMassTimesSpeed')]),
    t2: force(out('F8', T2), [L('p003.slackNoMass')]), t1: force(out('F8', T1), [L('p003.tightNoMass')], 0),
    t0: force(out('F8', T0), [L('p003.initialNoMass')]),
  },
  'F06-P004': {
    me: ratio(out('F9', ME), [L('p004.coefficientWholeGroove'), L('p004.coefficientCosine')]),
    r: ratio(out('F9', R), [L('p004.ratioWholeGroove'), L('p004.flatRatio')]), tc: force(out('F9', G)),
    t2: force(out('F9', T2), [L('p004.slackNoMass')]), p: power(out('F9', P), [out('F9', NO), L('p004.flatPower')]),
    n: count(out('F9', 'beltsNeeded', 1), [Math.floor(out('F9', 'beltsNeededExact', 1))]),
    vb: speed(out('F9', VB), [L('p004.speedHalfLimit'), out('F9', V0)]), pb: power(out('F9', PB), [out('F9', P)]),
    v0: speed(out('F9', V0), [out('F9', VB)]),
  },
  'F06-P006': {
    t1: force(out('F15', T1), [L('p006.wholePullTight')]), t2: force(out('F15', T2), [L('p006.wholePullSlack')]), state: HOLDS,
    ps: power(out('F15', 'slipPowerW'), [L('p006.slipPowerNoMass')]), vb: speed(out('F15', VB, 2), [L('p006.speedHalfLimit'), out('F15', V0, 2)]),
    pb: power(out('F15', PB, 2), [L('p006.powerHalfLimit'), L('p006.powerNoMass')]),
    lo: force(out('F15', 'leastInitialTensionN', 1), [L('p006.leastNoMass')]), hi: force(out('F15', 'mostInitialTensionN', 1), [L('p006.mostWholePull')]),
  },
  'F06-P101': { a: HOLDS, b: IMPOSSIBLE },
  'F06-P102': { pulley: SMALL, r: ratio(out('F19', R), [property('F19'), L('p102.degreesRatio')]) },
  'F06-P103': { p: power(out('F20', P), [out('F20', NO), L('p103.powerNoRatio')]) },
  'F06-P104': {
    p: power(out('F21', 'powerAtLimitW'), [L('p104.powerNoMass')]), n: count(out('F21', 'beltsNeeded'), [Math.floor(out('F21', 'beltsNeededExact'))]),
  },
  'F06-P105': {
    a: HOLDS, ps: power(out('F22', 'slipPowerW'), [L('p105.slipPowerNoMass'), L('p105.slipPowerHalf')]),
    lo: force(out('F37', 'leastInitialTensionN'), [L('p105.leastNoMass')]), hi: force(out('F37', 'mostInitialTensionN'), [L('p105.mostWholePull')]),
  },
  'F06-P106': {
    v: speed(out('F38', VB), [L('p106.speedHalfLimit'), out('F38', V0)]), p: power(out('F38', PB), [L('p106.powerHalfLimit'), L('p106.powerNoMass')]),
  },
  'F06-P107': {
    me: ratio(out('F16', ME), [L('p107.coefficientWholeGroove'), L('p107.coefficientCosine')]),
    rv: ratio(out('F16', R), [L('p107.ratioWholeGroove'), L('p107.ratioCosine'), out('F16', R, 1)]),
    times: ratio(L('p107.times'), [L('p107.timesInverted'), L('p107.timesCoefficients')]),
  },
  'F06-P108': {
    p: power(out('F17', P), [out('F17', NO), L('p108.powerWholeGroove'), L('p108.powerFlat')]),
    n: count(out('F17', 'beltsNeeded', 1), [Math.floor(out('F17', 'beltsNeededExact', 1))]),
  },
};

const close = (got: number, want: number, what: string) => expect(Math.abs(got - want), `${what}: got ${got}, want ${want}`).toBeLessThanOrEqual(1e-9 * Math.max(1, Math.abs(want)));
const sorted = (xs: readonly number[]) => [...xs].sort((a, b) => a - b);

/** The fixture case (and variant) that holds the given data of each problem, and the input each key of the case is. */
const CASE_FIXTURE: Readonly<Record<keyof typeof CASES, readonly (readonly [id: string, variant: number])[]>> = {
  P002: [['F4', 1], ['F4', 2]], P003: [['F8', 0]], P004: [['F9', 0], ['F9', 1]], P005: [['F11', 4], ['F13', 0]],
  P006: [['F15', 0], ['F15', 1], ['F15', 2]], P101: [['F18', 0], ['F18', 1]], P102: [['F19', 0]], P103: [['F20', 0]], P104: [['F21', 0]],
  P105: [['F22', 0], ['F37', 0]], P106: [['F38', 0]], P107: [['F16', 0]], P108: [['F17', 0], ['F17', 1]],
};
/** Key of a case → the fixture input and the factor from the input to the case's unit. */
const INPUT_OF: Readonly<Record<string, readonly [name: string, factor: number]>> = {
  mu: ['frictionCoefficient', 1], wrapDeg: ['wrapDriverRad', 180 / Math.PI], largeWrapDeg: ['wrapDrivenRad', 180 / Math.PI],
  massPerMetre: ['beltMassPerMetre', 1], speedMPerS: ['beltSpeedMPerS', 1], grooveDeg: ['grooveAngleRad', 180 / Math.PI],
  limitN: ['tensionLimitN', 1], loadW: ['loadPowerW', 1], initialN: ['initialTensionN', 1], slackenedN: ['initialTensionN', 1],
};

describe('the given data of the cases', () => {
  it.each(Object.keys(CASES) as (keyof typeof CASES)[])('%s is its fixture case', (key) => {
    const c = CASES[key] as unknown as Readonly<Record<string, number | readonly number[]>>, where = CASE_FIXTURE[key];
    for (const [name, value] of Object.entries(c)) {
      if (name === 'a' || name === 'b') {
        const [id, variant] = where[name === 'a' ? 0 : 1]!;
        expect(value).toEqual([inputOfCase(id, 'tightTensionN', variant), inputOfCase(id, 'slackTensionN', variant)]);
        continue;
      }
      const [input, factor] = INPUT_OF[name]!;
      const found = where.map(([id, variant]) => inputOfCase(id, input, variant)).filter((x): x is number => typeof x === 'number');
      expect(found.length, `${key} ${name}: in no fixture case`).toBeGreaterThan(0);
      // The speed of the case that asks only for the best speed is a stand-in the answers do not depend on.
      expect(found.some((x) => Math.abs(x * factor - (value as number)) < 1e-9), `${key} ${name}`).toBe(true);
    }
  });
});

describe('answers, margins and slips against the reference', () => {
  it('there are three worked problems, each with its practice problem, and eight questions', () => {
    expect(solved.map((p) => `${p.id} ${p.kind}`)).toEqual(['F06-P001 worked', 'F06-P002 worked', 'F06-P005 worked', 'F06-P003 practice', 'F06-P004 practice', 'F06-P006 practice']);
    expect(items.map((p) => `${p.id} ${p.lo} ${p.kind}`)).toEqual(['F06-P101 LO1 item', 'F06-P102 LO1 item', 'F06-P103 LO2 item', 'F06-P104 LO2 item', 'F06-P105 LO3 item', 'F06-P106 LO3 item', 'F06-P107 LO4 item', 'F06-P108 LO4 item']);
    expect(Object.keys(REFERENCE).sort()).toEqual(all.map((p) => p.id).sort());
  });

  it.each(Object.keys(REFERENCE))('%s', (id) => {
    const p = byId(id), ref = REFERENCE[id]!;
    expect(p.fields.map((f) => f.id).sort()).toEqual(Object.keys(ref).sort());
    for (const f of p.fields) {
      const want = ref[f.id]!, what = `${id} ${f.id}`;
      if (typeof want === 'string') {
        expect(f.kind, what).toBe('choice');
        expect((f as ChoiceField).options[(f as ChoiceField).answer], what).toBe(want);
        continue;
      }
      const num = f as NumberField;
      expect(f.kind, what).toBe('number');
      close(num.expected, want.value, what);
      expect(num.decimals, what).toBe(want.decimals);
      close(tolerance(num), want.margin[0]! + want.margin[1]! * Math.abs(want.value), `${what} margin`);
      const advice = p.advice?.[f.id];
      const slips = advice && 'slips' in advice ? advice.slips.map((s) => s.value) : [];
      expect(slips.length, `${what} slips`).toBe(want.slips.length);
      sorted(slips).forEach((s, i) => close(s, sorted(want.slips)[i]!, `${what} slip`));
    }
  });
});

const shown = (p: F06Problem) => p.fields.map((f) => (f.kind === 'choice' ? String(f.answer) : f.expected.toFixed(f.decimals)));

describe('marking', () => {
  it.each(all)('$id accepts its answers as printed', (p) => {
    expect(markAll(shown(p), p.fields).allRight).toBe(true);
  });

  it('every practice problem and question has advice for every field, and two hints', () => {
    for (const p of all.filter((x) => x.kind !== 'worked')) {
      expect(Object.keys(p.advice!).sort(), p.id).toEqual(p.fields.map((f) => f.id).sort());
      expect(p.hints, p.id).toHaveLength(2);
      expect(p.hint).toBe(p.hints!.join(' '));
      expect(p.explanation.length, p.id).toBeGreaterThan(0);
    }
  });

  it.each(all.filter((x) => x.kind !== 'worked'))('$id shows the sentence of each slip', (p) => {
    p.fields.forEach((f, i) => {
      const advice = p.advice![f.id]!, values = shown(p);
      if (f.kind === 'choice') {
        (advice as readonly string[]).forEach((says, option) => {
          if (option === f.answer) return;
          values[i] = String(option);
          expect(says.length).toBeGreaterThan(0);
          expect(adviceFor(p, values, markAll(values, p.fields)), `${f.id} ${option}`).toContain(says);
        });
        return;
      }
      if (!('slips' in advice)) throw new Error('no slips for ' + f.id);
      for (const s of advice.slips) {
        const typed = s.value.toFixed(f.decimals), what = `${p.id} ${f.id} ${typed}`;
        expect(markNumber(typed, f), what).toBe('wrong');
        values[i] = typed;
        expect(adviceFor(p, values, markAll(values, p.fields)), what).toContain(s.says);
      }
      values[i] = '987654';
      expect(adviceFor(p, values, markAll(values, p.fields))).toContain(advice.otherwise);
    });
  });
});

/** Constants of the formulas, subscripts (T_1, T_2, T_0) and powers that the text writes as figures. */
const CONSTANTS = [0, 1, 2, 3, 4];
/** Given data of each case and the plain arithmetic on it that the text prints. */
const half = (deg_: number) => deg_ / 2;
const given = (c: Readonly<Record<string, unknown>>): number[] => Object.values(c).flatMap((v) => (Array.isArray(v) ? v as number[] : [v as number]))
  .flatMap((v) => [v, v / 1000]);
const BELT = [...pool(['F1'], []), 0.3, 0.35, 900, 200, 500, 1.2];
const PROBLEM_NUMBERS: Readonly<Record<string, number[]>> = {
  'F06-P001': [...BELT, ...pool(['F1'], ['c4', 'c2', 'c3', 'p001'])],
  'F06-P002': [...BELT, ...pool(['F1', 'F2', 'F4'], ['c4', 'p002']), ...given(CASES.P002),
    // the groove of 40 degrees and its half
    40, half(40), L('c5.tensionAtBest')],
  'F06-P005': [...BELT, ...pool(['F10', 'F11', 'F13'], ['c4', 'p005']), ...given(CASES.P005)],
  'F06-P003': [...pool(['F8'], ['p003']), ...given(CASES.P003)],
  // 2β and β of the groove
  'F06-P004': [...pool(['F9'], ['p004']), ...given(CASES.P004), half(38), CASES.P004.limitN / 1000],
  // 36 is also the centrifugal tension 0.25 × 12²
  'F06-P006': [...pool(['F15'], ['p006']), ...given(CASES.P006)],
  'F06-P101': [...pool(['F18'], ['p101']), ...given(CASES.P101),
    // T_c = m v², arithmetic on given data
    CASES.P101.massPerMetre * CASES.P101.speedMPerS ** 2],
  'F06-P102': [...pool(['F19'], ['p102']), ...given(CASES.P102), 10, 17],
  'F06-P103': [...pool(['F20'], ['p103']), ...given(CASES.P103)],
  'F06-P104': [...pool(['F21'], ['p104']), ...given(CASES.P104)],
  'F06-P105': [...pool(['F22', 'F37'], ['p105']), ...given(CASES.P105),
    // T_c = m v², arithmetic on given data
    CASES.P105.massPerMetre * CASES.P105.speedMPerS ** 2],
  'F06-P106': [...pool(['F38'], ['p106']), ...given(CASES.P106), CASES.P106.limitN / 3],
  'F06-P107': [...pool(['F16'], ['p107']), ...given(CASES.P107), half(40)],
  'F06-P108': [...pool(['F17'], ['p108']), ...given(CASES.P108), half(36)],
};

describe('every number a learner reads', () => {
  it.each(all)('$id', (p) => {
    const figure = p.figure ? figureTexts()[p.figure]! : null;
    expect(strangers([...strings({ ...p, advice: p.advice ?? {} }), ...strings(figure)], [...CONSTANTS, ...PROBLEM_NUMBERS[p.id]!])).toEqual([]);
  });

  it('the figures of the written sections', () => {
    const { p001: _a, p002: _b, p005: _c, ...reading } = figureTexts();
    void _a; void _b; void _c;
    // the given 900 N, the angles 0° and 90° and the key and scale bars of 500 N and 10 N
    const allowed = [...CONSTANTS, 900, 90, 500, 10, ...pool(['F1', 'F2', 'F7', 'F32'], ['c1', 'c2', 'c3', 'c4'])];
    expect(strangers(strings(reading), allowed)).toEqual([]);
  });

  it('the note beside the questions', () => {
    const margins = [TENSION, POWER, RATIO, SPEED, ANGLE].flatMap(([fixed, part]) => [fixed!, 100 * part!]);
    expect(strangers([ASSESSMENT_NOTE], margins)).toEqual([]);
  });

  it('the Overview, Concepts and Recap', () => {
    // the given data of the lesson's drive; the piece of 1° at 90°; the pairs 900 and 500, 900 and 300; the 3 kW load; the 40° groove;
    // the quick check at 40 m/s
    const givens = [0.3, 0.35, 900, 500, 300, 1, 90, 3, 3000, 40];
    const allowed = [...CONSTANTS, ...givens, ...pool(['F1', 'F2', 'F3', 'F4', 'F7', 'F13'], ['c1', 'c2', 'c3', 'c4', 'c5', 'c6'])];
    expect(strangers([...strings(lesson), ...strings(glossary, []), ...strings(neighbours, ['to'])], allowed)).toEqual([]);
  });

  it('nothing a learner reads is broken or names an internal id', () => {
    const texts = [...strings(all), ...strings(lesson), ...strings(figureTexts(), []), ...strings(glossary, []), ...strings(neighbours, ['to']), ASSESSMENT_NOTE];
    for (const text of texts) expect(text).not.toMatch(/undefined|NaN|Infinity|infeasible|invalid|\$\{|F0\d|−0(?![.\d])|\bLO\d|\bM-[a-e]\b/);
  });

  it('writes subscripts as subscripts; only T_c, which has no subscript letter, keeps the underscore', () => {
    const ids = ['A001', 'A002', 'A003'] as const;
    const lab = ids.flatMap((id) => [...startLines(id), ...observeLines(id), ...moreLines(id), foundSentence(id), ...strings(ACTIVITIES[id], ['id'])]);
    const texts = [...strings(all), ...strings(lesson), ...strings(figureTexts(), []), ...strings(glossary, []), ...strings(neighbours, ['to']),
      ...strings(metadata.objectives, ['id']), ...lab, ASSESSMENT_NOTE];
    for (const text of texts) expect(text.replace(/T_c\b/g, '')).not.toMatch(/\w_\w|[μ]_\w/);
  });

  it('prints every product in the watts it comes out in, and the figures beside it repeat it', () => {
    const texts = [...strings(all), ...strings(lesson)];
    let products = 0;
    for (const text of texts) {
      // a product is never set equal to kilowatts
      expect(text).not.toMatch(/×[\d ().×−+/]*= [\d.]+ kW/);
      for (const [, left, watts, kilo] of text.matchAll(/([\d(][\d().×−+/ ]*?×[\d().×−+/ ]*?) = (\d+) W = ([\d.]+) kW/g)) {
        const code = left!.replace(/×/g, '*').replace(/−/g, '-').replace(/\)\s*\(/g, ')*(');
        expect(Math.abs(Number(Function(`return ${code}`)()) - Number(watts)), text).toBeLessThanOrEqual(0.51);
        expect((Number(watts) / 1000).toFixed(2), text).toBe(kilo);
        products++;
      }
    }
    expect(products).toBeGreaterThanOrEqual(10);
  });

  it('no reply prints the marked answer', () => {
    for (const p of all) {
      for (const field of p.fields) {
        const advice = p.advice?.[field.id];
        if (!advice) continue;
        const replies: readonly string[] = 'otherwise' in advice ? [advice.otherwise, ...advice.slips.map((s) => s.says)] : advice;
        for (const reply of replies) {
          // a choice or a count: a reply that carries a figure would give it away
          if (field.kind === 'choice') expect(reply, `${p.id} ${field.id}`).not.toMatch(/\d\.\d|does not slip|so this pair is/);
          else if (field.decimals === 0) expect(reply, `${p.id} ${field.id}`).not.toContain(` ${field.expected.toFixed(0)} belts`);
          else expect(reply, `${p.id} ${field.id}`).not.toContain(field.expected.toFixed(field.decimals));
        }
      }
    }
  });
});

describe('the reading sections', () => {
  it('say that the content is a draft, how long the topic takes, and what comes before', () => {
    expect(lesson.scope.endsWith('Draft content, faculty review pending.')).toBe(true);
    // the shared Overview prints the time itself, so the lesson does not
    expect(lesson.overview.paragraphs.join(' ')).not.toMatch(/minutes/);
    expect(lesson.overview.prior.map((p) => [p.to, p.label])).toEqual([['/lab/F01/concepts', 'Friction and inclined plane'], ['/lab/F05/concepts', 'Belt geometry and speed ratio']]);
    expect(neighbours.next.title).toBe('Brakes and dynamometers');
  });

  it('every concept has one quick check, one right reply and a figure that exists', () => {
    expect(lesson.concepts).toHaveLength(7);
    const figures = figureTexts();
    expect(figures[lesson.overview.figure]).toBeDefined();
    for (const c of lesson.concepts) {
      expect(figures[c.figure!], c.id).toBeDefined();
      expect(c.check!.replies, c.id).toHaveLength(c.check!.options.length);
      expect(c.check!.replies[c.check!.answer], c.id).toMatch(/^Right/);
    }
  });

  it('the answers of the quick checks agree with the reference', () => {
    const [piece, tight, wrap, first, mass, fast, vee] = lesson.concepts.map((c) => c.check!.options[c.check!.answer]!);
    expect(L('c1.tightEndTension')).toBeGreaterThan(L('c1.slackEndTension'));
    expect(piece).toBe('The end nearer the tight side');
    expect(tight).toBe('The lower part');
    // twice the wrap gives the ratio squared, not twice the ratio
    close(L('c2.doubleWrapRatio'), out('F1', R) ** 2, 'double wrap');
    expect(wrap).toBe('It is squared');
    expect(L('c3.drivenRatio')).toBeGreaterThan(out('F1', R));
    expect(first).toBe('The small pulley');
    // a heavier belt has more centrifugal tension, so less power at the same limit and speed
    expect(out('F1', NO)).toBeGreaterThan(out('F1', P));
    expect(mass).toBe('Less');
    expect(out('F3', P, 7)).toBeLessThan(out('F2', PB));
    expect(fast).toBe('It falls');
    expect(L('c6.leastInitial')).toBeLessThan(out('F13', 'leastInitialTensionN'));
    expect(vee).toBe('The V-belt, because wedging gives more grip');
  });
});

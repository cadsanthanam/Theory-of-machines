// Every answer, margin, common slip and printed number of content.ts and lesson.ts against ../draft/fixtures.json, which the
// independent reference wrote without the model. A number that the fixtures do not hold must be given data of the case, arithmetic
// on given data that this file works out itself, or a constant of a formula; anything else fails.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { adviceFor } from '../../../src/shared/gears/lesson';
import { markAll, markNumber, tolerance } from '../../../src/shared/learning/grade';
import type { ChoiceField, NumberField } from '../../../src/shared/learning/grade';
import { ASSESSMENT_NOTE, CASES, P108_SHORT_BELT_M, items, solved } from '../content';
import type { F05Problem } from '../content';
import { glossary, lesson, neighbours, predictions } from '../lesson';
import { metadata } from '../topic';
import { figureTexts } from '../view';
import type { DriveCase } from '../view';
import { inputOfCase, lessonValue as L, out, pool, strangers, strings } from './reference';

const all = [...solved, ...items];
const byId = (id: string): F05Problem => all.find((p) => p.id === id)!;

// SSOT 3.6: the fixed part and the part of the value of each margin.
const SPEED = [0.05, 0.002], ANGLE = [0.05, 0.002], LENGTH = [0.0005, 0.0005], DIFFERENCE = [0.05, 0.02], CENTRE = [0.05, 0.0001], RIM = [0.005, 0.002], RATIO = [0.0005, 0.002];

interface Num { readonly value: number; readonly decimals: number; readonly margin: readonly number[]; readonly slips: readonly number[] }
type Ref = Readonly<Record<string, Num | string>>;
const n = (value: number, margin: readonly number[], decimals: number, slips: readonly number[] = []): Num => ({ value, decimals, margin, slips });
const deg = (rad: number): number => (rad * 180) / Math.PI;
const revs = (radPerS: number): number => Math.abs((radPerS * 30) / Math.PI);
const mm = (m: number): number => 1000 * m;
const angle = (rad: number, slips: readonly number[] = [], decimals = 1) => n(deg(rad), ANGLE, decimals, slips);
const speed = (revPerMin: number, slips: readonly number[] = []) => n(revPerMin, SPEED, 1, slips);
const length = (m: number, slips: readonly number[] = []) => n(m, LENGTH, 3, slips);
const centre = (m: number, decimals: number, slips: readonly number[] = []) => n(mm(m), CENTRE, decimals, slips);
const difference = (m: number, decimals: number, slips: readonly number[] = []) => n(mm(m), DIFFERENCE, decimals, slips);
const rim = (v: number, slips: readonly number[] = []) => n(v, RIM, 2, slips);
const G = 'beltLineAngleRad', W1 = 'wrapDriverRad', W2 = 'wrapDrivenRad', WS = 'wrapSmallerRad', LEN = 'beltLengthM', C = 'centreDistanceM';
const CS = 'shortFormulaCentreDistanceM', MIN = 'shortestBeltM', SHORT = 'shortFormulaShortfallM', N2 = 'drivenSpeedRadPerS';
const SAME = 'The same way as the motor', OPPOSITE = 'The opposite way to the motor';
const SAME_D = 'The same way as the driver', OPPOSITE_D = 'The opposite way to the driver';

/** Every field of every problem, from the fixtures. A string is the right option of a choice. */
const REFERENCE: Readonly<Record<string, Ref>> = {
  'F05-P001': {
    gamma: angle(out('F1', G), [], 2), wrap1: angle(out('F1', W1)), wrap2: angle(out('F1', W2)), len: length(out('F1', LEN)),
    mid: length(out('F1', 'centreLineLengthM')), n: speed(L('p001.n')), nt: speed(L('p001.nt')), ns: speed(L('p001.ns')), nb: speed(revs(out('F1', N2))),
    sense: SAME, v: rim(out('F1', 'beltSpeedMPerS')),
  },
  'F05-P002': {
    gamma: angle(out('F2', G), [], 2), wrap: angle(out('F2', W1)), len: length(out('F2', LEN)), err: difference(out('F2', SHORT), 2),
    extra: difference(L('preset.extraLength'), 1), nb: speed(revs(out('F2', N2))), sense: OPPOSITE,
    ratio: n(out('F2', 'velocityRatio.withBoth'), RATIO, 4),
  },
  'F05-P005': {
    smin: length(out('F9', MIN)), cs: centre(out('F9', CS), 2), c: centre(out('F9', C), 2), wrap: angle(out('F9', W1)),
    xmin: length(out('F9', MIN, 1)), xcs: centre(out('F9', CS, 1), 2), xc: centre(out('F9', C, 1), 2), xwrap: angle(out('F9', W1, 1)),
  },
  'F05-P003': {
    gamma: angle(out('F7', G), [deg(L('p003.slipGammaDiameters'))], 2),
    wrap1: angle(out('F7', W1), [deg(out('F7', W2)), 180, deg(L('p003.slipSmallDiameters'))]),
    wrap2: angle(out('F7', W2), [deg(out('F7', W1)), deg(L('p003.slipLargeDiameters'))]),
    len: length(out('F7', LEN), [L('p003.slipNoExtra'), L('p003.slipDiameters')]),
    n: speed(L('p003.n'), [L('p003.slipInverted')]), nt: speed(L('p003.nt'), [L('p003.slipDriverThickness'), L('p003.n')]),
    ns: speed(L('p003.ns'), [L('p003.slipAdded')]), nb: speed(revs(out('F7', N2)), [L('p003.slipAddedThick'), L('p003.nt'), L('p003.ns')]),
    sense: SAME_D, v: rim(out('F7', 'beltSpeedMPerS'), [L('p003.slipDrivenRim'), out('F7', 'beltSpeedCentreLineMPerS')]),
  },
  'F05-P004': {
    gamma: angle(out('F8', G), [deg(out('F8', G, 1)), deg(L('p004.slipGammaDiameters'))], 2),
    wrap: angle(out('F8', W1), [deg(L('p004.slipWrapMinus')), deg(out('F8', W2, 1))]),
    len: length(out('F8', LEN), [out('F8', LEN, 1)]),
    n: speed(L('p004.n'), [L('p004.slipInverted')]), nt: speed(L('p004.nt'), [L('p004.slipDriverThickness')]),
    ns: speed(L('p004.ns'), [L('p004.slipAdded')]), nb: speed(revs(out('F8', N2)), [L('p004.slipAddedThick'), L('p004.nt'), L('p004.ns')]),
    sense: OPPOSITE_D, o1: angle(out('F8', W1, 1), [deg(out('F8', W2, 1))]), o2: angle(out('F8', W2, 1), [deg(out('F8', W1, 1))]),
    olen: length(out('F8', LEN, 1), [out('F8', LEN)]), extra: difference(L('p004.extraLength'), 1),
  },
  'F05-P006': {
    cs: centre(out('F10', CS), 1, [mm(L('p006.slipOpenShort')), mm(out('F10', C))]),
    c: centre(out('F10', C), 1, [mm(out('F10', CS)), mm(L('p006.slipOpenShort'))]),
    smin: length(out('F10', MIN), [L('p006.slipOpenShortest')]),
  },
  'F05-P101': { n: speed(L('p101.n'), [L('p101.slipInverted')]), sense: SAME },
  'F05-P102': {
    n: speed(revs(out('F12', N2)), [L('p102.slipDriverThickness'), L('p102.slipAdded'), L('p102.slipNoThickness'), L('p102.slipNoSlip')]),
    sense: OPPOSITE_D,
  },
  'F05-P103': { which: 'The 180 mm pulley', wrap: angle(out('F13', WS), [deg(L('p103.slipDiameters')), deg(L('p103.slipLarge')), 180]) },
  'F05-P104': { wrap: angle(out('F14', W1), [deg(L('p104.slipOpen')), deg(L('p104.slipMinus'))]) },
  'F05-P105': { len: length(out('F15', LEN), [L('p105.slipNoExtra'), L('p105.slipDiameters')]) },
  'F05-P106': {
    len: length(out('F16', LEN), [out('F16', 'shortFormulaLengthM')]),
    err: difference(out('F16', SHORT), 1, [mm(L('p106.slipOpenTerm')), mm(L('p106.slipRounded'))]),
  },
  'F05-P107': { c: centre(out('F17', C), 1, [mm(L('p107.slipDiameters')), mm(L('p107.slipCrossed'))]) },
  'F05-P108': { use: 'No', c: centre(out('F18', C, 1), 1, [mm(out('F18', CS, 1)), mm(L('p108.slipOpenShortB'))]) },
};

const close = (got: number, want: number, what: string) => expect(Math.abs(got - want), `${what}: got ${got}, want ${want}`).toBeLessThanOrEqual(1e-9 * Math.max(1, Math.abs(want)));
const sorted = (xs: readonly number[]) => [...xs].sort((a, b) => a - b);

/** The fixture case that holds the given data of each problem. */
const CASE_FIXTURE: Readonly<Record<keyof typeof CASES, readonly [id: string, variant: number]>> = {
  P001: ['F1', 0], P002: ['F2', 0], P003: ['F7', 0], P004: ['F8', 0], P005: ['F9', 0], P006: ['F10', 0], P101: ['F11', 0], P102: ['F12', 0], P103: ['F13', 0],
  P104: ['F14', 0], P105: ['F15', 0], P106: ['F16', 0], P107: ['F17', 0], P108: ['F18', 1],
};

describe('the given data of the cases', () => {
  it.each(Object.keys(CASES) as (keyof typeof CASES)[])('%s is its fixture case', (key) => {
    const c: DriveCase = CASES[key], [id, v] = CASE_FIXTURE[key];
    const has = (name: string) => inputOfCase(id, name, v) as number;
    expect(c.drive).toBe(inputOfCase(id, 'drive', v));
    close(c.d1Mm, 1000 * has('driverDiameterM'), 'driver');
    close(c.d2Mm, 1000 * has('drivenDiameterM'), 'driven');
    if (c.lengthM !== undefined) close(c.lengthM, has('beltLengthM'), 'length');
    // The shaft distance of the two speed questions is a stand-in that their answers do not depend on.
    else close(c.cMm!, 1000 * has('centreDistanceM'), 'centres');
    if (c.tMm !== undefined) close(c.tMm, 1000 * has('beltThicknessM'), 'thickness');
    if (c.slipPercent !== undefined) close(c.slipPercent, 100 * has('slip'), 'slip');
    if (c.revPerMin !== undefined) close(c.revPerMin, revs(has('driverSpeedRadPerS')), 'speed');
  });
  it('the second part of the last question takes the belt that the first refuses', () => {
    close(P108_SHORT_BELT_M, inputOfCase('F18', 'beltLengthM') as number, 'short belt');
    close(P108_SHORT_BELT_M, inputOfCase('F19', 'beltLengthM') as number, 'short open belt');
  });
});

describe('answers, margins and slips against the reference', () => {
  it('there are three worked problems, each with its practice problem, and eight questions', () => {
    expect(solved.map((p) => `${p.id} ${p.kind}`)).toEqual(['F05-P001 worked', 'F05-P002 worked', 'F05-P005 worked', 'F05-P003 practice', 'F05-P004 practice', 'F05-P006 practice']);
    expect(items.map((p) => `${p.id} ${p.lo} ${p.kind}`)).toEqual(['F05-P101 LO1 item', 'F05-P102 LO1 item', 'F05-P103 LO2 item', 'F05-P104 LO2 item', 'F05-P105 LO3 item', 'F05-P106 LO3 item', 'F05-P107 LO4 item', 'F05-P108 LO4 item']);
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

const shown = (p: F05Problem) => p.fields.map((f) => (f.kind === 'choice' ? String(f.answer) : f.expected.toFixed(f.decimals)));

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

  it.each(all.filter((x) => x.kind !== 'worked'))('$id gives no marked number of its own away in a hint or a reply', (p) => {
    const says = [...(p.hints ?? []), ...strings(Object.values(p.advice!).map((a) => ('slips' in a ? [a.otherwise, a.slips.map((s) => s.says)] : a)))];
    // Numbers of the givens are not an answer handed over: 180° or a diameter named in a sentence.
    const givens = (p.given ?? []).join(' ');
    for (const f of p.fields) {
      if (f.kind === 'choice') continue;
      const answer = f.expected.toFixed(f.decimals);
      if (givens.includes(answer)) continue;
      for (const s of says) expect(s, `${p.id} ${f.id}`).not.toMatch(new RegExp(`(?<![\\d.])${answer.replace('.', '\\.')}(?!\\.?\\d)`));
    }
  });

  it.each(all.filter((x) => x.kind !== 'worked'))('$id shows the sentence of each slip', (p) => {
    p.fields.forEach((f, i) => {
      const advice = p.advice![f.id]!, values = shown(p);
      if (f.kind === 'choice') {
        (advice as readonly string[]).forEach((says, option) => {
          if (option === f.answer) return;
          values[i] = String(option);
          expect(adviceFor(p, values, markAll(values, p.fields)), `${f.id} ${option}`).toContain(says);
          expect(says.length).toBeGreaterThan(0);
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

/** Constants of the formulas and counting words that the text writes as figures. */
const CONSTANTS = [1, 2, 4, 8, 60, 180, 360];
/** Given data of a case and the plain arithmetic on it that the text prints: radii, their sum and difference, thick diameters, shares. */
function given(c: DriveCase): number[] {
  const r = Math.min(c.d1Mm, c.d2Mm) / 2, R = Math.max(c.d1Mm, c.d2Mm) / 2, sum = R + r, diff = R - r;
  const t = c.tMm, s = c.slipPercent;
  return [
    c.d1Mm, c.d2Mm, c.d1Mm / 1000, c.d2Mm / 1000, r, R, sum, diff, sum / 1000,
    // 8(R ∓ r)² in metres, under the square root of the short formula
    8 * (sum / 1000) ** 2, 8 * (diff / 1000) ** 2,
    ...(c.cMm === undefined ? [] : [c.cMm, c.cMm / 1000, 2 * c.cMm, sum / c.cMm, diff / c.cMm]),
    ...(c.lengthM === undefined ? [] : [c.lengthM]),
    ...(t === undefined ? [] : [t, c.d1Mm + t, c.d2Mm + t]),
    ...(s === undefined ? [] : [s, 1 - s / 100, 1 + s / 100]),
    ...(c.revPerMin === undefined ? [] : [c.revPerMin]),
  ];
}
const PROBLEM_NUMBERS: Readonly<Record<string, number[]>> = {
  'F05-P001': [...pool(['F1'], ['p001', 'preset']), ...given(CASES.P001)],
  // the open drive on the same pulleys, for the comparison
  'F05-P002': [...pool(['F1', 'F2'], ['preset']), ...given(CASES.P002)],
  'F05-P005': [...pool(['F9'], ['p005', 'preset.piSum']), ...given(CASES.P005)],
  'F05-P003': [...pool(['F7'], ['p003']), ...given(CASES.P003)],
  'F05-P004': [...pool(['F8'], ['p004']), ...given(CASES.P004)],
  'F05-P006': [...pool(['F10'], ['p006']), ...given(CASES.P006)],
  'F05-P101': [...pool(['F11'], ['p101']), ...given(CASES.P101)],
  'F05-P102': [...pool(['F12'], ['p102']), ...given(CASES.P102)],
  'F05-P103': [...pool(['F13'], ['p103']), ...given(CASES.P103)],
  'F05-P104': [...pool(['F14'], ['p104']), ...given(CASES.P104)],
  'F05-P105': [...pool(['F15'], ['p105']), ...given(CASES.P105)],
  'F05-P106': [...pool(['F16'], ['p106']), ...given(CASES.P106)],
  'F05-P107': [...pool(['F17'], ['p107']), ...given(CASES.P107)],
  'F05-P108': [...pool(['F18', 'F19'], ['p108']), ...given(CASES.P108), P108_SHORT_BELT_M],
};

describe('every number a learner reads', () => {
  it.each(all)('$id', (p) => {
    const figure = p.figure ? figureTexts()[p.figure]! : null;
    expect(strangers([...strings({ ...p, advice: p.advice ?? {} }), ...strings(figure)], [...CONSTANTS, ...PROBLEM_NUMBERS[p.id]!])).toEqual([]);
  });

  /** The drive the written sections follow: 200 and 500 mm, 1.2 m, 5 mm, 3 %, 900 rev/min. */
  const PRESET = given(CASES.P001);

  it('the figures of the written sections', () => {
    const { p001: _a, p002: _b, p005: _c, ...reading } = figureTexts();
    void _a; void _b; void _c;
    // "a scale bar marked 5 m/s"
    const allowed = [...CONSTANTS, 5, ...PRESET, ...pool(['F1', 'F2'], ['p001'])];
    expect(strangers(strings(reading), allowed)).toEqual([]);
  });

  it('the note beside the questions', () => {
    const margins = [SPEED, ANGLE, LENGTH, DIFFERENCE, CENTRE].flatMap(([fixed, part]) => [fixed!, 100 * part!]);
    expect(strangers([ASSESSMENT_NOTE], margins)).toEqual([]);
  });

  it('the Overview, Concepts and Recap', () => {
    // the close crossed drive (400 mm), the 3 m belt, the 10 mm move and the quick check's 500 to 200 mm pulleys at 360 rev/min
    const allowed = [...CONSTANTS, ...PRESET, ...pool(['F1', 'F2', 'F5', 'F6'], ['preset', 'p001', 'check']), metadata.estimatedMinutes, 10, 20, 0.03, 400];
    expect(strangers([...strings(lesson), ...strings(predictions), ...strings(glossary, []), ...strings(neighbours, ['to'])], allowed)).toEqual([]);
  });

  it('nothing a learner reads is broken or names an internal id', () => {
    const texts = [...strings(all), ...strings(lesson), ...strings(predictions, []), ...strings(figureTexts(), []), ...strings(glossary, []), ...strings(neighbours, ['to']), ASSESSMENT_NOTE];
    for (const text of texts) expect(text).not.toMatch(/undefined|NaN|Infinity|infeasible|invalid|\$\{|F0\d|−0(?![.\d])|\bLO\d|\bM-[a-e]\b/);
    // a symbol written with an underscore, such as C_new
    for (const text of texts) expect(text).not.toMatch(/\w_\w/);
  });
});

describe('the reading sections', () => {
  it('say that the content is a draft and what comes before, and leave the time to the shared page', () => {
    expect(lesson.scope.endsWith('Draft content, faculty review pending.')).toBe(true);
    expect(strings(lesson.overview.paragraphs).filter((p) => /minutes/.test(p))).toEqual([]);
    expect(ASSESSMENT_NOTE).not.toContain('at a time');
    expect(lesson.overview.prior.map((p) => [p.to, p.label])).toEqual([['/lab/G01/concepts', 'Gear terminology and ratio']]);
    expect(neighbours.next.title).toBe('Belt tension and power');
  });

  it('every concept has one quick check, one right reply, a figure that exists and a line to predict', () => {
    expect(lesson.concepts).toHaveLength(6);
    const figures = figureTexts();
    expect(figures[lesson.overview.figure]).toBeDefined();
    expect(Object.keys(predictions)).toEqual(lesson.concepts.map((c) => c.id));
    for (const c of lesson.concepts) {
      expect(figures[c.figure!], c.id).toBeDefined();
      expect(c.check!.replies, c.id).toHaveLength(c.check!.options.length);
      expect(c.check!.options[c.check!.answer], c.id).toBeDefined();
      expect(c.check!.replies[c.check!.answer], c.id).toMatch(/^Right/);
    }
  });

  it('the answers of the quick checks agree with the reference', () => {
    const [tangent, wrap, len, speedCheck, direction, fit] = lesson.concepts.map((c) => c.check!.options[c.check!.answer]!);
    expect(tangent).toBe('R + r');
    // the belt covers less than half of the small pulley; a crossed belt is longer
    expect(deg(out('F1', W1))).toBeLessThan(180);
    expect(wrap).toBe('Less than half');
    expect(out('F2', LEN)).toBeGreaterThan(out('F1', LEN));
    expect(len).toBe('It grows');
    expect(speedCheck).toBe(`At ${L('check.speed').toFixed(0)} rev/min`);
    expect(direction).toBe('Anticlockwise');
    expect(Math.abs(mm(L('preset.moved10mm')) - 20)).toBeLessThan(0.5);
    expect(fit).toBe('20 mm');
  });
});

describe('what is to be found', () => {
  it('is said for every worked and practice problem, in the manuscript’s words, and for no question', () => {
    const manuscript = readFileSync(new URL('../draft/content.md', import.meta.url), 'utf8').replaceAll('\'', '’');
    const written = [...manuscript.matchAll(/\*\*Find\.\*\* (.+?)\r?\n/g)].map((m) => m[1]!);
    // The manuscript writes its problems in the order P001, P002, P003, P004, P005, P006.
    const shown = ['F05-P001', 'F05-P002', 'F05-P003', 'F05-P004', 'F05-P005', 'F05-P006'].map((id) => byId(id).find);
    expect(shown).toEqual(written);
    expect(items.filter((p) => p.find !== undefined)).toEqual([]);
  });
});

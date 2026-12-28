// Every answer, margin, common slip and printed number of content.ts and lesson.ts against ../draft/fixtures.json, which the
// independent reference wrote without the model. A number that the fixtures do not hold must be given data of the case, arithmetic
// on given data that this file works out itself, or a constant of a formula; anything else fails.
import { describe, expect, it } from 'vitest';
import { adviceFor } from '../../../src/shared/gears/lesson';
import { markAll, markNumber, tolerance } from '../../../src/shared/learning/grade';
import type { ChoiceField, NumberField } from '../../../src/shared/learning/grade';
import { ASSESSMENT_NOTE, CASES, MARKING_NOTE, METHODS, METHODS_INTRO, P102_AT_MM, P105_INNER_MM, items, solved } from '../content';
import type { F03Problem, ProblemCase } from '../content';
import { glossary, lesson, neighbours } from '../lesson';
import { metadata } from '../topic';
import { figureTexts } from '../view';
import { casesOf, inputOfCase, lessonValue, out, pool, property, strangers, strings } from './reference';

const all = [...solved, ...items];
const byId = (id: string): F03Problem => all.find((p) => p.id === id)!;
const L = lessonValue;

// SSOT 3.6: the fixed part and the part of the value of each margin.
const TORQUE = [0.005, 0.01], POWER = [0.5, 0.01], KW = [0.0005, 0.01], PRESSURE = [0.0005, 0.005], RADIUS = [0.05, 0.002], FORCE = [0.5, 0.005], PCT = [0.05, 0.005], PCT2 = [0.03, 0];

interface Num { readonly value: number; readonly decimals: number; readonly margin: readonly number[]; readonly slips: readonly number[] }
type Ref = Readonly<Record<string, Num | string>>;
const n = (value: number, margin: readonly number[], decimals: number, slips: readonly number[] = []): Num => ({ value, decimals, margin, slips });
const t = (value: number, slips: readonly number[] = []) => n(value, TORQUE, value >= 99.995 ? 1 : 2, slips);
const w = (value: number, slips: readonly number[] = []) => n(value, POWER, 0, slips);
const kw = (watts: number, slips: readonly number[] = []) => n(watts / 1000, KW, 2, slips);
const mpa = (pa: number, slips: readonly number[] = []) => n(pa / 1e6, PRESSURE, 3, slips);
const rf = (m: number, slips: readonly number[] = []) => n(1000 * m, RADIUS, 2, slips);
const newtons = (value: number, slips: readonly number[] = []) => n(value, FORCE, 0, slips);
const pc = (value: number, slips: readonly number[] = []) => n(value, PCT, 1, slips);
const pc2 = (value: number, slips: readonly number[] = []) => n(value, PCT2, 2, slips);
const count = (value: number, slips: readonly number[] = []) => n(value, [0, 0], 0, slips);

/** The outputs of a fixture case by their short names. */
const of = (id: string, variant = 0) => {
  const o = (name: string) => out(id, name, variant);
  return {
    up: o('pressurePa.uniformPressure'), pin: () => o('innerEdgePressurePa.uniformWear'), pout: o('outerEdgePressurePa.uniformWear'),
    rfUp: o('frictionRadiusM.uniformPressure'), rfUw: o('frictionRadiusM.uniformWear'),
    mUp: o('frictionTorqueNm.uniformPressure'), mUw: o('frictionTorqueNm.uniformWear'),
    pUp: o('powerLostW.uniformPressure'), pUw: o('powerLostW.uniformWear'),
  };
};
const f1 = of('F1'), f9 = of('F9'), f10 = of('F10'), f11 = of('F11'), f13 = of('F13'), f14 = of('F14'), f15 = of('F15'), f16 = of('F16');
const f17 = of('F17'), f19 = of('F19'), f19n = of('F19', 1), f20 = of('F20'), f22 = of('F22');
const UP = (pa: number) => pa / 1e6;

/** Every field of every problem, from the fixtures. A string is the right option of a choice. */
const REFERENCE: Readonly<Record<string, Ref>> = {
  'F03-P001': {
    pup: mpa(f1.up), pin: mpa(f1.pin()), pout: mpa(f1.pout), rfup: rf(f1.rfUp), rfuw: rf(f1.rfUw), mup: t(f1.mUp), muw: t(f1.mUw), powup: w(f1.pUp), powuw: w(f1.pUw),
    nc: count(out('F8', 'collarsNeeded')), pc: n(L('two.pressure'), PRESSURE, 3), lead: 'Uniform pressure', pct: pc(L('preset.percentMore')),
  },
  'F03-P002': {
    pup: mpa(f9.up), rfup: rf(f9.rfUp), mup: t(f9.mUp), powup: w(f9.pUp), rfuw: rf(f9.rfUw), muw: t(f9.mUw), powuw: w(f9.pUw), pout: mpa(f9.pout), centre: 'No limit',
  },
  'F03-P003': {
    N: newtons(out('F10', 'normalForceN')), rfup: rf(f10.rfUp), rfuw: rf(f10.rfUw), mup: t(f10.mUp), muw: t(f10.mUw), powup: kw(f10.pUp), powuw: kw(f10.pUw),
    flatup: t(f11.mUp), flatuw: t(f11.mUw),
  },
  'F03-P004': {
    nc: count(out('F12', 'collarsNeeded'), [out('F12', 'collarsNeeded') - 1]),
    pc: mpa(f13.up, [L('p004.slipOnePressure'), L('p004.slipSevenPressure')]),
    mup: t(f13.mUp, [L('p004.slipTimesEightUp'), L('p004.slipOneCollarUp'), f13.mUw]),
    powup: w(f13.pUp, [L('p004.slipRevPerMinUp'), f13.pUw]),
    muw: t(f13.mUw, [L('p004.slipTimesEightUw'), L('p004.slipOneCollarUw'), f13.mUp]),
    powuw: w(f13.pUw, [L('p004.slipRevPerMinUw')]),
    pin: mpa(f13.pin(), [L('p004.slipInnerOne'), UP(f13.pout)]),
    pout: mpa(f13.pout, [L('p004.slipOuterOne'), UP(f13.pin())]),
  },
  'F03-P005': {
    pup: mpa(f14.up, [L('p005.slipHoleForgotten'), L('p005.slipDoubledRadii')]),
    pin: mpa(f14.pin(), [UP(f14.pout), UP(f14.up)]),
    pout: mpa(f14.pout, [UP(f14.pin()), UP(f14.up)]),
    rfup: rf(f14.rfUp, [1000 * f14.rfUw]), rfuw: rf(f14.rfUw, [1000 * f14.rfUp]),
    mup: t(f14.mUp, [f14.mUw, L('p005.slipOuterRadius')]), muw: t(f14.mUw, [f14.mUp, L('p005.slipOuterRadius')]),
    powup: w(f14.pUp, [L('p005.slipRevPerMinUp'), f14.pUw]), powuw: w(f14.pUw, [L('p005.slipRevPerMinUw'), f14.pUp]),
    pct: pc2(L('p005.percentMore'), [L('p005.slipLargerTorque')]),
  },
  'F03-P006': {
    N: newtons(out('F15', 'normalForceN'), [L('p006.slipLoad'), L('p006.slipTimesSin')]),
    mup: t(f15.mUp, [L('p006.slipFlatUp'), L('p006.slipTimesSinUp'), f15.mUw]), powup: w(f15.pUp, [L('p006.slipFlatPowerUp')]),
    muw: t(f15.mUw, [L('p006.slipFlatUw'), L('p006.slipTimesSinUw'), f15.mUp]), powuw: w(f15.pUw, [L('p006.slipFlatPowerUw')]),
  },
  'F03-P007': {
    rfuw: rf(f16.rfUw, [1000 * f16.rfUp]), muw: t(f16.mUw, [f16.mUp]), rfup: rf(f16.rfUp, [1000 * f16.rfUw]), mup: t(f16.mUp, [f16.mUw]),
    match: 'Uniform wear', pct: pc2(L('p007.percentMore'), [L('p007.slipLargerTorque')]),
  },
  'F03-P101': {
    pup: mpa(f17.up, [L('p101.slipDoubledRadii')]), pin: mpa(f17.pin(), [UP(f17.pout), UP(f17.up)]), pout: mpa(f17.pout, [UP(f17.pin()), UP(f17.up)]),
  },
  'F03-P102': {
    centre: 'No limit',
    p10: mpa(out('F18', 'pressurePa.uniformWear', 0, P102_AT_MM / 1000), [L('p102.uniformPressure'), L('p102.slipNoTwo')]),
    pedge: mpa(out('F18', 'pressurePa.uniformWear', 0, CASES.P102.outerMm / 1000), [L('p102.uniformPressure')]),
    load: newtons(property('F18', 'load inside 10 mm radius, N'), [L('p102.slipAreaShare'), L('p102.slipWholeLoad')]),
  },
  'F03-P103': {
    M: t(f19.mUw, [L('p103.slipUniformPressure'), L('p103.slipDoubledRadii')]),
    P: kw(f19.pUw, [L('p103.slipRevPerMin'), L('p103.slipPressurePower'), L('p103.slipDoubledPower')]),
    Mn: t(f19n.mUw, [L('p103.slipWholeLoadEach'), L('p103.eachTorque')]),
  },
  'F03-P104': {
    M: t(f20.mUp, [L('p104.slipFlat'), L('p104.slipWear'), L('p104.slipFlatWear'), L('p104.slipTimesSin'), L('p104.slipCosine')]),
    P: w(f20.pUp, [L('p104.slipFlatPower'), L('p104.slipWearPower'), L('p104.slipRevPerMin')]),
  },
  'F03-P105': {
    order: '12 mm, then 32 mm, then 44 mm',
    d12: pc(L('p105.ri12.percentMore'), [L('p105.ri12.slipLargerTorque')]),
    d32: pc(L('p105.ri32.percentMore'), [L('p105.ri32.slipLargerTorque')]),
    d44: pc(L('p105.ri44.percentMore'), [L('p105.ri44.slipLargerTorque')]),
  },
  'F03-P106': {
    which: 'Uniform wear', M: t(f22.mUw, [f22.mUp]), Mother: t(f22.mUp, [f22.mUw]), where: 'At the inner edge',
    pmax: mpa(f22.pin(), [L('p106.slipOuter'), L('p106.slipUniform')]),
  },
};

const close = (got: number, want: number, what: string) => expect(Math.abs(got - want), `${what}: got ${got}, want ${want}`).toBeLessThanOrEqual(1e-9 * Math.max(1, Math.abs(want)));
const sorted = (xs: readonly number[]) => [...xs].sort((a, b) => a - b);

/** The fixture case that holds the given data of each problem. */
const CASE_FIXTURE: Readonly<Record<keyof typeof CASES, string>> = {
  P001: 'F1', P002: 'F9', P003: 'F10', P004: 'F12', P005: 'F14', P006: 'F15', P007: 'F16', P101: 'F17', P102: 'F18', P103: 'F19', P104: 'F20', P105: 'F21', P106: 'F22',
};

describe('the given data of the cases', () => {
  it.each(Object.keys(CASES) as (keyof typeof CASES)[])('%s is its fixture case', (key) => {
    const c: ProblemCase = CASES[key], id = CASE_FIXTURE[key];
    close(c.loadN, inputOfCase(id, 'loadN'), 'load');
    close(c.innerMm, 1000 * inputOfCase(id, 'innerRadiusM'), 'inner');
    close(c.outerMm, 1000 * inputOfCase(id, 'outerRadiusM'), 'outer');
    // The pressure questions turn no shaft in their fixtures, and their problems give no speed or coefficient.
    if (key !== 'P101' && key !== 'P102') { close(c.mu, inputOfCase(id, 'mu'), 'mu'); close(c.revPerMin, inputOfCase(id, 'speedRevPerMin'), 'speed'); }
    if (c.halfAngleDeg !== undefined) close((c.halfAngleDeg * Math.PI) / 180, inputOfCase(id, 'halfAngleRad'), 'angle');
    if (key === 'P103') close(c.collars!, inputOfCase(id, 'collars', 1), 'collars');
    if (key === 'P004') close(c.allowedMPa! * 1e6, inputOfCase(id, 'allowedPressurePa'), 'allowed');
    if (key === 'P001') close(c.allowedMPa! * 1e6, inputOfCase('F8', 'allowedPressurePa'), 'allowed');
  });
  it('the three bearings of the fifth question are its fixture cases', () => {
    expect(casesOf('F21').map((_, i) => Math.round(1000 * inputOfCase('F21', 'innerRadiusM', i)))).toEqual([...P105_INNER_MM]);
    P105_INNER_MM.forEach((mm, i) => close(L(`p105.ri${mm}.percentMore`), 100 * (out('F21', 'torqueRatio', i) - 1), `ratio of ${mm}`));
  });
});

describe('answers, margins and slips against the reference', () => {
  it('there are three worked problems, four practice problems and two questions for each objective', () => {
    expect(solved.map((p) => `${p.id} ${p.kind}`)).toEqual(['F03-P001 worked', 'F03-P002 worked', 'F03-P003 worked', 'F03-P004 practice', 'F03-P005 practice', 'F03-P006 practice', 'F03-P007 practice']);
    expect(items.map((p) => `${p.id} ${p.lo} ${p.kind}`)).toEqual(['F03-P101 LO1 item', 'F03-P102 LO1 item', 'F03-P103 LO2 item', 'F03-P104 LO2 item', 'F03-P105 LO3 item', 'F03-P106 LO3 item']);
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
      if (num.integer) expect(want.margin, what).toEqual([0, 0]);
      else close(tolerance(num), want.margin[0]! + want.margin[1]! * Math.abs(want.value), `${what} margin`);
      const advice = p.advice?.[f.id];
      const slips = advice && 'slips' in advice ? advice.slips.map((s) => s.value) : [];
      expect(slips.length, `${what} slips`).toBe(want.slips.length);
      sorted(slips).forEach((s, i) => close(s, sorted(want.slips)[i]!, `${what} slip`));
    }
  });
});

const shown = (p: F03Problem) => p.fields.map((f) => (f.kind === 'choice' ? String(f.answer) : f.expected.toFixed(f.decimals)));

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
        const said = adviceFor(p, values, markAll(values, p.fields));
        // The one pair closer together than the margin: see the next test.
        if (p.id === 'F03-P104' && f.id === 'M' && typed === '31.55') continue;
        expect(said, what).toContain(s.says);
      }
      values[i] = '987654';
      expect(adviceFor(p, values, markAll(values, p.fields))).toContain(advice.otherwise);
    });
  });

  it('in the fourth question 31.50 and 31.55 lie inside one margin; the first of the list is shown, the sentence for both mistakes', () => {
    const p = byId('F03-P104'), values = shown(p);
    const sentence = (typed: string) => { values[0] = typed; return adviceFor(p, values, markAll(values, p.fields)); };
    expect(sentence('31.50')).toContain('new faces mean uniform pressure, and a cone divides by sin β');
    expect(sentence('31.55')).toContain('new faces mean uniform pressure, and a cone divides by sin β');
    expect(sentence('31.88')).toContain('Divide by sin β, do not multiply.');
  });
});

/** The places where a figure belongs to a formula or names a card. Only there is it taken out before the rest of a text is checked. */
const PLACES: readonly (readonly [RegExp, string])[] = [
  [/2π (× \d+|n) ?\/ ?60\b/g, ' $1'], // ω = 2π n / 60; the speed stays
  [/2π/g, ''], // p × r = W / (2π ...)
  [/\(2\/3\)/g, ''], [/\b2 rₒ \/ 3\b/g, ''], [/\brₒ \/ 2\b/g, ''], [/(?<=\))\/2\b/g, ''], // the friction radii
  [/\b2 × (\d+) \/ 3\b/g, '$1'], // the same with the radius put in
  [/4 \(1 \+ k \+ k²\) \/ \(3 \(1 \+ k\)²\)/g, ''], [/\b4\/3\b/g, ''], // the torque ratio
  [/\b100 × |\bmultiply by 100\b/g, ''], // a percentage
  [/\b(?:Worked examples?|Practice) [1-4](?:(?:, | and )[1-4])*/g, ''], // the cards by their names
];
const unplaced = (texts: readonly string[]) => texts.map((text) => PLACES.reduce((t, [place, rest]) => t.replace(place, rest), text));
/** Given data of a case and the plain arithmetic on it that the text prints. */
const given = (c: ProblemCase, extra: readonly number[] = []): number[] => [
  c.loadN, c.loadN / 1000, c.innerMm, c.outerMm, 2 * c.outerMm, c.outerMm - c.innerMm, c.mu, c.revPerMin,
  ...(c.halfAngleDeg === undefined ? [] : [c.halfAngleDeg]), ...(c.collars === undefined ? [] : [c.collars]), ...(c.allowedMPa === undefined ? [] : [c.allowedMPa]), ...extra,
];
const PROBLEM_NUMBERS: Readonly<Record<string, number[]>> = {
  'F03-P001': [...pool(['F1', 'F8'], ['p001', 'two', 'preset']), ...given(CASES.P001)],
  // "a diameter of 100 mm"
  'F03-P002': [...pool(['F9'], ['p002']), ...given(CASES.P002)],
  'F03-P003': [...pool(['F10', 'F11'], ['p003']), ...given(CASES.P003)],
  // 8 collars and 7 collars, the count being a fixture value
  'F03-P004': [...pool(['F12', 'F13'], ['p004']), ...given(CASES.P004, [out('F12', 'collarsNeeded') - 1])],
  // the exact difference of the two torques and the torque to four decimals are lesson values
  'F03-P005': [...pool(['F14'], ['p005']), ...given(CASES.P005)],
  'F03-P006': [...pool(['F15'], ['p006']), ...given(CASES.P006)],
  // "20 mm", the friction radius that the screw jack lesson gave
  'F03-P007': [...pool(['F16'], ['p007']), ...given(CASES.P007, [20])],
  'F03-P101': [...pool(['F17'], ['p101']), ...given(CASES.P101)],
  // one fifth of the radius
  'F03-P102': [...pool(['F18'], ['p102']), ...given(CASES.P102, [P102_AT_MM])],
  'F03-P103': [...pool(['F19'], ['p103']), ...given(CASES.P103, [CASES.P103.loadN / CASES.P103.collars])],
  'F03-P104': [...pool(['F20'], ['p104']), ...given(CASES.P104)],
  'F03-P105': [...pool(['F21'], ['p105']), ...given(CASES.P105, P105_INNER_MM)],
  'F03-P106': [...pool(['F22'], ['p106']), ...given(CASES.P106)],
};

describe('every number a learner reads', () => {
  it.each(all)('$id', (p) => {
    // The problem's figure shows given data only.
    const figure = p.figure ? figureTexts()[p.figure]! : null;
    expect(strangers(unplaced([...strings({ ...p, advice: p.advice ?? {} }), ...strings(figure)]), PROBLEM_NUMBERS[p.id]!)).toEqual([]);
  });

  it('the figures of the written sections', () => {
    const { p001: _a, p002: _b, p003: _c, ...reading } = figureTexts();
    void _a; void _b; void _c;
    const allowed = [...pool(['F1', 'F2', 'F3', 'F4', 'F6', 'F8'], ['strip', 'ring', 'preset', 'solid', 'narrow', 'two', 'sweep', 'cone60']),
      // the thin ring of the figure is drawn at 40 mm; a half of the 12 kN load on each of two collars; the 10 kN scale bar
      40, L('two.load') / 1000, 10];
    expect(strangers(unplaced(strings(reading)), allowed)).toEqual([]);
  });

  it('the notes beside the problems', () => {
    // the margins of SSOT 3.6
    const margins = [TORQUE, POWER, KW, PRESSURE, RADIUS, FORCE, PCT, PCT2].flatMap(([fixed, part]) => [fixed!, 100 * part!]);
    expect(strangers(unplaced([METHODS_INTRO, ...strings(METHODS, []), MARKING_NOTE, ASSESSMENT_NOTE]), margins)).toEqual([]);
  });

  it('the Overview, Concepts and Recap', () => {
    // 40 and 50 mm are two radii of the thin-ring table
    const allowed = [40, 50, ...pool(['F1', 'F2', 'F3', 'F4', 'F6', 'F7', 'F8'], ['strip', 'ring', 'preset', 'solid', 'narrow', 'two', 'sweep', 'cone60']), metadata.estimatedMinutes];
    expect(strangers(unplaced([...strings(lesson), ...strings(glossary, []), ...strings(neighbours, ['to'])]), allowed)).toEqual([]);
  });

  it('a figure outside its place in a formula is still a stranger', () => {
    expect(strangers(unplaced(['It gives 4 N and 60 mm.', 'ω = 2π × 240/60, p = W / (2π r), R_f = 2 rₒ / 3.']), [240])).toEqual(['4 in "It gives 4 N and 60 mm."', '60 in "It gives 4 N and 60 mm."']);
  });

  it('no symbol is written with a raw underscore where Unicode has the subscript', () => {
    // R_f and n_c stay: Unicode has no subscript f or c, and the shared pages print plain text.
    const texts = [...strings(all), ...strings(lesson), ...strings(figureTexts(), []), ...strings(glossary, []), ...strings(neighbours, ['to']), METHODS_INTRO, MARKING_NOTE, ASSESSMENT_NOTE];
    for (const text of texts) expect(text.replace(/\bR_f\b|\bn_c\b/g, '')).not.toMatch(/\w_\w/);
  });

  it('nothing a learner reads is broken or names an internal id', () => {
    const texts = [...strings(all), ...strings(lesson), ...strings(figureTexts(), []), ...strings(glossary, []), ...strings(neighbours, ['to']), METHODS_INTRO, MARKING_NOTE, ASSESSMENT_NOTE];
    for (const text of texts) expect(text).not.toMatch(/undefined|NaN|Infinity|infeasible|invalid|\$\{|F0\d|−0(?![.\d])|\bLO\d|\bM-[a-e]\b/);
  });
});

describe('the reading sections', () => {
  it('say that the content is a draft, how long the topic takes, and what comes before', () => {
    expect(lesson.scope.endsWith('Draft content, faculty review pending.')).toBe(true);
    // The shared Overview prints the study time from the manifest; the lesson text does not repeat it.
    expect(lesson.overview.paragraphs.join(' ')).not.toMatch(/minutes/);
    // The shared page lists the outcomes itself and prints the note directly under the guess, so neither is repeated or answered here.
    expect(lesson.overview.paragraphs.join(' ')).not.toContain('By the end of this topic');
    expect(lesson.overview.paragraphs.join(' ')).not.toMatch(/uniform|run-in|spread|where on the ring/i);
    expect(lesson.overview.guessNote).toBe('Write your guess down. The experiment will show you.');
    expect(lesson.overview.prior.map((p) => [p.to, p.label])).toEqual([['/lab/F01/concepts', 'Friction and inclined plane'], ['/lab/F02/concepts', 'Power screws and screw jack']]);
  });

  it('every concept has one quick check, one right reply and a figure that exists', () => {
    expect(lesson.concepts).toHaveLength(7);
    const figures = figureTexts();
    expect(figures[lesson.overview.figure]).toBeDefined();
    for (const c of lesson.concepts) {
      expect(figures[c.figure!], c.id).toBeDefined();
      expect(c.check!.replies, c.id).toHaveLength(c.check!.options.length);
      expect(c.check!.replies.map((r) => r.startsWith('Right.')), c.id).toEqual(c.check!.options.map((_, i) => i === c.check!.answer));
    }
    expect(lesson.concepts.map((c) => c.check!.answer)).toEqual([1, 0, 1, 0, 2, 0, 0]);
  });

  it('recalls one thing for each objective', () => {
    expect(lesson.recap.recall.map((r) => r.objective)).toEqual(['LO1', 'LO2', 'LO3']);
  });
});

// Every answer, margin, common slip and printed number of content.ts and lesson.ts against ../draft/fixtures.json, which the
// independent reference wrote without the model. A number that the fixtures do not hold must be given data of the case, arithmetic
// on given data that this file works out itself, or a constant of a formula; anything else fails.
import { describe, expect, it } from 'vitest';
import { adviceFor } from '../../../src/shared/gears/lesson';
import { markAll, markNumber, tolerance } from '../../../src/shared/learning/grade';
import type { ChoiceField, NumberField } from '../../../src/shared/learning/grade';
import { ASSESSMENT_NOTE, CASES, P002_ROUNDED, P005, SIZES, SLIPS, items, solved } from '../content';
import type { F04Problem, ProblemCase, SizeCase, SlipCase } from '../content';
import { glossary, lesson, neighbours } from '../lesson';
import { metadata } from '../topic';
import { ACTIVITIES, DEG, ENTRY_TEXT, addedPlateSentence, coneInput, figureTexts, flatSentence, foundSentence, moreLines, observeLines, rigLines, slipInput, slipSentences, stageText, stateSentences } from '../view';
import { inputOfCase, lessonValue, out, pool, strangers, strings } from './reference';

const all = [...solved, ...items];
const byId = (id: string): F04Problem => all.find((p) => p.id === id)!;
const L = lessonValue;

// SSOT 3.6: the fixed part and the part of the value of each margin.
const TORQUE = [0.005, 0.01], FINE = [0.005, 0.001], FINEST = [0.005, 0.0005], FORCE = [0.05, 0.01], KW = [0.0005, 0.01], PRESSURE = [0.0005, 0.005];
const SIZE = [0.05, 0.002], RATIO = [0.005, 0.005], SHARE = [0.05, 0.005], SPEED = [0.05, 0.002], TIME = [0.0005, 0.005], ENERGY = [0.5, 0.01];

interface Num { readonly value: number; readonly decimals: number; readonly margin: readonly number[]; readonly slips: readonly number[] }
type Ref = Readonly<Record<string, Num | string>>;
const n = (value: number, margin: readonly number[], decimals: number, slips: readonly number[] = []): Num => ({ value, decimals, margin, slips });
const t = (value: number, slips: readonly number[] = [], margin: readonly number[] = TORQUE) => n(value, margin, value >= 99.995 ? 1 : 2, slips);
const newtons = (value: number, slips: readonly number[] = [], decimals = 0) => n(value, FORCE, decimals, slips);
const kw = (watts: number, slips: readonly number[] = []) => n(watts / 1000, KW, 2, slips);
const mpa = (pa: number, slips: readonly number[] = []) => n(pa / 1e6, PRESSURE, 3, slips);
const mm = (m: number, slips: readonly number[] = [], decimals = 1) => n(1000 * m, SIZE, decimals, slips);
const speed = (value: number, slips: readonly number[] = []) => n(value, SPEED, 1, slips);
const time = (value: number, slips: readonly number[] = []) => n(value, TIME, 3, slips);
const joules = (value: number, slips: readonly number[] = []) => n(value, ENERGY, 0, slips);
const count = (value: number, slips: readonly number[] = []) => n(value, [0, 0], 0, slips);
const UW = 'capacityNm.uniformWear', UP = 'capacityNm.uniformPressure', INNER = 'innerEdgePressurePa.uniformWear';
const NEED = 'springForceForDemandN.uniformWear', PEAK = 'powerAtCapacityW.uniformWear';

/** Every field of every problem, from the fixtures. A string is the right option of a choice. */
const REFERENCE: Readonly<Record<string, Ref>> = {
  'F04-P001': {
    pairs: count(out('F1', 'pairs')), force: newtons(out('F1', 'forcePerPairN')), muw: t(out('F1', UW)), mup: t(out('F1', UP)),
    powuw: kw(out('F1', PEAK)), powup: kw(out('F1', 'powerAtCapacityW.uniformPressure')), state: 'Slips', wneed: newtons(out('F1', NEED)),
  },
  'F04-P002': {
    ri: mm(out('F15', 'innerRadiusM')), ro: mm(out('F15', 'outerRadiusM')), w: newtons(out('F15', 'springForceN')),
    wr: newtons(inputOfCase('F10', 'springForceN')), mr: t(out('F10', UW)), state: 'Holds',
  },
  'F04-P003': {
    wc: speed(out('F12', 'commonSpeedRadPerS')), t: time(out('F12', 'slipTimeS')), q: joules(out('F12', 'heatJ')), frac: n(100 * out('F12', 'heatFraction'), SHARE, 1),
    th: time(out('F17', 'slipTimeS')), work: joules(out('F17', 'workByEngineJ')), gain: joules(out('F17', 'energyToDrivenJ')), qh: joules(out('F17', 'heatJ')),
  },
  'F04-P007': {
    norm: newtons(out('F13', 'normalForcePerPairN')), muw: t(out('F13', UW), [], FINE), mup: t(out('F13', UP), [], FINE), pow: kw(out('F13', PEAK)),
    state: 'Slips', wneed: newtons(out('F13', NEED), [], 1), flat: t(out('F14', UW)),
  },
  'F04-P004': {
    pairs: count(out('F35', 'pairs'), [CASES.P004.engine + CASES.P004.gearbox]),
    muw: t(out('F35', UW), [L('p004.slipSharedTorque'), L('p004.slipFivePairs')]),
    mup: t(out('F35', UP), [out('F35', UW)]),
    pin: mpa(out('F35', INNER), [out('F35', 'outerEdgePressurePa.uniformWear') / 1e6, out('F35', 'innerEdgePressurePa.uniformPressure') / 1e6]),
    w60: newtons(out('F35', NEED), [L('p004.slipOnePairForce')]),
    p60: mpa(out('F35', INNER, 1), [out('F35', INNER) / 1e6]),
    stc: 'Holds',
    powc: kw(out('F35', 'powerTransmittedW', 2), [out('F35', PEAK, 2) / 1000, L('p004.slipRevPerMin') / 1000]),
  },
  'F04-P008': {
    ri: mm(out('F16', 'innerRadiusM'), [L('p008.slipOnePairInner')]), ro: mm(out('F16', 'outerRadiusM'), [L('p008.slipOnePairOuter')]),
    w: newtons(out('F16', 'springForceN'), [L('p008.slipEvenForce'), L('p008.slipOnePairForce')]),
  },
  'F04-P006': {
    wc: speed(out('F18', 'commonSpeedRadPerS'), [L('p006.slipMeanSpeed')]),
    t: time(out('F18', 'slipTimeS'), [L('p006.slipMeanTimeFirst'), L('p006.slipMeanTimeSecond')]),
    q: joules(out('F18', 'heatJ'), [out('F18', 'heatJ', 1)]),
    th: time(out('F18', 'slipTimeS', 1), [L('p006.slipRestTime'), out('F18', 'slipTimeS')]),
    work: joules(out('F18', 'workByEngineJ', 1), [out('F18', 'energyToDrivenJ', 1), L('p006.slipRestWork')]),
    gain: joules(out('F18', 'energyToDrivenJ', 1), [L('p006.slipRestGain')]),
    qh: joules(out('F18', 'heatJ', 1), [L('p006.slipHeatRestGain'), out('F18', 'heatJ'), L('p006.slipRestHeat')]),
  },
  'F04-P005': {
    ri: mm(inputOfCase('F11', 'innerRadiusM'), [L('p005.slipNoSineInner')], 2), ro: mm(inputOfCase('F11', 'outerRadiusM'), [L('p005.slipNoSineOuter')], 2),
    norm: newtons(out('F11', 'normalForcePerPairN'), [L('p005.slipTimesSinForce')]),
    muw: t(out('F11', UW), [L('p005.flatUw'), L('p005.slipTimesSinTorque'), L('p005.slipCosine')], FINEST),
    mup: t(out('F11', UP), [L('p005.slipFlatUp')], FINEST),
    flat: t(L('p005.flatUw'), [out('F11', UW)]),
    gain: n(out('F11', 'coneGain'), RATIO, 2, [L('p005.sin')]),
  },
  'F04-P101': {
    pairs: count(out('F21', 'pairs'), [CASES.P101.engine + CASES.P101.gearbox]), force: newtons(out('F21', 'forcePerPairN'), [L('p101.slipShared')]),
  },
  'F04-P102': {
    pairs: count(out('F22', 'pairs'), [CASES.P102.engine + CASES.P102.gearbox]), m: t(out('F22', UW), [L('p102.slipFourPairs'), L('p102.slipOnePair')]),
  },
  'F04-P103': {
    m: t(out('F23', UW), [L('p103.slipOnePair')]), state: 'Holds',
    pow: kw(out('F23', 'powerTransmittedW'), [out('F23', PEAK) / 1000, L('p103.slipRevPerMin') / 1000]),
  },
  'F04-P104': { w: newtons(out('F24', 'springForceForDemandN.uniformPressure'), [out('F24', NEED), L('p104.slipOnePair')]) },
  'F04-P109': {
    ri: mm(out('F36', 'innerRadiusM'), [L('p109.slipOnePairInner'), L('p109.slipNotSquaredInner')]),
    ro: mm(out('F36', 'outerRadiusM'), [L('p109.slipOnePairOuter'), L('p109.slipNotSquaredOuter')]),
    w: newtons(out('F36', 'springForceN'), [L('p109.slipEvenForce'), L('p109.slipOnePairForce')]),
  },
  'F04-P105': {
    norm: newtons(out('F25', 'normalForcePerPairN'), [L('p105.slipTimesSinForce'), L('p105.slipCosineForce')]),
    m: t(out('F25', UP), [L('p105.slipFlat'), L('p105.slipTimesSin'), L('p105.slipCosine')], FINE),
  },
  'F04-P106': {
    flatw: newtons(out('F26', NEED, 1), [L('p106.slipTimesSin')]),
    why: 'Its faces press with W / sin β, more than the force along the shaft',
  },
  'F04-P107': {
    wc: speed(out('F19', 'commonSpeedRadPerS'), [L('p107.slipMeanSpeed')]),
    t: time(out('F19', 'slipTimeS'), [L('p107.slipMeanTimeFirst'), L('p107.slipMeanTimeSecond')]),
    q: joules(out('F19', 'heatJ'), [L('p107.slipDriverOnly')]),
  },
  'F04-P108': {
    t: time(out('F20', 'slipTimeS')), work: joules(out('F20', 'workByEngineJ'), [out('F20', 'energyToDrivenJ')]),
    // the engine's whole work entered as heat; no reply for 0 J, because the margin of this answer would take 225 J for a typed 0
    q: joules(out('F20', 'heatJ'), [out('F20', 'workByEngineJ')]),
  },
};

const close = (got: number, want: number, what: string) => expect(Math.abs(got - want), `${what}: got ${got}, want ${want}`).toBeLessThanOrEqual(1e-9 * Math.max(1, Math.abs(want)));
const sorted = (xs: readonly number[]) => [...xs].sort((a, b) => a - b);

/** The fixture case that holds the given data of each problem. */
const CASE_FIXTURE: Readonly<Record<keyof typeof CASES, readonly [id: string, variant: number]>> = {
  P001: ['F1', 0], P004: ['F35', 2], P007: ['F13', 0], P101: ['F21', 0], P102: ['F22', 0], P103: ['F23', 0], P104: ['F24', 0], P105: ['F25', 0], P106: ['F26', 0],
};
const SLIP_FIXTURE: Readonly<Record<keyof typeof SLIPS, string>> = { P003: 'F12', P006: 'F18', P107: 'F19', P108: 'F20' };
const SIZE_FIXTURE: Readonly<Record<keyof typeof SIZES, string>> = { P002: 'F15', P008: 'F16', P109: 'F36' };

describe('the given data of the cases', () => {
  it.each(Object.keys(CASES) as (keyof typeof CASES)[])('%s is its fixture case', (key) => {
    const c: ProblemCase = CASES[key], [id, v] = CASE_FIXTURE[key];
    const has = (name: string) => inputOfCase(id, name, v);
    close(c.engine, has('discsDrivingSide'), 'engine side');
    close(c.gearbox, has('discsDrivenSide'), 'gearbox side');
    close(c.loadN, has('springForceN'), 'push');
    close(c.mu, has('mu'), 'mu');
    close(c.innerMm, 1000 * has('innerRadiusM'), 'inner');
    close(c.outerMm, 1000 * has('outerRadiusM'), 'outer');
    if (c.halfAngleDeg !== undefined) close((c.halfAngleDeg * Math.PI) / 180, has('halfAngleRad'), 'angle');
    // The problem of the five-pair pack and the motorcycle's last part give their demand in the variant used.
    if (c.demandNm !== undefined) close(c.demandNm, has('demandedTorqueNm'), 'demand');
    if (c.revPerMin !== undefined) close(c.revPerMin, has('speedRevPerMin'), 'speed');
  });
  it('the cone from its mean radius is its fixture case', () => {
    close(P005.loadN, inputOfCase('F11', 'springForceN'), 'push');
    close(P005.mu, inputOfCase('F11', 'mu'), 'mu');
    close((P005.halfAngleDeg * Math.PI) / 180, inputOfCase('F11', 'halfAngleRad'), 'angle');
    close(P005.meanMm, 500 * (inputOfCase('F11', 'innerRadiusM') + inputOfCase('F11', 'outerRadiusM')), 'mean radius');
    close(P005.faceMm * Math.sin((P005.halfAngleDeg * Math.PI) / 180), 1000 * (inputOfCase('F11', 'outerRadiusM') - inputOfCase('F11', 'innerRadiusM')), 'face width');
  });
  it.each(Object.keys(SLIPS) as (keyof typeof SLIPS)[])('%s slips as its fixture case', (key) => {
    const c: SlipCase = SLIPS[key], id = SLIP_FIXTURE[key];
    if (key !== 'P108') close(c.inertia1, inputOfCase(id, 'slip.inertiaDrivingKgM2'), 'I1');
    close(c.speed1, inputOfCase(id, 'slip.speedDrivingRadPerS'), 'w1');
    close(c.inertia2, inputOfCase(id, 'slip.inertiaDrivenKgM2'), 'I2');
    close(c.speed2, inputOfCase(id, 'slip.speedDrivenRadPerS'), 'w2');
    close(c.torqueNm, key === 'P003' ? out(id, UW) : inputOfCase(id, 'slip.slipTorqueNm'), 'M');
  });
  it.each(Object.keys(SIZES) as (keyof typeof SIZES)[])('%s is sized as its fixture case', (key) => {
    const c: SizeCase = SIZES[key], id = SIZE_FIXTURE[key];
    close(c.torqueNm, inputOfCase(id, 'targetTorqueNm'), 'torque');
    close(c.mu, inputOfCase(id, 'mu'), 'mu');
    close(c.allowedMPa * 1e6, inputOfCase(id, 'pressureLimitPa'), 'pressure');
    close(c.ratio, inputOfCase(id, 'radiusRatio'), 'ratio');
  });
  it('the second worked problem rounds to the ring of its fixture case', () => {
    close(P002_ROUNDED.innerMm, 1000 * inputOfCase('F10', 'innerRadiusM'), 'inner');
    close(P002_ROUNDED.outerMm, 1000 * inputOfCase('F10', 'outerRadiusM'), 'outer');
  });
});

describe('answers, margins and slips against the reference', () => {
  it('there are four worked problems, each with its practice problem, and nine questions', () => {
    expect(solved.map((p) => `${p.id} ${p.kind}`)).toEqual(['F04-P001 worked', 'F04-P002 worked', 'F04-P003 worked', 'F04-P007 worked', 'F04-P004 practice', 'F04-P008 practice', 'F04-P006 practice', 'F04-P005 practice']);
    expect(items.map((p) => `${p.id} ${p.lo} ${p.kind}`)).toEqual(['F04-P101 LO1 item', 'F04-P102 LO1 item', 'F04-P103 LO2 item', 'F04-P104 LO2 item', 'F04-P109 LO2 item', 'F04-P105 LO3 item', 'F04-P106 LO3 item', 'F04-P107 LO4 item', 'F04-P108 LO4 item']);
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

const shown = (p: F04Problem) => p.fields.map((f) => (f.kind === 'choice' ? String(f.answer) : f.expected.toFixed(f.decimals)));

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
        expect(adviceFor(p, values, markAll(values, p.fields)), what).toContain(s.says);
      }
      values[i] = '987654';
      expect(adviceFor(p, values, markAll(values, p.fields))).toContain(advice.otherwise);
    });
  });
});

/** Constants of the formulas and counting words that the text writes as figures. */
const CONSTANTS = [1, 2, 3, 4, 5, 60];
/** Given data of a ring case and the plain arithmetic on it that the text prints. */
const given = (c: ProblemCase, extra: readonly number[] = []): number[] => [
  c.engine, c.gearbox, c.engine + c.gearbox, c.loadN, c.loadN / 1000, c.mu, c.innerMm, c.outerMm, c.innerMm / 1000, c.outerMm / 1000, (c.outerMm - c.innerMm) / 1000,
  ...(c.halfAngleDeg === undefined ? [] : [c.halfAngleDeg]), ...(c.demandNm === undefined ? [] : [c.demandNm]), ...(c.revPerMin === undefined ? [] : [c.revPerMin]), ...extra,
];
const slipGiven = (c: SlipCase): number[] => [
  c.inertia1, c.speed1, c.inertia2, c.speed2, c.torqueNm, c.inertia1 + c.inertia2, c.inertia1 * c.speed1 + c.inertia2 * c.speed2, c.torqueNm / c.inertia1, c.torqueNm / c.inertia2,
];
/** The limit in pascals, k² − 1 and the product under rᵢ³, as the working writes them. */
const sizeGiven = (c: SizeCase): number[] => [c.torqueNm, c.mu, c.allowedMPa, c.allowedMPa * 1e6, c.ratio, c.ratio ** 2 - 1, 2 * c.mu * Math.PI * c.allowedMPa * 1e6 * (c.ratio ** 2 - 1)];
const sin = (deg: number) => Math.sin((deg * Math.PI) / 180);
const PROBLEM_NUMBERS: Readonly<Record<string, number[]>> = {
  // the radii in millimetres, cubed and squared, for the friction radius
  'F04-P001': [...pool(['F1'], ['p001']), ...given(CASES.P001, [CASES.P001.outerMm ** 3 - CASES.P001.innerMm ** 3, CASES.P001.outerMm ** 2 - CASES.P001.innerMm ** 2])],
  'F04-P002': [...pool(['F10', 'F15'], ['p002']), ...sizeGiven(SIZES.P002), P002_ROUNDED.innerMm, P002_ROUNDED.outerMm, P002_ROUNDED.innerMm / 1000, (P002_ROUNDED.outerMm - P002_ROUNDED.innerMm) / 1000],
  'F04-P003': [...pool(['F12', 'F17'], ['p003']), ...slipGiven(SLIPS.P003)],
  'F04-P007': [...pool(['F13', 'F14'], ['p007']), ...given(CASES.P007)],
  // "a motorcycle" of three and two discs, 60 N·m asked, the 1.5 kN spring
  'F04-P004': [...pool(['F35'], ['p004']), ...given(CASES.P004)],
  'F04-P008': [...pool(['F16'], ['p008']), ...sizeGiven(SIZES.P008)],
  'F04-P006': [...pool(['F18'], ['p006']), ...slipGiven(SLIPS.P006)],
  // half the face width, and the sine of the half-angle
  'F04-P005': [...pool(['F11'], ['p005']), P005.halfAngleDeg, P005.meanMm, P005.faceMm, P005.faceMm / 2, P005.loadN, P005.mu, sin(P005.halfAngleDeg)],
  'F04-P101': [...pool(['F21'], ['p101']), ...given(CASES.P101)],
  // the friction radius that the question states, the middle of the stand-in ring, in mm and in metres
  'F04-P102': [...pool(['F22'], ['p102']), ...given(CASES.P102), (CASES.P102.innerMm + CASES.P102.outerMm) / 2, (CASES.P102.innerMm + CASES.P102.outerMm) / 2000],
  'F04-P103': [...pool(['F23'], ['p103']), ...given(CASES.P103), (2 * Math.PI * CASES.P103.revPerMin) / 60],
  // the push found, which the run-in check puts back
  'F04-P104': [...pool(['F24'], ['p104']), ...given(CASES.P104)],
  'F04-P109': [...pool(['F36'], ['p109']), ...sizeGiven(SIZES.P109)],
  'F04-P105': [...pool(['F25'], ['p105']), ...given(CASES.P105)],
  'F04-P106': [...pool(['F26'], ['p106']), CASES.P106.halfAngleDeg, CASES.P106.loadN],
  'F04-P107': [...pool(['F19'], ['p107']), ...slipGiven(SLIPS.P107)],
  'F04-P108': [...pool(['F20'], ['p108']), SLIPS.P108.speed1, SLIPS.P108.inertia2, SLIPS.P108.speed2, SLIPS.P108.torqueNm, SLIPS.P108.torqueNm / SLIPS.P108.inertia2],
};

describe('every number a learner reads', () => {
  it.each(all)('$id', (p) => {
    // The problem's figure shows given data only.
    const figure = p.figure ? figureTexts()[p.figure]! : null;
    expect(strangers([...strings({ ...p, advice: p.advice ?? {} }), ...strings(figure)], [...CONSTANTS, ...PROBLEM_NUMBERS[p.id]!])).toEqual([]);
  });

  it('the figures of the written sections', () => {
    const { p001: _a, p002: _b, p003: _c, p007: _d, ...reading } = figureTexts();
    void _a; void _b; void _c; void _d;
    const allowed = [...CONSTANTS, ...pool(['F1', 'F10', 'F12'])];
    expect(strangers(strings(reading), allowed)).toEqual([]);
  });

  it('the note beside the questions', () => {
    // the margins of SSOT 3.6, and the question whose torque is marked more closely
    const margins = [TORQUE, FINE, FORCE, KW, SIZE, SPEED, TIME, ENERGY].flatMap(([fixed, part]) => [fixed!, 100 * part!]);
    expect(strangers([ASSESSMENT_NOTE], [...margins, items.findIndex((p) => p.id === 'F04-P105') + 1])).toEqual([]);
  });

  it('the Overview, Concepts and Recap', () => {
    // the speeds and demands of the examples and quick checks, the half-angles 30° and 12.5°, and the second friction torque
    const allowed = [...CONSTANTS, 30, ...pool(['F1', 'F9', 'F12', 'F15'], ['power', 'size240', 'size', 'a003', 'recall']), metadata.estimatedMinutes,
      SIZES.P002.torqueNm, 2 * SIZES.P002.torqueNm, SLIPS.P003.torqueNm / 2, 2000, 4000];
    expect(strangers([...strings(lesson), ...strings(glossary, []), ...strings(neighbours, ['to'])], allowed)).toEqual([]);
  });

  it('nothing a learner reads is broken or names an internal id', () => {
    const lab = (['A001', 'A002', 'A003'] as const).flatMap((id) => [...strings(ACTIVITIES[id]), ...moreLines(id), ...observeLines(id), ...rigLines(id), foundSentence(id)]);
    const stage = [...stateSentences(), ...slipSentences(slipInput(), 0.1), ...slipSentences(slipInput('held'), 1), ...slipSentences(slipInput(), 0.6), addedPlateSentence(), flatSentence(coneInput(90 * DEG)), stageText(), ENTRY_TEXT];
    const titles = [metadata.title, ...metadata.objectives.map((o) => o.title)];
    const texts = [...strings(all), ...strings(lesson), ...strings(figureTexts(), []), ...strings(glossary, []), ...strings(neighbours, ['to']), ASSESSMENT_NOTE, ...lab, ...stage, ...titles];
    for (const text of texts) expect(text).not.toMatch(/undefined|NaN|Infinity|infeasible|invalid|\$\{|F0\d|−0(?![.\d])|\bLO\d|\bM-[a-e]\b/);
  });
});

describe('the reading sections', () => {
  it('say that the content is a draft, how long the topic takes, and what comes before', () => {
    expect(lesson.scope.endsWith('Draft content, faculty review pending.')).toBe(true);
    // the shared page prints the study time from topic.ts
    expect(lesson.overview.paragraphs.join(' ')).not.toMatch(/minutes/);
    expect(lesson.overview.prior.map((p) => [p.to, p.label])).toEqual([['/lab/F03/concepts', 'Pivot and collar bearings'], ['/lab/F01/concepts', 'Friction and inclined plane']]);
  });

  it('every concept has one quick check, one right reply and a figure that exists', () => {
    expect(lesson.concepts).toHaveLength(7);
    const figures = figureTexts();
    expect(figures[lesson.overview.figure]).toBeDefined();
    for (const c of lesson.concepts) {
      expect(figures[c.figure!], c.id).toBeDefined();
      expect(c.check!.replies, c.id).toHaveLength(c.check!.options.length);
      expect(c.check!.replies.map((r) => r.startsWith('Right')), c.id).toEqual(c.check!.options.map((_, i) => i === c.check!.answer));
    }
    expect(lesson.concepts.map((c) => c.check!.answer)).toEqual([1, 1, 1, 0, 1, 0, 1]);
  });

  it('recalls one thing for each objective', () => {
    expect(lesson.recap.recall.map((r) => r.objective)).toEqual(['LO1', 'LO2', 'LO3', 'LO4']);
  });
});

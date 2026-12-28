// Every answer, margin, common slip and printed number of content.ts and lesson.ts against ../draft/fixtures.json, which the
// independent reference wrote without the model. A number that the fixtures do not hold must be given data of the case, or arithmetic
// on given data or on fixture values that this file works out itself; anything else fails.
import { describe, expect, it } from 'vitest';
import { adviceFor } from '../../../src/shared/gears/lesson';
import { markAll, markNumber, tolerance } from '../../../src/shared/learning/grade';
import type { ChoiceField, NumberField } from '../../../src/shared/learning/grade';
import { ASSESSMENT_NOTE, CASES, MARGINS, MARKING_NOTE, METHODS, METHODS_INTRO, PROBLEM_FIGURES, SIZES_NOTE, TIGHT, TRAVEL, items, solved } from '../content';
import type { F02Problem } from '../content';
import { glossary, lesson, neighbours } from '../lesson';
import { ACTIVITIES, figureTexts, moreLines, observation } from '../view';
import { metadata } from '../topic';
import { DEGREES, inputOfCase, lessonValue, out, pool, property, strangers, strings, word } from './reference';

const all = [...solved, ...items];
const byId = (id: string): F02Problem => all.find((p) => p.id === id)!;
const L = lessonValue;
const TURN = 2 * Math.PI;

// SSOT 3.6: the fixed part and the part of the value of each margin.
const TORQUE = [0.005, 0.01], FORCE = [0.05, 0.01], ANGLE = [0.05, 0.002], LENGTH = [0.05, 0.002], EFF = [0.05, 0.005], WORK = [0.05, 0.01];
const P4T = [0.005, 0.005], P4F = [0.05, 0.005], P4L = [0.01, 0.01], P3T = [0.005, 0.005], P4R = [0.05, 0.003], P4W = [0.05, 0.001], P5L = [0.01, 0.01], P6H = [0.05, 0.002];

interface Num { readonly value: number; readonly decimals: number; readonly margin: readonly number[]; readonly slips?: readonly number[] }
type Ref = Readonly<Record<string, Num | string>>;
const n = (value: number, margin: readonly number[], decimals: number, slips: readonly number[] = []): Num => ({ value: Math.abs(value), decimals, margin, ...(slips.length ? { slips: slips.map(Math.abs) } : {}) });
/** A torque is printed to 0.01 below 100 N·m and to 0.1 from there. */
const t = (value: number, margin: readonly number[] = TORQUE, slips: readonly number[] = []): Num => n(value, margin, Math.abs(value) >= 99.995 ? 1 : 2, slips);
const force = (value: number, margin: readonly number[] = FORCE, slips: readonly number[] = []): Num => n(value, margin, 1, slips);
const angle = (rad: number, slips: readonly number[] = []): Num => n(rad * DEGREES, ANGLE, 2, slips);
const mmOf = (m: number, slips: readonly number[] = []): Num => n(1000 * m, LENGTH, 1, slips);
/** An efficiency in percent, with its wrong-method values and the share a learner might type in its place. */
const eff = (share: number, margin: readonly number[] = EFF, slips: readonly number[] | null = null): Num => n(100 * share, margin, 1, slips ? [...slips, share] : []);
const STATE: Record<string, string> = { 'self-locking': 'It holds', holds: 'It holds', edge: 'On the edge', overhauling: 'It runs down', 'runs-back': 'It runs down' };
const sense = (signed: number) => (signed > 0 ? 'Turn it down' : 'Hold it back');

const M2 = (x: number) => x * TURN;
/** The direction of the jack of the third practice problem and the fifth question, from the fixture's signed torques. */
const Mc105 = out('F20', 'collarTorqueNm', 1);

/** Every field of every problem, from the fixtures. A string is the right option of a choice. */
const REFERENCE: Readonly<Record<string, Ref>> = {
  'F02-P001': {
    dm: mmOf(out('F1', 'meanDiameterM')), lead: mmOf(out('F1', 'leadM')), lam: angle(out('F1', 'leadAngleRad')), state: STATE[word('F1', 'threadState')]!,
    Mr: t(out('F1', 'threadTorqueRaiseNm')), Ml: t(out('F1', 'threadTorqueLowerNm')), sense: sense(out('F1', 'threadTorqueLowerNm')), eta: eff(out('F1', 'threadEfficiency')),
    lost: n(out('F9', 'frictionWorkJ', 0, TURN), WORK, 1),
  },
  'F02-P002': {
    Mc: t(out('F2', 'collarTorqueNm')), Mrt: t(out('F2', 'totalTorqueRaiseNm')), Fr: force(out('F2', 'handleForceRaiseN')), Mlt: t(out('F2', 'totalTorqueLowerNm')),
    sense: sense(out('F2', 'totalTorqueLowerNm')), Fl: force(out('F2', 'handleForceLowerN')), etao: eff(out('F2', 'overallEfficiency')),
    thread3: STATE[word('F6', 'threadState')]!, jack3: STATE[word('F6', 'jackState')]!, Ml3: t(out('F6', 'totalTorqueLowerNm')), sense3: sense(out('F6', 'totalTorqueLowerNm')),
    Mr3: t(out('F6', 'totalTorqueRaiseNm')), etao3: eff(out('F6', 'overallEfficiency')),
  },
  'F02-P003': {
    lamBest: angle(out('F7', 'bestLeadAngleRad')), etaBest: eff(out('F7', 'bestEfficiency')), holds: 'It runs down',
    etaEdge: eff(out('F7', 'efficiencyAtHoldingEdge')), leadEdge: n(property('F7', 'lead that puts the preset mean diameter 27 mm on the holding edge'), LENGTH, 1),
  },
  'F02-P004': {
    lam: angle(out('F12', 'leadAngleRad'), [L('p004.slipPitchLeadAngle'), L('p004.slipOutsideAsMeanAngle')]), state: STATE[word('F12', 'threadState')]!,
    Mr: t(out('F12', 'threadTorqueRaiseNm'), P4T, [L('p004.slipPitchRaise'), L('p004.slipOutsideRaise'), out('F12', 'totalTorqueRaiseNm'), L('p004.slipTanSumRaise')]),
    Ml: t(out('F12', 'threadTorqueLowerNm'), P4L, [L('p004.slipPitchLower'), L('p004.slipTanDifferenceLower'), out('F12', 'threadTorqueRaiseNm')]),
    sense: sense(out('F12', 'threadTorqueLowerNm')),
    eta: eff(out('F12', 'threadEfficiency'), EFF, [L('p004.slipTanRatioPercent'), L('p004.slipPitchPercent')]),
    Mrt: t(out('F12', 'totalTorqueRaiseNm'), P4T, [out('F12', 'threadTorqueRaiseNm'), L('p004.slipTanSumTotal')]),
    Mlt: t(out('F12', 'totalTorqueLowerNm'), P4T, [out('F12', 'threadTorqueLowerNm'), L('p004.slipCollarSubtracted')]),
    sensec: sense(out('F12', 'totalTorqueLowerNm')),
    Fr: force(out('F12', 'handleForceRaiseN'), P4F, [L('p004.slipNoCollarRaise'), L('p004.slipTanSumPush')]),
    Fl: force(out('F12', 'handleForceLowerN'), P4F, [L('p004.slipNoCollarLower'), L('p004.slipSubtractedPush')]),
    etao: eff(out('F12', 'overallEfficiency'), EFF, [100 * out('F12', 'threadEfficiency')]),
  },
  'F02-P005': {
    state: STATE[word('F13', 'threadState')]!,
    Mr: t(out('F13', 'threadTorqueRaiseNm'), TORQUE, [L('p005.slipTanSumRaise'), L('p005.slipWholeDiameterRaise')]),
    Ml: t(out('F13', 'threadTorqueLowerNm'), TORQUE, [L('p005.slipWholeDiameterLower'), out('F13', 'threadTorqueRaiseNm')]),
    sense: sense(out('F13', 'threadTorqueLowerNm')), eta: eff(out('F13', 'threadEfficiency'), EFF, [L('p005.slipTanRatioPercent')]),
  },
  'F02-P006': {
    lamBest: angle(out('F14', 'bestLeadAngleRad'), [L('p006.slipWholePhi'), L('p006.slipAdded')]),
    etaBest: eff(out('F14', 'bestEfficiency'), EFF, [100 * out('F14', 'efficiencyAtHoldingEdge')]), holds: 'It runs down',
    // the last slip is (1 − μ)/2, with μ not squared
    etaEdge: eff(out('F14', 'efficiencyAtHoldingEdge'), EFF, [100 * out('F14', 'bestEfficiency'), 100 * ((1 - inputOfCase('F14', 'muThread')) / 2)]),
  },
  'F02-P007': {
    thread: STATE[word('F15', 'threadState')]!, press: STATE[word('F15', 'jackState')]!,
    Mlt: t(out('F15', 'totalTorqueLowerNm'), TORQUE, [out('F15', 'threadTorqueLowerNm'), L('p007.slipSignDropped'), L('p007.slipPitchLowerTotal')]),
    sense: sense(out('F15', 'totalTorqueLowerNm')),
    Fl: force(out('F15', 'handleForceLowerN'), FORCE, [out('F15', 'handleForceLowerN', 1), L('p007.slipPitchLowerPush')]),
    Mrt: t(out('F15', 'totalTorqueRaiseNm'), TORQUE, [out('F15', 'threadTorqueRaiseNm'), L('p007.slipPitchRaiseTotal')]),
    Fr: force(out('F15', 'handleForceRaiseN'), FORCE, [out('F15', 'handleForceRaiseN', 1), L('p007.slipPitchRaisePush')]),
    etao: eff(out('F15', 'overallEfficiency'), EFF, [100 * out('F15', 'threadEfficiency')]),
  },
  'F02-P101': {
    lead: mmOf(out('F16', 'leadM'), [1000 * inputOfCase('F16', 'pitchM')]),
    dm: mmOf(out('F16', 'meanDiameterM'), [1000 * inputOfCase('F16', 'outsideDiameterM'), 1000 * (inputOfCase('F16', 'outsideDiameterM') - inputOfCase('F16', 'pitchM'))]),
    lam: angle(out('F16', 'leadAngleRad'), [L('p101.slipPitchAngle'), L('p101.slipOutsideAngle'), L('p101.slipCoreAngle')]),
  },
  'F02-P102': {
    starts: { value: inputOfCase('F17', 'starts'), decimals: 0, margin: [0, 0], slips: [1] },
    lam: angle(out('F17', 'leadAngleRad'), [L('p102.slipPitchAngle')]),
  },
  'F02-P103': {
    Mr: t(out('F18', 'threadTorqueRaiseNm'), P3T, [L('p103.slipTanSumRaise'), L('p103.slipRadiusRaise'), L('p103.slipOutsideRaise')]),
    Ml: t(out('F18', 'threadTorqueLowerNm'), P3T, [L('p103.slipTanDifferenceLower'), out('F18', 'threadTorqueRaiseNm'), L('p103.slipOutsideLower'), L('p103.slipRadiusLower'), 0]),
    sense: sense(out('F18', 'threadTorqueLowerNm')),
  },
  'F02-P104': {
    Fr: force(out('F19', 'handleForceRaiseN'), P4R, [L('p104.slipTanSumPush'), L('p104.slipNoCollarRaise')]),
    Fl: force(out('F19', 'handleForceLowerN'), P4W, [L('p104.slipNoCollarLower'), L('p104.slipSubtractedPush')]),
    sense: sense(out('F19', 'totalTorqueLowerNm')),
  },
  'F02-P105': {
    stays: word('F20', 'threadState') === 'overhauling' ? 'runs down' : 'stays up',
    Ml: t(out('F20', 'threadTorqueLowerNm'), P5L, [L('p105.slipTanDifference'), L('p105.slipPitchLower')]),
    sense: sense(out('F20', 'threadTorqueLowerNm')),
    eta: eff(out('F20', 'threadEfficiency'), EFF, [L('p105.slipTanRatioPercent'), L('p105.slipPitchPercent')]),
    staysc: word('F20', 'jackState', 1) === 'holds' ? 'stays up' : 'runs down',
    Mlc: t(out('F20', 'totalTorqueLowerNm', 1), TORQUE, [L('p105.slipSignDropped'), out('F20', 'threadTorqueLowerNm'), L('p105.slipPitchTotal')]),
    sensec: sense(out('F20', 'totalTorqueLowerNm', 1)),
  },
  'F02-P106': {
    possible: 100 * out('F21', 'efficiencyAtHoldingEdge') >= 55 ? 'is possible' : 'is not possible',
    etaHold: eff(out('F21', 'efficiencyAtHoldingEdge'), P6H, [100 * out('F21', 'bestEfficiency'), 50]),
    etaBest: eff(out('F21', 'bestEfficiency'), EFF, [100 * out('F21', 'efficiencyAtHoldingEdge')]),
    lamBest: angle(out('F21', 'bestLeadAngleRad'), [L('p106.slipWholePhi')]),
  },
};

/**
 * The numbers each problem may print: its fixtures, its lesson values, its given data, fixed words of a formula (2π, 45°, the halves and
 * squares of the working) and arithmetic on given data that is worked out here: the friction angle tan⁻¹ μ, the mean diameter of a
 * square thread, the mean radius in metres and the work W L of one turn.
 */
const phiOf = (mu: number) => Math.atan(mu) * DEGREES;
const work105 = M2(out('F20', 'totalTorqueRaiseNm', 1));
const ALLOWED: Readonly<Record<string, readonly number[]>> = {
  // given 8000 N, 30 and 6 mm, mu 0.15; half pitch 3, mean radius 0.0135 m; 108 = 8000 x 0.0135
  'F02-P001': [...pool(['F1', 'F9'], ['p001']), 8000, 30, 6, 0.15, 1, 2, 3, 0.0135],
  // the collar 0.12 on 20 mm (0.020 m), handle 400 mm (0.4 m), three starts, 8000 x 0.018 = 144 J
  'F02-P002': [...pool(['F1', 'F2', 'F5', 'F6', 'F9'], ['p001', 'p002']), 8000, 30, 6, 0.15, 0.12, 20, 0.020, 400, 0.4, 0.006, 0.018, 144, 8000 * 0.006, 1, 2, 3],
  // 45 deg, pi x d_m x mu
  'F02-P003': [...pool(['F7', 'F3'], ['p003']), phiOf(0.15), 0.15, 27, 45, 0.15 ** 2, 1 - 0.15 ** 2, 1, 2, 3, 6, 12, 8.05, out('F3', 'leadAngleRad') * DEGREES, 100 * out('F3', 'threadEfficiency')],
  // given; 25 kN = 25 000 N; half pitch 4, mean radius 0.023 m; 0.030 m, 0.016 m, 400 J = 25 000 x 0.016
  'F02-P004': [...pool(['F12'], ['p004']), 25, 25000, 50, 8, 0.12, 0.1, 30, 600, 0.6, 0.030, 0.023, 0.016, 25000 * 0.016, 1, 2, 3, 4, 90],
  'F02-P005': [...pool(['F13'], ['p005']), 5, 5000, 40, 20, 0.1, 0.020, 1, 2, 100],
  'F02-P006': [...pool(['F14'], ['p006']), 0.1, 45, phiOf(0.1), 0.1 ** 2, 1, 2],
  // half pitch 2.5, mean radius 0.01075 m, collar 0.012 m, lead 0.015 m, 60 J = 4000 x 0.015
  'F02-P007': [...pool(['F15'], ['p007']), phiOf(0.12), 4000, 24, 5, 0.12, 0.15, 12, 250, 0.25, 0.012, 0.01075, 0.015, 4000 * 0.015, 2.5, 1, 2, 3],
  'F02-P101': [...pool(['F16'], ['p101']), 40, 4, 3, 2, 1000 * (inputOfCase('F16', 'outsideDiameterM') - inputOfCase('F16', 'pitchM'))],
  'F02-P102': [...pool(['F17'], ['p102']), TRAVEL.mm, TRAVEL.turns, 2.5, 30, 1, 2],
  'F02-P103': [...pool(['F18'], ['p103']), 12, 12000, 39, 6, 0.13, 0, 2],
  'F02-P104': [...pool(['F19'], ['p104']), phiOf(0.11), 44 - 8 / 2, 20, 20000, 44, 8, 0.11, 0.14, 25, 500, 0.5, 0.025, 1, 2],
  'F02-P105': [...pool(['F20'], ['p105']), phiOf(0.12), 6, 6000, 35.5, 7, 0.12, 0.1, 20, 0.020, 100, 1, 2, Mc105, work105],
  'F02-P106': [...pool(['F21'], ['p106']), 0.08, 55, 1, 2, 45, 50],
};

const numberFields = (p: F02Problem) => p.fields.filter((f): f is NumberField => f.kind === 'number');
const choiceFields = (p: F02Problem) => p.fields.filter((f): f is ChoiceField => f.kind === 'choice');
const slipsOf = (p: F02Problem, id: string) => {
  const advice = p.advice?.[id];
  return advice && 'slips' in advice ? advice.slips : [];
};
const rightValues = (p: F02Problem) => p.fields.map((f) => (f.kind === 'choice' ? String(f.answer) : f.expected.toFixed(f.decimals)));

describe('F02 problems against the reference', () => {
  it('has three worked examples, four practice problems and two questions for each objective', () => {
    expect(solved.map((p) => p.kind)).toEqual(['worked', 'worked', 'worked', 'practice', 'practice', 'practice', 'practice']);
    expect(items.map((p) => [p.kind, p.lo])).toEqual([['item', 'LO1'], ['item', 'LO1'], ['item', 'LO2'], ['item', 'LO2'], ['item', 'LO3'], ['item', 'LO3']]);
    expect(all.map((p) => p.id)).toEqual(Object.keys(REFERENCE));
  });
  for (const [id, ref] of Object.entries(REFERENCE)) it(`${id}: answers, margins and common slips`, () => {
    const p = byId(id);
    expect(p.fields.map((f) => f.id)).toEqual(Object.keys(ref));
    for (const f of numberFields(p)) {
      const want = ref[f.id] as Num, [fixed, part] = want.margin;
      expect(Math.abs(f.expected - want.value), `${f.id}: ${f.expected} and ${want.value}`).toBeLessThanOrEqual(1e-9 * (1 + want.value));
      expect(f.decimals, f.id).toBe(want.decimals);
      if (f.integer) expect(tolerance(f), f.id).toBe(0);
      else expect(tolerance(f), f.id).toBeCloseTo(fixed! + part! * want.value, 9);
      const got = slipsOf(p, f.id).map((s) => s.value).sort((a, b) => a - b), slips = [...(want.slips ?? [])].sort((a, b) => a - b);
      expect(got.length, `${f.id} slips`).toBe(slips.length);
      got.forEach((value, i) => expect(Math.abs(value - slips[i]!), `${f.id} slip ${value} and ${slips[i]}`).toBeLessThanOrEqual(1e-9 * (1 + slips[i]!)));
    }
    for (const f of choiceFields(p)) expect(f.options[f.answer], f.id).toBe(ref[f.id]);
  });
  it('prints the fifteen digits of the reference where the manuscript prints them', () => {
    expect(solved[0]!.fields.filter((f) => f.kind === 'number').map((f) => (f as NumberField).expected.toFixed((f as NumberField).decimals))).toEqual(['27.0', '6.0', '4.05', '24.10', '8.47', '31.7', '103.4']);
    expect(rightValues(byId('F02-P004')).filter((v) => v.includes('.'))).toEqual(['6.32', '134.4', '5.27', '47.4', '209.4', '80.27', '349.1', '133.8', '30.4']);
    expect(rightValues(byId('F02-P104')).slice(0, 2)).toEqual(['279.9', '176.8']);
    expect(rightValues(byId('F02-P106')).slice(1)).toEqual(['49.7', '85.2', '42.71']);
  });
  it('writes the margins of SSOT 3.6', () => {
    expect([MARGINS.torque, MARGINS.force, MARGINS.angle, MARGINS.length, MARGINS.efficiency, MARGINS.work].map((m) => [m.fixed, m.part])).toEqual([TORQUE, FORCE, ANGLE, LENGTH, EFF, WORK]);
    expect([TIGHT.p004Torque, TIGHT.p004Force, TIGHT.p004Lower, TIGHT.p103Torque, TIGHT.p104Raise, TIGHT.p104Lower, TIGHT.p105Lower, TIGHT.p106Holding].map((m) => [m.fixed, m.part])).toEqual([P4T, P4F, P4L, P3T, P4R, P4W, P5L, P6H]);
    const marked = [TORQUE, FORCE, ANGLE, LENGTH, EFF, WORK, P4T, P4F, P4L, P3T, P4R, P4W, P5L, P6H].flatMap(([fixed, part]) => [fixed!, 100 * part!]);
    // the practice problems and questions named by their numbers, and the fraction typed in place of a percent
    expect(strangers([MARKING_NOTE, ASSESSMENT_NOTE], [...marked, 1, 2, 3, 4, 5, 6, 0.317])).toEqual([]);
    expect(strangers([METHODS_INTRO, SIZES_NOTE, ...strings(METHODS, [])], [1, 2, 3, 4])).toEqual([]);
  });
});

describe('every number in the problem texts', () => {
  for (const p of all) it(p.id, () => {
    const { id: _id, fields, advice, figure: _figure, ...rest } = p;
    void _id; void _figure;
    const texts = [...strings(rest), ...fields.flatMap((f) => [f.label, ...(f.kind === 'choice' ? f.options : [])]), ...strings(advice ?? {}, [])];
    expect(strangers(texts, ALLOWED[p.id]!)).toEqual([]);
  });
  it('the figures of the worked examples show given data only', () => {
    expect(strangers(strings(PROBLEM_FIGURES.p001), [8000, 30, 6, 0.15])).toEqual([]);
    expect(strangers(strings(PROBLEM_FIGURES.p002), [400, 0.12, 20])).toEqual([]);
    expect(strangers(strings(PROBLEM_FIGURES.p003), [0.15, 27])).toEqual([]);
    for (const [key, figure] of Object.entries(PROBLEM_FIGURES)) expect(byId(`F02-${key.toUpperCase()}`).figure, figure.title).toBe(key);
  });
});

describe('marking', () => {
  for (const p of all.filter((x) => x.kind !== 'worked')) it(`${p.id} takes its own answers and names each slip`, () => {
    const right = rightValues(p);
    expect(markAll(right, p.fields).allRight).toBe(true);
    p.fields.forEach((f, i) => {
      if (f.kind === 'choice') {
        const replies = p.advice![f.id] as readonly string[];
        expect(replies, f.id).toHaveLength(f.options.length);
        f.options.forEach((_, option) => {
          if (option === f.answer) return;
          const values = right.map((v, k) => (k === i ? String(option) : v));
          expect(replies[option], `${f.id} option ${option}`).toBeTruthy();
          expect(adviceFor(p, values, markAll(values, p.fields))).toContain(replies[option]!);
        });
        return;
      }
      for (const slip of slipsOf(p, f.id)) {
        const typed = String(slip.value), values = right.map((v, k) => (k === i ? typed : v));
        expect(markNumber(typed, f), `${f.id} slip ${typed} is outside the answer's window`).toBe('wrong');
        expect(adviceFor(p, values, markAll(values, p.fields)), `${f.id} slip ${typed}`).toContain(slip.says);
      }
      // No two slips of a box are so close that one hides the other, so the first that fits is also the nearest.
      const slips = slipsOf(p, f.id);
      slips.forEach((a, j) => slips.slice(j + 1).forEach((b) => expect(Math.abs(a.value - b.value), `${f.id}: ${a.value} and ${b.value}`).toBeGreaterThan(2 * tolerance(f))));
    });
  });
  it('keeps the two hints apart and joins them into the one hint', () => {
    for (const p of all.filter((x) => x.kind !== 'worked')) {
      expect(p.hints, p.id).toHaveLength(2);
      expect(p.hint, p.id).toBe(p.hints!.join(' '));
      expect(p.explanation, p.id).toBeTruthy();
    }
  });
  it('accepts the values reached from rounded angles that the specification says it accepts', () => {
    const field = (id: string, name: string) => byId(id).fields.find((f) => f.id === name) as NumberField;
    expect(markNumber('5.22', field('F02-P004', 'Ml'))).toBe('right');
    expect(markNumber('1.84', field('F02-P105', 'Ml'))).toBe('right');
    expect(markNumber('176.9', field('F02-P104', 'Fl'))).toBe('right');
    expect(markNumber('280', field('F02-P104', 'Fr'))).toBe('right');
    expect(markNumber('1.85', field('F02-P105', 'Ml'))).toBe('wrong');
  });
});

// The reading text.

const phiJack = out('F1', 'frictionAngleRad') * DEGREES;
/** The fixtures and lesson values of the lessons, the given data of the jack, its halves and simple products, and the words of formulas. */
const LESSON_ALLOWED = [
  ...pool(['F1', 'F2', 'F3', 'F5', 'F6', 'F7', 'F8', 'F9', 'F10', 'F11', 'F29'], ['p001', 'p002', 'p003']),
  8000, 30, 6, 3, 0.15, 0.12, 20, 0.02, 400, 2, 12, 18, 1, 4, 0, 90, 45, 50, 60, 0.58, 0.0135, phiJack, metadata.estimatedMinutes,
];

describe('every number in the reading text', () => {
  it('lesson.ts', () => {
    expect(strangers(strings(lesson), LESSON_ALLOWED)).toEqual([]);
    expect(strangers(strings([glossary, neighbours]), LESSON_ALLOWED)).toEqual([]);
  });
});

describe('the words', () => {
  const texts = [...strings([solved, items, lesson, glossary, neighbours, METHODS, PROBLEM_FIGURES]), METHODS_INTRO, SIZES_NOTE, MARKING_NOTE, ASSESSMENT_NOTE];
  it('has no unfilled value and no internal word', () => {
    for (const text of texts) expect(text).not.toMatch(/undefined|NaN|Infinity|infeasible|invalid|overhaul(?!ing)|\$\{|−0(\.0+)?\b/);
  });
  it('keeps an underscore only for the subscript c, which Unicode does not have', () => {
    const screen = [
      ...texts, ...strings(figureTexts()),
      ...Object.values(ACTIVITIES).flatMap((a) => [a.title, a.goal, a.instruction, ...a.guess.options, a.guess.question, observation(a.id, [{ starts: 1 }, { starts: 3 }]), ...moreLines(a.id, { starts: 1, collar: true })]),
    ];
    expect([...new Set(screen.flatMap((text) => text.match(/[\p{L}\p{N}]+_[\p{L}\p{N}]+/gu) ?? []))].sort()).toEqual(['M_c', 'R_c', 'd_c', 'μ_c']);
  });
  it('calls the cards by their headings', () => {
    for (const text of texts) expect(text).not.toMatch(/worked problem|practice problems? \d/i);
  });
  // The shared card shows a reply under the answer boxes, so a reply must end before any marked answer of its problem.
  const replies = all.flatMap((p) => Object.values(p.advice ?? {}).flatMap((a) => strings(a).map((text) => [p, text] as const)));
  it('states no marked choice in a reply', () => {
    for (const [p, text] of replies) {
      expect(text, p.id).not.toMatch(/must turn|you turn (the screw )?down|so your hand holds|the load drives|(does|will) not (run down|hold)|steeper than friction can hold|already holds|is (far )?steeper|lets the load run|just under one half/i);
    }
  });
  it('prints no marked number of the same problem in a reply', () => {
    for (const [p, text] of replies) {
      const printed = (text.match(/\d+(\.\d+)?/g) ?? []).map(Number);
      for (const f of p.fields) {
        if (f.kind !== 'number' || f.decimals === 0) continue;
        expect(printed.filter((x) => Math.abs(x - f.expected) <= 0.5 * 10 ** -f.decimals), `${p.id} ${f.id}: ${text}`).toEqual([]);
      }
    }
  });
  it('ends the scope with the draft sentence and recalls all three objectives', () => {
    expect(lesson.scope.endsWith('Draft content, faculty review pending.')).toBe(true);
    expect(lesson.recap.recall.map((r) => r.objective)).toEqual(['LO1', 'LO2', 'LO3']);
    // The shared Overview prints the study time from the manifest; the lesson text does not repeat it.
    expect(lesson.overview.paragraphs.join(' ')).not.toMatch(/minutes/);
  });
  it('gives only the right option of a quick check the word "Right."', () => {
    for (const c of lesson.concepts) {
      c.check!.replies.forEach((reply, i) => expect(reply.startsWith('Right.'), `${c.id} ${i}`).toBe(i === c.check!.answer));
      expect(c.check!.replies).toHaveLength(c.check!.options.length);
    }
  });
  it('links the prerequisites by their titles', () => {
    expect(lesson.overview.prior.map((p) => [p.to, p.label])).toEqual([['/lab/M01/concepts', 'Links, joints and constrained motion'], ['/lab/F01/concepts', 'Friction and inclined plane']]);
  });
  it('leaves the guess unanswered under it, and answers it in the idea on lowering with the number the fixtures hold', () => {
    expect(lesson.overview.guessNote).toBe('Write your guess down. The experiment will show you.');
    expect(lesson.concepts.find((c) => c.id === 'lowering')!.check!.replies.join(' ')).toContain(`${out('F1', 'threadTorqueLowerNm').toFixed(2)} N·m`);
    expect(lesson.overview.paragraphs.join(' ')).not.toContain('By the end of this topic');
  });
  it('lists the given cases that the problems use', () => {
    expect([CASES.P001.loadN, CASES.P004.loadN, CASES.P103.loadN, CASES.P105.outsideMm]).toEqual([8000, 25000, 12000, 35.5]);
  });
});

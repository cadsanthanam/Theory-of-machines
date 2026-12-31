// C05 written problems: five worked examples, five practice problems and eight questions, two for each objective.
// The wording is that of draft/content.md. Every number a learner reads or is marked against is computed here from the models (through view.ts
// where the cam is one of this topic's) from the given sizes. Working lines that only combine figures already shown (a tip radius, s + s″,
// the dwell left over) are arithmetic here. tests/content.test.ts compares the answers and printed numbers with draft/fixtures.json, which
// the reference scripts write without the models.
import type { Advice, GearProblem } from '../../src/shared/gears/lesson';
import type { Field } from '../../src/shared/learning/grade';
import { choice, DEG, num } from '../../src/shared/learning/authoring';
import { solve as solveMotion } from '../C02-follower-motion-laws/model';
import type { LawKey } from '../C02-follower-motion-laws/model';
import { pressureAngle } from '../C03-translating-cam-profiles/model';
import type { SwingCamInput } from '../C04-oscillating-roller-cam/model';
import { camRadius, equalStrokesOffset, noseRadius, pointedBaseRadius, pointedNoseReach, judge } from './model';
import type { DesignData } from './model';
import { bottomDeg, camOf, fig, findLeast, inputOf, isKept, judged, keep, lawValues, meetsLimit, mm, peaksOf, plain, pointAt, pointedReturnDeg, solutionOf, CHAPTER, START } from './view';
import type { ActivityKey, ChangeKey, Settings } from './view';

/** A problem with its hints in order. The shared cards show `hint`, which holds them all; a screen may show them one at a time. */
export interface DesignProblem extends GearProblem { readonly hints?: readonly string[] }
const withHint = (p: DesignProblem): DesignProblem => (p.hints ? { ...p, hint: p.hints.join(' ') } : p);

const cam = (baseMm: number, rollerMm: number, liftMm: number, riseDeg: number, topDeg: number, returnDeg: number, law: LawKey = 'simple-harmonic', tip: Settings['tip'] = 'roller'): Settings =>
  ({ ...START, tip, baseMm, rollerMm, liftMm, riseDeg, topDeg, returnDeg, riseLaw: law, returnLaw: law });
const brief = START, sharp: Settings = { ...START, returnDeg: 30 };
const P3 = cam(28, 9, 25, 100, 40, 120, 'cycloidal'), P6: Settings = { ...P3, returnDeg: 50 };
const P101 = cam(12, 8, 16, 90, 30, 120);
/** Every sliding follower used in the text. The test compares each with its fixture. */
export const CASES = {
  brief, chapter: CHAPTER, sharp, P003: P3, P006: P6, P010: cam(30, 0, 12, 90, 30, 60, 'simple-harmonic', 'flat-face'),
  P101, P102: brief, P103: cam(25, 12, 18, 120, 60, 50), P104: cam(25, 0, 15, 100, 20, 70, 'simple-harmonic', 'flat-face'), P105: P101, P106: cam(30, 12, 20, 120, 60, 40),
  flat: { ...brief, tip: 'flat-face' },
} as const satisfies Record<string, Settings>;
export type CaseId = keyof typeof CASES;

/** The swinging follower of the worked example: the preset of the oscillating follower, with the return in 60 degrees. */
export const SWING = { pivotMm: 85, armMm: 75, baseMm: 30, rollerMm: 10, swingDeg: 15, returnDeg: 60 } as const;
export function swingInput(over: Partial<Record<keyof typeof SWING, number>> = {}): SwingCamInput {
  const s = { ...SWING, ...over };
  return {
    program: { swing: s.swingDeg * DEG, riseAngle: 120 * DEG, topDwell: 60 * DEG, returnAngle: s.returnDeg * DEG, bottomDwell: (180 - s.returnDeg) * DEG, riseLaw: 'simple-harmonic', returnLaw: 'simple-harmonic', camSpeed: (200 * Math.PI) / 30 },
    pivotDistance: s.pivotMm / 1000, armLength: s.armMm / 1000, baseRadius: s.baseMm / 1000, rollerRadius: s.rollerMm / 1000, direction: 'counter-clockwise',
  };
}
export function swing(over: Partial<Record<keyof typeof SWING, number>> = {}) {
  const r = judge({ camModel: 'c04-swinging-roller-cam', cam: swingInput(over), limit: brief.limitDeg * DEG, change: 'law' });
  if (r.status !== 'valid') throw new Error('C05 content: ' + r.diagnostics[0]!.message);
  const data = r.data as DesignData, one = (stroke: 'rise' | 'return') => data.limitCheck.find((x) => x.stroke === stroke)!;
  return { rise: one('rise').size / DEG, riseAt: one('rise').camAngle / DEG, fall: one('return').size / DEG, fallAt: one('return').camAngle / DEG, tight: mm(data.curvature.leastPitchCurveRadius!.radius) };
}

/** A program on its own, asked of the motion topic: the stroke time and peaks of the rise. */
export function strokeOf(liftMm: number, strokeDeg: number, omega: number, law: LawKey) {
  const r = solveMotion({ lift: liftMm / 1000, riseAngle: strokeDeg * DEG, topDwell: 60 * DEG, returnAngle: strokeDeg * DEG, bottomDwell: (300 - 2 * strokeDeg) * DEG, riseLaw: law, returnLaw: law, camSpeed: omega });
  if (r.status !== 'valid' && r.status !== 'event-limited') throw new Error('C05 content: the program is refused');
  return r.data.strokePeaks.find((p) => p.stroke === 'rise')!;
}

/** Shape of one cam: where the pitch curve bends most and what is left for the cam, or what a flat face needs. */
export function shape(s: Settings) {
  const { curvature } = judged(s).data, least = curvature.leastPitchCurveRadius, face = curvature.flatFace;
  return {
    verdict: curvature.verdict, turnBack: curvature.turnBackIntervals.map(([a, b]) => [a / DEG, b / DEG] as const),
    tight: least ? mm(least.radius) : 0, tightAt: least ? least.camAngle / DEG : 0, camLeft: least ? mm(least.camRadiusThere) : 0,
    faceRight: face ? mm(face.faceRight) : 0, faceLeft: face ? mm(face.faceLeft) : 0, faceWidth: face ? mm(face.faceWidth) : 0,
    least: face ? mm(face.leastRadius) : 0, mustExceed: face ? mm(face.baseRadiusMustExceed) : 0,
  };
}
/** s and s″ at one cam angle, in millimetres, from the side asked. */
export const motion = (s: Settings, thetaDeg: number, side: 'before' | 'after' = 'after') => { const p = camOf(s).at(thetaDeg * DEG, side); return { s: mm(p.s), slope: mm(p.slope), slope2: mm(p.slope2) }; };
/** The least base circle for each rule. */
export function leastBase(s: Settings) {
  const search = solutionOf(s, 'base-radius').data.search!;
  return { forLimit: mm(search.forLimit!.value!), noUndercut: mm(search.noUndercut!.value!), whole: search.combined!.leastWhole };
}
const costsOf = (s: Settings, change: 'offset' | 'stroke-angle' | 'roller-radius') => solutionOf(s, change).data.costs!;

// The answer rule: 1 percent of the value plus a small margin by quantity. A whole-millimetre answer is exact.
const MARGIN = { mm: 0.02, '°': 0.2, 'm/s²': 0.02, 'm/s': 0.002, 'm/s³': 1, s: 0.0002 } as const;
const value = (id: string, label: string, unit: keyof typeof MARGIN, v: number, decimals: number) => num(id, label, unit, v, decimals, { abs: 0.01 * Math.abs(v) + MARGIN[unit] });
const len = (id: string, label: string, v: number) => value(id, label, 'mm', v, 2);
const ang = (id: string, label: string, v: number) => value(id, label, '°', v, 1);
const whole = (id: string, label: string, v: number) => num(id, label, 'mm', v, 0, { abs: 0 });
const wrong = (otherwise: string, ...slips: readonly (readonly [number, string])[]): Advice => ({ otherwise, slips: slips.map(([v, says]) => ({ value: v, says })) });
/** Three significant figures, as the large jerk figures are printed. */
export const sig3 = (x: number) => String(Number(x.toPrecision(3)));
const d1 = (x: number) => fig(x, 1) + '°', m2 = (x: number) => fig(x, 2) + ' mm', f2 = (x: number) => fig(x, 2), a1 = (x: number) => fig(x, x < 10 ? 2 : 1), v3 = (x: number) => fig(x, 3);
const list = (xs: readonly string[]) => xs.join(', ').replace(/, ([^,]*)$/, ' and $1');
const given = (s: Settings, law: string) => `Base ${s.baseMm} mm, ${s.tip === 'roller' ? `roller ${s.rollerMm} mm, in line, ` : 'flat face, '}lift ${s.liftMm} mm; rise ${s.riseDeg}° ${law}, dwell ${s.topDeg}°, return ${s.returnDeg}° ${law}, dwell ${bottomDeg(s)}°`;
const LIMIT = brief.limitDeg;

// Nothing below is worked out when the lesson loads: each value and each card is worked out the first time a page shows it, and then kept.
/** A value worked out the first time it is asked for, and then kept; `done` says whether that has happened. */
export const once = <T>(make: () => T): (() => T) & { readonly done: () => boolean } => {
  let kept: { readonly value: T } | undefined;
  return Object.assign(() => (kept ??= { value: make() }).value, { done: () => kept !== undefined });
};
const P = once(() => peaksOf(brief));
const least = once(() => ({ base: findLeast(brief, 'base-radius').value!, offset: findLeast(brief, 'offset').value!, back: findLeast(brief, 'stroke-angle').value!, roller: findLeast(brief, 'roller-radius').value! }));
const offsetCosts = once(() => ({ rise: costsOf(brief, 'offset').rise / DEG, rightAt5: peaksOf({ ...brief, offsetMm: 5 }).fall }));
const strokeCosts = once(() => ({ bottom: costsOf(brief, 'stroke-angle').bottomDwell! / DEG }));
const S = once(() => shape(brief));
const returns = once(() => [45, 35, 30].map((returnDeg) => ({ returnDeg, ...shape({ ...brief, returnDeg }) })));
const rollers = once(() => [5, 10, 15, 20, 30].map((rollerMm) => ({ rollerMm, ...shape({ ...brief, rollerMm }), fall: peaksOf({ ...brief, rollerMm }).fall })));
const flat = once(() => shape(CASES.flat));
const pointed = once(() => pointedReturnDeg(brief)!);
const B5 = once(() => leastBase(sharp));
const equalBrief = once(() => equalStrokesOffset(inputOf(brief))!);
const L = once(() => ({ shm: lawValues(CHAPTER, 'simple-harmonic')!, par: lawValues(CHAPTER, 'uniform-acceleration')!, cyc: lawValues(CHAPTER, 'cycloidal')!, p345: lawValues(CHAPTER, 'polynomial-345')! }));

/** The figures that more than one place reads. */
export const values = {
  get P() { return P(); },
  get least() { return least(); },
  get offsetCosts() { return offsetCosts(); },
  get strokeCosts() { return strokeCosts(); },
  get baseSizeChange() { return least().base - brief.baseMm; },
  get S() { return S(); },
  get returns() { return returns(); },
  get rollers() { return rollers(); },
  get flat() { return flat(); },
  get pointed() { return pointed(); },
  get B5() { return B5(); },
  get L() { return L(); },
};

export const LAWS4 = { lift: 18, stroke: 80, omega: 25 } as const;
export const P108 = { lift: 15, stroke: 90, omega: 30 } as const;
const LAW_ROWS = [['uv', 'Uniform velocity', 1, 'its velocity jumps; its acceleration is not finite there.'], ['shm', 'Simple harmonic', 1, 'its acceleration starts at its peak.'],
  ['par', 'Uniform acceleration', 1, 'its acceleration is steady, but it jumps where the stroke meets the dwell.'], ['cyc', 'Cycloidal', 0, 'its acceleration starts and ends at zero.'], ['p345', '3-4-5 polynomial', 0, 'its acceleration starts and ends at zero.']] as const;
export const table104 = once(() => {
  const P104 = CASES.P104;
  return ([['Start of the rise', 0, 'after'], ['Middle of the rise', P104.riseDeg / 2, 'after'], ['End of the rise', P104.riseDeg, 'before'], ['Start of the return', P104.riseDeg + P104.topDeg, 'after'],
    ['Middle of the return', P104.riseDeg + P104.topDeg + P104.returnDeg / 2, 'after'], ['End of the return', P104.riseDeg + P104.topDeg + P104.returnDeg, 'before']] as const).map(([name, theta, side]) => ({ name, ...motion(P104, theta, side) }));
});

// The searches the written pages print. Each takes a fair part of a second on a phone, so a page draws first and runs them one at a time
// (Searching.tsx). A card or a concept names the ones it prints; tests/searching.test.tsx holds it to that.
const searchFor = (s: Settings, change: 'base-radius' | 'offset' | 'stroke-angle' | 'roller-radius') => ({ done: () => isKept(s, change), run: () => keep(s, change) });
const ran = (value: (() => unknown) & { readonly done: () => boolean }) => ({ done: value.done, run: () => { value(); } });
export const SEARCHES = {
  base: searchFor(brief, 'base-radius'), offset: searchFor(brief, 'offset'), return: searchFor(brief, 'stroke-angle'), roller: searchFor(brief, 'roller-radius'),
  equal: ran(equalBrief), pointed: ran(pointed), 'sharp-base': searchFor(sharp, 'base-radius'),
  'P003-base': searchFor(P3, 'base-radius'), 'P006-base': searchFor(P6, 'base-radius'), 'P101-base': searchFor(P101, 'base-radius'),
} as const;
export type SearchKey = keyof typeof SEARCHES;

type Head = Pick<DesignProblem, 'id' | 'kind' | 'lo'>;
/** One answer box of a card that needs a search: its words are known at once, its value only when the search is in. */
interface Blank { readonly id: string; readonly fill: (v: number) => Field; readonly empty: () => Field }
const blank = (id: string, fill: (v: number) => Field): Blank => ({ id, fill, empty: () => fill(Number.NaN) });
const angB = (id: string, label: string) => blank(id, (v) => ang(id, label, v));
const lenB = (id: string, label: string) => blank(id, (v) => len(id, label, v));
const wholeB = (id: string, label: string) => blank(id, (v) => whole(id, label, v));
const choiceB = (id: string, label: string, options: readonly string[]) => blank(id, (v) => choice(id, label, options, v));
interface Statement { readonly prompt: string; readonly given?: string[]; readonly hints?: readonly string[]; readonly blanks: readonly Blank[] }
type Solution = Pick<DesignProblem, 'advice' | 'methods' | 'slip' | 'explanation'> & { readonly answers: Readonly<Record<string, number>> };

/** A card's identifier and kind are known at once; its numbers are worked out when the card is first shown. */
const card = (head: Head, make: () => Omit<DesignProblem, keyof Head>) => {
  const problem = once((): DesignProblem => withHint({ ...head, ...make() }));
  return { ...head, needs: [] as readonly SearchKey[], problem, waiting: problem };
};
/** A card that needs least-size searches. Until they are in, `waiting` gives its statement and empty boxes, and no number of theirs. */
const searched = (head: Head, needs: readonly SearchKey[], { blanks, ...text }: Statement, solve: () => Solution) => ({
  ...head, needs,
  problem: once((): DesignProblem => {
    const { answers, ...rest } = solve();
    const fields = blanks.map((b) => {
      const v = answers[b.id];
      if (v === undefined) throw new Error(`${head.id}: no answer for ${b.id}`);
      return b.fill(v);
    });
    return withHint({ ...head, ...text, fields, ...rest });
  }),
  // A worked example lists its answers from the boxes, so it has none until they are filled.
  waiting: once((): DesignProblem => withHint({ ...head, ...text, fields: head.kind === 'worked' ? [] : blanks.map((b) => b.empty()), advice: {}, methods: [], slip: '', explanation: '' })),
});

const SOLVED = [
  searched({ id: 'C05-P001', kind: 'worked' }, ['base', 'offset', 'return', 'roller', 'equal'], {
    prompt: 'Is it over the limit, and what would fix it? Find the largest pressure angles and the changes that bring the return to the limit.',
    given: [given(brief, 'simple harmonic'), `Limit ${LIMIT}°`],
    blanks: [angB('rise', 'Largest on the rise'), angB('riseat', 'Cam angle of the largest on the rise'), angB('fall', 'Largest on the return'), angB('fallat', 'Cam angle of the largest on the return'), lenB('base', 'Least base circle for the limit'), lenB('offset', 'Line moved to the left'), angB('riseThen', 'Largest on the rise then'), angB('back', 'Least return angle'), angB('bottom', 'Bottom dwell then'), angB('p345', 'Return with the 3-4-5 polynomial'), angB('cyc', 'Return with cycloidal'), angB('par', 'Return with uniform acceleration')],
  }, () => {
    const { P, least, offsetCosts, strokeCosts, baseSizeChange } = values;
    const baseRows = [20, 30, 40, 50, 60].map((b) => ({ base: b, fall: peaksOf({ ...brief, baseMm: b }).fall }));
    const lawReturns = (['polynomial-345', 'cycloidal', 'uniform-acceleration'] as const).map((law) => peaksOf({ ...brief, returnLaw: law }).fall);
    const equal = equalBrief();
    const angleAt = (t: number) => pointAt(brief, t).pressureAngle / DEG;
    return { answers: { rise: P.rise, riseat: P.riseAt, fall: P.fall, fallat: P.fallAt, base: least.base, offset: Math.abs(least.offset), riseThen: offsetCosts.rise, back: least.back, bottom: strokeCosts.bottom, p345: lawReturns[0]!, cyc: lawReturns[1]!, par: lawReturns[2]! },
      methods: [{ name: 'Solution', steps: [
      `Over one turn the angle is zero on the dwells, ${d1(angleAt(30))} at 30°, ${d1(angleAt(60))} at 60°, and on the quicker return ${d1(angleAt(210))} at 210° (the push leans to the right).`,
      `Largest: ${d1(P.rise)} at ${d1(P.riseAt)} on the rise and ${d1(P.fall)} at ${d1(P.fallAt)} on the return. The return is over ${LIMIT}°.`,
      `Base circle: ${list(baseRows.map((r) => String(r.base)))} mm give ${list(baseRows.map((r) => d1(r.fall)))} on the return. The least that gives ${fig(LIMIT, 1)}° is ${m2(least.base)}, so the cam is ${fig(baseSizeChange, 1)} mm larger in radius.`,
      `Offset: the line ${m2(Math.abs(least.offset))} to the left gives ${fig(LIMIT, 1)}° on the return, and the rise goes from ${d1(P.rise)} to ${d1(offsetCosts.rise)}. With the line ${m2(Math.abs(mm(equal.offset)))} to the left both are ${d1(equal.pressureAngle / DEG)}. To the right makes the return worse: ${d1(offsetCosts.rightAt5)} at 5 mm.`,
      `Longer return: over ${f2(least.back)}° gives ${fig(LIMIT, 1)}°, and the bottom dwell shrinks to ${f2(strokeCosts.bottom)}°.`,
      `Another law on the return: every law with no step in acceleration is worse: 3-4-5 ${d1(lawReturns[0]!)}, cycloidal ${d1(lawReturns[1]!)}. Uniform acceleration gives ${d1(lawReturns[2]!)}. Uniform velocity is not available with a roller.`,
    ] }], slip: '', explanation: '' };
  }),
  searched({ id: 'C05-P003', kind: 'practice' }, ['P003-base'], {
    prompt: 'Over the limit, and what base circle fixes it? Is the cam undercut?',
    given: [`A cycloidal rise of ${P3.liftMm} mm over ${P3.riseDeg}°, dwell ${P3.topDeg}°, cycloidal return over ${P3.returnDeg}°, dwell ${bottomDeg(P3)}°`, `Base ${P3.baseMm} mm, roller ${P3.rollerMm} mm, in line; limit ${LIMIT}°`],
    hints: ['Check both strokes; the shorter one with the same lift is usually worse.', 'To find the base circle, use the Experiment: open More, change the cam to this one, then press Find the least.'],
    blanks: [angB('rise', 'Largest on the rise'), angB('riseat', 'Cam angle of the largest on the rise'), angB('fall', 'Largest on the return'), lenB('base', 'Least base circle'), wholeB('whole', 'In whole millimetres'), lenB('tight', 'Tightest convex pitch radius'), angB('tightat', 'Cam angle of the tightest bend'), choiceB('cut', 'Undercut?', ['No', 'Yes']), lenB('left', 'Cam radius left there')],
  }, () => {
    const p3 = peaksOf(P3), p3base = findLeast(P3, 'base-radius'), p3whole = p3base.whole!, p3at = peaksOf({ ...P3, baseMm: p3whole }), p3s = shape(P3);
    return { answers: { rise: p3.rise, riseat: p3.riseAt, fall: p3.fall, base: p3base.value!, whole: p3whole, tight: p3s.tight, tightat: p3s.tightAt, cut: p3s.verdict === 'turns-back' ? 1 : 0, left: p3s.camLeft },
      advice: {
      rise: wrong('find the largest size over the whole rise.'), riseat: wrong('look again for where the size is largest on the rise.'), fall: wrong('find the largest size over the whole return.'), base: wrong('find the base circle at which the larger stroke reaches the limit.'),
      whole: wrong('round the least base circle up.', [p3whole - 1, `${p3whole - 1} mm leaves the rise just over ${LIMIT}°; round up.`], [Number((p3base.value! + P3.rollerMm).toFixed(2)), 'that is the prime circle; take off the roller.'], [Math.ceil(p3base.value! + P3.rollerMm), 'that is the prime circle; take off the roller.']),
      tight: wrong('find the smallest convex radius of the pitch curve.'), tightat: wrong('look again for where the pitch curve bends most tightly.'), cut: ['', 'the pitch radius stays larger than the roller.'], left: wrong('take the roller from the pitch radius.'),
    }, methods: [{ name: 'Solution', steps: [`Rise ${d1(p3.rise)} at ${d1(p3.riseAt)} and return ${d1(p3.fall)}: the rise is over. Least base ${m2(p3base.value!)} (prime ${m2(p3base.value! + P3.rollerMm)}), so ${p3whole} mm; with ${p3whole} mm the return is ${d1(p3at.fall)}. Tightest convex pitch radius ${m2(p3s.tight)} at ${d1(p3s.tightAt)}, cam ${m2(p3s.camLeft)}: not undercut.`] }], slip: '', explanation: 'The shorter stroke with the same lift is usually the worse one.' };
  }),
  searched({ id: 'C05-P002', kind: 'worked' }, ['pointed'], {
    prompt: 'Undercut test and a flat face. The cam is used with a roller of radius 10 mm in line, then with a flat face. Find the tightest bend and what is left for the cam there, the return angle at which the cam comes to a point, the base circle a flat face needs and the least length of the face.',
    given: [`A cam with base ${brief.baseMm} mm, lift ${brief.liftMm} mm; rise ${brief.riseDeg}° simple harmonic, dwell ${brief.topDeg}°, return ${brief.returnDeg}° simple harmonic, dwell ${bottomDeg(brief)}°`],
    blanks: [lenB('tight', 'Radius at the tip'), lenB('left', 'Cam radius there'), angB('pointed', 'Return at which the cam comes to a point'), wholeB('must', 'Flat face: the base circle must exceed'), lenB('width', 'Flat face: least length of the face')],
  }, () => {
    const { S, returns, rollers, flat, pointed } = values;
    const tip = motion(brief, 180), tipR = mm(camOf(brief).primeRadius) + brief.liftMm;
    return { answers: { tight: S.tight, left: S.camLeft, pointed: pointed, must: flat.mustExceed, width: flat.faceWidth },
      methods: [{ name: 'Solution', steps: [
      `The tightest convex radius is at the tip, where the return starts: s″ = ${fig(tip.slope2, 0)} mm, r = ${tipR} mm, ρ = ${tipR}²/(${tipR} + ${fig(-tip.slope2, 0)}) = ${m2(S.tight)}.`,
      `The cam there is ${f2(S.tight)} − ${brief.rollerMm} = ${m2(S.camLeft)}. Not undercut.`,
      `Quicker returns: ${returns[0]!.returnDeg}° gives ${m2(returns[0]!.tight)} (${f2(returns[0]!.camLeft)} left), ${returns[1]!.returnDeg}° gives ${m2(returns[1]!.tight)} (${f2(returns[1]!.camLeft)} left), ${returns[2]!.returnDeg}° gives ${m2(returns[2]!.tight)}, less than the roller: undercut. The cam comes to a point at a return of ${f2(pointed)}°.`,
      `A larger roller on base ${brief.baseMm}: ${list(rollers.map((r) => String(r.rollerMm)))} mm leave ${list(rollers.map((r) => f2(r.camLeft)))} mm for the cam.`,
      `Flat face: s + s″ is least at the start of the return, ${brief.liftMm} − ${fig(-tip.slope2, 0)} = ${fig(brief.liftMm + tip.slope2, 0)} mm, so Rb + s + s″ = ${fig(flat.least, 0)} mm. The cam turns back from ${fig(flat.turnBack[0]![0], 0)}° to ${fig(flat.turnBack[0]![1], 0)}°; the base must exceed ${fig(flat.mustExceed, 0)} mm. The touching point goes ${m2(flat.faceRight)} right and ${m2(flat.faceLeft)} left, so the face is at least ${m2(flat.faceWidth)}.`,
    ] }], slip: '', explanation: '' };
  }),
  card({ id: 'C05-P010', kind: 'practice' }, () => {
    const P10 = CASES.P010, face = shape(P10), riseEnd = motion(P10, P10.riseDeg, 'before'), backStart = motion(P10, P10.riseDeg + P10.topDeg, 'after');
    return { prompt: 'Will a flat face follow this cam? Does the cam turn back on itself? What base circle does the face need, and how long must it be?',
    given: [`A flat-faced follower on a ${P10.baseMm} mm base circle: lift ${P10.liftMm} mm, simple harmonic rise over ${P10.riseDeg}°, dwell ${P10.topDeg}°, simple harmonic return over ${P10.returnDeg}°, dwell ${bottomDeg(P10)}°`],
    fields: [len('least', `Least Rb + s + s″ with base ${P10.baseMm} mm`, face.least), len('must', 'Base circle the face needs (it must exceed)', face.mustExceed), len('length', 'Least length of the face', face.faceWidth)],
    advice: {
      least: wrong('add the base circle to the lowest value of s + s″.'),
      must: wrong('take the lowest s + s″ with its sign reversed.', [-backStart.slope2, 'that is s″ alone; add the lift already reached.'], [-(riseEnd.s + riseEnd.slope2), 'that is the end of the rise; the start of the return is lower.']),
      length: wrong('add how far the touching point goes to each side.'),
    },
    hints: ['A flat face needs Rb + s + s″ to stay positive; look where s is large and s″ most negative.', 's″ = −h π²/(2β²) at the start of the return; at the end of the rise the same formula uses the rise angle.'],
    methods: [{ name: 'Solution', steps: [`At the end of the rise s + s″ = ${P10.liftMm} − ${fig(-riseEnd.slope2, 0)} = ${fig(riseEnd.s + riseEnd.slope2, 0)} mm; at the start of the return s + s″ = ${P10.liftMm} − ${fig(-backStart.slope2, 0)} = ${fig(backStart.s + backStart.slope2, 0)} mm, the lower of the two. Adding the base circle, the least Rb + s + s″ is ${P10.baseMm} − ${fig(-(backStart.s + backStart.slope2), 0)} = ${fig(face.least, 0)} mm (the same figure as at the end of the rise, by chance, but a different quantity). It is below zero, so the cam turns back from ${fig(face.turnBack[0]![0], 0)}° to ${d1(face.turnBack[0]![1])}. The base circle must exceed ${fig(face.mustExceed, 0)} mm. The touching point goes ${fig(face.faceRight, 0)} mm right and ${fig(face.faceLeft, 0)} mm left, so the face must be at least ${fig(face.faceWidth, 0)} mm long.`] }],
    slip: '', explanation: 'A flat face has no pressure angle but it still has a limit.' };
  }),
  searched({ id: 'C05-P005', kind: 'worked' }, ['sharp-base'], {
    prompt: `The least base circle for both rules. Is the cam on base ${sharp.baseMm} mm undercut? What is the least base circle that avoids undercutting, and the least that also meets the limit?`,
    given: [given(sharp, 'simple harmonic'), `Limit ${LIMIT}°`],
    blanks: [lenB('tight', `Base ${sharp.baseMm}: radius at the tip`), angB('fall', `Base ${sharp.baseMm}: largest on the return`), lenB('nocut', 'Least base circle for no undercutting'), lenB('limit', `Least base circle for ${LIMIT}°`), wholeB('whole', 'Whole-millimetre base circle')],
  }, () => {
    const { B5 } = values, S5 = shape(sharp), P5 = peaksOf(sharp);
    const sharpTip = motion(sharp, 180), sharpR = mm(pointedNoseReach(sharp.rollerMm / 1000, sharpTip.slope2 / 1000)), sharpBase = mm(pointedBaseRadius(sharp.rollerMm / 1000, sharp.liftMm / 1000, sharpTip.slope2 / 1000));
    return { answers: { tight: S5.tight, fall: P5.fall, nocut: B5.noUndercut, limit: B5.forLimit, whole: B5.whole },
      methods: [{ name: 'Solution', steps: [
      `On base ${sharp.baseMm}: the tightest convex pitch radius is ${m2(S5.tight)}, less than the ${sharp.rollerMm} mm roller, so it is undercut. The return also reaches ${d1(P5.fall)}.`,
      `No undercutting by the tip formula: s″ = ${fig(sharpTip.slope2, 0)} mm at the tip. The pointed cam has ρ = Rr, so r² = Rr(r − s″): r² − ${sharp.rollerMm}r − ${fig(-sharp.rollerMm * sharpTip.slope2, 0)} = 0, r = ${m2(sharpR)}. The prime circle is ${f2(sharpR)} − ${sharp.liftMm} = ${m2(sharpBase + sharp.rollerMm)}, the base ${m2(sharpBase)}.`,
      `The lab’s search agrees: ${m2(B5.noUndercut)}, a point at 180°. Base ${Math.floor(B5.noUndercut)} is still undercut; ${Math.ceil(B5.noUndercut)} is not.`,
      `The ${LIMIT}° limit needs a base of ${m2(B5.forLimit)}. The larger governs: ${B5.whole} mm whole.`,
      'Cost: a cam more than twice the radius. A longer return would be cheaper.',
    ] }], slip: '', explanation: '' };
  }),
  searched({ id: 'C05-P006', kind: 'practice' }, ['P006-base'], {
    prompt: 'Where is the tightest bend? Is it undercut? What base circle meets both rules?',
    given: [`In line, base ${P6.baseMm} mm, roller ${P6.rollerMm} mm, lift ${P6.liftMm} mm; rise ${P6.riseDeg}° cycloidal, dwell ${P6.topDeg}°, return ${P6.returnDeg}° cycloidal, dwell ${bottomDeg(P6)}°; limit ${LIMIT}°`],
    hints: ['The cycloidal s″ is zero at the start of the return, so the tip formula gives ρ = r there: look elsewhere for the tightest bend.', 'Run both searches and take the larger.'],
    blanks: [angB('fall', `Base ${P6.baseMm}: largest on the return`), lenB('tight', 'Tightest convex pitch radius'), angB('tightat', 'Cam angle of the tightest bend'), lenB('nocut', 'Least base circle for no undercutting'), lenB('limit', `Least base circle for ${LIMIT}°`), wholeB('whole', 'In whole millimetres')],
  }, () => {
    const p6 = peaksOf(P6), p6s = shape(P6), p6b = leastBase(P6), p6w = peaksOf({ ...P6, baseMm: p6b.whole });
    return { answers: { fall: p6.fall, tight: p6s.tight, tightat: p6s.tightAt, nocut: p6b.noUndercut, limit: p6b.forLimit, whole: p6b.whole },
      advice: {
      fall: wrong('find the largest size over the whole return.'),
      tight: wrong('look beyond the tip.', [mm(camOf(P6).primeRadius) + P6.liftMm, 'here s″ is zero at the tip, so the formula gives ρ = r there; the tightest bend is elsewhere.']),
      tightat: wrong('look beyond the tip.', [P6.riseDeg + P6.topDeg, 'here s″ is zero at the tip, so the formula gives ρ = r there; the tightest bend is elsewhere.']),
      nocut: wrong('use the search for no undercutting.'), limit: wrong('use the search for the limit.'), whole: wrong('take the larger of the two and round up.'),
    }, methods: [{ name: 'Solution', steps: [`Base ${P6.baseMm}: return ${d1(p6.fall)}, tightest convex pitch radius ${m2(p6s.tight)} at ${d1(p6s.tightAt)}: not undercut. No undercutting needs only ${m2(p6b.noUndercut)}; ${LIMIT}° needs ${m2(p6b.forLimit)}, so ${p6b.whole} mm whole (rise ${d1(p6w.rise)}, return ${d1(p6w.fall)}).`] }], slip: '', explanation: 'The tightest bend is not always at the tip.' };
  }),
  card({ id: 'C05-P007', kind: 'worked' }, () => {
    const sw = swing(), sw35 = swing({ baseMm: 35 }), sw35p = swing({ baseMm: 35, pivotMm: 90 }), sw75 = swing({ returnDeg: 75 }), sw80 = swing({ returnDeg: 80 });
    return { prompt: 'A swinging follower. Is each stroke within the limit, and is the cam undercut? Which of these changes meets the limit: a base circle of 35 mm, or a longer return?',
    given: [`Pivot ${SWING.pivotMm} mm to the left of the cam centre, roller above the line from the cam centre to the pivot, arm ${SWING.armMm} mm, base circle ${SWING.baseMm} mm, roller ${SWING.rollerMm} mm, swing ${SWING.swingDeg}°; the cam turns anticlockwise`,
      `Rise 120° simple harmonic, dwell 60°, return ${SWING.returnDeg}° simple harmonic, dwell ${180 - SWING.returnDeg}°; limit ${LIMIT}°`],
    fields: [ang('rise', 'Largest on the rise', sw.rise), ang('fall', 'Largest on the return', sw.fall), len('tight', 'Tightest convex pitch radius', sw.tight), ang('b35p', 'Return with base 35 mm and pivot 90 mm', sw35p.fall), ang('r75', 'Return with a return angle of 75°', sw75.fall), ang('r80', 'Return with a return angle of 80°', sw80.fall)],
    methods: [{ name: 'Solution', steps: [
      `Rise ${d1(sw.rise)}, return ${d1(sw.fall)} at ${d1(sw.fallAt)}: over the limit.`,
      `Tightest convex pitch radius ${m2(sw.tight)}, more than the roller: not undercut.`,
      `A larger base circle with the pivot and arm kept makes it worse: base 35 gives ${d1(sw35.fall)}, because the arm no longer starts square to the line from the cam centre to the roller’s centre. With the pivot moved to 90 mm as well: ${d1(sw35p.fall)}.`,
      `Longer returns: 75° gives ${d1(sw75.fall)}, 80° gives ${d1(sw80.fall)}. The 80° return meets the limit; the bottom dwell falls from ${180 - SWING.returnDeg}° to ${180 - 80}°.`,
    ] }], slip: '', explanation: '' };
  }),
  searched({ id: 'C05-P008', kind: 'practice' }, ['roller'], {
    prompt: `A larger roller. The base circle stays at ${brief.baseMm} mm. What roller brings the return to ${LIMIT}°, and what is left for the cam?`,
    given: [`In line, lift ${brief.liftMm} mm; rise ${brief.riseDeg}° simple harmonic, dwell ${brief.topDeg}°, return ${brief.returnDeg}° simple harmonic, dwell ${bottomDeg(brief)}°`],
    hints: ['A larger roller enlarges the prime circle.', 'Check the cam’s radius left: pitch radius less roller.'],
    blanks: [angB('five', 'With a 5 mm roller: largest on the return'), lenB('leftfive', 'With a 5 mm roller: cam radius left'), angB('twenty', 'With a 20 mm roller: largest on the return'), lenB('lefttwenty', 'With a 20 mm roller: cam radius left'), lenB('least', 'Least roller'), wholeB('whole', 'In whole millimetres'), { ...lenB('left', 'Cam radius left with that whole roller'), fill: (v: number) => len('left', `Cam radius left with ${findLeast(brief, 'roller-radius').whole!} mm`, v) }],
  }, () => {
    const { S, rollers } = values, leastRoller = findLeast(brief, 'roller-radius').value!;
    const roller = { five: peaksOf({ ...brief, rollerMm: 5 }).fall, twenty: peaksOf({ ...brief, rollerMm: 20 }).fall, twelve: peaksOf({ ...brief, rollerMm: 12 }).fall, leastWhole: findLeast(brief, 'roller-radius').whole! };
    const at13 = { fall: peaksOf({ ...brief, rollerMm: roller.leastWhole }).fall, ...shape({ ...brief, rollerMm: roller.leastWhole }) };
    return { answers: { five: roller.five, leftfive: rollers[0]!.camLeft, twenty: roller.twenty, lefttwenty: rollers[3]!.camLeft, least: leastRoller, whole: roller.leastWhole, left: at13.camLeft },
      advice: {
      five: wrong('a larger roller on the same base enlarges the prime circle.'), leftfive: wrong('take the roller from the pitch radius.'), twenty: wrong('a larger roller on the same base enlarges the prime circle.'), lefttwenty: wrong('take the roller from the pitch radius.'),
      least: wrong('find the roller at which the return reaches the limit.'), whole: wrong('round the least roller up.', [roller.leastWhole - 1, `${roller.leastWhole - 1} mm still gives ${d1(roller.twelve)}.`]), left: wrong('take the roller from the pitch radius.'),
    }, methods: [{ name: 'Solution', steps: [`Least roller ${m2(leastRoller)}, so ${roller.leastWhole} mm: return ${f2(at13.fall)}°, cam radius left ${m2(at13.camLeft)} against ${m2(S.camLeft)} with the ${brief.rollerMm} mm roller. Rollers of ${list(rollers.map((r) => String(r.rollerMm)))} mm give ${list(rollers.map((r) => d1(r.fall)))} and leave ${list(rollers.map((r) => f2(r.camLeft)))} mm.`] }], slip: '', explanation: 'A larger roller lowers the angle but leaves less cam under it.' };
  }),
  card({ id: 'C05-P009', kind: 'worked' }, () => {
    const { L } = values, midStep = L.par.midStep;
    const riseSeconds = strokeOf(CHAPTER.liftMm, CHAPTER.riseDeg, (CHAPTER.rpm * Math.PI) / 30, 'simple-harmonic').duration;
    return { prompt: 'Laws compared on one rise. For each law, find the peaks of velocity, acceleration and jerk, the pressure angle and the tightest pitch radius on the rise.',
    given: [`A ${CHAPTER.liftMm} mm rise over ${CHAPTER.riseDeg}° of cam turn in ${fig(riseSeconds, 3)} s (cam at ${CHAPTER.rpm} rev/min); base ${CHAPTER.baseMm} mm, roller ${CHAPTER.rollerMm} mm, in line. Only the rise is compared.`],
    fields: [value('v1', 'Simple harmonic: peak velocity', 'm/s', L.shm.velocity, 3), value('a1', 'Simple harmonic: peak acceleration', 'm/s²', L.shm.acceleration, 2), value('j1', 'Simple harmonic: peak jerk', 'm/s³', L.shm.jerk, 0), ang('p1', 'Simple harmonic: pressure angle', L.shm.pressureAngle), len('r1', 'Simple harmonic: tightest radius', L.shm.radius!),
      value('a2', 'Uniform acceleration: peak acceleration', 'm/s²', L.par.acceleration, 2), ang('p2', 'Uniform acceleration: pressure angle', L.par.pressureAngle), len('r2', 'Uniform acceleration: tightest radius', L.par.radius!),
      value('a3', 'Cycloidal: peak acceleration', 'm/s²', L.cyc.acceleration, 1), value('j3', 'Cycloidal: peak jerk', 'm/s³', L.cyc.jerk, 0), ang('p3', 'Cycloidal: pressure angle', L.cyc.pressureAngle), len('r3', 'Cycloidal: tightest radius', L.cyc.radius!),
      value('a4', '3-4-5: peak acceleration', 'm/s²', L.p345.acceleration, 1), value('j4', '3-4-5: peak jerk', 'm/s³', L.p345.jerk, 0), ang('p4', '3-4-5: pressure angle', L.p345.pressureAngle), len('r4', '3-4-5: tightest radius', L.p345.radius!)],
    methods: [{ name: 'Solution', steps: [
      'Peaks are a coefficient × h/T, h/T² and h/T³.',
      `Simple harmonic: ${v3(L.shm.velocity)} m/s, ${a1(L.shm.acceleration)} m/s², ${sig3(L.shm.jerk)} m/s³, and a step of ${a1(L.shm.step)} m/s² where it meets each dwell, so its jerk is not finite there.`,
      `Uniform acceleration: the smallest peak acceleration, ${a1(L.par.acceleration)} m/s², but a step of ${a1(L.par.step)} m/s² at each end and ${a1(midStep)} m/s² at mid-stroke. Its jerk is zero between those joins and not finite at them.`,
      `Cycloidal and 3-4-5 have no step. Their price: peak velocity ${v3(L.cyc.velocity)} and ${v3(L.p345.velocity)} m/s, acceleration ${a1(L.cyc.acceleration)} and ${a1(L.p345.acceleration)} m/s², and on the rise ${d1(L.cyc.pressureAngle)} and ${d1(L.p345.pressureAngle)} against ${d1(L.shm.pressureAngle)}. The tightest pitch radius on the rise is ${m2(L.shm.radius!)} with simple harmonic motion, ${m2(L.par.radius!)} with uniform acceleration, ${m2(L.cyc.radius!)} with cycloidal and ${m2(L.p345.radius!)} with 3-4-5 (there the tightest point is the start, on the prime circle).`,
    ] }], slip: '', explanation: '' };
  }),
  card({ id: 'C05-P004', kind: 'practice' }, () => {
    const four = (['simple-harmonic', 'cycloidal', 'polynomial-345'] as const).map((law) => strokeOf(LAWS4.lift, LAWS4.stroke, LAWS4.omega, law));
    return { prompt: 'Compare simple harmonic, cycloidal and the 3-4-5 polynomial.',
    given: [`Lift ${LAWS4.lift} mm in ${LAWS4.stroke}° of cam turn at ${LAWS4.omega} rad/s`],
    fields: [value('t', 'Stroke time', 's', four[0]!.duration, 4),
      value('v1', 'Simple harmonic: peak velocity', 'm/s', four[0]!.velocity, 3), value('a1', 'Simple harmonic: peak acceleration', 'm/s²', four[0]!.acceleration, 1), value('j1', 'Simple harmonic: peak jerk', 'm/s³', four[0]!.jerk, 0),
      value('v2', 'Cycloidal: peak velocity', 'm/s', four[1]!.velocity, 3), value('a2', 'Cycloidal: peak acceleration', 'm/s²', four[1]!.acceleration, 1), value('j2', 'Cycloidal: peak jerk', 'm/s³', four[1]!.jerk, 0),
      value('v3', '3-4-5 polynomial: peak velocity', 'm/s', four[2]!.velocity, 3), value('a3', '3-4-5 polynomial: peak acceleration', 'm/s²', four[2]!.acceleration, 1), value('j3', '3-4-5 polynomial: peak jerk', 'm/s³', four[2]!.jerk, 0),
      choice('step', 'Which has a step in acceleration at the ends?', ['simple harmonic only', 'all three', 'cycloidal only'], 0)],
    advice: {
      t: wrong('stroke time is the angle in radians over the speed in rad/s.'), v1: wrong('simple harmonic: (π/2) h/T.'), a1: wrong('simple harmonic: (π²/2) h/T².'), j1: wrong('simple harmonic: (π³/2) h/T³.'),
      v2: wrong('cycloidal: 2 h/T.'), a2: wrong('cycloidal: 2π h/T².'), j2: wrong('cycloidal: 4π² h/T³.'), v3: wrong('3-4-5: (15/8) h/T.'), a3: wrong('3-4-5: (10/√3) h/T².'), j3: wrong('3-4-5: 60 h/T³.'),
      step: ['', 'look at each law’s acceleration where the stroke meets the dwell.', 'cycloidal starts and ends at zero acceleration.'],
    },
    hints: ['Stroke time T = β/ω, β in radians.', 'Peaks: simple harmonic (π/2, π²/2, π³/2) × h/T, h/T², h/T³; cycloidal (2, 2π, 4π²); 3-4-5 (15/8, 10/√3, 60).'],
    methods: [{ name: 'Solution', steps: [`T = ${fig(four[0]!.duration, 4)} s. Simple harmonic ${v3(four[0]!.velocity)} m/s, ${a1(four[0]!.acceleration)} m/s², ${sig3(four[0]!.jerk)} m/s³, with a step of ${a1(four[0]!.acceleration)} m/s² at each end; cycloidal ${v3(four[1]!.velocity)}, ${a1(four[1]!.acceleration)}, ${sig3(four[1]!.jerk)}, no step; 3-4-5 ${v3(four[2]!.velocity)}, ${a1(four[2]!.acceleration)}, ${sig3(four[2]!.jerk)}, no step.`] }],
    slip: '', explanation: 'A smoother law has no step and pays with higher peaks.' };
  }),
];
/** The written problems, in the order of the solved page. */
export const solved = once((): readonly DesignProblem[] => SOLVED.map((c) => c.problem()));

/** Every card of a page, each as far as the searches that are in allow: `searching` names those still to run for it, of the `needs` it has. */
export interface Drawn { readonly problem: DesignProblem; readonly searching: readonly SearchKey[]; readonly needs: readonly SearchKey[] }
const drawn = (cards: readonly { readonly needs: readonly SearchKey[]; readonly problem: () => DesignProblem; readonly waiting: () => DesignProblem }[]): readonly Drawn[] => cards.map((c) => {
  const searching = c.needs.filter((k) => !SEARCHES[k].done());
  return { problem: searching.length ? c.waiting() : c.problem(), searching, needs: c.needs };
});
export const solvedCards = () => drawn(SOLVED);
export const itemCards = () => drawn(ITEMS);

// The questions.
const ITEMS = [
  card({ id: 'C05-P101', kind: 'item', lo: 'LO1' }, () => {
    const i1 = peaksOf(P101), i1right = peaksOf({ ...P101, offsetMm: 4 }), i1rise = peaksOf({ ...P101, riseDeg: 100 }), i1cyc = peaksOf({ ...P101, riseLaw: 'cycloidal' });
    const midRise = Math.abs(pointAt(P101, P101.riseDeg / 2).pressureAngle) / DEG, noLift = pressureAngle(camOf(P101).startHeight, 0, 0, camOf(P101).at((P101.riseDeg / 2) * DEG).slope) / DEG;
    return { prompt: `Which change brings it under the limit? In line, base ${P101.baseMm} mm, roller ${P101.rollerMm} mm; lift ${P101.liftMm} mm, simple harmonic rise over ${P101.riseDeg}°, dwell ${P101.topDeg}°, simple harmonic return over ${P101.returnDeg}°, dwell ${bottomDeg(P101)}°; limit ${LIMIT}°. (a) What is the largest pressure angle? (b) Which change meets the limit: the line 4 mm to the right, a rise over 100° (the last wait becomes ${bottomDeg({ ...P101, riseDeg: 100 })}°), or a cycloidal rise? (c) What is the largest pressure angle after it?`,
    fields: [ang('a', '(a) Largest pressure angle', Math.max(i1.rise, i1.fall)), choice('b', '(b) Which change meets the limit?', ['the line 4 mm to the right', 'a rise over 100°', 'a cycloidal rise'], [{ ...P101, offsetMm: 4 }, { ...P101, riseDeg: 100 }, { ...P101, riseLaw: 'cycloidal' } satisfies Settings].findIndex(meetsLimit)), ang('c', '(c) Largest pressure angle after it', Math.max(i1rise.rise, i1rise.fall))],
    advice: {
      a: wrong('check both strokes over their whole length.', [midRise, 'that is at mid-rise; the largest is a little before it.'], [noLift, 'add the lift reached to the prime radius.']),
      b: [`the return becomes ${d1(i1right.fall)}.`, '', `cycloidal rises faster in its middle: ${d1(i1cyc.rise)}.`],
      c: wrong('find the largest over both strokes after the change.', [i1rise.fall, 'that is the return.']),
    },
    hints: ['Check both strokes.', 'Moving the line helps the rise and hurts the return.'], slip: '', explanation: 'A longer rise lowers only the rise, which is the stroke that was over.' };
  }),
  card({ id: 'C05-P102', kind: 'item', lo: 'LO1' }, () => {
    const { P } = values, i2left = peaksOf({ ...brief, offsetMm: -3 }), i2right = peaksOf({ ...brief, offsetMm: 3 });
    return { prompt: `Move the line. In line, base ${brief.baseMm} mm, roller ${brief.rollerMm} mm, lift ${brief.liftMm} mm; rise ${brief.riseDeg}° simple harmonic, dwell ${brief.topDeg}°, return ${brief.returnDeg}° simple harmonic, dwell ${bottomDeg(brief)}°. (a) To which side should the follower line move to lower the return? (b) With it 3 mm to that side, what is the largest angle on the return and on the rise?`,
    fields: [choice('a', '(a) Move the line to the', ['left', 'right'], i2left.fall < i2right.fall ? 0 : 1), ang('ret', '(b) Largest on the return', i2left.fall), ang('rise', '(b) Largest on the rise', i2left.rise)],
    advice: {
      a: ['', 'that raises the return.'],
      ret: wrong('use tan φ = (s′ − e)/(d + s) with e negative to the left.', [i2right.fall, 'that is 3 mm to the right.'], [P.fall, 'that is in line.']),
      rise: wrong('use tan φ = (s′ − e)/(d + s) with e negative to the left.', [i2right.rise, 'that is 3 mm to the right.'], [P.rise, 'that is in line.']),
    },
    hints: ['On a return s′ is negative.', 'tan φ = (s′ − e)/(d + s).'], slip: '', explanation: 'Moving the line helps one stroke and hurts the other.' };
  }),
  card({ id: 'C05-P103', kind: 'item', lo: 'LO2' }, () => {
    const P103 = CASES.P103, t3 = motion(P103, P103.riseDeg + P103.topDeg), r3 = mm(camOf(P103).primeRadius) + P103.liftMm, rho3 = mm(noseRadius(r3 / 1000, t3.slope2 / 1000));
    const slip3 = (r: number, s2: number) => mm(noseRadius(r / 1000, s2 / 1000));
    return { prompt: `The radius at the tip. In line, base ${P103.baseMm} mm, roller ${P103.rollerMm} mm, lift ${P103.liftMm} mm; a simple harmonic return over ${P103.returnDeg}° starts straight after the top dwell. (a) What is the radius of the pitch curve at the tip? (b) What radius is left for the cam there?`,
    fields: [len('a', '(a) Radius of the pitch curve at the tip', rho3), len('b', '(b) Radius left for the cam', mm(camRadius(rho3 / 1000, P103.rollerMm / 1000)))],
    advice: {
      a: wrong('ρ = r²/(r − s″) with r = Rp + h.', [slip3(r3, -t3.slope2), 'subtract s″: it is negative.'], [slip3(r3 - P103.liftMm, t3.slope2), `r is the prime radius plus the lift, ${plain(r3)} mm.`], [r3, 'that is r itself.']),
      b: wrong('take the roller from the pitch radius.', [rho3, 'take off the roller.']),
    },
    hints: ['s″ = −h π²/(2β²) at the start of the return.', 'ρ = r²/(r − s″), r = Rp + h.'], slip: '', explanation: 'The cam’s radius at the tip is the pitch radius less the roller.' };
  }),
  card({ id: 'C05-P104', kind: 'item', lo: 'LO2' }, () => {
    const P104 = CASES.P104, f4 = shape(P104), endRise = motion(P104, P104.riseDeg, 'before'), startBack = motion(P104, P104.riseDeg + P104.topDeg), rows = table104();
    return { prompt: `The base circle a flat face needs. A flat face, base ${P104.baseMm} mm; lift ${P104.liftMm} mm, simple harmonic rise over ${P104.riseDeg}°, dwell ${P104.topDeg}°, simple harmonic return over ${P104.returnDeg}°, dwell ${bottomDeg(P104)}°. What is the least base circle the flat face needs?`,
    given: rows.map((r) => `${r.name}: s = ${plain(r.s)} mm, s″ = ${f2(r.slope2)} mm`),
    fields: [len('a', 'Least base circle', f4.mustExceed)],
    advice: { a: wrong('add s and s″ in each row; the base must exceed minus the least value.', [-startBack.slope2, 'use s + s″, not s″ alone.'], [-(endRise.s + endRise.slope2), 'that is the end of the rise; the start of the return is lower.'], [f4.mustExceed + P104.baseMm, 'that is the answer plus the base.']) },
    hints: ['Add s and s″ in each row.', 'The base must exceed minus the least value.'], slip: '', explanation: 'The flat face follows only where Rb + s + s″ stays positive.' };
  }),
  searched({ id: 'C05-P105', kind: 'item', lo: 'LO3' }, ['P101-base'], {
    prompt: `The least base circle for the limit. A cam in line, roller ${P101.rollerMm} mm; lift ${P101.liftMm} mm, simple harmonic rise over ${P101.riseDeg}°, dwell ${P101.topDeg}°, simple harmonic return over ${P101.returnDeg}°, dwell ${bottomDeg(P101)}°. What is the least base circle, in whole millimetres, that keeps the pressure angle at or below ${LIMIT}°? Use Find the least in the Experiment.`,
    hints: ['In the Experiment, open More, change the cam to this one and press Find the least.', 'Round up.'],
    blanks: [wholeB('a', 'Least base circle')],
  }, () => {
    const i5 = findLeast(P101, 'base-radius');
    return { answers: { a: i5.whole! },
      advice: { a: wrong('find the base circle at which the larger stroke reaches the limit, and round up.', [i5.whole! - 1, `rounded down: ${i5.whole! - 1} mm is over the limit.`], [Math.ceil(i5.value! + P101.rollerMm), 'that is the prime circle.']) }, slip: '', explanation: 'A whole-millimetre answer is rounded up, never down.' };
  }),
  card({ id: 'C05-P106', kind: 'item', lo: 'LO3' }, () => {
    const P106 = CASES.P106, t6 = motion(P106, P106.riseDeg + P106.topDeg), r6 = mm(pointedNoseReach(P106.rollerMm / 1000, t6.slope2 / 1000)), b6 = mm(pointedBaseRadius(P106.rollerMm / 1000, P106.liftMm / 1000, t6.slope2 / 1000));
    return { prompt: `The least base circle without undercutting. In line, roller ${P106.rollerMm} mm, lift ${P106.liftMm} mm; a simple harmonic return over ${P106.returnDeg}° starts straight after the top dwell. By the formula at the tip, what is the least base circle that is not undercut?`,
    fields: [len('a', 'Least base circle', b6)],
    advice: { a: wrong('the cam comes to a point when ρ = Rr; then base = r − h − Rr.', [r6 - P106.liftMm, 'that is the prime circle.'], [r6, 'that is r.'], [r6 - P106.rollerMm, 'take off the lift too.']) },
    hints: ['The cam comes to a point when ρ = Rr: r² = Rr (r − s″).', 'Base = r − h − Rr.'], slip: '', explanation: 'The pointed case gives r; take off the lift and the roller.' };
  }),
  card({ id: 'C05-P107', kind: 'item', lo: 'LO4' }, () => ({ prompt: 'No step in acceleration. For each law, say whether the acceleration has a step or a jump where a stroke meets a dwell.',
    fields: LAW_ROWS.map(([id, label, answer]) => choice(id, label, ['no step', 'a step or a jump'], answer)),
    advice: Object.fromEntries(LAW_ROWS.map(([id, , answer, says]) => [id, answer ? [says, ''] : ['', says]])),
    hints: ['Look at the acceleration where the stroke meets the dwell.', 'Uniform velocity’s velocity jumps there, so its acceleration is not finite.'], slip: '', explanation: 'Only laws whose acceleration starts and ends at zero meet a dwell without a step.' })),
  card({ id: 'C05-P108', kind: 'item', lo: 'LO4' }, () => {
    const shm8 = strokeOf(P108.lift, P108.stroke, P108.omega, 'simple-harmonic'), cyc8 = strokeOf(P108.lift, P108.stroke, P108.omega, 'cycloidal');
    // The acceleration if the angle of the stroke were left in degrees, and the velocity-like figure left if the time is not squared.
    const inDegrees = shm8.acceleration * (shm8.duration / (P108.stroke / P108.omega)) ** 2, notSquared = cyc8.acceleration * cyc8.duration;
    return { prompt: `Two peak accelerations. Lift ${P108.lift} mm in ${P108.stroke}° of cam turn at ${P108.omega} rad/s. What is the peak acceleration with simple harmonic motion, and with cycloidal motion?`,
    fields: [value('shm', 'Simple harmonic', 'm/s²', shm8.acceleration, 1), value('cyc', 'Cycloidal', 'm/s²', cyc8.acceleration, 1)],
    advice: {
      shm: wrong('simple harmonic: π²/2 × h/T².', [inDegrees, 'use the angle in radians.']),
      cyc: wrong('cycloidal: 2π × h/T².', [notSquared, '2π h/T is not an acceleration; divide by T squared.']),
    },
    hints: ['T = β/ω, β in radians.', 'Simple harmonic π²/2 × h/T², cycloidal 2π × h/T².'], slip: '', explanation: 'Divide the lift by the square of the stroke time.' };
  }),
];
export const items = once((): readonly DesignProblem[] => ITEMS.map((c) => c.problem()));
export const ASSESSMENT_NOTE = 'An answer is accepted within 1 percent of the value plus a small margin: 0.02 mm for a length, 0.2° for an angle and 0.02 m/s² for an acceleration. A whole-millimetre answer is marked exactly. Draft questions, faculty review pending.';

/** The written problems whose cam opens in the Experiment (?case=), each with the cam, the activity it belongs to and the change it is about.
 *  C05-P004 and C05-P108 give a motion only, C05-P107 no cam, and the lab draws sliding followers, so C05-P007 has none either. */
export const LAB_CASES = ['P001', 'P002', 'P003', 'P005', 'P006', 'P008', 'P009', 'P010', 'P101', 'P102', 'P103', 'P104', 'P105', 'P106'] as const;
export type LabId = (typeof LAB_CASES)[number];
export const problemOf = (id: LabId): string => 'C05-' + id;
export interface LabStart { readonly settings: Settings; readonly activity: ActivityKey; readonly change: ChangeKey }
const lab = (settings: Settings, activity: ActivityKey = 'change', change: ChangeKey = 'base-radius'): LabStart => ({ settings, activity, change });
export const LAB_STARTS: Readonly<Record<LabId, LabStart>> = {
  P001: lab(brief), P002: lab(brief, 'undercut'), P003: lab(P3), P005: lab(sharp), P006: lab(P6), P008: lab(brief, 'change', 'roller-radius'), P009: lab(CHAPTER, 'laws'),
  P010: lab(CASES.P010, 'undercut'), P101: lab(CASES.P101), P102: lab(CASES.P102, 'change', 'offset'), P103: lab(CASES.P103, 'undercut'), P104: lab(CASES.P104, 'undercut'), P105: lab(CASES.P105),
  P106: lab(CASES.P106, 'undercut'),
};

const KIND_NAME = { worked: 'Worked example', practice: 'Practice', item: 'Question' } as const;
/** The name the pages give the card of a case: its kind and its place among the cards of that kind. */
export function cardName(id: LabId): string {
  const all = [...SOLVED, ...ITEMS], p = all.find((x) => x.id === problemOf(id))!;
  return `${KIND_NAME[p.kind]} ${all.filter((x) => x.kind === p.kind).indexOf(p) + 1}`;
}

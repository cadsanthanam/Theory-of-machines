// M05 written sections: Solved problems (two worked examples, two practice problems) and Assessment (six questions).
// Crank and slotted lever only (chapter SSOT OI-05: no Whitworth). Draft wording and draft numbers, not reviewed by faculty.
// Every number the learner is marked against, and every number in a worked step, is computed here from the topic model (model.ts).
// tests/content.test.ts compares each one with tests/content-reference.json, which tests/content-reference.mjs computes without the model.
// The numbers are newly authored for this topic (audit plan D.7, rights item OI-14); the first worked example is the shaper of the Experiment.
// A printed line can be retraced: a learner who works from the numbers shown reaches the result shown (tests/content.test.ts).
// Convention as in the Experiment (topic SSOT 2A, 2C): the crank turns anticlockwise and the tool cuts while the ram moves left.
import { cslRun, crankRadiusForRatio } from './model';
import type { Problem } from '../../src/shared/learning/types';
import { RPM, choice, item, num } from '../../src/shared/learning/authoring';

const MM = 0.001, TO_DEG = 180 / Math.PI;
/** A shaper as the learner reads it: lengths in mm, crank speed in rev/min. */
export interface Shaper { readonly d: number; readonly r: number; readonly L: number; readonly rod: number; readonly rpm: number }
export interface Answers {
  readonly shaper: Shaper;
  readonly k: number; readonly alpha: number; readonly cut: number; readonly back: number; // r/d and degrees
  readonly turn: number; readonly cutTime: number; readonly backTime: number; readonly ratio: number; // seconds
  readonly stroke: number; readonly cutSpeed: number; readonly backSpeed: number; // mm and mm/s (sizes, no sign)
}
/** The model's answers for one shaper. A case the model rejects throws, so a bad case fails the tests, not the learner. */
export function solve(shaper: Shaper): Answers {
  const run = cslRun({ d: shaper.d * MM, r: shaper.r * MM, L: shaper.L * MM, rodLength: shaper.rod * MM, omega: shaper.rpm * RPM });
  const t = run.timing;
  if (!('ratio' in t)) throw new Error('M05 content: a problem needs a crank radius above zero');
  return {
    shaper, k: run.k, alpha: run.alpha * TO_DEG, cut: t.cutAngle * TO_DEG, back: t.returnAngle * TO_DEG,
    turn: run.period, cutTime: t.cutTime, backTime: t.returnTime, ratio: t.ratio,
    stroke: run.stroke / MM, cutSpeed: Math.abs(t.meanCutVelocity) / MM, backSpeed: Math.abs(t.meanReturnVelocity) / MM,
  };
}
/** The crank radius the model gives for a wanted time ratio, and the answers for the shaper built with it. */
export function design(fixed: Omit<Shaper, 'r'>, Q: number): Answers {
  return solve({ ...fixed, r: crankRadiusForRatio(fixed.d * MM, Q) / MM });
}

/** A number for a sentence: rounded, without trailing zeros (240, 21.1, 0.67). */
export const n = (v: number, digits: number): string => String(Number(v.toFixed(digits)));
/** α for a sentence, with the fewest decimals (one to three) from which 180° ± 2α gives the printed cutting and return angles again. */
export const alphaText = (a: Answers): string => {
  for (let digits = 1; digits < 3; digits++) {
    const shown = Number(a.alpha.toFixed(digits));
    if ((180 + 2 * shown).toFixed(1) === a.cut.toFixed(1) && (180 - 2 * shown).toFixed(1) === a.back.toFixed(1)) return String(shown);
  }
  return n(a.alpha, 3);
};
// Marking rule (working decision C1-34, provisional until faculty ratify): angles within 0.5 degrees, lengths within 0.5 percent, times and the ratio within the shared 2 percent.
// Half of the last printed digit is accepted everywhere (src/shared/learning/grade.ts).
/** An average speed as a sum that can be retraced: the times carry one more digit than the answers, or 180 / 0.67 would give 269 and not 270. */
export const speedSum = (a: Answers, stroke: 'cut' | 'back'): string =>
  `${n(a.stroke, 1)} / ${n(stroke === 'cut' ? a.cutTime : a.backTime, 3)} = ${n(stroke === 'cut' ? a.cutSpeed : a.backSpeed, 0)}`;
const ANGLE = { abs: 0.5 }, LENGTH = { tol: 0.005 };
/** The marking rule as the learner reads it, on the Solved problems and Assessment pages. */
export const answerRule = 'How close must a number be? An angle is right within half a degree, a length within 0.5 percent, and a time or a time ratio within 2 percent. A value rounded to the digits shown in the answer is always right.';
const RATIO = 'Time ratio (cutting ÷ return)';
const timing = (a: Answers): Problem['fields'] => [
  num('cut', 'Cutting angle of the crank', 'degrees', a.cut, 1, ANGLE), num('back', 'Return angle of the crank', 'degrees', a.back, 1, ANGLE),
  num('cutTime', 'Cutting time', 's', a.cutTime, 2), num('backTime', 'Return time', 's', a.backTime, 2),
  num('ratio', RATIO, '', a.ratio, 2), num('stroke', 'Stroke of the ram', 'mm', a.stroke, 1, LENGTH),
];
const chosen = (a: Answers): Problem['fields'] => [
  num('alpha', 'Angle α', 'degrees', a.alpha, 1, ANGLE), num('radius', 'Crank radius', 'mm', a.shaper.r, 1, LENGTH),
  num('stroke', 'Stroke of the ram', 'mm', a.stroke, 1, LENGTH), num('cutTime', 'Cutting time', 's', a.cutTime, 2), num('backTime', 'Return time', 's', a.backTime, 2),
];
/** What every full shaper needs besides its lengths: where the pivots and the rail are, which way the crank turns and which stroke is the cut. */
const layout = (s: Omit<Shaper, 'r'>): string[] => [
  `Rod length: ${s.rod} mm`, `Rail of the ram: level, ${s.L} mm above O`, `Crank speed: ${s.rpm} rev/min, steady, anticlockwise`, 'The tool cuts while the ram moves left',
];
const givenShaper = (s: Shaper): string[] => [
  `Distance between the fixed pivots O and C: ${s.d} mm, with C straight above O`, `Crank radius: ${n(s.r, 1)} mm`, `Lever length from O to the rod pin P: ${s.L} mm`, ...layout(s),
];
const givenDesign = (s: Omit<Shaper, 'r'>, Q: number): string[] => [
  `Time ratio wanted: ${Q}`, `Distance between the fixed pivots O and C: ${s.d} mm, with C straight above O`, `Lever length from O to the rod pin P: ${s.L} mm`, ...layout(s),
];

// The shaper of the Experiment (chapter SSOT pilot preset) and the newly authored cases.
export const EXPERIMENT: Shaper = { d: 200, r: 100, L: 180, rod: 270, rpm: 30 };
const CASE_P012: Shaper = { d: 250, r: 90, L: 220, rod: 330, rpm: 40 };
// Not 60 rev/min: there 60 / N and N / 60 are both 1, so the turn time worked out upside down would be marked right.
const CASE_P018: Shaper = { d: 220, r: 154, L: 160, rod: 280, rpm: 75 };
const FIXED_P013 = { d: 240, L: 200, rod: 300, rpm: 45 }, Q_P013 = 1.5;
// Not a time ratio of 3: there α = 45°, where sin α = cos α, so the wrong one of the two would be marked right.
const FIXED_P014 = { d: 190, L: 150, rod: 300, rpm: 20 }, Q_P014 = 2.2;
// P020 is marked, so its α is large enough for "α in radians in place of sin α" to miss the tolerance (tests/content.test.ts).
const FIXED_P020 = { d: 230, L: 250, rod: 400, rpm: 48 }, Q_P020 = 2.6;

const DRAWING_SCALE = 2; // machine millimetres for each millimetre on paper in the "By drawing" method
/** The Experiment's shaper worked through; the Concepts and Recap text takes its example numbers from here. */
export const example = solve(EXPERIMENT);

function workedTiming(id: string, prompt: string, s: Shaper): Problem {
  const a = solve(s), cut = n(a.cut, 1), back = n(a.back, 1), alpha = alphaText(a), turn = n(a.turn, 2);
  const paper = (machine: number) => n(machine / DRAWING_SCALE, 1); // a machine length as it is drawn
  return {
    id, kind: 'worked', prompt, given: givenShaper(s), slip: '', explanation: '', fields: timing(a),
    methods: [
      { name: 'By calculation', steps: [
        `The ram turns back where the crank is at right angles to the lever. There sin α = r / d = ${s.r} / ${s.d} = ${n(a.k, 3)}, so α = ${alpha}°.`,
        `The cutting angle is 180° + 2α = 180° + 2 × ${alpha}° = ${cut}°.`,
        `The return angle is 180° − 2α = ${back}°. Check: ${cut}° + ${back}° = 360°.`,
        `One turn takes 60 / ${s.rpm} = ${turn} s.`,
        `The cutting time is ${turn} × ${cut} / 360 = ${n(a.cutTime, 2)} s. The return time is ${turn} × ${back} / 360 = ${n(a.backTime, 2)} s.`,
        `The time ratio is ${cut} / ${back} = ${n(a.ratio, 2)}. Cutting takes ${n(a.ratio, 2)} times as long as the return.`,
        `The stroke is 2 × L × r / d = 2 × ${s.L} × ${s.r} / ${s.d} = ${n(a.stroke, 1)} mm, the same in both directions.`,
        `Average speed is stroke over time, with one more digit kept in the times. It is ${speedSum(a, 'cut')} mm/s on the cut and ${speedSum(a, 'back')} mm/s on the return.`,
      ] },
      { name: 'By drawing', steps: [
        `Choose a scale, for example 1 mm on paper for every ${DRAWING_SCALE} mm on the machine. Angles are the same at any scale.`,
        `The fixed pivots are ${s.d} mm apart on the machine, so ${paper(s.d)} mm on paper. Mark O, then mark C ${paper(s.d)} mm straight above it.`,
        `The crank radius is ${s.r} mm on the machine, so ${paper(s.r)} mm on paper. Draw the circle of the crank pin with centre C and that radius.`,
        'Draw the two lines from O that just touch the circle. They are the two end positions of the lever.',
        'Join C to the two touching points. Each of these crank positions is at right angles to the lever.',
        `Measure the angle between the two crank positions on the side facing O. It is the return angle, about ${n(a.back, 0)}°.`,
        `The rest of the circle is the cutting angle: 360° − ${n(a.back, 0)}° = ${n(a.cut, 0)}°.`,
        `Divide the two angles to get the time ratio: ${n(a.cut, 0)} / ${n(a.back, 0)} = ${n(a.ratio, 2)}.`,
      ] },
    ],
  };
}
function workedDesign(id: string, prompt: string, fixed: Omit<Shaper, 'r'>, Q: number): Problem {
  const a = design(fixed, Q), alpha = alphaText(a), cut = n(a.cut, 1), back = n(a.back, 1), turn = n(a.turn, 2), sin = n(a.k, 3);
  return {
    id, kind: 'worked', prompt, given: givenDesign(fixed, Q), slip: '', explanation: '', fields: chosen(a),
    methods: [
      { name: 'By calculation', steps: [
        `Call the time ratio Q. Then α = 90° × (Q − 1) / (Q + 1) = 90° × ${n(Q - 1, 2)} / ${n(Q + 1, 2)} = ${alpha}°.`,
        `The crank radius is r = d × sin α = ${fixed.d} × ${sin} = ${n(a.shaper.r, 1)} mm.`,
        `Check: the cutting angle is 180° + 2 × ${alpha}° = ${cut}° and the return angle is ${back}°. Their ratio is ${n(a.ratio, 2)}.`,
        `One turn takes 60 / ${fixed.rpm} = ${turn} s. The cut takes ${turn} × ${cut} / 360 = ${n(a.cutTime, 2)} s and the return ${n(a.backTime, 2)} s.`,
        `The stroke is 2 × L × sin α = 2 × ${fixed.L} × ${sin} = ${n(a.stroke, 1)} mm.`,
      ] },
      { name: 'By sharing out the turn', steps: [
        `A time ratio of ${Q} means the cut gets ${Q} parts of the turn for every 1 part of the return.`,
        `The return angle is 360° / (${Q} + 1) = ${back}°. The cutting angle is 360° − ${back}° = ${cut}°.`,
        `The cutting angle is 180° + 2α, so α = (${cut}° − 180°) / 2 = ${alpha}°.`,
        `The crank radius is r = d × sin α = ${fixed.d} × ${sin} = ${n(a.shaper.r, 1)} mm.`,
      ] },
    ],
  };
}

const P011 = workedTiming('M05-P011', 'This is the shaper of the Experiment. Find the cutting and return angles of the crank, the two times, the time ratio and the stroke.', EXPERIMENT);
const a012 = solve(CASE_P012);
const P012: Problem = {
  id: 'M05-P012', kind: 'practice', prompt: 'A different shaper. Find the cutting and return angles of the crank, the two times, the time ratio and the stroke.',
  given: givenShaper(CASE_P012), fields: timing(a012),
  hint: 'Start with sin α = r / d. The cutting angle is 180° + 2α and one turn takes 60 / N seconds.',
  slip: 'Find α from sin α = r / d first. Check that the two angles add up to 360° and the two times add up to one turn.',
  explanation: `sin α = ${n(a012.k, 2)}, so α = ${alphaText(a012)}°. The crank turns ${n(a012.cut, 1)}° on the cut and ${n(a012.back, 1)}° on the return. The rod length does not change these answers.`,
};
const P013 = workedDesign('M05-P013', 'A shaper must spend 1.5 times as long cutting as returning. Choose the crank radius. Then find the stroke and the two times.', FIXED_P013, Q_P013);
const a014 = design(FIXED_P014, Q_P014);
const P014: Problem = {
  id: 'M05-P014', kind: 'practice', prompt: `A shaper must spend ${Q_P014} times as long cutting as returning. Choose the crank radius. Then find the stroke and the two times.`,
  given: givenDesign(FIXED_P014, Q_P014), fields: chosen(a014),
  hint: 'Use α = 90° × (Q − 1) / (Q + 1) first. Then r = d × sin α.',
  slip: 'Find α from the time ratio first, then use r = d × sin α. The stroke is 2 × L × sin α.',
  explanation: `α = ${alphaText(a014)}°, so the crank turns ${n(a014.cut, 1)}° on the cut and ${n(a014.back, 1)}° on the return. The crank radius is ${n(a014.shaper.r, 1)} mm.`,
};
export const solved: readonly Problem[] = [P011, P012, P013, P014];

// Assessment. Each choice question is a new case that has to be reasoned out; none repeats a sentence of the Concepts or Recap text
// (tests/content.test.ts checks that). The advice after a wrong answer names what to check, never a formula, a number or the method. Every option makes a claim, and the key is the one claim the model confirms, so no key is typed in.
const close = (x: number, y: number) => Math.abs(x - y) <= 1e-9 * Math.max(1, Math.abs(y));
const up = (after: number, before: number) => after > before && !close(after, before);
interface Claim { readonly text: string; readonly ok: boolean }
const keyOf = (name: string, claims: readonly Claim[]): number => {
  const hits = claims.flatMap((c, i) => (c.ok ? [i] : []));
  if (hits.length !== 1) throw new Error(`M05 content: ${name} needs exactly one right option`);
  return hits[0]!;
};
const restOfDrive = { d: EXPERIMENT.d, L: EXPERIMENT.L, rod: EXPERIMENT.rod }; // lengths that do not affect a question about times
// P015: the two times are given. The model run with that time ratio and that time for one turn supplies the angles and the distances.
const P015_CUT_S = 0.7, P015_BACK_S = 0.5, P015_TURN_S = P015_CUT_S + P015_BACK_S;
const a015 = design({ ...restOfDrive, rpm: 60 / P015_TURN_S }, P015_CUT_S / P015_BACK_S);
const P015_SLIPS = [
  'You gave each stroke half of the turn. The two times are not equal, and the crank is steady, so the two angles cannot be equal either.',
  'You multiplied half of the turn by the time ratio. Compare your two angles with each other: they must be in the same ratio as the two times.',
  'You gave each stroke the angle of the other one. The stroke that takes longer has the larger angle.',
  '',
];
const share = (time: number) => (360 * time) / P015_TURN_S; // a steady crank: angle in proportion to time
// Four ways to share out the turn, each giving a pair of angles (cut, return). Every option is the same kind of answer.
const P015_PAIRS: readonly (readonly [number, number])[] = [
  [180, 180], // half a turn each: the two times ignored
  [(180 * P015_CUT_S) / P015_BACK_S, 360 - (180 * P015_CUT_S) / P015_BACK_S], // half a turn multiplied by the time ratio
  [share(P015_BACK_S), share(P015_CUT_S)], // the right shares, given to the wrong strokes
  [share(P015_CUT_S), share(P015_BACK_S)], // angle in proportion to time
];
const WHY: readonly Claim[] = P015_PAIRS.map(([cut, back]) => ({ text: `${n(cut, 0)}° during the cut and ${n(back, 0)}° during the return.`, ok: close(a015.cut, cut) && close(a015.back, back) && close(a015.cutTime, P015_CUT_S) }));
// P016: the cutting angle is given; the model run that has this cutting angle supplies the answers.
const P016_RPM = 50, P016_CUT = 225;
const a016 = design({ ...restOfDrive, rpm: P016_RPM }, P016_CUT / (360 - P016_CUT));
// P017: the two times at one speed are given; the same shaper is then run at another speed.
const P017_SLOW_RPM = 24, P017_FAST_RPM = 60, P017_CUT_S = 1.6, P017_BACK_S = 0.9, speedUp = P017_FAST_RPM / P017_SLOW_RPM;
const slow = design({ ...restOfDrive, rpm: P017_SLOW_RPM }, P017_CUT_S / P017_BACK_S), fast = solve({ ...slow.shaper, rpm: P017_FAST_RPM });
if (!close(slow.cutTime, P017_CUT_S) || !close(slow.backTime, P017_BACK_S)) throw new Error('M05 content: the times of M05-P017 do not fit its speed');
// The four answers a learner may reach: nothing changes; both right; the ratio scaled as well; the time scaled the wrong way.
const FASTER: readonly Claim[] = [[slow.cutTime, slow.ratio], [slow.cutTime / speedUp, slow.ratio], [slow.cutTime / speedUp, slow.ratio * speedUp], [slow.cutTime * speedUp, slow.ratio]]
  .map(([cutTime, ratio]) => ({ text: `The cut takes ${n(cutTime!, 2)} s and the time ratio is ${n(ratio!, 2)}.`, ok: close(cutTime!, fast.cutTime) && close(ratio!, fast.ratio) }));
const P017_SLIPS = [
  'You left the cutting time as it was. The crank now needs less time for each turn, and the cut keeps its share of the turn.',
  '',
  'You changed the time ratio along with the speed. Both times change by the same factor, so their ratio does not change.',
  'You changed the time the wrong way. A faster crank takes less time for each turn, not more.',
];
const a018 = solve(CASE_P018);
// P019: two shapers with the same r / d and the same lever length.
const CASE_A: Shaper = { d: 180, r: 60, L: 150, rod: 300, rpm: 40 }, CASE_B: Shaper = { ...CASE_A, d: 270, r: 90 };
const sa = solve(CASE_A), sb = solve(CASE_B);
const COMPARE: readonly Claim[] = [
  { text: 'B has the bigger time ratio and the longer stroke.', ok: up(sb.ratio, sa.ratio) && up(sb.stroke, sa.stroke) },
  { text: 'B has the bigger time ratio. The strokes are the same.', ok: up(sb.ratio, sa.ratio) && close(sb.stroke, sa.stroke) },
  { text: 'The time ratios are the same and the strokes are the same.', ok: close(sb.ratio, sa.ratio) && close(sb.stroke, sa.stroke) },
  { text: 'The time ratios are the same. B has the longer stroke.', ok: close(sb.ratio, sa.ratio) && up(sb.stroke, sa.stroke) },
];
const P019_SLIPS = [
  'You judged both answers by the length of the crank alone. The pivots of B are further apart too.',
  'You judged the time ratio by the length of the crank alone. The pivots of B are further apart too.',
  '',
  'You judged the stroke by the length of the crank alone. The stroke depends on how far the lever swings, and on the length of the lever.',
];
const a020 = design(FIXED_P020, Q_P020);
const options = (claims: readonly Claim[]) => claims.map((c) => c.text);

export const items: readonly Problem[] = [
  item('M05-P015', 'LO1', `On one shaper the cut takes ${P015_CUT_S} s and the return takes ${P015_BACK_S} s. The crank turns at a steady speed. Through what angle does the crank turn during each stroke?`,
    [{ ...choice('share', 'The two crank angles', options(WHY), keyOf('M05-P015', WHY)), slips: P015_SLIPS }],
    'The crank speed is steady. Check that your two angles compare in the same way as the two times, and that together they make one full turn.',
    `One turn takes ${P015_CUT_S} + ${P015_BACK_S} = ${n(P015_TURN_S, 2)} s. The cut is ${P015_CUT_S} / ${n(P015_TURN_S, 2)} of the turn, so its angle is ${n(a015.cut, 0)}°. The return has the rest, ${n(a015.back, 0)}°.`),
  item('M05-P016', 'LO1', 'The crank of a shaper turns through 225° while the tool cuts. Find the return angle, the two times and the time ratio.',
    [num('back', 'Return angle of the crank', 'degrees', a016.back, 1, ANGLE), num('cutTime', 'Cutting time', 's', a016.cutTime, 2), num('backTime', 'Return time', 's', a016.backTime, 2), num('ratio', RATIO, '', a016.ratio, 2)],
    'Check that your two times add up to the time for one turn, and that the longer time goes with the larger angle.',
    `The return angle is 360° − ${P016_CUT}° = ${n(a016.back, 1)}°. One turn takes ${n(a016.turn, 2)} s, so the cut takes ${n(a016.cutTime, 2)} s and the return ${n(a016.backTime, 2)} s.`,
    { given: [`Cutting angle of the crank: ${P016_CUT}°`, `Crank speed: ${P016_RPM} rev/min, steady`] }),
  item('M05-P017', 'LO1', `At ${P017_SLOW_RPM} rev/min the cut of a shaper takes ${P017_CUT_S} s and the return takes ${P017_BACK_S} s. The crank speed is raised to ${P017_FAST_RPM} rev/min and no length is changed. What are the new cutting time and the new time ratio?`,
    [{ ...choice('faster', 'New cutting time and time ratio', options(FASTER), keyOf('M05-P017', FASTER)), slips: P017_SLIPS }],
    'A change of speed changes no length. Ask which of your two answers depends on the lengths only, and which depends on the speed.',
    `The time ratio is ${P017_CUT_S} / ${P017_BACK_S} = ${n(fast.ratio, 2)} at any speed. One turn now takes ${n(fast.turn, 2)} s, not ${n(slow.turn, 2)} s, so the cut takes ${P017_CUT_S} × ${n(fast.turn, 2)} / ${n(slow.turn, 2)} = ${n(fast.cutTime, 2)} s.`),
  item('M05-P018', 'LO2', 'Find the cutting and return angles of the crank, the two times, the time ratio and the stroke of this shaper.',
    timing(a018),
    'Check that your two angles make one full turn and your two times make the time for one turn. The stroke cannot be more than twice the lever length.',
    `sin α = ${n(a018.k, 2)}, so α = ${alphaText(a018)}°. The crank turns ${n(a018.cut, 1)}° on the cut and ${n(a018.back, 1)}° on the return, so the time ratio is ${n(a018.ratio, 2)}.`,
    { given: givenShaper(CASE_P018) }),
  item('M05-P019', 'LO2', `Shaper A has its fixed pivots ${CASE_A.d} mm apart and a crank radius of ${CASE_A.r} mm. Shaper B has its fixed pivots ${CASE_B.d} mm apart and a crank radius of ${CASE_B.r} mm. Both levers are ${CASE_A.L} mm long from O to the rod pin. How do the two shapers compare?`,
    [{ ...choice('compare', 'The comparison', options(COMPARE), keyOf('M05-P019', COMPARE)), slips: P019_SLIPS }],
    'A longer crank does not by itself mean a wider swing of the lever. Compare each crank with the distance between its own fixed pivots.',
    `For A, r / d = ${CASE_A.r} / ${CASE_A.d} = ${n(sa.k, 3)}. For B, r / d = ${CASE_B.r} / ${CASE_B.d} = ${n(sb.k, 3)}. So α, the time ratio (${n(sa.ratio, 2)}) and the stroke (${n(sa.stroke, 0)} mm) are the same for both.`,
    { given: [`Both rods: ${CASE_A.rod} mm long`, `Both cranks: ${CASE_A.rpm} rev/min, steady`, `In both, C is straight above O and the rail of the ram is level, ${CASE_A.L} mm above O`] }),
  item('M05-P020', 'LO2', `A shaper must spend ${Q_P020} times as long cutting as returning. Choose the crank radius. Then find the stroke and the two times.`,
    chosen(a020),
    'Check that your angle gives back the wanted time ratio and that your calculator works in degrees. The crank must be shorter than the distance between the fixed pivots.',
    `α = ${alphaText(a020)}°, so the crank turns ${n(a020.cut, 1)}° on the cut and ${n(a020.back, 1)}° on the return. The crank radius is ${n(a020.shaper.r, 1)} mm.`,
    { given: givenDesign(FIXED_P020, Q_P020) }),
];

/** Objective → activity → worked example → practice → questions (master L1; audit plan D.7). The activity is the Experiment, "Try the shaper". */
export const learningMap = [
  { objective: 'LO1', activity: 'Play one full turn and count the equal-time marks on each stroke', worked: 'M05-P011', practice: 'M05-P012', questions: ['M05-P015', 'M05-P016', 'M05-P017'] },
  { objective: 'LO2', activity: 'Change the crank radius and play one full turn again', worked: 'M05-P013', practice: 'M05-P014', questions: ['M05-P018', 'M05-P019', 'M05-P020'] },
] as const;

// M05 written sections: Solved problems (two worked examples, two practice problems) and Assessment (six questions).
// Crank and slotted lever only (chapter SSOT OI-05: no Whitworth). Draft wording and draft numbers, not reviewed by faculty.
// Every number the learner is marked against, and every number in a worked step, is computed here from the topic model (model.ts).
// tests/content.test.ts compares each one with tests/content-reference.json, which tests/content-reference.mjs computes without the model.
// The numbers are newly authored for this topic (audit plan D.7, rights item OI-14); the first worked example is the shaper of the Experiment.
// A printed line can be retraced: a learner who works from the numbers shown reaches the result shown (tests/content.test.ts).
// Convention as in the Experiment (topic SSOT 2A, 2C): the crank turns counter-clockwise and the tool cuts while the ram moves left.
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
const ANGLE = { abs: 0.5 }; // an angle is accepted within half a degree
const RATIO = 'Time ratio (cutting ÷ return)';
const timing = (a: Answers): Problem['fields'] => [
  num('cut', 'Cutting angle of the crank', 'degrees', a.cut, 1, ANGLE), num('back', 'Return angle of the crank', 'degrees', a.back, 1, ANGLE),
  num('cutTime', 'Cutting time', 's', a.cutTime, 2), num('backTime', 'Return time', 's', a.backTime, 2),
  num('ratio', RATIO, '', a.ratio, 2), num('stroke', 'Stroke of the ram', 'mm', a.stroke, 1),
];
const chosen = (a: Answers): Problem['fields'] => [
  num('alpha', 'Angle α', 'degrees', a.alpha, 1, ANGLE), num('radius', 'Crank radius', 'mm', a.shaper.r, 1),
  num('stroke', 'Stroke of the ram', 'mm', a.stroke, 1), num('cutTime', 'Cutting time', 's', a.cutTime, 2), num('backTime', 'Return time', 's', a.backTime, 2),
];
const givenShaper = (s: Shaper): string[] => [
  `Distance between the fixed pivots O and C: ${s.d} mm`, `Crank radius: ${n(s.r, 1)} mm`, `Lever length from O to the rod pin P: ${s.L} mm`,
  `Rod length: ${s.rod} mm`, `Crank speed: ${s.rpm} rev/min, steady, counter-clockwise`,
];
const givenDesign = (s: Omit<Shaper, 'r'>, Q: number): string[] => [
  `Time ratio wanted: ${Q}`, `Distance between the fixed pivots O and C: ${s.d} mm`, `Lever length from O to the rod pin P: ${s.L} mm`,
  `Rod length: ${s.rod} mm`, `Crank speed: ${s.rpm} rev/min, steady, counter-clockwise`,
];

// The shaper of the Experiment (chapter SSOT pilot preset) and the newly authored cases.
export const EXPERIMENT: Shaper = { d: 200, r: 100, L: 180, rod: 270, rpm: 30 };
const CASE_P012: Shaper = { d: 250, r: 90, L: 220, rod: 330, rpm: 40 };
const CASE_P018: Shaper = { d: 220, r: 154, L: 160, rod: 280, rpm: 60 };
const FIXED_P013 = { d: 240, L: 200, rod: 300, rpm: 45 }, Q_P013 = 1.5;
const FIXED_P014 = { d: 180, L: 150, rod: 300, rpm: 20 }, Q_P014 = 3;
const FIXED_P020 = { d: 230, L: 250, rod: 400, rpm: 48 }, Q_P020 = 1.25;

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
        `Average speed is stroke over time: ${n(a.cutSpeed, 0)} mm/s on the cut and ${n(a.backSpeed, 0)} mm/s on the return.`,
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
  id: 'M05-P014', kind: 'practice', prompt: 'A shaper must spend 3 times as long cutting as returning. Choose the crank radius. Then find the stroke and the two times.',
  given: givenDesign(FIXED_P014, Q_P014), fields: chosen(a014),
  hint: 'Use α = 90° × (Q − 1) / (Q + 1) first. Then r = d × sin α.',
  slip: 'Find α from the time ratio first, then use r = d × sin α. The stroke is 2 × L × sin α.',
  explanation: `α = ${alphaText(a014)}°, so the crank turns ${n(a014.cut, 1)}° on the cut and ${n(a014.back, 1)}° on the return. The crank radius is ${n(a014.shaper.r, 1)} mm.`,
};
export const solved: readonly Problem[] = [P011, P012, P013, P014];

// Assessment. The keys of the three choice questions are worked out from the model, not typed in.
const close = (x: number, y: number) => Math.abs(x - y) <= 1e-9 * Math.max(1, Math.abs(y));
const keyOf = (name: string, tests: readonly boolean[]): number => {
  const hits = tests.flatMap((ok, i) => (ok ? [i] : []));
  if (hits.length !== 1) throw new Error(`M05 content: ${name} needs exactly one right option`);
  return hits[0]!;
};
// P015: same distance both ways (one stroke), steady speed (one omega), smaller crank angle on the return.
const WHY = ['The return path is shorter.', 'The motor speeds up during the return.', 'The crank turns through a smaller angle during the return.', 'The rod is shorter on the way back.'];
const whyKey = keyOf('M05-P015', [false, false, example.back < example.cut && close(example.cutSpeed * example.cutTime, example.backSpeed * example.backTime), false]);
// P016: the cutting angle is given; the model run that has this cutting angle supplies the answers.
const P016_RPM = 50, P016_CUT = 225;
const a016 = design({ d: EXPERIMENT.d, L: EXPERIMENT.L, rod: EXPERIMENT.rod, rpm: P016_RPM }, P016_CUT / (360 - P016_CUT));
// P017: the Experiment's shaper at twice the speed.
const FAST_RPM = 2 * EXPERIMENT.rpm, fast = solve({ ...EXPERIMENT, rpm: FAST_RPM });
const halved = close(fast.cutTime, example.cutTime / 2) && close(fast.backTime, example.backTime / 2);
const FASTER = ['Both times are halved and the time ratio stays the same.', 'Both times are halved and the time ratio doubles.', 'Only the return time is halved.', 'Nothing changes.'];
const fasterKey = keyOf('M05-P017', [halved && close(fast.ratio, example.ratio), halved && close(fast.ratio, 2 * example.ratio), !close(fast.cutTime, example.cutTime / 2) && close(fast.backTime, example.backTime / 2), close(fast.cutTime, example.cutTime) && close(fast.backTime, example.backTime)]);
const a018 = solve(CASE_P018);
// P019: the Experiment's shaper with a longer crank.
const LONG_R = 120, longer = solve({ ...EXPERIMENT, r: LONG_R });
const LONGER = ['Both get bigger.', 'The time ratio gets bigger and the stroke stays the same.', 'The stroke gets bigger and the time ratio stays the same.', 'Both get smaller.'];
const up = (after: number, before: number) => after > before && !close(after, before);
const longerKey = keyOf('M05-P019', [up(longer.ratio, example.ratio) && up(longer.stroke, example.stroke), up(longer.ratio, example.ratio) && close(longer.stroke, example.stroke), close(longer.ratio, example.ratio) && up(longer.stroke, example.stroke), up(example.ratio, longer.ratio) && up(example.stroke, longer.stroke)]);
const a020 = design(FIXED_P020, Q_P020);

export const items: readonly Problem[] = [
  item('M05-P015', 'LO1', 'The ram of a shaper travels the same distance on the cut and on the return. The crank turns at a steady speed. Why does the return take less time?',
    [choice('why', 'The reason', WHY, whyKey)],
    'The distance is the same both ways and the crank speed is steady. Compare the two crank angles.',
    'The crank turns through 180° − 2α on the return and 180° + 2α on the cut. At a steady speed the smaller angle takes less time.'),
  item('M05-P016', 'LO1', 'The crank of a shaper turns through 225° while the tool cuts. Find the return angle, the two times and the time ratio.',
    [num('back', 'Return angle of the crank', 'degrees', a016.back, 1, ANGLE), num('cutTime', 'Cutting time', 's', a016.cutTime, 2), num('backTime', 'Return time', 's', a016.backTime, 2), num('ratio', RATIO, '', a016.ratio, 2)],
    'The two angles add up to 360°. Each time is the same share of one turn as its angle.',
    `The return angle is 360° − ${P016_CUT}° = ${n(a016.back, 1)}°. One turn takes ${n(a016.turn, 2)} s, so the cut takes ${n(a016.cutTime, 2)} s and the return ${n(a016.backTime, 2)} s.`,
    { given: [`Cutting angle of the crank: ${P016_CUT}°`, `Crank speed: ${P016_RPM} rev/min, steady`] }),
  item('M05-P017', 'LO1', `A shaper runs at ${EXPERIMENT.rpm} rev/min. Its motor is changed so that the crank turns at ${FAST_RPM} rev/min. Nothing else changes. What happens to the cutting time, the return time and the time ratio?`,
    [choice('faster', 'What happens', FASTER, fasterKey)],
    'The crank angles of the two strokes come from the lengths only. Ask what a faster crank does to the time for each angle.',
    'The angles do not change, so each stroke takes the same share of a turn. A turn takes half the time, so both times are halved and the ratio stays the same.'),
  item('M05-P018', 'LO2', 'Find the cutting and return angles of the crank, the two times, the time ratio and the stroke of this shaper.',
    timing(a018),
    'Find α from sin α = r / d first. Check that the two angles add up to 360° and the two times add up to one turn.',
    `sin α = ${n(a018.k, 2)}, so α = ${alphaText(a018)}°. The crank turns ${n(a018.cut, 1)}° on the cut and ${n(a018.back, 1)}° on the return, so the time ratio is ${n(a018.ratio, 2)}.`,
    { given: givenShaper(CASE_P018) }),
  item('M05-P019', 'LO2', `The crank radius of a shaper is changed from ${EXPERIMENT.r} mm to ${LONG_R} mm. The fixed pivots stay ${EXPERIMENT.d} mm apart and the lever stays ${EXPERIMENT.L} mm long. What happens to the time ratio and the stroke?`,
    [choice('longer', 'What happens', LONGER, longerKey)],
    'A longer crank makes r / d bigger. Ask what that does to α, and then to the two angles and to 2 × L × r / d.',
    `A longer crank gives a bigger α. The time ratio goes from ${n(example.ratio, 2)} to ${n(longer.ratio, 2)} and the stroke from ${n(example.stroke, 0)} mm to ${n(longer.stroke, 0)} mm.`),
  item('M05-P020', 'LO2', 'A shaper must spend 1.25 times as long cutting as returning. Choose the crank radius. Then find the stroke and the two times.',
    chosen(a020),
    'Find α from the time ratio first, then use r = d × sin α. The stroke is 2 × L × sin α.',
    `α = ${alphaText(a020)}°, so the crank turns ${n(a020.cut, 1)}° on the cut and ${n(a020.back, 1)}° on the return. The crank radius is ${n(a020.shaper.r, 1)} mm.`,
    { given: givenDesign(FIXED_P020, Q_P020) }),
];

/** Objective → activity → worked example → practice → questions (master L1; audit plan D.7). The activity is the Experiment, "Try the shaper". */
export const learningMap = [
  { objective: 'LO1', activity: 'Play one full turn and count the equal-time marks on each stroke', worked: 'M05-P011', practice: 'M05-P012', questions: ['M05-P015', 'M05-P016', 'M05-P017'] },
  { objective: 'LO2', activity: 'Change the crank radius and play one full turn again', worked: 'M05-P013', practice: 'M05-P014', questions: ['M05-P018', 'M05-P019', 'M05-P020'] },
] as const;

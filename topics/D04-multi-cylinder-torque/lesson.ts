// D04 reading content: Overview, Concepts and Recap. Plain English for a second-year student. The figures in the examples come from the
// model through view.ts and are checked by tests/content.test.ts. Wording is draft and has had no faculty review.
import type { LessonData } from '../../src/shared/gears/lesson';
import { at, delayed, fig4, params, runOf, swing, whole } from './view';

const one = runOf(params(1)), two = runOf(params(2)), three = runOf(params(3)), four = runOf(params(4)), six = runOf(params(6));
const close = runOf(params(2, delayed(0, 180))), together = runOf(params(2, delayed(0, 0))), ninety = runOf(params(4, delayed(0, 90, 180, 270)));
const meet = at(two, 90);
const table = [one, two, three, four, six].map((r) => `${r.params.cylinders} cylinder${r.params.cylinders === 1 ? '' : 's'}: ${fig4(swing(r))} J, against ${fig4(r.equalBasis.singleFluctuationJ)} J for one cylinder doing the same work, a ratio of ${fig4(r.equalBasis.ratio.valueSI!)}.`);

export const lesson: LessonData = {
  topicId: 'D04',
  overview: {
    question: 'Four small cylinders do the same work per cycle as one large one. How much smaller is the swing of energy the flywheel has to carry?',
    paragraphs: [
      'A workshop owner must replace a single-cylinder four-stroke engine that drives a saw. A dealer offers the same total power as one large cylinder, or as two or four smaller ones on one shaft. Which runs smoothest? And does it matter when each cylinder fires?',
      'Three facts to start from: a curve moved later by 180° has, at 400°, the value the first curve had at 220°; a four-stroke cycle is 720°; and the fluctuation of energy is the swing of the stored energy between its highest and lowest values.',
      'By the end you can build the torque curve of several cylinders on one shaft, find the firing delays from the cylinder count or a firing order, compare the swing of energy of several cylinders with one cylinder doing the same work, and say what uneven firing costs. Results are shown to four figures. Each step is worked with the unrounded values, so the last figure can differ by one if you work from the rounded ones.',
    ],
    guess: 'Put a second cylinder of the same size on the shaft. Does the swing of energy double, stay about the same, or fall?',
    guessNote: 'Write your guess down.',
    figure: 'two-cylinders', figureTitle: 'Two cylinders on one shaft, a whole turn apart',
    prior: [{ to: '/lab/D05/concepts', label: 'Four-stroke idealized torque', text: `There you built the torque curve of one cylinder. Its work is ${whole(one.energy.workPerCycleJ)} J per cycle and its fluctuation of energy is ${fig4(swing(one))} J. This lesson starts from that result.` }],
  },
  scope: 'Balance, the choice of crank arrangement, twisting of the crankshaft, and the speed and power of the whole engine are left out. All cylinders are alike. Draft content, faculty review pending.',
  symbols: [
    ['Θ', 'Angle of one cycle, 360° or 720°', 'degrees or rad'], ['n', 'Number of cylinders', '—'], ['d', 'Firing delay of a cylinder: how far its cycle runs behind cylinder 1’s', 'degrees'], ['T, T_1', 'Torque on the shaft, and torque of one cylinder', 'N·m'],
    ['T_m', 'Mean torque of the shaft', 'N·m'], ['W', 'Work per cycle', 'J'], ['ΔE', 'Fluctuation of energy', 'J'], ['C_E', 'Fluctuation of energy ÷ work per cycle', '—'],
  ],
  concepts: [
    { id: 'shaft', title: 'One shaft, one cycle', gist: 'Every cylinder has the same torque curve, moved later by its firing delay.', figure: 'two-cylinders',
      check: { task: 'Cylinder 2 fires 360° after cylinder 1 on a 720° cycle. At 90°, which part of its cycle is cylinder 2 in?', options: ['The same as cylinder 1 at 90°.', 'The same as cylinder 1 at 450°.', 'The same as cylinder 1 at 180°.'], answer: 1,
        replies: ['Cylinder 2 is 360° behind, so it is not at the same point.', 'Right. 90° − 360° is the same as 450° on a 720° cycle.', 'The delay is 360°, not 90°.'] },
      body: ['All the cylinders turn the same crankshaft, so they share its angle. A second cylinder of the same kind does everything the first does, only later. We call how much later its firing delay.',
        'The cycle must be stated first. A four-stroke cylinder repeats every 720°. A double-acting steam engine repeats every 360°. Curves on different cycles cannot be added on one axis.'],
      equations: ['Torque of cylinder i at angle θ is T_1(θ − d_i), read round the cycle Θ'] },
    { id: 'sum', title: 'Add the curves angle by angle', gist: 'The shaft feels the sum of the torques of all cylinders at the same angle.', figure: 'two-cylinders',
      check: { task: 'A third cylinder is added. What happens to the work per cycle?', options: ['It does not change.', 'It grows by the work of one cylinder.', 'It depends on the delay.'], answer: 1,
        replies: ['Each cylinder adds its own work.', 'Right. Each cylinder adds its own work to the shaft.', 'The delay changes the shape of the sum, not its work.'] },
      body: [`At 90°, cylinder 1 is in suction and gives ${fig4(meet.partsNm[0]!)} N·m. Cylinder 2, 360° behind, is in expansion and gives +${fig4(meet.partsNm[1]!)} N·m. The shaft has ${fig4(meet.torqueNm)} N·m.`,
        'This sum is called the combined curve. The work of the sum is simply the sum of the works. Two cylinders do twice the work of one. The smoothness is another matter: it depends on when each does its work.'],
      equations: ['T(θ) = Σ T_1(θ − d_i)', 'Work per cycle of n cylinders = n × work of one'] },
    { id: 'delays', title: 'Firing delays and firing order', gist: 'For even spacing, divide the cycle by the number of cylinders.', figure: 'order',
      check: { task: 'Six cylinders on a 720° cycle are evenly spaced. What is the step between firing delays?', options: ['60°.', '120°.', '180°.'], answer: 1,
        replies: ['That is 360° / 6. A four-stroke cycle is 720°.', 'Right. 720° / 6.', 'That would be four cylinders.'] },
      body: ['For four four-stroke cylinders the delay step is 720° / 4 = 180°: the delays are 0°, 180°, 360° and 540°. For four cylinders on a 360° cycle the step is 90°.',
        'A firing order lists the cylinders in the order they fire. For order 1-3-4-2, cylinder 1 fires first (delay 0°), cylinder 3 second (180°), cylinder 4 third (360°) and cylinder 2 last (540°).',
        'The order 1-2-4-3 gives the same four delays to different cylinders. The shaft cannot tell which cylinder is which, so the combined curve is the same. A firing order matters for other things, such as balance, which this lesson does not cover.'],
      equations: ['Delay of the cylinder in place p of the order = (p − 1) × Θ / n'] },
    { id: 'fair', title: 'Compare like with like', gist: 'Compare n cylinders with one cylinder that does the same work per cycle.', figure: 'bars',
      check: { task: `Four cylinders swing by ${fig4(swing(four))} J. One cylinder doing the same work swings by ${fig4(four.equalBasis.singleFluctuationJ)} J. How many times smaller is the swing with four?`, options: ['4 times.', 'About 18.6 times.', 'About 4.6 times.'], answer: 1,
        replies: ['The number of cylinders is not the ratio.', `Right. ${fig4(four.equalBasis.singleFluctuationJ)} ÷ ${fig4(swing(four))} = ${fig4(four.equalBasis.ratio.valueSI!)}.`, 'That compares with one small cylinder, not with one of the same work.'] },
      body: ['Adding cylinders adds work. If you compare four small cylinders with one small cylinder, you mix two changes. The fair comparison keeps the same cycle, the same work per cycle and the same shape of curve, and uses one larger cylinder.',
        'That larger cylinder swings by n times as much as one small one.', ...table, 'Two cylinders already swing less than one, although they do twice the work.'],
      equations: ['ΔE of the equal-basis cylinder = n × ΔE of one', 'Ratio = that ÷ ΔE of the n cylinders'] },
    { id: 'waves', title: 'Why even spacing works', gist: 'Even spacing cancels every part of the curve that does not repeat a multiple of n times in a cycle.', figure: 'waves',
      check: { task: 'Five cylinders are evenly spaced. Which of these waves of one cylinder survive: repeating 2, 5 or 7 times a cycle?', options: ['Only 5.', '2 and 7.', 'All of them.'], answer: 0,
        replies: ['Right. Only multiples of 5 survive.', 'These cancel among five evenly spaced cylinders.', 'Then even spacing would do nothing.'] },
      body: ['A torque curve can be written as a mean plus waves that repeat once, twice, three times, and so on, in one cycle. Moving a cylinder’s curve later turns each wave. With n cylinders evenly spaced, the turned waves cancel each other, except those that repeat n, 2n, 3n… times. Those add up to n times as large. The mean also becomes n times as large.',
        'For one cylinder on a 360° cycle with 400 + 250 sin θ − 90 cos 2θ + 60 sin 3θ + 25 cos 6θ N·m, three cylinders 120° apart give 1200 + 180 sin 3θ + 75 cos 6θ N·m.',
        'This also shows a warning. A curve whose waves repeat only an even number of times gains nothing from a second cylinder half a turn later: every wave survives.'],
      equations: ['For even spacing, T = n T_m1 + n × (waves of one cylinder with k = n, 2n, …)'] },
    { id: 'timing', title: 'Bad timing', gist: 'Working strokes that come close together leave a long stretch with no drive, and the energy swings widely.', figure: 'timing',
      check: { task: 'Why can two cylinders be worse than one?', options: ['Because two cylinders do more work.', 'Because the two working strokes can come one after the other.', 'Because a firing order is missing.'], answer: 1,
        replies: ['More work is not the problem. It is when the work comes.', 'Right. Then a whole turn has no drive.', 'The order does not change the combined curve.'] },
      body: [`Take two four-stroke cylinders. With delays 0° and 360°, a working stroke comes every turn. The swing is ${fig4(swing(two))} J.`,
        `With delays 0° and 180° both working strokes fall in the second turn. The first turn has none. The swing is ${fig4(swing(close))} J: more than one cylinder alone (${fig4(swing(one))} J), although the work has doubled.`,
        `Two cylinders that fire together, delays 0° and 0°, are just one cylinder of twice the size. The swing is ${fig4(swing(together))} J and nothing is gained.`,
        `For four-stroke cylinders, divide 720° by the number of cylinders, never 360°. Four cylinders 90° apart on a 720° cycle swing by ${fig4(swing(ninety))} J, against ${fig4(swing(four))} J when 180° apart.`],
      equations: ['For four-stroke cylinders, even spacing = 720° / n'] },
  ],
  recap: {
    ideas: ['Several cylinders on one shaft add their torque curves, each moved by its firing delay on one declared cycle.', 'Spaced evenly, they cancel most of each other’s rise and fall. Compared with one cylinder doing the same work, the swing of energy falls sharply.', 'Bunched together, they can be worse than one cylinder.'],
    formulas: [['The combined torque', 'T(θ) = Σ T_1(θ − d_i), round the cycle', 'Like cylinders'], ['Even spacing', 'd = Θ/n', 'Θ = 360° or 720°'], ['Work per cycle and mean of the shaft', 'W = n W_1; T_m = W/Θ', 'n cylinders'], ['Equal basis', 'ΔE_eq = n ΔE_1; ratio = ΔE_eq / ΔE', 'One cylinder doing the same work'], ['Waves left after even spacing', 'k = n, 2n, …', 'Even spacing']],
    mistakes: [{ wrong: 'Dividing 360° by the number of cylinders.', right: 'For four-stroke cylinders divide 720°, never 360°.' }, { wrong: 'Comparing with the small cylinder.', right: 'Compare with one cylinder doing the same work.' }, { wrong: 'Thinking the firing order changes the curve.', right: 'It only says which cylinder fires at each delay.' }, { wrong: 'Adding parts at the same angle without the delay.', right: 'Read each cylinder at its own point of the cycle.' }],
    limits: 'All cylinders are alike, the single curve is taken as given, the shaft is rigid and there is no balance.',
    recall: [
      { objective: 'LO1', prompt: 'How do you find the torque on the shaft from one cylinder’s curve?', answer: 'Move a copy later by each firing delay and add the copies angle by angle.' },
      { objective: 'LO2', prompt: 'Why does the firing order not change the combined curve?', answer: 'It only says which cylinder fires at each delay; the same delays are used.' },
      { objective: 'LO3', prompt: 'Why do three cylinders 120° apart cancel the first and second waves but not the third?', answer: 'Three turns of 120° bring the third wave back to the same place, so its copies add; the others are spread round and cancel.' },
      { objective: 'LO4', prompt: 'Why can two cylinders be worse than one?', answer: 'The two working strokes can come one after the other, leaving a whole turn with no drive.' },
    ],
  },
};

// ---- The figures of the written pages: a title, an optional note, and the words that replace the drawing for a reader who cannot see it.
export const FIGURES: Readonly<Record<string, { readonly title: string; readonly text: string; readonly note?: string }>> = {
  'two-cylinders': { title: 'Two cylinders on one shaft, a whole turn apart', note: `720° = one cycle. At 90°: ${fig4(meet.partsNm[0]!)} + ${fig4(meet.partsNm[1]!)} = ${fig4(meet.torqueNm)} N·m.`, text: `Two equal curves, one a whole turn later than the other, and their sum. At 90° one cylinder gives ${fig4(meet.partsNm[0]!)} N·m and the other +${fig4(meet.partsNm[1]!)} N·m, so the shaft has ${fig4(meet.torqueNm)} N·m.` },
  order: { title: 'Two firing orders, one combined curve', note: 'Same sum.', text: 'Two firing orders give different delays to the cylinders but the same combined curve.' },
  timing: { title: 'Two cylinders 180° apart', note: 'No working stroke in the first turn.', text: 'Two cylinders 180° apart put both working strokes in the second turn and none in the first.' },
  bars: { title: 'The swing of energy, several cylinders against one large one', text: `As cylinders are added, the group’s swing falls while the swing of one large cylinder doing the same work rises. For 1, 2, 3, 4 and 6 cylinders the group swings by ${[one, two, three, four, six].map((r) => fig4(swing(r))).join(', ')} J.` },
  waves: { title: 'Three cylinders keep only the third and sixth waves', note: 'Waves 1 and 2 cancel; 3 and 6 remain.', text: 'The sum of three cylinders is flatter than one: only the waves repeating three and six times a cycle remain.' },
};

// ---- The words of the three activities. What the learner sees is worded from the model in view.ts.
export type Activity = 1 | 2 | 3;
export interface ActivityText {
  readonly title: string; readonly start: string; readonly act: string; readonly predict: string;
  /** The answers offered for the guess; none is marked. */
  readonly options: readonly string[];
  readonly lookFor: string;
}
export const ACTIVITIES: Readonly<Record<Activity, ActivityText>> = {
  1: { title: 'Add a second cylinder',
    start: `One cylinder on a 720° cycle, paused, with the cursor at 0°. Its swing of energy is ${fig4(swing(one))} J.`,
    act: 'Add a second cylinder that fires 360° after the first. Move the cursor and watch the two parts and their sum.',
    predict: 'Will the fluctuation of energy double, stay about the same, or fall?',
    options: ['Double', 'Stay about the same', 'Fall'],
    lookFor: 'the thin curves of each cylinder, the heavy sum, and the line “One cylinder doing the same work”.' },
  2: { title: 'Count up',
    start: 'Two cylinders 360° apart, paused.',
    act: 'Try three, four and six cylinders, spaced evenly over the 720° cycle.',
    predict: 'With four cylinders, how much smaller will the swing be than for one cylinder doing the same work?',
    options: ['About 4 times', 'About 10 times', 'More than that'],
    lookFor: 'how the sum flattens, and where the torque falls below zero.' },
  3: { title: 'Space them badly',
    start: 'Two cylinders 360° apart, paused.',
    act: 'Make the second cylinder fire 180° after the first instead of 360°.',
    predict: 'The two cylinders now fire close together. Better or worse than one cylinder?',
    options: ['Better', 'Worse'],
    lookFor: 'which half of the cycle has the working strokes, and how deep the energy curve goes.' },
};

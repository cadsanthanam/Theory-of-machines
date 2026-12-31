// D02 reading text: Overview, Concepts (one quick check each), Recap, the figure captions and the words of the three activities.
// The wording is the audited lesson manuscript (draft/content.md). The right options of the quick checks and the values of the examples come
// from model.ts; wrong options and a few lines of working are arithmetic on them (topic SSOT 5.5-F45). tests/content.test.ts compares every
// number with draft/fixtures.json. What each activity shows after its first action is worded in view.ts.
import type { LessonData } from '../../src/shared/gears/lesson';
import { DEG } from '../../src/shared/learning/authoring';
import { CASES } from './content';
import { metadata } from './topic';
import { ENGINE_RIG, HIGH_LOAD_NM, LEDGER, PRESET, fig, ledgerRunOf, ledgerView, ordinal, plain, readingAt, runOf, sig, signed, signedPlain, solve, torquePlot } from './view';
import type { Activity } from './view';
import type { PolylineCurve } from './model';

const TWO_PI = 2 * Math.PI;
const run = runOf(PRESET), plot = torquePlot(run), never = runOf({ ...PRESET, loadNm: HIGH_LOAD_NM }), rig = runOf({ ...PRESET, curve: 'engine' });
const least = Math.min(...plot.torque.map((p) => p.value)), leastDeg = plot.torque.find((p) => p.value === least)!.deg, greatest = Math.max(...plot.torque.map((p) => p.value));
const mean = run.meanTorqueNm, work = run.workPerCycleJ, swing = run.fluctuationOfEnergyJ.valueSI!, ratio = run.coefficientOfFluctuationOfEnergy.valueSI!;
const crossDeg = run.crossingsRad.map((a) => a / DEG);
const high = run.energyMax, low = run.energyMin;
if (high.status !== 'valid' || low.status !== 'valid') throw new Error('D02 lesson: no steady fluctuation');
const list = (items: readonly string[]) => `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;
const degs1 = list(crossDeg.map((d) => fig(d, 1) + '°'));
const one = (x: number) => (x > 0 ? '+' : '') + fig(x, 1);
const kindsWith = (i: number) => `a ${run.crossingKinds[i]} of ${one(run.energyAtCrossingsJ[i]!)} J at ${fig(crossDeg[i]!, 1)}°`;

const engineAndLoad = solve(CASES.P003), stored = solve(CASES.P108);
const ledger = ledgerView(), loss = fig(Math.abs(never.netWorkPerCycleJ), 0);
const cornersOf = (curve: PolylineCurve) => curve.vertices.map(([a, t]) => ({ deg: Math.round(a / DEG), t }));
const lines = cornersOf(CASES.P001.curve as PolylineCurve), two = cornersOf(CASES.P102.curve as PolylineCurve), mark = cornersOf(CASES.P104.curve as PolylineCurve);
const t = (x: number) => fig(x, 0);
/** A steady torque over a cycle of whole turns: the model's own run of a level curve, with its work and its mean torque. */
const levelRun = (torqueNm: number, turns: number) => solve({ curve: { kind: 'harmonic', cycleSpanRad: turns * TWO_PI, meanTorqueNm: torqueNm, harmonics: [] } });
const ramp = solve({ curve: { kind: 'polyline', cycleSpanRad: TWO_PI, vertices: [[0, 0], [60 * DEG, 900], [120 * DEG, 0], [TWO_PI, 0]] }, load: { kind: 'constant', torqueNm: 0 } });
/** A straight piece from −100 to +300 N·m over 80°, closed back to make a cycle, to find where it crosses zero. */
const straight = solve({ curve: { kind: 'polyline', cycleSpanRad: TWO_PI, vertices: [[0, -100], [80 * DEG, 300], [TWO_PI, -100]] }, load: { kind: 'constant', torqueNm: 0 } });
/** A curve that touches its load line at 90° and turns back. */
const touching = solve({ curve: { kind: 'polyline', cycleSpanRad: TWO_PI, vertices: [[0, 1000], [45 * DEG, 1400], [90 * DEG, 1000], [135 * DEG, 1400], [180 * DEG, 1000], [270 * DEG, 600], [TWO_PI, 1000]] }, load: { kind: 'mean' } });
const noLoad = solve({ curve: { kind: 'harmonic', cycleSpanRad: TWO_PI, meanTorqueNm: 0, harmonics: [{ order: 2, cosNm: 0, sinNm: 140 }] } });
const second = levelRun(200, 2), checkRun = levelRun(160, 2), fullTurn = levelRun(100, 1).workPerCycleJ;
/** What one mm² is worth on the diagram of the quick check, and the swing of the energy of its two stored values, both from the model's ledger. */
const checkAreaJ = ledgerRunOf({ kind: 'areas', signedAreasMm2: [1, -1], torqueScaleNmPerMm: 200, angleScaleRadPerMm: 3 * DEG }).joulesPerMm2;
const checkSwingJ = ledgerRunOf({ kind: 'areas', signedAreasMm2: [350, -400, 50], torqueScaleNmPerMm: 1, angleScaleRadPerMm: 1 }).fluctuationOfEnergyJ.valueSI!;
const steadyRun = solve({ curve: { kind: 'harmonic', cycleSpanRad: TWO_PI, meanTorqueNm: 250, harmonics: [] } });

export const lesson: LessonData = {
  topicId: metadata.id,
  overview: {
    question: 'Over a whole turn the engine gives exactly the work the machine takes. So why does the shaft still speed up and slow down inside the turn? And how much energy goes back and forth?',
    paragraphs: [
      `In the last topic you found the torque that an engine puts on its crankshaft. The engine there was a small single-cylinder engine on a test bench, with its cylinder horizontal; we call it the engine rig. It had a ${t(1000 * ENGINE_RIG.crankRadiusM)} mm crank, a ${t(1000 * ENGINE_RIG.rodLengthM)} mm rod and ${ENGINE_RIG.reciprocatingMassKg} kg of parts that move to and fro, and it ran at ${t(ENGINE_RIG.crankSpeedRadS)} rad/s. Now it drives a machine through a belt, at a steady average speed.`,
      'The engine’s turning moment (its torque) rises and falls within each turn. The machine asks for a steady torque. Sometimes the engine gives more than the machine takes, and sometimes less.',
      'The difference does not disappear. It goes into the moving parts or comes out of them, so their speed changes a little within each turn. An engineer who wants to choose a flywheel first needs to know how much energy goes in and out in each turn.',
      'To study this, we use a simple torque curve written as a formula. The engine rig appears later, as one of the curves you can try.',
      'Here is the one idea to start from: the area under the torque curve is work.',
      `Two facts to have ready. The work of a torque is torque × angle turned, with the angle in radians. One turn, 360°, is ${sig(TWO_PI)} rad, and 1° is ${sig(DEG)} rad. The area under a graph: a triangle is half of base × height, and a trapezium is the average of its two sides × width.`,
      'Recall also the integrals of waves. The sign ∫ from 0 to θ means: add up the small pieces from 0 to θ. For a whole number k, ∫ sin kθ dθ = (1 − cos kθ) / k and ∫ cos kθ dθ = (sin kθ) / k, both from 0 to θ. Over a whole number of waves both are zero.',
    ],
    guess: 'Picture a torque that rises and falls twice in each turn. Where in the turn does the shaft hold the most energy: (a) where the torque is greatest, (b) where the torque has fallen back to the load, or (c) where the torque is smallest?',
    guessNote: 'Write your guess down. The first experiment lets you test it.',
    figure: 'energy-pair', figureTitle: 'Figure 1. Torque above, stored energy below',
    prior: [
      { to: '/lab/D01/concepts', label: 'Slider-crank forces and torque', text: 'What a crank torque is, and that a positive torque drives the shaft while a negative torque holds it back.' },
    ],
  },
  scope: 'This topic takes a torque curve against crank angle as given and finds the work and energy in it. The crank turns one way, counter-clockwise. The curve repeats after one cycle: one turn (360°), two turns (720°) or more. We assume the small change of speed inside a cycle does not change the curve, and that there is no friction beyond what the load already includes. Left out, each for another topic: the size of a flywheel and the change of speed (Flywheel sizing and speed), the four strokes of an engine (Four-stroke idealized torque), adding several cylinders (Multi-cylinder torque), a punching press (Intermittent machines), and the forces inside the engine (Slider-crank forces and torque). Draft content, faculty review pending.',
  symbols: [
    ['θ', 'Crank angle, counter-clockwise from the start of the cycle', 'degree for reading, rad in every area'],
    ['Θ', 'Cycle angle: the angle after which the curve repeats (360° or 720° here)', 'rad'],
    ['T', 'Engine torque on the crankshaft, positive when it drives the shaft', 'N·m'],
    ['T_L', 'Load torque of the driven machine, positive when it opposes the turning', 'N·m'],
    ['W', 'Work done by the engine torque in one cycle', 'J'],
    ['Tₘ', 'Mean torque, W / Θ', 'N·m'],
    ['E', 'Stored energy: the energy taken in by the turning parts since θ = 0', 'J'],
    ['ΔE', 'Fluctuation of energy: the highest E less the lowest E', 'J'],
    ['C_E', 'Coefficient of fluctuation of energy, ΔE / W', 'none'],
    ['A', 'Signed area between two crossings on a printed diagram', 'mm²'],
    ['k_T, k_θ', 'Scales of a printed diagram: torque per mm, angle per mm', 'N·m per mm, rad per mm'],
  ],
  concepts: [
    { id: 'work', title: 'Work is the area under the torque curve', figure: 'torque',
      gist: 'The work done in a cycle is the area between the torque curve and the zero line, with the angle measured in radians.',
      body: [
        'A torque T that turns a shaft through a small angle does work T × (that angle). The angle must be in radians. Then N·m × rad gives joules.',
        'When the torque changes, add up the small pieces. That sum is the area under the curve. Parts below the zero line count as negative work. A plot of the torque against the crank angle is often called a turning-moment diagram.',
        `If you leave the angle in degrees, every area comes out ${fig(1 / DEG, 2)} times too large.`,
      ],
      equations: ['W = ∫₀^Θ T dθ (θ in radians)'],
      example: `A torque rises in a straight line from 0 to 900 N·m over the first 60° of a turn. 60° is ${fig(60 * DEG, 4)} rad. The work in this part is the triangle ½ × 900 × ${fig(60 * DEG, 4)} = ${sig(readingAt(ramp, 60).energyJ)} J.`,
      check: { task: 'A steady torque of 100 N·m turns a shaft through one full turn. How much work is done?', options: [`${fig(100 * 360, 0)} J`, `${sig(fullTurn)} J`, '100 J'], answer: 1,
        replies: ['Not quite. That is 100 × 360, with the angle left in degrees.', `Right. 100 × ${sig(TWO_PI)} = ${sig(fullTurn)} J.`, 'Not quite. The torque acts through the whole turn, not through one radian.'] } },
    { id: 'mean', title: 'The mean torque', figure: 'torque',
      gist: 'The mean torque is the steady torque that does the same work in one cycle.',
      body: [
        'Divide the work per cycle by the cycle angle. A steady load equal to this mean takes out, over a cycle, exactly what the engine puts in.',
        `Watch the cycle angle. It is ${sig(TWO_PI)} rad for one turn, and ${sig(2 * TWO_PI)} rad for a cycle of two turns. Dividing a two-turn cycle by one turn doubles the answer. A two-stroke engine repeats every turn (Θ = 2π); a four-stroke engine repeats every two turns (Θ = 4π).`,
        'Over a whole turn a sine or cosine term of a torque formula does no work, because it gives as much as it takes. So only the constant part of the formula does work.',
      ],
      equations: ['Tₘ = W / Θ', 'Θ = 2π for one turn, 4π for two turns'],
      example: `The curve T = 1000 + 400 sin 2θ − 150 cos 4θ does ${sig(mean)} × ${sig(TWO_PI)} = ${sig(work)} J in a turn, so Tₘ = ${sig(work)} / ${sig(TWO_PI)} = ${sig(mean)} N·m. A second curve does ${sig(second.workPerCycleJ)} J in a cycle of two turns, so its mean is ${sig(second.workPerCycleJ)} / ${sig(2 * TWO_PI, 5)} = ${sig(second.meanTorqueNm)} N·m. Dividing by one turn would give ${sig(second.workPerCycleJ / TWO_PI)}.`,
      check: { task: `An engine does ${sig(checkRun.workPerCycleJ)} J in a cycle of two turns. What is its mean torque?`, options: [`${t(checkRun.workPerCycleJ / TWO_PI)} N·m`, `${t(checkRun.meanTorqueNm)} N·m`, `${t(checkRun.workPerCycleJ / (4 * TWO_PI))} N·m`], answer: 1,
        replies: ['Not quite. That divides by one turn, but the cycle has two.', `Right. ${sig(checkRun.workPerCycleJ)} / ${sig(2 * TWO_PI, 5)} = ${sig(checkRun.meanTorqueNm)} N·m.`, 'Not quite. Two turns are 4π radians, not 8π.'] } },
    { id: 'load-line', title: 'Above the load line, below the load line', figure: 'torque-load',
      gist: 'Above the load line the shaft takes in energy; below it, the shaft gives energy back.',
      body: [
        'Draw the load torque as a second line on the same plot. The gap between the two lines is the net torque, T − T_L.',
        'Where the engine torque is higher than the load, there is torque to spare. The turning parts take in that energy and speed up a little. Where it is lower, the parts give energy back and slow down a little.',
        'Each area between the curve and the load line is a parcel of energy. Above is plus. Below is minus.',
      ],
      equations: ['net torque = T − T_L'],
      example: `With a steady load of ${sig(mean)} N·m, the curve T = 1000 + 400 sin 2θ − 150 cos 4θ is above the load by up to ${fig(greatest - mean, 0)} N·m (at 45°, where T = ${sig(readingAt(run, 45).torqueNm)} N·m) and below it by up to about ${fig(mean - least, 0)} N·m (T is about ${fig(least, 0)} N·m near ${fig(leastDeg, 0)}°).`,
      check: { task: 'Over part of a turn the torque curve lies below the load line. What happens to the energy stored in the turning parts?', options: ['It rises.', 'It falls.', 'It stays the same.'], answer: 1,
        replies: ['Not quite. The engine gives less than the load asks, so nothing is spare.', 'Right. The shortfall comes out of the stored energy.', 'Not quite. The load still takes its full torque, so the parts must supply the difference.'] } },
    { id: 'highs-lows', title: 'Highs and lows of the stored energy', figure: 'pair-crossings',
      gist: 'The stored energy is at a high where the torque curve goes down through the load line, and at a low where it goes up through it.',
      body: [
        'E is the energy taken in since the start of the cycle. We set E = 0 at θ = 0.',
        'While the curve is above the load, E climbs. It can only stop climbing where the curve meets the load line and goes below it. That is a high. Where the curve goes back up through the line, E stops falling. That is a low.',
        'So the highest energy is not at the greatest torque. It is later, where the torque has come back down to the load.',
        'If the curve only touches the line and turns back, E does not turn. That point is neither a high nor a low.',
        'A high is a high compared with its neighbours. It can still be a negative energy.',
        `On a straight piece of a curve you can find the crossing without a formula. The crossing divides the width of the piece in the ratio of the two gaps to the load line. Suppose the net torque is −100 N·m at 0° and +300 N·m at 80°. The curve reaches the load line after 100 / 400 of 80°, that is at ${fig(straight.crossingsRad[0]! / DEG, 0)}°.`,
      ],
      equations: ['E(θ) = ∫₀^θ (T − T_L) dθ', 'At a high or a low, T = T_L', 'On a straight piece: crossing = start angle + width × (gap at the start) / (gap at the start + gap at the end), with the two gaps on opposite sides of the line and taken as sizes'],
      example: `For T = 1000 + 400 sin 2θ − 150 cos 4θ with a load of ${sig(mean)} N·m, the lows are ${sig(low.valueJ)} J at ${sig(crossDeg[0]!)}° and ${sig(crossDeg[2]!)}°. The highs are ${signed(high.valueJ)} J at ${sig(crossDeg[1]!)}° and ${sig(crossDeg[3]!)}°. In another case, an engine torque of 1500 + 450 sin 3θ against a load of 1500 + 180 sin θ has a high at 180°, where E = ${sig(readingAt(engineAndLoad, 180).energyJ, 2)} J. In a third case the curve is made of straight lines through (0°, 1000), (45°, 1400), (90°, 1000), (135°, 1400), (180°, 1000), (270°, 600) and (360°, 1000 N·m), with a steady load of ${sig(touching.meanTorqueNm)} N·m. It touches the load line at 90° without crossing; E there is ${sig(readingAt(touching, 90).energyJ)} J, and it is neither a high nor a low.`,
      check: { task: 'Where is the stored energy highest, for a curve that is above the load from 9° to 81° and below it from 81° to 189°?', options: ['At the angle of greatest torque.', `At ${fig(crossDeg[1]!, 0)}°.`, 'At 189°.'], answer: 1,
        replies: ['Not quite. The torque is still above the load after its peak, so energy is still coming in.', 'Right. E climbs until the curve goes down through the load line.', 'Not quite. E has been falling since 81°; 189° is a low.'] } },
    { id: 'fluctuation', title: 'Fluctuation of energy and its coefficient', figure: 'pair-bracket',
      gist: 'The fluctuation of energy is the highest stored energy less the lowest; its coefficient compares it with the work of one cycle.',
      body: [
        'Find E at every crossing, and at the start. Take the largest and the smallest. Their difference is ΔE. It is never negative. We also call ΔE the swing of the energy.',
        'ΔE tells you how much energy a flywheel must be able to take in and give back.',
        'The coefficient C_E = ΔE / W says what share of the work of a cycle swings back and forth. It has a value only when the work per cycle is positive.',
      ],
      equations: ['ΔE = Eₘₐₓ − Eₘᵢₙ', 'C_E = ΔE / W'],
      example: `For T = 1000 + 400 sin 2θ − 150 cos 4θ: ΔE = ${fig(high.valueJ, 2)} + ${fig(-low.valueJ, 2)} = ${sig(swing)} J and C_E = ${sig(swing)} / ${sig(work)} = ${sig(ratio)}.`,
      check: { task: 'The highest stored energy is +350 J and the lowest is −50 J. What is ΔE?', options: ['300 J', '350 J', `${fig(checkSwingJ, 0)} J`], answer: 2,
        replies: ['Not quite. That adds the two with their signs. ΔE is highest less lowest.', 'Not quite. That takes the lowest as zero, but it is below zero.', 'Right. Taking away a negative number adds its size.'] } },
    { id: 'ledger', title: 'Reading a printed diagram', figure: 'ledger',
      gist: 'Add the signed areas one at a time; the running total is the stored energy, in mm², at each crossing.',
      body: [
        'A printed diagram gives the areas between the curve and the mean torque line (the load line of a steady load), in order, in mm². Areas above the line are plus. Areas below are minus.',
        'Start a running total at 0. Add one area at a time. The total after each area is the stored energy at that crossing. Over a full cycle it must come back to 0. If it does not, an area or the mean line is wrong. This table of areas and running totals is called a ledger.',
        'Then ΔE is the highest total less the lowest total, turned into joules. One mm² of area is worth (torque per mm) × (angle per mm), with the angle in radians.',
      ],
      equations: ['1 mm² = k_T × k_θ joules, with k_θ in radians per mm', 'ΔE = (highest total − lowest total) × k_T × k_θ'],
      example: ledgerExample(),
      check: { task: 'A diagram has 1 mm = 200 N·m and 1 mm = 3°. What is one mm² of area worth?', options: [`${t(200 * 3)} J`, `${sig(checkAreaJ)} J`, '200 J'], answer: 1,
        replies: ['Not quite. The 3° must be turned into radians first.', `Right. 200 × 3 × ${sig(DEG, 6)} = ${sig(checkAreaJ)} J.`, 'Not quite. That is only the torque scale; the angle scale is also needed.'] } },
    { id: 'no-steady', title: 'When there is no steady fluctuation', figure: 'never-met',
      gist: 'A steady fluctuation exists only when the work in equals the work out over a cycle.',
      body: [
        'If the load takes more work per cycle than the engine gives, the shaft loses energy every cycle. It gets slower and slower. There is no repeating swing to measure. The same is true the other way: if the load takes less, the shaft gets faster and faster.',
        'So first check that the load balances the engine. The curve may still cross the load line, but that alone does not make a steady cycle.',
        'If the torque never leaves the load line, nothing swings: ΔE = 0. There is nothing for a flywheel to do.',
        'The coefficient also needs work to compare with. If the work per cycle is zero, the ratio has no value. If the work is negative, the load is driving the engine, and the coefficient has no meaning either.',
      ],
      equations: ['steady cycle: work in = work out, so E returns to 0 at the end of the cycle'],
      example: `The curve T = 1000 + 400 sin 2θ − 150 cos 4θ against a steady ${t(HIGH_LOAD_NM)} N·m never reaches the load. The shaft loses ${loss} J every turn. A torque of exactly 250 N·m against a 250 N·m load gives ΔE = ${sig(steadyRun.fluctuationOfEnergyJ.valueSI!)}. A torque of 140 sin 2θ N·m with no load does no work over a turn, yet it swings by ${sig(noLoad.fluctuationOfEnergyJ.valueSI!)} J, so C_E has no value.`,
      check: { task: 'A load is above the mean torque of the engine, but the torque curve still crosses it four times in a turn. Is there a steady fluctuation of energy?',
        options: ['Yes, because there are crossings.', 'No, because the shaft loses energy every turn.', 'Yes, if the crossings come in pairs.'], answer: 1,
        replies: ['Not quite. Crossings mark the turning points of E, but E does not come back to where it started.', 'Right. The work out is more than the work in, so the speed keeps falling.', 'Not quite. Pairs of crossings do not make the work in equal the work out.'] } },
  ],
  recap: {
    ideas: [
      'The area under a torque curve is work, with the angle in radians.',
      'The mean torque is the work per cycle divided by the cycle angle.',
      'Above the load line the shaft takes in energy; below it, it gives energy back.',
      'The stored energy is at a high where the curve goes down through the load line, and at a low where it goes up.',
      'The fluctuation of energy is the most stored energy less the least, and it only means something when the cycle balances.',
    ],
    formulas: [
      ['Work per cycle', 'W = ∫₀^Θ T dθ', 'θ in radians'],
      ['Mean torque', 'Tₘ = W / Θ', 'Θ = 2π for one turn, 4π for two'],
      ['Stored energy', 'E(θ) = ∫₀^θ (T − T_L) dθ', 'E = 0 at θ = 0'],
      ['High or low', 'T = T_L', 'High: curve goes down through the line. Low: it goes up'],
      ['Crossing on a straight piece', 'start angle + width × g₁ / (g₁ + g₂)', 'gaps g₁, g₂ to the load line, on opposite sides'],
      ['Fluctuation of energy', 'ΔE = Eₘₐₓ − Eₘᵢₙ', 'The cycle balances'],
      ['Coefficient of fluctuation of energy', 'C_E = ΔE / W', 'The work per cycle is positive'],
      ['Area on a printed diagram', '1 mm² = k_T × k_θ', 'k_θ in radians per mm'],
    ],
    mistakes: [
      { wrong: 'The shaft holds the most energy where the torque is greatest.', right: 'It holds the most where the curve comes back down to the load line.' },
      { wrong: 'Degrees are fine for areas.', right: `The angle must be in radians, or the answer is ${fig(1 / DEG, 2)} times too large.` },
      { wrong: 'A high is a positive energy.', right: 'A high is higher than its neighbours; it can be negative.' },
      { wrong: 'If the curve crosses the load there is a fluctuation.', right: 'Only when the work in equals the work out.' },
      { wrong: 'If there is a fluctuation there is a coefficient.', right: 'Not when the work per cycle is zero or negative.' },
    ],
    limits: 'The torque curve is given against angle. The shaft turns one way. The curve does not change with the small change of speed inside a cycle. Friction is only what the load already includes. Next topic: Flywheel sizing and speed turns the fluctuation of energy into the size of a flywheel and the range of speed.',
    recall: [
      { objective: 'LO1', prompt: 'How do you find the mean torque of a two-turn cycle?', answer: 'Divide the work of the whole cycle by 4π, not 2π.' },
      { objective: 'LO2', prompt: 'Why is the energy still rising where the torque is greatest?', answer: 'The torque is still above the load there, so energy is still coming in.' },
      { objective: 'LO3', prompt: 'After you have a running total of areas, what is ΔE?', answer: 'The highest total less the lowest, times the joules in one mm².' },
      { objective: 'LO4', prompt: 'Why can there be no steady fluctuation when the load is more than the mean torque?', answer: 'The shaft loses energy every cycle, so its speed keeps falling.' },
    ],
  },
};

function ledgerExample(): string {
  const view = ledgerView(), totals = view.bars.map((b) => b.totalText), last = totals.pop()!;
  const { joulesPerMm2: joules, fluctuationMm2: swingMm2 } = ledgerRunOf();
  return `The areas are ${list(view.bars.map((b) => b.areaText))} mm². The totals are 0, ${totals.join(', ')}, ${last}. With 1 mm = ${t(LEDGER.torqueScaleNmPerMm)} N·m and 1 mm = ${t(LEDGER.angleScaleRadPerMm / DEG)}°, one mm² is ${t(LEDGER.torqueScaleNmPerMm)} × ${t(LEDGER.angleScaleRadPerMm / DEG)} × ${sig(DEG, 6)} = ${sig(joules, 5)} J. The swing is ${plain(swingMm2)} mm², so ΔE = ${plain(swingMm2)} × ${sig(joules, 5)} = ${fig(Number((swingMm2 * joules).toPrecision(3)), 0)} J. With the angle left in degrees you would get ${fig(swingMm2 * joules / DEG, 0)}, which is ${fig(1 / DEG, 2)} times too large.`;
}
// ---- The figures of the written pages: a title and the words that replace the drawing for a reader who cannot see it.
const torqueSpan = `between about ${fig(least, 0)} and ${sig(greatest)} N·m`;
export const FIGURES: Readonly<Record<string, { readonly title: string; readonly text: string }>> = {
  'energy-pair': { title: 'Figure 1. Torque above, stored energy below', text: `The upper curve runs ${torqueSpan} and crosses the level load line at ${sig(mean)} N·m four times in a turn, at ${degs1}. The lower plot of the stored energy is hidden until your guess in the Experiment.` },
  torque: { title: 'Figure 2. The torque curve over one turn', text: `The torque goes up and down twice in a turn, ${torqueSpan}, about a mean of ${sig(mean)} N·m. The area under it over the whole turn is ${sig(work)} J.` },
  'torque-load': { title: 'Figure 2 with the load line', text: `The load line is level at ${sig(mean)} N·m. Two areas above it, marked plus, where the torque reaches ${sig(greatest)} N·m, alternate with two areas below it, marked minus, where the torque falls to about ${fig(least, 0)} N·m.` },
  'pair-crossings': { title: 'Figure 1 with the crossings', text: `The stored energy starts at 0 and has ${list([0, 1, 2, 3].map(kindsWith))}. Each of these lies straight below a point where the torque curve crosses the load line.` },
  'pair-bracket': { title: 'Figure 1 with the bracket', text: `A vertical bracket spans the energy curve from its lowest value, ${one(low.valueJ)} J at ${fig(low.angleRad / DEG, 1)}°, to its highest, ${one(high.valueJ)} J at ${fig(high.angleRad / DEG, 1)}°. It is labelled ΔE = ${sig(swing)} J.` },
  ledger: { title: 'Figure 3. The ledger', text: `Six bars in turn: ${list(ledger.bars.map((b) => b.areaText))} mm². The step line of running totals reads ${list(ledger.bars.map((b) => b.totalText))} mm². It is highest, ${signedPlain(ledger.highest!.totalMm2)} mm², after the ${ordinal(ledger.highest!.after)} bar and lowest, ${plain(ledger.lowest!.totalMm2)} mm², after the ${ordinal(ledger.lowest!.after)}.` },
  'never-met': { title: 'Figure 4. A load the engine never reaches', text: `The whole torque curve, ${torqueSpan}, lies under the load line at ${t(HIGH_LOAD_NM)} N·m. The stored energy goes down and ends each turn ${loss} J lower than it began.` },
  engine: { title: 'Figure 5. The engine rig beside its torque curve', text: `The torque of the engine rig, with both strokes driving, has two humps in each turn. Its mean torque line is at ${sig(rig.meanTorqueNm)} N·m, its work per turn is ${sig(rig.workPerCycleJ)} J and its energy swings by ${sig(rig.fluctuationOfEnergyJ.valueSI!)} J.` },
  corners: { title: 'Figure 6. The torque diagram', text: `The torque rises from ${t(lines[0]!.t)} to ${t(lines[1]!.t)} N·m at ${lines[1]!.deg}°, falls to ${t(lines[2]!.t)} N·m at ${lines[2]!.deg}° and to ${t(lines[3]!.t)} at ${lines[3]!.deg}°, goes down to ${t(lines[4]!.t)} N·m at ${lines[4]!.deg}°, comes back to ${t(lines[5]!.t)} N·m at ${lines[5]!.deg}° and to ${t(lines[6]!.t)} at ${lines[6]!.deg}°.` },
  'engine-load': { title: 'Figure 7. Engine and load', text: `The two curves cross at 0°, ${fig(engineAndLoad.crossingsRad[1]! / DEG, 1)}°, ${fig(engineAndLoad.crossingsRad[2]! / DEG, 1)}°, 180°, ${fig(engineAndLoad.crossingsRad[4]! / DEG, 1)}° and ${fig(engineAndLoad.crossingsRad[5]! / DEG, 1)}°. The stored energy starts at 0, is ${[1, 2, 3, 4, 5].map((i) => `${i === 3 ? sig(engineAndLoad.energyAtCrossingsJ[i]!, 2) : one(engineAndLoad.energyAtCrossingsJ[i]!)} J at ${i === 3 ? '180' : fig(engineAndLoad.crossingsRad[i]! / DEG, 1)}°`).join(', ')}.` },
  'two-turns': { title: 'Figure 8. The torque curve', text: `The torque rises in a straight line from ${t(two[0]!.t)} at ${two[0]!.deg}° to ${t(two[1]!.t)} N·m at ${two[1]!.deg}°, falls to ${t(two[2]!.t)} at ${two[2]!.deg}°, goes down to ${t(two[3]!.t)} N·m at ${two[3]!.deg}° and returns to ${t(two[4]!.t)} at ${two[4]!.deg}°.` },
  mark: { title: 'Figure 9. The torque curve', text: `The torque rises in a straight line from ${t(mark[0]!.t)} N·m at ${mark[0]!.deg}° to ${t(mark[1]!.t)} N·m at ${mark[1]!.deg}°, falls to ${t(mark[2]!.t)} N·m at ${mark[2]!.deg}° and to ${t(mark[3]!.t)} at ${mark[3]!.deg}°, and returns to ${t(mark[4]!.t)} N·m at ${mark[4]!.deg}°. Instead of placing the marker you can type its crank angle.` },
  'stored-energy': { title: 'Figure 10. The stored energy', text: `The stored energy E = 300 (1 − cos θ) J is ${sig(readingAt(stored, 0).energyJ)} at 0°, rises to ${sig(readingAt(stored, 180).energyJ)} J at 180° and falls back to ${sig(readingAt(stored, 360).energyJ)} at 360°.` },
};

// ---- The words of the three activities.
export interface ActivityText {
  readonly title: string; readonly mode: 'Guided' | 'Explore'; readonly start: string; readonly predict: string; readonly act: string; readonly lookFor: string; readonly why: string;
  /** A last step of the third activity: its own unmarked prediction and instruction. */
  readonly then?: { readonly predict: string; readonly go: string; readonly act: string; readonly more: string };
}
const curveText = 'T = 1000 + 400 sin 2θ − 150 cos 4θ';
export const ACTIVITIES: Readonly<Record<Activity, ActivityText>> = {
  1: { title: 'Where the energy peaks', mode: 'Guided',
    start: `The torque curve ${curveText} N·m with a steady load equal to its mean, ${sig(mean)} N·m. The cursor is at 0°, where the torque is ${sig(readingAt(run, 0).torqueNm)} N·m and the stored energy is 0.`,
    predict: 'Where in the turn does the shaft hold the most energy: at 45°, at about 81°, or at 90°?',
    act: 'Move the cursor slowly through the turn and watch the shaded area grow.',
    lookFor: 'Where the energy curve stops rising. Compare that angle with where the torque is greatest.',
    why: 'Energy keeps coming in while the torque is above the load, even after the torque has passed its peak. It stops coming in only at the crossing.' },
  2: { title: 'Make the swing bigger', mode: 'Guided',
    start: 'The same curve, 1000 + 400 sin 2θ − 150 cos 4θ N·m, with its load at the mean.',
    predict: 'If one of these terms is made larger in size, will the work per turn change? Will the fluctuation of energy?',
    act: 'Change one term at a time and watch the readouts. Press Compare to keep the old run beside the new one.',
    lookFor: 'Which readouts move and which stay still.',
    why: 'Each of these terms gives as much as it takes over a whole turn, so it adds no work. But inside the turn it moves more energy in and out.' },
  3: { title: 'Read it off a diagram', mode: 'Guided',
    start: `These are the areas of a printed diagram, measured from the mean torque line, in mm²: ${CASES.P007.curve.kind === 'areas' ? CASES.P007.curve.signedAreasMm2.map(signedPlain).join(', ') : ''}. The running total is 0.`,
    predict: 'After which area will the running total be highest?',
    act: 'Keep a running total, one area at a time, with the Next button.',
    lookFor: 'The highest and lowest totals, and where the total ends.',
    why: 'The running total is the stored energy at each crossing. The fluctuation is the gap between its highest and lowest values.',
    then: {
      predict: 'If the load is set far above the mean torque, can a fluctuation still be given?',
      go: 'Now switch to Explore, the mode that shows all the controls.',
      act: `Put back the first torque curve, 1000 + 400 sin 2θ − 150 cos 4θ N·m, and set the load to ${t(HIGH_LOAD_NM)} N·m.`,
      more: `In Explore you can also pick a curve made of straight lines, or the torque of the engine rig with a gas load of 1200 N driving it on both strokes. That engine does ${sig(rig.workPerCycleJ)} J per turn and swings by ${sig(rig.fluctuationOfEnergyJ.valueSI!)} J.`,
    } },
};

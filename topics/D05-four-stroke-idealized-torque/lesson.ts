// D05 reading content: Overview, Concepts and Recap. Plain English for a second-year student. The figures in the examples come from the
// model through view.ts and are checked by tests/content.test.ts. Wording is draft and has had no faculty review.
import type { LessonData } from '../../src/shared/gears/lesson';
import { cyclesPerSecond, meanTorqueFromWork, powerFromWork } from './model';
import { CRANK_SHAPE, extremes, fig4, flywheelOf, params, powerChoices, radPerS, runOf, whole, PRESET_WORKS } from './view';

const preset = runOf(params()), crank = runOf(params(PRESET_WORKS, 1500, CRANK_SHAPE)), none = runOf(params([-30, -220, 300, -50])), motored = runOf(params([-30, -220, 280, -50]));
const swing = extremes(preset)!, idle = extremes(none)!, peaks = preset.strokePeakTorquesNm.map(fig4);
const mean = fig4(preset.meanTorqueNm), flywheel = fig4(flywheelOf(preset).inertiaKgM2), fast = fig4(flywheelOf(runOf(params(PRESET_WORKS, 3000))).inertiaKgM2);
const at = (works: number, rpm: number) => whole(powerFromWork(works, radPerS(rpm)));
/** The mean torque of an engine with one such pulse in every turn: two pulses in each cycle. */
const pulseEveryTurn = (work: number) => fig4(meanTorqueFromWork(2 * work));
/** The slip of counting a cycle in every turn. */
const everyTurn = whole(powerChoices(preset).everyTurn);

export const lesson: LessonData = {
  topicId: 'D05',
  overview: {
    question: 'The engine gives 1050 J in its working stroke and takes back 300 J in the other three. How much power is that at 1500 rev/min?',
    paragraphs: [
      'A small single-cylinder four-stroke engine drives a water pump. Only one stroke in four pushes the shaft round. In the other three, the shaft has to push the piston.',
      'The pump’s owner wants two numbers: the power of the engine, and the flywheel that keeps the pump running smoothly.',
      'You need three facts before you start: 1 rev/min = π/30 rad/s; power = work ÷ time; and the area of a triangle is ½ × base × height.',
      'Results are shown to four figures. Each step is worked with the unrounded values, so the last figure can differ by one if you work from the rounded ones.',
    ],
    guess: 'The engine turns 25 times a second and does 750 J of work in each cycle. Is its power 25 × 750 W, or something else?',
    guessNote: 'Write your guess down.',
    figure: 'strokes', figureTitle: 'Four strokes over two turns of the crank',
    prior: [{ to: '/lab/D02/concepts', label: 'Turning moment and energy', text: 'There you met work from a torque curve, mean torque and fluctuation of energy. This lesson uses them over a cycle of two turns.' }],
  },
  scope: 'The work of each stroke is a given number. It is not worked out from burning fuel. The torque shape is a simple idealisation, not a measurement. Friction is not added separately. Draft content, faculty review pending.',
  symbols: [
    ['θ', 'Crank angle from the start of suction', 'degrees or rad'], ['Θ', 'Crank angle of one whole cycle, two turns', 'degrees or rad'], ['Wₖ', 'Work done on the crank in stroke k', 'J'], ['Wₙₑₜ', 'Net work done on the crank in one cycle', 'J'],
    ['T, Tₘ', 'Torque on the crank, and its mean over the cycle', 'N·m'], ['N, ω', 'Crank speed', 'rev/min, rad/s'], ['P', 'Power', 'W'], ['ΔE', 'Fluctuation of energy', 'J'], ['C_E', 'Fluctuation of energy ÷ work per cycle', '—'], ['Cₛ', 'Total spread of speed ÷ middle speed', '—'], ['I', 'Flywheel moment of inertia', 'kg·m²'],
  ],
  concepts: [
    { id: 'strokes', title: 'Four strokes, two turns', gist: 'One cycle of a four-stroke engine takes two turns of the crank, 720°.', figure: 'strokes',
      check: { task: 'How many working strokes does one cylinder give in 1000 turns of the crank?', options: ['1000.', '500.', '250.'], answer: 1,
        replies: ['That would be one working stroke in every turn. A four-stroke cylinder needs two turns for one.', 'Right. One working stroke in every two turns.', 'There are four strokes in a cycle, but the cycle takes two turns, not four.'] },
      body: ['The piston makes four strokes for each cycle of the gas inside the cylinder. Suction: the piston moves toward the shaft and draws in a fresh charge. Compression: the piston moves away from the shaft and squeezes the charge.',
        'Expansion, the working stroke: the burning gas drives the piston toward the shaft. Exhaust: the piston moves away from the shaft and pushes the burnt gas out.',
        'Each stroke takes half a turn. So one cycle takes two turns. We write Θ for the crank angle of one whole cycle. In this lesson the cycle starts with suction, with the piston farthest from the shaft. For an upright engine that place is called top dead centre.',
        'Suction runs from 0° to 180°, compression from 180° to 360°, expansion from 360° to 540° and exhaust from 540° to 720°.'],
      equations: ['Θ = 4π rad = 720°'] },
    { id: 'drives', title: 'When does the gas drive the crank?', gist: 'The gas drives the crank when it pushes the piston the way the piston is already going.', figure: 'strokes',
      check: { task: 'In compression the gas pushes toward the shaft with 2750 N while the piston moves 80 mm away from the shaft. What is the work on the crank?', options: ['+220 J.', '−220 J.', 'Zero, because the valves are closed.'], answer: 1,
        replies: ['The piston moves against the gas, so the crank does the work. The sign is negative.', 'Right. 2750 N against a movement of 0.080 m takes 220 J from the crank.', 'The gas is still squeezed by the moving piston, so work is done.'] },
      body: ['The gas presses on the piston. Whether that helps or hinders depends on which way the piston is moving.',
        'Gas pushes toward the shaft and the piston moves toward the shaft: the gas drives the crank, and the work on the crank is positive. Gas pushes toward the shaft and the piston moves away from the shaft: the crank has to push the piston against the gas, and the work on the crank is negative.',
        'A large force does not always mean that work is given to the crank. In compression the force can be large and the work is still negative.',
        'In an engine at full load, only expansion drives the crank. Compression takes a lot of work. Suction and exhaust take a little, to move the gas in and out.'],
      equations: ['Work on the crank = load toward the shaft × distance the piston moves toward the shaft'] },
    { id: 'shape', title: 'A simple shape for the torque', gist: 'Give each stroke a triangle whose area is the stroke’s work.', figure: 'shape',
      check: { task: 'The expansion work doubles. What happens to the peak of its triangle?', options: ['It doubles.', 'It becomes four times as large.', 'It stays the same.'], answer: 0,
        replies: ['Right. The base stays half a turn, so the height grows with the area.', 'Only the height changes. The base is fixed at half a turn.', 'A larger area on the same base needs a taller triangle.'] },
      body: ['The torque on the crank changes all through a stroke. To draw it, we use a simple idealisation: a triangle on each half turn, with its point at the middle of the stroke. The torque starts at zero, rises to a peak and falls back to zero.',
        'The area of the triangle must equal the work of the stroke. The base is half a turn, π rad. So the height is 2 × work ÷ π.',
        `For an engine with stroke works −30, −220, +1050 and −50 J the peaks are ${peaks[0]}, ${peaks[1]}, +${peaks[2]} and ${peaks[3]} N·m.`,
        `A real engine does not give exact triangles. If the same works come from a steady gas load in each stroke, acting through a crank of 40 mm and a rod of 140 mm, the expansion peak is ${fig4(crank.strokePeakTorquesNm[2]!)} N·m, at ${(crank.strokePeakAnglesRad[2]! * 180 / Math.PI).toFixed(1)}°. The work of each stroke is the same. The swing of stored energy is nearly the same: ${fig4(extremes(crank)!.swingJ)} J against ${fig4(swing.swingJ)} J for the triangles.`],
      equations: ['½ × π × Tₚₑₐₖ = Wₖ, so Tₚₑₐₖ = 2 Wₖ / π'] },
    { id: 'mean', title: 'Net work and mean torque', gist: 'Add the four works with their signs, then divide by 4π.', figure: 'bars',
      check: { task: 'Why is the mean torque so much smaller than the peak?', options: ['Because the peak is measured wrongly.', 'Because one stroke in four drives and the other three take work back.', 'Because a flywheel absorbs torque.'], answer: 1,
        replies: ['The peak is correct. It is simply short.', 'Right. One stroke in four drives, and the other three take work back.', 'The mean torque is found from the engine’s work alone. A flywheel does not change it.'] },
      body: [`The net work per cycle is the work left over after the three other strokes have taken theirs back. For our engine Wₙₑₜ = −30 − 220 + 1050 − 50 = ${whole(preset.netWorkPerCycleJ)} J.`,
        `The mean torque is the steady torque that would do the same work in one cycle. The cycle is two turns, so divide by 4π: Tₘ = ${whole(preset.netWorkPerCycleJ)} / 4π = ${mean} N·m.`,
        `The peak is ${peaks[2]} N·m. The mean is less than a tenth of the peak, ${fig4(preset.meanTorqueNm / preset.strokePeakTorquesNm[2]!)} of it. The reason is not only the shape of the pulse. Only one stroke in four drives, and the other three take work back.`],
      equations: ['Wₙₑₜ = W₁ + W₂ + W₃ + W₄', 'Tₘ = Wₙₑₜ / 4π'] },
    { id: 'power', title: 'Power: count cycles, not turns', gist: 'Power is the net work per cycle times the number of cycles per second.', figure: 'bars',
      check: { task: 'An engine does 600 J of net work per cycle at 1200 rev/min. How many cycles does it finish each second?', options: ['20.', '10.', '5.'], answer: 1,
        replies: ['20 is the number of turns per second. A cycle takes two turns.', 'Right. 1200 / 120 = 10.', 'Each cycle takes two turns, not four.'] },
      body: [`At N rev/min the engine turns N/60 times a second. It finishes a cycle every two turns. So it completes N/120 cycles a second. At 1500 rev/min that is ${cyclesPerSecond(radPerS(1500)).toFixed(1)} cycles a second.`,
        `P = 750 J × ${cyclesPerSecond(radPerS(1500)).toFixed(1)} = ${at(750, 1500)} W. The same answer comes from the mean torque: P = Tₘ × ω.`,
        `A common mistake is to multiply the work by the turns per second, 25. That gives ${everyTurn} W, twice the true power.`,
        `An engine that gave one working pulse of 1050 J in every turn would be a different machine. Its mean torque would be ${pulseEveryTurn(1050)} N·m and its power ${whole(powerFromWork(2 * 1050, radPerS(1500)))} W at 1500 rev/min. With one pulse in every two turns the figures are ${fig4(meanTorqueFromWork(1050))} N·m and ${at(1050, 1500)} W.`],
      equations: ['P = Wₙₑₜ × N / 120 = Tₘ × ω'] },
    { id: 'flywheel', title: 'Stored energy and the flywheel', gist: 'The flywheel stores the extra work of the working stroke and gives it back in the other three.', figure: 'energy',
      check: { task: 'The same cycle now runs at twice the speed, with the same 4 % band. What flywheel does it need?', options: ['The same as before.', 'Half as much.', 'A quarter as much.'], answer: 2,
        replies: ['The energy swing is the same, but a fast wheel stores it with a smaller inertia.', 'The speed is squared in the formula.', `Right: ${fast} kg·m² instead of ${flywheel} kg·m².`] },
      body: ['Think of a steady load that takes exactly the mean torque. When the engine’s torque is above the mean, the extra energy goes into the flywheel and the shaft speeds up. When it is below, the flywheel gives energy back and the shaft slows.',
        `For our engine the stored energy is lowest, ${fig4(swing.lowest.energyJ)} J, at ${swing.lowest.deg.toFixed(1)}°. It is highest, +${fig4(swing.highest.energyJ)} J, at ${swing.highest.deg.toFixed(1)}°. The fluctuation of energy is the difference, ΔE = ${fig4(swing.swingJ)} J.`,
        'Both points are inside the working stroke. The energy is lowest just after that stroke starts, where the rising torque reaches the mean. It is highest where the falling torque drops back to the mean.',
        `A flywheel keeps the speed inside a band. For 4 % in total at 1500 rev/min, from 1470 to 1530 rev/min, it needs I = ${flywheel} kg·m².`],
      equations: ['ΔE = E_highest − E_lowest', 'I = ΔE / (ω² Cₛ), with ω the middle speed and Cₛ the total spread as a fraction'] },
    { id: 'no-pay', title: 'When the cycle does not pay', gist: 'If the three other strokes take as much as expansion gives, or more, the engine cannot run by itself.', figure: 'motored',
      check: { task: 'A cycle has a net work of zero. Is the fluctuation of energy also zero?', options: ['Yes.', 'No.'], answer: 1,
        replies: ['The work cancels over the whole cycle, but not at every moment.', 'Right. The energy still rises and falls inside the cycle.'] },
      body: [`No net work. Suppose the expansion stroke gives only 300 J, and the other three take 30, 220 and 50 J. The net work is zero. The mean torque is zero and the power is zero. The stored energy still swings, by ${whole(idle.swingJ)} J: it is lowest, ${whole(idle.lowest.energyJ)} J, at ${whole(idle.lowest.deg)}° and highest, +${whole(idle.highest.energyJ)} J, at ${whole(idle.highest.deg)}°. A cycle with no net work still needs a flywheel to turn smoothly.`,
        `Motored. Suppose expansion gives only 280 J. The net work is ${whole(motored.netWorkPerCycleJ)} J and the mean torque ${fig4(motored.meanTorqueNm)} N·m. At 1500 rev/min the power is ${whole(motored.powerW)} W. Something outside must drive the engine with ${whole(-motored.powerW)} W. This happens in a motoring test, when an electric machine turns an engine to measure its losses.`,
        'Keep the sign. A negative power is power that must be supplied to the engine.'],
      equations: ['Wₙₑₜ = W₁ + W₂ + W₃ + W₄', 'P = Wₙₑₜ × N / 120'] },
  ],
  recap: {
    ideas: ['A four-stroke cylinder drives the crank in one stroke out of four, and its cycle takes two turns.', 'Add the four stroke works with their signs and divide by 4π for the mean torque.', 'Multiply the work by the cycles per second, half the turns per second, for the power.'],
    formulas: [['One cycle', 'Θ = 4π = 720°', 'Four strokes, two turns'], ['Work on the crank in a stroke', 'W = load × distance the piston moves toward the shaft', 'A steady load'], ['Net work per cycle', 'Wₙₑₜ = W₁ + W₂ + W₃ + W₄', 'With their signs'], ['Mean torque', 'Tₘ = Wₙₑₜ / 4π', 'Over two turns'], ['Power', 'P = Wₙₑₜ × N / 120 = Tₘ ω', 'N in rev/min, ω in rad/s'], ['Fluctuation of energy and the flywheel', 'ΔE = E_highest − E_lowest; I = ΔE / (ω² Cₛ)', 'Cₛ is the total spread']],
    mistakes: [{ wrong: 'Counting turns instead of cycles.', right: 'A cycle takes two turns.' }, { wrong: 'Dividing by 2π instead of 4π.', right: 'One cycle is 4π rad.' }, { wrong: 'A plus sign on the compression work.', right: 'The piston moves against the gas, so it is negative.' }, { wrong: 'A positive power for a cycle that does not pay.', right: 'Keep the sign: the power is negative.' }],
    limits: 'The stroke works are given numbers, not the result of a combustion model. The triangle shape is an idealisation. There is no friction, the mean speed is steady, and the stroke shape leaves out the mass of the piston and rod.',
    recall: [
      { objective: 'LO1', prompt: 'In an engine at full load, which stroke drives the crank, and why?', answer: 'Expansion: the gas pushes the piston the way it is already moving.' },
      { objective: 'LO2', prompt: 'Why is the mean torque far below the peak?', answer: 'Only one stroke in four drives, the other three take work back, and the work is spread over two turns.' },
      { objective: 'LO3', prompt: 'Why is the power the work per cycle times half the turns per second?', answer: 'A cycle takes two turns, so there are half as many cycles as turns.' },
      { objective: 'LO4', prompt: 'Why does a cycle with no net work still need a flywheel to turn smoothly?', answer: 'The energy still rises and falls inside the cycle.' },
    ],
  },
};

// ---- The figures of the written pages: a title, an optional note, and the words that replace the drawing for a reader who cannot see it.
const c = (w: number) => fig4(w);
export const FIGURES: Readonly<Record<string, { readonly title: string; readonly text: string; readonly note?: string; readonly torqueText?: string }>> = {
  strokes: { title: 'Four strokes over two turns of the crank', note: '720° = one cycle, two turns.', text: 'Four strokes of 180° each along 720°. In suction and expansion the piston moves toward the shaft; in compression and exhaust it moves away. Only in expansion does the gas push in the direction the piston moves, so only expansion drives the crank.' },
  shape: { title: 'The same stroke works as triangles and through a real crank', note: `Triangle peaks ${preset.strokePeakTorquesNm.map(c).join(', ')} N·m.`, text: `A curve with three small dips and one tall pulse, for the triangles and for a crank of 40 mm with a rod of 140 mm. The triangle peaks are ${preset.strokePeakTorquesNm.map(c).join(', ')} N·m. The real-crank curve peaks lower, at ${c(crank.strokePeakTorquesNm[2]!)} N·m, earlier in the expansion stroke.` },
  bars: { title: 'The four stroke works, the net work and the mean torque', note: '1500 turns a minute = 750 cycles a minute.', text: `One tall positive bar and three short negative bars add up to ${whole(preset.netWorkPerCycleJ)} J. The mean torque line, ${mean} N·m, lies close to zero compared with the peak. Every two turns make one cycle.` },
  energy: { title: 'The stored energy over one cycle', torqueText: `Torque over two turns, with the mean line at ${mean} N·m: three small dips and one tall pulse in the expansion stroke.`, text: `The stored energy falls during suction, compression and the first few degrees of expansion, rises steeply through most of expansion, then falls again. The gap between its lowest and highest values is ${c(swing.swingJ)} J.` },
  motored: { title: 'A cycle that does not pay', note: `Net work ${whole(motored.netWorkPerCycleJ)} J per cycle.`, text: `The working triangle is small, the mean line is below zero, and a motor must supply ${whole(-motored.powerW)} W to keep the engine turning.` },
  motor: { title: 'The motor that drives the engine', text: `An electric motor turns the engine’s shaft and puts ${whole(-motored.powerW)} W into it.` },
};

// ---- The words of the three activities. What the learner sees is worded from the model in view.ts.
export type Activity = 1 | 2 | 3;
export interface ActivityText {
  readonly title: string; readonly start: string; readonly act: string; readonly predict: string;
  /** The instruction for a worked engine that opens with the energy curve already shown. */
  readonly actShown?: string;
  /** The answers offered for the guess; none is marked. */
  readonly options: readonly string[];
  readonly lookFor: string;
}
export const ACTIVITIES: Readonly<Record<Activity, ActivityText>> = {
  1: { title: 'Four strokes, one that pays',
    start: 'You see the torque over 720° with the four stroke names under it. The cursor is at 0°, the start of suction.',
    act: 'Move the cursor through the two turns and watch which strokes push the crank and which hold it back.',
    predict: 'Where will the mean line lie: near the top of the working stroke, about halfway up, or close to zero?',
    options: ['Near the top', 'About halfway up', 'Close to zero'],
    lookFor: 'which side of zero each stroke lies on, and the height of the mean line.' },
  2: { title: 'From work to power',
    start: `The engine runs at 1500 rev/min and gives ${whole(preset.netWorkPerCycleJ)} J of net work in each cycle.`,
    act: 'Find the power. Then change the speed with the slider.',
    predict: `What is the power: ${whole(preset.powerW)} W or ${everyTurn} W? Or type your own value.`,
    options: [`${whole(preset.powerW)} W`, `${everyTurn} W`],
    lookFor: 'how the number of cycles per second compares with the number of turns per second.' },
  3: { title: 'What the flywheel must carry',
    start: 'The engine runs at 1500 rev/min. The stored-energy curve is hidden.',
    act: 'Show the stored-energy curve. Then change one stroke at a time.',
    actShown: 'Change one stroke at a time.',
    predict: 'If the compression stroke takes more work, will the swing of energy get bigger or smaller?',
    options: ['Bigger', 'Smaller'],
    lookFor: 'where the energy is lowest and highest, and how the swing changes.' },
};

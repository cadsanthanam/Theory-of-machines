// V05 reading content: Overview, Concepts and Recap. Plain English for a second-year student. The figures in the examples come from the
// model through view.ts and are checked by tests/content.test.ts. Wording is draft and has had no faculty review.
import type { LessonData } from '../../src/shared/gears/lesson';
import { naturalFrequency } from '../V01-free-undamped-vibration/model';
import { PRESET, evaluateDesign } from './model';
import { MACHINE, WEAK_SPRING, dataOf, fixed, freeOf, pairOf, pulled, sig3, speeds, tunedDesign } from './view';

const pair = pairOf(PRESET), [w1, w2] = speeds(pair);
const weak = pairOf(pulled(10, true));
const handOver = freeOf(pulled(10)).handOverTimeS!, weakHandOver = freeOf(pulled(10, true)).handOverTimeS!;
const held = naturalFrequency(PRESET.springLeftNPerM + PRESET.springMiddleNPerM, PRESET.mass1Kg);
const [a, b, c] = pair.frequencyEquation;
const space = (x: number) => String(Math.round(x)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const tuned = tunedDesign(), tunedRpm = (MACHINE.forcingRadPerS * 30) / Math.PI;
const absorber = dataOf(evaluateDesign({ machineMassKg: MACHINE.mass1Kg, machineStiffnessNPerM: MACHINE.springLeftNPerM, forceAmplitudeN: MACHINE.forceAmplitudeN, forcingRadPerS: MACHINE.forcingRadPerS, absorberMassKg: MACHINE.mass2Kg }));
const together = `${sig3(pair.modes[0].naturalFrequencyHz)} times a second (${fixed(w1, 1)} rad/s)`;
const opposite = `${sig3(pair.modes[1].naturalFrequencyHz)} times a second (${fixed(w2, 1)} rad/s)`;

export const lesson: LessonData = {
  topicId: 'V05',
  overview: {
    question: 'A machine must run at a speed where it shakes badly. Can a small mass on a spring, fixed to the machine, make it stand still?',
    paragraphs: [
      'A machine on its mounts shakes hardest at its own natural frequency. If it has to run there, one way out is to fix a small mass on a spring to it. To see why that works, we first need to know how two masses joined by springs move.',
      'To start, you need two things from earlier lessons: one mass on one spring has one natural frequency, and a force at that frequency makes the swing grow when there is no damper. You also need to solve a quadratic equation, and two equations with two unknowns.',
    ],
    guess: 'Two equal masses, each on its own spring, are joined by a third spring. How many different rates can they swing at?',
    guessNote: 'Write your guess down. The answer is in the second concept.',
    figure: 'setup', figureTitle: 'A small mass on a spring, fixed to a machine',
    prior: [
      { to: '/lab/V01/concepts', label: 'Free undamped vibration', text: 'There one mass on one spring had one natural frequency.' },
      { to: '/lab/V03/concepts', label: 'Forced vibration and resonance', text: 'There a force at that frequency made the swing grow when there was no damper.' },
    ],
  },
  scope: 'Damping, more than two masses and whirling of shafts are left out. The springs and shafts have no mass. Draft content, faculty review pending.',
  symbols: [
    ['m₁, m₂', 'The two masses', 'kg'], ['kA, kc, kB', 'Spring from the left wall to mass 1, middle spring, spring from mass 2 to the right wall', 'N/m'], ['x₁, x₂', 'Displacement of each mass from its rest place, right is positive', 'mm'],
    ['ω', 'Angular frequency; f = ω/2π in Hz', 'rad/s'], ['X₁, X₂', 'Size of the swing of each mass, with its sign', 'mm'], ['J₁, J₂, kt', 'Moments of inertia of two rotors, stiffness of the shaft between them', 'kg·m², N·m/rad'],
    ['F₀', 'Size of the shaking force', 'N'], ['k₁, k₂', 'In a chain (nothing to the right of mass 2): k₁ = kA and k₂ = kc. For an absorber, k₂ is the spring under the small mass', 'N/m'], ['k₁₁, k₂₂', 'k₁₁ = kA + kc and k₂₂ = kc + kB', 'N/m'],
    ['r₁, r₂', 'Shape X₂/X₁ at the lower and at the higher frequency', '—'], ['A₁, A₂', 'Share of each way of swinging in a free motion, at mass 1', 'mm'], ['Δ', 'The determinant, (k₁₁ − m₁ω²)(k₂₂ − m₂ω²) − kc²', '(N/m)²'],
    ['μ', 'Absorber mass ÷ machine mass', '—'], ['β', 'A new natural frequency ÷ the tuned frequency', '—'],
  ],
  concepts: [
    { id: 'equations', title: 'Two masses, two equations', gist: 'Each mass gets its own equation, and the middle spring appears in both.', figure: 'pair',
      check: { task: 'Mass 2 is held still. Which springs pull on mass 1?', options: ['Only the left spring.', 'The left and the middle spring.', 'All three springs.'], answer: 1,
        replies: ['The middle spring still touches mass 1 and pulls it.', 'Right. Mass 1 behaves as if it were on kA + kc.', 'The right spring touches mass 2 only.'] },
      body: ['Now there are two masses, so we need two positions, x₁ and x₂. Both are measured from where each mass rests, and both are positive to the right. Each mass is pulled by the springs that touch it.',
        'Mass 1 is pulled back by the left spring (stretched by x₁) and pulled forward by the middle spring (stretched by x₂ − x₁). Mass 2 is pulled by the middle spring and by the right spring.'],
      equations: ['m₁ x₁″ + (kA + kc) x₁ − kc x₂ = 0', 'm₂ x₂″ − kc x₁ + (kc + kB) x₂ = 0'] },
    { id: 'together', title: 'Together and opposite', gist: 'There are two special ways to swing, and each has its own rate.', figure: 'pair',
      check: { task: 'Why is the opposite way faster?', options: ['Because the masses move further.', 'Because the middle spring is stretched and pushes too.', 'Because the masses are lighter.'], answer: 1,
        replies: ['The size of the swing does not change the rate.', 'Right.', 'The masses are the same in both.'] },
      body: [`Take two ${PRESET.mass1Kg} kg masses, end springs of ${PRESET.springLeftNPerM} N/m and a middle spring of ${PRESET.springMiddleNPerM} N/m. We call this the preset pair.`,
        `Start both masses the same way. They swing together at ${together}. The middle spring is never stretched.`,
        `Start them opposite ways. They swing at ${opposite}. Now the middle spring works too, so they swing faster.`,
        'These are the two natural frequencies of the preset pair. Each of these two special ways of swinging is called a mode: both masses move at one rate and pass their rest places together.'] },
    { id: 'frequency', title: 'The frequency equation', gist: 'Ask when both equations can be satisfied by a motion that is not zero.', figure: 'roots',
      check: { task: 'A pair of joined masses has how many natural frequencies?', options: ['One for each spring.', 'Two, one for each mass, but not equal to each mass’s own rate.', 'Only one, the average.'], answer: 1,
        replies: ['The count follows the masses, not the springs.', 'Right.', 'The determinant gives two roots.'] },
      body: ['Put x = X cos ωt into the two equations. You get two equations in X₁ and X₂. X₁ = 0 and X₂ = 0 always fit, which means no motion. Any other answer is possible only when the determinant is zero. That gives one equation in ω², with two roots.',
        `For the preset pair the equation is ${a}ω⁴ − ${space(-b)}ω² + ${space(c)} = 0, so ω² = ${fixed(pair.modes[0].naturalFrequencySquared, 0)} or ${fixed(pair.modes[1].naturalFrequencySquared, 0)}.`,
        `Hold one mass and the other swings on its two springs at ${sig3(held)} rad/s. The joined pair does not have that frequency. It has ${fixed(w1, 1)} and ${fixed(w2, 1)} rad/s.`],
      equations: ['(k₁₁ − m₁ω²) X₁ − kc X₂ = 0 and −kc X₁ + (k₂₂ − m₂ω²) X₂ = 0', 'm₁ m₂ ω⁴ − (m₁ k₂₂ + m₂ k₁₁) ω² + (k₁₁ k₂₂ − kc²) = 0'] },
    { id: 'shape', title: 'Shape and the still point', gist: 'Each frequency has a shape: how far mass 2 moves for every millimetre of mass 1.', figure: 'shapes',
      check: { task: 'A shaft carries a light rotor and a heavy one. Where is the still point?', options: ['Nearer the light rotor.', 'Nearer the heavy rotor.', 'Exactly in the middle.'], answer: 1,
        replies: ['The light rotor moves most, so the still point is far from it.', 'Right. The heavy rotor hardly moves.', 'Only when the two rotors are equal.'] },
      body: ['The shape is the ratio X₂/X₁. A plus sign means the masses move in step. A minus sign means they move opposite ways. The shape fixes only the ratio. It does not say how far they swing.',
        'In the opposite way one point of the middle spring does not move at all. It is called the node. It is 1/(1 − X₂/X₁) of the way from mass 1.',
        'Call the rotors on a shaft rotor 1, with moment of inertia J₁, and rotor 2, with J₂. Two rotors on a shaft that can turn freely have one frequency of zero: both just turn together. That is not a vibration. The other is a real vibration, and its node is nearer the heavier rotor, at J₂/(J₁ + J₂) of the shaft from rotor 1.'],
      equations: ['X₂/X₁ = (k₁₁ − m₁ ω²)/kc', 'Two rotors: ω² = kt (J₁ + J₂)/(J₁ J₂), θ₂/θ₁ = −J₁/J₂'] },
    { id: 'mix', title: 'Any free motion is a mix', gist: 'Pull one mass and let go: you get a mix of the two ways, not one of them.', figure: 'parts',
      check: { task: 'You pull only mass 1 and hold mass 2 still, then release both. Does mass 2 stay still?', options: ['Yes, it started still.', 'No, it starts to swing.', 'Only if mass 2 is heavier.'], answer: 1,
        replies: ['The middle spring pulls it at once.', 'Right.', 'It moves for any masses while the middle spring joins them.'] },
      body: ['The motion is x₁ = A₁ cos ω₁t + A₂ cos ω₂t, and x₂ is the same with each part multiplied by its own shape. The shares A₁ and A₂ come from how you start.',
        'Start in one pure shape and that shape is kept for ever. Start any other way and both parts are present.'],
      equations: ['x₁(0) = A₁ + A₂ and x₂(0) = r₁ A₁ + r₂ A₂, where r₁ and r₂ are the two shapes'] },
    { id: 'passing', title: 'The swing passes across', gist: 'With equal sides, a pull on one mass passes wholly to the other and back.', figure: 'handover',
      check: { task: 'The middle spring is made weaker. Does the hand-over get faster or slower?', options: ['Faster.', 'Slower.', 'The same.'], answer: 1,
        replies: ['A weak spring passes the swing across slowly.', 'Right. The two frequencies come closer together.', 'The time is π ÷ (difference of the two frequencies), and that changes.'] },
      body: [`Take the preset pair, and pull mass 1 alone. After ${sig3(handOver)} s mass 1 is still and mass 2 is at the full pull. After twice that time the swing is back.`,
        `With a weak middle spring of ${WEAK_SPRING} N/m the two frequencies are close, ${fixed(speeds(weak)[0], 1)} and ${fixed(speeds(weak)[1], 1)} rad/s. The hand-over takes ten times as long, ${sig3(weakHandOver)} s.`,
        'This happens fully only when the two sides are equal. If they are not, the swing never passes across completely.'],
      equations: ['For equal sides, mass 1 is at zero at t = π/(ω₂ − ω₁)'] },
    { id: 'forcing', title: 'Shaking two masses', gist: 'A forced pair has two resonances, and between them a speed where mass 1 does not move.', figure: 'response',
      check: { task: 'When is mass 1 still while the force keeps pushing?', options: ['When the force is zero.', 'When the middle spring pushes back with the same force.', 'When the force is at a natural frequency.'], answer: 1,
        replies: ['The force goes on. Something must push back.', 'Right.', 'There the swing grows; it does not stop.'] },
      body: ['Push mass 1 with F₀ sin ωt. The pair now swings at the speed of the force. At each natural frequency there is no steady swing: with no damper it would grow without limit.',
        'Between the two resonances there is one speed at which mass 1 stands still. There the spring on mass 2 pushes on mass 1 exactly as hard as the force, the other way.'],
      equations: ['X₁ = F₀ (k₂₂ − m₂ω²)/Δ and X₂ = F₀ kc/Δ', 'Δ = (k₁₁ − m₁ω²)(k₂₂ − m₂ω²) − kc²', 'Mass 1 is still when k₂₂ − m₂ω² = 0'] },
    { id: 'absorber', title: 'The tuned absorber and what it costs', gist: 'A small mass tuned to the running speed holds the machine still at that one speed.', figure: 'speedline',
      check: { task: 'The machine speeds up a little. Will it stay still?', options: ['Yes, the absorber works at any speed.', 'No, it moves again.', 'It stops harder.'], answer: 1,
        replies: ['It was tuned to one speed only.', 'Right.', 'At one speed it is already still.'] },
      body: ['Fix a small mass on a spring to the machine. Choose them so that k₂/m₂ = ω² of the running speed. Now the small mass swings, F₀/k₂, and the machine stands still.',
        'Nothing is soaked up. At the tuned speed the machine does not move, so the force does no work on it. The small mass’s energy passes back and forth between its own spring and mass, and its spring pushes on the machine as hard as the force, the other way.',
        `There is a cost: the pair now has two resonances, one below and one above the running speed. For example, take a ${MACHINE.mass1Kg} kg machine on ${space(MACHINE.springLeftNPerM)} N/m, shaken at ${MACHINE.forcingRadPerS} rad/s, with a ${MACHINE.mass2Kg} kg absorber on a ${space(tuned.absorberStiffnessNPerM)} N/m spring. The machine runs at ${sig3(tunedRpm)} rev/min and the new resonances are at ${sig3(absorber.newNaturalFrequenciesRevPerMin[0])} and ${sig3(absorber.newNaturalFrequenciesRevPerMin[1])} rev/min. Away from the tuned speed the machine moves again.`,
        '“Stands still” means in the steady motion. Start from rest with no damping and the machine is not still.'],
      equations: ['For an absorber: mass 1 is the machine, kA its mounts, kc = k₂ the absorber spring, kB = 0', 'k₂ = m₂ ω² and X₂ = −F₀/k₂', 'Tuned to the machine’s own frequency, with μ = m₂/m₁: β² = 1 + μ/2 ∓ √(μ + μ²/4)'] },
  ],
  recap: {
    ideas: ['Two masses joined by springs have two natural frequencies, each with its own shape.', 'A small mass tuned to the running speed can hold a machine still at that one speed, and it brings a new resonance on each side.'],
    formulas: [
      ['Frequency equation', 'm₁ m₂ ω⁴ − (m₁ k₂₂ + m₂ k₁₁) ω² + (k₁₁ k₂₂ − kc²) = 0', 'k₁₁ = kA + kc, k₂₂ = kc + kB; no damping'], ['Shape', 'X₂/X₁ = (k₁₁ − m₁ ω²)/kc', 'each root'], ['Node', '1/(1 − X₂/X₁) of the middle spring from mass 1', 'opposite mode'],
      ['Two rotors', 'ω² = kt (J₁ + J₂)/(J₁ J₂); node at J₂/(J₁ + J₂) from rotor 1', 'shaft free to turn'], ['Free motion', 'x₁ = A₁ cos ω₁t + A₂ cos ω₂t; x₂ = r₁ A₁ cos ω₁t + r₂ A₂ cos ω₂t', 'starting from rest'], ['Tuned absorber', 'k₂/m₂ = ω²; swing of the absorber F₀/k₂; machine still', 'steady motion'],
    ],
    mistakes: [
      { wrong: 'Each mass has its own natural frequency.', right: 'The pair has two shared ones.' }, { wrong: 'The pair always swings in one of its modes.', right: 'A free motion is usually a mix.' }, { wrong: 'A mode shape gives the sizes of the swings.', right: 'It gives only their ratio.' },
      { wrong: 'An absorber soaks up the vibration.', right: 'It pushes back; nothing is lost.' }, { wrong: 'An absorber works at every speed.', right: 'Only at the tuned one.' },
    ],
    limits: 'There is no damping, so a start never dies away and the machine is still only in the steady motion. The springs and the shaft have no mass. There are two masses only. Nothing here says anything about stress, wear or safety.',
    recall: [
      { objective: 'LO1', prompt: 'When can the two equations of motion be satisfied by a motion that is not zero?', answer: 'Only when the determinant is zero, which gives two natural frequencies.' },
      { objective: 'LO2', prompt: 'What does a minus sign in the shape mean?', answer: 'The masses move opposite ways, and one point of the middle spring stays still.' },
      { objective: 'LO3', prompt: 'Why does pulling only one mass set both swinging?', answer: 'The start is a mix of both modes, and the two parts drift apart in time.' },
      { objective: 'LO4', prompt: 'What does a tuned absorber cost?', answer: 'It works at one speed only, and it brings a new resonance on each side of it.' },
    ],
  },
};

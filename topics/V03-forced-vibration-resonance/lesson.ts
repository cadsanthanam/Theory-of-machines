// V03 reading content: Overview, Concepts and Recap. The wording is draft/content.md, in plain English for a second-year student; it has had
// no faculty review. Numbers in the examples come from model.ts and are checked against draft/fixtures.json by tests/content.test.ts.
import type { LessonData } from '../../src/shared/gears/lesson';
import { HEAVIER_C, RIG, fig, growth, response, sig, solved, steady, withCase } from './view';

const rig = solved(RIG), atW = (w: number) => response(withCase({ forcingRadPerS: w }));
const x0 = sig(1000 * rig.slowPushDisplacementM), atMatch = atW(20);
const [slow, fast] = [atW(5), atW(60)];
const peakW = sig(rig.peakFrequencyRadPerS!), peakMm = sig(1000 * rig.peakAmplitudeM!), dampedW = sig(rig.dampedFrequencyRadPerS!);
const halfDamped = sig(response(withCase({ dampingNsPerM: 5 })).factor);
const startTime = sig(rig.startDiedAwayTimeS!.valueSI!), quick = sig(rig.startDiedAwayShortFormS!);
const grow = sig(growth()), after3 = sig(3 * growth());
const heavier = steady(withCase({ dampingNsPerM: HEAVIER_C }));

export const lesson: LessonData = {
  topicId: 'V03',
  overview: {
    question: 'At what rate does a small push make a large swing?',
    paragraphs: [
      'A small force pushes steadily, again and again. At what rate does the swing become large, and does the mass keep in step with the force?',
      'Some machines shake their own frame badly at one speed, and run smoothly above and below it. The push that shakes them is small. It is the timing that matters.',
      'You will find how far the mass swings and how far behind the force it is, describe the response curve for slow, matching and fast forcing, find where the swing is largest and when there is no peak at all, and tell the starting motion from the steady motion.',
    ],
    guess: `A force of 20 N pushes the mass to and fro. You will choose how fast it repeats. Will the swing be largest when the force repeats very slowly, very fast, or somewhere between?`,
    guessNote: 'Write your guess down. The experiment will show you.',
    figure: 'rig', figureTitle: 'The same rig, now with a force that repeats',
    prior: [
      { to: '/lab/V01/concepts', label: 'Free undamped vibration', text: `There the mass and spring swung at their own rate, ωn = ${sig(rig.naturalFrequencyRadPerS)} rad/s for this rig.` },
      { to: '/lab/V02/concepts', label: 'Free damped vibration', text: 'There the same mass, spring and damper swung and died away. Now a force pushes the mass to and fro, again and again, at a rate you choose.' },
    ],
  },
  scope: 'The force here keeps the same size at every speed. The damper pushes back with a force that grows exactly with speed, and there is no dry friction. A real out-of-balance machine pushes harder when it turns faster; that is not this lesson. The numbers belong to this ideal model; they are not measurements. Draft content, faculty review pending.',
  symbols: [
    ['m, k, c', 'mass of the block, stiffness of the spring, damping coefficient', 'kg, N/m, N·s/m'], ['F₀', 'size of the force', 'N'],
    ['ω', 'how fast the force repeats, as an angle each second', 'rad/s (Hz = ω/2π)'], ['ωn', 'natural angular frequency, with no damper and no force', 'rad/s'],
    ['cc', 'critical damping coefficient 2√(k m)', 'N·s/m'], ['ωd', 'damped angular frequency of a free swing', 'rad/s'], ['r', 'frequency ratio ω/ωn', 'none'], ['ζ (zeta)', 'damping ratio c/cc', 'none'],
    ['X₀', 'slow-push displacement F₀/k: how far the force would move the mass if applied slowly and held', 'm (shown in mm)'],
    ['X', 'size of the steady swing, from rest to the far end', 'm (shown in mm)'], ['MF', 'magnification factor X/X₀', 'none'], ['φ (phi)', 'lag: how far the displacement comes behind the force', 'degrees or rad'],
  ],
  concepts: [
    { id: 'force', title: 'A force that repeats', figure: 'force', gist: 'The force pushes right, then left, then right again, over and over.',
      body: [`We write it F(t) = F₀ sin ωt. F₀ is its size. The rig is the one of Free damped vibration, 2.50 kg on 1000 N/m with its 10 N·s/m damper (ζ = ${sig(rig.dampingRatio)}), and here F₀ is 20 N. ω says how fast it repeats, in rad/s; one push and one pull take 2π/ω seconds. Push slowly and hold, and 20 N moves the mass ${x0} mm. We call that the slow-push displacement, X₀ = F₀/k. Everything else in this lesson is compared with it.`],
      equations: ['F(t) = F₀ sin ωt', 'X₀ = F₀/k'],
      check: { task: 'If the same force repeats twice as fast, is its size different?', options: ['Yes, it is twice as large.', 'No, only the timing changes.'], answer: 1,
        replies: ['Not quite. Only how often it changes direction is different. Its size is still F₀.', 'Right. F₀ is the size; ω is how fast it repeats.'] } },
    { id: 'slow', title: 'Slow forcing: the spring does the work', figure: 'slow', gist: 'When the force repeats slowly, the spring alone resists it and the mass moves with the force.',
      body: [`The mass has time to follow. Its swing is close to X₀: ${sig(slow.mm)} mm at 5 rad/s, only ${fig(slow.lagDeg, 0)}° behind the force. Very slow forcing gives almost exactly X₀. (At ω = 0 the formula F₀ sin ωt gives no force at all, so X₀ is the value the swing comes close to, not one the rig reaches.)`],
      check: { task: 'Forcing very slowly, about how far will 20 N move this mass?', options: ['About 20 mm.', 'Much more than 20 mm.', 'Not at all.'], answer: 0,
        replies: ['Right. That is the slow-push displacement X₀ = F₀/k.', 'Not quite. Slow forcing does not build up a large swing.', 'Not quite. The spring still stretches under the force.'] } },
    { id: 'fast', title: 'Fast forcing: the mass cannot keep up', figure: 'fast', gist: 'When the force repeats fast, the mass swings very little and moves opposite to the force.',
      body: [`The mass has no time to follow. At 60 rad/s the swing is only ${sig(fast.mm)} mm and it comes ${fig(fast.lagDeg, 0)}° behind the force, almost half a cycle: when the force pushes right, the mass is left of the middle.`],
      check: { task: 'Forcing very fast, will the mass move with the force or against it?', options: ['With it.', 'Against it.'], answer: 1,
        replies: ['Not quite. That is slow forcing.', 'Right. Far above the natural frequency the lag is close to 180°.'] } },
    { id: 'near', title: 'Forcing near the natural frequency', figure: 'curve', gist: 'Near the mass’s own rate, a small force can make a large swing, and only the damper holds it back.',
      body: [
        `The rig’s natural frequency is ωn = √(k/m) = ${sig(rig.naturalFrequencyRadPerS)} rad/s. At that rate the spring and the mass’s own inertia cancel each other, and only the damper resists the force. At 20 rad/s the swing is ${sig(atMatch.mm)} mm, five times the slow push. With half the damping it would be ${halfDamped === '10.0' ? 'ten' : halfDamped} times.`,
        'Forcing at r = 1 is called resonance.',
      ],
      check: { task: 'If the damper were removed, how big would the swing at 20 rad/s become?', options: ['200 mm and then stay there.', 'It would keep growing.', 'Infinite straight away.'], answer: 1,
        replies: ['Not quite. With no damper there is no steady size at all.', 'Right. It grows and grows; it is never infinite at any one moment.', 'Not quite. It starts from rest and grows with time.'] } },
    { id: 'magnification', title: 'The magnification factor and the peak', figure: 'peaks', gist: 'The magnification factor says how many times larger the swing is than the slow push.',
      body: [
        'MF = X/X₀, with r = ω/ωn. The spring and the mass’s inertia together give a part in step with the motion, 1 − r², which is zero at r = 1. The damper gives a part a quarter of a cycle apart from it, 2ζr. Two parts a quarter cycle apart add like the two sides of a right angle, so the force needed for each millimetre of swing goes with the square root of the sum of their squares, and the swing goes with one over it.',
        `The largest swing is not exactly at the natural frequency. It is a little below, at r = √(1 − 2ζ²), where MF = 1/(2ζ√(1 − ζ²)). For the rig that is ${peakW} rad/s and ${peakMm} mm, against ${sig(atMatch.mm)} mm at ${sig(rig.naturalFrequencyRadPerS)} rad/s. The damped frequency of a free swing, ${dampedW} rad/s, is a third, different value. So there are three frequencies to keep apart: the peak, the damped frequency and the natural frequency.`,
        'With ζ of 0.707 or more there is no peak at all: the swing is largest for the slowest forcing and only gets smaller as the force repeats faster. A force twice as large doubles every swing but does not move the peak.',
        'If you measure the swing with the force at exactly the natural frequency, then ζ = 1/(2 MF), with no approximation.',
        `With a damper of ${HEAVIER_C} N·s/m the peak is lower, ${sig(1000 * heavier.peakAmplitudeM!)} mm, and sits at ${sig(heavier.peakFrequencyRadPerS!)} rad/s.`,
      ],
      equations: ['MF = X/X₀ = 1/√((1 − r²)² + (2ζr)²), with r = ω/ωn'],
      check: { task: 'With more damping, does the peak move to a higher or a lower forcing speed?', options: ['Higher.', 'Lower.'], answer: 1,
        replies: ['Not quite. The peak is at r = √(1 − 2ζ²), which gets smaller as ζ grows.', 'Right. It moves below the natural frequency, and above ζ = 0.707 it disappears.'] } },
    { id: 'lag', title: 'The lag', figure: 'phase', gist: 'The mass reaches its far end a little after the force reaches its largest. That delay is the lag.',
      body: [
        'The lag is the angle of the same right triangle, with sides 1 − r² and 2ζr. When r is above 1, 1 − r² is negative and the calculator gives a negative angle: add 180°. At r = 1, φ = 90°.',
        'Below the natural frequency the lag is less than 90°. Above it, more than 90°. At r = 1 it is exactly 90°, a quarter of a cycle, for any damper.',
      ],
      equations: ['φ = tan⁻¹(2ζr/(1 − r²)), between 0° and 180°'],
      check: { task: 'At the matching speed, when the force is at its largest, where is the mass?', options: ['At the far end.', 'At the middle, moving fastest.', 'At the far end on the other side.'], answer: 1,
        replies: ['Not quite. That would be no lag at all.', 'Right. It is a quarter of a cycle behind.', 'Not quite. That is a half cycle behind, which is far above the natural frequency.'] } },
    { id: 'start', title: 'The start dies away', figure: 'start', gist: 'After the force is switched on, the motion is the steady swing plus a free swing that dies away.',
      body: [
        'When the force starts, the mass is not yet moving as it will in the end. The extra part is a free damped swing, like those in Free damped vibration. It shrinks as e^(−ζωn t). What is left is the steady swing, which does not depend on how the motion started.',
        `On the rig, forced at 20 rad/s from rest, the start part has died away (within 5 % of the steady swing for good) after ${startTime} s. A quick estimate, ln(20)/(ζωn), gives ${quick} s. This estimate is meant for a start from rest at the matching speed.`,
      ],
      check: { task: 'Started by pulling the mass 30 mm aside instead of from rest, will the steady swing be larger?', options: ['Yes.', 'No.'], answer: 1,
        replies: ['Not quite. The pull changes only the part that dies away.', 'Right. The steady swing comes from the mass, spring, damper, force and forcing speed only.'] } },
    { id: 'growing', title: 'No damper: a swing that grows', figure: 'growing', gist: 'With no damper, forced at exactly its own frequency, the mass has no steady swing.',
      body: [`The swing grows by X₀ ωn/2 every second: ${grow} mm each second on the rig. It is never infinite at any one moment. It just never stops growing, until something breaks or stops it.`],
      equations: ['from rest, x = (X₀/2)(sin ωn t − ωn t cos ωn t)'],
      check: { task: 'After 3 s with no damper, is the swing infinite, or a number of millimetres?', options: ['Infinite.', 'A number of millimetres.'], answer: 1,
        replies: [`Not quite. It is a number of millimetres, about ${after3} mm, and still growing.`, 'Right. It is finite at every moment, and it keeps growing.'] } },
  ],
  recap: {
    ideas: [
      'Forced near its own frequency, a system swings far more than the force would move it slowly, and only the damping limits the swing. Well below that frequency the mass keeps nearly in step with the force; at it, the mass is a quarter of a cycle behind; well above it, the mass moves nearly opposite.',
      'The slow push X₀ = F₀/k is the yardstick: MF says how many times larger the swing is.',
      'At r = 1 the lag is 90° for any damper, and MF = 1/(2ζ).',
      'The largest swing is a little below the natural frequency; with ζ of 0.707 or more there is no peak.',
      'Every start dies away; the steady swing does not depend on it.',
      'With no damper at r = 1 the swing grows without limit, but is never infinite.',
    ],
    formulas: [
      ['Frequency ratio, slow push', 'r = ω/ωn; X₀ = F₀/k', 'force F₀ sin ωt'],
      ['Magnification factor', 'MF = X/X₀ = 1/√((1 − r²)² + (2ζr)²)', 'steady motion'],
      ['Lag', 'φ = tan⁻¹(2ζr/(1 − r²)), 0° to 180°; add 180° to a negative angle; 90° at r = 1', 'steady motion'],
      ['Peak', 'r = √(1 − 2ζ²); MF = 1/(2ζ√(1 − ζ²))', 'ζ < 0.707; no peak above'],
      ['At the natural frequency', 'MF = 1/(2ζ)', 'r = 1 exactly'],
      ['Start dies away', 't ≈ ln(20)/(ζωn) to 5 %', 'from rest at r = 1'],
      ['No damper at r = 1', 'swing grows by X₀ ωn/2 each second', 'c = 0'],
    ],
    mistakes: [
      { wrong: 'At resonance the swing is infinite.', right: 'With damping it is finite; with none it grows with time.' },
      { wrong: 'The largest swing is exactly at the natural frequency.', right: 'It is a little below, more so with more damping.' },
      { wrong: 'The mass always moves the way the force pushes.', right: 'Above the natural frequency it lags by more than 90°.' },
      { wrong: 'A larger force moves the resonance.', right: 'It makes every swing larger but does not move the peak.' },
      { wrong: 'The steady swing depends on how you started.', right: 'The start dies away.' },
    ],
    limits: 'The force here has the same size at every speed, the damper is ideal, and the swings are small. Nothing here says anything about comfort, wear or safety.',
    recall: [
      { objective: 'LO1', prompt: 'X₀ is 20 mm and MF is 5. How large is the swing?', answer: '100 mm.' },
      { objective: 'LO2', prompt: 'Far above the natural frequency, what is the lag near?', answer: '180°.' },
      { objective: 'LO3', prompt: 'ζ = 0.8: which forcing speed gives the largest swing?', answer: 'The slowest; there is no peak.' },
      { objective: 'LO4', prompt: 'Does the steady swing depend on how the motion started?', answer: 'No.' },
    ],
  },
};

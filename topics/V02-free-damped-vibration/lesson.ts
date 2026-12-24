// V02 reading content: Overview, Concepts and Recap. The wording is draft/content.md, in plain English for a second-year student; it has had no
// faculty review. Numbers in the examples come from model.ts and are checked against draft/fixtures.json by tests/content.test.ts.
import type { LessonData } from '../../src/shared/gears/lesson';
import { decrementFromTops } from './model';
import { DAMPERS, MEASURE_C, RIG, at, bandTime, falls, sig, solved, tops, withDamper } from './view';

const light = solved(RIG), crit = solved(withDamper(DAMPERS.critical)), measure = solved(withDamper(MEASURE_C)), half = solved(withDamper(50));
const height = tops(RIG).slice(0, 4).map((t) => sig(1000 * t.displacementM)), [fall1, fall2, fall3] = falls(RIG).map(sig);
const ratio = sig(light.nextTopFraction!), cc = sig(light.criticalDampingNsPerM);
const [tLight, tCritical, tHeavy] = [DAMPERS.light, DAMPERS.critical, DAMPERS.heavy].map((c) => sig(bandTime(withDamper(c))));
const undampedTd = sig((2 * Math.PI) / light.naturalFrequencyRadPerS), lightTd = sig(light.dampedPeriodS!);
const lower = (zeta: number) => 100 * (1 - Math.sqrt(1 - zeta * zeta));
const short = decrementFromTops({ firstTopM: 0.02, laterTopM: at(withDamper(MEASURE_C), measure.dampedPeriodS!).displacement, cycles: 1 }).data!;

export const lesson: LessonData = {
  topicId: 'V02',
  overview: {
    question: 'How much damping stops the mass soonest?',
    paragraphs: [
      'The pointer of a spring scale has to settle quickly, or you cannot read it. A door must close without banging back and forth. A car’s shock absorber stops the body bouncing after a bump. In each case something takes the energy out of the motion, and the question is how strongly it should do it.',
      'You will find the critical damping coefficient and the damping ratio, work out the damping of a real system from two tops of its trace, say how high each top will be, and compare how a light, a critical and a heavy damper bring the mass back to rest.',
    ],
    guess: 'You will try three dampers: a light one, a heavy one and one in between, called the critical damper. Which do you think brings the mass back to rest soonest?',
    guessNote: 'Write your guess down. The experiment will show you.',
    figure: 'rig', figureTitle: 'The same mass and spring, now with a damper',
    prior: [{ to: '/lab/V01/concepts', label: 'Free undamped vibration', text: `There the mass swung for ever, ${undampedTd} s a swing. Here a damper is added: the same mass, the same spring, and something that slows the motion.` }],
  },
  scope: 'The damper here pushes back with a force that grows exactly with speed. The spring has no mass, and there is no dry friction. Real damping can be different. The numbers belong to this ideal model; they are not measurements. Draft content, faculty review pending.',
  symbols: [
    ['m, k', 'mass of the block, stiffness of the spring', 'kg, N/m'], ['c', 'damping coefficient: the force for each metre per second', 'N·s/m'], ['cc', 'critical damping coefficient', 'N·s/m'],
    ['ζ (zeta)', 'damping ratio c/cc', 'none'], ['x, v', 'position and velocity, right positive', 'm (shown in mm), m/s'], ['x0, v0', 'where the block is and how fast it moves when let go', 'm, m/s'],
    ['ωn', 'natural angular frequency, with no damper', 'rad/s'], ['ωd', 'damped angular frequency', 'rad/s'], ['Td', 'damped period: the time between two tops on the same side', 's'],
    ['δ (delta)', 'logarithmic decrement', 'none'], ['x1, x2, …', 'heights of successive tops', 'm (shown in mm)'],
  ],
  concepts: [
    { id: 'damper', title: 'What a damper does', figure: 'force', gist: 'A damper pushes against the motion, and the faster the mass moves, the harder it pushes.',
      body: [
        'Think of a piston moving in oil. Push it slowly and it gives way easily. Push it quickly and it resists hard. The force of an ideal damper is c v, always pointing against the velocity: to the left while the block moves right, to the right while it moves left. When the block is still for an instant, the damper pushes with no force at all.',
        'Because the damper’s force always points against the motion, it takes energy out of the swing and turns it into heat. So the swing gets smaller.',
        'A negative value of c would push the mass along and make each swing bigger than the last. That is not a damper, so the lab does not allow it.',
      ],
      equations: ['damper force = −c v'],
      check: { task: 'Where in the swing does the damper push hardest?', options: ['At the ends of the swing.', 'At the centre.', 'It pushes equally hard everywhere.'], answer: 1,
        replies: ['Not quite. At the ends the block stops for an instant, so the damper pushes with no force.', 'Right. The block is fastest there, and the damper force grows with speed.', 'Not quite. The force is c v, so it follows the speed.'] } },
    { id: 'fraction', title: 'Light damping: each top a fixed fraction', figure: 'tops', gist: 'With a light damper the mass still swings, but each top is a fixed fraction of the one before.',
      body: [
        `Fit a light damper, ${DAMPERS.light} N·s/m, to the rig of 2.50 kg and 1000 N/m, pull it 20 mm and let go. The tops on the starting side are ${height[0]}, ${height[1]}, ${height[2]} and ${height[3]} mm. Each is ${ratio} of the one before.`,
        `Notice what is not the same: the fall in millimetres. From the first top to the second it falls ${fall1} mm; from the second to the third, ${fall2} mm; then ${fall3} mm. It is the fraction that stays fixed, not the number of millimetres.`,
      ],
      equations: [`each top = (top before) × ${ratio} for this rig`],
      check: { task: 'The first fall is about 9 mm. Will the next fall also be about 9 mm?', options: ['Yes, the same fall every time.', 'No, it will be smaller, about 5 mm.', 'No, it will be bigger.'], answer: 1,
        replies: ['Not quite. The next fall is only about 5 mm.', 'Right. Each top is a fixed fraction of the one before, so the falls get smaller too.', 'Not quite. The swing shrinks, so the falls shrink as well.'] } },
    { id: 'critical', title: 'Critical damping and the damping ratio', gist: 'There is one damper that only just stops the swinging. It is the critical damper.',
      body: [
        'A very light damper lets the mass swing many times. A very heavy damper lets it creep back with no swing. Between them is the critical damper, the smallest damper with no swing past the centre when the mass is let go from rest. Its coefficient is cc = 2√(k m).',
        'It depends on both the mass and the spring. A heavier mass on the same spring needs a bigger critical damper, and so does a stiffer spring.',
        `The damping ratio says how big your damper is compared with the critical one: ζ = c/cc. For the rig, cc = 2√(1000 × 2.5) = ${cc} N·s/m, so the ${DAMPERS.light} N·s/m damper has ζ = 0.1. Because ωn = √(k/m), the same critical damper can also be written cc = 2 m ωn.`,
      ],
      equations: ['cc = 2√(k m) = 2 m ωn', 'ζ = c/cc'],
      check: { task: 'You keep the spring and use a mass four times as heavy. What happens to the critical damper?', options: ['It stays the same.', 'It becomes twice as big, 200 N·s/m for this rig.', 'It becomes four times as big.'], answer: 1,
        replies: ['Not quite. cc depends on the mass as well as the spring.', 'Right. cc grows with √m.', 'Not quite. The mass is under a square root, so four times the mass gives twice the damper.'] } },
    { id: 'regimes', title: 'The three kinds of motion side by side', figure: 'three', gist: 'Below critical the mass swings and dies away. At critical or above it comes back without swinging, but above critical it comes back more slowly.',
      body: [
        'Under-damped (ζ < 1): the mass swings past the centre again and again, each swing smaller. Critically damped (ζ = 1): it comes back without a swing past the centre. Over-damped (ζ > 1): it also comes back without a swing, but the heavy damper slows it all the way in.',
        'Where the mass is: each formula below gives the position x at time t for a mass that starts at x0 with velocity v0. It is the one motion that obeys m x″ + c x′ + k x = 0 from that start. In the under-damped case the cosine and sine swing the mass and the exponential shrinks the swing. In the over-damped case two dying parts add up; the one with s1 dies more slowly.',
        `Time the three dampers on the rig, released from 20 mm. Measure how long until the mass stays within 1 mm of rest for good. The light damper (${DAMPERS.light} N·s/m) takes ${tLight} s, the critical damper (${DAMPERS.critical} N·s/m) takes ${tCritical} s, and the heavy damper (${DAMPERS.heavy} N·s/m) takes ${tHeavy} s.`,
        'Watch out: more damping is not always sooner. Above critical, more damping is slower.',
        'Watch out: critical damping does not mean the mass cannot cross the centre. If you throw it hard toward the centre it can cross once, though it does not swing back and forth.',
      ],
      equations: [
        'under-damped: x = e^(−ζωn t) [x0 cos ωd t + ((v0 + ζωn x0)/ωd) sin ωd t], ωd = ωn √(1 − ζ²)',
        'critically damped: x = [x0 + (v0 + ωn x0) t] e^(−ωn t)',
        'over-damped: x = C₁ e^(s1 t) + C₂ e^(s2 t)',
        's1 = −ωn (ζ − √(ζ² − 1)), s2 = −ωn (ζ + √(ζ² − 1))',
        'C₁ = (v0 − s2 x0)/(s1 − s2), C₂ = (s1 x0 − v0)/(s1 − s2)',
      ],
      check: { task: 'Will the heaviest damper bring the mass back soonest?', options: ['Yes, more damping stops it faster.', 'No, the critical damper is quicker than the heavy one.', 'All dampers take the same time.'], answer: 1,
        replies: ['Not quite. Beyond critical, the damper holds the mass back and the return is slower.', `Right. ${tCritical} s against ${tHeavy} s for this rig.`, 'Not quite. The three traces reach the 1 mm band at very different times.'] } },
    { id: 'frequency', title: 'The damped frequency, and how little it differs', figure: 'periods', gist: 'A damped mass swings a little more slowly, but for light damping the difference is very small.',
      body: [
        'With damping the angular frequency of the swing is ωd = ωn √(1 − ζ²), and the damped period is Td = 2π/ωd.',
        `For the rig with ζ = 0.1, ωd is ${sig(light.dampedFrequencyRadPerS!)} rad/s instead of ${sig(light.naturalFrequencyRadPerS)} rad/s, only ${sig(lower(light.dampingRatio))} % lower. One swing takes ${lightTd} s instead of ${undampedTd} s. The damper mostly changes how fast the swing dies, not how fast the mass swings. Only when ζ is large does the frequency drop much; at ζ = 0.5 it is ${sig(lower(half.dampingRatio))} % lower.`,
      ],
      equations: ['ωd = ωn √(1 − ζ²)', 'Td = 2π/ωd (for ζ < 1)'],
      check: { task: 'With a light damper (ζ = 0.1), does one swing take much longer, a little longer, or the same time as with no damper?', options: ['Much longer.', 'A little longer.', 'Exactly the same time.'], answer: 1,
        replies: ['Not quite. The change is about half of one per cent.', `Right. ${lightTd} s instead of ${undampedTd} s.`, 'Not quite. It is very close, but the damped swing is slightly longer.'] } },
    { id: 'decrement', title: 'The logarithmic decrement: damping from two tops', figure: 'two-tops', gist: 'Measure two tops on a trace, and you can work out the damping.',
      body: [
        'Since each top is the same fraction of the one before, the natural logarithm of the ratio of two successive tops is a fixed number. It is called the logarithmic decrement, δ = ln(x1/x2). If the two tops are n whole cycles apart, divide by n. From δ you get the damping ratio, ζ = δ/√(4π² + δ²).',
        `For light damping a short form is close: ζ ≈ δ/2π. For the rig with a ${MEASURE_C} N·s/m damper, the true value is ζ = ${sig(measure.dampingRatio)} and the short form gives ${sig(short.zetaShortForm!)}. When the damping is heavier, the short form is further out.`,
      ],
      equations: ['δ = (1/n) ln(x_i/x_(i+n))', 'ζ = δ/√(4π² + δ²)'],
      check: { task: 'You measure two tops two cycles apart. Is δ the log of their ratio, or half of it?', options: ['The log of their ratio.', 'Half of the log of their ratio.', 'Twice the log of their ratio.'], answer: 1,
        replies: ['Not quite. That is for two tops one cycle apart.', 'Right. δ = (1/2) ln(x1/x3).', 'Not quite. Each cycle shares the log, so you divide by 2.'] } },
    { id: 'no-tops', title: 'Where the decrement cannot be used', figure: 'no-tops', gist: 'The decrement needs two tops. With critical or heavier damping there are none to compare.',
      body: [
        `If ζ is 1 or more, the mass does not swing, so there is no second top and δ is not defined. The short form also gets worse as the damping grows: at ζ = 0.3 it is ${sig(100 * (1 / Math.sqrt(1 - 0.09) - 1))} % too high. For such damping use the exact formula, or measure the motion another way.`,
      ],
      check: { task: 'Could you measure the damping of the heavy damper (200 N·s/m) with two tops?', options: ['Yes, with more care.', 'No, there are no tops to compare.', 'Yes, with the short form.'], answer: 1,
        replies: ['Not quite. The mass never swings past the centre, so there is no second top.', 'Right. The decrement needs an under-damped motion.', 'Not quite. The short form also needs two tops.'] } },
  ],
  recap: {
    ideas: [
      'A damper pushes against the motion, harder when the mass moves faster, and takes energy out.',
      'cc = 2√(k m) is the damper that only just stops the swinging; ζ = c/cc compares yours with it.',
      'Under-damped: swings and dies away. Critical and over-damped: no swinging; over-damped is slower.',
      'Light damping changes the period very little.',
      'Two tops give the decrement δ, and δ gives ζ.',
      'With light damping each swing is a fixed fraction of the one before. Critical damping returns the mass to rest soonest without a swing; more damping than that is slower.',
      'A damper a little below critical can get within a small band sooner, by swinging past the centre by less than the band.',
    ],
    formulas: [
      ['Critical damping, damping ratio', `cc = 2√(k m) = 2 m ωn; ζ = c/cc (${sig(crit.dampingRatio)} at critical damping)`, 'viscous damper'],
      ['Kinds of motion', 'ζ < 1 under-damped; ζ = 1 critical; ζ > 1 over-damped', '—'],
      ['Damped frequency and period', 'ωd = ωn √(1 − ζ²); Td = 2π/ωd', 'ζ < 1'],
      ['Logarithmic decrement', 'δ = (1/n) ln(x_i/x_(i+n)) = 2πζ/√(1 − ζ²); ζ = δ/√(4π² + δ²)', 'two tops on the same side, n cycles apart; ζ < 1'],
      ['Short form', 'δ ≈ 2πζ', 'within 1 % up to ζ = 0.14'],
      ['Tops after release at rest', 'x0 e^(−nδ) at t = n Td, for the top n whole cycles after release', 'ζ < 1'],
      ['Under-damped motion', 'x = e^(−ζωn t) [x0 cos ωd t + ((v0 + ζωn x0)/ωd) sin ωd t]', 'ζ < 1'],
      ['Critically damped', 'x = [x0 + (v0 + ωn x0) t] e^(−ωn t)', 'ζ = 1'],
      ['Over-damped motion', 'x = C₁ e^(s1 t) + C₂ e^(s2 t); s1, s2 = −ωn (ζ ∓ √(ζ² − 1)); C₁ = (v0 − s2 x0)/(s1 − s2); C₂ = (s1 x0 − v0)/(s1 − s2)', 'ζ > 1'],
    ],
    mistakes: [
      { wrong: 'More damping always brings the mass to rest sooner.', right: 'Above critical, more damping is slower.' },
      { wrong: 'Each swing is smaller by the same number of millimetres.', right: 'It is a fixed fraction of the one before.' },
      { wrong: 'Damping changes the frequency a great deal.', right: 'For light damping it changes very little.' },
      { wrong: 'The decrement works for any damping.', right: 'It needs two tops, so the mass must swing.' },
      { wrong: 'Critical damping means the mass does not move.', right: 'It moves back; it does not swing past the centre when let go.' },
    ],
    limits: 'The damper force here grows exactly with speed. Real damping can be dry friction or can change with the size of the swing. Nothing here says anything about comfort, wear or safety.',
    recall: [
      { objective: 'LO1', prompt: 'A 2.5 kg mass on 1000 N/m: what damper makes it critically damped?', answer: `cc = 2√(k m) = ${cc} N·s/m.` },
      { objective: 'LO2', prompt: 'Two successive tops are in the ratio 2 to 1. What is δ?', answer: 'ln 2.' },
      { objective: 'LO3', prompt: `Each top is ${ratio} of the last. Do the millimetres lost stay the same?`, answer: 'No, only the fraction.' },
      { objective: 'LO4', prompt: 'Which is slower to return: critical damping or twice critical?', answer: 'Twice critical.' },
    ],
  },
};

// V01 reading content: Overview, Concepts and Recap. The wording is draft/content.md, in plain English for a second-year student; it has had no
// faculty review. Numbers in the examples come from model.ts and are checked against draft/fixtures.json by tests/content.test.ts.
import type { LessonData } from '../../src/shared/gears/lesson';
import { run, when } from './content';
import { naturalFrequency, runAwayDoublingTime, speedAtPosition, GRAVITY_M_S2 } from './model';
import { PUSHED, RIG, fig, sig, solved as of, whatIfCase } from './view';

const rig = of(RIG), pushed = of(PUSHED), w = rig.naturalFrequencyRadPerS, X = rig.amplitude, k = RIG.stiffnessNPerM, m = RIG.massKg;
const runAway = runAwayDoublingTime({ massKg: m, stiffnessNPerM: -k }).data!.doublingTimeS!;
const sink = run({ variant: 'translational', ...RIG }).staticDeflectionIfHungM!;
const equal = X / Math.SQRT2, centre = speedAtPosition(w, X, 0);
const quarterShare = when({ variant: 'translational', ...RIG }, rig.naturalPeriodS / 8);
const force = (xM: number) => fig(k * xM, 0);

export const lesson: LessonData = {
  topicId: 'V01',
  overview: {
    question: 'Pull a mass on a spring a little, or pull it a lot, and let go. Which takes longer to come back?',
    paragraphs: [
      'A machine standing on spring mounts bounces at a rate of its own when something bumps it. A car body does the same on its springs, and so does a gauge needle on its hair spring. In this topic you meet the simplest case: one block on one spring, with nothing to slow it down.',
      'To understand the bounce you need three answers. How long does one swing take? How far does the block go? Where is it fastest?',
    ],
    guess: 'You will pull the block 10 mm and let go, then pull it 30 mm and let go. Will the bigger pull take longer to come back, less time, or the same time?',
    guessNote: 'Write your guess down. The experiment will show you.',
    figure: 'rig', figureTitle: 'A block on a spring',
    prior: [{ to: '/lab/M01/concepts', label: 'Links, joints and constrained motion', text: 'A block on a straight guide needs one number to say where it is. Here that number is x, how far the block is from its rest position.' }],
  },
  scope: 'This topic uses an ideal spring: it has no mass, and its force grows exactly with its stretch. There is no friction, no air and no damper, so once the block is let go it swings for ever. Real machines slow down; the next topic, Free damped vibration, adds that. The numbers here belong to this ideal model. They are not measurements. Draft content, faculty review pending.',
  symbols: [
    ['m', 'mass of the block', 'kg'], ['k', 'stiffness of the spring: the force for each metre of stretch', 'N/m'], ['x', 'how far the block is from its rest position, right (or up) positive', 'm (shown in mm)'],
    ['v', 'velocity of the block, positive to the right', 'm/s'], ['x0, v0', 'where the block is and how fast it moves when the clock starts', 'm, m/s'], ['ωn', 'natural angular frequency', 'rad/s'],
    ['fn', 'natural frequency: swings in one second', 'Hz'], ['Tn', 'natural period: the time of one swing, out and back', 's'], ['X', 'amplitude: the largest distance from rest', 'm (shown in mm)'],
    ['E', 'total energy of the swing', 'J'], ['δst', 'static deflection: how far the block sinks when it is hung on the spring', 'm (shown in mm)'], ['g', `standard gravity, ${GRAVITY_M_S2} m/s²`, 'm/s²'],
    ['J', 'moment of inertia of a disc about its shaft', 'kg·m²'], ['kt', 'torsional stiffness of a shaft: the torque for each radian of twist', 'N·m/rad'],
    ['θ', 'twist angle of the disc, counter-clockwise positive', 'rad (shown in degrees)'], ['G, d, L', 'shear modulus, diameter and length of a solid round shaft', 'Pa, m, m'],
  ],
  concepts: [
    { id: 'pull', title: 'What pulls the mass back', figure: 'pull-back', gist: 'When you pull the block to one side, the spring pulls it back toward its rest position. Pull twice as far and the spring pulls twice as hard.',
      check: { task: 'If you pull the block 30 mm instead of 20 mm, how hard does the spring pull?', options: [`${force(0.02)} N, the same as before.`, `${force(0.03)} N.`, '45 N.'], answer: 1,
        replies: ['Not quite. The spring pulls harder the further it is stretched.', `Right. ${k} N/m × 0.030 m = ${force(0.03)} N, toward the wall.`, 'Not quite. The force grows in step with the stretch, not faster: 1.5 times the pull gives 1.5 times the force.'] },
      body: [`The rest position is where the spring is neither stretched nor squashed, so it pushes nothing. Pull the block 20 mm to the right and the spring is stretched by 20 mm. A spring of ${k} N/m then pulls with ${k} × 0.020 = ${force(0.02)} N, toward the wall. Push the block 20 mm to the left and the spring is squashed; it pushes with ${force(0.02)} N, to the right. Either way the force points back toward the rest position.`,
        'We write this force as −k x. The minus sign says "back toward the centre": when x is positive the force is negative, and when x is negative the force is positive.'],
      equations: ['spring force = −k x'] },
    { id: 'period', title: 'One swing: period and frequency', figure: 'one-swing', gist: 'One swing, out and back, takes a time called the period, Tn. The number of swings in one second is the frequency, fn, in hertz (Hz).',
      check: { task: 'A block swings 3 times every second. How long is one swing?', options: ['3 s.', '0.333 s.', '0.0531 s.'], answer: 1,
        replies: ['Not quite. 3 is the number of swings in one second, the frequency.', 'Right. Tn = 1/fn = 1/3 s.', 'Not quite. That divides by 2π as well. The period is simply 1/fn.'] },
      body: ['Let the block go and it moves to the other side, stops for an instant, and comes back to where it started. That whole trip is one swing. Its time is the period Tn, in seconds. If one swing takes 0.25 s, the block makes 4 swings every second: its frequency is 4 Hz. So fn = 1/Tn.',
        `The formulas of vibration use a third way of saying the same thing: the angular frequency ωn, in radians per second. One swing is one full turn of 2π radians, so ωn = 2π fn. For the rig of this topic ωn is ${sig(w)} rad/s, which is ${sig(rig.naturalFrequencyHz)} Hz.`,
        `Watch out. √(k/m) gives ωn, in rad/s, not the frequency in hertz: fn = ωn/2π. A formula that needs ωn, such as the x = x0 cos ωn t of Concept 4, must not be given a value in Hz. Putting ${sig(rig.naturalFrequencyHz)} where ${sig(w)} belongs gives an answer more than six times too small.`],
      equations: ['fn = 1/Tn', 'ωn = 2π fn', 'Tn = 2π/ωn'] },
    { id: 'rate', title: 'Natural frequency, and why the pull is not in it', figure: 'pulls', gist: 'A stiffer spring makes the block swing faster. A heavier block swings slower. The size of the pull does not change the time of a swing.',
      check: { task: 'You hang four times the mass on the same spring. How long does one swing take now?', options: ['Four times as long.', 'Twice as long.', 'The same time.'], answer: 1,
        replies: ['Not quite. The period grows with the square root of the mass. √4 = 2.', 'Right. Tn = 2π √(m/k), and √4 = 2.', 'Not quite. The pull does not matter, but the mass does: a heavier block is slower to turn round.'] },
      body: ['Newton\'s second law for the block is m x″ = −k x: mass times acceleration equals the spring force. Rearranged, x″ = −(k/m) x. The acceleration is always toward the centre and grows with the distance from it. Motion of this kind repeats at the rate ωn = √(k/m).',
        'A stiffer spring (larger k) pulls harder for the same stretch, so the block is turned round sooner: faster swings. A heavier block (larger m) is harder to speed up and to stop: slower swings.',
        'Now the pull. Pull twice as far and the spring pulls twice as hard, so the block moves twice as fast at every stage. But it also has twice as far to go. The two cancel exactly, so one swing takes the same time. The size of the swing, X, does not appear anywhere in ωn or Tn.',
        `Because ωn grows with the square root of k/m, the changes are gentler than you might expect. Four times the mass makes each swing take twice as long, not four times as long: ${sig(of(whatIfCase('mass')).naturalPeriodS)} s instead of ${sig(rig.naturalPeriodS)} s. Four times the stiffness halves the time.`,
        `Outside the model. Two cases are not vibrations at all, and the lab refuses them. With no spring (k = 0), nothing pulls the block back: if it was moving it keeps moving at its starting speed, and if it was still it stays where it is. With a spring that pushes the block away (k less than zero), the push grows as the block moves off, so it runs away faster and faster. With the rig's numbers, a block let go 20 mm from the centre would double its distance in ${sig(runAway)} s. In both cases there is no swing and no period.`],
      equations: ['ωn = √(k/m)', 'Tn = 2π √(m/k)'],
      example: `The rig has m = ${fig(m, 2)} kg and k = ${k} N/m. ωn = √(${k}/${m}) = √${fig(k / m, 0)} = ${sig(w)} rad/s, so fn = ${fig(w, 0)}/2π = ${sig(rig.naturalFrequencyHz)} Hz and Tn = 2π/${fig(w, 0)} = ${sig(rig.naturalPeriodS)} s.` },
    { id: 'cosine', title: 'The motion as a cosine', figure: 'push', gist: 'Let go from rest and the block follows a cosine curve. Give it a push as well and it swings further.',
      check: { task: 'The block is pulled 12 mm and pushed outward. Will the swing be more or less than 12 mm?', options: ['More than 12 mm.', 'Exactly 12 mm.', 'Less than 12 mm.'], answer: 0,
        replies: ['Right. The push carries it past 12 mm before the spring turns it round.', 'Not quite. 12 mm would be the swing with no push.', 'Not quite. A push outward adds energy; it cannot make the swing smaller.'] },
      body: ['Pull the block to x0 and let go with no push. It starts at x0, moves to −x0 half a period later, and is back at x0 after one period. Its position is x = x0 cos ωn t, with ωn t in radians. At t = 0 the cosine is 1, so x = x0, as it must be.',
        'Now give it a push v0 at the same moment. The push adds a sine part. The sine part starts at zero, so the block still starts at x0, but now it is already moving. The two parts reach their peaks a quarter of a swing apart, so the swing is not their sum. Its size is X = √(x0² + (v0/ωn)²).',
        'The velocity of the block at any time follows from the same motion. At t = 0 it gives v = v0, as it must.',
        'Signs. Right is positive. A block left of rest has a negative x0. A push toward the left is a negative v0. Write the signs down before you put numbers in.'],
      equations: ['x = x0 cos ωn t + (v0/ωn) sin ωn t', 'v = −x0 ωn sin ωn t + v0 cos ωn t', 'X = √(x0² + (v0/ωn)²)'],
      example: `On the rig, pull ${fig(1000 * PUSHED.x0M, 0)} mm and push outward at ${PUSHED.v0MPerS} m/s. v0/ωn = ${PUSHED.v0MPerS}/${fig(w, 0)} = ${fig(PUSHED.v0MPerS / w, 3)} m = ${fig((1000 * PUSHED.v0MPerS) / w, 0)} mm, so X = √(12² + 16²) = ${sig(1000 * pushed.amplitude)} mm. The block first reaches +${fig(1000 * pushed.amplitude, 0)} mm at ${sig(pushed.firstPeakTimeS.valueSI!)} s, then swings with the same ${sig(pushed.naturalPeriodS)} s period.` },
    { id: 'energy', title: 'Where it is fastest, and the energy', figure: 'energy', gist: 'At the ends of the swing all the energy is in the spring. At the centre it is all in the moving block. The total stays the same.',
      check: { task: 'Where is the block fastest?', options: ['At the ends of the swing.', 'At the centre.', 'Half way between the centre and an end.'], answer: 1,
        replies: ['Not quite. At the ends it stops for an instant to turn round.', 'Right. There the spring holds no energy, so all of it is energy of motion.', 'Not quite. It is still speeding up there; it is fastest at the centre.'] },
      body: ['At each end of the swing the block stops for an instant. It has no energy of motion, but the spring is stretched (or squashed) by X and holds energy ½ k X². At the centre the spring is slack and holds nothing, so all the energy is in the moving block, ½ m v². That is where the block is fastest. In between, the energy is shared. With nothing to take energy away, the total never changes.',
        'This gives the speed anywhere without any time: |v| = ωn √(X² − x²). At the centre, x = 0, the speed is the greatest, ωn X. At the ends, x = ±X, it is zero.',
        'The shares are equal where ½ k x² is half the total, at x = X/√2, about 0.707 of the way out. Half way out is not where the energy is half and half: there the spring holds only a quarter of it.'],
      equations: ['E = ½ m v² + ½ k x² = ½ k X²', '|v| = ωn √(X² − x²)', 'greatest speed ωn X'],
      example: `On the rig released from ${fig(1000 * X, 0)} mm: E = ½ × ${k} × ${fig(X, 3)}² = ${sig(rig.totalEnergyJ)} J. At the centre the block moves at ${fig(w, 0)} × ${fig(X, 3)} = ${sig(centre)} m/s. At ${sig(1000 * equal)} mm from the centre each share is ${sig(quarterShare.springEnergyJ)} J.` },
    { id: 'hanging', title: 'The hanging mass and the static deflection', figure: 'hanging', gist: 'Hang the block on the spring and it settles lower. It swings about that new rest position at exactly the same rate.',
      check: { task: 'Will the hanging block swing faster, slower or at the same rate as the same block on the table?', options: ['Faster, because gravity helps pull it down.', 'Slower, because it has to lift its weight.', 'At the same rate.'], answer: 2,
        replies: ['Not quite. Gravity is the same at every point of the swing, so it only shifts the centre.', 'Not quite. At rest the spring already holds the weight; the swing about that point is unchanged.', 'Right. ωn = √(k/m) either way; gravity moves the rest position down by m g/k.'] },
      body: [`Hang the spring from a hook and the block below it. The block sinks until the spring holds its weight: k δst = m g. That sinking is the static deflection, δst = m g/k. For the rig it is ${fig(m, 1)} × ${GRAVITY_M_S2}/${k} = ${fig(sink, 4)} m, that is ${sig(1000 * sink)} mm.`,
        `Now measure x upward from this new rest position. Move the block up by x and the spring holds a little less, so the spring force minus the weight is −k x: the same law as on the table. So gravity only moves the rest position down; it does not change the swing. The rig swings at ${sig(w)} rad/s whether it lies on the table or hangs.`,
        'Since k/m = g/δst, the natural frequency can be found from the sinking alone: ωn = √(g/δst). You do not even need the mass. If the mounts behave like ideal springs, stretching in proportion to the load both at rest and while bouncing (steel coil springs nearly do, rubber mounts do not), then measure how far a machine sinks when it is lowered onto them, and you know how fast it will bounce.',
        `Watch out. δst must be in metres. Putting ${sig(1000 * sink)} (millimetres) into √(g/δst) gives a frequency about ${fig(w / naturalFrequency(GRAVITY_M_S2, 1000 * sink), 0)} times too small.`],
      equations: ['δst = m g/k', 'ωn = √(g/δst)'] },
    { id: 'disc', title: 'The same idea for a disc on a shaft', figure: 'disc', gist: 'A disc on the end of a shaft twists back and forth in the same way. Its inertia J plays the part of the mass, and the shaft\'s torsional stiffness kt the part of the spring.',
      check: { task: 'You replace the shaft by a thicker one of the same length. Does the disc twist back and forth faster or slower?', options: ['Faster.', 'Slower.', 'The same.'], answer: 0,
        replies: ['Right. A thicker shaft is much stiffer, so kt grows and ωn = √(kt/J) grows.', 'Not quite. The shaft has more material, but its stiffness is what matters, and it grows with d⁴.', 'Not quite. The diameter is in kt, so it changes the rate.'] },
      body: ['Fix one end of a shaft and put a disc on the other end. Twist the disc by an angle θ and the shaft twists back with a torque −kt θ. Newton\'s law for turning, J θ″ = −kt θ, has the same form as before. So everything you have learnt carries over: ωn = √(kt/J), θ = θ0 cos ωn t when it is let go at rest, and the energy is ½ kt θ² in the shaft plus ½ J (θ′)² in the disc.',
        'For a solid round shaft the torsional stiffness is kt = G π d⁴/(32 L), where G is the shear modulus of the material (about 80 GPa for steel), d the diameter and L the length. The group π d⁴/32 is called the polar second moment of area. It grows with the fourth power of the diameter: a shaft twice as thick is 16 times as stiff.',
        'Watch out. J here is the disc\'s moment of inertia, in kg·m². It is not the polar second moment of area of the shaft, which is in m⁴.'],
      equations: ['ωn = √(kt/J)', 'kt = G π d⁴/(32 L)'] },
  ],
  recap: {
    ideas: [
      'A mass on a spring swings at a rate set by the mass and the spring alone. A bigger pull gives a bigger swing in the same time.',
      'The spring always pulls the mass back toward its rest position, harder the further it is pulled.',
      'The time of one swing is the period Tn; the swings per second are the frequency fn; formulas use ωn = 2π fn in rad/s.',
      'ωn = √(k/m): stiffer is faster, heavier is slower, and the size of the pull does not matter.',
      'Released with a push, the mass swings further: X = √(x0² + (v0/ωn)²).',
      'The energy passes between the spring and the mass; the total stays ½ k X², and the mass is fastest at the centre.',
      'Hanging the mass moves its rest position down by δst = m g/k and nothing else, so ωn = √(g/δst).',
      'A disc on a shaft behaves the same way, with J for m and kt for k.',
    ],
    formulas: [
      ['Natural frequency', 'ωn = √(k/m); ωn = √(kt/J)', 'linear spring, no damping'], ['In cycles and time', 'fn = ωn/2π; Tn = 1/fn = 2π/ωn', 'ωn in rad/s'],
      ['From the static deflection', 'ωn = √(g/δst)', 'δst in metres'], ['Solid round shaft', 'kt = G π d⁴/(32 L)', 'elastic shaft'],
      ['Motion', 'x = x0 cos ωn t + (v0/ωn) sin ωn t; v = −x0 ωn sin ωn t + v0 cos ωn t; X = √(x0² + (v0/ωn)²)', 'ωn t in radians'],
      ['Energy', '½ m v² + ½ k x² = ½ k X²; greatest speed ωn X', 'no losses'],
    ],
    mistakes: [
      { wrong: 'A bigger pull takes longer to come back.', right: 'It takes the same time; it just swings further.' },
      { wrong: 'A heavier mass swings faster.', right: 'It swings slower; four times the mass doubles the period.' },
      { wrong: 'Gravity changes the frequency of a hanging mass.', right: 'It only moves the rest position down.' },
      { wrong: 'The mass is fastest at the ends.', right: 'It stops at the ends and is fastest at the centre.' },
      { wrong: '√(k/m) is the frequency in Hz.', right: 'It is ωn in rad/s; fn = ωn/2π.' },
    ],
    limits: 'The model has no damping, so it swings for ever; a real machine slows down. The spring has no mass and its force follows its stretch exactly. Nothing here says whether a part is strong enough or a ride is comfortable. Next topic: Free damped vibration, the same rig with a damper added, so the swing dies away.',
    recall: [
      { objective: 'LO1', prompt: 'How do you find the natural frequency of a machine from how far it sinks on its mounts?', answer: 'ωn = √(g/δst), with δst in metres; the mass is not needed.' },
      { objective: 'LO2', prompt: 'Why is the swing of a block that is pulled and pushed larger than the pull?', answer: 'The push gives it extra energy, so it travels further before the spring turns it round: X = √(x0² + (v0/ωn)²).' },
      { objective: 'LO3', prompt: 'What happens to the period when the mass is made four times as large?', answer: 'It doubles, because Tn grows with √m.' },
      { objective: 'LO4', prompt: 'Where on its swing does a block have equal energy in the spring and in its motion?', answer: 'At X/√2 from the centre, about 0.71 of the way out.' },
    ],
  },
};

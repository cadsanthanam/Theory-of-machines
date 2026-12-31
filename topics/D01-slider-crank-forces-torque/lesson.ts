// D01 reading text: Overview, Concepts (one quick check each), Recap, the figure captions and the words of the three activities.
// The wording is the audited lesson manuscript (draft/content.md). Every number is computed from model.ts and compared with
// draft/fixtures.json by tests/content.test.ts.
import type { LessonData } from '../../src/shared/gears/lesson';
import { DEG } from '../../src/shared/learning/authoring';
import { STANDARD_GRAVITY_M_S2, d01ShortFormError, d01WorkBetween } from './model';
import { at } from './content';
import { RIG, fig, forcesOf, paramsOf, rpmOf, runOf, sig } from './view';
import type { Activity, Settings } from './view';

const rig = (thetaDeg: number, change: Partial<Settings> = {}) => forcesOf({ ...RIG, ...change, thetaDeg });
const whole = runOf(RIG), r = RIG.crankMm / 1000, gas = RIG.gasN;
const at30 = rig(30), stop = rig(0), folded = rig(180), slant = at30.rodSlantRad / DEG;
const zeroAccel = whole.longestTorqueArmAngleRad / DEG, zeroAgain = 360 - zeroAccel;
const dip = forcesOf(RIG, whole.largestPistonEffortAngleRad), dipDeg = whole.largestPistonEffortAngleRad / DEG, greatestDeg = whole.greatestTorqueAngleRad / DEG, leastDeg = whole.mostNegativeTorqueAngleRad / DEG;
const reversal = stop.reversalSpeedRadS.valueSI!, fast = rig(0, { speedRadS: 1.1 * reversal }), slow = rig(0, { speedRadS: 0.9 * reversal });
const work = (fromDeg: number, toDeg: number, perHalfTurn = false): number => {
  const p = paramsOf(RIG), r = d01WorkBetween(perHalfTurn ? { ...p, gasLoad: { kind: 'per-half-turn', towardShaftN: [gas, -gas] } } : p, fromDeg * DEG, toDeg * DEG);
  if (r.status !== 'valid') throw new Error('D01 lesson: no work');
  return r.data!.workJ;
};
const shortError = (() => {
  const r = d01ShortFormError(paramsOf(RIG));
  if (r.status !== 'valid') throw new Error('D01 lesson: no short-form error');
  return r.data!.largestTorqueErrorNm;
})();
const deg2 = (x: number) => fig(x, 2), plus = (x: number, d = 1) => (x > 0 ? '+' : '') + fig(x, d);

export const lesson: LessonData = {
  topicId: 'D01',
  overview: {
    question: 'The gas pushes on the piston with the same force all the way along. Why is the turning push on the shaft so different from one crank position to another, and weaker early in the stroke when the engine runs fast?',
    paragraphs: [
      `A small single-cylinder engine stands on a test bench, with its cylinder horizontal. We call it the engine rig. Its crank is ${RIG.crankMm} mm long and its connecting rod ${RIG.rodMm} mm. The piston and the parts that move with it have a mass of ${RIG.massKg} kg. The crank turns at ${RIG.speedRadS} rad/s, and the gas pushes on the piston with a steady ${gas} N. A belt from the shaft drives a load.`,
      'An engineer wants to know what turning push the shaft really gets.',
      'Here is the one idea of this topic. The crank does not feel the gas force. It feels what is left after the piston has been speeded up or slowed down.',
      'Before you start, recall the free-body diagram. It shows every force on one body. Newton’s second law: the forces on a body add up to its mass times its acceleration. A force turns a body about a point by the force times its distance from the point, measured at right angles.',
      'Other books use other names. The extended stop is the inner (or top) dead centre, and the folded stop is the outer (or bottom) dead centre. The crank-pin effort is the crank effort or tangential force, and the crank torque is the turning moment. The rod force is the thrust in the connecting rod, and the side thrust is the thrust on the cylinder wall.',
    ],
    guess: `The crank and the rod lie in one straight line, at the end of the stroke farthest from the shaft. The gas pushes with ${gas} N. How much torque does the shaft get? (a) The gas force times the crank length. (b) About half of that. (c) None at all.`,
    guessNote: 'Write your guess down. You will test it in the first experiment.',
    figure: 'engine', figureTitle: 'The engine and the forces on its parts',
    prior: [
      { to: '/lab/M04/concepts', label: 'Single-slider crank inversions', text: 'Where the piston is for a given crank angle, and the rod slant.' },
      { to: '/lab/K02/concepts', label: 'Slider-crank velocity', text: 'How fast the piston moves for a given crank speed.' },
      { to: '/lab/K06/concepts', label: 'Slider-crank acceleration', text: 'How fast that speed changes, exact and short forms.' },
    ],
  },
  scope: 'This topic follows one in-line engine: the line of stroke passes through the shaft centre. The crank turns at a steady speed, counter-clockwise. The connecting rod has no mass of its own; all the moving mass is put at the piston pin. The pins and the guide have no friction. The gas load is given: the same at every angle, or found from a pressure at the angle asked. Left out: the rod’s own mass and spin (a later topic), friction, a crank that speeds up or slows down, an offset line of stroke, a gas pressure that changes along the stroke, energy and flywheels (the next two topics), and the shaking of the engine frame (a later topic). Draft content, faculty review pending.',
  symbols: [
    ['r', 'Crank radius: shaft centre to crank pin', 'm (shown in mm)'], ['l', 'Rod length, pin to pin', 'm (shown in mm)'], ['n', 'Rod-to-crank ratio, l / r', 'none'],
    ['θ', 'Crank angle, counter-clockwise from the line of stroke; 0° the extended stop, 180° the folded stop', 'degree'],
    ['φ', 'Rod slant below the line of stroke; sin φ = (r / l) sin θ; positive on the first half turn (0° to 180°), negative on the second', 'degree'],
    ['ω', 'Steady crank speed, counter-clockwise', 'rad/s (rev/min beside it)'], ['x, v, a', 'Piston position, velocity and acceleration, positive away from the shaft', 'm, m/s, m/s²'],
    ['dx/dθ', 'How far the piston moves for one radian of crank, positive away from the shaft', 'm'], ['d²x/dθ²', 'The piston’s acceleration divided by ω²: a = ω² × d²x/dθ²', 'm'],
    ['torque arm', '−dx/dθ: how far the piston moves toward the shaft for one radian of crank', 'm'], ['m_R', 'Reciprocating mass: piston, rings, pin and the share of the rod counted with them', 'kg'],
    ['g', `Standard gravity, ${STANDARD_GRAVITY_M_S2}`, 'm/s²'], ['p', 'Gas pressure above the surrounding air (gauge)', 'Pa (shown in MPa)'], ['D, d', 'Cylinder bore; piston-rod diameter', 'm (shown in mm)'],
    ['A', 'Area of the piston that the gas pushes on', 'm²'], ['F_L', 'Gas load on the piston, positive toward the shaft', 'N'], ['W', 'Weight along the stroke, positive toward the shaft (upright engines)', 'N'],
    ['F_I', 'Inertia force, F_I = −m_R a, positive away from the shaft', 'N'], ['F_P', 'Piston effort, the force the piston passes to the rod along the stroke, positive toward the shaft', 'N'],
    ['F_Q', 'Rod force, positive when the rod is pushed (compression)', 'N'],
    ['F_N', 'Side thrust: force of the cylinder wall on the piston, at right angles to the stroke, positive toward the side the crank pin is on during the first half turn', 'N'],
    ['F_T', 'Crank-pin effort: the part of the rod’s push across the crank, counter-clockwise positive', 'N'], ['F_R', 'Radial force: the part of the rod’s push along the crank, positive toward the shaft', 'N'],
    ['T', 'Crank torque, counter-clockwise positive', 'N·m'], ['ωᵣₑᵥ', 'Reversal speed: the crank speed at which the piston effort is zero at a given angle', 'rad/s'],
  ],
  concepts: [
    { id: 'piston', title: 'The forces on the piston along the stroke', figure: 'piston',
      gist: 'Along the stroke the piston feels the gas load, its weight (in an upright engine) and its inertia; what is left over is the piston effort.',
      body: [
        'The gas pushes the piston toward the shaft. In an upright engine the weight also acts along the stroke. In a horizontal engine it does not.',
        'The piston also has mass, and it is speeding up or slowing down nearly all the time. Part of the push is used for that. We show this part as an extra force on the piston, the inertia force F_I.',
        'What is left after all of these is the piston effort F_P. It is the push the piston passes to the rod along the line of stroke.',
      ],
      equations: ['F_P = F_L + W − F_I (all along the stroke, toward the shaft positive, except F_I, which is positive away from the shaft)'],
      example: `The engine rig at 30°, at ${RIG.speedRadS} rad/s: the gas load is ${gas} N and the inertia force is ${sig(at30.inertiaForceAwayFromShaftN)} N away from the shaft. The piston effort is ${gas} − ${sig(at30.inertiaForceAwayFromShaftN)} = ${sig(at30.pistonEffortTowardShaftN)} N toward the shaft.`,
      check: { task: 'At 30° on the engine rig, why is the piston effort less than the gas load?', options: ['The rod is slanted.', 'Part of the gas load is used to change the piston’s speed.', 'The weight pulls the piston back.'], answer: 1,
        replies: ['Not quite. The slant matters later, for the rod force. Along the stroke it does not reduce the effort.', 'Right. The piston is still speeding up toward the shaft, and that takes part of the push.', 'Not quite. In a horizontal engine the weight acts across the stroke, not along it.'] } },
    { id: 'inertia', title: 'The inertia force points against the acceleration, not the motion', figure: 'inertia',
      gist: 'F_I = −m_R a: the inertia force points against the piston’s acceleration, whichever way the piston is moving.',
      body: [
        'The piston stops at each end of the stroke and moves fastest in between. Its acceleration a is positive when it points away from the shaft.',
        'At the extended stop the piston has just stopped. It is starting to move toward the shaft, so its acceleration points toward the shaft. The inertia force therefore points away from the shaft: it takes away from the gas load.',
        'At the folded stop the piston is also at rest. Now its acceleration points away from the shaft, and the inertia force points toward the shaft: it adds to the gas load.',
        `Where the piston is fastest, its acceleration is zero, and so is the inertia force. On the engine rig this happens at ${deg2(zeroAccel)}°.`,
        'Use the exact form unless a question asks for the short form.',
      ],
      equations: ['F_I = −m_R a', 'Exact: a = −r ω² [cos θ + (n² cos 2θ + sin⁴ θ) / √((n² − sin² θ)³)], with n = l / r', 'Short form, approximate: a ≈ −r ω² (cos θ + cos 2θ / n)', 'At the extended stop a = −r ω² (1 + r / l); at the folded stop a = +r ω² (1 − r / l)'],
      example: `On the engine rig at ${RIG.speedRadS} rad/s the inertia force is ${plus(stop.inertiaForceAwayFromShaftN)} N at the extended stop and ${sig(folded.inertiaForceAwayFromShaftN)} N at the folded stop. It is a little lower still, ${sig(dip.inertiaForceAwayFromShaftN)} N, near ${fig(dipDeg, 0)}° and ${fig(360 - dipDeg, 0)}°. So the piston effort is largest there, ${sig(dip.pistonEffortTowardShaftN)} N, and not at the folded stop, where it is ${sig(folded.pistonEffortTowardShaftN)} N.`,
      check: { task: 'The piston is at the folded stop, at rest for an instant. Which way does its inertia force point?', options: ['Nowhere: the piston is not moving.', 'Toward the shaft.', 'Away from the shaft.'], answer: 1,
        replies: ['Not quite. The piston is at rest, but its speed is changing. The inertia force follows the acceleration, not the speed.', 'Right. The acceleration points away from the shaft here, so the inertia force points toward it.', 'Not quite. That is the extended stop. At the folded stop the acceleration points away from the shaft.'] } },
    { id: 'weight', title: 'The weight in an upright engine',
      gist: 'In an upright engine the weight acts along the stroke: it adds to the gas load when the cylinder is above the shaft and takes away from it when the cylinder is below.',
      body: [
        'With the cylinder above the shaft, the extended stop is at the top (top dead centre), and the weight of the piston pulls it down, toward the shaft. W = m_R g is then added to the gas load.',
        'With the cylinder below the shaft, the weight pulls the piston away from the shaft. Then W = −m_R g.',
        'In a horizontal engine the weight acts across the stroke. The cylinder wall carries it, and it does not change the piston effort.',
      ],
      equations: ['Cylinder above: W = +m_R g; cylinder below: W = −m_R g; horizontal: W = 0 along the stroke', `g = ${STANDARD_GRAVITY_M_S2} m/s²`],
      example: `For the engine rig’s ${RIG.massKg} kg, m_R g = ${RIG.massKg} × ${STANDARD_GRAVITY_M_S2} = ${sig(stop.weightAcrossStrokeN)} N. That is small beside a gas load of ${gas} N, but it is not zero.`,
      check: { task: 'The cylinder is below the shaft. Does the weight add to the gas load or take away from it?', options: ['It adds.', 'It takes away.', 'Neither.'], answer: 1,
        replies: ['Not quite. Below the shaft, down is away from the shaft, and the gas load is positive toward it.', 'Right. The weight pulls the piston away from the shaft, against the gas load.', 'Not quite. In an upright engine the weight lies along the stroke.'] } },
    { id: 'rod', title: 'The rod pushes along its own length', figure: 'engine',
      gist: 'The rod can only push or pull along its own line, so the cylinder wall must push the piston sideways to keep it on its line.',
      body: [
        'The rod has pins at both ends and no mass. So the only forces on it are at its two pins, and they must lie along the rod. The rod force F_Q acts along the rod.',
        'The rod is slanted by φ. Its push on the piston has a part along the stroke, which must balance the piston effort, and a part across the stroke. The cylinder wall pushes back on the piston with the side thrust F_N to balance that part.',
      ],
      equations: ['sin φ = (r / l) sin θ', 'F_Q = F_P / cos φ', 'F_N = F_P tan φ (the wall on the piston)'],
      example: `The engine rig at 30°: φ = ${fig(slant, 3)}°, so F_Q = ${sig(at30.pistonEffortTowardShaftN)} / cos ${fig(slant, 3)}° = ${sig(at30.rodForceCompressionN)} N and F_N = ${sig(at30.pistonEffortTowardShaftN)} × tan ${fig(slant, 3)}° = ${sig(at30.wallForceOnPistonYN)} N.`,
      check: { task: 'At which crank angles is the rod force equal to the piston effort?', options: ['At the two stops.', 'At 90°.', 'Never.'], answer: 0,
        replies: ['Right. At the stops the rod lies along the stroke, φ = 0, and cos φ = 1.', 'Not quite. At 90° the rod slant is largest, so the rod force is most above the piston effort.', 'Not quite. Look at the two ends of the stroke.'] } },
    { id: 'pin', title: 'At the crank pin: one part turns, one part only presses', figure: 'split',
      gist: 'At the crank pin the rod’s push splits into a part across the crank, which turns the shaft, and a part along the crank, which only presses on the bearing.',
      body: [
        'The rod pushes on the crank pin with F_Q, along the rod. The angle between the rod and the crank is θ + φ.',
        'The part across the crank is the crank-pin effort F_T. Only this part turns the shaft. The part along the crank is the radial force F_R. It presses the crank pin toward the shaft bearing, or outward away from it, and turns nothing.',
        'Every arrow belongs to one body. The rod pushes on the crank pin; the crank pin pushes back on the rod with an equal and opposite force.',
      ],
      equations: ['F_T = F_Q sin(θ + φ)', 'F_R = F_Q cos(θ + φ), positive toward the shaft'],
      example: `The engine rig at 30°: θ + φ = ${fig(30 + slant, 3)}°, so F_T = ${sig(at30.crankPinEffortN)} N across the crank and F_R = ${sig(at30.crankRadialForceTowardShaftN)} N along the crank toward the shaft. Both act on the crank pin.`,
      check: { task: 'The rod is pushed. Past θ + φ = 90°, which way does the radial force point?', options: ['Toward the shaft.', 'Away from the shaft.', 'It is zero.'], answer: 1,
        replies: ['Not quite. The cosine of an angle above 90° is negative, so F_R is negative.', 'Right. The rod’s push now has a part pointing outward along the crank.', 'Not quite. It is zero only at exactly 90°.'] } },
    { id: 'torque', title: 'Torque two ways', figure: 'arm',
      gist: 'The crank torque is the crank-pin effort times the crank radius, and it is also the piston effort times the torque arm: how far the piston moves for each radian of crank.',
      body: [
        'Route 1 follows the forces: T = F_T × r.',
        'Route 2 follows the motion. When the crank turns a small angle, the piston moves a small distance. The work in on the piston equals the work out at the crank. So T = F_P × (distance the piston moves toward the shaft for one radian of crank). We call this distance the torque arm.',
        'You can see it on the drawing. Extend the rod’s line until it meets the line through the shaft centre O at right angles to the stroke, at a point M. The torque arm is the length OM. Count it as positive when M is on the side the crank pin is on during the first half turn, and negative when M is on the other side.',
        'The two routes always give the same torque. At both stops the piston does not move at all for a small turn of the crank, so the torque arm is zero. However large the push, there is no torque.',
      ],
      equations: ['T = F_T × r', 'T = F_P × torque arm', 'torque arm = −dx/dθ = r sin(θ + φ) / cos φ (the length OM)'],
      example: `The engine rig at 30°: route 1, T = ${sig(at30.crankPinEffortN)} × ${fig(r, 3)} = ${sig(at30.crankTorqueNm)} N·m. Route 2, the torque arm is ${fig(r, 3)} × sin ${fig(30 + slant, 3)}° / cos ${fig(slant, 3)}° = ${sig(at30.torqueArmM)} m, and T = ${sig(at30.pistonEffortTowardShaftN)} × ${sig(at30.torqueArmM)} = ${sig(at30.crankTorqueNm)} N·m.`,
      check: { task: 'Why is the torque zero at the extended stop, whatever the gas load?', options: ['The gas load is zero there.', 'The piston does not move for a small turn of the crank.', 'The inertia force cancels the gas load.'], answer: 1,
        replies: ['Not quite. The gas still pushes with its full load.', 'Right. The torque arm is zero, so the torque is zero.', `Not quite. At ${RIG.speedRadS} rad/s the effort on the engine rig is still ${sig(stop.pistonEffortTowardShaftN)} N there, yet the torque is zero.`] } },
    { id: 'turn', title: 'The torque over a whole turn', figure: 'torque',
      gist: 'With the same gas load on both strokes and a modest speed, the torque drives the crank on the first half turn and resists it on the second, and a whole turn gives no net work.',
      body: [
        'On the first half turn, from 0° to 180°, the piston moves toward the shaft. A piston effort toward the shaft helps it, and the torque is positive: it drives the crank.',
        'On the second half turn the piston moves away from the shaft. The same push now works against it, and the torque is negative: it resists.',
        `This is the picture on the engine rig at ${RIG.speedRadS} rad/s, where the piston effort points toward the shaft all the way round. At a much higher speed the inertia force can turn the effort, and then the torque changes sign as well.`,
        `On the engine rig the crank gains ${fig(work(0, 180), 0)} J on the first half turn and gives back ${fig(-work(180, 360), 0)} J on the second. Over the turn the work is zero, and so is the mean torque.`,
        `A real engine works because the gas load changes from stroke to stroke. If the load turned round with the piston, pushing toward the shaft on the first half turn and away on the second, both halves would drive. On the engine rig that would give ${fig(work(0, 360, true), 0)} J per turn.`,
        `There is also a short form of the torque. It uses only the first two terms of the piston motion and is labelled “approximate”. On the engine rig it is never more than ${fig(shortError, 4)} N·m from the exact torque.`,
      ],
      equations: ['Work from θa to θb = F_L × (x(θa) − x(θb)) − change of ½ m_R v², for a horizontal engine and a load that stays the same', 'Short form, approximate: T ≈ F_P,short × r (sin θ + sin 2θ / (2n)), where F_P,short is the piston effort found with the short-form acceleration'],
      example: `On the engine rig: ${plus(work(0, 180), 0)} J from 0° to 180°, ${fig(work(180, 360), 0)} J from 180° to 360°, 0 over the turn.`,
      check: { task: `At 270° on the engine rig at ${RIG.speedRadS} rad/s, is the torque driving or resisting?`, options: ['Driving.', 'Resisting.', 'Zero.'], answer: 1,
        replies: ['Not quite. At 270° the piston moves away from the shaft, against the piston effort.', 'Right. On the second half turn the torque arm is negative, and the effort is toward the shaft, so the torque is negative.', 'Not quite. The torque arm is zero only at the stops.'] } },
    { id: 'reversal', title: 'The reversal speed',
      gist: 'The inertia force grows with the square of the crank speed; where it pulls against the gas load, there is one speed at which it cancels the load completely.',
      body: [
        'At an angle where the piston accelerates toward the shaft, the inertia force takes away from a gas load that pushes toward the shaft. At low speed it takes a little; as the speed rises it takes more, in proportion to ω².',
        'At one speed, the reversal speed ωᵣₑᵥ, it takes all of it. The piston effort is zero. Above that speed the effort changes sign: the rod is pulled, and the shaft drags the piston along.',
        'Where the piston accelerates away from the shaft, the inertia force adds to such a load. When the gas load and weight push toward the shaft, no speed can make the effort zero there. And where the acceleration is zero, the speed does not change the effort at all.',
      ],
      equations: ['F_P = (F_L + W) + m_R × (d²x/dθ²) × ω², where d²x/dθ² = a / ω²', 'ωᵣₑᵥ = √(−(F_L + W) / (m_R × d²x/dθ²)), only where the inside of the root is positive'],
      example: `At the extended stop of the engine rig, ωᵣₑᵥ = ${sig(reversal)} rad/s. At 120° the piston accelerates away from the shaft, so there is no reversal speed.`,
      check: { task: 'At 1.1 times the reversal speed, what is the piston effort?', options: ['Zero.', 'A little more than the gas load.', 'A little less than zero: the rod is pulled.'], answer: 2,
        replies: ['Not quite. It is zero only at the reversal speed itself.', 'Not quite. Above the reversal speed the inertia takes more than the whole load.', `Right. On the engine rig it is ${fig(fast.pistonEffortTowardShaftN, 1)} N: the rod is pulled.`] } },
  ],
  recap: {
    ideas: [
      'The crank gets what is left of the gas load after the piston has been speeded up or slowed down, and only the part across the crank turns it.',
      'The inertia force points against the piston’s acceleration, not its motion.',
      'Multiply the piston effort by how far the piston moves for each radian of crank, and you have the torque.',
      'At both stops the torque is zero, however large the push.',
    ],
    formulas: [
      ['Inertia force', 'F_I = −m_R a', 'positive away from the shaft'],
      ['Piston effort', 'F_P = F_L + W − F_I', 'W only for an upright engine'],
      ['Rod force; side thrust', 'F_Q = F_P / cos φ, F_N = F_P tan φ, sin φ = (r / l) sin θ', 'massless rod'],
      ['Crank-pin effort; radial force', 'F_T = F_Q sin(θ + φ), F_R = F_Q cos(θ + φ)', 'F_R positive toward the shaft'],
      ['Torque arm', 'r sin(θ + φ) / cos φ = −dx/dθ', 'in-line engine'],
      ['Crank torque', 'T = F_T r = F_P × torque arm', 'any speed, including rest'],
      ['Reversal speed', 'ωᵣₑᵥ = √(−(F_L + W) / (m_R × d²x/dθ²))', 'only where the root is real'],
      ['Short-form torque', 'T ≈ F_P,short r (sin θ + sin 2θ / (2n))', 'approximate; F_P,short uses the short-form acceleration'],
    ],
    mistakes: [
      { wrong: 'Torque = gas load × crank radius', right: 'Torque = piston effort × torque arm; the torque arm is zero at the stops.' },
      { wrong: 'The inertia force opposes the motion', right: 'It opposes the acceleration.' },
      { wrong: 'The piston effort is the gas load', right: 'Only at rest, or where the acceleration is zero.' },
      { wrong: 'The rod force equals the piston effort', right: 'Only at the stops; elsewhere divide by cos φ.' },
      { wrong: 'A steady push keeps the crank going', right: 'With the same load on both strokes the crank gains on one half turn what it gives back on the other.' },
    ],
    limits: 'The rod has no mass of its own (a later topic adds it). No friction. A steady crank speed. An in-line guide. A given gas load. Next topic. Turning moment and energy: this torque curve becomes energy.',
    recall: [
      { objective: 'LO1', prompt: 'Which way does the inertia force point at the extended stop?', answer: 'Away from the shaft: the piston accelerates toward the shaft there.' },
      { objective: 'LO2', prompt: 'Which body does the side thrust act on?', answer: 'On the piston, from the cylinder wall, at right angles to the stroke.' },
      { objective: 'LO3', prompt: 'Why is the torque zero at both stops?', answer: 'The piston does not move for a small turn of the crank, so the torque arm is zero.' },
      { objective: 'LO4', prompt: 'With a load toward the shaft, at which angles can no speed reverse the piston effort?', answer: `Where the piston accelerates away from the shaft (on the engine rig, from ${deg2(zeroAccel)}° to ${fig(zeroAgain, 1)}°), because there inertia adds to the load.` },
    ],
  },
};

// ---- The figures of the written pages: a title and the words that replace the drawing for a reader who cannot see it.
const u = at('P001'), c = at('P005'), at60 = rig(60).reversalSpeedRadS.valueSI!;
export const FIGURES: Readonly<Record<string, { readonly title: string; readonly text: string; /** Printed after the title under the drawing. */ readonly note?: string }>> = {
  engine: { title: 'The engine and the forces on its parts', note: `Crank r = ${RIG.crankMm} mm, rod l = ${RIG.rodMm} mm, θ = 30°, rod slant φ = ${fig(slant, 3)}°, gas load ${gas} N.`, text: `A ${RIG.crankMm} mm crank stands at 30° about the shaft centre on the left. A ${RIG.rodMm} mm rod joins the crank pin to a piston that slides along a horizontal line to the right; the rod slants ${fig(slant, 3)}° to that line. The gas pushes the piston toward the shaft with ${gas} N. The rod pushes the piston along its own length, away from the crank pin, and the cylinder wall pushes the piston sideways toward the crank pin’s side. At the other end the rod pushes the crank pin, from the piston toward the pin.` },
  piston: { title: 'Free body of the piston along the stroke', text: `The piston is pushed toward the shaft by ${gas} N of gas. A dashed arrow of ${sig(at30.inertiaForceAwayFromShaftN)} N points away from the shaft: the share used to speed the piston up. Along the stroke the rod pushes back on the piston with ${sig(at30.pistonEffortTowardShaftN)} N, away from the shaft; this is equal and opposite to the piston effort that the piston passes to the rod.` },
  inertia: { title: 'Inertia force against crank angle', note: `Away from the shaft is positive. Zero at ${deg2(zeroAccel)}° and ${fig(zeroAgain, 1)}°.`, text: `The inertia force is largest away from the shaft at the extended stop, ${sig(stop.inertiaForceAwayFromShaftN)} N, falls through zero at ${deg2(zeroAccel)}° and is ${sig(folded.inertiaForceAwayFromShaftN)} N at the folded stop. It is a little lower still, ${sig(dip.inertiaForceAwayFromShaftN)} N, near ${fig(dipDeg, 0)}° and ${fig(360 - dipDeg, 0)}°. It returns through zero at ${fig(zeroAgain, 1)}° and back to ${sig(stop.inertiaForceAwayFromShaftN)} N at 360°.` },
  split: { title: 'The rod’s push on the crank pin, split in two', note: `The angle between crank and rod is θ + φ = ${fig(30 + slant, 3)}°.`, text: `The rod pushes on the crank pin along the rod with ${sig(at30.rodForceCompressionN)} N, at ${fig(30 + slant, 3)}° to the crank. This push is drawn as two parts: ${sig(at30.crankPinEffortN)} N at right angles to the crank, which turns it, and ${sig(at30.crankRadialForceTowardShaftN)} N along the crank toward the shaft, which only loads the bearing.` },
  arm: { title: 'The torque arm against crank angle', note: `The dashed line is the crank radius, ${fig(r, 3)} m.`, text: `The torque arm is zero at both stops. On the first half turn it rises to ${sig(whole.longestTorqueArmM)} m at ${deg2(zeroAccel)}°, a little more than the crank of ${fig(r, 3)} m, and falls back to zero. On the second half turn it is the same shape below the axis, down to ${fig(-whole.longestTorqueArmM, 5)} m.` },
  torque: { title: 'The crank torque over one turn', note: `Greatest ${sig(whole.greatestTorqueNm)} N·m at ${fig(greatestDeg, 1)}°, most negative ${sig(whole.mostNegativeTorqueNm)} N·m at ${fig(leastDeg, 1)}°.`, text: `The torque is zero at both stops. It is positive on the first half turn, up to ${sig(whole.greatestTorqueNm)} N·m near ${fig(greatestDeg, 0)}°, and negative on the second, down to ${sig(whole.mostNegativeTorqueNm)} N·m near ${fig(leastDeg, 0)}°. The two halves are mirror images, so the work over the turn is zero.` },
  'upright-stroke': { title: 'The forces along the stroke of the upright engine', note: 'The weight is drawn longer than to scale, so that it can be seen.', text: `In the upright engine at 40° the piston is pushed down, toward the shaft, by ${sig(u.gasLoadTowardShaftN)} N of gas and ${sig(u.weightTowardShaftN)} N of weight. A dashed inertia arrow of ${sig(u.inertiaForceAwayFromShaftN)} N points up. The piston passes ${sig(u.pistonEffortTowardShaftN)} N down to the rod.` },
  'four-forces': { title: 'The four forces', note: '1000 N for each grid square.', text: `The rod pushes the piston and the crank pin with ${sig(u.rodForceCompressionN)} N. The wall pushes the piston sideways with ${sig(u.wallForceOnPistonYN)} N, toward the crank pin’s side. At the crank pin the rod’s push has ${sig(u.crankPinEffortN)} N across the crank and ${sig(u.crankRadialForceTowardShaftN)} N along the crank toward the shaft.` },
  'double-arm': { title: 'The torque arm of the worked engine', note: `OM = ${sig(c.torqueArmM)} m. 2000 N for each grid square.`, text: `With the 100 mm crank at 60° and the 300 mm rod, the rod’s line meets the line through the shaft centre at M, ${sig(c.torqueArmM)} m from O. The piston effort of ${sig(c.pistonEffortTowardShaftN)} N times this torque arm gives ${sig(c.crankTorqueNm)} N·m.` },
  'effort-speed': { title: 'Piston effort against crank speed', note: `Zero at ${sig(reversal)} rad/s (${sig(rpmOf(reversal))} rev/min) at the extended stop and at ${sig(at60)} rad/s at 60°.`, text: `Two falling curves start at ${gas} N at rest. At the extended stop the effort is ${fig(slow.pistonEffortTowardShaftN, 1)} N at ${sig(0.9 * reversal)} rad/s, zero at ${sig(reversal)} rad/s and ${fig(fast.pistonEffortTowardShaftN, 1)} N at ${sig(1.1 * reversal)} rad/s. At 60° it falls more slowly and reaches zero at ${sig(at60)} rad/s.` },
};

// ---- The words of the three activities. What the learner should see is worded from the model in view.ts (observation).
export interface ActivityText { readonly title: string; readonly mode: 'Guided' | 'Explore'; readonly start: string; readonly predict: string; /** The answers offered for the prediction; none is marked. */ readonly options: readonly string[]; readonly act: string; readonly lookFor: string; readonly why: string; readonly more: string }
export const ACTIVITIES: Readonly<Record<Activity, ActivityText>> = {
  1: { title: 'Where the torque comes from', mode: 'Guided',
    start: `The crank of the engine rig is stopped. The gas load of ${gas} N stays on. You turn the crank by hand.`,
    predict: 'At which crank angle will the same push give the most torque: 45°, about 75°, 90° or 135°?',
    options: ['45°', 'About 75°', '90°', '135°'],
    act: 'Move the crank angle slowly from one end of the stroke to the other.',
    lookFor: 'The torque readout, how far the piston moves as you turn the crank a little, and the two parts of the rod’s push on the crank pin.',
    why: 'At rest the piston effort equals the gas load, so the torque is the gas load times the torque arm, and the torque arm is longest near 75°. Only the part of the rod’s push across the crank turns the shaft.',
    more: 'The torque arm curve, and the torque found as F_T × r and as F_P × torque arm side by side: they agree at every angle. The force arrows show which body each force acts on.' },
  2: { title: 'What the piston’s mass takes away', mode: 'Guided',
    start: 'The crank of the engine rig is at the extended end, where the crank and rod lie in one line. It is not turning yet.',
    predict: 'The crank now turns fast. At the extended end, will the push on the crank pin be more than, equal to or less than the gas load? Then: find the speed at which the rod stops pushing.',
    options: ['More than the gas load', 'Equal to the gas load', 'Less than the gas load'],
    act: 'The speed starts at 0. Raise it in steps to 200 rad/s. Then move the speed until the piston effort changes sign. Under More, “At the reversal speed” sets the speed where it is zero.',
    lookFor: 'The piston effort at the extended end, and the dashed inertia arrow.',
    why: 'At the extended end the piston accelerates toward the shaft, so its inertia force points away from the shaft and grows with ω².',
    more: `The inertia force arrow, and a check at 0.9 and 1.1 times the reversal speed: ${plus(slow.pistonEffortTowardShaftN)} N and ${fig(fast.pistonEffortTowardShaftN, 1)} N.` },
  3: { title: 'Stand the engine upright, and try the short form', mode: 'Explore',
    start: 'The engine rig lies horizontal.',
    predict: 'With the cylinder above the shaft, will the reversal speed be higher or lower?',
    options: ['Higher', 'Lower'],
    act: 'Choose “cylinder above” and read the reversal speed at the extended end; choose “cylinder below” and read it again. Then switch on the approximate curve.',
    lookFor: 'The reversal speed, and the gap between the exact and the dashed approximate torque curves.',
    why: 'Above the shaft the weight adds to the gas load, so more inertia is needed to cancel it. The short form leaves out small terms that shrink as the rod gets longer compared with the crank.',
    more: 'The upright drawing is the same engine turned by 90°; the error curve between the exact and the approximate torque.' },
};

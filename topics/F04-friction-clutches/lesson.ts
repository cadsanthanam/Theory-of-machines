// F04 text of the Overview, Concepts and Recap sections. Every computed number comes from model.ts through view.ts, and every figure
// name is one of view.ts's figureTexts(). The wording is the draft manuscript's.
import type { LessonData } from '../../src/shared/gears/lesson';
import { size as sizeClutch } from './model';
import { metadata } from './topic';
import { DEG, RIG, coneInput, dataOf, energy, fig, force, gain, inWords, inputOf, mm, power, size, slipInput, speed, time, torque, trim, valueOf } from './view';
import type { F04Input } from './model';

const car = dataOf(), slow = dataOf(inputOf({ speedRevPerMin: 2000 })), fast = dataOf(inputOf({ speedRevPerMin: 4000 }));
const free = slipInput(), slip = dataOf(free);
/** The same slip with half the friction torque. */
const gentle: F04Input = { ...free, slip: { ...free.slip!, slipTorque: 'given', slipTorqueNm: valueOf(slip.slipTorqueNm) / 2 } };
const gentleSlip = dataOf(gentle);
const flat = dataOf(coneInput(90 * DEG, { clutch: 'cone' })), sharp = dataOf(coneInput(12.5 * DEG));

/** The sized ring of the lesson: two pairs, 0.1 MPa, outer radius 1.5 times the inner. */
const SIZING = { targetTorqueNm: 120, pairs: 2, mu: RIG.mu, pressureLimitPa: 100000, radiusRatio: 1.5 } as const;
function sized(targetTorqueNm: number) {
  const r = sizeClutch({ ...SIZING, targetTorqueNm });
  if (r.status !== 'valid') throw new Error('F04 lesson: ' + (r.diagnostics[0]?.message ?? r.status));
  return r.data;
}
const s1 = sized(SIZING.targetTorqueNm), s2 = sized(2 * SIZING.targetTorqueNm), muchLarger = fig(s2.innerRadiusM / s1.innerRadiusM, 2);

const W = force(car.forcePerPairN), inner = size(RIG.innerRadiusM), outer = size(RIG.outerRadiusM), mu = fig(RIG.mu, 2);
const Muw = torque(car.capacityNm.uniformWear), Mup = torque(car.capacityNm.uniformPressure);
const asked = trim(torque(RIG.demandedTorqueNm)), needed = force(valueOf(car.springForceForDemandN!.uniformWear));
const slowP = power(slow.powerAtCapacityW!.uniformWear), fastP = power(fast.powerAtCapacityW!.uniformWear);
const w1 = trim(speed(free.slip!.speedDrivingRadPerS)), wc = speed(valueOf(slip.commonSpeedRadPerS)), ts = time(valueOf(slip.slipTimeS));
const before = energy(valueOf(slip.kineticEnergyBeforeJ)), heat = energy(valueOf(slip.heatJ));
const passes = trim(torque(valueOf(slip.slipTorqueNm)));
/** "Three quarters" is true of these two rotors only; the sentences below would be false for another pair. */
if (Math.abs(valueOf(slip.heatFraction) - 0.75) > 1e-9) throw new Error('F04 lesson: the heat is not three quarters of the starting energy.');

export const lesson: LessonData = {
  topicId: 'F04',
  overview: {
    question: 'The engine is spinning and the car is standing still. How does the clutch join them without a shock, how much torque can it carry, and where does the energy go while it slips?',
    paragraphs: [
      'A car engine cannot start the wheels from a stop by being bolted to them. Something has to connect the spinning engine to the still gearbox gradually. That is the clutch.',
      'A spring presses a flat disc between two metal faces. While the faces slide on each other, friction passes a turning effect (torque) across and brings the two sides to the same speed. After that they turn together as one.',
      'The same idea appears in the many-disc clutch of a motorcycle and in the cone clutch of a small machine drive.',
      'You will count the faces that rub, find the torque they can carry, and follow the energy while the clutch slips.',
      'By the end of this topic you can:',
      'Count the pairs of rubbing faces in a single-plate or multi-plate clutch, and explain why every pair carries the whole spring force.',
      'Find the torque a plate clutch can carry under a named assumption. Say whether it holds, is on the point of slipping or slips. Find the spring force for a wanted torque and the power at a speed. Size a clutch within a pressure limit.',
      'Find the torque of a cone clutch and the normal force on its face, and explain the gain from the half-angle.',
      'Find how long a clutch slips, the speed at which the two sides meet and the energy that becomes heat.',
      'Skills you will use: torque as force times radius; power as torque times angular speed; rev/min to rad/s; the energy of a spinning rotor, ½ I ω²; angular momentum I ω; a steady torque gives a steady angular acceleration.',
      `About ${metadata.estimatedMinutes} minutes (an estimate).`,
    ],
    guess: 'While the clutch is let in, the faces slide on each other. Where does the energy go that the gearbox side does not get? The choices: It is stored in the springs / It becomes heat at the rubbing faces / It goes back into the engine.',
    guessNote: 'It becomes heat at the rubbing faces. In the case you will study, three quarters of the starting energy does.',
    figure: 'section',
    figureTitle: 'A single-plate clutch in section',
    prior: [
      { to: '/lab/F03/concepts', label: 'Pivot and collar bearings', text: 'The friction radius. There you found the friction torque of one pair of rubbing faces: μ times the load times the friction radius, under uniform pressure or uniform wear. A clutch is a set of such pairs, made to grip.' },
      { to: '/lab/F01/concepts', label: 'Friction and inclined plane', text: 'Holding, about to slip, sliding. There you met the three states of a rubbing surface. A clutch can hold, be on the point of slipping, or slip.' },
    ],
  },
  scope: 'Every coefficient of friction in this topic is a round number chosen for teaching, not data for a real lining. Uniform wear and uniform pressure are two ideal assumptions, not measurements. Nothing here says how hot a clutch gets or how long it lasts. Draft content, faculty review pending.',
  symbols: [
    ['W', 'spring force: the push along the shaft that presses the faces', 'N'],
    ['n₁, n₂', 'parts with a rubbing face on the engine side and on the gearbox side', '—'],
    ['n_p', 'pairs of rubbing faces', '—'],
    ['r_i, r_o', 'inner and outer radius of each rubbing ring', 'mm'],
    ['R_f', 'friction radius', 'mm'],
    ['μ', 'coefficient of friction of the faces', '—'],
    ['M', 'torque the clutch can carry', 'N·m'],
    ['M_d', 'torque the engine asks the clutch to pass', 'N·m'],
    ['p, p_max', 'pressure on a face; the largest pressure allowed', 'MPa'],
    ['k', 'outer radius divided by inner radius', '—'],
    ['R_m', 'mean radius of a cone face, halfway between its two edges', 'mm'],
    ['b', 'width of a cone face, measured along the face', 'mm'],
    ['β', 'half-angle between a cone face and the shaft axis', '°'],
    ['N', 'normal force: the push at right angles to a face', 'N'],
    ['φ', 'friction angle, tan φ = μ', '°'],
    ['n', 'shaft speed', 'rev/min'],
    ['ω', 'angular speed', 'rad/s'],
    ['P', 'power', 'W or kW'],
    ['I', 'moment of inertia of a rotor', 'kg·m²'],
    ['I₁, I₂', 'moment of inertia of the engine side (1) and of the gearbox side (2)', 'kg·m²'],
    ['ω₁, ω₂', 'speed of the engine side and of the gearbox side when the clutch is let in', 'rad/s'],
    ['ω_c', 'the common speed, once the two sides turn together', 'rad/s'],
    ['t', 'time since the clutch was let in', 's'],
    ['Q', 'heat made at the faces', 'J'],
  ],
  concepts: [
    {
      id: 'countPairs', title: 'Count the pairs', figure: 'stack',
      gist: 'Faces rub wherever a part on the engine side touches a part on the gearbox side.',
      body: [
        'A clutch is a stack of discs along a shaft. Some turn with the engine. Some turn with the gearbox. They take turns along the stack.',
        'One place where an engine-side face touches a gearbox-side face is a pair of rubbing faces (a friction face pair). Only there can the two sides rub.',
        'In a car clutch the friction plate sits between the flywheel and the pressure plate. So it rubs on both sides: two pairs of faces.',
        'With n₁ parts on the engine side and n₂ on the gearbox side, the stack has one place fewer than it has parts.',
        'A common mistake: "A single plate has one rubbing face." It is gripped from both sides, so it gives two pairs of faces.',
      ],
      equations: ['n_p = n₁ + n₂ − 1, when the discs take turns'],
      example: `Take one clutch to follow through this topic. It is a single-plate car clutch. Its rubbing rings run from ${inner} mm to ${outer} mm radius, its spring pushes with ${W} N, and μ = ${mu}. The flywheel and the pressure plate are on the engine side (n₁ = ${RIG.discsDrivingSide}). One friction plate is on the gearbox side (n₂ = ${RIG.discsDrivenSide}). So n_p = ${car.pairs} pairs.`,
      check: {
        task: 'A friction plate is gripped between two plates. How many pairs of faces rub?',
        options: ['One', 'Two', 'Three'], answer: 1,
        replies: [
          'The plate is squeezed from both sides. Each side rubs.',
          'Right. One pair on each side of the plate.',
          'The stack has three parts, so there are only two places where neighbours touch.',
        ],
      },
    },
    {
      id: 'sameForce', title: 'Every pair feels the whole spring', figure: 'sameForce',
      gist: 'Each pair of faces is pressed with the full spring force, the push along the shaft (the axial force).',
      body: [
        'Each disc slides freely along its shaft. So along the shaft, only its two neighbours push on it.',
        'The disc does not move along the shaft. So the push on one side equals the push on the other.',
        'Follow this from the spring to the other end of the stack. The same W passes through every pair.',
        'The stack is pressed against an end stop: a face at the far end that does not move along the shaft. In a car it is the flywheel.',
        'The spring and the end stop turn with the discs they touch. So only the faces between discs rub.',
        'A common mistake: "In a multi-plate clutch the spring force is shared between the plates." It is not shared. It goes through each pair in turn, so each pair feels all of it.',
      ],
      equations: ['force pressing each pair = W'],
      example: `In this clutch the spring gives ${W} N. Pair 1 is pressed with ${W} N and pair 2 is pressed with ${W} N.`,
      check: {
        task: 'Add a second plate to the stack. Does each pair now carry half the spring force?',
        options: ['Yes', 'No'], answer: 1,
        replies: [
          'The force goes through the stack one disc after another. It does not split between them.',
          'Right. Each pair still feels the whole spring force.',
        ],
      },
    },
    {
      id: 'capacity', title: 'What the clutch can carry', figure: 'frictionRadii',
      gist: 'Each pair can carry μ × W × R_f. A clutch with n_p pairs carries n_p times that.',
      body: [
        'One pair of faces works like a thrust collar. Its friction torque is at most μ W R_f.',
        'R_f is the friction radius you met for a collar: the radius where all the friction can be taken to act. It depends on how the faces press.',
        'μ is the coefficient of friction. It says how much friction each newton of push gives.',
        'Faces that have run in wear until the pressure times the radius, p × r, is the same everywhere. So their pressure is highest at the inner edge.',
        'New faces are taken to press evenly: the pressure is the same everywhere.',
        'Use uniform wear for faces that have run in: R_f is halfway between the edges. Use uniform pressure for new faces: R_f is a little farther out.',
        'For the same spring force, uniform wear gives the smaller torque. It is the safer figure to design with.',
        'The torque a clutch can carry does not depend on its speed. This takes μ to be the same at every speed.',
        'A common mistake: "The torque a clutch can carry depends on its speed." With these faces it does not. The power it passes does grow with speed.',
      ],
      equations: ['M = n_p μ W R_f, for flat faces', 'Uniform wear: R_f = (r_o + r_i) / 2, with p × r constant and p = W / (2π r (r_o − r_i)) at radius r', 'Uniform pressure: R_f = (2/3)(r_o³ − r_i³) / (r_o² − r_i²), with p = W / (π (r_o² − r_i²)) everywhere'],
      example: `This clutch has rings from ${inner} mm to ${outer} mm, W = ${W} N, μ = ${mu} and ${inWords(car.pairs)} pairs. Run in (uniform wear) it carries ${Muw} N·m. New (uniform pressure) it carries ${Mup} N·m.`,
      check: {
        task: 'Will this clutch carry more torque at 4000 rev/min than at 2000 rev/min?',
        options: ['Yes, about twice as much', 'No, the same', 'No, half as much'], answer: 1,
        replies: [
          `The torque is ${Muw} N·m (uniform wear) at both speeds. It is the power that doubles, from ${slowP} to ${fastP}.`,
          `Right: ${Muw} N·m (uniform wear) at both. The power it can pass is ${slowP} and ${fastP}.`,
          'Speed does not enter the torque formula. Only the pairs, μ, W and the radius do.',
        ],
      },
    },
    {
      id: 'state', title: 'Holds, on the point of slipping, or slips', figure: 'askedCarried',
      gist: 'A clutch passes what it is asked for, up to what it can carry.',
      body: [
        'The engine asks for a torque M_d. The clutch can carry at most M.',
        'If M_d is less than M, the clutch holds. Both sides turn together and the faces pass just M_d.',
        'If M_d equals M, the clutch is on the point of slipping.',
        'If M_d is more than M, the faces slide. Only M is passed on.',
        'With the pedal down the faces are apart. The clutch is out of action (disengaged) and passes nothing. With the pedal up the spring presses them together (engaged).',
        'A common mistake: "A clutch always passes its full torque." A clutch that holds passes only what is asked, which may be much less than it can carry.',
      ],
      equations: ['holds: M_d < M', 'on the point of slipping: M_d = M', 'slips: M_d > M', 'spring force to hold M_d: W = M_d / (n_p μ R_f)', 'power passed while holding: P = M_d ω, with ω = 2π n / 60'],
      example: `This clutch is asked for ${asked} N·m. Run in (uniform wear) it can carry only ${Muw} N·m, so it slips. To hold ${asked} N·m it would need ${needed} N of spring force.`,
      check: {
        task: 'Which would make a slipping clutch hold?',
        options: ['A stronger spring', 'A faster engine', 'A smaller ring'], answer: 0,
        replies: [
          'Right. M grows in step with W.',
          'Speed does not change the torque the clutch can carry.',
          'A smaller ring has a smaller friction radius, so it carries less.',
        ],
      },
    },
    {
      id: 'sizing', title: 'Sizing a clutch', figure: 'pressureFace',
      gist: 'The largest allowed pressure and the ratio of the radii fix the size for a wanted torque.',
      body: [
        'The faces cannot take any pressure you like. For run-in faces (uniform wear) the pressure is highest at the inner edge.',
        'Set that inner-edge pressure equal to the largest allowed pressure, p_max. That fixes the spring force the faces can take.',
        'Choose the ratio k = r_o / r_i. Then the wanted torque fixes r_i, and so the whole ring.',
        'A common mistake: "Twice the torque needs twice the radii." The torque grows with the cube of the size.',
      ],
      equations: ['W = 2π p_max r_i (r_o − r_i), for uniform wear', 'M = n_p μ π p_max r_i (r_o² − r_i²)', 'with r_o = k r_i: M = n_p μ π p_max (k² − 1) r_i³'],
      example: `For ${SIZING.targetTorqueNm} N·m, two pairs, μ = ${mu}, p_max = ${SIZING.pressureLimitPa / 1e6} MPa and k = ${SIZING.radiusRatio}: r_i = ${mm(s1.innerRadiusM)} mm and r_o = ${mm(s1.outerRadiusM)} mm.`,
      check: {
        task: 'To carry twice the torque at the same pressure and the same ratio k, how much larger must the radii be?',
        options: ['Twice as large', `About ${muchLarger} times as large`, 'The same'], answer: 1,
        replies: [
          'Twice the radii would carry eight times the torque.',
          `Right. M grows with r_i³, so r_i grows with the cube root of 2, about ${muchLarger}. For ${2 * SIZING.targetTorqueNm} N·m the radii are ${mm(s2.innerRadiusM)} mm and ${mm(s2.outerRadiusM)} mm.`,
          'The same ring cannot carry twice the torque at the same pressure.',
        ],
      },
    },
    {
      id: 'cone', title: 'A cone presses harder than its push', figure: 'coneAndFlat',
      gist: 'Tilting the faces raises the normal force to W / sin β, so a cone carries more.',
      body: [
        'In a cone clutch the rubbing faces are tilted. The half-angle β is the angle between the face and the shaft.',
        'The push W is along the shaft. The faces push back at right angles to themselves. Only the part N sin β of that force is along the shaft.',
        'So the faces must press with N = W / sin β in all, which is more than W. This push at right angles to the face is the normal force.',
        'This takes the cone as already engaged. Friction along the cone while it is being pushed in is left out.',
        'Friction grows with N, so the torque grows by 1 / sin β. A cone clutch has one pair of faces.',
        'The gain of a cone is how many times more torque it carries than a flat pair with the same rings and W: 1 / sin β.',
        'A common mistake: "A cone clutch carries more because it has more area." The area does not set the torque. The wedge shape raises the normal force.',
      ],
      equations: ['N = W / sin β', 'M = μ W R_f / sin β', 'gain = 1 / sin β', 'the radii are measured at right angles to the shaft; for a mean radius R_m and face width b along the cone, r_i = R_m − (b/2) sin β and r_o = R_m + (b/2) sin β'],
      example: `On this clutch's rings with one pair, a flat face carries ${torque(flat.capacityNm.uniformWear)} N·m. At β = 12.5° the gain is ${gain(sharp.coneGain)} and the cone carries ${torque(sharp.capacityNm.uniformWear)} N·m (both with uniform wear).`,
      check: {
        task: 'Tilt the faces closer to the shaft (make β smaller). Does the torque the cone can carry go up or down?',
        options: ['Up', 'Down', 'It stays the same'], answer: 0,
        replies: [
          'Right. sin β is smaller, so W / sin β is larger.',
          'A smaller β gives a larger wedge gain, not a smaller one.',
          'The push is the same, but the normal force it makes is not.',
        ],
      },
    },
    {
      id: 'heat', title: 'Where the energy goes while it slips', figure: 'speedsMeet',
      gist: 'While the faces slide, friction turns energy into heat.',
      body: [
        'Let the clutch in while the engine side turns faster than the gearbox side.',
        'Friction slows the faster side and speeds up the slower side until they meet. The faces slide all that time.',
        'If no other torque acts, angular momentum (I ω) is kept. So the speed where they meet follows from I ω before and after.',
        'Below, 1 is the engine side and 2 is the gearbox side. Their speeds of turning (angular speeds) when the clutch is let in are ω₁ and ω₂. The common speed where they meet is ω_c.',
        'The kinetic energy that is lost has become heat at the faces.',
        'If the engine keeps its speed instead, the load is speeded up to meet it. Suppose the load starts from rest and nothing else resists it. Then the heat equals the energy the load gains.',
        'A common mistake: "No energy is lost if the clutch is let in smoothly." With no other torque, the heat is the same however small the friction torque is. A gentler clutch only takes longer.',
      ],
      equations: ['both sides free: ω_c = (I₁ω₁ + I₂ω₂) / (I₁ + I₂), and t = I₁I₂(ω₁ − ω₂) / ((I₁ + I₂) M)', 'both free: Q = ½ (I₁I₂ / (I₁ + I₂)) (ω₁ − ω₂)²', 'engine holds ω₁: t = I₂(ω₁ − ω₂) / M, and Q = ½ I₂ (ω₁ − ω₂)²'],
      example: `A ${trim(fig(free.slip!.inertiaDrivingKgM2, 2))} kg·m² rotor at ${w1} rad/s meets a ${trim(fig(free.slip!.inertiaDrivenKgM2, 2))} kg·m² rotor at rest through ${passes} N·m. They meet at ${wc} rad/s after ${ts} s. Of the ${before} J at the start, ${heat} J becomes heat. That is three quarters.`,
      check: {
        task: 'You let the clutch in gently, so the friction torque is half as large. Is less energy turned to heat?',
        options: ['Yes, half as much', 'No, the same', 'None at all'], answer: 1,
        replies: [
          'Half the torque acts for twice as long. The same speeds must still be joined.',
          `Right. With ${trim(torque(valueOf(gentleSlip.slipTorqueNm)))} N·m in place of ${passes} N·m the slip lasts ${time(valueOf(gentleSlip.slipTimeS))} s, not ${ts} s, and the heat is still ${energy(valueOf(gentleSlip.heatJ))} J.`,
          'While two faces slide on each other with friction, heat is made.',
        ],
      },
    },
  ],
  recap: {
    ideas: [
      'Take-away: a clutch carries n_p × μ × W × the friction radius. While it slips, the missing energy is heat.',
      'Faces rub wherever an engine-side part touches a gearbox-side part: n₁ + n₂ − 1 pairs.',
      'Every pair carries the whole spring force.',
      'The clutch holds while the engine asks for less than it can carry.',
      'The pressure limit and the ratio of the radii fix the size for a torque.',
      'A cone presses its faces with W / sin β, so it carries more.',
      'A slipping clutch turns energy into heat. With no other torque, letting it in gently makes just as much.',
    ],
    formulas: [
      ['Pairs', 'n_p = n₁ + n₂ − 1', 'discs taking turns; a single plate gives 2'],
      ['Force on each pair', 'W, the whole spring force', 'discs free to slide on their shafts'],
      ['Capacity', 'M = n_p μ W R_f', 'flat faces. R_f: uniform wear (r_o + r_i)/2; uniform pressure (2/3)(r_o³ − r_i³)/(r_o² − r_i²)'],
      ['Pressure, run in', 'p = W / (2π r (r_o − r_i)), highest at r_i', 'uniform wear: p × r is the same everywhere'],
      ['Pressure, new', 'p = W / (π (r_o² − r_i²))', 'uniform pressure: the same everywhere'],
      ['State', 'holds if M_d < M; on the point of slipping if equal; slips if more', 'clutch engaged'],
      ['Spring force for a torque', 'W = M / (n_p μ R_f)', '—'],
      ['Power passed', 'P = M_d ω, ω = 2π n / 60; the most it can pass at that speed is M ω', 'while it holds'],
      ['Sizing', 'M = n_p μ π p_max r_i (r_o² − r_i²)', 'uniform wear; p_max at the inner edge'],
      ['Cone', 'M = μ W R_f / sin β; normal force W / sin β', 'engaged cone; one pair'],
      ['Slip, both free', 'ω_c = (I₁ω₁ + I₂ω₂)/(I₁ + I₂); t = I₁I₂(ω₁ − ω₂)/((I₁ + I₂)M); heat ½ (I₁I₂/(I₁ + I₂))(ω₁ − ω₂)²', 'no other torque'],
      ['Slip, engine held', 't = I₂(ω₁ − ω₂)/M; heat ½ I₂(ω₁ − ω₂)²', 'engine keeps ω₁; nothing else resists the load. From rest, the heat equals the energy the load gains'],
    ],
    mistakes: [
      { wrong: 'The spring force is shared between the plates', right: 'Every pair carries the whole force' },
      { wrong: 'A single plate has one rubbing face', right: 'It is gripped on both sides: two pairs' },
      { wrong: 'A cone carries more because it has more area', right: 'The wedge raises the normal force to W / sin β' },
      { wrong: 'No energy is lost if the clutch is let in smoothly', right: 'With no other torque, a gentle slip takes longer but makes the same heat' },
      { wrong: 'The torque depends on the speed', right: 'The capacity does not; the power does' },
    ],
    limits: 'The two pressure laws are ideals, and a real face lies between them. One coefficient of friction is used, at rest and sliding and at every speed. The cone is taken as already engaged; the force to push it in and whether it lets go are not worked out. The friction torque is constant while the clutch slips. Nothing is said about temperature, wear or lining life. The coefficients are teaching values.',
    recall: [
      { objective: 'LO1', prompt: 'A pack has five discs on each shaft, taking turns. How many pairs rub?', answer: `${dataOf(inputOf({ discsDrivingSide: 5, discsDrivenSide: 5 })).pairs}.` },
      { objective: 'LO2', prompt: `This topic's car clutch (two pairs, ${W} N, μ = ${mu}, friction radius ${size(car.frictionRadiusM.uniformWear)} mm with run-in faces) is asked for ${asked} N·m. What does it do?`, answer: `It can carry ${Muw} N·m, so it slips.` },
      { objective: 'LO3', prompt: 'What is the gain of a cone of half-angle 30° over a flat pair?', answer: `1 / sin 30° = ${trim(gain(dataOf(coneInput(30 * DEG)).coneGain))}.` },
      { objective: 'LO4', prompt: 'A load starts from rest, the engine holds its speed, and nothing else resists the load. How does the heat compare with the energy the load gains?', answer: 'They are equal.' },
    ],
  },
};

/** The words of the topic: plain words, the engineering word and its unit. The shared lesson shape has no glossary yet. */
export const glossary: readonly (readonly [plain: string, word: string, unit: string])[] = [
  ['push along the shaft', 'axial force; here the spring force, W', 'N'],
  ['push at right angles to a face', 'normal force, N', 'N'],
  ['a place where two faces rub', 'friction face pair', '—'],
  ['turning effect', 'torque, M', 'N·m'],
  ['how much rubbing grips for each push', 'coefficient of friction, μ', '—'],
  ['radius where all the friction can be taken to act', 'friction radius, R_f', 'mm'],
  ['push on each bit of area', 'pressure, p', 'MPa'],
  ['faces worn in by use', 'run-in faces (uniform wear)', '—'],
  ['pressed together, or held apart', 'engaged, or disengaged', '—'],
  ['the fixed face the stack is pressed against', 'end stop', '—'],
  ['tilt of a cone face from the shaft', 'half-angle, β', '°'],
  ['times more torque than a flat pair', 'gain of a cone, 1 / sin β', '—'],
  ['speed of turning', 'angular speed, ω', 'rad/s'],
  ['how hard a body is to speed up or slow down in turning', 'moment of inertia, I', 'kg·m²'],
  ['amount of turning motion, I ω', 'angular momentum', 'kg·m²/s'],
];

/** The next topic and the earlier ones to go back to. The shared lesson shape has no such fields yet. */
export const neighbours = {
  next: { title: 'Belt geometry and speed ratio', note: 'Coming soon.' },
  back: [
    { to: '/lab/F03/concepts', title: 'Pivot and collar bearings', note: 'Where the friction radius comes from.' },
    { to: '/lab/F01/concepts', title: 'Friction and inclined plane', note: 'For the friction states.' },
  ],
} as const;

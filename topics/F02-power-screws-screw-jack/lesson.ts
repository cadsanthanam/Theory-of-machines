// F02 text of the Overview, Concepts and Recap sections. Every computed number comes from model.ts through view.ts,
// and every figure name is one of view.ts's figureTexts(). All cases are newly authored; wording is draft.
import type { LessonData } from '../../src/shared/gears/lesson';
import { metadata } from './topic';
import { DEG, RIG, STARTS_CHOICES, angle, dataOf, fig, force, mm, percent, torque, valueOf } from './view';

const [one, two, three] = STARTS_CHOICES.map((starts) => dataOf({ starts })) as [ReturnType<typeof dataOf>, ReturnType<typeof dataOf>, ReturnType<typeof dataOf>];
const collared = dataOf({ starts: 1, collar: true }), threeCollared = dataOf({ starts: 3, collar: true });

const loadN = fig(RIG.loadN, 0), pitch = mm(RIG.pitchM), mu = fig(RIG.muThread, 2), muCollar = fig(RIG.collarMu, 2);
const phi = angle(one.frictionAngleRad), lam = [one, two, three].map((d) => angle(d.leadAngleRad)) as [string, string, string];
const lead = [one, two, three].map((d) => mm(d.leadM)) as [string, string, string];
const baseRun = fig(1000 * one.unwrappedBaseM, 1), dm = mm(one.meanDiameterM), outside = mm(RIG.outsideDiameterM);
const Mr = torque(valueOf(one.threadTorqueRaiseNm)), Ml = torque(one.threadTorqueLowerNm), Mr3 = torque(valueOf(three.threadTorqueRaiseNm));
const Ml3held = torque(Math.abs(three.threadTorqueLowerNm)), Ml3collar = torque(threeCollared.totalTorqueLowerNm!);
const Mc = torque(collared.collarTorqueNm!), Mrt = torque(valueOf(collared.totalTorqueRaiseNm!)), Mlt = torque(collared.totalTorqueLowerNm!);
const bestShare = percent(valueOf(one.bestEfficiency)), bestLead = angle(valueOf(one.bestLeadAngleRad)), edgeShare = percent(one.efficiencyAtHoldingEdge);

export const lesson: LessonData = {
  topicId: 'F02',
  overview: {
    question: 'When you let go of the handle, does the load stay up or run back down?',
    paragraphs: [
      'You stop turning the handle of a screw jack that is holding up a beam. Why does the load not come back down? And what does that cost you in effort?',
      'A screw jack lifts a heavy load with a small push on a long handle. A screw thread does the work. Screw threads also do the clamping in a bench vice and the pressing in a press screw.',
      'One turn of a screw thread, laid out flat, is a ramp. You already know how a crate behaves on a ramp. In this topic you wrap that ramp round a screw, and find the torque to raise a load, the torque to lower it, and whether the screw holds by itself.',
      'By the end of this topic you can:',
      'Find the lead of a thread from its pitch and number of starts, the mean diameter of a square thread, and the lead angle. Describe one turn of the thread as a ramp.',
      "Calculate the torque to raise and to lower a load, say whether lowering means turning the screw down or holding it back, add the collar's friction, and find the push on the handle.",
      'Decide whether a screw holds its load, with and without its collar. Calculate the efficiency, and explain why a screw that holds its load is less than half efficient.',
      'Skills you will use: torque as force times radius; work as torque times the angle turned; tangent and inverse tangent in degrees; the friction angle φ, with tan φ = μ.',
      `About ${metadata.estimatedMinutes} minutes (an estimate).`,
    ],
    guess: 'You turn the handle to lower the load. Do you have to push at all, or does the load come down by itself?',
    guessNote: `With the jack in this topic you still have to push. Its thread needs ${Ml} N·m to turn the load down. A coarser thread on the same screw would let the load run down by itself.`,
    figure: 'screwJack',
    figureTitle: 'The screw jack',
    prior: [
      { to: '/lab/M01/concepts', label: 'Links, joints and constrained motion', text: 'The screw pair. In Links, joints and constrained motion you met the screw pair: it turns and advances together, by its lead in each turn.' },
      { to: '/lab/F01/concepts', label: 'Friction and inclined plane', text: 'The ramp and the friction angle. In Friction and inclined plane you met a crate on a ramp, the friction angle and the three states. Here the ramp is wrapped round a screw.' },
    ],
  },
  scope: "The thread is square, and all of its contact is taken at the middle of the thread's depth. One coefficient of friction applies to the thread, both at rest and while turning. The load does not turn. Every coefficient of friction in this topic is a round number chosen for teaching, not data for a real pair of materials. Nothing here says whether a real jack is strong or safe. Draft content, faculty review pending.",
  symbols: [
    ['W', "load along the screw's axis", 'N'],
    ['d_o', 'outside diameter of the thread', 'mm'],
    ['d_m', "mean diameter, at the middle of the thread's depth", 'mm'],
    ['d_c', 'core diameter, at the bottom of the grooves', 'mm'],
    ['p', 'pitch: distance between neighbouring crests', 'mm'],
    ['n', 'number of starts', '—'],
    ['L', 'lead: how far the screw moves in one turn', 'mm'],
    ['λ', 'lead angle: the slope of the unwrapped thread', '°'],
    ['μ', 'coefficient of friction at the thread', '—'],
    ['φ', 'friction angle, tan φ = μ', '°'],
    ['F_t', 'level push on the thread, at the mean radius', 'N'],
    ['N', 'normal force: the push at right angles to the thread', 'N'],
    ['M_r, M_l', 'torque to raise, torque to lower', 'N·m'],
    ['μ_c, R_c', 'coefficient of friction and friction radius at the collar', '—, mm'],
    ['M_c', 'friction torque of the collar', 'N·m'],
    ['F, ℓ', "push on the handle and the handle's length", 'N, mm'],
    ['η', 'efficiency of the thread alone', '%'],
    ['η_o', 'overall efficiency, with the collar', '%'],
    ['λ*, η*', 'best lead angle and the efficiency there', '°, %'],
  ],
  concepts: [
    {
      id: 'starts', title: 'Pitch, starts and lead', figure: 'threeStarts',
      gist: 'In one turn a screw moves by its lead, which is the pitch times the number of starts.',
      body: [
        'Look along a thread. The distance from one crest to the next is the pitch.',
        'A screw can have more than one thread wound side by side. Each one is a start. To see how many there are, count the thread ends at the tip of the screw.',
        'In one turn, the screw moves along its axis by the lead. With one start the lead equals the pitch. With two starts it is twice the pitch, because each thread must climb past its neighbour.',
        'So two screws can look alike, with the same pitch, and still move very different distances in one turn.',
        'A common mistake: "Pitch and lead are the same thing." They are equal only for a single-start screw.',
      ],
      equations: ['L = n p, for n starts of pitch p', 'Travel after turning through an angle: lead × (angle turned / one full turn)'],
      example: `With a pitch of ${pitch} mm, one, two and three starts give leads of ${lead[0]} mm, ${lead[1]} mm and ${lead[2]} mm.`,
      check: {
        task: `A screw has two starts and a pitch of ${pitch} mm. How far does it move in one turn?`,
        options: [`${mm(RIG.pitchM / 2)} mm`, `${pitch} mm`, `${lead[1]} mm`], answer: 2,
        replies: [
          'More starts move the screw farther in a turn, not less. Multiply the pitch by the starts.',
          `${pitch} mm is the pitch. With two starts the screw moves two pitches in one turn.`,
          `Right. The lead is 2 × ${pitch} mm = ${lead[1]} mm.`,
        ],
      },
    },
    {
      id: 'oneTurn', title: 'One turn is a ramp', figure: 'oneTurnFlat',
      gist: 'Unwrap one turn of the thread and it becomes a ramp. Its slope is the lead angle.',
      body: [
        'Cut one turn of the thread along the middle of its depth, and lay it flat. It becomes a straight ramp.',
        'The ramp rises by the lead. Its run is the distance once round that middle circle, π times the mean diameter. Its slope is the lead angle λ.',
        'A square thread has crests and grooves with square corners, and its depth is half its pitch. So its mean diameter is the outside diameter minus half the pitch.',
        'The same ramp can be made steeper in two ways: more lead, or a smaller diameter.',
        'A common mistake: "The rise of the ramp is the pitch." The rise is the lead. For two or more starts the lead is larger than the pitch.',
      ],
      equations: ['d_m = d_o − p/2, for a square thread', 'tan λ = L / (π d_m)'],
      example: `The jack's screw has an outside diameter of ${outside} mm and a pitch of ${pitch} mm. So d_m = ${outside} − ${mm(RIG.pitchM / 2)} = ${dm} mm. The run is π × ${dm} = ${baseRun} mm, the rise is ${lead[0]} mm, and the slope is ${lam[0]}.`,
      check: {
        task: 'Give the same screw three starts. Is the ramp steeper, gentler or the same?',
        options: ['Steeper', 'Gentler', 'The same'], answer: 0,
        replies: [
          `Right. The run stays ${baseRun} mm, but the rise grows from ${lead[0]} mm to ${lead[2]} mm, so the slope goes from ${lam[0]} to ${lam[2]}.`,
          'The rise is the lead, and three starts make the lead three times as large. The run does not change.',
          'The pitch is the same, but the lead is not. Three starts make the ramp rise three times as far.',
        ],
      },
    },
    {
      id: 'raising', title: 'Raising: the crate pushed up the ramp', figure: 'forcesRaising',
      gist: 'Turning the screw up is like pushing a crate up the ramp with a level push.',
      body: [
        "The load is the crate, and the thread is its ramp. The load presses the screw's thread down onto the thread of the fixed nut.",
        "Turning the screw pushes its thread round, along the base of the unwrapped ramp. That is a level push, like a horizontal push on the crate in Friction and inclined plane.",
        'To move up, friction is at its limit and acts down the slope. The friction angle φ is the angle with tan φ = μ. The push that moves the load up is W tan(λ + φ). It acts at the mean radius, half the mean diameter. So the torque at the screw is that push times the mean radius.',
        'The formula only works while λ + φ is below 90°. At 90° or more, no torque can raise the load.',
        `A common mistake: "The push at the thread is the load." The push is much smaller than the load here, ${force(valueOf(one.threadForceRaiseN))} N against ${loadN} N, because the ramp is gentle.`,
      ],
      equations: ['Level push at the mean radius: F_t = W tan(λ + φ), when λ + φ is below 90°', 'Torque to raise: M_r = (W d_m/2) tan(λ + φ)'],
      example: `For the jack, W = ${loadN} N, λ = ${fig(one.leadAngleRad / DEG, 2)}° and φ = ${fig(one.frictionAngleRad / DEG, 2)}°. The push at the thread is ${force(valueOf(one.threadForceRaiseN))} N, and the torque to raise is ${Mr} N·m.`,
      check: {
        task: 'Which takes more torque: raising the load on a steep thread or on a gentle one, with the same mean diameter and μ?',
        options: ['On the steep thread', 'On the gentle thread', 'The same'], answer: 0,
        replies: [
          `Right. tan(λ + φ) grows with λ. With three starts the jack needs ${Mr3} N·m instead of ${Mr} N·m.`,
          'A gentle ramp is easier to push up. It only takes more turns to lift the load the same height.',
          'The load is the same, but the slope is not, and the push depends on the slope.',
        ],
      },
    },
    {
      id: 'lowering', title: 'Lowering: turn it down or hold it back', figure: 'forcesLowering',
      gist: 'Lowering, friction changes direction. The push at the thread is W tan(φ − λ), and the torque is that push times the mean radius. Its sign tells you what your hand must do.',
      body: [
        'Now the load moves down the ramp. Friction acts against that motion, so it points up the slope.',
        'If the thread is gentler than the friction angle, the load will not slide by itself. You must turn the screw down, against friction.',
        'If the thread is steeper than the friction angle, the load drives the screw down. You must hold it back, or it runs away.',
        'One formula covers both. A positive answer means turn it down. A negative answer means hold it back with that much torque.',
        'A common mistake: "Lowering a load needs no torque, because gravity does the work." In a screw that holds its load, the friction the thread can give is more than gravity\'s pull down the slope. So the load stays until you turn.',
      ],
      equations: ['Torque to lower: M_l = (W d_m/2) tan(φ − λ)', 'M_l positive: turn it down; M_l negative: hold it back; M_l zero: the load is on the edge'],
      example: `For the jack, W d_m/2 = ${loadN} N × ${fig(one.meanDiameterM / 2, 4)} m = ${fig((RIG.loadN * one.meanDiameterM) / 2, 0)} N·m. So M_l = ${fig((RIG.loadN * one.meanDiameterM) / 2, 0)} N·m × tan ${fig((one.frictionAngleRad - one.leadAngleRad) / DEG, 3)}° = ${Ml} N·m, turned the lowering way. With three starts the answer is negative: the load must be held back with ${Ml3held} N·m.`,
      check: {
        task: "With the jack's gentle thread, will the load come down by itself when you start lowering?",
        options: ['Yes, gravity brings it down', 'No, you must turn it down', 'Only if the load is heavy enough'], answer: 1,
        replies: [
          'Gravity pulls it down the ramp, but friction can hold more than that pull on this slope.',
          `Right. The slope, ${lam[0]}, is less than the friction angle, ${phi}, so you turn it down with ${Ml} N·m.`,
          'A heavier load pulls harder and also presses harder. Both grow together, so the answer does not change.',
        ],
      },
    },
    {
      id: 'holding', title: 'Does it hold its load?', figure: 'threeRamps',
      gist: 'Let go of the handle. The load stays if the thread is gentler than the friction angle.',
      body: [
        'With no torque on the screw, the loaded thread is a crate resting on a ramp with no push. You know the answer from Friction and inclined plane.',
        'If λ is less than φ, the thread holds its load. The engineering word is self-locking.',
        'If λ is more than φ, the load runs down by itself. The thread is overhauling.',
        'If the two angles are equal, the load is on the edge: the smallest shake can start it.',
        'The load does not appear in this test. A heavy load and a light load behave the same way.',
        'A common mistake: "A coarser thread is always harder to turn, so it is always safer." A larger lead makes the ramp steeper. It is harder to turn up, but it can stop holding the load.',
      ],
      equations: ['λ < φ: holds its load', 'λ = φ: on the edge', 'λ > φ: the load runs down by itself', 'A smooth thread (μ = 0) always lets the load run down'],
      example: `For μ = ${mu} the friction angle is ${phi}. On the jack, one start (${lam[0]}) and two starts (${lam[1]}) hold. Three starts (${lam[2]}) run down.`,
      check: {
        task: 'Three starts move the load three times as far per turn. Will the jack still hold its load, without a collar?',
        options: ['Yes, it holds', 'No, it runs down'], answer: 1,
        replies: [
          `With three starts the slope is ${lam[2]}, steeper than the friction angle of ${phi}. Friction is not enough.`,
          `Right. ${lam[2]} is steeper than ${phi}, so the load runs down by itself.`,
        ],
      },
    },
    {
      id: 'collar', title: 'The collar, added on', figure: 'collar',
      gist: "The ring under the load cup rubs too. Add its friction torque to the thread's, both raising and lowering.",
      body: [
        "In a jack the load sits on a cup that does not turn. The screw's head turns under it. That ring of contact is the collar.",
        'Friction at the collar resists turning, whichever way you turn. So it adds to the torque to raise and also to the torque to lower.',
        'Its torque is the friction force, μ_c W, acting at a radius R_c, the friction radius. Here R_c is a given number.',
        "How R_c comes from the ring's inner and outer sizes depends on what is assumed about how the two faces press together: uniform pressure or uniform wear. The topic Pivot and collar bearings shows both. The formula below holds with either; only the value of R_c changes. No such assumption is made here, because R_c is given.",
        `Because the collar only adds friction, a whole jack may hold its load even when its thread alone would let it run down. With three starts the thread alone would have to be held back with ${Ml3held} N·m, but the collar's friction torque is ${Mc} N·m. Lowering then needs ${Ml3collar} N·m.`,
        `A common mistake: "Collar friction is small, so it can be left out." Here it is ${Mc} N·m of the ${Mrt} N·m needed to raise.`,
      ],
      equations: ['M_c = μ_c W R_c', 'Whole jack: raise M_r + M_c; lower M_l + M_c', 'Push on the handle: F = torque / ℓ'],
      example: `With μ_c = ${muCollar} and R_c = ${mm(RIG.collarFrictionRadiusM)} mm, M_c = ${muCollar} × ${loadN} × ${fig(RIG.collarFrictionRadiusM, 3)} = ${Mc} N·m. Raising now needs ${Mrt} N·m and lowering ${Mlt} N·m.`,
      check: {
        task: 'Does the collar make lowering this jack easier or harder?',
        options: ['Easier', 'Harder', 'No difference'], answer: 1,
        replies: [
          'Friction at the collar never helps you turn. It resists the turning in both directions.',
          `Right. Lowering now needs ${Mlt} N·m instead of ${Ml} N·m.`,
          'The collar turns when you lower as well as when you raise, so it rubs both times.',
        ],
      },
    },
    {
      id: 'efficiency', title: 'Efficiency, and the price of holding', figure: 'efficiencyGraph',
      gist: 'A screw that holds its load wastes more than half of your work in friction.',
      body: [
        'In one turn you put in work: the torque times the angle of one full turn, 2π radians. The load gains its weight times the lead. The efficiency is the second divided by the first.',
        "The thread's efficiency depends only on the two angles, λ and φ. A very gentle thread wastes most of your work: each turn slides a long way round against friction and lifts the load only a little. The efficiency rises as the thread gets steeper, up to a best lead angle, written λ*, and falls again after it. The efficiency at λ* is the best efficiency, η*.",
        'But a thread that holds its load can be no steeper than the friction angle. At that edge its efficiency is (1 − μ²)/2, which is less than one half. So a screw that holds its load is always less than half efficient.',
        'The collar does not get round this. A jack that holds its load is under half efficient too.',
        'A common mistake: "A good screw can be very efficient and also hold its load." It cannot. Holding by friction and wasting little in friction pull against each other.',
      ],
      equations: [
        'η = work on the load / work put in = W L / (2π M_r) = tan λ / tan(λ + φ)',
        'With the collar, the overall efficiency: η_o = W L / (2π (M_r + M_c))',
        'Best lead angle λ* = 45° − φ/2; best efficiency η* = (1 − sin φ)/(1 + sin φ), for μ above 0',
        'On the holding edge: η = (1 − μ²)/2',
      ],
      example: `For μ = ${mu} the best efficiency is ${bestShare} %, at a lead angle of ${bestLead}. That thread is far steeper than ${phi}, so it does not hold. The most a holding thread can reach is ${edgeShare} %. The jack, at ${fig(one.leadAngleRad / DEG, 2)}°, reaches ${percent(valueOf(one.threadEfficiency))} %.`,
      check: {
        task: `Can you make a square-thread jack with μ = ${mu} that holds its load and is 60 % efficient?`,
        options: ['Yes, with the right lead angle', 'No', 'Yes, with a lighter load'], answer: 1,
        replies: [
          '60 % needs a thread steeper than the friction angle, and such a thread lets the load run down.',
          `Right. A thread that holds reaches at most ${edgeShare} % with this μ.`,
          'The load cancels in tan λ / tan(λ + φ). A lighter load changes neither the efficiency nor the holding.',
        ],
      },
    },
  ],
  recap: {
    ideas: [
      'Take-away. A thread is a ramp. It holds its load when the ramp is flatter than the friction angle, and it pays for that with efficiency below one half.',
      'The lead is the pitch times the number of starts.',
      'One turn of the thread, laid flat, is a ramp: it rises by the lead over π times the mean diameter.',
      'Raising moves the load up the ramp and lowering moves it down, so friction changes direction.',
      'A negative lowering torque means you must hold the load back.',
      'The collar adds friction torque both ways.',
      'A screw that holds its load is less than half efficient.',
    ],
    formulas: [
      ['Lead', 'L = n p', 'n starts, pitch p'],
      ['Mean diameter', 'd_m = d_o − p/2', 'square thread, half a pitch deep'],
      ['Lead angle', 'tan λ = L / (π d_m)', 'one turn unwrapped at d_m'],
      ['Torque to raise', 'M_r = (W d_m/2) tan(λ + φ)', 'λ + φ below 90°'],
      ['Torque to lower', 'M_l = (W d_m/2) tan(φ − λ)', 'positive: turn it down; negative: hold it back'],
      ['Holds its load', 'λ < φ for the thread; M_l + M_c above zero for the whole jack', 'on the edge when equal'],
      ['Collar', 'M_c = μ_c W R_c, added to raising and to lowering', 'R_c given here'],
      ['Push on the handle', 'F = torque / ℓ', 'ℓ in metres'],
      ['Efficiency', 'η = W L / (2π M_r) = tan λ / tan(λ + φ)', 'thread alone; with the collar use the total torque'],
      ['Best lead angle', '45° − φ/2, with η = (1 − sin φ)/(1 + sin φ)', 'μ above 0'],
      ['Holding costs efficiency', 'η at most (1 − μ²)/2 for a thread that holds', 'μ up to about 0.58; rougher threads that hold are poorer still; a jack that holds is under 50 % too'],
    ],
    mistakes: [
      { wrong: 'Pitch and lead are the same thing', right: 'Lead = pitch × starts; they are equal only for one start' },
      { wrong: 'Lowering a load needs no torque', right: 'A screw that holds its load must be turned down against friction' },
      { wrong: 'A screw can be very efficient and also hold its load', right: 'A screw that holds its load is less than half efficient' },
      { wrong: 'Collar friction is small enough to leave out', right: 'It can be a large part of the torque, and it can make a jack hold a load that its thread alone would let run down' },
      { wrong: 'A coarser thread is always harder to turn and so always safer', right: 'It is harder to raise, but its steeper slope can let the load run down' },
    ],
    limits: "This topic uses a square thread with all its contact at the middle of its depth, and one coefficient of friction, the same at rest and turning. A real thread that just holds when still may run back once it is moving or shaken. The collar's friction radius is given. Nothing is said about speed, heat, wear, strength or whether a real jack is safe. The coefficients are teaching values.",
    recall: [
      { objective: 'LO1', prompt: `A screw has two starts and a pitch of ${pitch} mm. What does its ramp rise in one turn?`, answer: `The lead, 2 × ${pitch} = ${lead[1]} mm.` },
      { objective: 'LO2', prompt: 'The torque to lower comes out negative. What must your hand do?', answer: 'Hold the screw back with a torque of that size, because the load drives it down.' },
      { objective: 'LO3', prompt: 'Why is a screw that holds its load less than half efficient?', answer: 'To hold, its slope can be no steeper than the friction angle, and even on that edge the efficiency is only (1 − μ²)/2.' },
    ],
  },
};

/** The word list of the Recap, which `LessonData` has no field for: plain words, the engineering word, the unit. */
export const glossary: readonly (readonly [plain: string, word: string, unit: string])[] = [
  ['distance from one crest to the next', 'pitch, p', 'mm'],
  ['threads wound side by side', 'starts, n', '—'],
  ['how far the screw moves in one turn', 'lead, L', 'mm'],
  ["diameter at the middle of the thread's depth", 'mean diameter, d_m', 'mm'],
  ['diameter at the bottom of the grooves', 'core diameter, d_c', 'mm'],
  ['slope of one turn laid flat', 'lead angle, λ', '°'],
  ['the slope at which friction only just holds', 'friction angle, φ', '°'],
  ['turning effect', 'torque, M', 'N·m'],
  ['how much rubbing grips for each push', 'coefficient of friction, μ', '—'],
  ['holds its load with no one turning', 'self-locking', '—'],
  ['the load runs down by itself', 'overhauling', '—'],
  ['ring that rubs under the load cup', 'collar', '—'],
  ["radius where the collar's friction can be taken to act", 'friction radius, R_c', 'mm'],
  ['share of your work that reaches the load', 'efficiency, η', '%'],
];
/** The next and previous topics of the Recap. */
export const neighbours = {
  next: { title: 'Pivot and collar bearings', note: "Where the collar's friction radius comes from. Coming soon." },
  back: [
    { to: '/lab/F01/concepts', title: 'Friction and inclined plane', note: 'For the ramp.' },
    { to: '/lab/M01/concepts', title: 'Links, joints and constrained motion', note: 'For the screw pair.' },
  ],
} as const;

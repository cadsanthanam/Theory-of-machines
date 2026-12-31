// D10 reading text: Overview, Concepts (one quick check each), Recap, the figure captions and the words of the three activities.
// The wording is the audited lesson manuscript (draft/content.md), with point and link numbers written as subscripts and the
// prerequisite topics named by their titles. Every number is computed from model.ts and compared with draft/fixtures.json by
// tests/content.test.ts. What each activity shows after its action is worded in view.ts.
import type { LessonData } from '../../src/shared/gears/lesson';
import { CASES, practice, worked } from './content';
import type { PinCase } from './content';
import type { D10Params, D10Query, Vec } from './model';
import { metadata } from './topic';
import { DEG, LAB_CASES, LOAD_NM, SECONDS_PER_TURN, fig, paramsOf, queryOf, sig, turnOf } from './view';
import type { Activity, LabCaseId } from './view';

// ---- The model's answers for the preset linkage.
const at = (c: PinCase, change: Partial<D10Params> = {}): D10Query => queryOf({ ...c.params, ...change }, c.thetaDeg * DEG);
const size = (p: Vec) => Math.hypot(p[0], p[1]);
const s4 = (x: number) => sig(x, 4);
const part = (x: number) => (Math.abs(x - Math.round(x)) < 1e-9 ? fig(x, 0) : s4(x));
const pair = (p: Vec) => `(${part(p[0])}, ${part(p[1])})`;
const minus = (p: Vec): Vec => [-p[0], -p[1]];

const flat = CASES.P001;
const q = at(flat);
const fast = q.torqueNm, at10 = at(flat, { crankSpeedRadPerS: 10 }), at50 = at(flat, { crankSpeedRadPerS: 50 });
const slowLoad = at(CASES.P005);
const load = LOAD_NM, loaded = at(flat, { rockerLoadCoupleNm: load });
const upright10 = at(flat, { plane: 'vertical', crankSpeedRadPerS: 10 });
const weights = at(flat, { plane: 'vertical', crankSpeedRadPerS: 0 });
const uprightSlowLoad = at(flat, { plane: 'vertical', crankSpeedRadPerS: 0, rockerLoadCoupleNm: load });
const turn = turnOf(flat.params), slowTurn = turnOf(paramsOf({ speedRadS: 0, load: true, plane: 'horizontal' }));
const peak = turn.peakPins.F32!;
const stops = turn.rockerStopsRad.map((a) => a / DEG);
const swing = turn.rockerSwingRad!, loadWork = slowTurn.loadWorkPerSwingJ!;
const stopped = turn.rockerStopsRad.map((a) => queryOf(CASES.P005.params, a));
const least = turn.least!, greatest = turn.greatest!;
const everyThirty = Array.from({ length: 12 }, (_, i) => queryOf(flat.params, 30 * i * DEG).torqueNm);
const stopList = `${s4(stops[0]!)}° and ${fig(stops[1]!, 0)}°`;
const t = q.powerTermsW;
const frame2 = minus(q.F12.vectorN), frame4 = minus(q.F14.vectorN);
const weightsOverInertia10 = Math.abs(weights.torqueNm / at10.torqueNm), weightsOverInertia100 = Math.abs(weights.torqueNm / fast);

export const lesson: LessonData = {
  topicId: metadata.id,
  overview: {
    question: 'How much harder must the pins work when the linkage runs fast?',
    paragraphs: [
      'A packaging machine rocks an arm back and forth with a four-bar linkage. When it runs fast, its pins wear quickly.',
      'You will meet one linkage all the way through. The crank is 30 mm, the coupler 60 mm, the rocker 70 mm and the frame 80 mm. The crank turns at a steady 100 rad/s.',
      'Before you start, also recall Newton’s second law, the turning effect (moment) of a force, and a free-body diagram of a body at rest.',
    ],
    guess: 'The crank turns at a steady speed and nothing loads the rocker. What torque does the crank need? (a) None, because the speed is steady. (b) A torque that is the same all the way round. (c) A torque that changes all the way round.',
    guessNote: 'Write your guess down. The third experiment will answer it.',
    figure: 'linkage',
    figureTitle: 'Figure 1. The linkage',
    prior: [
      { to: '/lab/M03/concepts', label: 'Four-bar chain and inversions', text: 'Which link is the crank, the coupler, the rocker and the frame.' },
      { to: '/lab/K01/concepts', label: 'Relative velocity: four-bar', text: 'The speeds of A and B and how fast each link turns.' },
      { to: '/lab/K05/concepts', label: 'Four-bar acceleration', text: 'The accelerations of A and B and how fast the turning of each link changes.' },
    ],
  },
  scope: 'The links are stiff and the pins have no friction. The crank turns at a steady speed. Its own mass centre sits on its pivot, so the crank needs no inertia force. The coupler and the rocker are thin uniform bars, so each mass centre is at the middle. A load on the rocker, when there is one, is a steady couple that never changes. The linkage lies flat unless a case says it stands upright; then the weights act as well. Left out: a slider-crank with a heavy connecting rod, a crank that speeds up or slows down, friction, force polygons drawn to scale, balancing of linkages, six-bar linkages and bending links. Also left out are the single offset force that can stand for a link’s inertia force and inertia couple together, the two-point-mass model of a link, and the correction couple that goes with that model. Draft content, faculty review pending.',
  symbols: [
    ['O₂, O₄', 'Fixed pivots of the crank and of the rocker', '—'],
    ['A, B', 'Pin between crank and coupler; pin between coupler and rocker', '—'],
    ['G₃, G₄', 'Mass centres of the coupler and of the rocker', '—'],
    ['θ₂', 'Crank angle from the frame line, counter-clockwise', 'degree'],
    ['ω₂', 'Crank speed, steady, counter-clockwise positive', 'rad/s'],
    ['ω₃, ω₄', 'Angular velocities of the coupler and the rocker', 'rad/s'],
    ['α₃, α₄', 'Angular accelerations of the coupler and the rocker', 'rad/s²'],
    ['a_A, a_B', 'Accelerations of the pins A and B', 'm/s²'],
    ['a_G₃, a_G₄', 'Accelerations of the two mass centres', 'm/s²'],
    ['m₂, m₃, m₄', 'Masses of crank, coupler and rocker', 'kg'],
    ['I₃, I₄', 'Moments of inertia of coupler and rocker about their mass centres', 'kg·m²'],
    ['Fᵢⱼ', 'Force of link i on link j. Link 1 is the frame, 2 the crank, 3 the coupler, 4 the rocker', 'N'],
    ['T', 'Torque on the crank from its shaft, counter-clockwise positive', 'N·m'],
    ['M₄', 'Load couple on the rocker, counter-clockwise positive', 'N·m'],
    ['g', 'Gravity: an arrow of size 9.80665 m/s² that points straight down; zero when the linkage lies flat', 'm/s²'],
    ['P₃, P₄', 'Weight plus inertia force on the coupler, and on the rocker', 'N'],
    ['C₃, C₄', 'All couples on the coupler, and on the rocker', 'N·m'],
    ['u, w', 'Arrows from O₄ to B, and from A to B', 'm'],
  ],
  concepts: [
    { id: 'mass-centres', title: 'The mass centres move with the pins', gist: 'The middle of a link accelerates halfway between its two ends.', figure: 'accelerations',
      body: [
        'The links of this linkage never move steadily. The coupler and the rocker speed up, slow down and turn back. Something must push them to do it, and that push comes through the pins.',
        'Here is the one idea of this topic. A moving link needs a force to speed up its mass centre, and a couple to change how fast it turns. At a given crank angle, both grow with the square of the crank speed.',
        'The four-bar acceleration topic gave you the accelerations of A and B. It also gave how fast the turning of the coupler and of the rocker changes. Each link here has its mass centre G at its middle.',
        'A point halfway along a stiff link has the average of the accelerations of its ends. For the coupler the ends are A and B. For the rocker one end, O₄, is fixed, so its acceleration is zero.',
      ],
      equations: ['a_G₃ = (a_A + a_B) / 2', 'a_G₄ = a_B / 2'],
      example: `At 100 rad/s with the crank at 90°, a_A = ${pair(q.aA)} m/s² and a_B = ${pair(q.aB)} m/s². So a_G₃ = ${pair(q.aG3)} m/s², of size ${s4(size(q.aG3))} m/s². And a_G₄ = ${pair(q.aG4)} m/s², of size ${s4(size(q.aG4))} m/s².`,
      check: { task: 'How does the acceleration of the middle of the rocker compare with that of its tip B?', options: ['Half as large, same direction.', 'The same.', 'Twice as large.'], answer: 0,
        replies: ['Right. O₄ does not accelerate, so the middle has half of a_B.', 'Not quite. Points nearer the fixed pivot accelerate less.', 'Not quite. The tip is farthest from the pivot, so it accelerates most.'] } },
    { id: 'inertia-load', title: 'Inertia force and inertia couple', gist: 'Add a force −m a_G at G and a couple −I α, and the moving link balances like a body at rest.', figure: 'inertia',
      body: [
        'A mass centre that accelerates needs a net force m a_G. A link whose turning speed changes needs a net couple I α about its mass centre.',
        'We can write these needs in another way. Draw an extra force on the link, the inertia force, equal to −m a_G. It acts at the mass centre and points against the acceleration. Draw an extra couple, the inertia couple, equal to −I α. It turns against α.',
        'With these two added, all the forces on the link add up to zero, and so do all their moments. You can then use the rules you know from bodies at rest.',
        'For a thin uniform bar of mass m and length L, I = m L² / 12 about the middle.',
      ],
      equations: ['inertia force = −m a_G, acting at G', 'inertia couple = −I α', 'uniform bar: I = m L² / 12'],
      example: `The coupler has 0.20 kg and I = ${fig(flat.params.couplerInertiaKgM2, 6)} kg·m². Its inertia force is ${pair(q.inertiaForce3.vectorN)} N, of size ${sig(q.inertiaForce3.sizeN)} N. Its inertia couple is ${sig(q.inertiaCouple3Nm)} N·m, which is clockwise. The rocker has 0.24 kg and I = ${fig(flat.params.rockerInertiaKgM2, 6)} kg·m². Its inertia force has size ${sig(q.inertiaForce4.sizeN)} N and its couple is ${sig(q.inertiaCouple4Nm)} N·m.`,
      check: { task: 'Where does the coupler’s inertia force act?', options: ['At pin A.', 'At pin B.', 'At the middle of the coupler.'], answer: 2,
        replies: ['Not quite. The pin force acts at A. The inertia force belongs to the mass.', 'Not quite. The pin force acts at B. The inertia force belongs to the mass.', 'Right. It acts at the mass centre.'] } },
    { id: 'free-bodies', title: 'One free-body diagram for each link', gist: 'Draw each link alone with every force on it, and give each pin one pair of equal and opposite forces.', figure: 'three-diagrams',
      body: [
        'Draw the crank, the coupler and the rocker apart. On each one put the pin forces at its two ends. Add its weight if the linkage stands upright. Add the load couple on the rocker. Add the inertia force and the inertia couple.',
        'At a pin, two links push on each other. The force of link i on link j is Fᵢⱼ. The force of link j on link i is Fⱼᵢ, equal and opposite. So each pin gives one unknown force, not two.',
        'The crank also has the torque T from its shaft. Count the unknowns: four pin forces with two parts each, and T. That makes nine. Three links with three balance equations each give nine equations.',
      ],
      equations: ['Fⱼᵢ = −Fᵢⱼ at every pin', 'on each link: sum of forces = 0, sum of moments = 0, with the inertia force and couple included'],
      example: 'At pin B the rocker pushes the coupler with F₄₃. The coupler pushes the rocker with F₃₄ = −F₄₃.',
      check: { task: 'At pin B the rocker pushes the coupler up and to the right. Which way does the coupler push the rocker?', options: ['Down and to the left.', 'Up and to the right.', 'It does not push back.'], answer: 0,
        replies: ['Right. The two forces are equal and opposite.', 'Not quite. That would leave the pin with a net force.', 'Not quite. A pin always acts on both links.'] } },
    { id: 'solution-order', title: 'Solve link by link, rocker first', gist: 'Two moment equations give the force at B; the force sums then give everything else.', figure: 'order',
      body: [
        'Directions: x to the right, y up, counter-clockwise positive. For two arrows p and q in the plane, p × q = pₓ q_y − p_y qₓ. A force F at a place r from a point turns about that point with the moment r × F.',
        'Places are measured from O₂. In a formula the letter of a point, such as A, G₃ or O₄, also stands for the arrow from O₂ to that point. So A × F₃₂ uses the arrow from O₂ to A, and G₄ − O₄ is the arrow from O₄ to G₄. The problems give lengths in mm; change them to metres in every moment.',
        'Start with the rocker. Take moments about O₄. The unknown force at O₄ has no moment there, so only F₄₃ is unknown.',
        'Go to the coupler. Take moments about A. The unknown force at A drops out, and again only F₄₃ is unknown.',
        'These are two equations for the two parts of F₄₃. After that each force sum gives one more pin force. The crank’s moment about O₂ gives the driving torque.',
        'More: the two equations fail only when the coupler and the rocker lie in one straight line. Then D = 0 and the pin forces have no single value. Our linkage never gets there.',
      ],
      equations: ['P₄ = weight + inertia force of the rocker; C₄ = inertia couple + load couple', 'rocker about O₄: u × F₄₃ = k₁, with k₁ = (G₄ − O₄) × P₄ + C₄', 'coupler about A: w × F₄₃ = k₂, with k₂ = −[(G₃ − A) × P₃ + C₃]',
        'D = u × w; F₄₃ₓ = (k₁ wₓ − uₓ k₂) / D; F₄₃y = (k₁ w_y − u_y k₂) / D', 'F₁₄ = F₄₃ − P₄; F₃₂ = F₄₃ + P₃; F₁₂ = −F₃₂ − m₂ g; T = −A × F₃₂'],
      example: `At 100 rad/s with the crank at 90° and no load, F₄₃ has size ${sig(q.F43.sizeN)} N. The driving torque is +${sig(fast)} N·m.`,
      check: { task: 'Why start with the rocker and the coupler, not the crank?', options: ['Their moment equations leave only the force at B unknown.', 'The crank has no forces on it.', 'The rocker is always the heaviest link.'], answer: 0,
        replies: ['Right. Each moment centre removes one unknown force.', 'Not quite. The crank carries the force at A and the force at O₂.', 'Not quite. The order does not depend on the masses.'] } },
    { id: 'power-check', title: 'Check the torque by power', gist: 'The power put in equals the rate at which the links gain kinetic energy.', figure: 'power',
      body: [
        'A pin with no friction does no work overall. So the power from the crank shaft, plus the power from the load and from the weights, goes into the motion of the links. The torque power is T ω₂. The load power is M₄ ω₄.',
        'The links gain kinetic energy at the rate of m a_G · v_G plus I α ω, added over the coupler and the rocker. The crank adds nothing, because it turns steadily about its mass centre.',
        'This gives T a second way. If the two answers disagree, one of them has a mistake.',
        'When the linkage turns very slowly in a flat plane, the kinetic energy hardly changes. Then T ω₂ + M₄ ω₄ = 0: the crank puts in what the load takes.',
      ],
      equations: ['T ω₂ + M₄ ω₄ + sum of m g · v_G = sum of (m a_G · v_G + I α ω)', 'very slow, flat: T = −M₄ ω₄ / ω₂'],
      example: `In our linkage at 100 rad/s with the crank at 90°, the four terms add to ${s4(q.kineticEnergyRateW)} W. With no load and no weight, T = ${s4(q.kineticEnergyRateW)} / 100 = ${sig(q.torqueByPowerNm)} N·m, as before.`,
      check: { task: `The links gain kinetic energy at ${s4(q.kineticEnergyRateW)} W while the crank turns at 100 rad/s, with no load and no weight. What is T?`, options: [`${sig(fast)} N·m.`, `${s4(q.kineticEnergyRateW * 100)} N·m.`, `${s4(q.kineticEnergyRateW)} N·m.`], answer: 0,
        replies: ['Right. Divide the power by the speed.', 'Not quite. Power is torque times speed, so divide, do not multiply.', 'Not quite. That is the power in watts, not the torque.'] } },
    { id: 'speed-squared', title: 'Speed counts twice', gist: 'At the same crank angle, twice the speed needs four times the inertia forces.', figure: 'torque-speed',
      body: [
        'At one crank angle every acceleration of the linkage grows with the square of the crank speed. So the inertia forces and couples do too. With no weight and no load, the pin forces and the torque follow them.',
        'Weight does not grow with speed, and neither does a steady load. When these act too, only the inertia part grows with the square.',
        `More: stand the linkage upright at 10 rad/s, with the crank still at 90°. The weights then give ${s4(weights.torqueNm)} N·m and the inertia only +${sig(at10.torqueNm)} N·m. The weights matter ${sig(weightsOverInertia10)} times as much. At 100 rad/s they matter only ${sig(weightsOverInertia100)} times as much.`,
      ],
      equations: ['no weight, no load: forces and T grow as ω₂²', 'in general: answer = slow-turning part (weight and load) + inertia part'],
      example: `With the crank at 90° and no load, the torque is ${sig(at10.torqueNm)} N·m at 10 rad/s, ${sig(at50.torqueNm)} N·m at 50 rad/s and ${sig(fast)} N·m at 100 rad/s. The force at pin A is ${sig(at10.F32.sizeN)} N, ${sig(at50.F32.sizeN)} N and ${sig(q.F32.sizeN)} N.`,
      check: { task: 'The crank runs ten times as fast, with no weight and no load. How many times the torque?', options: ['10.', '100.', '1000.'], answer: 1,
        replies: ['Not quite. Accelerations grow with the square of the speed.', 'Right. Ten squared is a hundred.', 'Not quite. The square, not the cube.'] } },
    { id: 'over-a-turn', title: 'Over a turn the torque goes both ways', gist: 'At a steady speed the crank pushes at some angles and holds back at others, and the average is zero.', figure: 'turn',
      body: [
        'The links gain kinetic energy in one part of the turn and give it back in another. While they gain it, the crank must push. While they give it back, the crank must hold back.',
        'After one turn everything is where it started, with the same speeds. So the work put in over a whole turn is zero, when nothing is lost to friction. A steady couple on the rocker does not change this. It resists while the rocker swings one way and helps while it swings back.',
        'More: a real linkage has friction, so a real motor must give some torque on average.',
      ],
      equations: ['average of T over one turn = 0 (steady speed, no friction, steady load couple)'],
      example: `At 100 rad/s with no load, T reaches +${sig(greatest.torqueNm)} N·m near ${fig(greatest.angleRad / DEG, 0)}° and ${sig(least.torqueNm)} N·m near ${fig(least.angleRad / DEG, 0)}°. The rocker swings through ${sig(swing / DEG)}°. With a 1.5 N·m couple on it, the load takes ${s4(loadWork)} J on one swing and gives it back on the other.`,
      check: { task: 'Over one whole turn at a steady speed, what does the crank do with energy?', options: ['It puts energy in.', 'It takes energy out.', 'Neither: what goes in comes back.'], answer: 2,
        replies: ['Not quite. The links end with the same speeds as they began.', 'Not quite. The links have not lost any energy either.', 'Right. The work over the turn is zero.'] } },
    { id: 'frame-force', title: 'The frame feels the shake', gist: 'The force of the moving links on the frame is their weights plus their inertia forces.', figure: 'frame',
      body: [
        'Add up the forces on all three moving links. The pin forces at A and B come in equal and opposite pairs, so they cancel. What is left is the force at O₂ and at O₄, and these balance the weights and inertia forces.',
        'So the frame feels the weights of the links plus the inertia forces of the coupler and the rocker. The inertia part changes all the time and shakes the machine. Balancing tries to make it small. The frame also feels a turning effect, from where these forces act and from the crank’s shaft. That turning effect is left out here.',
      ],
      equations: ['force on the frame = −(F₁₂ + F₁₄) = sum of m g − sum of m a_G'],
      example: `At 100 rad/s with the crank at 90°, the crank pushes the frame at O₂ with ${pair(frame2)} N. The rocker pushes it at O₄ with ${pair(frame4)} N. Together they give ${pair(q.frameForce.vectorN)} N.`,
      check: { task: 'Do the forces at pin B add to the force on the frame?', options: ['No. They act between two moving links and cancel.', 'Yes, both of them.', 'Only the one on the rocker.'], answer: 0,
        replies: ['Right. A pair of equal and opposite forces adds to zero.', 'Not quite. Both act inside the linkage, and they cancel.', 'Not quite. Its partner on the coupler cancels it.'] } },
  ],
  recap: {
    ideas: [
      'A moving link needs a force m a_G at its mass centre and a couple I α.',
      'Draw them reversed, as the inertia force and couple, and each link balances like a body at rest.',
      'Solve the rocker and the coupler first; the force at B unlocks the rest.',
      'The power put in equals the rate at which the links gain kinetic energy.',
      'At the same crank angle the inertia forces grow with the square of the speed, so a fast linkage works its pins far harder.',
      'At a steady speed the average torque over a turn is zero when nothing is lost.',
    ],
    formulas: [
      ['Inertia force and couple', '−m a_G at G; −I α', 'stiff link; a_G and α from the acceleration analysis'],
      ['Mass-centre acceleration', 'a_G₃ = (a_A + a_B)/2; a_G₄ = a_B/2', 'mass centre at mid-length'],
      ['Uniform bar', 'I = m L²/12', 'thin and uniform'],
      ['Pin pairs', 'Fⱼᵢ = −Fᵢⱼ', 'every pin'],
      ['Order of solution', 'rocker about O₄, coupler about A, then F₁₄, F₃₂, F₁₂; T = −A × F₃₂', 'crank mass centre at O₂'],
      ['Power balance', 'T ω₂ + M₄ ω₄ + sum of m g · v_G = sum of (m a_G · v_G + I α ω)', 'pins without friction; steady crank with its mass centre at O₂'],
      ['Very slow turning', 'T = −M₄ ω₄/ω₂', 'flat linkage'],
      ['Speed', 'forces and T grow as ω₂²', 'same angle, no weight, no load'],
      ['Over a turn', 'average T = 0', 'steady speed, no friction, steady load couple'],
    ],
    mistakes: [
      { wrong: 'A linkage at steady speed needs no torque beyond the load.', right: 'It does: its links speed up and slow down.' },
      { wrong: 'The inertia force acts at the pin.', right: 'It acts at the mass centre.' },
      { wrong: 'The inertia couple can be left out.', right: 'A turning link needs −I α as well.' },
      { wrong: 'Twice the speed, twice the forces.', right: 'Four times the inertia forces.' },
      { wrong: 'The torque is the same at every crank angle.', right: 'It changes all round the turn and even changes sign.' },
      { wrong: 'Each pin has two separate forces to find.', right: 'The two are one pair, equal and opposite.' },
    ],
    limits: 'The links are stiff, the pins have no friction, the crank speed is steady and the load couple never changes. Real pins have friction, so a real motor must give some torque on average. Nothing here tells you about strength, wear or safety. Next topic: Governors.',
    recall: [
      { objective: 'LO1', prompt: 'Where does the inertia force act, and which way?', answer: 'At the mass centre, against its acceleration.' },
      { objective: 'LO2', prompt: 'Which two moment equations give the force at B?', answer: 'The rocker about O₄ and the coupler about A.' },
      { objective: 'LO3', prompt: 'How can you check the driving torque?', answer: 'By a power balance: power in equals the rate of kinetic energy.' },
      { objective: 'LO4', prompt: 'At the same angle, twice the speed: what happens to the inertia forces?', answer: 'They become four times as large.' },
    ],
  },
};

/** The captions of the figures: the title and the words that stand for the drawing. */
export const FIGURES: Readonly<Record<string, { readonly title: string; readonly text: string }>> = {
  linkage: { title: 'Figure 1. The linkage', text: 'A level frame with two fixed pivots 80 mm apart, O₂ on the left and O₄ on the right. The 30 mm crank stands straight up at O₂, labelled 100 rad/s. The 60 mm coupler goes right and up from A to B. The 70 mm rocker goes from B down to O₄.' },
  accelerations: { title: 'Figure 2, part 1. The accelerations', text: `At 100 rad/s with the crank at 90°: a_A is ${pair(q.aA)} m/s², straight down from A, and a_B is ${pair(q.aB)} m/s², down and to the left from B. At the middle of the coupler a_G₃ is ${pair(q.aG3)} m/s², and at the middle of the rocker a_G₄ is ${pair(q.aG4)} m/s².` },
  inertia: { title: 'Figure 2, part 2. The coupler with its inertia load', text: `The coupler alone. The dashed inertia force at its middle is ${pair(q.inertiaForce3.vectorN)} N, of size ${sig(q.inertiaForce3.sizeN)} N, up and to the right, opposite to a_G₃ = ${pair(q.aG3)} m/s². The dashed curved arrow is the inertia couple, ${sig(-q.inertiaCouple3Nm)} N·m clockwise, opposite to the angular acceleration.` },
  'three-diagrams': { title: 'Figure 3. The three diagrams', text: `Three separate links at 100 rad/s with the crank at 90°. The pin forces have size ${sig(q.F32.sizeN)} N at A, ${sig(q.F43.sizeN)} N at B, ${sig(q.F12.sizeN)} N at O₂ and ${sig(q.F14.sizeN)} N at O₄. The dashed inertia forces are ${sig(q.inertiaForce3.sizeN)} N on the coupler and ${sig(q.inertiaForce4.sizeN)} N on the rocker, with clockwise inertia couples of ${sig(-q.inertiaCouple3Nm)} and ${sig(-q.inertiaCouple4Nm)} N·m. The crank has T = ${sig(fast)} N·m counter-clockwise. Every arrow at a pin on one link has an equal, opposite partner on the neighbouring link.` },
  order: { title: 'Figure 4. The order of solution', text: 'A numbered path: 1, the rocker, moments about O₄; 2, the coupler, moments about A, which with step 1 gives the force at B; 3, force sums for the other pins; 4, the crank, moments about O₂, which gives T.' },
  power: { title: 'Figure 5. Where the power goes', text: `The four terms are: coupler moving +${s4(t.couplerMoving)} W, coupler turning ${s4(t.couplerTurning)} W, rocker moving +${s4(t.rockerMoving)} W and rocker turning +${s4(t.rockerTurning)} W. Three terms add and one takes away, and the total, ${s4(q.kineticEnergyRateW)} W, is as tall as the bar for the crank’s power.` },
  'torque-speed': { title: 'Figure 6. Torque against speed', text: `A curve through ${sig(at10.torqueNm)} N·m at 10 rad/s, ${sig(at50.torqueNm)} N·m at 50 rad/s and ${sig(fast)} N·m at 100 rad/s. It is almost flat at low speed and climbs steeply at high speed.` },
  turn: { title: 'Figure 7. One turn', text: `At 100 rad/s with no load, a wavy curve that starts at ${sig(everyThirty[0]!)} N·m at 0°, has its lowest value, ${sig(least.torqueNm)} N·m, near ${fig(least.angleRad / DEG, 0)}° and its highest, +${sig(greatest.torqueNm)} N·m, near ${fig(greatest.angleRad / DEG, 0)}°. The rocker stops are marked at ${stopList}. The areas above and below zero are equal.` },
  frame: { title: 'Figure 8. The force on the frame', text: `At 100 rad/s with the crank at 90°: an arrow of ${pair(frame2)} N at O₂ and one of ${pair(frame4)} N at O₄. Their total, ${pair(q.frameForce.vectorN)} N, points up and a little to the right.` },
};

// ---- The words of the three activities.
export interface ActivityText {
  readonly title: string;
  readonly start: string;
  /** A guess that is not marked. */
  readonly predict: string;
  readonly options: readonly string[];
  readonly act: string;
  readonly lookFor: string;
  readonly why: string;
  readonly more: string;
}
/** The heading of the problem's card: the Solved page numbers each list by position. */
function cardOf(id: LabCaseId): string {
  const example = worked.findIndex((p) => p.id === 'D10-' + id);
  return example >= 0 ? `Worked example ${example + 1}` : `Practice ${practice.findIndex((p) => p.id === 'D10-' + id) + 1}`;
}
/** How the case stood when it was opened. It stays true after the learner has changed something. */
export function labCaseWords(id: LabCaseId): string {
  const c = LAB_CASES[id];
  const pace = c.speedRadS === 0 ? 'turned very slowly' : `turning at ${c.speedRadS} rad/s`;
  return `Opened from ${cardOf(id)}. At the start the linkage ${c.plane === 'vertical' ? 'stood upright' : 'lay flat'}, ${pace}, with the crank at ${c.thetaDeg}° and ${c.load ? `a load of ${Math.abs(LOAD_NM)} N·m on the rocker` : 'no load'}.`;
}

export const ACTIVITIES: Readonly<Record<Activity, ActivityText>> = {
  1: { title: 'Slowly, with a load',
    start: 'The linkage is flat with the crank at 90°. A couple of 1.5 N·m turns the rocker clockwise.',
    predict: 'Which pin carries the most force: O₂, A, B, O₄, or are they all the same?',
    options: ['O₂', 'A', 'B', 'O₄', 'They are all the same'],
    act: 'Choose Turn slowly. Then move the crank with the cursor.',
    lookFor: 'The force at each pin and the torque the crank needs.',
    why: `Turning slowly, the links need no force to speed them up. While the linkage lies flat their weights do nothing either, so the coupler is pushed only at its two ends: the two forces lie along it and are equal. The crank puts in just the power the load takes. At 90°, T = 1.5 × ${s4(slowLoad.omega4OverOmega2)} = ${sig(slowLoad.torqueNm)} N·m, where ${s4(slowLoad.omega4OverOmega2)} is ω₄ / ω₂.`,
    more: `The two rocker stop buttons above set the crank to ${stopList}. With the linkage flat the rocker stops there and the crank needs no torque, although the pins still carry the load: ${sig(stopped[0]!.F32.sizeN)} N at ${s4(stops[0]!)}° and ${sig(stopped[1]!.F32.sizeN)} N at ${fig(stops[1]!, 0)}°. Over a turn the torque runs from ${sig(slowTurn.least!.torqueNm)} to +${sig(slowTurn.greatest!.torqueNm)} N·m. Stand the linkage upright: the weights alone ask for ${sig(weights.torqueNm)} N·m, so with the load the crank needs ${sig(uprightSlowLoad.torqueNm)} N·m at 90°, and the pins no longer carry equal forces.` },
  2: { title: 'Now fast',
    start: 'The same linkage, flat, crank at 90°, with no load.',
    predict: 'At 100 rad/s, how many times the torque of 10 rad/s: 10, 100 or 1000?',
    options: ['10', '100', '1000'],
    act: 'Run it at 10, then 50, then 100 rad/s.',
    lookFor: 'The torque and the force at pin A at each speed.',
    why: 'At the same crank angle every acceleration grows with the square of the speed. With no load and the linkage flat, only the accelerations call for force.',
    more: `The inertia forces can be drawn dashed at the middles of the coupler and the rocker. Put the 1.5 N·m load back: at 100 rad/s the torque is ${s4(loaded.torqueNm)} N·m, which is ${sig(fast)} plus ${sig(slowLoad.torqueNm)}. With the load on, ten times the speed no longer gives a hundred times the torque. Stand the linkage upright at 10 rad/s with no load: the torque is ${sig(upright10.torqueNm)} N·m, so the crank holds back.` },
  3: { title: 'Round a turn',
    start: 'The linkage is at 90°, flat, with no load.',
    predict: 'Over one turn, does the crank put in energy, take it out, or neither?',
    options: ['It puts energy in', 'It takes energy out', 'Neither'],
    act: 'Press Play and watch one full turn. Then move the cursor along the curve.',
    lookFor: 'Where the torque is above zero and where it is below.',
    why: 'The links gain kinetic energy and then give it back. After one turn they move just as they did at the start.',
    more: `The turn takes ${SECONDS_PER_TURN} s on screen; at 100 rad/s the real turn takes ${sig((2 * Math.PI) / 100)} s. The largest push is at ${fig(greatest.angleRad / DEG, 1)}° and the largest hold-back at ${fig(least.angleRad / DEG, 1)}°. The rocker stops at ${s4(stops[0]!)}° and at ${fig(stops[1]!, 0)}°. Pin forces also rise and fall: the force at A reaches ${sig(peak.sizeN)} N at ${fig(peak.angleRad / DEG, 1)}°. The torque every 30° from 0° is, in N·m: ${everyThirty.map((v) => sig(v)).join(', ')}.` },
};

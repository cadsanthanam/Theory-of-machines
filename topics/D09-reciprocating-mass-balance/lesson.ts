// D09 reading text: Overview, Concepts (one quick check each), Recap and the figure captions with their text alternatives.
// The wording is the audited lesson manuscript (draft/content.md). Every number is computed from model.ts and compared with
// draft/fixtures.json by tests/content.test.ts. Wording is draft and has had no faculty review.
import type { LessonData } from '../../src/shared/gears/lesson';
import { PRESET } from './model';
import type { Order, Params, RunData } from './model';
import { CASES, paramsOf } from './content';
import { at, degrees, engineCase, EXPERIMENT, fig, mm, numberOf, radians, rpmOf, shareCase, sig, solved, terms, trimmed } from './view';

const preset = solved(PRESET), P = preset.primaryAmplitude, S = preset.secondaryAmplitude;
const omega = PRESET.crankSpeedRadS, rpm = rpmOf(omega);
const stops = preset.stopForces, atOuter = stops.extendedN, atInner = -stops.foldedN;
const quarter = at(PRESET, Math.PI / 2).cylinders[0]!;
const listed = (parts: readonly string[]) => (parts.length === 1 ? parts[0]! : `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}`);
const mmText = (m: number) => `${fig(mm(m), 0)} mm`;
const degs = (values: readonly number[]) => values.map((v) => `${v}°`);
/** The arrows of an engine of the Experiment: their angles, and whether they close or how long their sum is. */
const arrowAngles = (size: 2 | 3, order: Order) => terms(engineCase(size), order).map((t) => `${fig(t.angleDeg, 0)}°`);
const arrowEnd = (run: RunData, order: Order) => ((order === '1' ? run.primaryForceBalanced : run.secondaryForceBalanced) ? 'closed' : `length ${sig(run.forcePhasor[order].size)}`);

// ---- Concept 2: the two waves ------------------------------------------------------------------------------------------------------
const stations = [0, 90, 180].map((deg) => ({ deg, c: at(PRESET, radians(deg)).cylinders[0]! }));

// ---- Concept 3: how good the short form is ------------------------------------------------------------------------------------------
/** The preset with a shorter or a longer rod, for the table of the short form's error. */
export const RODS_M = [0.2, 0.14, 0.1] as const;
const rods = RODS_M.map((rodLengthM) => {
  const run = solved({ ...PRESET, rodLengthM });
  return { n: run.rodToCrankRatio, percent: numberOf(run.shortFormLargestError.percentOfP) };
});

// ---- Concept 4: the counterweight ----------------------------------------------------------------------------------------------------
const shares = EXPERIMENT.shares.map((share) => {
  const run = solved(shareCase(share));
  return { run, along: run.primaryLeftLargest!.along, across: run.primaryLeftLargest!.across, any: run.primaryLeftLargest!.any, total: run.exactLeftLargest!.along.value };
});
const [none, half, twoThirds, full] = shares as [(typeof shares)[number], (typeof shares)[number], (typeof shares)[number], (typeof shares)[number]];

// ---- Concepts 5 and 6: engines -------------------------------------------------------------------------------------------------------
const two = solved(engineCase(2)), three = solved(engineCase(3)), four = solved(engineCase(4)), six = solved(engineCase(6));
const cranks = EXPERIMENT.engines;
const pitch = EXPERIMENT.pitchM;
/** The couple example: the two-cylinder engine's arms and arrows. */
const pairTerms = terms(engineCase(2), '1');
/** The rearrangement of concept 6: four of these cylinders with their cranks in turn. */
export const ALTERNATE_CRANKS = [0, 180, 0, 180] as const;
const alternate: Params = { ...engineCase(4), cylinders: engineCase(4).cylinders.map((c, i) => ({ ...c, crankAngleRad: radians(ALTERNATE_CRANKS[i]!) })) };
const alternated = solved(alternate);
const armList = (params: Params) => terms(params, '1').map((t) => (t.zMm > 0 ? '+' : '') + fig(t.zMm, 0));

// ---- Figures of the worked problems -----------------------------------------------------------------------------------------------------
const p1 = CASES.P001, q1 = at(paramsOf(p1), radians(p1.deg)).counterweightLeft!;
const w2 = solved(paramsOf(CASES.P002)).primaryLeftLargest!;
const p3 = CASES.P003, s3 = solved(paramsOf(p3)), t3 = terms(paramsOf(p3), '1');
const p4 = CASES.P004, s4 = solved(paramsOf(p4));
const phasorDeg = (angle: unknown) => `${fig(degrees(numberOf(angle)), 0)}°`;

export interface FigureText { readonly title: string; readonly text: string }
/** Captions and text alternatives. The drawings themselves are made on screen from the data in view.ts. */
export const FIGURES: Readonly<Record<string, FigureText>> = {
  shaking: { title: 'One cylinder shaking, and four cylinders in a row', text: 'Left, a one-cylinder engine on a test stand, shaking backwards and forwards along its cylinder. Right, four cylinders in a row seen from above; the two end cranks point one way and the two middle cranks point the other way.' },
  endForces: { title: 'The force on the frame at the two ends of the stroke', text: `At the outer end of the stroke the frame is pushed ${sig(atOuter)} N away from the shaft. At the inner end it is pushed ${sig(atInner)} N the other way.` },
  waves: { title: 'The two waves and their sum', text: `A wave that repeats once a turn, ${sig(P)} N high, and a smaller wave that repeats twice a turn, ${sig(S)} N high. Their sum lies almost on top of the exact force. At a quarter turn the exact force is ${sig(quarter.exactForce)} N and the sum is ${sig(quarter.shortForm)} N.` },
  counterweights: { title: 'The force left, for four counterweights', text: `Four small plots, for counterweight shares 0, ½, ⅔ and 1. The largest once-a-turn force along the stroke falls: ${sig(none.along)}, ${sig(half.along)}, ${sig(twoThirds.along)} and ${sig(full.along)} N. The largest across the stroke rises: ${sig(none.across)}, ${sig(half.across)}, ${sig(twoThirds.across)} and ${sig(full.across)} N. With every part included, the largest force along the stroke is ${sig(none.total)}, ${sig(half.total)}, ${sig(twoThirds.total)} and ${sig(full.total)} N, because the twice-a-turn force stays.` },
  triangles: { title: 'The arrow diagrams of a three-cylinder engine', text: `For cranks at ${listed(cranks[3].map(String))} degrees, the three once-a-turn arrows make a closed triangle, and the three twice-a-turn arrows make a closed triangle taken the other way round.` },
  rocking: { title: 'Forces cancel, the couple does not', text: `Two cylinders ${mmText(pitch)} apart push equally hard in opposite directions once a turn. The two pushes add to no force but to a couple of ${sig(two.primaryCouple)} N·m that rocks the engine.` },
  p001SideView: { title: 'The engine of Worked example 1', text: `The crank points up and to the right, ${p1.deg}° counter-clockwise from the line of stroke. The counterweight is opposite it, down and to the left. Of the once-a-turn force, an arrow on the frame shows ${sig(q1.alongPrimary)} N along the stroke, away from the shaft, and another shows ${sig(-q1.across)} N downward.` },
  p002Curves: { title: 'The force left in Worked example 2', text: `Two waves over one turn, each repeating once. Along the stroke the wave is ${sig(w2.along)} N high: away from the shaft at 0°, zero at 90°, toward the shaft at 180°. Across the stroke it is ${sig(w2.across, 4)} N high: zero at 0°, downward at 90°, zero at 180° and upward at 270°.` },
  p003Diagrams: { title: 'The two cylinders of Worked example 3', text: `Seen from above, cylinder 1 is ${fig(Math.abs(t3[0]!.zMm), 0)} mm to one side of the middle with its crank at ${p3.cranks[0]}°, and cylinder 2 is ${fig(Math.abs(t3[1]!.zMm), 0)} mm to the other side with its crank at ${p3.cranks[1]}°. The once-a-turn arrows, at ${listed(degs(p3.cranks))}, add to an arrow of length ${sig(s3.forcePhasor['1'].size, 4)} at ${phasorDeg(s3.forcePhasor['1'].angleRad)}. The twice-a-turn arrows, at ${listed(degs(p3.cranks.map((a) => 2 * a)))}, cancel.` },
  p004Diagrams: { title: 'The arrow diagrams of Worked example 4', text: `The once-a-turn arrows, at ${listed(degs(p4.cranks))}, close into a triangle, and so do the twice-a-turn arrows, at ${listed(degs(p4.cranks.map((a) => (2 * a) % 360)))}. With each arrow multiplied by its arm (${listed(armList(paramsOf(p4)))} mm) neither set closes: the once-a-turn arrows add to ${sig(mm(s4.couplePhasor['1'].size), 4)} mm at ${phasorDeg(s4.couplePhasor['1'].angleRad)} and the twice-a-turn arrows to ${sig(mm(s4.couplePhasor['2'].size), 4)} mm at ${phasorDeg(s4.couplePhasor['2'].angleRad)}.` },
};

// ---- How the Concepts page lays the text out ------------------------------------------------------------------------------------------

/** Blocks whose quick check is the prediction prompt of topic SSOT 3.2: it stands before the text that answers it. */
export const PREDICTIONS: ReadonlySet<string> = new Set(['shake', 'waves', 'counterweight', 'cylinders', 'couples']);
/** Paragraphs that stand before the prompt: what the question is about. */
export const SETUP: Readonly<Record<string, number>> = { shake: 1 };
export interface ConceptTable {
  /** How many paragraphs of the block come before the table. */
  readonly after: number;
  readonly label: string;
  readonly head: readonly string[];
  readonly rows: readonly (readonly string[])[];
}
/** The tables of the manuscript, by concept. */
export const TABLES: Readonly<Record<string, ConceptTable>> = {
  waves: { after: 2, label: 'Table of the two parts of the force at three crank angles', head: ['Crank angle', 'Once a turn (N)', 'Twice a turn (N)', 'The two together (N)'],
    rows: stations.map(({ deg, c }) => [`${deg}°`, sig(c.primary), sig(c.secondary), sig(c.shortForm)]) },
  shortForm: { after: 3, label: 'Table of the largest error of the short form for three rods', head: ['n = l ÷ r', 'Largest error, as a share of P'],
    rows: rods.map((r) => [trimmed(r.n), `${fig(r.percent, 2)} %`]) },
  counterweight: { after: 4, label: 'Table of the force left for four counterweight shares',
    head: ['Share c', 'Largest once a turn, along (N)', 'Largest once a turn, across (N)', 'Largest once a turn, any direction (N)', 'Twice a turn (N)', 'Largest along, with every part (N)'],
    rows: [['0', none], ['½', half], ['⅔', twoThirds], ['1', full]].map(([name, s]) => { const v = s as (typeof shares)[number]; return [name as string, sig(v.along), sig(v.across), sig(v.any), sig(S), sig(v.total)]; }) },
  cylinders: { after: 5, label: 'Table of the arrows of a two-cylinder and a three-cylinder engine', head: ['Cranks', 'Once-a-turn arrows', 'Twice-a-turn arrows', 'Force left'],
    rows: [
      [degs(cranks[2]).join(', '), `at ${listed(arrowAngles(2, '1'))}: ${arrowEnd(two, '1')}`, `at ${listed(arrowAngles(2, '2'))}: ${arrowEnd(two, '2')}`, `twice a turn, ${sig(two.secondaryForce)} N`],
      [degs(cranks[3]).join(', '), `three sides of a triangle: ${arrowEnd(three, '1')}`, `at ${arrowAngles(3, '2').join(', ')}: ${arrowEnd(three, '2')}`, 'no once-a-turn or twice-a-turn force'],
    ] },
};

export const lesson: LessonData = {
  topicId: 'D09',
  overview: {
    question: 'Why can a rotating counterweight never fully balance a piston?',
    paragraphs: [
      'A single-cylinder engine on a test stand shakes along its cylinder. A four-cylinder car engine is smooth once a turn but buzzes twice a turn. In this topic you find out why, and what can be done about it.',
    ],
    guess: 'Is the twice-a-turn force about the same as the once-a-turn force, about a quarter of it, or tiny?',
    guessNote: 'Write your guess down. The first activity will test it.',
    figure: 'shaking', figureTitle: FIGURES.shaking!.title,
    prior: [
      { to: '/lab/D01/concepts', label: 'Slider-crank forces and torque', text: 'You found the piston’s inertia force, −m a, largest at the outer end of the stroke.' },
      { to: '/lab/D07/concepts', label: 'Rotating mass balance: one plane', text: 'You added m r as arrows and put back the opposite.' },
      { to: '/lab/D08/concepts', label: 'Rotating mass balance: two planes', text: 'You multiplied each arrow by its distance along the shaft to find couples.' },
    ],
  },
  scope: 'Identical cylinders in one row, turning at a steady speed. The connecting rod’s own mass is left out, and so is the gas force, because it does not shake the frame. V engines, radial engines and locomotives are not covered. Draft content, faculty review pending.',
  symbols: [
    ['θ', 'The crank angle, measured counter-clockwise from the outer end of the stroke, where the piston is farthest from the shaft', 'degrees'],
    ['α', 'The angle at which a cylinder’s crank is set, measured from the same place when crank 1 is at 0°', 'degrees'],
    ['r, l, n', 'The crank radius, the length of the connecting rod, and n = l ÷ r', 'mm, mm, none'],
    ['m', 'The mass that moves with the piston', 'kg'],
    ['ω', 'The steady crank speed', 'rad/s'],
    ['a', 'The acceleration of the piston, positive away from the shaft. So −m a is the inertia force of the piston', 'm/s²'],
    ['P and S', 'The largest sizes of the once-a-turn force and of the twice-a-turn force (short form) of one cylinder. These two forces are also called primary and secondary', 'N'],
    ['c', 'The share of m r that a counterweight carries; m_c is its mass and r_c its radius', 'none'],
    ['z', 'How far a cylinder is along the shaft from the middle of the engine, negative on the side of cylinder 1', 'mm'],
    ['couple', 'Forces at different places along the shaft that rock the engine end to end', 'N·m'],
    ['amplitude', 'The largest size, either way, that a force or couple reaches as it goes up and down', 'N or N·m'],
    ['along the stroke', 'Left and right in the drawings, positive away from the shaft: the cylinder lies flat with the piston to the right of the shaft', 'none'],
    ['across the stroke', 'Up and down in the drawings, positive upward', 'none'],
  ],
  concepts: [
    { id: 'shake', title: 'The piston shakes the frame', gist: 'To speed the piston up and slow it down the frame has to push it, and the piston pushes back on the frame with its inertia force.', figure: 'endForces',
      check: { task: 'Where in the turn do you expect the shake on the frame to be largest?', options: ['At the outer end of the stroke.', 'At the quarter turns, halfway along the stroke.', 'It is the same all round the turn.'], answer: 0,
        replies: ['Right. The piston is speeded up most sharply there, so the push on the frame is largest.', 'Not quite. Look at the two values on the frame: the largest push is at an end of the stroke, not halfway.', 'Not quite. The piston is speeded up and slowed down by different amounts through the turn, so the push changes.'] },
      body: [
        'The piston does not go round. It stops at each end of its stroke and goes back. To do that it must be speeded up and slowed down all the time, and something has to push it.',
        'That push comes, through the guide and the crank bearing, from the frame: the engine block and whatever it is bolted to. The piston pushes back on the frame just as hard. This is its inertia force, F = −m a, which you met in Slider-crank forces and torque.',
        `On this engine the frame is pushed ${sig(atOuter)} N away from the shaft when the piston is at the outer end, and ${sig(atInner)} N toward the shaft at the inner end. The push changes all through every turn, so the engine shakes backwards and forwards along its cylinder.`,
        'This has nothing to do with burning fuel. Turn the engine by a motor with the cylinder head off and it shakes just the same.',
        'The steady weight of the parts is not a shake: it does not change. In this topic only the mass that moves with the piston is counted. The turning parts of the crank are taken to be balanced already, as in the two rotating-balance topics, and the connecting rod’s own mass is left out.',
        `The engine you meet all through this topic has r = ${fig(mm(PRESET.crankRadiusM), 0)} mm, l = ${fig(mm(PRESET.rodLengthM), 0)} mm (so n = ${trimmed(preset.rodToCrankRatio)}), m = ${PRESET.reciprocatingMassKg} kg and ω = ${fig(omega, 0)} rad/s, which is ${fig(rpm, 0)} rev/min.`,
      ] },
    { id: 'waves', title: 'Once a turn and twice a turn', gist: 'The force is very nearly the sum of a primary wave that goes round once a turn and a smaller secondary wave that goes round twice a turn.', figure: 'waves',
      equations: ['F ≈ P cos θ + S cos 2θ', 'P = m r ω², S = P ÷ n'],
      check: { task: 'The shake has a part that repeats once a turn and a part that repeats twice a turn. Which is larger?', options: ['The once-a-turn part.', 'The twice-a-turn part.', 'They are the same size.'], answer: 0,
        replies: ['Right. The twice-a-turn part is smaller by the factor n, though not too small to matter.', 'Not quite. The twice-a-turn part is P divided by n, so it is the smaller one.', 'Not quite. S is P divided by n, and n is more than 1.'] },
      body: [
        'P cos θ is the primary force: it goes through one cycle once a turn. S cos 2θ is the secondary force: it goes through one cycle twice a turn.',
        `For this engine P = ${PRESET.reciprocatingMassKg} × ${fig(PRESET.crankRadiusM, 3)} × ${fig(omega, 0)}² = ${sig(P)} N, and S = ${sig(P)} ÷ ${trimmed(preset.rodToCrankRatio)} = ${sig(S)} N.`,
          `Where does the second wave come from? The connecting rod tilts as the crank goes round. Because of this the piston is speeded up more sharply near the outer end of its stroke than near the inner end. The twice-a-turn wave pushes away from the shaft at both ends of the stroke and toward the shaft at the quarter turns. So it makes the push larger at the outer end (${sig(P)} N becomes ${sig(atOuter)} N) and smaller at the inner end (${sig(P)} N becomes ${sig(atInner)} N). A longer rod tilts less, so S is smaller.`,
        'The same two waves appear in any machine with a slider driven by a crank, such as a piston pump or a reciprocating compressor.',
        `A common wrong idea is that the twice-a-turn force is too small to matter. Here it is ${sig(S)} N, more than a quarter of the once-a-turn force, and you will see that a counterweight cannot touch it.`,
      ] },
    { id: 'shortForm', title: 'How good is the short form?', gist: 'Once a turn plus twice a turn is a short form, close to the exact force but not the exact force; the shorter the rod, the worse it gets.',
      equations: ['F = P [ cos θ + (n² cos 2θ + sin⁴θ) ÷ (n² − sin²θ)^1.5 ]'],
      check: { task: 'A question asks for the exact force on the frame. What do you use?', options: ['P cos θ + S cos 2θ.', 'The full formula with n.', 'P cos θ alone.'], answer: 1,
        replies: ['Not quite. That is the short form: it is close, but it is not the exact force.', 'Right. The exact force comes from the exact piston acceleration.', 'Not quite. That is only the once-a-turn part, and it leaves the twice-a-turn part out.'] },
      body: [
        'P cos θ + S cos 2θ is a short form. It is close, but it is not the exact force. The exact force comes from the exact piston acceleration: the formula above, where ^1.5 means "to the power 1.5".',
        `On this engine the short form is at most ${fig(preset.shortFormLargestError.forceN, 0)} N out, which is ${fig(rods[1]!.percent, 2)} % of P. The worst places are the quarter turns. At 90° the exact force is ${sig(quarter.exactForce)} N and the short form gives ${sig(quarter.shortForm)} N.`,
        'The shorter the rod, the worse the short form:',
        'The primary P cos θ is exactly the once-a-turn part of the true force.',
        `The secondary S cos 2θ is only close to the true twice-a-turn part: ${sig(S)} N against ${sig(preset.exactHarmonics!.h2)} N on this engine. There are also much smaller parts that repeat four times a turn (${sig(Math.abs(preset.exactHarmonics!.h4))} N), six times a turn and so on.`,
        'A common wrong idea is that primary plus secondary is the exact force. It is not. When a question asks for the exact force, use the full formula. When it asks for the short form, use P cos θ + S cos 2θ.',
      ] },
    { id: 'counterweight', title: 'What a counterweight can do', gist: 'A counterweight can move part of the once-a-turn shake from along the stroke to across it, and it cannot touch the twice-a-turn part.', figure: 'counterweights',
      equations: ['m_c r_c = c m r', 'left along (1 − c) P cos θ, across −c P sin θ'],
      check: { task: 'A counterweight is big enough to cancel the whole once-a-turn force along the stroke. Is the shake gone?', options: ['Yes: the engine is now still.', 'No: there is a once-a-turn shake across the stroke, and the twice-a-turn force stays.', 'No, but only because the counterweight is not quite big enough.'], answer: 1,
        replies: ['Not quite. The counterweight pulls in every direction as it turns, so it adds a shake across the stroke.', 'Right. A full counterweight only turns the once-a-turn shake from along the stroke to across it.', 'Not quite. A bigger counterweight puts more shake across the stroke, and the twice-a-turn force is untouched.'] },
      body: [
        'A counterweight is a mass fixed to the crankshaft opposite the crank. As it goes round, it pulls the bearings outward, and so the frame, in whatever direction it is pointing at that moment.',
        'Say the counterweight carries a share c of m r, the piston mass times the crank radius: its own mass times its radius is m_c r_c = c m r. (This is on top of whatever balances the rotating crank and rod.) Its pull has the steady size c P. At crank angle θ it points opposite the crank, so along the stroke it is −c P cos θ and across the stroke it is −c P sin θ.',
        'Add this to the piston’s force. What is left of the once-a-turn part is (1 − c) P cos θ along the stroke and −c P sin θ across it. The secondary, S cos 2θ, stays along the stroke exactly as before.',
        'For the engine of this topic:',
        `Over a turn the largest once-a-turn force left in any direction is the larger of (1 − c) P and c P. It is smallest, P ÷ 2, when c = ½. Then it is ${sig(half.any)} N at every angle: a pull of steady size that turns the opposite way to the crank.`,
        'So here is the answer to the question. The piston pushes only along one line. A rotating mass pushes in every direction in turn. Whatever it takes away along the stroke, it puts across the stroke. And it goes round once a turn, so it can do nothing about a force that repeats twice a turn.',
        'A common wrong idea is that a big enough counterweight removes the shake. A full counterweight only turns the once-a-turn shake from along the stroke to across it.',
      ] },
    { id: 'cylinders', title: 'Several cylinders: add arrows again', gist: 'The once-a-turn forces add like arrows at the crank angles, the twice-a-turn forces like arrows at twice the crank angles; when the arrows close, the forces cancel.', figure: 'triangles',
      check: { task: `Four cylinders have their cranks at ${listed(degs(cranks[4]))}. Which arrows close?`, options: ['Only the once-a-turn arrows.', 'Only the twice-a-turn arrows.', 'Both sets.'], answer: 0,
        replies: ['Right. The crank arrows cancel in pairs, but at twice the angles all four point the same way.', 'Not quite. Twice 180° is 360°, so all four twice-a-turn arrows point the same way.', 'Not quite. Draw the twice-a-turn arrows at twice the crank angles: all four point the same way.'] },
      body: [
        'Now put several identical cylinders side by side on one crankshaft, all pointing the same way. Each crank is set at its own angle: cylinder 1 at α₁, cylinder 2 at α₂, and so on, measured when crank 1 is at 0°. All their forces are along the stroke, so they simply add.',
        'You add them as you added m r: draw one arrow of unit length for each cylinder, head to tail.',
        'Once a turn: draw each arrow at its crank angle α. The force is P times the length of the sum.',
        'Twice a turn: draw each arrow at twice its crank angle, 2α. The force is S times the length of the sum. You may picture a second set of cranks turning twice as fast.',
        'If the arrows close, the forces of that kind cancel at every instant.',
        `The ${sig(two.secondaryForce)} N and every number in this table are for the cylinder of this topic.`,
        'A counterweight could only move a force to the side. Spreading the cranks can cancel it.',
        `A common wrong idea is that if the once-a-turn and twice-a-turn forces cancel, the force is exactly zero. A small part that repeats more often can stay. With six cylinders at ${listed(degs(cranks[6]))} both kinds of arrows close, but ${sig(six.exactLargestForce.value, 2)} N, repeating six times a turn, is left.`,
      ] },
    { id: 'couples', title: 'Couples from the spacing', gist: 'Forces that cancel can still rock the engine end to end; multiply each arrow by its distance from the middle of the engine and add those too.', figure: 'rocking',
      equations: ['once a turn: couple = P × length of the sum of the arrows at α, each times z', 'twice a turn: the same with the arrows at 2α, times S'],
      check: { task: 'If the forces of an engine cancel, must its couples cancel too?', options: ['Yes: no force means no couple.', 'No: forces at different places along the shaft can still rock the engine.'], answer: 1,
        replies: ['Not quite. The forces act at different places along the shaft, so their turning effects need not cancel.', 'Right. A couple is what the forces leave when they cancel as forces but act along different lines.'] },
      body: [
        'The cylinders are at different places along the shaft. Forces that cancel can still rock the engine end to end, because they do not act along the same line. This is a couple, as in Rotating mass balance: two planes.',
        'Take the middle of the engine as the reference plane. Give each cylinder its arm z: its distance along the shaft from the middle, negative on the side of cylinder 1 and positive on the other side.',
        'Multiply each unit arrow by its arm z (a negative arm turns the arrow round) and add these arrows head to tail. Once a turn, the couple is P times the length of the sum: with z in metres, the couple is in N·m. Twice a turn, do the same with the arrows at 2α, and multiply by S.',
        'If the forces of one kind cancel, their couple is the same about every plane. If they do not cancel, the couple depends on the plane you choose, so always say "about the middle of the engine".',
        `Rearranging the cranks: take four cylinders of this topic, ${mmText(pitch)} apart, so the arms are ${listed(armList(engineCase(4)))} mm. With the cranks at ${listed(degs(ALTERNATE_CRANKS))} the once-a-turn forces cancel, but the arrows multiplied by z add to ${fig(mm(alternated.couplePhasor['1'].size), 0)} mm: the couple is ${sig(alternated.primaryCouple)} N·m. Set the same cranks at ${listed(degs(cranks[4]))} and those arrows add to nothing: the couple is gone. The twice-a-turn force is ${sig(four.secondaryForce)} N in both, because twice every angle is 0° or 360° either way. Only the order of the cranks along the shaft has changed.`,
        'A common wrong idea is that if the forces of an engine balance, so do its couples. The example above shows they need not.',
      ],
      example: `Two cylinders ${mmText(pitch)} apart, cranks at ${listed(degs(cranks[2]))}. The arms are ${listed(pairTerms.map((t) => (t.zMm > 0 ? '+' : '') + fig(t.zMm, 0)))} mm. Cylinder 1’s arrow, at ${cranks[2][0]}° with a negative arm, turns to 180°. Cylinder 2’s arrow is already at ${cranks[2][1]}°. They add to ${fig(mm(two.couplePhasor['1'].size), 0)} mm, so the once-a-turn couple is ${sig(P)} × ${fig(two.couplePhasor['1'].size, 3)} = ${sig(two.primaryCouple)} N·m, although the once-a-turn forces cancel completely.` },
    { id: 'gas', title: 'The gas force does not shake the frame', gist: 'The gas pushes the piston and the cylinder head with the same force in opposite directions, so it adds no shake along the stroke.',
      check: { task: 'Does burning the fuel add to the backwards and forwards shake?', options: ['Yes: each explosion pushes the engine along its cylinder.', 'No: the two pushes of the gas cancel inside the engine block.'], answer: 1,
        replies: ['Not quite. The gas pushes the piston one way and the cylinder head the other just as hard, and both are held by the same block.', 'Right. The gas force does twist the engine on its mounts, but it adds no shaking force along the stroke.'] },
      body: [
        'When fuel burns, the gas pushes the piston toward the shaft. It pushes the cylinder head away from the shaft just as hard. The push on the piston travels down the rod to the crankshaft bearing, and that bearing is held by the same engine block that holds the cylinder head. The two pushes cancel inside the block, so the gas adds no shaking force along the stroke.',
        'It does try to twist the engine on its mounts: that is the reaction to the crank torque, which you met in Slider-crank forces and torque.',
        'A common wrong idea is that the explosions are what shake the engine backwards and forwards. The backwards and forwards shake comes from speeding up and slowing down the pistons.',
      ] },
  ],
  recap: {
    ideas: ['A piston shakes along one line, once a turn and, a little, twice a turn. A rotating counterweight can only move part of that shake to the side. Several cylinders, with their cranks spread out, can cancel it.'],
    formulas: [
      ['Shaking force of one cylinder', 'F = −m a, along the stroke', 'exact'],
      ['Primary, once a turn', 'P cos θ, with P = m r ω²', 'exactly the once-a-turn part of F'],
      ['Secondary, twice a turn', 'S cos 2θ, with S = P ÷ n and n = l ÷ r', 'short form, approximate'],
      ['Counterweight share c', 'left along (1 − c) P cos θ, across −c P sin θ; largest the larger of (1 − c) P and c P, least at c = ½', 'once-a-turn part; the secondary is untouched'],
      ['Engine, once a turn', 'force P × length of the sum of the arrows at α; couple P × length of the sum of those arrows, each times its z', 'z from the middle of the engine'],
      ['Engine, twice a turn', 'force S × length of the sum of the arrows at 2α; couple S × length of the sum of those arrows, each times its z', 'as above'],
    ],
    mistakes: [
      { wrong: 'A big enough counterweight balances a piston completely.', right: 'A counterweight cannot balance a piston completely.' },
      { wrong: 'The twice-a-turn force is too small to matter.', right: 'The twice-a-turn force is not always too small to matter.' },
      { wrong: 'Primary plus secondary is the exact force.', right: 'Primary plus secondary is not the exact force.' },
      { wrong: 'If the forces of an engine balance, so do its couples.', right: 'Balanced forces do not mean balanced couples.' },
      { wrong: 'The gas force shakes the frame along the stroke.', right: 'The gas force does not shake the frame along the stroke.' },
    ],
    limits: 'Identical cylinders in one row; the rod’s own mass left out; the gas force left out, because it does not shake the frame; steady speed. The short form gets poor for short rods. V engines, radial engines and locomotives are not covered. Next: Free undamped vibration starts the study of how a machine on springs moves when something shakes it.',
    recall: [
      { objective: 'LO1', prompt: 'What are the two main parts of the shaking force of one cylinder, and how good is their sum?', answer: 'A primary part P cos θ, once a turn, with P = m r ω², and a secondary part S cos 2θ, twice a turn, with S = P ÷ n. Their sum is close to the exact force but is a short form; the shorter the rod, the worse it is.' },
      { objective: 'LO2', prompt: 'What does a counterweight do to the shake?', answer: 'It moves part of the once-a-turn force from along the stroke to across it: (1 − c) P cos θ is left along and −c P sin θ across. It does nothing to the twice-a-turn force.' },
      { objective: 'LO3', prompt: 'How do you find the forces and couples of an engine with several cylinders in a row?', answer: 'Add unit arrows at the crank angles for once a turn and at twice the angles for twice a turn, then the same arrows multiplied by their arms from the middle of the engine. Multiply the lengths by P or S.' },
    ],
  },
};

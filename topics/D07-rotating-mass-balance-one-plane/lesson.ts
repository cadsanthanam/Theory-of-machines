// D07 reading text: Overview, Concepts (one quick check each), Recap and the figure captions with their text alternatives.
// The wording is the audited lesson manuscript (draft/content.md). Every number is computed from model.ts and compared with
// draft/fixtures.json by tests/content.test.ts. Wording is draft and has had no faculty review.
import type { LessonData } from '../../src/shared/gears/lesson';
import { DEG } from '../../src/shared/learning/authoring';
import { STANDARD_GRAVITY_M_S2 } from './model';
import { CASES, FORCE_GRAPH, paramsOf } from './content';
import {
  ARROW_SCALE_TEXT, EXPERIMENT, balanceMassKg, constructionOf, degrees, discAt, fig, kgmm, massText, mm, numberOf, sig, solved, speedOf, wrapDeg,
} from './view';

const disc = discAt(), run = solved(disc), masses = disc.masses;
const [first, second, third] = [masses[0]!, masses[1]!, masses[2]!];
const size = kgmm(run.unbalance), uDeg = degrees(numberOf(run.unbalanceAngle)), balanceDeg = degrees(numberOf(run.correctionAngle));
const mr = run.massRadius.map(kgmm), at160 = balanceMassKg(), at80 = numberOf(solved({ ...disc, correction: { kind: 'add', given: 'radius', radiusM: 0.08 } }).correctionMass);
const speeds = EXPERIMENT.speedsRevPerMin, forces = speeds.map((n) => solved(discAt(n)).rotatingForce);
/** The pull of the first mass alone, at its own radius and at twice that. */
const alone = (radiusM: number) => solved({ ...disc, masses: [{ ...first, radiusM }] });
const pull = alone(first.radiusM).rotatingForce, pullTwice = alone(2 * first.radiusM).rotatingForce;
const omega = speedOf(EXPERIMENT.startRevPerMin);
/** g in the learner's working; the model and the experiment use standard gravity. */
const LEARNER_G = 9.81;
const deg0 = (rad: number) => fig(rad / DEG, 0);
const radiusText = (m: number) => `${fig(mm(m), 0)} mm`;
const turnClockwise = wrapDeg(uDeg - 270);
const two = CASES.P002.masses, drawn = constructionOf(paramsOf(two), CASES.P002.unitKgmm), three = CASES.P003;

export interface FigureText { readonly title: string; readonly text: string }
/** Captions and text alternatives. The drawings themselves are made on screen from the data in view.ts. */
export const FIGURES: Readonly<Record<string, FigureText>> = {
  disc: { title: 'The disc of this topic', text: `End view of a disc on its shaft. Three masses are fixed to the disc: ${massText(first.massKg)} at ${radiusText(first.radiusM)} to the right of the centre (${deg0(first.angleRad)}°), ${massText(second.massKg)} at ${radiusText(second.radiusM)} straight up (${deg0(second.angleRad)}°), and ${massText(third.massKg)} at ${radiusText(third.radiusM)} down and to the left (${deg0(third.angleRad)}°). Angles are measured counter-clockwise from the reference mark.` },
  pull: { title: 'One mass and its pull', text: `One ${massText(first.massKg)} mass at ${radiusText(first.radiusM)} from the axis. At ${EXPERIMENT.startRevPerMin} rev/min it pulls the disc outward, along the line through the mass, with ${sig(pull)} N. The pull turns with the disc.` },
  polygon: { title: `The arrows of our disc, head to tail (${ARROW_SCALE_TEXT})`, text: `Three arrows head to tail: ${fig(mr[0]!, 0)} kg·mm at ${deg0(first.angleRad)}°, then ${fig(mr[1]!, 0)} kg·mm at ${deg0(second.angleRad)}°, then ${fig(mr[2]!, 0)} kg·mm at ${deg0(third.angleRad)}°. Each length stands for that mass's m r. The dashed arrow from the start to the last head is their total, ${sig(size)} kg·mm at ${fig(uDeg, 1)}°.` },
  closed: { title: 'The polygon closed by the balance', text: `The three arrows and a fourth, dashed arrow from the last head back to the start: ${sig(size)} kg·mm at ${fig(balanceDeg, 1)}°. The polygon is closed. Either ${sig(at160)} kg at 160 mm or ${sig(at80)} kg at 80 mm, both on the ${fig(balanceDeg, 1)}° line, gives that arrow.` },
  knife: { title: 'The disc on knife edges', text: `Left: the disc on knife edges as it is released, its heavy side ${fig(uDeg, 0)}° above the right-hand horizontal. Gravity turns it clockwise. Right: it has turned ${fig(turnClockwise, 0)}° clockwise and rests with its heavy side straight down.` },
  twoPlanes: { title: 'Balanced on knife edges, but not when it spins', text: 'Side view of a shaft with two equal masses at the same radius, one pointing up near one end and one pointing down near the other end. Their pulls cancel as forces but still tip the shaft end over end.' },
  fourMasses: { title: 'The four masses of worked problem 1', text: `End view of a disc with four masses: ${CASES.P001.masses.map((g, i) => `${g.kg} kg at ${g.mm} mm ${i === 0 ? 'on the ' + g.deg + '° line' : 'at ' + g.deg + '°'} (${['up and to the right', 'nearly straight up, a little left', 'left, a little down', 'down and to the right'][i]})`).join('; ')}.` },
  drawnPolygon: { title: 'The drawing of worked problem 2', text: `End view of three masses: ${two.map((g) => `${g.kg === 1 ? '1.0' : g.kg} kg at ${g.mm} mm at ${g.deg}°`).join(', ')}. Beside it a grid. When all the steps are shown it holds three arrows head to tail, ${drawn.targets.map((t, i) => `${fig(t.lengthU, 0)} units at ${two[i]!.deg}°`).join(', ').replace(/, ([^,]*)$/, ' and $1')}, ending at (${fig(drawn.heads[2]![0], 1)}, ${fig(drawn.heads[2]![1], 1)}), and a dashed closing side from the start to that point, ${fig(drawn.exactKgmm / drawn.unitKgmm, 1)} units at ${fig(drawn.exactDeg, 1)}°.` },
  addOrRemove: { title: 'Drill here or add there', text: `End view of a rotor. An arrow U points at ${three.deg}°, nearly straight up and a little to the right. On the same line, a mark on the ${three.removeMm} mm circle says drill here. Opposite, at ${fig(wrapDeg(three.deg + 180), 0)}°, a mark on the ${three.addMm} mm circle says add here.` },
  forceGraph: { title: 'The force against the speed', text: `Graph of force against speed. The curve passes through ${FORCE_GRAPH.map((p) => `${sig(p.newtons)} N at ${fig(p.rpm, 0)} rev/min`).join(', ').replace(/, ([^,]*)$/, ' and $1')}, rising more steeply as the speed grows.` },
};

/** The outcomes in the learner's words, one for each objective. */
export const OUTCOMES: readonly string[] = [
  'Find the shake of several masses fixed in one plane of a disc, its size and its direction, by adding arrows, both by numbers and by drawing to scale.',
  'Find the balance mass for a given radius (or the radius for a given mass), and the angle where it goes, and check that the arrows close.',
  'Find the force the spinning disc puts on its two bearings together, and say how it changes when the speed changes.',
  'Explain why a balanced disc rests in any position on level knife edges, and find how hard gravity turns a disc that is not balanced.',
];

export const lesson: LessonData = {
  topicId: 'D07',
  overview: {
    question: 'Where, and how heavy, must the balance mass be?',
    paragraphs: [
      'A fan or a car wheel that is fine at low speed can start to shake as it speeds up. At a tyre shop the wheel is spun on a machine, and a small clip-on weight is fixed to the rim. After that the wheel runs smoothly. (A wide car wheel usually gets a weight on each side, which needs two planes: that is the next topic. Here we treat one thin disc.) In this topic you find out where that weight must go, and how heavy it must be.',
      'You will also use three school skills: adding arrows (vectors) head to tail or by their x and y parts, finding an angle from its x and y parts, and changing rev/min to rad/s (multiply by π/30).',
    ],
    guess: 'A disc carries three masses, and you add one more to balance them. Should it go opposite the heaviest mass, or somewhere else?',
    guessNote: 'Write your guess down. The second experiment will test it.',
    figure: 'disc', figureTitle: FIGURES.disc!.title,
    prior: [{ to: '/lab/M01/concepts', label: 'Links, joints and constrained motion', text: 'You saw a link that turns about a fixed pin. Here the link is a disc fixed to a shaft, turning in its bearings.' }],
  },
  scope: 'This topic treats one rigid disc with point masses, all in one plane, turning at a constant speed. Nothing here tells you how much unbalance is safe for a bearing. Draft content, faculty review pending.',
  symbols: [
    ['0° mark', 'A line marked on the disc. Angles on the disc are measured from it. In the drawings it points to the right at the start.', 'none'],
    ['θ', 'Angle of a mass on the disc, from the 0° mark, counter-clockwise as you look at the end of the shaft, as in every drawing here. Clockwise and counter-clockwise are always seen from that end.', 'degrees'],
    ['m', 'A mass', 'kg'], ['r', 'Its distance from the axis of the shaft', 'm or mm'], ['ω', 'How fast the disc turns', 'rad/s'],
    ['m r', 'The mass times its distance (1 kg·m = 1000 kg·mm); g·mm for small ones', 'kg·mm'],
    ['U', 'The unbalance: all the m r of the disc added as arrows. It has a size and a direction.', 'kg·mm'], ['|U|', 'The size of U alone', 'kg·mm'], ['U_x, U_y', 'The parts of U to the right and upward', 'kg·mm'],
    ['m_c, r_c', 'The balance mass and its distance from the axis (c for correction)', 'kg, mm'],
    ['F', 'Force on the bearings: from the turning masses on the two bearings, both together', 'N'],
    ['g', `Pull of gravity on each kilogram. Use ${LEARNER_G} in your working. The experiment uses ${STANDARD_GRAVITY_M_S2}, which gives the same answers to three figures.`, 'm/s²'],
    ['N, N₁, N₂', 'After a number, N means newtons. In a formula, N₁ and N₂ are speeds.', 'N; rev/min'],
  ],
  concepts: [
    { id: 'pull', title: 'A mass off the axis pulls outward', gist: 'A mass fixed to a spinning disc pulls the disc outward, with a force m r ω².', figure: 'pull',
      equations: ['F = m r ω²'],
      check: { task: 'Move the mass twice as far from the axis. How much harder does it pull?', options: ['Just as hard as before.', 'Twice as hard.', 'Four times as hard.'], answer: 1,
        replies: ['Not quite. A mass farther out moves round a larger circle, so it needs a larger pull to hold it there.', 'Right. The pull is m r ω², so twice the radius gives twice the pull.', 'Not quite. The speed comes in squared, the radius does not: the pull is m r ω².'] },
      body: [
        'A mass fixed to a spinning disc is carried round a circle. Anything moving on a circle at a steady speed is accelerating toward the centre, by ω² r. So the disc must pull the mass inward with a force m r ω². The mass pulls back on the disc just as hard, outward, along the line from the axis through the mass. The disc passes that pull to its bearings.',
        'The pull turns with the disc. The bearings are pushed one way, then the other, once every turn. That is the shake you feel.',
        'Here m is the mass in kg, r its distance from the axis in m, and ω the speed in rad/s. The units come out as kg · m · (rad/s)² = N.',
        `A common wrong idea is that only the mass matters. The radius counts just as much: twice as far out pulls twice as hard. The same ${massText(first.massKg)} mass at ${radiusText(2 * first.radiusM)} pulls ${sig(pullTwice)} N.`,
      ],
      example: `The ${massText(first.massKg)} mass of our disc sits at ${radiusText(first.radiusM)}, so m r = ${fig(run.massRadius[0]!, 2)} kg·m. At ${EXPERIMENT.startRevPerMin} rev/min, ω = ${fig(omega, 1)} rad/s, and the pull is ${fig(run.massRadius[0]!, 2)} × ${fig(omega, 1)}² = ${sig(pull)} N.` },
    { id: 'arrows', title: 'Several masses: add the pulls as arrows', gist: 'Draw each pull as an arrow, head to tail. The arrow from the first tail to the last head is the total pull.', figure: 'polygon',
      equations: ['x part = length × cos θ', 'y part = length × sin θ'],
      check: { task: 'Will the total pull of the three masses of our disc point toward the heaviest mass?', options: ['Yes, the heaviest mass decides the direction.', 'No, the other masses pull it away from there.'], answer: 1,
        replies: ['Not quite. The heaviest mass counts for much, but the other two pull as well, each along its own line.', 'Right. Each mass pulls along its own line, and the arrows add to a direction of their own.'] },
      body: [
        'Each mass pulls along its own line, so the pulls do not simply add as numbers. Draw each pull as an arrow, the tail of each on the head of the one before. The arrow from the first tail to the last head is the total pull. The shape made by the arrows head to tail, with the arrow that closes it, is called the polygon.',
        'You can also add the arrows by parts. Each arrow has an x part (its length × cos θ, where θ is the angle of its mass) and a y part (its length × sin θ). Add all the x parts, add all the y parts, and the two sums are the parts of the total.',
        'Both ways give the same answer, and the order in which you add the arrows does not change it.',
      ] },
    { id: 'unbalance', title: 'm r measures the shake; the speed comes last', gist: 'Add the values of m r as arrows to get the unbalance U. The force on the two bearings together is ω² times the size of U.', figure: 'polygon',
      equations: ['U = Σ m r, added as arrows', 'F = ω² |U|'],
      check: { task: 'Twice the speed: twice the force, or four times?', options: ['Twice the force.', 'Four times the force.'], answer: 1,
        replies: ['Not quite. The speed is squared in the force, so look at what twice the speed does to ω².', 'Right. The force is ω² |U|, and doubling ω makes ω² four times as large.'] },
      body: [
        'Every pull carries the same factor ω². So leave ω² out until the end. Add the values of m r as arrows. The total is called the unbalance, U. It is measured on the disc, in kg·mm (or kg·m).',
        `The force on the two bearings together is then ω² times the size of U: ${speeds.map((n, i) => `at ${n} rev/min, ${sig(forces[i]!)} N`).join('; ')}.`,
        'Twice the speed gives four times the force, because the speed is squared. The unbalance itself does not change with speed, so a stiff disc like this one, balanced at one speed, is balanced at every speed.',
        "The disc's steady weight also rests on the bearings, but it does not turn. This topic is about the part of the bearing force that turns with the disc.",
        'Two common wrong ideas. "The force grows in proportion to the speed." No: it grows with the square of the speed. "A rotor balanced at one speed must be balanced again at another." Not for a stiff disc like this one: its balance depends on m r only, and the speed is not in it.',
      ],
      example: `For our disc the three values of m r are ${fig(mr[0]!, 0)}, ${fig(mr[1]!, 0)} and ${fig(mr[2]!, 0)} kg·mm. Added as arrows they give U = ${sig(size)} kg·mm at ${fig(uDeg, 1)}°.` },
    { id: 'balance', title: 'The closing arrow is the balance', gist: 'The arrow that brings the polygon back to its start is the balance: as long as U, pointing the opposite way.', figure: 'closed',
      equations: ['m_c r_c = |U|, at the angle of U plus 180°'],
      check: { task: `Where does the balance mass go: opposite the ${massText(first.massKg)} mass, or somewhere else?`, options: [`Opposite the ${massText(first.massKg)} mass.`, 'Somewhere else.'], answer: 1,
        replies: ['Not quite. The other two masses pull too, so the total pull does not point along the heaviest mass.', 'Right. It goes opposite the total U, which the other masses have turned away from the heaviest one.'] },
      body: [
        'Add one more arrow that brings the polygon back to where it started. Then the total is zero, and nothing pulls on the bearings. That closing arrow is the balance mass. It is as long as U and points the opposite way.',
        'Only the product m_c r_c is fixed: a smaller mass farther out does the same as a larger one closer in.',
        'Drilling material out does the same job from the other side. Removing material of m r = |U| at the angle of U itself, on the heavy side, also closes the polygon.',
        `Two common wrong ideas. "The balance goes opposite the heaviest mass." It goes opposite U, and the other masses pull too. Our heaviest mass is at ${deg0(first.angleRad)}°, so "opposite" would be ${fig(wrapDeg(first.angleRad / DEG + 180), 0)}°; the right angle is ${fig(balanceDeg, 1)}°. "A heavier balance mass is always better." A heavier mass in the same place over-corrects and leaves a shake the other way.`,
      ],
      example: `For our disc |U| = ${sig(size)} kg·mm, so ${sig(at160)} kg at 160 mm balances it, and so does ${sig(at80)} kg at 80 mm. Both go at ${fig(balanceDeg, 1)}°.` },
    { id: 'knife', title: 'Static balance: the knife-edge test', gist: 'On level knife edges an unbalanced disc turns until its heavy side is at the bottom; a balanced disc stays wherever it is put.', figure: 'knife',
      equations: ['largest moment = g |U|'],
      check: { task: 'If you let an unbalanced disc go on knife edges, where does it stop?', options: ['Wherever you put it.', 'With its heavy side at the bottom.', 'With its heavy side at the top.'], answer: 1,
        replies: ['Not quite. That is what a balanced disc does: gravity has no way to turn it.', 'Right. Gravity turns the disc until the direction of U points down.', 'Not quite. With the heavy side at the top the disc can fall either way, so it does not stay there.'] },
      body: [
        'Rest the shaft on two level knife edges and let go. Gravity pulls each mass down. If the disc is not balanced, the pulls of gravity turn it until its heavy side, the direction of U, is at the bottom. The largest turning moment gravity can give it is g |U|, when the heavy side is level with the axis.',
        'A balanced disc stays wherever you put it, because its masses have their centre on the axis. That is static balance. It is the same condition, U = 0, that makes the bearings of a stiff disc quiet at every speed, as long as all the masses are in one plane.',
      ],
      example: `Our disc: g |U| = ${LEARNER_G} × ${fig(run.unbalance, 4)} = ${sig(run.greatestWeightMoment)} N·m.` },
    { id: 'planes', title: 'What one plane cannot do', gist: 'Masses at different places along a long shaft can cancel as forces and still shake it when it spins.', figure: 'twoPlanes',
      check: { task: 'Two equal masses at the same radius are on opposite sides of a long shaft, one near each end. What does the knife-edge test show?', options: ['It shows no heavy side, although the shaft shakes when it spins.', 'It shows a heavy side, so you can find the shake there.', 'It shows that the shaft will run without any shake.'], answer: 0,
        replies: ['Right. The masses cancel as forces, so gravity cannot turn the shaft, but their pulls still tip it end over end.', 'Not quite. The two masses are equal and opposite, so gravity has no way to turn the shaft.', 'Not quite. The shaft rests in any position, but the two pulls act at different places along it.'] },
      body: [
        'Everything so far assumes that all the masses sit in one plane at right angles to the shaft. On a long shaft the masses sit at different places along it. Their pulls can add up to zero and still tip the shaft end over end, so it still shakes when it spins, and the knife-edge test cannot show it. Balancing in two planes is the next topic.',
      ] },
  ],
  recap: {
    ideas: ['Add up every m r as an arrow. The balance mass closes the arrows, and then a stiff disc is quiet at every speed.'],
    formulas: [
      ['Unbalance', 'U = Σ m r, added as arrows: U_x = Σ m r cos θ, U_y = Σ m r sin θ', 'All the masses are in one plane'],
      ['Its size and angle', '|U| = √(U_x² + U_y²); the angle from U_x and U_y, in the right quarter', 'Any case with U not zero'],
      ['Balance', 'm_c r_c = |U|, at the angle of U + 180°; or remove m r = |U| at the angle of U', 'Any radius'],
      ['Force on the two bearings together', 'F = ω² |U|, turning with the disc', 'ω in rad/s, |U| in kg·m'],
      ['Knife edges', 'Largest moment g |U|; rests with U pointing down; a balanced disc stays anywhere', 'Level knife edges'],
    ],
    mistakes: [
      { wrong: 'The balance goes opposite the heaviest mass.', right: 'The balance goes opposite U, not opposite the heaviest mass.' },
      { wrong: 'A heavier balance mass is always better.', right: 'A heavier balance mass in the same place over-corrects; only the right m r balances.' },
      { wrong: 'Only the size of the mass matters.', right: 'The radius matters as much as the mass: it is m r that counts.' },
      { wrong: 'The force grows in proportion to the speed.', right: 'The force goes with the square of the speed, not the speed.' },
      { wrong: 'A disc balanced at one speed must be balanced again at another.', right: 'A stiff disc balanced at one speed is balanced at every speed.' },
    ],
    limits: 'A rigid disc, point masses, all in one plane, constant speed. A long shaft can pass the knife-edge test and still shake when it spins. Nothing here tells you how much unbalance is safe for a bearing. The next topic, Rotating mass balance: two planes, adds a second plane along the shaft, and uses the same arrow rule for the tipping effect, called a couple.',
    recall: [
      { objective: 'LO1', prompt: 'How do you find the unbalance of several masses in one plane?', answer: 'Work out m r for each mass and add them as arrows, head to tail or by their x and y parts. The total is U.' },
      { objective: 'LO2', prompt: 'Where does the balance mass go, and how big is it?', answer: 'Opposite U, with m_c r_c = |U|. Or take material of m r = |U| out at the angle of U.' },
      { objective: 'LO3', prompt: 'The speed doubles. What happens to the force on the bearings?', answer: 'It becomes four times as large, because the force is ω² |U| and U does not change.' },
      { objective: 'LO4', prompt: 'Why does a balanced disc stay wherever you put it on knife edges?', answer: 'Its masses have their centre on the axis, so gravity has no turning moment about the axis.' },
    ],
  },
};

// F07 reading text: Overview, Concepts (one quick check each), Recap and the figure captions with their text alternatives.
// The wording is the audited lesson manuscript (draft/content.md). The numbers come from model.ts, apart from a few steps of plain
// arithmetic on givens and model values (topic SSOT 5.5-F37), and tests/content.test.ts compares them with draft/fixtures.json. Wording is
// draft and has had no faculty review.
import type { LessonData } from '../../src/shared/gears/lesson';
import { CASES, FIGURE_CASES, bandInput, blockInput } from './content';
import type { BlockInput } from './model';
import { EXPERIMENT, dataOf, fig, forceNumber, mm, numberOf, pinWords, ratioText, torqueNumber, trimmed } from './view';

const block = CASES.P001, band = CASES.P002, ropeCase = CASES.P003;
const atFace = (faceMm: number, sense: 'ccw' | 'cw' = 'ccw') => dataOf(blockInput(block, faceMm, sense));
const torqueAt = (faceMm: number) => numberOf(atFace(faceMm).brakingTorqueNm);
const ccw = atFace(block.c), cw = atFace(block.c, 'cw'), level = torqueAt(0);
const bandCw = dataOf(bandInput(band, 'cw')), bandCcw = dataOf(bandInput(band, 'ccw'));
const F = forceNumber, T = torqueNumber;
const lever = blockInput(block, block.c, 'ccw') as BlockInput & { readonly pullN: number };
const leverCw = blockInput(block, block.c, 'cw') as BlockInput;
const toward = (d: typeof ccw): string => (d.frictionOnBlock === 'toward-pivot' ? 'toward' : 'away from');
const pullMoment = lever.pullN * lever.leverArmM, normal = numberOf(ccw.normalForceN);
const pushMoment = normal * lever.blockArmM, frictionMoment = numberOf(ccw.frictionForceN) * lever.faceHeightM;
const selfLock = mm(numberOf(ccw.selfLockHeightM));
const [, , , deep, deeper] = EXPERIMENT.faceStepsMm;
const times = (faceMm: number): string => trimmed(numberOf(atFace(faceMm).selfEnergisingFactor), 2);
const bandRatio = ratioText(numberOf(bandCw.tensionRatio));
const weights = `${ropeCase.W} N`, spring = `${ropeCase.S} N`;

export interface FigureText { readonly title: string; readonly text: string }
const BLOCK_LAYOUT = 'Block brake: the pivot at the left end of the lever, the block under the lever on top of the drum, the pull downward at the right end. The arrow on the drum shows the way it turns.';
const blockText = (key: keyof typeof FIGURE_CASES): string => {
  const i = FIGURE_CASES[key]!.input;
  if (i.device !== 'block') throw new Error('F07 lesson: not a block figure');
  const length = (m: number) => `${trimmed(mm(m), 1)} mm`;
  const effort = i.effortMode === 'given-pull' ? `a pull of ${i.pullN} N acts downward ${length(i.leverArmM)} from the pivot` : `the pull acts downward ${length(i.leverArmM)} from the pivot`;
  const height = i.faceHeightM >= 0 ? `its rubbing face is ${length(i.faceHeightM)} below the pivot`
    : `the lever is cranked: it is bent so that its pivot end is lower than the rubbing face, clear of the drum, and the face is ${length(-i.faceHeightM)} above the pivot`;
  return `${BLOCK_LAYOUT} The block, ${length(i.blockArmM)} from the pivot, rests on top of a drum of radius ${length(i.drumRadiusM)}; ${height}; ${effort}.`;
};

/** Captions and text alternatives. The drawings themselves are made on screen from the data in view.ts and content.ts. */
export const FIGURES: Readonly<Record<string, FigureText>> = {
  drum: { title: 'A band brake on a hoist drum', text: 'A hoist drum with a band brake. The band wraps most of the way round the drum. One end of the band is fixed at the lever’s pivot and the other is fixed to the lever. Pulling the far end of the lever down tightens the band on the drum.' },
  frictionForces: { title: 'The block brake and the two friction forces', text: 'Block brake with the pivot at the left end of the lever, the block under the lever on top of the drum, and the pull downward at the right end. The drum turns counter-clockwise, so the top of the drum moves toward the pivot. Friction on the block acts toward the pivot. Friction on the drum acts away from the pivot, against the turning.' },
  leverForces: { title: 'The lever alone, with its forces', text: `The lever alone, with the pivot at its left end. Pull F acts downward at ${block.a} mm from the pivot. The drum pushes the block upward at ${block.b} mm from the pivot. Friction acts along the rubbing face, ${block.c} mm below the pivot, toward the pivot when the drum turns counter-clockwise. The pivot pin holds the lever too: here it pushes it ${pinWords(lever)}. In the second drawing the face is far below the pivot, and the brake grips by itself.` },
  bandBoth: { title: 'The band brake, both ways', text: `Band brake with a pull of ${band.F} N. Drum clockwise: the pin end of the band is tight with ${F(numberOf(bandCw.tightTensionN))} N, the lever end slack with ${F(numberOf(bandCw.slackTensionN))} N. Drum counter-clockwise: the lever end is tight with ${F(numberOf(bandCcw.tightTensionN))} N, the pin end slack with ${F(numberOf(bandCcw.slackTensionN))} N.` },
  ropeBrake: { title: 'The rope brake', text: `Rope brake. A rope is wound one and a half turns round a flywheel ${ropeCase.D} m across. One end hangs down and carries a ${weights} dead weight. The other end leaves the far side of the flywheel and is held from below by a spring balance fixed to the floor, reading ${spring}. The flywheel turns so as to lift the weight. The rope is ${ropeCase.d} mm thick, so the radius to the middle of the rope is ${trimmed((ropeCase.D + ropeCase.d / 1000) / 2, 3)} m.` },
  p001Block: { title: 'The block brake of this problem', text: `${blockText('p001Block')} The arrow is counter-clockwise for part (a) and clockwise for part (b).` },
  freeP001: { title: 'Free body: the lever with its block', text: `The lever with its block taken alone, drawn twice; the arrows show directions only. In both, the pull F acts down at the right end and the drum pushes the block up with N. (a) Drum counter-clockwise: friction on the block acts ${toward(ccw)} the pivot and the pivot pin pushes the lever ${pinWords(lever)}. (b) Drum clockwise: friction on the block acts ${toward(cw)} the pivot and the pin pushes the lever ${pinWords(leverCw)}.` },
  freeP002: { title: 'Free body: the lever of the band brake', text: 'The lever taken alone; the arrows show directions only. The pull F acts down at the far end. The band pulls the lever up with the tension T at its lever end, at the distance b from the pivot O. The pin end of the band pulls on the pivot pin itself: that pull and the force of the pin pass through O, so neither has a moment about it.' },
  freeP003: { title: 'Free body: the rope', text: 'The rope taken alone; the arrows show directions only. The dead weight pulls one end down with W and the spring balance pulls the other down with S. The drum, turning counter-clockwise, drags the rope the same way round by friction. The drum also pushes outward on the rope; that push passes through the centre and has no moment about it.' },
  p002Band: { title: 'The band brake of this problem', text: `A band lies over ${band.wrap}° of a drum of radius ${band.r} mm. One end of the band is on the lever’s pivot pin, the other on the lever ${band.b} mm from the pin. A pull of ${band.F} N acts downward on the lever ${band.a} mm from the pivot. Going from the pin end, round the band, to the lever end is clockwise. The drum’s arrow is clockwise for part (a) and counter-clockwise for part (b).` },
  p003Rope: { title: 'The rope brake of this problem', text: `A rope ${ropeCase.d} mm thick is wound one and a half turns round a flywheel ${ropeCase.D} m across. A ${weights} dead weight hangs on one end. The other end, on the far side, is held from below by a spring balance reading ${spring}. The flywheel turns so as to lift the weight.` },
  p004Block: { title: 'The block brake of this problem', text: blockText('p004Block') },
  p007Block: { title: 'The block brake of this problem', text: blockText('p007Block') },
  p101Block: { title: 'The block brake of this question', text: blockText('p101Block') },
  p102Block: { title: 'The block brake of this question', text: blockText('p102Block') },
  p103Block: { title: 'The block brake of this question', text: blockText('p103Block') },
  p104Cranked: { title: 'The cranked lever of this question', text: blockText('p104Cranked') },
};

export const lesson: LessonData = {
  topicId: 'F07',
  overview: {
    question: 'Does it matter to a brake which way the drum turns?',
    paragraphs: [
      'A hoist lifts a load on a drum. When the motor stops, a brake must hold the drum, or the load comes down. In an engine test bed a rope is wrapped round the flywheel. The rope holds the flywheel back. Two readings on the rope, together with the speed of the engine, tell you how much power the engine is giving.',
      'A band brake is a belt wrapped part of the way round such a drum and pulled by a lever. In this topic you find out how hard it holds, and what that depends on.',
      'You will also use these school skills: the moment of a force about a point (force × distance at right angles), with its sense; a lever in balance; torque = force × radius; power = torque × angular speed; changing rev/min to rad/s (multiply by π/30); the e^x key of a calculator and the ln key, which undoes it; radians from degrees.',
      'Every coefficient of friction in this topic is a round number chosen for teaching, not data for a real lining. Nothing here says whether a real brake is strong enough, stays cool or is safe.',
    ],
    guess: 'Reverse the drum of a band brake and keep the same pull. Does the braking torque go up, go down or stay the same?',
    guessNote: 'Nothing is marked. The second activity of the experiment shows it.',
    figure: 'drum', figureTitle: FIGURES.drum!.title,
    prior: [
      { to: '/lab/F01/concepts', label: 'Friction and inclined plane', text: 'You met the rule that friction acts against the way a body slips over the other surface. Here the drum slips under the block or the band, and friction drags them the way the drum’s surface moves.' },
      { to: '/lab/F06/concepts', label: 'Belt tension and power', text: 'You met the ratio e^(μθ) between the two tensions of a belt round a pulley.' },
    ],
  },
  scope: 'This topic treats one short brake block on a lever, a simple band brake with one end on the lever’s pivot, and a rope-brake dynamometer. One coefficient of friction serves at rest and sliding; temperature, wear, strength and safety are left out, and the coefficients are round numbers for teaching. Draft content, faculty review pending.',
  symbols: [
    ['F', 'The pull on the lever', 'N'],
    ['N', 'The push of the block on the drum, and of the drum back on the block', 'N'],
    ['μ', 'The coefficient of friction', 'none'],
    ['a, b, c', 'Distances on the lever (see the third idea; for a band, the sixth)', 'm or mm'],
    ['r', 'The radius of the drum', 'm or mm'],
    ['M', 'The braking torque', 'N·m'],
    ['P', 'The power, or the heat rate', 'W or kW'],
    ['ω', 'The angular speed', 'rad/s'],
    ['T₁, T₂', 'The tension at the tight end and at the slack end of a band or rope', 'N'],
    ['θ', 'The angle of wrap', 'radians in formulas, degrees on drawings'],
    ['ψ', 'The angle round the band, measured from the slack end', 'radians or degrees'],
  ],
  concepts: [
    { id: 'brake', title: 'What a brake does', gist: 'A brake presses a lining on a turning drum; friction on the drum acts against its turning, and everything the drum gives up becomes heat.', figure: 'frictionForces',
      check: { task: 'Where does the drum’s energy go when the brake stops it?', options: ['It is stored in the lever.', 'It becomes heat at the rubbing surfaces.', 'The push N takes it as it turns the drum.'], answer: 1,
        replies: ['Not quite. The lever does not move, so no work is done on it.', 'Right. The drum slides past the lining, and all the work done against friction becomes heat there.', 'Not quite. N goes straight through the centre of the drum, so it does not turn the drum at all.'] },
      equations: ['braking torque M = μ × N × r', 'heat rate P = M × ω (ω in rad/s)'],
      body: [
        'A brake presses a lining (a facing of friction material, fixed to a block or a band) against a turning drum. The lining rubs on the drum, and friction on the drum acts against its turning. That friction, times the radius of the drum, is the braking torque.',
        'N is the push of the lining on the drum, at right angles to the surface, and r is the radius of the drum. The push N goes straight through the centre of the drum, so it does not turn the drum at all. Only the friction does.',
        'Where the energy goes. The drum slides past the lining, and all the work done against friction becomes heat at the rubbing surfaces. A slipping clutch makes heat at its faces in the same way. We give only the rate of heat. We say nothing about how hot the brake gets.',
      ] },
    { id: 'direction', title: 'Which way friction acts', gist: 'The drum drags the block the way its surface moves; the block drags the drum the other way.', figure: 'frictionForces',
      check: { task: 'The drum turns counter-clockwise, in the layout drawn. Which way does it drag the block?', options: ['Toward the pivot.', 'Away from the pivot.', 'Against its own surface motion.'], answer: 0,
        replies: ['Right. The top of the drum moves toward the pivot, and it drags the block the same way.', 'Not quite. That is the friction on the drum. On the block, friction acts the way the drum’s surface is going.', 'Not quite. The drum drags the block the way its surface moves, not against it.'] },
      body: [
        'In this topic we draw the block brake in one way: a lever with its pivot at the left end, a block fixed under the lever and resting on top of the drum, and the pull downward at the right end. What we say below about clockwise and counter-clockwise is true for this layout. For any other layout, go through the same three steps again.',
        'Do this in order, every time. First, which body? Choose the block or the drum, and draw the forces on that body only. Second, which way does the surface move? Look at the top of the drum, under the block. Turning counter-clockwise, it moves toward the pivot. Turning clockwise, it moves away from the pivot. Third, which way is the friction? The drum drags the block the way its surface moves. The block drags the drum the other way, against its turning.',
        'The friction on the block and the friction on the drum are a pair: the same size, opposite ways, on two different bodies.',
        'A common wrong idea. “Friction on the block acts against the drum’s turning.” That is the friction on the drum. On the block, friction acts the way the drum’s surface is going.',
        'Moving or held. While the drum turns under the block, the block is sliding over it, and friction is the full μN. If the drum is held still and only trying to turn, friction is only as large as the load needs, and it can grow up to μN and no further. So the torque we calculate is also the largest load torque the brake can hold.',
      ] },
    { id: 'lever', title: 'The lever’s balance', gist: 'Take moments about the pivot: friction’s line does not pass through it, so friction turns the lever too.', figure: 'leverForces',
      check: { task: 'If the rubbing face were level with the pivot, would the direction of rotation matter?', options: ['Yes: friction would still help one way.', 'No: friction would have no moment about the pivot.', 'Only for a large pull.'], answer: 1,
        replies: ['Not quite. With the face level with the pivot, friction’s line passes through the pivot, so it has no moment about it.', 'Right. Friction would have no moment, and the way the drum turns would not matter.', 'Not quite. The size of the pull does not move friction’s line away from the pivot.'] },
      equations: ['friction helps: F a = N (b − μ c)', 'friction fights: F a = N (b + μ c)'],
      body: [
        'The lever turns about its pivot O, and it is not moving, so the moments about O add to zero. The pull F is at a distance a from the pivot. It turns the lever one way (clockwise in our drawing). The drum’s push N on the block is at a distance b from the pivot. It turns the lever the other way. Friction on the block acts along the rubbing face, which is a distance c below the pivot. So its line does not pass through the pivot, and it turns the lever too.',
        'The block here is short, so we treat it as touching the drum at one point: the push N and the friction both act at that point. For a long block this is only approximate.',
        'With the drum counter-clockwise, friction turns the lever the same way as the pull: friction helps. With the drum clockwise, friction turns it the other way: friction fights the pull.',
        'A common wrong idea. “A brake works equally well in both directions.” It does so only when the line of friction passes through the pivot.',
        'Where else. The same balance of moments works for any lever with a sliding contact: write every force, its distance and the way it turns the lever.',
      ],
      example: `The brake of this topic. F = ${block.F} N, a = ${block.a} mm, b = ${block.b} mm, c = ${block.c} mm, r = ${block.r} mm, μ = ${block.mu}. The pull’s moment is F a = ${fig(pullMoment, 0)} N·m. Counter-clockwise: N = ${F(normal)} N. The push gives ${fig(pushMoment, 2)} N·m one way and friction gives ${fig(frictionMoment, 2)} N·m the other way, the pull’s way. ${fig(pushMoment, 2)} − ${fig(frictionMoment, 2)} = ${fig(pullMoment, 2)}. Clockwise: N = ${F(numberOf(cw.normalForceN))} N, because now friction works against the pull. At ${block.rpm} rev/min, turning counter-clockwise, this brake turns ${fig(numberOf(ccw.heatRateW), 0)} W into heat.` },
    { id: 'selfhelp', title: 'Helping, and gripping by itself', gist: 'On the helping side, the lower the rubbing face is below the pivot, the more friction helps, until the brake grips by itself.', figure: 'leverForces',
      check: { task: 'Is more help from friction always better?', options: ['Yes: less pull is needed.', 'No: with too much help the brake can grip by itself and jam.', 'It makes no difference to the pull.'], answer: 1,
        replies: ['Not quite. Too much help and the brake grips by itself; you would have to lift the lever to let go.', 'Right. A brake that helps itself too much can jam, and a small change of lining can do it.', 'Not quite. Help from friction changes the pull needed a great deal.'] },
      body: [
        'When friction helps, it presses the block harder on the drum. A harder press gives more friction, which presses harder still. The brake is then called self-energising: friction helps the pull.',
        `For the same pull, the lower the rubbing face is below the pivot, the more friction helps, on the helping side. Drum counter-clockwise: face level with the pivot (0 mm), ${T(level)} N·m, the same; ${block.c} mm below, ${T(torqueAt(block.c))} N·m, a little more; ${deep} mm below, ${T(torqueAt(deep))} N·m, ${times(deep)} times; ${deeper} mm below, ${T(torqueAt(deeper))} N·m, ${times(deeper)} times.`,
        `Look again at F a = N (b − μ c). As μ c comes close to b, the bracket becomes small and N becomes very large. When μ c reaches b, no pull is needed at all: friction alone presses the block on. The brake grips by itself (the books call this self-locking). You would have to lift the lever to let go. For our brake this happens at c = b/μ = ${fig(selfLock, 1)} mm.`,
        'A brake can grip by itself only on the helping side. Turned the other way, it simply gets weaker.',
        'A common wrong idea. “A brake that helps itself is always better.” A brake that helps itself too much can jam. A small change of lining can do it.',
      ] },
    { id: 'band', title: 'A band round the drum', gist: 'The band is tight where the drum’s surface runs in under it, and each bit of wrap multiplies the tension.', figure: 'bandBoth',
      check: { task: 'Which end of the band is tight: the one on the lever, or the one where the drum runs in?', options: ['Always the one on the lever.', 'The one where the drum’s surface runs in under the band.', 'Both pull the same.'], answer: 1,
        replies: ['Not quite. The tight side is where the drum runs in under the band, wherever that is.', 'Right. The fixing at that end has to hold against the drag.', 'Not quite. The two tensions are in the ratio e^(μθ), which is more than one.'] },
      equations: ['T₁ / T₂ = e^(μθ) (θ in radians)', 'M = (T₁ − T₂) r'],
      body: [
        'A band brake is the belt of Belt tension and power, but now the band stays still and the drum turns under it. While the drum turns, it slides under the band all the time, so the band is always at the limit of its friction. Then the tensions at its two ends are in the ratio above. T₁ is the tension at the tight end (the side that pulls harder) and T₂ at the slack end. (In the belt topic this held at the point of slipping. It also holds while the band slips steadily, as it does here.)',
        'In a simple band brake, the kind in this topic, one end of the band is fixed at the lever’s pivot and the other end is fixed to the lever a short way from the pivot. (In a differential band brake neither end is at the pivot. It can behave differently, and it is not covered here.)',
        'Which end is tight? The drum drags the band the way its surface moves. The band is tight at the end where the drum’s surface runs in under it, because the fixing at that end has to hold against the drag.',
        'In our brake, going from the fixing on the pivot pin, round the band, to the fixing on the lever is clockwise round the drum. So with the drum clockwise the surface runs in at the pin end: the pin end is tight, the lever end slack. With the drum counter-clockwise the surface runs in at the lever end: the lever end is tight.',
        'The braking torque is the difference of the two end tensions times the radius. Here r is the radius of the drum. The band is thin, and we leave its thickness out of the radius: its tensions act at r.',
        'A common wrong idea. “The tight side of a band is the side fixed to the lever.” It is the side where the drum runs in under the band, wherever that is.',
        'Where else. A rope wound a few times round a post lets one person hold a large pull, for the same reason.',
      ],
      example: `Each bit of wrap multiplies the tension. With μ = ${band.mu} over ${band.wrap}° the tight end carries ${bandRatio} times the tension of the slack end. Along the band, at an angle ψ from the slack end, the tension is T₂ e^(μψ).` },
    { id: 'bandDirection', title: 'Why the band cares about direction', gist: 'The pull holds only the lever end, and the way the drum turns decides whether that end is tight or slack.', figure: 'bandBoth',
      check: { task: 'The band brake has its lever end slack. Reverse the drum. Does the braking torque go up or down?', options: ['Up.', 'Down.', 'It stays the same.'], answer: 1,
        replies: ['Not quite. The lever now holds the tight end, so the slack end has even less tension.', 'Right. The lever must now hold the tight end, and the torque is divided by e^(μθ).', 'Not quite. The lever holds only the lever end, and which end that is matters.'] },
      equations: ['F a = (tension at the lever end) × b'],
      body: [
        'The pull F on the lever holds only the lever end of the band. The other end pulls straight through the pivot pin, so it has no moment about the pivot. Here b is the distance from the pivot to the line of the band at its lever end, measured at right angles to that line.',
        `So going from the strong way (drum clockwise) to the weak way (drum counter-clockwise) divides the torque by e^(μθ), here ${bandRatio}. Going back multiplies it by the same number. That is the answer to the question at the start.`,
        'A simple band brake never grips by itself: the lever end always needs some pull, because F a = T b cannot be zero while the band is tight.',
        'A common wrong idea. “A brake works equally well in both directions.” The band brake shows it most clearly.',
        'Where else. A hoist brake must hold the load, and the load tries to turn the drum one way only. So the designer chooses the way round that makes the pull small for that direction.',
      ],
      example: `The band brake of this topic. F = ${band.F} N, a = ${band.a} mm, b = ${band.b} mm, drum radius r = ${band.r} mm, wrap ${band.wrap}°, μ = ${band.mu}. So the lever end of the band always carries ${F(numberOf(bandCw.leverEndTensionN))} N. Drum clockwise: the lever end is slack. So T₂ = ${F(numberOf(bandCw.slackTensionN))} N, the tight end has ${bandRatio} times as much, ${F(numberOf(bandCw.tightTensionN))} N, and the braking torque is ${T(numberOf(bandCw.brakingTorqueNm))} N·m. Drum counter-clockwise: the lever end is tight. So T₁ = ${F(numberOf(bandCcw.tightTensionN))} N, T₂ is only ${F(numberOf(bandCcw.slackTensionN))} N, and the braking torque is ${T(numberOf(bandCcw.brakingTorqueNm))} N·m.` },
    { id: 'rope', title: 'Measuring power with a rope', gist: 'A rope brake gives two forces and a speed; the torque and the power are worked out from them.', figure: 'ropeBrake',
      check: { task: 'With the same two readings, would a thicker rope mean more power or less?', options: ['More: the rope’s middle is farther from the centre.', 'Less: the rope rubs harder.', 'The same: only the readings matter.'], answer: 0,
        replies: ['Right. The tensions act along the middle of the rope, at radius (D + d)/2.', 'Not quite. The two readings are given; what changes is the radius at which the tensions act.', 'Not quite. The radius is (D + d)/2, so the rope’s thickness is part of the torque.'] },
      equations: ['M = (W − S) (D + d) / 2', 'P = M ω', 'W / S = e^(μθ), so μ = ln(W/S) / θ'],
      body: [
        'A rope brake is a dynamometer, a device for measuring the torque of a machine. A rope is wrapped round a drum on the machine’s shaft; often the flywheel itself serves as this drum. One end carries a dead weight W. The other is held by a spring balance, which reads S. The drum turns so that it tries to lift the dead weight, so the weight side is the tight side and the spring balance side is slack.',
        'The rope is at rest, held by W and S. The drum drags it with a torque M, where D is the drum diameter and d the rope diameter. The tensions act along the middle of the rope, so the radius is (D + d)/2, not D/2. (In the band brake the band is thin, and there we left its thickness out of the radius.)',
        'The power the engine gives to the rope is P = M ω, and all of it becomes heat. Because the rope brake takes up all the power it measures, it is called an absorption dynamometer. Transmission dynamometers, which pass the power on while they measure it, are not covered here.',
        'If you know how many turns the rope makes, the two readings also tell you the grip, because the rope is slipping on the drum: W / S = e^(μθ), with θ = 2π × the number of turns. Take natural logarithms of both sides (the ln key, which undoes e^x): ln(W/S) = μθ, so μ = ln(W/S) / θ.',
        'A common wrong idea. “A dynamometer measures power.” It measures two forces and a speed. The power is worked out from them.',
      ] },
  ],
  recap: {
    ideas: ['Find which way the drum’s surface moves. Friction drags the block or the band that way. Whether that helps the lever or fights it decides how hard you must pull.'],
    formulas: [
      ['Block brake, lever balance', 'F a = N (b − μ c) when friction helps; F a = N (b + μ c) when it fights', 'A short block, treated as touching the drum at one point, with one push N; c is the distance between the pivot and the rubbing face'],
      ['Block brake, braking torque', 'M = μ N r', 'Against the rotation'],
      ['Grips by itself', 'b ≤ μ c, on the helping side', 'Of the brakes here, only the block brake'],
      ['Simple band brake', 'T₁/T₂ = e^(μθ); M = (T₁ − T₂) r; F a = (tension at the lever end) × b', 'One end of the band at the pivot; while the drum turns under the band, or at the point of slipping; tight where the drum runs in; θ in radians; never grips by itself (a differential band brake, not covered here, can)'],
      ['Rope brake', 'M = (W − S)(D + d)/2', 'The two readings are given; the rope’s tension acts along its middle'],
      ['Grip of the rope', 'W/S = e^(μθ)', 'The rope slipping on the turning drum'],
      ['Heat rate', 'P = M ω', 'All the power becomes heat; nothing is said about temperature'],
    ],
    mistakes: [
      { wrong: 'A brake works equally well both ways.', right: 'Only if friction has no moment about the pivot.' },
      { wrong: 'Friction on the block acts against the drum’s turning.', right: 'That is the friction on the drum. On the block it acts the way the drum’s surface goes.' },
      { wrong: 'A brake that helps itself is always better.', right: 'Too much help, and it jams.' },
      { wrong: 'The tight side of a band is the side on the lever.', right: 'It is the side where the drum runs in under the band.' },
      { wrong: 'A dynamometer measures power.', right: 'It measures forces and a speed; you work out the power.' },
    ],
    limits: 'What this leaves out. One coefficient of friction, the same at rest and sliding. A short block that touches the drum at one point. A band and a rope with no mass and no stiffness. The thickness of the band, which is left out of the radius. The weight of the lever and the band. Temperature, wear, strength and safety. The coefficients of friction are round numbers for teaching. Next: Chain drives, where a chain gives up friction altogether and grips with teeth. To see where the ratio e^(μθ) comes from, go back to Belt tension and power. Heat at a rubbing face appears again in Friction clutches.',
    recall: [
      { objective: 'LO1', prompt: 'How do you find which way friction acts on a brake block?', answer: 'Find which way the top of the drum moves. The drum drags the block that way, and the block drags the drum the other way, against its turning.' },
      { objective: 'LO2', prompt: 'When does a block brake grip by itself?', answer: 'On the helping side, when μ c reaches b: then no pull is needed, and you would have to lift the lever to let go.' },
      { objective: 'LO3', prompt: 'Which end of a simple band brake is tight, and what does the lever hold?', answer: 'The band is tight where the drum’s surface runs in under it. The lever holds only the lever end: F a = (tension at the lever end) × b.' },
      { objective: 'LO4', prompt: 'What does a rope brake measure, and how do you get the power?', answer: 'It measures two forces and a speed. The torque is (W − S)(D + d)/2 and the power is M ω.' },
    ],
  },
};

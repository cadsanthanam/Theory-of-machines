// C01 reading content: Overview, Concepts and Recap, with the words of draft/content.md. Numbers come from the model through view.ts and
// content.ts and are checked against draft/fixtures.json. Wording is draft and has had no faculty review.
import type { LessonData } from '../../src/shared/gears/lesson';
import { at, CASES, show } from './content';
import { discOf, fig, plain, START, toMm } from './view';

const pre = show(START), right = { ...START, tip: 'knife' as const, lineMm: 10 }, k = show(right), kl = show({ ...right, lineMm: -10 }), f = show({ ...right, tip: 'flat' });
const q90 = { knife: at({ ...START, tip: 'knife' }, 90).s, roller: at(START, 90).s, flat: at({ ...START, tip: 'flat' }, 90).s };
const big = discOf(START).pitchCurve!.radius;
const mm = (x: number) => plain(x) + ' mm', mm2 = (x: number) => fig(x, 2) + ' mm', d1 = (x: number) => fig(x, 1) + '°';

/** The words for each figure: a caption where the drawing has one, and the text that a screen reader hears. */
export const FIGURES = {
  preset: { title: 'A cam and its follower', caption: `A round disc, turned about a point ${mm(pre.q)} from its centre, pushes the follower up and lets it down once a turn.`,
    text: 'A circular disc with its turning point a little above its centre. A rod with a small wheel at its lower end rests on top of the disc, held in a straight vertical guide.' },
  joints: { title: 'The three joints', caption: 'A turning pair at O, a sliding pair at the guide and a higher pair where the roller touches the disc.',
    text: 'The cam turns on a pin fixed to the frame. The follower slides in a guide fixed to the frame. The roller touches the disc at one point.' },
  words: { title: 'Six followers', caption: 'Three followers slide in a guide and three swing on a pin. A sliding follower is in line, or offset.',
    text: 'Six followers: three slide in a guide and three swing on a pin, each ending in a point, a small wheel or a flat plate. A last pair shows a sliding follower whose line passes through the turning centre, and the same follower moved 6 mm to the left.' },
  trace: { title: 'The trace point of each tip', caption: 'The ring marks the trace point.',
    text: 'For the knife edge the ring is at the tip. For the roller it is at the wheel’s centre. For the flat face it is where the follower’s centre line meets the plate.' },
  curves: { title: 'Four curves of the preset', caption: 'Cam profile, base circle, prime circle and pitch curve, each in its own line style.',
    text: `The disc’s edge is the thick outline. Inside it, touching it straight above O, is the base circle, ${mm(pre.base)} about O. Outside the disc, ${mm(pre.Rr)} larger all round and centred on the disc’s centre, is the pitch curve, here a circle of ${mm(pre.pitch)}. The prime circle, ${mm(pre.prime)} about O, touches the pitch curve straight above O, where the roller’s centre sits when the cam is in its starting position.` },
  diagram: { title: 'Displacement over one turn', caption: 'Knife edge solid, roller dashed, flat face dotted.',
    text: `Three hill-shaped curves start at 0, rise to ${mm(pre.lift)} at 180° and fall back to 0 at 360°. The flat face is highest on the way up and down, the knife edge lowest; all three meet at 0°, 180° and 360°.` },
  offset: { title: 'A knife edge on an offset line', caption: `The follower’s line ${mm(k.e)} to the right of O.`,
    text: `The follower’s line is ${mm(k.e)} right of the turning centre. The follower is lowest when the cam has turned ${d1(k.lowAt)} and highest at ${d1(k.highAt)}. That is more than half a turn of rising and less than half a turn of falling.` },
  'preset-curves': { title: 'The preset in its starting position', caption: 'O is the turning centre and C the centre of the disc.',
    text: `The preset in its starting position: the disc’s centre C is ${mm(pre.q)} straight below the turning centre O, and the roller sits straight above O. The base circle (${mm(pre.base)}) and the prime circle (${mm(pre.prime)}) are centred on O; the disc’s edge (${mm(pre.R)}) and the pitch curve (${mm(pre.pitch)}) are centred on C.` },
  letters: { title: 'Four curves, A to D', caption: 'A disc cam with a roller at its lowest position.',
    text: 'Four curves are drawn: A is the disc’s outline; B is a larger circle around the disc’s centre; C is a small circle around the turning centre inside the disc; D is a circle around the turning centre through the roller’s centre.' },
  'offset-case': { title: 'The cam of this question', caption: `The roller on its line, ${mm(CASES.P106.lineMm)} to the right of O, at the start of the turn.`,
    text: 'A round disc turned about a point off its centre, with a roller follower on a straight guide whose line passes to the right of the turning centre.' },
} as const;
export type FigureKey = keyof typeof FIGURES;

/** The three things a student can do at the end, in plain words. */
export const GOALS = [
  'Describe any follower in three words: how it moves, what touches the cam, and where its line lies.',
  'Name the trace point, base circle, prime circle, pitch curve and cam profile on a drawing, and work out their radii for a round disc cam.',
  'Explain what decides how the follower moves, using one cam and three followers. Find the lift and the cam angle of the rise from one turn, with the follower in line and off to one side.',
] as const;

export const lesson: LessonData = {
  topicId: 'C01',
  overview: {
    question: 'The roller runs on the cam’s edge. Is that edge the curve that decides how the follower moves?',
    paragraphs: [
      `A round disc is fixed to a shaft, but not through its own centre: the shaft passes through a point ${mm(pre.q)} from it. As the shaft turns, the disc pushes a small rod up and lets it down again, once every turn. Machines use this to drive a small pump. Shaped cams use the same idea to open the valves of an engine.`,
      'The rod that the cam pushes is the follower. In this topic you will learn how to describe any follower in three words, how to name the circles and curves that a cam drawing shows, and why a follower with a small wheel moves differently from one with a sharp point, even on the same cam.',
    ],
    guess: 'The same disc pushes three different followers: one with a sharp point, one with a small wheel, and one with a flat plate. After a quarter turn, which one has been pushed up the most?',
    guessNote: 'Write your guess down. The experiment will show you.',
    figure: 'preset', figureTitle: FIGURES.preset.title,
    prior: [{ to: '/lab/M01/concepts', label: 'Links, joints and constrained motion', text: 'You met three kinds of joint: the turning pair, the sliding pair and the higher pair, where two parts touch along a line or at a point. A cam and its follower are joined by a higher pair.' }],
  },
  scope: 'This topic treats the cam and follower as perfect, rigid parts that move in one plane and always touch. It says nothing about springs, forces, speeds or wear. The only cam here is a round disc turned about a point off its centre. Shaped cams come later, in Translating cam profiles and Oscillating roller cam. Draft content, faculty review pending.',
  symbols: [
    ['O', 'Turning centre of the cam', 'none'], ['C', 'Centre of the disc', 'none'], ['R', 'Radius of the disc', 'mm'], ['q', 'Distance from O to C: how far off-centre the disc is turned', 'mm'],
    ['Rr', 'Radius of the roller', 'mm'], ['e', 'Follower line: how far the follower’s line misses O, plus to the right', 'mm'], ['θ', 'Cam angle: how far the cam has turned anticlockwise from its starting position', 'degrees'],
    ['Re', 'R for a knife edge and R + Rr for a roller', 'mm'], ['β', 'Rise: the cam angle turned while the follower goes from its lowest to its highest', 'degrees'], ['yₗₒ, yₕᵢ', 'Lowest and highest heights of the trace point above O', 'mm'], ['Rb', 'Base circle radius', 'mm'], ['Rp', 'Prime circle radius', 'mm'], ['y', 'Height of the trace point above O', 'mm'], ['s', 'Displacement: height of the trace point above its lowest position', 'mm'], ['h', 'Lift: the largest displacement in one turn', 'mm'],
  ],
  concepts: [
    { id: 'cam', title: 'A cam and its follower', gist: 'A cam is a part that turns. The follower rests on it, and the cam’s shape pushes the follower along.', figure: 'joints',
      check: { task: 'A round disc turns about a point off its centre. Will the follower move?', options: ['Yes, up and down once a turn.', 'No, a round disc is the same all the way round.', 'Only if the follower has a roller.'], answer: 0,
        replies: ['Right. The disc is round, but it does not turn about its own centre, so the top of the disc rises and falls.', 'Not quite. The disc would look the same only if it turned about its own centre. Here its centre goes round O, so its top rises and falls.', 'Every follower moves on this cam. The kind of tip changes how it moves, not whether it moves.'] },
      body: ['The cam turns on its shaft in a turning pair with the frame.', 'A follower that slides moves in a sliding pair with its guide. A follower that swings turns on a pin, which is another turning pair.', 'The cam and the follower touch each other in a higher pair: along a line across the cam’s width, which looks like a point in the drawing.', 'Something must keep the follower pressed onto the cam, often a spring. In this lab we simply assume that they always touch.', 'The cam pushes the follower up. Nothing in the cam pulls it back down.'] },
    { id: 'words', title: 'Three words for any follower', gist: 'Every follower can be described by three separate answers.', figure: 'words',
      check: { task: 'A rod slides in a guide whose line passes 6 mm to the left of the cam’s centre, and it ends in a small wheel. Which description fits?', options: ['Slides; roller; offset 6 mm to the left.', 'Slides; roller; in line.', 'Swings; roller; offset 6 mm to the left.'], answer: 0,
        replies: ['Right. It slides, it ends in a roller, and its line misses the centre by 6 mm to the left.', 'Not quite. In line means the line passes through the turning centre, and this one misses it.', 'Not quite. A guide means the follower slides. A follower that swings turns on a pin.'] },
      body: ['How it moves. It slides in a straight guide (a translating follower), or it swings on a fixed pin (an oscillating follower).', 'What touches the cam. A sharp point (knife edge), a small wheel (roller), or a flat plate at right angles to the follower (flat face).', 'Where its line lies, for a sliding follower only. If the line it slides along passes through the cam’s turning centre, it is in line. If the line misses the centre, it is offset: say by how many millimetres, and to which side.', 'The three answers are independent: changing one never changes the others. For a swinging follower the third answer is not used.', '“Offset” describes the follower’s line, not its tip.'] },
    { id: 'trace', title: 'The trace point', gist: 'To describe how a follower moves, follow one point on it: its trace point.', figure: 'trace',
      check: { task: 'Which point of the roller always stays the same distance from the cam’s edge?', options: ['The point touching the cam.', 'The centre of the roller.', 'The top of the roller.'], answer: 1,
        replies: ['The touching point is on the cam’s edge, so its distance is zero, but it moves round the roller as the cam turns.', 'Right. The centre is always one roller radius from the edge.', 'The top of the roller is two radii from the cam only when it is straight above the touching point, so its distance changes.'] },
      body: ['Knife edge: the trace point is the tip.', 'Roller: the trace point is the centre of the wheel. The centre is chosen because it always stays one roller radius away from the cam’s edge, however the cam turns. The point of the wheel that touches the cam changes all the time.', 'Flat face: the trace point is the point of the face that lies on the follower’s line.', 'The roller does not roll on the pitch curve. It touches the cam’s edge, and its centre traces the pitch curve.'] },
    { id: 'curves', title: 'Four curves', gist: 'A cam drawing shows four curves. They are easy to mix up, so learn each by what it is.', figure: 'curves',
      equations: ['Rp = Rb + Rr (roller)', 'Rp = Rb (knife edge)'],
      check: { task: 'Which of the four curves does the roller actually touch?', options: ['The pitch curve.', 'The cam profile.', 'The prime circle.', 'The base circle.'], answer: 1,
        replies: ['The roller’s centre runs on the pitch curve. The wheel touches the cam’s edge, one radius away.', 'Right. The roller touches the cam’s own edge.', 'The prime circle touches the pitch curve only where the follower is at its lowest. The roller is not on it.', 'The base circle lies inside the cam, and nothing touches it.'] },
      body: ['Cam profile: the cam’s own edge, the curve the follower touches.', 'Base circle: the smallest circle about the turning centre that fits inside the cam.', 'Pitch curve: the path of the trace point around the cam, drawn as if the cam stood still and the follower went round it.', 'Prime circle: the smallest circle about the turning centre that touches the pitch curve. The trace point sits on it when the follower is at its lowest, in line.', 'The base circle and the prime circle are different circles. For a roller they are one roller radius apart.'],
      example: `On the preset, the base circle is ${pre.R} − ${pre.q} = ${mm(pre.base)} and the roller is ${mm(pre.Rr)}, so the prime circle is ${plain(pre.base)} + ${pre.Rr} = ${mm(pre.prime)}.` },
    { id: 'disc', title: 'The simplest cam: a disc turned off-centre', gist: 'With the follower in line, one turn lifts every follower by twice the off-centre distance. But the three tips move differently on the way up.', figure: 'diagram',
      equations: ['Knife edge: y = −q cos θ + √(R² − (e − q sin θ)²)', 'Roller: the same, with R replaced by R + Rr', 'Flat face: y = R − q cos θ', 'In line: s = q(1 − cos θ) − [Re − √(Re² − q² sin² θ)]'],
      check: { task: 'Which tip will be highest at a quarter turn?', options: ['Knife edge', 'Roller', 'Flat face', 'All the same'], answer: 2,
        replies: [`The knife edge is the lowest of the three at a quarter turn. It is only ${mm2(q90.knife)} up.`, `The roller is between the other two, at ${mm2(q90.roller)}.`, `Right. The flat face is up ${mm2(q90.flat)}, half the lift already.`, 'They are the same only at the lowest and highest points, 0° and 180°.'] },
      body: [`At θ = 0 the disc centre C is straight below O, so the top of the disc is at its lowest. After half a turn C is straight above O, and the top of the disc is 2q higher.`,
        `So, with the follower in line, the lift is h = 2q. On the preset that is 2 × ${pre.q} = ${mm(pre.lift)}.`,
        `The lift is not the cam’s largest radius. That radius is R + q = ${mm(pre.largest)}, measured from O.`,
        `On the way up the three tips differ. At a quarter turn on the preset the knife edge is up ${mm2(q90.knife)}, the roller ${mm2(q90.roller)} and the flat face ${mm2(q90.flat)}.`,
        `The roller moves exactly as a sharp point would if it ran on the pitch circle of radius ${mm(toMm(big))}. A bigger roller moves more like a flat face.`,
        'The knife-edge formula holds while the follower’s line is less than R − q from the turning centre; farther out, the follower would lose the cam for part of the turn. The roller formula is the same with R replaced by R + Rr, in the formula and in the limit.',
        'In the in-line formula, Re = R for a knife edge and R + Rr for a roller. The bracket is never negative, and it gets smaller as Re grows. So with the follower in line, at every angle knife edge ≤ roller ≤ flat face.',
        'In line, the knife-edge formula has the same form as the piston position of a slider-crank with crank q and rod R. The flat-face formula is that of a Scotch yoke.',
        'The cam alone does not decide the motion: the tip matters too.'],
      example: `On the preset the lift is ${mm(pre.lift)}. At a quarter turn the knife edge is up ${mm2(q90.knife)} and the flat face ${mm2(q90.flat)}.` },
    { id: 'offset', title: 'Lift, rise and moving the line', gist: 'If the follower’s line misses the turning centre, the lowest and highest points are no longer half a turn apart.', figure: 'offset',
      equations: ['Lowest height: yₗₒ = √((Re − q)² − e²)', 'Highest height: yₕᵢ = √((Re + q)² − e²)', 'Lift: h = yₕᵢ − yₗₒ', 'Rise: β = 180° + asin(e/(Re − q)) − asin(e/(Re + q))', 'Return: 360° − β'],
      check: { task: 'If the line moves to the left instead, does the rise take more or less than half a turn?', options: ['More.', 'Less.', 'Exactly half.'], answer: 1,
        replies: ['To the right it takes more. Moving the line to the other side swaps the rise and the return.', `Right. On the left it takes ${d1(kl.rise)}, the return time it had on the right.`, 'That is true only in line.'] },
      body: ['The trace point of a knife edge or roller is always the same distance from C, and C is always q from O. So the trace point is nearest to O when O lies between C and the trace point, and farthest when C lies between O and the trace point. In line, these happen at 0° and 180°.',
        `Move a knife edge’s line ${mm(k.e)} to the right on the preset. It now lifts ${mm2(k.lift)}, and the rise takes ${d1(k.rise)} of the turn.`,
        `A flat face on the same line still lifts ${mm2(f.lift)} in ${fig(f.rise, 0)}°, because a flat plate rests on the top of the disc wherever its line is.`,
        'Write Re = R for a knife edge and Re = R + Rr for a roller. The equations hold while the follower’s line is less than Re − q from the turning centre.',
        'With an offset, the follower is not at its lowest at θ = 0, so the displacement is measured from the lowest point of the whole turn.',
        'Moving the line sideways changes the knife edge most, the roller less, and the flat face not at all.'],
      example: `On the preset with a knife edge ${mm(k.e)} to the right: lowest ${mm2(k.low)} at ${d1(k.lowAt)}, highest ${mm2(k.high)} at ${d1(k.highAt)}, lift ${mm2(k.lift)}.` },
    { id: 'limits', title: 'What this lab leaves out', gist: 'The drawings are exact for perfect, rigid parts that always touch.',
      body: ['Nothing here shows springs, forces or wear. Nothing says whether the follower would jump off the cam at high speed. The cam’s speed does not matter in this topic, so none is given.'] },
  ],
  recap: {
    ideas: [
      'A follower slides or swings. It ends in a knife edge, a roller or a flat face. A sliding follower is either in line or offset by so many millimetres to a named side.',
      'The trace point is the tip of a knife edge, the centre of a roller, and for a flat face the point of the face on the follower’s line.',
      'The cam profile is the cam’s edge. The base circle is the smallest circle about the turning centre inside the cam. The pitch curve is the path of the trace point around the cam. The prime circle is the smallest circle about the turning centre that touches the pitch curve.',
      'The follower moves as its trace point moves around the cam. For a roller, that path is the pitch curve, not the cam’s edge.',
      'A flat face on this disc cam, in line, moves exactly as simple harmonic motion, one of the motion laws of Follower motion laws, would move it. That topic starts from the motion you want and leaves the cam’s shape for later.',
    ],
    formulas: [
      ['Base circle radius', 'Rb = R − q', 'Round disc cam'], ['Prime circle radius', 'Rp = Rb + Rr', 'Roller; for a knife edge Rp = Rb'], ['Pitch circle radius', 'R + Rr', 'About the disc centre'], ['Lift in line', 'h = 2q', 'Every tip'],
      ['Height, knife edge', 'y = −q cos θ + √(R² − (e − q sin θ)²)', 'The roller uses R + Rr'], ['Height, flat face', 'y = R − q cos θ', 'Any line'],
      ['Lowest and highest, offset', 'yₗₒ = √((Re − q)² − e²), yₕᵢ = √((Re + q)² − e²)', 'Line less than Re − q from the turning centre'], ['Rise, offset', '180° + asin(e/(Re − q)) − asin(e/(Re + q))', 'Line less than Re − q from the turning centre'],
    ],
    mistakes: [
      { wrong: 'The roller rolls on the pitch curve.', right: 'The roller touches the cam’s edge; its centre runs on the pitch curve.' },
      { wrong: 'The base circle and the prime circle are the same circle.', right: 'For a roller they are one roller radius apart.' },
      { wrong: 'The cam alone decides the motion.', right: 'The tip changes the motion too.' },
      { wrong: 'The lift is the cam’s largest radius.', right: 'With the follower in line the lift is 2q, not the cam’s largest radius.' },
      { wrong: 'The cam pulls the follower back down.', right: 'Nothing in the cam pulls the follower back; contact is assumed.' },
      { wrong: 'Moving the line changes every follower alike.', right: 'Moving the line changes the knife edge most and the flat face not at all.' },
    ],
    limits: 'Perfect, rigid parts in one plane that always touch. No springs, forces, speeds or wear.',
    recall: [
      { objective: 'LO1', prompt: 'What are the three words for a follower?', answer: 'It slides or swings. It ends in a knife edge, a roller or a flat face. A sliding follower is in line, or offset by so many millimetres to a named side.' },
      { objective: 'LO2', prompt: 'How far apart are the base circle and the prime circle of a roller follower?', answer: 'One roller radius: Rp = Rb + Rr.' },
      { objective: 'LO3', prompt: 'For a roller, which path sets how the follower moves?', answer: 'The path of its centre, the pitch curve, not the cam’s edge.' },
    ],
  },
};

/** Words used in this topic, plain word first. */
export const GLOSSARY: readonly (readonly [string, string])[] = [
  ['follower', 'the part the cam pushes'], ['trace point', 'the point you follow'], ['base circle', 'the smallest circle about the turning centre that fits inside the cam'],
  ['prime circle', 'the smallest circle about the turning centre that touches the pitch curve'], ['pitch curve', 'the trace point’s path'], ['cam profile', 'the cam’s edge'],
  ['lift', 'how far it rises'], ['rise and return', 'the parts of the turn spent going up and coming down'], ['in line and offset', 'whether the follower’s line passes through the turning centre'],
];

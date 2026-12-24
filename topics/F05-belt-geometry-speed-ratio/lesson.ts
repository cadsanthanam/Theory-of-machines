// F05 text of the Overview, Concepts and Recap sections. Every computed number comes from model.ts through view.ts, and every figure
// name is one of view.ts's figureTexts(). The wording is the draft manuscript's.
import type { LessonData } from '../../src/shared/gears/lesson';
import { F05_DEFAULT_INPUT } from './model';
import { metadata } from './topic';
import { CROSSED_CLOSE_MM, PRESET, beltSpeed, dataOf, diff, drivenSpeeds, figureTexts, fitInput, inputFor, metres, mm, mmFine, rpm, signedRatio, size, stepInput, trim, wrapDeg, fineDeg } from './view';

const open = dataOf(), crossed = dataOf(stepInput(PRESET.cMm, 'crossed'));
const speeds = drivenSpeeds(F05_DEFAULT_INPUT);
const close = dataOf(stepInput(CROSSED_CLOSE_MM, 'crossed'));
const fit = dataOf(fitInput());
/** The belt's extra length when the shafts of the open drive move this much further apart, mm. */
const MOVE_MM = 10;
const moved = dataOf(stepInput(PRESET.cMm + MOVE_MM)).beltLengthM - open.beltLengthM;
/** The quick check of the fourth idea: the two pulleys the other way round, thin belt and no slip. */
const CHECK = { drive: 'open', d1Mm: 500, d2Mm: 200, cMm: PRESET.cMm, revPerMin: 360 } as const;
const checkSpeed = trim(rpm(dataOf(inputFor(CHECK)).drivenSpeedRadPerS));

const d1 = PRESET.d1Mm, d2 = PRESET.d2Mm, r = d1 / 2, R = d2 / 2, C = PRESET.cMm, n1 = PRESET.revPerMin;
const t = size(F05_DEFAULT_INPUT.beltThicknessM), apart = `${trim((C / 1000).toFixed(1))} m`;
const smallWrap = `${wrapDeg(open.wrapSmallerRad)}°`, largeWrap = `${wrapDeg(open.wrapDrivenRad)}°`, crossedWrap = `${wrapDeg(crossed.wrapDriverRad)}°`;
const radiiOpen = `(${R} − ${r})/${C} = ${trim(((R - r) / C).toFixed(4))}`, radiiCrossed = `(${R} + ${r})/${C} = ${trim(((R + r) / C).toFixed(4))}`;

export const lesson: LessonData = {
  topicId: 'F05',
  overview: {
    question: `Two shafts are ${apart} apart. How long a belt do you order, how fast does the second shaft turn, and which way?`,
    paragraphs: [
      'An electric motor often drives a machine through a flat belt. One pulley sits on the motor shaft and one on the machine shaft. The belt runs round both.',
      'Before you fit it you need three answers: how long the belt must be, how fast the machine will turn, and which way.',
      'All three come from the shape of the belt. It has two straight parts and two curved parts. The straight parts just touch the pulleys.',
      'You will also learn how much of each pulley the belt covers. That matters later, when the belt has to pull a load.',
      'By the end of this topic you can:',
      'Find the speed and the direction of the driven pulley for an open or a crossed belt, with and without belt thickness and a stated slip.',
      'Find how much of each pulley an open or a crossed belt covers, and say which pulley has the smaller angle of wrap.',
      'Calculate the exact belt length for an open and a crossed belt, and say how far the short formula is from it.',
      'Find the centre distance for a belt of a given length, and recognise when no centre distance exists because the pulleys would touch.',
      'Skills you will use: a tangent is at right angles to the radius where it touches; arc length is radius times angle in radians; degrees to radians; Pythagoras’ rule; rev/min to rad/s; rim speed is angular speed times radius.',
      `About ${metadata.estimatedMinutes} minutes (an estimate).`,
    ],
    guess: 'An open flat belt joins a small pulley to a large one (open means the belt does not cross itself). Does it cover more than half of the small pulley, less than half, or exactly half?',
    guessNote: `Less than half, for an open belt. In the drive you will study it covers ${smallWrap} of the small pulley and ${largeWrap} of the large one.`,
    figure: 'drive',
    figureTitle: figureTexts().drive!.title,
    prior: [
      { to: '/lab/G01/concepts', label: 'Gear terminology and ratio', text: 'Velocity ratio. There you wrote the velocity ratio as ω₂/ω₁, driven over driver, with a minus sign when the two shafts turn opposite ways. A belt does the same job as a pair of gears, but the shafts can be far apart. Here the same ratio is also called the speed ratio.' },
    ],
  },
  scope: 'The pulley sizes, speeds, belt thickness and slip in this topic are round numbers chosen for teaching. The belt is taken as tight and straight between the pulleys. Its length is measured on the pulley surfaces, as for a thin belt. Its thickness is used only for the speed and for the length of its middle line. The slip is a given percentage, not a prediction. Nothing here says how much a belt can pull or how long it lasts. Draft content, faculty review pending.',
  symbols: [
    ['d₁, d₂', 'diameters of the driving and the driven pulley', 'mm'],
    ['r, R', 'radius of the smaller and of the larger pulley', 'mm'],
    ['C', 'centre distance: the distance between the two shaft centres', 'mm'],
    ['γ', 'belt-line angle: the angle between a straight part of the belt and the line joining the centres', '° or rad'],
    ['θ', 'angle of wrap: the angle of a pulley that the belt covers', '° or rad'],
    ['θ₁, θ₂', 'angle of wrap on the driving and on the driven pulley', '° or rad'],
    ['L', 'length of the belt, measured on the pulley surfaces', 'm'],
    ['L(C)', 'the exact belt length worked out with the shafts C apart', 'm or mm'],
    ['t', 'belt thickness', 'mm'],
    ['s', 'total slip between the two pulleys; in a formula write it as a fraction (3 % is 0.03)', '%'],
    ['ω₁, ω₂', 'angular speeds of driver and driven pulley, anticlockwise positive', 'rad/s'],
    ['n₁, n₂', 'the same speeds', 'rev/min'],
    ['ω₂/ω₁', 'velocity ratio, or speed ratio: driven speed over driver speed, with its sign', '—'],
    ['v', 'rim speed of the driving pulley; the belt speed if the belt were thin', 'm/s'],
  ],
  concepts: [
    {
      id: 'tangent', title: 'Where the belt leaves the pulley', figure: 'triangle',
      gist: 'A straight part of the belt just touches each pulley. So it is at right angles to the radius where it touches.',
      body: [
        'A belt is open when its straight parts do not cross. It is crossed when they cross between the pulleys.',
        'Draw a line from the centre of the small pulley, parallel to one straight part. Together with the line of centres it makes a right-angled triangle.',
        'The long side of the triangle is the centre distance C. The short side is R − r for an open belt. It is R + r for a crossed belt.',
        'The angle γ of this triangle is the angle between a straight part and the line of centres. We call it the belt-line angle. It fixes everything else. Each straight part has the length of the third side, C cos γ.',
        'A common mistake: "The short side of the triangle is always R − r." For a crossed belt the straight part passes between the pulleys, so the two radii add.',
      ],
      equations: ['open: sin γ = (R − r) / C', 'crossed: sin γ = (R + r) / C', 'each straight part = C cos γ'],
      example: `Pulleys of ${d1} mm and ${d2} mm, centres ${apart}. Open: sin γ = ${radiiOpen}, so γ = ${fineDeg(open.beltLineAngleRad)}°. Crossed: sin γ = ${radiiCrossed}, so γ = ${fineDeg(crossed.beltLineAngleRad)}°.`,
      check: {
        task: 'For a crossed belt, which is the short side of the triangle?',
        options: ['R − r', 'R + r', 'C'], answer: 1,
        replies: [
          'That is the open belt. A crossed belt passes between the pulleys.',
          'Right. The two radii point to opposite sides of the belt, so they add.',
          'C is the long side, the one between the two centres.',
        ],
      },
    },
    {
      id: 'wrap', title: 'How much of each pulley the belt covers', figure: 'wraps',
      gist: 'An open belt covers less than half of the small pulley and more than half of the large one.',
      body: [
        'The angle of wrap is the angle of the pulley that the belt touches. Half a turn is 180°.',
        'The straight parts are tilted by γ. So each curved part is shorter or longer than half a turn by 2γ.',
        'On an open drive the small pulley loses 2γ and the large pulley gains it. The two wraps always add to 360°.',
        'On a crossed drive both pulleys gain 2γ. Both wraps are equal and more than half a turn.',
        'A common mistake: "The belt covers half of each pulley." That is true only for an open belt on two equal pulleys.',
      ],
      equations: ['angles in radians', 'open: small θ = π − 2γ, large θ = π + 2γ', 'crossed: both θ = π + 2γ'],
      example: `The open drive: the small pulley is wrapped ${smallWrap} and the large one ${largeWrap}. Crossed: each is wrapped ${crossedWrap}.`,
      check: {
        task: 'On the open drive, how much of the small pulley does the belt cover?',
        options: ['Exactly half', 'Less than half', 'More than half'], answer: 1,
        replies: [
          'Half is right only for equal pulleys. Here the straight parts are tilted.',
          `Right: ${smallWrap}, a little less than 180°.`,
          `That is the large pulley. It has ${largeWrap}.`,
        ],
      },
    },
    {
      id: 'length', title: 'How long the belt is', figure: 'unrolled',
      gist: 'Add the two straight parts and the two curved parts.',
      body: [
        'Each straight part is C cos γ long. Each curved part is the pulley’s radius times its angle of wrap in radians.',
        'Their sum is the exact length of a thin, tight belt. It is measured on the pulley surfaces.',
        'A real belt has a thickness t. Its middle line runs half a thickness outside each pulley. On an open belt the straight parts do not change. Each curved part now has a radius t/2 larger. The two wraps add to a full turn, 2π. So the middle line is π × t longer than the length on the pulleys.',
        'There is also a short formula. It is only approximate. It is always a little short, except for equal pulleys on an open belt, where it is exact.',
        'The short formula is good when the shafts are far apart compared with the pulleys. With the shafts close together, a crossed belt can be centimetres longer than it says.',
        'A common mistake: "A crossed belt is the same length as an open one." It wraps more of each pulley and it is longer.',
        'A common mistake: "The short formula gives the exact length." It is approximate. Check it when the shafts are close.',
      ],
      equations: ['open, exact: L = 2C cos γ + π(R + r) + 2γ(R − r), γ in radians', 'crossed, exact: L = 2C cos γ + (π + 2γ)(R + r)', 'short formula, approximate: L ≈ 2C + π(R + r) + (R ∓ r)²/C, minus for open, plus for crossed', 'middle line of an open belt: L + π t'],
      example: `The open drive: two straight parts of ${mmFine(open.spanLengthM)} mm and curved parts of ${mmFine(open.arcDriverM)} mm and ${mmFine(open.arcDrivenM)} mm make ${mmFine(open.beltLengthM)} mm, so L = ${metres(open.beltLengthM)} m. The crossed belt is ${diff(crossed.beltLengthM - open.beltLengthM)} mm longer. The short formula is ${diff(open.shortFormulaShortfallM)} mm short for the open belt and ${diff(crossed.shortFormulaShortfallM)} mm short for the crossed one. With the shafts only ${CROSSED_CLOSE_MM} mm apart it is ${diff(close.shortFormulaShortfallM)} mm short for the crossed belt. The open belt is ${t} mm thick: its middle line is π × ${t} = ${mm(open.centreLineLengthM! - open.beltLengthM)} mm longer, ${metres(open.centreLineLengthM!)} m.`,
      check: {
        task: 'Same pulleys, same shafts. You change the open belt to a crossed one. What happens to the length needed?',
        options: ['It grows', 'It shrinks', 'It stays the same'], answer: 0,
        replies: [
          `Right. Here it grows from ${metres(open.beltLengthM)} m to ${metres(crossed.beltLengthM)} m.`,
          'A crossed belt covers more of both pulleys, so it needs more length.',
          'The straight parts and the curved parts both change.',
        ],
      },
    },
    {
      id: 'speed', title: 'How fast the driven pulley turns', figure: 'oneSpeed',
      gist: 'A thin belt that does not slip moves at one speed all round, and each pulley’s rim moves with it.',
      body: [
        'Rim speed is angular speed times radius. If the belt is thin and does not slip, both rims have the belt’s speed.',
        'So the small pulley must turn faster than the large one.',
        'A thick belt runs on a slightly bigger circle. Measure to the middle of the belt: use d + t for each diameter.',
        'A real belt also slips a little. A slip of 3 % means the driven pulley turns 3 % slower. In this topic the slip is a given number.',
        'A common mistake: "The larger pulley turns faster." Its rim is longer, so it needs more time for one turn.',
        'A common mistake: "Slip changes the direction or the pulley sizes." Slip only makes the driven pulley slower.',
      ],
      equations: ['thin belt, no slip: size of ω₂/ω₁ = d₁/d₂', 'with thickness and slip: size of ω₂/ω₁ = (d₁ + t)/(d₂ + t) × (1 − s), with the slip s as a fraction (3 % is 0.03)', 'rim speed of the driver: v = π d₁ n₁ / 60, with d₁ in metres; if the belt were thin, this would be the belt speed'],
      example: `The motor turns at ${n1} rev/min. Thin belt, no slip: the machine turns at ${rpm(speeds.thin)} rev/min. With a ${t} mm belt: ${rpm(speeds.thick)} rev/min. With ${PRESET.slipPercent} % slip: ${rpm(speeds.slipping)} rev/min. With both: ${rpm(speeds.both)} rev/min. The rim of the motor pulley moves at ${beltSpeed(open.beltSpeedMPerS)} m/s. For a thin belt, that is the belt speed.`,
      check: {
        task: `A ${CHECK.d1Mm} mm pulley at ${CHECK.revPerMin} rev/min drives a ${CHECK.d2Mm} mm pulley with a thin belt and no slip. The driven pulley turns:`,
        options: [`Slower than ${CHECK.revPerMin} rev/min`, `At ${checkSpeed} rev/min`, `At ${CHECK.revPerMin} rev/min`], answer: 1,
        replies: [
          'The driven pulley is the small one here, so it turns faster.',
          `Right. The ratio is ${CHECK.d1Mm}/${CHECK.d2Mm}, so ${checkSpeed} rev/min.`,
          'Equal rim speeds do not mean equal turning speeds.',
        ],
      },
    },
    {
      id: 'direction', title: 'Which way it turns', figure: 'directions',
      gist: 'An open belt turns both pulleys the same way. A crossed belt turns them opposite ways.',
      body: [
        'An open belt runs round both pulleys the same way. So both turn the same way.',
        'A crossed belt runs round them opposite ways. So they turn opposite ways.',
        'With the sign you used for gears, ω₂/ω₁ is positive for an open belt. It is like a small gear inside a ring. It is negative for a crossed belt, like two external gears in mesh.',
        'A common mistake: "A crossed belt changes the speed." The size of the ratio is the same. Only the direction changes.',
      ],
      equations: ['open: ω₂/ω₁ = + (d₁ + t)/(d₂ + t) × (1 − s)', 'crossed: ω₂/ω₁ = − (d₁ + t)/(d₂ + t) × (1 − s)'],
      example: `Thin belt, no slip: ω₂/ω₁ = ${signedRatio(open.velocityRatio.thinNoSlip)} open and ${signedRatio(crossed.velocityRatio.thinNoSlip)} crossed.`,
      check: {
        task: 'The motor turns clockwise and the belt is crossed. Which way does the machine pulley turn?',
        options: ['Clockwise', 'Anticlockwise'], answer: 1,
        replies: [
          'A crossed belt reverses the direction.',
          'Right. Opposite to the motor, whichever way the motor turns.',
        ],
      },
    },
    {
      id: 'fit', title: 'Fitting a belt you can buy', figure: 'moveApart',
      gist: 'When you have the belt, you choose the centre distance to suit it.',
      body: [
        'Belts come in set lengths. So you often know L and need C.',
        'The short formula turns into an equation with C² and C. Its larger root is a close first value of C.',
        'To make it exact, work out the true length at that C. Then correct C once. L(C) means that true length with the shafts C apart. Moving the shafts apart by 1 mm uses 2 cos γ mm more belt.',
        'If the belt is no longer than the one that fits with the pulleys touching, it cannot be used at all.',
        'To find that shortest belt, put C = R + r into the exact length. A crossed belt then has no straight parts, so it is 2π(R + r). An open belt still has two straight parts.',
        'A common mistake: "The short formula’s centre distance is exact." It is never too small, and it is usually a little too large.',
      ],
      equations: ['first value: 2C² − bC + (R ∓ r)² = 0, where b = L − π(R + r); take the larger root', 'correction: C_new = C + (L − L(C)) / (2 cos γ)', 'shortest open belt: the exact open length with C = R + r, where sin γ = (R − r)/(R + r)', 'shortest crossed belt: 2π(R + r)'],
      example: `A ${metres(fit.beltLengthM)} m open belt on the ${d1} mm and ${d2} mm pulleys. The short formula gives C = ${mmFine(fit.shortFormulaCentreDistanceM!)} mm. The true length there is a little over ${metres(fit.beltLengthM)} m. One correction gives C = ${mmFine(fit.centreDistanceM)} mm.`,
      check: {
        task: `For the open drive of this topic (shafts ${apart} apart), you move the shafts ${MOVE_MM} mm further apart. The belt must be longer by about:`,
        options: [`${MOVE_MM} mm`, `${2 * MOVE_MM} mm`, 'Nothing'], answer: 1,
        replies: [
          'There are two straight parts, and each grows.',
          `Right: ${mmFine(moved)} mm, close to 2 cos γ × ${MOVE_MM} mm.`,
          'The straight parts grow, so the belt must grow too.',
        ],
      },
    },
  ],
  recap: {
    ideas: [
      'Take-away: two tangent lines fix the belt: its length, its wrap and its direction. The small pulley of an open drive has the least wrap.',
      'The straight parts of a belt just touch the pulleys, at right angles to the radii.',
      'An open belt turns both pulleys the same way; a crossed belt turns them opposite ways.',
      'The belt moves at one speed, so the smaller pulley turns faster.',
      'Thickness changes the circle the belt runs on; slip makes the driven pulley slower.',
      'A belt too short to go round pulleys that do not touch cannot be fitted.',
    ],
    formulas: [
      ['Belt-line angle', 'open sin γ = (R − r)/C; crossed sin γ = (R + r)/C', 'C more than R + r'],
      ['Angle of wrap', 'open π − 2γ (small), π + 2γ (large); crossed π + 2γ (both)', 'γ in radians'],
      ['Belt length, exact', 'open 2C cos γ + π(R + r) + 2γ(R − r); crossed 2C cos γ + (π + 2γ)(R + r)', 'thin, tight belt; γ in radians'],
      ['Middle line of an open belt', 'L + π t', 'belt of thickness t'],
      ['Shortest belt', 'the exact length with C = R + r (crossed: 2π(R + r))', 'pulleys touching'],
      ['Short formula, approximate', '2C + π(R + r) + (R ∓ r)²/C, minus open, plus crossed', 'never more than the exact length'],
      ['Centre distance for a belt', 'larger root of 2C² − bC + (R ∓ r)² = 0, b = L − π(R + r); then add (L − L(C))/(2 cos γ)', 'L longer than with the pulleys touching'],
      ['Driven speed', 'n₂ = n₁ (d₁ + t)/(d₂ + t) × (1 − s); open same way, crossed opposite way', 's is a given total slip, as a fraction'],
      ['Rim speed of the driver', 'v = π d₁ n₁/60, with d₁ in metres', 'the belt speed if the belt were thin'],
    ],
    mistakes: [
      { wrong: 'The belt covers half of each pulley', right: 'Only on an open drive with equal pulleys' },
      { wrong: 'A crossed belt is as long as an open one', right: 'It is longer' },
      { wrong: 'Slip changes the direction or the sizes', right: 'Slip only makes the driven pulley slower' },
      { wrong: 'The larger pulley turns faster', right: 'It turns slower: with a thin belt and no slip both rims move at the same speed' },
      { wrong: 'The short formula is exact', right: 'It is approximate. For a crossed belt with the shafts close it can be far short' },
    ],
    limits: 'The belt here is thin, tight and straight between the pulleys, and it does not stretch. Belt sag, stretch and creep are left out. (Creep is a very small sliding, caused by the belt stretching a little more on one side than on the other.) A real crossed belt also rubs against itself where it crosses, so it suits shafts that are far apart and slow speeds. The slip is a number you are given, not a prediction. Nothing here says how much tension or power a belt can carry, or whether it will hold. That is the next topic.',
    recall: [
      { objective: 'LO1', prompt: 'A crossed belt drives a large pulley from a small one. Faster or slower, and which way?', answer: 'Slower, and the opposite way.' },
      { objective: 'LO2', prompt: 'Which pulley of an open drive has the smaller angle of wrap?', answer: 'The smaller pulley.' },
      { objective: 'LO3', prompt: 'Is the short length formula ever longer than the exact length?', answer: 'No. It is equal or shorter.' },
      { objective: 'LO4', prompt: 'When can a belt not be fitted at all?', answer: 'When it is not longer than the belt needed with the pulleys touching.' },
    ],
  },
};

/** The "Predict first" line of each idea. The shared lesson shape has no such field yet. */
export const predictions: Readonly<Record<string, string>> = {
  tangent: 'Which belt leaves the pulleys at a steeper angle, open or crossed?',
  wrap: 'Does the belt cover half of each pulley?',
  length: 'Is a crossed belt longer, shorter or the same as an open one?',
  speed: 'Which pulley turns faster, the large one or the small one?',
  direction: 'The motor turns anticlockwise. Which way does the machine pulley turn with a crossed belt?',
  fit: `You move the shafts ${MOVE_MM} mm further apart. How much longer must the belt be?`,
};

/** The words of the topic: plain words, the engineering word and its unit. The shared lesson shape has no glossary yet. */
export const glossary: readonly (readonly [plain: string, word: string, unit: string])[] = [
  ['the pulley that is driven by the motor, the first one', 'driving pulley, or driver', '—'],
  ['the pulley that the belt turns', 'driven pulley', '—'],
  ['distance between the shafts', 'centre distance', 'mm'],
  ['straight part of the belt', 'span', 'mm'],
  ['curved part of the belt on a pulley', 'arc of contact', 'mm'],
  ['how much of a pulley the belt covers', 'angle of wrap', '°'],
  ['angle between a straight part and the line of centres', 'belt-line angle', '°'],
  ['driven speed compared with driver speed', 'velocity ratio, or speed ratio', '—'],
  ['the driven pulley falling a little behind', 'slip', '%'],
  ['speed of a pulley’s surface', 'rim speed', 'm/s'],
  ['line half way through the belt’s thickness', 'middle line', '—'],
];

/** The next topic and the earlier one to go back to. The shared lesson shape has no such fields yet. */
export const neighbours = {
  next: { title: 'Belt tension and power', note: 'Coming soon.' },
  back: [{ to: '/lab/G01/concepts', title: 'Gear terminology and ratio', note: 'For the velocity ratio and its sign.' }],
} as const;

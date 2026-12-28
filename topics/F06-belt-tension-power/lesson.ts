// F06 text of the Overview, Concepts and Recap sections. Every computed number comes from model.ts through view.ts, and every figure
// name is one of view.ts's figureTexts(). The wording is the draft manuscript's.
import type { LessonData } from '../../src/shared/gears/lesson';
import { wrapRatio } from './model';
import { metadata } from './topic';
import {
  GROOVE_DEG, LIMIT_N, MORE_LOAD_W, PIECE_CENTRE_DEG, PIECE_WIDTH_DEG, PRESET, V_BELT, dataOf, degrees, fig, figureTexts, force,
  given, kilowatts, limitInput, pairInput, pieceScene, power, ratio, requiredInput, speed,
} from './view';

const preset = dataOf(), piece = pieceScene().forces;
const vee = dataOf(limitInput(V_BELT));
const range = dataOf(requiredInput(MORE_LOAD_W, {}, LIMIT_N)), veeRange = dataOf(requiredInput(MORE_LOAD_W, V_BELT, LIMIT_N));
const best = dataOf(limitInput({ beltSpeedMPerS: preset.bestSpeedMPerS! }));
/** The speed of the quick check on the best speed, m/s. */
const FAST_M_PER_S = 40;
const fast = dataOf(limitInput({ beltSpeedMPerS: FAST_M_PER_S }));
/** The wrap on each pulley when the Belt geometry drive is crossed, a given number. */
const CROSSED_WRAP_RAD = 3.73353026030766;
/** The two teaching pairs of tensions on the drive, N. */
const HOLDING_PAIR = [900, 500] as const, IMPOSSIBLE_PAIR = [900, 300] as const;
const holding = dataOf(pairInput(...HOLDING_PAIR)), impossible = dataOf(pairInput(...IMPOSSIBLE_PAIR));

const mu = PRESET.frictionCoefficient, v = PRESET.beltSpeedMPerS, theta = preset.governingWrapRad;
const ratioAt = (wrapRad: number): number => {
  const r = wrapRatio({ frictionCoefficient: mu, wrapRad });
  if (r.status !== 'valid') throw new Error('F06 lesson: ' + r.code);
  return r.limitingRatio;
};
const L = preset.limitingRatio, tc = preset.centrifugalTensionN, T1 = preset.tightTensionN!, T2 = preset.slackTensionN!;
const wrap = `${degrees(theta)}°`, halfPull = MORE_LOAD_W / v / 2, load = `${given(MORE_LOAD_W / 1000)} kW`;
const driven = ratioAt(PRESET.wrapDrivenRad!), crossedHolds = ratioAt(CROSSED_WRAP_RAD);
const gripping = (pair: readonly [number, number], value: number): string =>
  `(${pair[0]} − ${force(tc)})/(${pair[1]} − ${force(tc)}) = ${ratio(value)}`;

export const lesson: LessonData = {
  topicId: 'F06',
  overview: {
    question: 'The motor is strong enough and the belt is whole, yet it squeals and the machine slows. How much power can this belt carry before it slips, and what changes that limit?',
    paragraphs: [
      'A motor drives a machine through a flat belt. The belt is loaded now: the machine resists, and the belt has to pull.',
      'The belt pulls by friction. One side of the belt is tight and the other side is slack. The difference between the two tensions is what turns the machine.',
      'Friction has a limit, so the difference has a limit too. In this topic you find that limit and see what raises it: more wrap, more initial tension, the right speed, or a V-shaped belt.',
      'By the end you can say whether a given load will run, and how many belts it needs.',
      'By the end of this topic you can:',
      'Explain why more wrap gives more grip, use the tension ratio at the point of slipping only, say which pulley slips first, and say whether a pair of tensions is possible.',
      'Find the power a belt can carry from its tension limit, speed, wrap and mass, and how many belts a load needs.',
      'Use the initial tension to say whether a belt slips, find the range of initial tension that works, and find the speed that gives the most power.',
      'Compare a V-belt with a flat belt.',
      'Skills you will use: splitting a force into two parts at right angles; sin x is nearly x for a small angle x; the exponential function e^x and its inverse ln; degrees to radians; power = force × speed.',
      `About ${metadata.estimatedMinutes} minutes (an estimate).`,
    ],
    guess: 'You run the same belt faster. Can it carry more power every time? The choices: Yes, every time / No, only up to a certain speed / Speed makes no difference.',
    guessNote: `No. The belt's own mass takes more of the tension the faster it goes. With its tight side kept at the limit of ${LIMIT_N} N at every speed, the belt in this topic carries most at ${speed(preset.bestSpeedMPerS!)} m/s, and nothing at all at ${speed(preset.noPowerSpeedMPerS!)} m/s.`,
    figure: 'drive',
    figureTitle: figureTexts().drive!.title,
    prior: [
      { to: '/lab/F01/concepts', label: 'Friction and inclined plane', text: 'About to slip. On a ramp, friction holds a crate up to μ times the push between the surfaces, and no more; at that limit the crate is on the point of slipping.' },
      { to: '/lab/F05/concepts', label: 'Belt geometry and speed ratio', text: `Angle of wrap. There you found how much of each pulley the belt covers, ${wrap} of the small one, and how fast the belt runs, ${speed(v)} m/s.` },
    ],
  },
  scope: 'The coefficients of friction, belt masses, speeds and tension limits in this topic are round numbers chosen for teaching. The tension limit is a given number, not the strength of a real belt. The belt is taken as perfectly flexible, running at one speed, with one coefficient of friction everywhere. Nothing here says how long a belt lasts or whether a drive is safe. Draft content, faculty review pending.',
  symbols: [
    ['T_1', 'tension on the tight side', 'N'],
    ['T_2', 'tension on the slack side', 'N'],
    ['T', 'tension in the belt at any point', 'N'],
    ['m', 'mass of the belt per metre of length', 'kg/m'],
    ['v', 'belt speed', 'm/s'],
    ['T_c', 'centrifugal tension, m v²', 'N'],
    ['T − T_c', 'gripping tension: the part of the tension that presses the belt on the pulley', 'N'],
    ['μ', 'coefficient of friction between belt and pulley', '—'],
    ['2β', 'angle of the V groove', '°'],
    ['μ_e', 'effective coefficient: μ for a flat belt, μ/sin β for a V-belt', '—'],
    ['θ', 'angle of wrap (radians in formulas, degrees on screen)', 'rad or °'],
    ['ψ', 'angle round the wrap, measured from the slack end', 'rad or °'],
    ['T_max', 'greatest tension allowed in the belt', 'N'],
    ['T_0', 'initial tension: the tension in both sides before the drive is loaded', 'N'],
    ['P', 'power carried by the belt', 'W or kW'],
    ['P_s', 'slip power: the load at which the belt starts to slip', 'W or kW'],
  ],
  concepts: [
    {
      id: 'piece', title: 'A short piece of belt', figure: 'piece',
      gist: 'Look at a tiny piece of belt on the pulley. Friction makes up the difference between the pulls at its two ends.',
      body: [
        'Take a very short piece of belt that lies on the pulley. It covers a small angle.',
        'Three things act on it. The belt on each side pulls its two ends, a little harder at the tight end. The pulley pushes it outwards. Friction from the pulley acts along the pulley’s surface, towards the slack end. So it helps the weaker pull.',
        'The two end pulls lean inwards a little. So together they press the piece onto the pulley, and the pulley pushes back.',
        'A moving piece also needs some pull just to keep turning round the circle. That part does not press on the pulley. Only the rest does, and we call it the gripping tension, T − T_c.',
        'Friction can give at most μ times the push. So the two end tensions can differ by at most that much.',
        'A common mistake: "The pulley pushes the belt with the whole tension." Part of the tension only carries the belt’s own mass round the curve. The pulley feels the gripping part.',
      ],
      equations: ['rim push on a piece covering the small angle dψ: dN = (T − T_c) dψ', 'at the point of slipping: dT = μ dN = μ (T − T_c) dψ'],
      example: `A piece covering ${PIECE_WIDTH_DEG}°, at ${PIECE_CENTRE_DEG}° round the wrap of the drive you know: the tensions at its ends are ${fig(piece.slackEndTensionN, 2)} N and ${fig(piece.tightEndTensionN, 2)} N, a difference of ${fig(piece.differenceN, 2)} N. The pulley pushes it with ${fig(piece.rimPushN, 2)} N, and friction can give ${fig(mu, 2)} × ${fig(piece.rimPushN, 2)} = ${fig(piece.frictionLimitN, 2)} N. So this piece is at its limit.`,
      check: {
        task: 'Which end of the small piece is pulled harder?',
        options: ['The end nearer the tight side', 'The end nearer the slack side', 'Both the same'], answer: 0,
        replies: [
          'Right. The tension grows from the slack end to the tight end.',
          'Friction adds to the tension as you go towards the tight side.',
          'Then friction would have nothing to do, and the belt could not pull.',
        ],
      },
    },
    {
      id: 'tight-side', title: 'Which side is tight', figure: 'drive',
      gist: 'The straight part of the belt running onto the driving pulley is the tight side.',
      body: [
        'The driving pulley drags the belt round with it. So the straight part of the belt running onto the driver is pulled hard: it is the tight side. The straight part running off the driver is the slack side. Reverse the motor, and the two swap over.',
      ],
      check: {
        task: 'Now the motor on the left of the drive turns clockwise. Which straight part is tight?',
        options: ['The upper part', 'The lower part', 'Both the same'], answer: 1,
        replies: [
          'With a clockwise driver the upper part runs off it, so it is now the slack side.',
          'Right. The lower part now runs onto the driver.',
          'Then the belt could not turn the machine. One side must pull harder.',
        ],
      },
    },
    {
      id: 'wrap', title: 'Wrap multiplies grip', figure: 'tension',
      gist: 'Each bit of wrap multiplies the gripping tension by the same factor. More wrap gives more grip.',
      body: [
        'Go round the wrap one small piece at a time. Each piece multiplies the gripping tension by the same factor. So the factors multiply, not add.',
        'At the point of slipping the two gripping tensions are in the ratio e^(μθ). The angle θ must be in radians. This largest possible ratio is called the limiting ratio.',
        'This is a limit, not a rule for every load. With a lighter load, friction supplies less, and the ratio is smaller.',
        'The same ratio also holds while a band slips steadily on a turning drum. The next topic uses this.',
        `A common mistake: "The tight side is always e^(μθ) times the slack side." Only at the point of slipping. Also, it is the gripping tensions that are in that ratio. Here the whole tensions are in the ratio ${ratio(T1 / T2)}, not ${ratio(L)}.`,
        'Can these two tensions happen? Work out the ratio of the gripping tensions, (T_1 − T_c)/(T_2 − T_c), and compare it with the limiting ratio.',
        'Below the limiting ratio: the belt holds. Equal to it: the belt is on the point of slipping. Above it: the pair is impossible. The belt would slip before those tensions could arise.',
        'A pair with T_2 at or below T_c and T_1 larger is impossible too.',
        `On the drive, T_c = ${force(tc)} N. With ${HOLDING_PAIR[0]} N and ${HOLDING_PAIR[1]} N: ${gripping(HOLDING_PAIR, holding.grippingRatio!)}, below ${ratio(L)}, so the belt holds. With ${IMPOSSIBLE_PAIR[0]} N and ${IMPOSSIBLE_PAIR[1]} N: ${gripping(IMPOSSIBLE_PAIR, impossible.grippingRatio!)}, above ${ratio(L)}, so the pair is impossible.`,
      ],
      equations: ['at the point of slipping: (T_1 − T_c)/(T_2 − T_c) = e^(μθ)', 'at the point of slipping, at an angle ψ from the slack end: T = T_c + (T_2 − T_c) e^(μψ)'],
      example: `The drive’s small pulley is wrapped ${wrap} and μ = ${fig(mu, 2)}. The limiting ratio of the gripping tensions is ${ratio(L)}. Half that wrap allows ${ratio(ratioAt(theta / 2))}, and twice that wrap would allow ${ratio(ratioAt(2 * theta))}.`,
      check: {
        task: 'You double the angle of wrap. What happens to the limiting ratio?',
        options: ['It doubles', 'It is squared', 'It does not change'], answer: 1,
        replies: [
          `The factors multiply. Doubling the wrap gives the factor twice: ${fig(L, 4)} × ${fig(L, 4)}.`,
          `Right. From ${ratio(L)} it becomes ${ratio(ratioAt(2 * theta))}, which is ${fig(L, 4)} × ${fig(L, 4)}.`,
          'More wrap means more pieces, and each one multiplies the grip.',
        ],
      },
    },
    {
      id: 'first-to-slip', title: 'Which pulley slips first', figure: 'wraps',
      gist: 'With the same friction on both pulleys, the pulley with the smaller angle of wrap slips first.',
      body: [
        'Both pulleys carry the same two tensions, the tight one and the slack one.',
        'With the same μ, each pulley can hold the ratio e^(μθ) with its own wrap.',
        'The pulley with less wrap can hold the smaller ratio. So it reaches its limit first. It decides how much the drive can carry.',
        'On an open drive that is the small pulley. On a crossed drive both wraps are equal.',
        'A common mistake: "The larger pulley decides when the belt slips." With the same friction on both, the wrap decides. On an open drive the larger pulley has more wrap, so it is the safer one.',
      ],
      equations: ['θ = the smaller of the two wraps'],
      example: `Open drive: the small pulley at ${wrap} holds ${ratio(L)}. The large pulley at ${degrees(PRESET.wrapDrivenRad!)}° could hold ${ratio(driven)}. The small one slips first. Crossed, both wraps are ${degrees(CROSSED_WRAP_RAD)}° and both can hold ${ratio(crossedHolds)}.`,
      check: {
        task: 'On the open drive, which pulley slips first?',
        options: ['The small pulley', 'The large pulley', 'Both together'], answer: 0,
        replies: [
          'Right. It has less wrap, so it holds the smaller ratio.',
          'The large pulley has more wrap and could hold a larger ratio.',
          'That happens only when the wraps are equal, as on a crossed drive.',
        ],
      },
    },
    {
      id: 'mass-and-initial-tension', title: 'The belt’s own mass and the initial tension', figure: 'split',
      gist: 'A moving belt needs some tension just to go round the pulley. It is set up with a tension in both sides before it is loaded.',
      body: [
        'A belt moving round a pulley must be pulled inwards to turn. This needs the tension T_c = m v², the centrifugal tension.',
        'That part does not press on the pulley. So only T − T_c grips.',
        'Before it is loaded, the belt is set up with the same tension T_0 in both sides.',
        'Under load, the tight side stretches and the slack side shortens. If the belt keeps its length, the tight side gains about what the slack side loses. So T_0 is about half way between them. This is approximate.',
        'The more initial tension, the more load the belt can carry before it slips. But the tight side also carries more, and it has a limit.',
        'A common mistake: "Tightening a belt raises its power without limit." The tight side would pass its limit.',
        'Another: "Centrifugal tension only pulls the belt off the pulley." It also uses part of the tension the belt is allowed to carry.',
        'The range of initial tension that works. Too little initial tension and the belt slips. Too much and the tight side passes its limit. For a load P at speed v, half the rim pull is P/(2v). If the least is more than the most, no initial tension works.',
        `For ${load} on the drive, P/(2v) = ${MORE_LOAD_W}/(2 × ${fig(v, 3)}) = ${force(halfPull)} N. Least: ${fig(tc, 2)} + ${fig(halfPull, 3)} × ${fig(L + 1, 4)}/${fig(L - 1, 4)} = ${force(range.leastInitialTensionN!)} N. Most: ${LIMIT_N} − ${force(halfPull)} = ${force(range.mostInitialTensionN!)} N.`,
      ],
      equations: [
        'T_c = m v²', 'T_0 = (T_1 + T_2)/2 (approximate)', 'P = (T_1 − T_2) v, where T_1 − T_2 is the rim pull',
        'least: T_0 = T_c + (P/(2v)) × (e^(μθ) + 1)/(e^(μθ) − 1)', 'most: T_0 = T_max − P/(2v)',
      ],
      example: `The drive’s belt has a mass of ${fig(PRESET.beltMassPerMetre, 2)} kg per metre and runs at ${speed(v)} m/s: T_c = ${force(tc)} N. At its limit the tight side is ${force(T1)} N and the slack side ${force(T2)} N. The difference, ${force(preset.rimPullN!)} N, times the speed gives ${kilowatts(preset.powerW!)} kW. The initial tension that goes with this is ${force(preset.initialTensionN!)} N. Leave out the belt’s mass and you would wrongly get ${kilowatts(preset.powerMassIgnoredW!)} kW.`,
      check: {
        task: 'A heavier belt has the same tension limit and runs at the same speed. Can it carry more or less power?',
        options: ['More', 'Less', 'The same'], answer: 1,
        replies: [
          'A heavier belt needs more centrifugal tension, which does not grip.',
          'Right. More of the allowed tension goes into carrying the belt itself.',
          'The mass changes T_c, and T_c is taken out of the gripping part.',
        ],
      },
    },
    {
      id: 'speed', title: 'Too fast is worse', figure: 'speed',
      gist: 'Power rises with speed at first, then falls. The belt’s own mass is the reason.',
      body: [
        `With the tight side at its limit, the power is the rim pull times the speed. Keeping it at the limit at every speed means setting the belt again each time: the initial tension is ${force(preset.initialTensionN!)} N at ${speed(v)} m/s and ${force(best.initialTensionN!)} N at ${speed(preset.bestSpeedMPerS!)} m/s.`,
        'A faster belt covers more distance each second, which helps. But T_c grows with the square of the speed, which takes away grip.',
        'At one speed the two balance and the power is greatest. There, T_c is exactly one third of the tension limit.',
        'Faster than that, the power falls. When T_c equals the whole limit, the belt can carry nothing.',
        'A common mistake: "A faster belt always carries more power." Only up to the best speed.',
      ],
      equations: ['P = (T_max − m v²)(1 − e^(−μθ)) v, with the tight side at T_max', 'most power: v = √(T_max/(3m))', 'no power: v = √(T_max/m)'],
      example: `The drive’s belt, its tight side kept at ${LIMIT_N} N: it carries the most, ${power(preset.bestPowerW!)}, at ${speed(preset.bestSpeedMPerS!)} m/s, where ${force(best.centrifugalTensionN)} N goes into carrying the belt. At ${speed(preset.noPowerSpeedMPerS!)} m/s it carries nothing.`,
      check: {
        task: `The same belt runs at ${FAST_M_PER_S} m/s instead of ${speed(preset.bestSpeedMPerS!)} m/s, set again so that its tight side is at the limit. What happens to the power it can carry?`,
        options: ['It rises', 'It falls', 'It stays the same'], answer: 1,
        replies: [
          'Past the best speed, the belt’s mass takes more than the extra speed gives.',
          `Right. It falls from ${power(preset.bestPowerW!)} to ${power(fast.powerW!)}.`,
          'The power changes with speed all the way; it has one highest point.',
        ],
      },
    },
    {
      id: 'v-belt', title: 'A V-belt grips harder', figure: 'vee',
      gist: 'A V-belt is wedged into its groove, so it behaves as if friction were much larger.',
      body: [
        'A V-belt sits in a V-shaped groove and touches only its two sides.',
        'Each side pushes on the belt at a slant. Only part of each push points outwards. So the two pushes must be larger than for a flat belt.',
        'Friction acts on both sides, and it grows with the pushes. The belt behaves as if μ were μ/sin β, where 2β is the angle of the groove.',
        'All the other formulas stay the same, with μ_e in place of μ.',
        'A common mistake: "Use the whole groove angle in μ/sin β." Use β, which is half the groove angle.',
      ],
      equations: ['μ_e = μ / sin β', 'at the point of slipping: (T_1 − T_c)/(T_2 − T_c) = e^(μ_e θ)'],
      example: `A groove of ${GROOVE_DEG}° turns μ = ${fig(mu, 2)} into ${ratio(vee.effectiveCoefficient)}. On the same wrap the ratio becomes ${ratio(vee.limitingRatio)} instead of ${ratio(L)}, and the same tension limit gives ${power(vee.powerW!)} instead of ${power(preset.powerW!)}. For ${load} the belt needs at least ${force(veeRange.leastInitialTensionN!)} N of initial tension, against ${force(range.leastInitialTensionN!)} N for the flat belt.`,
      check: {
        task: 'For the same load, which belt needs less initial tension?',
        options: ['The V-belt, because wedging gives more grip', 'The flat belt, because it covers more of the pulley', 'Both the same'], answer: 0,
        replies: [
          `Right. For ${load} the V-belt needs ${force(veeRange.leastInitialTensionN!)} N and the flat belt ${force(range.leastInitialTensionN!)} N.`,
          'Both have the same wrap here. The groove is what raises the grip.',
          'The effective coefficient is much larger for the V-belt, so it needs less.',
        ],
      },
    },
  ],
  recap: {
    ideas: [
      'Wrap multiplies grip: the ratio of the gripping tensions can reach the limiting ratio e^(μθ) and no further. That limit, not the motor, decides what the belt can carry.',
      'The belt pulls by the difference between its tight and slack sides. The tight side runs onto the driver.',
      'Only the gripping tension, T − T_c, presses the belt on the pulley.',
      'With the same friction on both pulleys, the one with the smaller wrap slips first.',
      'More initial tension carries more load, up to the tension limit.',
      'There is one speed of most power.',
      'A V-belt grips harder than a flat belt.',
    ],
    formulas: [
      ['Limiting ratio', '(T_1 − T_c)/(T_2 − T_c) = e^(μθ)', 'at the point of slipping only, or while slipping steadily; θ in rad; with the same μ on both pulleys the smaller wrap governs'],
      ['Centrifugal tension', 'T_c = m v²', 'm in kg/m'],
      ['V-belt', 'μ → μ / sin β', '2β the groove angle'],
      ['Power', 'P = (T_1 − T_2) v', 'any load'],
      ['Power at a limit', 'P = (T_max − m v²)(1 − e^(−μθ)) v', 'tight side at T_max'],
      ['Best and no-power speeds', 'v = √(T_max/(3m)); v = √(T_max/m)', 'tight side kept at T_max at every speed; exact for a perfectly flexible belt'],
      ['Initial tension', 'T_0 = (T_1 + T_2)/2', 'approximate: a belt that keeps its length'],
      ['Slip power at T_0', '2(T_0 − T_c)(e^(μθ) − 1)/(e^(μθ) + 1) × v', 'below it the belt holds'],
      ['Range of T_0 for a load', 'from T_c + (P/(2v)) × (e^(μθ) + 1)/(e^(μθ) − 1) up to T_max − P/(2v)', 'none when the least is more than the most'],
    ],
    mistakes: [
      { wrong: 'The tight side is always e^(μθ) times the slack side.', right: 'Only at the point of slipping, and for the gripping tensions.' },
      { wrong: 'A faster belt always carries more power.', right: 'Only up to the best speed.' },
      { wrong: 'Tightening a belt raises its power without limit.', right: 'The tight side must stay within its limit.' },
      { wrong: 'The larger pulley decides when the belt slips.', right: 'With the same friction on both pulleys, the smaller wrap decides.' },
      { wrong: 'Centrifugal tension only pulls the belt off the pulley.', right: 'It also uses part of the tension the belt is allowed to carry.' },
    ],
    limits: 'This topic treats a perfectly flexible belt with one coefficient of friction everywhere and a given tension limit. The initial tension rule is approximate. Nothing here covers creep, the belt’s strength, heat or life, or whether a drive is safe.',
    recall: [
      { objective: 'LO1', prompt: 'When do the gripping tensions have the ratio e^(μθ), and, with the same friction on both pulleys, which reaches it first?', answer: 'At the point of slipping (or while slipping steadily); the pulley with the smaller wrap.' },
      { objective: 'LO2', prompt: 'How do you find the number of belts?', answer: 'Find the power of one belt at its limit, divide the load by it and round up.' },
      { objective: 'LO3', prompt: 'Why is there a speed of most power?', answer: 'With the tight side kept at its limit, speed helps, but T_c = m v² takes more of the tension; the best speed puts T_c at a third of the limit.' },
      { objective: 'LO4', prompt: 'What does a V-groove do?', answer: 'It makes the belt behave as if μ were μ/sin β, with 2β the groove angle.' },
    ],
  },
};

/** The questions to think about before each idea, by concept id; never marked. The shared lesson shape has no place for them. */
export const predictions: Readonly<Record<string, string>> = {
  piece: 'Which end of the piece is pulled harder, the end nearer the tight side or the end nearer the slack side?',
  wrap: 'If you double the angle of wrap, does the ratio of the tensions double?',
  'first-to-slip': 'A small pulley and a large one share one belt, with the same friction on both. Which one will the belt slip on first?',
  'mass-and-initial-tension': 'At high speed, does a heavier belt grip better or worse?',
  speed: 'Does a belt always carry more if it runs faster?',
  'v-belt': 'For the same load, does a V-belt need more or less initial tension than a flat belt?',
};

/** The words of the topic: plain words, the engineering word and its unit. The shared lesson shape has no glossary yet. */
export const glossary: readonly (readonly [plain: string, word: string, unit: string])[] = [
  ['how much of the pulley the belt covers', 'angle of wrap, θ', '° or rad'],
  ['the straight part running onto the driver, pulled harder', 'tight side, tension T_1', 'N'],
  ['the straight part running off the driver', 'slack side, tension T_2', 'N'],
  ['the difference that turns the machine', 'rim pull, T_1 − T_2', 'N'],
  ['the tension that only keeps the moving belt on its curve', 'centrifugal tension, T_c', 'N'],
  ['the part of the tension that presses on the pulley', 'gripping tension, T − T_c', 'N'],
  ['the tension in both sides before any load', 'initial tension, T_0', 'N'],
  ['the largest ratio of gripping tensions the wrap can hold', 'limiting ratio, e^(μθ)', '—'],
  ['the belt sliding on the pulley', 'slip', '—'],
  ['the load at which sliding starts', 'slip power, P_s', 'W or kW'],
  ['the friction a belt in a groove behaves as if it had', 'effective coefficient, μ_e', '—'],
];

/** The topics before and after this one, by title. */
export const neighbours = {
  next: { title: 'Brakes and dynamometers', note: 'Which uses this ratio for a band brake. Coming soon.' },
  later: { title: 'Chain drives', note: 'Coming soon.' },
  back: [{ to: '/lab/F05/concepts', title: 'Belt geometry and speed ratio', note: 'For the wraps and the belt speed.' }],
} as const;

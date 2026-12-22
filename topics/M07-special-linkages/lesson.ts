// M07 reading text: Overview, Concepts and Recap. Preview only; draft wording newly written for this lesson, no faculty review.
// Every number in a sentence is computed from the model through content.ts (the toggle clamp) or from special.ts (Watt, steering)
// and checked by tests/content.test.ts against the independent reference.
// Movement only (chapter SSOT PV14): no sentence states or implies a force. The Watt and steering text is reading only, not marked,
// and has no approved source (OI-04); the steering length is the distance between the pivots (working decision C1-07, 22 December 2026, provisional).
import { f } from '../../src/shared/learning/authoring';
import { armRadius, cases, clampAt, clamps, windowOf } from './content';
import type { ClampKey } from './content';
import { steerFor, wattAt } from './special';
import { OVER } from './station';

const fail = (what: string): never => { throw new Error('M07 lesson: ' + what); };

/** What a clamp figure draws beside the links and pins: the angle β at B, the angle ζ at C, the in-line line through A and C, the jaw's arc, the side AC or the side DB. */
export type Mark = 'beta' | 'zeta' | 'line' | 'arc' | 'AC' | 'DB';
export interface FigureSpec { readonly clamp: ClampKey; readonly h: number; readonly marks: readonly Mark[] }

// ---- the numbers of the reading text: the Experiment's own clamp ----
const bench = clamps.bench, rw = cases['reading-windows'], rr = cases['reading-rate'], rl = cases['reading-line'], rp = cases['reading-past'];
const windows = rw.windows.map(([from, to]) => windowOf(rw.clamp, from, to));
const rates = rr.at.map((h) => clampAt(rr.clamp, h)), mid = rates[0]!;
const nearLine = clampAt(rl.clamp, rl.h), inLine = clampAt(rl.clamp, 0), past = clampAt(rp.clamp, rp.h);
/** The Experiment counts the handle from its stop, which is OVER degrees past the line. */
const onDial = (h: number) => h + OVER;
if (-rp.h !== OVER) fail('the reading text describes the stop of the Experiment');
if (!(windows[1]!.travel > windows[0]!.travel && windows[0]!.travel > windows[2]!.travel)) fail('the three windows are not in the order the text says');
if (!(mid.perDeg > rates[1]!.perDeg && rates[1]!.perDeg > rates[2]!.perDeg)) fail('the three rates are not in the order the text says');

// ---- the numbers of the reading-only text: Watt and steering (proposed sizes, OI-06) ----
export const WATT = { bar: 120, link: 50, near: 10, far: 20 } as const;
export const STEER = { pivots: 1.2, wheelbase: 2.7, inner: 35 } as const;
const wattUp = wattAt(WATT, WATT.near), wattDown = wattAt(WATT, -WATT.near), wattFar = wattAt(WATT, WATT.far), steer = steerFor(STEER.pivots, STEER.wheelbase, STEER.inner);
if (!wattUp || !wattDown || !wattFar || !steer) fail('the Watt or steering example has no solution');
/** Travel of P between the two ends of the near range, the most it strays inside that range (sampled every degree), and how far it strays at the far angle. */
export const wattNumbers = (() => {
  let stray = 0;
  for (let q = -WATT.near; q <= WATT.near; q++) stray = Math.max(stray, Math.abs(wattAt(WATT, q)!.stray));
  return { travel: wattUp!.along - wattDown!.along, stray, far: Math.abs(wattFar!.stray) };
})();
export const steerNumbers = steer!;

export const figures: Record<string, FigureSpec> = {
  parts: { clamp: 'bench', h: rr.at[0], marks: ['arc'] },
  rate: { clamp: 'bench', h: rr.at[0], marks: ['beta', 'zeta'] },
  dead: { clamp: 'bench', h: 0, marks: ['line'] },
  'M07-P013': { clamp: cases['M07-P013'].clamp, h: cases['M07-P013'].windows[0][0], marks: ['arc'] },
  'M07-P015': { clamp: cases['M07-P015'].clamp, h: cases['M07-P015'].at[0], marks: ['beta', 'zeta'] },
  'M07-P017': { clamp: cases['M07-P017'].clamp, h: cases['M07-P017'].h, marks: ['beta', 'AC'] },
  'M07-P019': { clamp: cases['M07-P019'].clamp, h: cases['M07-P019'].h, marks: ['DB'] },
};
/** The caption under the figure of a worked example, after "Worked example n". */
export const figureNote = 'as given, drawn to scale. The answers are left off the drawing.';

export const overview = {
  heading: 'Links laid out to do one special job',
  paragraphs: [
    'A hold-down clamp on a workshop bench swings a long way while it is open. Then, in the last part of the handle’s swing, its jaw creeps down the final few millimetres onto the work.',
    'No gear and no spring does this. Four parts joined by four pins do it by their layout alone. A linkage laid out for one particular behaviour like this is called a special linkage.',
    'In this topic you study one special linkage closely: the toggle clamp. You also read about two others, a linkage that guides a point along an almost straight line and the linkage that steers a car.',
  ],
  question: 'The handle is turned the same 10° at different places in its swing. Where does the jaw move most, and why does it almost stop at the end?',
  tryFirst: 'Hold one arm out with the elbow bent, then straighten it slowly. Watch how far your hand is from your shoulder. Over the last few degrees of straightening, does that distance still change much?',
  caption: `The toggle clamp of the experiment, seen from the side, with its handle raised ${onDial(rr.at[0])}° from the stop it rests on when closed. A and D are fixed pivots; B and C are the pins of the link.`,
  stage: onDial(rr.at[0]),
  prior: [
    { to: '/lab/M03/concepts', label: 'Four-bar chain', text: 'A toggle clamp is a four-bar chain: the base, the handle, the link and the clamp arm, joined by four pins.' },
    { to: '/lab/M02/experiment', label: 'Mobility', text: 'With the base held still the clamp has one freedom. Moving the handle moves everything else.' },
  ],
  maths: 'You will use the sine and the cosine of an angle, the cosine rule for a triangle, and the length of an arc: its radius times its angle in radians.',
} as const;

export const parts = {
  heading: 'The parts of a toggle clamp',
  text: 'A toggle clamp has four parts joined in a ring by four pins. That makes it a four-bar chain. With the base held still, the position of the handle decides the position of every other part.',
  list: [
    ['Base', 'It does not move. It carries the two fixed pivots: A for the handle and D for the clamp arm.'],
    ['Handle', 'It turns about A. Its short end, the handle crank AB, carries pin B.'],
    ['Link', 'It joins pin B on the handle to pin C on the clamp arm.'],
    ['Clamp arm', 'It turns about D. It carries pin C and, further out, the jaw J that comes down on the work.'],
  ],
  angle: `Pins A, B and C can come into one straight line. That is the toggle position. In the problems here the handle angle is measured back from it, towards open, so the toggle position is 0°. The experiment reads the same handle from its stop, which is ${OVER}° past that line, so its readings are ${OVER}° larger.`,
  caption: `The same clamp as a line drawing, with the handle ${rr.at[0]}° back from the toggle position. The dashed arc is the path of the jaw J about D.`,
} as const;

export const symbols: readonly (readonly [string, string, string])[] = [
  ['a', 'Handle crank: from the handle pivot A to pin B', 'mm'],
  ['b', 'Link: from pin B to pin C', 'mm'],
  ['r', 'From the arm pivot D to the link pin C', 'mm'],
  ['R', 'From the arm pivot D to the jaw J', 'mm'],
  ['t', 'Arm turn: how far the arm turns in the part of the swing you look at', 'degrees'],
  ['s', 'Jaw travel along its arc', 'mm'],
  ['β', 'Angle at pin B between the handle crank and the link', 'degrees'],
  ['ζ', 'Angle at pin C between the link and the line from C to D', 'degrees'],
  ['n', 'Arm degrees for each degree of handle', 'none'],
];

export interface Concept { readonly id: 'travel' | 'rate' | 'dead'; readonly title: string; readonly gist: string; readonly body: readonly string[]; readonly equation: string; readonly after: readonly string[]; readonly figure: keyof typeof figures; readonly caption: string; readonly slip: string; readonly ask: readonly [string, string] }
export const concepts: readonly Concept[] = [
  { id: 'travel', title: 'How far the jaw moves',
    gist: 'The jaw moves on a circle about D, so its travel is an arc: the radius times the arm turn in radians.',
    body: [
      'The jaw J is fixed to the clamp arm, and the arm turns about D. So the jaw can only move along a circle about D, of radius R.',
      'When the arm turns through t degrees, the jaw travels along an arc of that circle. Change the angle to radians, then multiply by the radius.',
    ],
    equation: 's = R × t × π ÷ 180',
    after: [
      `In the experiment’s clamp the jaw is ${bench.jaw} mm from D. Lower its handle through 10° at three places. The jaw moves ${f(windows[0]!.travel, 1)} mm at the opening end, ${f(windows[1]!.travel, 1)} mm in mid-swing and ${f(windows[2]!.travel, 1)} mm in the last 10° before the line.`,
      'So the same turn of the handle does not give the same movement of the jaw. The jaw moves most in mid-swing and least just before the links come into line.',
    ],
    figure: 'parts',
    caption: parts.caption,
    slip: 'Equal turns of the handle do not give equal movements of the jaw.',
    ask: ['Before you look: the jaw is refitted further out along the arm. Does the arm turn more for the same handle movement?', 'No. The links between A, B, C and D are unchanged, so the arm turns exactly as before. The jaw is further from D, so its arc is longer.'] },
  { id: 'rate', title: 'How closely the jaw follows the handle',
    gist: 'For each degree of handle the arm turns a sin β ÷ (r sin ζ) degrees.',
    body: [
      'Pin B moves at right angles to the handle crank AB. Only the part of that movement that lies along the link is passed on to pin C. For each radian of handle that part is a sin β.',
      'Pin C moves at right angles to the line DC. The link is rigid, so C must move the same distance along the link. For each radian of arm that distance is r sin ζ.',
      'Setting the two equal gives n, the arm turn for each degree of handle. The jaw is R from D, so n also gives the jaw movement for each degree of handle.',
    ],
    equation: 'n = a sin β ÷ (r sin ζ)        jaw movement for each degree = R × n × π ÷ 180',
    after: [
      `The jaw movement for each degree of handle is called the rate here. It changes through the swing. In the experiment’s clamp the jaw moves ${f(rates[1]!.perDeg, 2)} mm for each degree of handle at ${rr.at[1]}° back, ${f(mid.perDeg, 2)} mm at ${rr.at[0]}° back and ${f(rates[2]!.perDeg, 2)} mm at ${rr.at[2]}° back.`,
      'The rate tells you about a small movement at one position. Over a large part of the swing, use the arm readings and the arc instead.',
    ],
    figure: 'rate',
    caption: `Here the handle is ${rr.at[0]}° back from the line, with a = ${bench.a} mm and r = ${f(armRadius('bench'), 1)} mm. β = ${f(mid.beta, 1)}° and ζ = ${f(mid.zeta, 1)}°, so the arm turns ${f(mid.n, 2)} degrees and the jaw moves ${f(mid.perDeg, 2)} mm for each degree of handle.`,
    slip: 'β is at pin B and belongs with the crank length a. ζ is at pin C and belongs with r. Do not swap them.',
    ask: ['Before you look: what is n when β is exactly 180°?', 'Zero, because sin 180° is zero. For that instant the arm does not turn at all.'] },
  { id: 'dead', title: 'The toggle position',
    gist: 'When A, B and C lie in one straight line the arm stops for an instant. That is the toggle position.',
    body: [
      'Lower the handle and pin B swings round A until A, B and C lie in one straight line, with B between A and C. Pin C is then as far from A as it can ever be.',
      'At that instant pin B is moving at right angles to the link, so none of its movement lies along the link. The arm stops, although the handle is still turning. Some books call this position a dead centre.',
      `Just before the line the distance from A to C hardly changes. In the experiment’s clamp, with the handle ${rl.h}° back, pin B has moved ${f(nearLine.swing, 2)} mm along its circle, yet AC is only ${f(inLine.AC - nearLine.AC, 2)} mm short of its in-line length. That is why the jaw barely moves there.`,
    ],
    equation: 'AC = a + b        β = 180°        n = 0',
    after: [
      `A clamp is usually built so that its handle goes a few degrees past the line and rests on a stop. Past the line the arm turns back. On the experiment’s clamp the stop is ${OVER}° past the line, and the jaw is then ${f(past.s, 1)} mm back up its arc.`,
      'This lesson is about movement only. It does not work out how hard the jaw presses or how firmly the clamp holds.',
    ],
    figure: 'dead',
    caption: `The toggle position of the experiment’s clamp. A, B and C are in one line, and AC = ${bench.a} + ${bench.b} = ${f(inLine.AC, 0)} mm.`,
    slip: 'The arm does not stand still all the way to the line. It stops only at the one instant when the links are in line.',
    ask: [`Before you look: the handle goes ${OVER}° past the line onto its stop. Is the jaw lower than it was with the links in line?`, `No. The jaw is lowest with the links in line. Past the line the arm turns back, and the jaw is ${f(past.s, 1)} mm back up its arc.`] },
];

export const limits = 'The parts are ideal and rigid, and the pins turn without friction or play. The model gives positions and movements only: no forces, no speeds and no wear. The sizes are teaching values, not the sizes of a real clamp.';

export const others = {
  heading: 'Two more special linkages',
  note: 'This part is for reading only. These two linkages are not in the experiment and not in the questions. They show the same idea at work: the layout of the links decides the motion.',
  watt: {
    title: 'A point that moves in an almost straight line',
    text: [
      'Watt’s linkage has two equal bars that turn about fixed pivots on opposite sides. A short link joins their free ends. Mark the middle point P of the short link.',
      'As the bars swing, P traces a curve. Near the middle of the swing that curve is very nearly a straight line, although no part of the linkage slides in a straight guide.',
      `With bars of ${WATT.bar} mm and a short link of ${WATT.link} mm, P travels ${f(wattNumbers.travel, 1)} mm while the bars swing ${WATT.near}° each way. In that range it stays within ${f(Math.ceil(wattNumbers.stray * 100) / 100, 2)} mm of a straight line. Swing the bars to ${WATT.far}° and P is up to ${f(wattNumbers.far, 2)} mm off the line.`,
      'So the straight line is approximate, and it holds only over a short range. Linkages that give an exact straight line exist, such as the Peaucellier–Lipkin linkage, but they need more links and are not covered here.',
    ],
    caption: `Watt’s linkage with bars of ${WATT.bar} mm and a short link of ${WATT.link} mm. The dashed curve is the path of P. The thin upright line is the straight line it nearly follows.`,
  },
  steering: {
    title: 'Steering a car round a corner',
    text: [
      'In a turn the inner front wheel runs round a smaller circle than the outer one. For every wheel to roll without scrubbing sideways, the lines of all the wheel axles must meet at one point, the turn centre. The rear wheels do not steer, so that point lies on the line of the rear axle.',
      'So the inner wheel must be steered through a larger angle than the outer wheel. The condition is cot(outer) − cot(inner) = w ÷ L. Here w is the distance between the two front-wheel pivots and L is the wheelbase.',
      `With pivots ${f(STEER.pivots, 1)} m apart and a wheelbase of ${f(STEER.wheelbase, 1)} m, an inner wheel steered ${STEER.inner}° needs the outer wheel at ${f(steerNumbers.outer, 1)}°. The turn centre is then ${f(steerNumbers.centre, 2)} m to the side of the inner pivot. If both wheels were steered ${STEER.inner}°, their axle lines would be parallel and would never meet.`,
      'A real steering linkage only comes close to this condition. Some books use the track width, from wheel to wheel, for w. The two lengths are equal only if each pivot stands at the centre of its wheel.',
    ],
    caption: `A car seen from above, turning left. The lines of the two front axles meet the line of the rear axle at one point. Inner wheel ${STEER.inner}°, outer wheel ${f(steerNumbers.outer, 1)}°.`,
  },
} as const;

const rt = cases['recap-transfer'], near = windowOf(rt.clamp, rt.window[0], rt.window[1]), far = windowOf(rt.clamp, rt.window[0], rt.window[1], rt.far);
if (Math.abs(near.turn - far.turn) > 1e-9) fail('moving the jaw changed the arm turn');
export const recap = {
  ideas: [
    'A special linkage is laid out so that its geometry alone gives one wanted behaviour.',
    'A toggle clamp is a four-bar chain. Its jaw moves on a circle about the arm pivot, so jaw travel is an arc: radius times arm turn in radians.',
    'Equal turns of the handle do not move the jaw equally. In the clamps of this lesson the jaw moves most in mid-swing and least as the links come into line.',
    'In the toggle position A, B and C are in one line. The arm stops for an instant, and past the line it turns back.',
  ],
  table: [
    ['Jaw travel', 's = R × t × π ÷ 180', 't is the arm turn in degrees within the part of the swing.'],
    ['Arm turn for each degree of handle', 'n = a sin β ÷ (r sin ζ)', 'β at pin B, ζ at pin C. For one position only.'],
    ['Jaw movement for each degree of handle', 'R × n × π ÷ 180', 'A rate of movement with position, not a speed and not a force.'],
    ['Toggle position', 'AC = a + b, β = 180°, n = 0', 'A, B and C in one line. The jaw is at its lowest point.'],
    ['Distance from A to C out of line', 'AC² = a² + b² − 2ab cos β', 'The cosine rule in triangle A, B, C.'],
  ],
  recall: [
    { objective: 'LO1', prompt: 'In the clamps of this lesson, where in the swing does the same turn of the handle move the jaw most?', answer: 'In mid-swing. The jaw moves less at the opening end and least in the last few degrees before the links come into line.' },
    { objective: 'LO2', prompt: 'Which three points are in one line in the toggle position, and what does the arm do there?', answer: 'The handle pivot A, pin B and pin C. Pin B then moves at right angles to the link, so the arm stops for an instant.' },
    { objective: 'LO2', prompt: 'Why does the jaw barely move just before the toggle position?', answer: 'Pin B moves almost at right angles to the link, so the distance from A to C hardly changes. Where C sits depends on that distance.' },
  ],
  glossary: [
    ['Special linkage', 'A linkage laid out so that its geometry gives one particular motion.'],
    ['Toggle clamp', 'A hand clamp whose handle, link and arm come into line as it closes.'],
    ['Toggle position', 'The position where the handle crank and the link lie in one straight line, so that the arm stops for an instant. Some books call it a dead centre.'],
    ['Arc', 'A part of a circle. Its length is the radius times the angle in radians.'],
    ['Wheelbase', 'The distance from the front axle of a vehicle to its rear axle.'],
  ],
  // Every other section of the next topic is still a draft notice at this base, so the link goes to the one section it serves.
  next: { to: '/lab/M08/experiment', label: 'Next topic: Mechanism synthesis (experiment)' },
  transfer: [
    `A clamp’s arm turns ${f(near.turn, 2)}° while its handle goes from ${rt.window[0]}° to ${rt.window[1]}° back from the line. Its jaw is ${clamps[rt.clamp].jaw} mm from the arm pivot. A user wants more jaw travel in that part of the swing and refits the jaw ${rt.far} mm from the pivot. What changes?`,
    `Only the radius of the jaw’s arc. The arm still turns ${f(far.turn, 2)}°, so the jaw travel grows from ${f(near.travel, 1)} mm to ${f(far.travel, 1)} mm.`,
  ],
} as const;

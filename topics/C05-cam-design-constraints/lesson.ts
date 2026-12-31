// C05 reading content: Overview, Concepts and Recap, with the words of draft/content.md. Numbers come from the models through view.ts and
// content.ts and are checked against draft/fixtures.json. Wording is draft and has had no faculty review.
import type { LessonData } from '../../src/shared/gears/lesson';
import { once, SEARCHES, values } from './content';
import type { SearchKey } from './content';
import { camOf, fig, mm, START } from './view';

const limit = `${START.limitDeg}°`;
/** What stands where a searched value will go. */
export const WORKING = 'Working this out…';
const d1 = (x: number) => fig(x, 1) + '°', m2 = (x: number) => fig(x, 2) + ' mm', f2 = (x: number) => fig(x, 2), a1 = (x: number) => fig(x, x < 10 ? 2 : 1);
/** The words for each figure: a caption where the drawing has one, and the text that a screen reader hears. */
export const FIGURES = {
  overview: { title: 'A cam and its pressure angle over one turn', get caption() { return `The quicker return pushes the follower sideways harder. Is ${d1(values.P.fall)} too much?`; },
    text: `A cam and a graph whose second hump reaches above a dashed line marked ${limit}.` },
  'limit-plot': { title: 'The pressure angle and the limit line', caption: `The line marked ${limit} is a guide figure.`, text: 'A graph with two humps, the second above the line.' },
  changes: { title: 'Four changes', caption: 'Base circle, follower line, return angle and roller, each bringing the return to the line.',
    text: 'Four graphs, each with the return hump brought down to the limit line.' },
  bend: { title: 'The circle fitted to the tightest bend', get caption() { return `At the start of the return the radius is ${m2(values.S.tight)}.`; }, text: 'A curve with a small circle fitted to its sharpest bend.' },
  undercut: { title: 'A cam that cannot be cut', caption: 'The dotted stretch is labelled “cannot be cut”.', text: 'An outline that crosses itself at the tip.' },
  'least-base': { title: 'Two least base circles', caption: 'One bar for each rule, on one scale.', text: 'A short bar for undercutting and a long bar for the pressure angle.' },
  laws: { title: 'The acceleration of three laws', caption: 'Simple harmonic, cycloidal and the 3-4-5 polynomial.', text: 'Three acceleration graphs; one jumps at its ends and two start and end at zero.' },
} as const;
export type FigureKey = keyof typeof FIGURES;

/** What a student can do at the end, in plain words. */
export const GOALS = [
  'Judge a cam against a largest pressure angle and bring it under by changing the base circle, the offset, a stroke angle or the roller.',
  'Say when a roller or flat face cannot follow a cam.',
  'Find the least base circle that meets both the angle and the undercut rule.',
  'Compare motion laws and say what a smoother one costs.',
] as const;

// The seven concepts carry most of the lesson's numbers, several of them from searches. Each concept's title and gist need none of them;
// the rest is written when the Concepts page asks, and waits for the searches it prints.
type Concept = LessonData['concepts'][number];
const concept = (head: Pick<Concept, 'id' | 'title' | 'gist' | 'figure'>, needs: readonly SearchKey[], write: () => Omit<Concept, 'id' | 'title' | 'gist' | 'figure'>) =>
  ({ head, needs, written: once((): Concept => ({ ...head, ...write() })) });
/** The two circles of the first cam that the bend concept compares the tip with, in millimetres. */
const circles = () => { const prime = Number(mm(camOf(START).primeRadius).toFixed(9)); return { prime, atTop: prime + START.liftMm }; };
const CONCEPTS = [
  concept({ id: 'limit', title: 'A limit on the push', gist: 'The more the push leans, the harder it presses the follower sideways.', figure: 'limit-plot' }, [], () => {
    const { P } = values;
    return {
      body: [`The cam pushes the follower along the common normal, the line at right angles to both surfaces where they touch. The pressure angle is how far that push leans from the follower’s path. Designers keep the largest value under a limit; this lab uses ${limit} for a sliding follower as a guide figure. On the first cam of this topic, the rise reaches ${d1(P.rise)} and the return ${d1(P.fall)}.`],
      check: { task: 'Which stroke is over the line?', options: ['The return.', 'The rise.'], answer: 0, replies: [`Right: ${d1(P.fall)}.`, `The rise reaches ${d1(P.rise)}.`] }
    };
  }),
  concept({ id: 'changes', title: 'Five changes and their costs', gist: 'Every change that helps costs something.', figure: 'changes' }, ['base', 'offset', 'return', 'roller'], () => {
    const { P, least, baseSizeChange, offsetCosts, strokeCosts } = values;
    return {
      body: [`A larger base circle, a follower line moved to one side, a longer stroke, a larger roller or another law each change the largest angle. The costs are a larger cam, a worse other stroke, less dwell, less cam left under the roller, or a larger peak acceleration. With a swinging follower whose pivot stays where it is, a larger base circle can make the angle worse.`],
      example: `On the first cam, a base circle of ${fig(least.base, 1)} mm (${fig(baseSizeChange, 1)} mm more), or the line ${m2(Math.abs(least.offset))} to the left (the rise then ${d1(offsetCosts.rise)}), or a return over ${d1(least.back)} (bottom dwell ${d1(strokeCosts.bottom)}), or a roller of ${fig(least.roller, 1)} mm each bring the return to ${limit}.`,
      check: { task: 'Moving the line to the left lowers the return. What does it do to the rise?', options: ['Raises it.', 'Lowers it.'], answer: 0,
        replies: [`Right: from ${d1(P.rise)} to ${d1(offsetCosts.rise)}.`, 'One stroke gains and the other loses.'] }
    };
  }),
  concept({ id: 'bend', title: 'How tightly the pitch curve bends', gist: 'At every point a curve has a best-fitting circle.', figure: 'bend' }, [], () => {
    const { S } = values, { prime, atTop } = circles();
    return {
      body: ['The radius of that circle is the radius of curvature. Where the pitch curve bulges outward we call it convex. At the tip of an in-line cam, where the speed of the follower is zero and the follower is at its highest, ρ = r²/(r − s″), where r = Rp + h.',
        'For a sliding follower, κ = [r(r − s″) + (s′ − e)(2s′ − e)] / [r² + (s′ − e)²]^(3/2), with r = d + s and d the height of the roller’s centre at the lowest position.'],
      equations: ['ρ = r²/(r − s″) at the tip'],
      example: `On the first cam, ρ = ${m2(S.tight)} at the start of the return.`,
      check: { task: 'On the first cam of this topic, is the tightest bend on a dwell?', options: ['No.', 'Yes.'], answer: 0,
        replies: [`Right. On a dwell the radius is the distance from the centre, ${prime} mm or ${atTop} mm here; at the start of the return it is only ${m2(S.tight)}.`, `On a dwell the pitch curve is a circle about the cam centre, ${prime} mm or ${atTop} mm in radius here; the tip bends more tightly.`] }
    };
  }),
  concept({ id: 'undercut', title: 'When a roller cannot follow', gist: 'The cam is the pitch curve moved in by the roller radius.', figure: 'undercut' }, ['pointed'], () => {
    const { S, returns, rollers, flat, pointed } = values, sharp = returns.find((r) => r.returnDeg === 30)!, thirty = rollers.find((r) => r.rollerMm === 30)!;
    return {
      body: ['Where the pitch curve’s convex radius is less than the roller’s, the cam would have to turn back on itself: it is undercut and cannot be cut. Where they are equal, it comes to a point. A larger roller on the same base circle raises the pitch curve’s radius but leaves less for the cam. A flat face needs Rb + s + s″ to stay positive.'],
      example: `On the first cam, ${f2(S.tight)} − ${START.rollerMm} = ${m2(S.camLeft)} is left; a ${sharp.returnDeg}° return leaves ${m2(sharp.camLeft)}, so it is undercut (it comes to a point at ${d1(pointed)}); a flat face would need a base circle larger than ${fig(flat.mustExceed, 0)} mm.`,
      check: { task: 'With a 30 mm roller on the first cam, what is left for the cam?', options: [`${m2(thirty.camLeft)}.`, `${m2(S.camLeft)}.`, `${fig(thirty.tight, 1)} mm.`], answer: 0,
        replies: ['Right.', `That is with a ${START.rollerMm} mm roller.`, 'That is the pitch radius; take off the roller.'] }
    };
  }),
  concept({ id: 'least-base', title: 'The least base circle', gist: 'Each rule needs a base circle of at least some size: take the larger.', figure: 'least-base' }, ['sharp-base'], () => {
    const { B5 } = values;
    return {
      body: ['The lab tries every millimetre of base circle in a range and finds where the rule changes from failing to passing, then narrows it down.'],
      example: `For a 30° return on the first cam: ${m2(B5.noUndercut)} for no undercutting and ${m2(B5.forLimit)} to keep the angle at ${limit}. The pressure angle governs.`,
      check: { task: 'Which rule needs the larger cam here?', options: ['The pressure angle.', 'Undercutting.'], answer: 0, replies: [`Right: ${m2(B5.forLimit)} against ${m2(B5.noUndercut)}.`, `Undercutting needs only ${m2(B5.noUndercut)}.`] }
    };
  }),
  concept({ id: 'laws', title: 'What a smoother law costs', gist: 'No step in acceleration, but a higher peak.', figure: 'laws' }, [], () => {
    const { L } = values;
    return {
      body: ['Simple harmonic motion has a step in acceleration where it meets a dwell, so its jerk is not finite there. Cycloidal and the 3-4-5 polynomial have no step, but their peak velocity and acceleration are higher, so the push leans more.'],
      example: `On a ${START.liftMm} mm rise in 0.100 s: simple harmonic ${a1(L.shm.acceleration)} m/s² and ${d1(L.shm.pressureAngle)}; cycloidal ${a1(L.cyc.acceleration)} m/s² and ${d1(L.cyc.pressureAngle)}; 3-4-5 ${a1(L.p345.acceleration)} m/s² and ${d1(L.p345.pressureAngle)}.`,
      check: { task: 'Which law has no step and the smaller peak acceleration?', options: ['3-4-5 polynomial.', 'Cycloidal.'], answer: 0,
        replies: [`Right: ${a1(L.p345.acceleration)} against ${a1(L.cyc.acceleration)} m/s².`, `Cycloidal peaks at ${a1(L.cyc.acceleration)} m/s².`] }
    };
  }),
  concept({ id: 'limits', title: 'What this lab leaves out', gist: 'The shape and motion of perfect parts that always touch.' }, [], () => ({
      body: ['Nothing here shows forces, springs, wear or how the cam is cut.']
  })),
];
/** Every concept, each as far as the searches that are in allow: `searching` names those still to run for it. */
export const conceptsSoFar = (): readonly { readonly concept: Concept; readonly searching: readonly SearchKey[] }[] => CONCEPTS.map((c) => {
  const searching = c.needs.filter((k) => !SEARCHES[k].done());
  return { concept: searching.length ? { ...c.head, body: [WORKING] } : c.written(), searching };
});

// Everything on the reading pages but the concepts, none of which needs a search.
const PAGE: Omit<LessonData, 'concepts'> = {
  topicId: 'C05',
  overview: {
    question: 'The return must now be done in 60° of cam turn instead of 90°. The drawing can still be made. Will the cam still work?',
    paragraphs: ['A cam that must give the same lift in less time pushes harder sideways on the follower and bends round more tightly at its tip.'],
    guess: 'If the cam will not work as it is, what would you change first?',
    guessNote: 'Write your guess down. The experiment will show you.',
    figure: 'overview', figureTitle: FIGURES.overview.title,
    prior: [
      { to: '/lab/C02/concepts', label: 'Follower motion laws', text: 'You chose how a follower moves; here you weigh what each choice costs.' },
      { to: '/lab/C03/concepts', label: 'Translating cam profiles', text: 'You drew cams with sliding followers and found their pressure angle.' },
      { to: '/lab/C04/concepts', label: 'Oscillating roller cam', text: 'You did the same for a swinging follower. Here you judge a cam, and change it until it works.' },
    ],
  },
  scope: 'The parts are perfect and always touch. Nothing here shows forces, springs, wear or how the cam is cut. The 30° figure for a sliding follower is a guide figure. Draft content, faculty review pending.',
  symbols: [
    ['θ', 'Cam angle from the start of the rise', 'degrees'], ['Rb, Rr, Rp', 'Base circle, roller and prime circle radius; Rp = Rb + Rr', 'mm'], ['s, s′, s″', 'Follower displacement and its first and second derivative with respect to cam angle; a radian is a pure number, so working lines give s″ in mm', 'mm, mm/rad, mm/rad²'],
    ['d', 'Height of the roller’s centre at its lowest position', 'mm'], ['r', 'Distance of the roller’s centre from the cam centre', 'mm'], ['h', 'Lift', 'mm'], ['β', 'Angle of the stroke', 'degrees'], ['φ', 'Pressure angle', 'degrees'], ['ρ', 'Radius of curvature of the pitch curve where it is convex', 'mm'], ['κ', 'Curvature, 1/ρ', '1/mm'], ['e', 'Offset of the follower line', 'mm'],
  ],
  recap: {
    ideas: ['Three numbers judge a cam: the largest pressure angle of each stroke, the smallest radius left for the cam, and the steps in acceleration.',
      'A cam that can be drawn is not always a cam that can work.'],
    formulas: [
      ['Tip of an in-line cam', 'ρ = r²/(r − s″), r = Rp + h', 'where the follower is highest and still'],
      ['Undercutting', 'pitch curve’s convex radius < Rr', 'equal: the cam comes to a point'],
      ['Flat face', 'Rb + s + s″ > 0', 'at every cam angle'],
      ['Least base circle', 'take the larger of the two rules', 'round up to a whole millimetre'],
      ['Changes', 'base circle, offset, longer stroke, roller, smoother law', 'each has its cost'],
    ],
    mistakes: [
      { wrong: 'Any displacement diagram can be made into a cam.', right: 'Not every displacement diagram can be made into a cam.' },
      { wrong: 'A bigger roller is always safer.', right: 'A bigger roller is not always safer.' },
      { wrong: 'A smoother law is better in every way.', right: 'A smoother law is not better in every way.' },
      { wrong: 'An offset lowers the pressure angle.', right: 'An offset lowers one stroke and raises the other.' },
      { wrong: 'A flat face has no pressure angle, so it has no limit.', right: 'A flat face has no pressure angle but it still has a limit.' },
      { wrong: 'A larger base circle always lowers the angle.', right: 'A larger base circle does not always lower the angle of a swinging follower.' },
      { wrong: 'The tightest bend is always at the tip.', right: 'The tightest bend is not always at the tip.' },
    ],
    limits: `Perfect parts, always in contact; the ${limit} figure is a guide; one change at a time. This ends the cam topics.`,
    recall: [
      { objective: 'LO1', prompt: 'Name two changes that lower the return, and what each costs.', answer: 'For example a larger base circle, which makes the cam larger, or a longer return, which leaves less dwell.' },
      { objective: 'LO2', prompt: 'When is a roller cam undercut?', answer: 'Where the pitch curve’s convex radius is less than the roller radius.' },
      { objective: 'LO3', prompt: 'Two rules give two least base circles. Which do you use?', answer: 'The larger, rounded up to a whole millimetre.' },
      { objective: 'LO4', prompt: 'What does a law with no step in acceleration cost?', answer: 'A higher peak velocity and acceleration, so the push leans more.' },
    ],
  },
};

export const lesson: LessonData = { ...PAGE, get concepts() { return CONCEPTS.map((c) => c.written()); } };
/** The reading pages with the concepts given, for the Concepts page while searches are still to come. */
export const lessonWith = (concepts: LessonData['concepts']): LessonData => ({ ...PAGE, concepts });

/** Plain word first, then the term. */
export const GLOSSARY: readonly (readonly [string, string])[] = [
  ['wait', 'dwell'], ['angle of the push', 'pressure angle'], ['the cam turning back on itself', 'undercutting'], ['radius of the best-fitting circle', 'radius of curvature'],
];

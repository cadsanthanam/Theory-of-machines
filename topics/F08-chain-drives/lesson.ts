// F08 reading text: Overview, Concepts (one quick check each), Recap and the figure captions with their text alternatives.
// The wording is the audited lesson manuscript (draft/content.md); the options and replies of the quick checks are written from the
// manuscript's concepts, whose prompts it gives without options. The numbers come from model.ts, with a few simple figures worked out
// here on its values (a half angle, the circumference, z × p, the touching and nearest-even cases); tests/content.test.ts compares each
// with draft/fixtures.json. Wording is draft and has had no faculty review.
import type { LessonData } from '../../src/shared/gears/lesson';
import { CASES, FIGURE_CASES } from './content';
import { PLOT_AXIS_WORDS, centresCase, dataOf, driveCase, fig, mm, numberOf, percentNumber, pinWords, pitchText, poseOf, speedNumber, trimmed } from './view';

const c = CASES.P001, preset = driveCase(c), d = dataOf(preset);
const length = dataOf(centresCase(CASES.P002.centreMm, c));
const handover = poseOf(preset, 0);
const z = c.z1, p = c.pitchMm;
const n = (x: number, decimals: number): string => fig(x, decimals);
const d1 = n(mm(d.pitchDiameterM[0]), 1), d2 = n(mm(d.pitchDiameterM[1]), 1);
const vmax = speedNumber(d.chainSpeedMaxMPerS), vmin = speedNumber(d.chainSpeedMinMPerS), vmean = speedNumber(d.chainSpeedMeanMPerS);
const rise = n(mm(d.strandRiseM), 2), rate = trimmed(d.rippleRateHz, 1), n2 = n(Math.abs((d.drivenSpeedRadS * 30) / Math.PI), 1);
const halfTooth = n((180 * Math.abs(handover.psiRad)) / Math.PI, 1);
const rippleOf = (z1: number, pitchMm: number = p): string => percentNumber(dataOf(driveCase({ z1, pitchMm })).rippleShare);
const doubled = dataOf(driveCase({ pitchMm: 2 * p }));
const pitches = numberOf(length.pitchesShortFormula), links = numberOf(length.linksChosen), apart = n(mm(numberOf(length.centreDistanceForLinksM)), 1);
/** The nearest even number of links, which some books take instead of rounding up. */
const nearest = 2 * Math.round(pitches / 2);
const nearestApart = n(mm(numberOf(dataOf({ ...driveCase(c), lengthMode: 'given-links', links: nearest }).centreDistanceForLinksM)), 1);
const touching = mm(numberOf(length.touchingCentreDistanceM)), touchingPitches = numberOf(length.touchingPitches);
const tooShort = 2 * Math.floor(touchingPitches / 2);
const circumference = Math.PI * mm(d.pitchDiameterM[0]);

export interface FigureText { readonly title: string; readonly text: string }
const teethOf = (key: keyof typeof FIGURE_CASES) => FIGURE_CASES[key]!.input;
const f1 = teethOf('p001Drive'), f2 = teethOf('p002Drive'), f3 = teethOf('p003Drive'), f101 = teethOf('p101Drive'), c5 = CASES.P005;
const rpmIn = (radPerS: number): string => trimmed(Math.abs((radPerS * 30) / Math.PI), 1);
const pinAtTop = pinWords(0, 'ccw');

/** Captions and text alternatives. The drawings themselves are made on screen from the data in view.ts and content.ts. */
export const FIGURES: Readonly<Record<string, FigureText>> = {
  drive: { title: 'A chain drive', text: 'A chain drive. A small driving sprocket and a larger driven sprocket are joined by a chain. Both turn counter-clockwise. The straight parts of the chain between them are not drawn, and the teeth are a sketch.' },
  pins: { title: 'The pins on a sprocket', text: `A sprocket with ${z} pins at the corners of a polygon. Each straight side of the polygon is one pitch p long, and one side is marked p. An arc over the same two pins is crossed out: the pitch is not measured along the circle. The pitch circle passes through all the pin centres. A right-angled triangle with half a side shows one radius R and the half angle 180°/z. The teeth are a sketch.` },
  counted: { title: 'Two sprockets, counted', text: `The driver with ${c.z1} teeth and the driven sprocket with ${c.z2} teeth. Both turn counter-clockwise. The distance between their centres is marked C. Each sprocket is then drawn again alone with its teeth numbered, the driver from 1 to ${c.z1} and the driven sprocket from 1 to ${c.z2}.` },
  carrying: { title: 'The carrying pin at two places', text: `With the driver turning counter-clockwise, the carrying pin is first ${halfTooth}° before the top: its velocity is tilted, and only ${vmin} m/s of it moves the chain. Half a tooth later it is ${pinAtTop} of the sprocket: it moves level, and the chain moves at ${vmax} m/s.` },
  rippling: { title: 'The carrying pin and the speed over three teeth', text: `The carrying pin half a tooth before the top of the sprocket and then ${pinAtTop}, with the speed of the chain under them over three teeth. The speed dips once for every tooth, from ${vmax} m/s to ${vmin} m/s. ${PLOT_AXIS_WORDS}.` },
  three: { title: 'Three sprockets, three traces', text: `Sprockets of 9, ${z} and 25 teeth at the same pitch, side by side. Under them, the speed of the chain over three teeth, for sprockets of 9, ${z} and 25 teeth. It dips by ${rippleOf(9)} % with 9 teeth, ${rippleOf(z)} % with ${z} and ${rippleOf(25)} % with 25.` },
  whole: { title: 'The whole chain', text: `A chain of ${links} links goes round the ${c.z1}-tooth driver and the ${c.z2}-tooth driven sprocket, whose shaft centres are ${apart} mm apart. The links on the sprockets are drawn; the straight parts between them are not.` },
  p001Drive: { title: 'The drive of Worked example 1', text: `A ${f1.driverTeeth}-tooth driver turning counter-clockwise at ${rpmIn(f1.driverSpeedRadS)} rev/min drives a ${f1.drivenTeeth}-tooth sprocket by a chain of ${pitchText(f1.pitchM)} pitch. The pitch and the driver speed are written on the drawing, and the pin at the top of the driver, which carries the chain, has a level arrow for its velocity.` },
  p002Drive: { title: 'The drive of Worked example 2', text: `A chain goes round a ${f2.driverTeeth}-tooth driver and a ${f2.drivenTeeth}-tooth driven sprocket. The distance between the shaft centres, C, is to be found.` },
  p005Drive: { title: 'The drive of Worked example 3', text: `A chain joins a small driving sprocket, turning at ${c5.rpm} rev/min, to a larger conveyor sprocket that turns the same way, more slowly. The chain pitch, ${pitchText(teethOf('p005Drive').pitchM)}, and the driver speed are written on the drawing. The two tooth numbers are the unknowns.` },
  p003Drive: { title: 'The drive of this problem', text: `A ${f3.driverTeeth}-tooth driver turning clockwise drives a ${f3.drivenTeeth}-tooth sprocket by a chain. A curved arrow on the driver shows the clockwise turning.` },
  p101Drive: { title: 'The drive of this question', text: `A ${f101.driverTeeth}-tooth driver turning counter-clockwise drives a ${f101.drivenTeeth}-tooth sprocket by a chain. A curved arrow on the driver shows the counter-clockwise turning.` },
};

export const lesson: LessonData = {
  topicId: 'F08',
  overview: {
    question: 'Is the speed a chain delivers perfectly steady?',
    paragraphs: [
      'The chain of a bicycle or a motorcycle carries the drive from the pedals or the engine to the back wheel. In a factory, chains drive conveyors. A chain gives up friction altogether and grips with teeth, so it cannot slip.',
      'A chain cannot slip, so is the speed it delivers perfectly steady? Does the number of teeth on a sprocket make any difference?',
      'You will also use these school skills: changing rev/min to rad/s (multiply by π/30); the speed of a point on a turning body = ω × radius; sine and cosine of an angle; finding an angle from its cosine (the cos⁻¹ key on a calculator); the part of a velocity along a given direction (velocity × the cosine of the angle between them); squares and square roots; rounding up to a whole number.',
      'The chains and speeds in this topic are round numbers chosen for teaching. Nothing here says how much a real chain can carry, how long it lasts or how loud it runs.',
    ],
    guess: 'While a sprocket turns steadily, does the speed of the chain stay the same, change a little or change a lot?',
    guessNote: 'Nothing is marked. The first activity of the experiment shows it.',
    figure: 'drive', figureTitle: FIGURES.drive!.title,
    prior: [
      { to: '/lab/G01/concepts', label: 'Gear terminology and ratio', text: 'You met the velocity ratio ω₂/ω₁, the speed ratio with its sign. A chain turns both sprockets the same way, so its ratio is positive, and you find it by counting teeth.' },
    ],
  },
  scope: 'The links and sprockets are treated as perfectly rigid, and the straight part of the chain is kept level. For the driven sprocket only the speed found by counting teeth is given. The length formula is an estimate. Nothing here is about loads, wear, noise or life, and the chains and speeds are teaching values. Draft content, faculty review pending.',
  symbols: [
    ['p', 'Chain pitch, a straight distance', 'mm'],
    ['z', 'Number of teeth', 'none'],
    ['R, d', 'Pitch-circle radius and diameter', 'mm'],
    ['C', 'Distance between the two shaft centres', 'mm'],
    ['n', 'Shaft speed', 'rev/min'],
    ['ω', 'Shaft speed', 'rad/s'],
    ['v', 'Speed of the chain', 'm/s'],
    ['K', 'Number of pitches in the chain (its number of links)', 'none'],
    ['1, 2', 'The number 1 marks the driver and 2 the driven sprocket', 'none'],
  ],
  concepts: [
    { id: 'pitch', title: 'Pitch and the pitch circle', gist: 'The pins on a sprocket sit at the corners of a polygon whose sides are one pitch long; the circle through them is the pitch circle.', figure: 'pins',
      check: { task: `Is the circumference of the pitch circle more or less than ${z} pitches?`, options: ['More.', 'Less.', 'Exactly the same.'], answer: 0,
        replies: ['Right. Each pitch is a straight side of the polygon, and the circle goes outside every side.', 'Not quite. The circle passes through the corners and bulges outside each straight side, so it is longer.', 'Not quite. The pitch is a straight distance, not an arc of the circle.'] },
      equations: ['pitch-circle diameter d = p / sin(180°/z)'],
      body: [
        'A chain is a row of rigid links joined by pins. The pitch p is the straight distance from the centre of one pin to the centre of the next.',
        'A sprocket is a toothed wheel that the chain sits on. A sprocket with z teeth has z gaps between them, and each gap takes one pin of the chain wrapped on it. Those pins sit at the corners of a polygon with z sides, and every side is one pitch long. The circle through the pin centres is called the pitch circle.',
        'Each side of the polygon fills an angle of 360°/z at the centre. Split one side down the middle: half the side, p/2, is opposite half that angle, 180°/z, in a right-angled triangle whose long side is the radius R.',
        `A common wrong idea. “The pitch is measured along the circle.” In gears you met a circular pitch, measured along the arc. A chain’s pitch is straight. For our sprocket, ${z} pitches add up to ${n(z * p, 1)} mm, but the pitch circle is ${n(circumference, 1)} mm round.`,
      ],
      example: `For ${z} teeth and a pitch of ${trimmed(p, 3)} mm, d = ${d1} mm.` },
    { id: 'ratio', title: 'Count teeth for the speed ratio', gist: 'Every tooth that passes takes one pitch of chain, so the speed ratio comes from the tooth numbers.', figure: 'counted',
      check: { task: 'Would the two pitch-circle diameters give the same driven speed as the two tooth numbers?', options: ['Yes, exactly the same.', 'Nearly, but not the same.', 'Not even roughly.'], answer: 1,
        replies: ['Not quite. A sprocket’s radius is not exactly in proportion to its number of teeth.', 'Right. The ratio of the diameters is close to that of the teeth, but it is not the same. Count teeth.', 'Not quite. The two ratios are close to each other, though they are not equal.'] },
      equations: ['ω₂/ω₁ = z₁/z₂', 'n₂ = n₁ × z₁/z₂'],
      body: [
        `Every tooth that passes takes one pitch of chain. In one turn the ${c.z1}-tooth driver takes ${c.z1} pitches from the chain. The chain hands the same pitches to the ${c.z2}-tooth sprocket, which needs ${c.z2} of them for one turn. So the driven sprocket makes ${c.z1}/${c.z2} of a turn.`,
        `The chain wraps both sprockets on the outside, so they turn the same way. When the driver makes ${c.rpm} rev/min, the driven sprocket makes ${n2} rev/min, the same way round.`,
        'This is the average speed. It is exact over any whole number of teeth.',
        `A common wrong idea. “The speed ratio is the ratio of the pitch-circle diameters.” The diameters here are ${d1} mm and ${d2} mm. Their ratio, ${n(d.pitchDiameterRatio, 3)}, is close to the ratio of the teeth, ${n(d.toothRatio, 3)}, but it is not the same. A sprocket’s radius is not exactly in proportion to its number of teeth. Count teeth.`,
        'Where else. Counting teeth also gives the ratio of a pair of gears. A flat belt or a V-belt has no teeth to count, so its ratio comes from the pulley diameters.',
      ] },
    { id: 'corners', title: 'The chain rides on corners', gist: 'Only the part of the carrying pin’s speed along the chain moves the chain.', figure: 'carrying',
      check: { task: 'With the driver turning counter-clockwise, where is the carrying pin when the chain moves fastest?', options: ['At the top of the sprocket.', 'Just before the next pin takes over.', 'The chain’s speed never changes.'], answer: 0,
        replies: ['Right. There all of the pin’s speed goes along the chain.', 'Not quite. There the pin is half a tooth past the top, and only part of its speed goes along the chain.', 'Not quite. The chain cannot slip, but it rides on a polygon, so its speed ripples.'] },
      equations: ['chain speed = ω R × cos(angle of the pin from the radius at right angles to the chain)', 'rise and fall = R × (1 − cos(180°/z))'],
      body: [
        'Look at the straight part of the chain that runs onto the driver. Textbooks call a straight part like this a strand. With the driver turning counter-clockwise, as drawn here, it is the top one. If the driver turns the other way, it is the bottom one. One pin on the sprocket carries it. We call it the carrying pin.',
        'The carrying pin moves round the pitch circle at the speed ω R, at right angles to its radius. Now draw the radius that stands at right angles to the straight part of the chain. In our drawing it points straight up. The straight part runs sideways, so only the part of the pin’s speed along the chain moves the chain.',
        `When the pin is on that radius (at the top, in our drawing), all of its speed goes along the chain: ${vmax} m/s for our drive. Just before the next pin takes over, the pin is half a tooth past that radius (${halfTooth}°), and only ${vmin} m/s goes along the chain.`,
        'The next pin takes over half a tooth short of that radius, so the speed does not jump. Then the same thing happens again, once for every tooth. This corner-to-corner jerk is called polygonal action (also chordal action).',
        'As the pin passes that radius it moves out and then back, so the straight part of the chain moves up and down. We take the straight part of the chain to stay level while it rises and falls.',
        'A common wrong idea. “The chain cannot slip, so its speed is perfectly steady.” It cannot slip, and its speed still ripples, because it rides on a polygon.',
        'Where else. A track or a step chain made of stiff pieces shows the same corner effect where it runs round its wheel.',
      ],
      example: `For our drive the straight part of the chain rises and falls ${rise} mm.` },
    { id: 'teeth', title: 'More teeth, less ripple', gist: 'The ripple in the chain’s speed depends on the number of teeth only.', figure: 'three',
      check: { task: 'If you keep the number of teeth and double the pitch, does the ripple change?', options: ['It doubles.', 'It halves.', 'It does not change.'], answer: 2,
        replies: ['Not quite. The pitch does not appear in 1 − cos(180°/z).', 'Not quite. A larger sprocket with the same teeth ripples by the same share.', 'Right. Only the number of teeth is in the formula.'] },
      equations: ['ripple = (greatest − least) / greatest = 1 − cos(180°/z)'],
      body: [
        'The ripple in the chain’s speed (its speed variation) is how much the speed changes, as a share of its greatest value. Only the number of teeth is in this formula. The pitch, the size and the speed are not.',
        `On the driver, 9 teeth give a ripple of ${rippleOf(9)} %, ${z} teeth ${rippleOf(z)} % and 25 teeth ${rippleOf(25)} %. Doubling the teeth cuts the ripple to about a quarter: 15 teeth give ${rippleOf(15)} % and 30 teeth give ${rippleOf(30)} %.`,
        `A common wrong idea. “A big sprocket runs more smoothly because it is big.” It is the number of teeth that counts. A ${z}-tooth sprocket for a ${trimmed(2 * p, 3)} mm pitch is ${n(mm(doubled.pitchDiameterM[0]), 1)} mm across, twice the size of ours, and its ripple is the same ${percentNumber(doubled.rippleShare)} %.`,
        'Where else. A polygon with many sides is close to a circle. That is why a sprocket with many teeth behaves almost like a smooth wheel.',
      ] },
    { id: 'mean', title: 'The mean speed, and how often it ripples', gist: 'The chain moves one pitch for every tooth that passes, and its speed ripples once for every tooth.', figure: 'rippling',
      check: { task: 'How many ripples are there in one turn of the sprocket?', options: ['One.', 'One for every tooth.', 'Two for every tooth.'], answer: 1,
        replies: ['Not quite. A new pin takes over once for every tooth, and each takeover starts another ripple.', 'Right. There is one ripple for every tooth.', 'Not quite. The speed rises and falls once while one pin carries the chain.'] },
      equations: ['v mean = z × p × n / 60 (p in metres, n in rev/min)', 'ripples a second = z × n / 60'],
      body: [
        `Over one whole turn the chain moves z pitches, which gives its mean speed. For our drive: ${z} × ${trimmed(p / 1000, 6)} × ${c.rpm}/60 = ${vmean} m/s. This is a little less than the greatest speed, ${vmax} m/s, which is the speed of a pin on the pitch circle.`,
        `The speed ripples once for every tooth. At ${c.rpm} rev/min our ${z} teeth give ${rate} ripples a second.`,
        'A common wrong idea. “The speed of the chain is ω R.” That is only its greatest value. The mean is z p n / 60.',
        'Where else. Anything that happens once per tooth repeats at this rate.',
      ] },
    { id: 'links', title: 'A whole number of links', gist: 'Find the pitches needed, round up to an even whole number, and move the shafts apart to suit.', figure: 'whole',
      check: { task: `Why not use ${links - 1} links?`, options: ['An odd number needs one special cranked link.', `${links - 1} links would not go round the sprockets.`, 'The speed ratio would change.'], answer: 0,
        replies: ['Right. Inner and outer links take turns all the way round, so an even number is used.', 'Not quite. A chain this long does go round; the trouble is how its two ends join.', 'Not quite. The speed ratio comes from the tooth numbers, not from the number of links.'] },
      equations: ['K = (z₁ + z₂)/2 + 2C/p + ((z₂ − z₁)/(2π))² × p/C', 'C = (p/4) × [(K − A) + √((K − A)² − 8B)], with A = (z₁ + z₂)/2 and B = ((z₂ − z₁)/(2π))²'],
      body: [
        'A chain is made of whole links, and usually an even number of them, so that inner and outer links take turns all the way round. To join an odd number you need one special cranked link.',
        'First find how many pitches are needed to go round both sprockets with the shafts a distance C apart. The three parts of the formula are these. (z₁ + z₂)/2 is the chain that lies round the sprockets, counted as half the teeth of each. 2C/p is the two straight parts, each about as long as the distance between the shafts. ((z₂ − z₁)/(2π))² × p/C is a small extra because the sprockets differ in size: the straight parts slope, and the chain goes more than half way round the large sprocket and less than half way round the small one. It is zero for equal sprockets and gets smaller as the shafts move apart.',
        'This is a close estimate, not an exact length. Then round K up to the next even whole number, and move the shafts apart to suit. The second formula is the first one turned round: put the number of links you have chosen in place of K and solve for C. It is a quadratic in C, and the larger root is the one wanted.',
        `Why round up? Then the shafts never end up closer together than you wanted. Some books take the nearest even number instead. For our drive that would give ${nearest} links, with the shafts ${nearestApart} mm apart, closer than you asked. This topic always rounds up.`,
        `A chain can also be too short. The two pitch circles cannot overlap, so the shafts can never be closer than the two pitch radii added together, R₁ + R₂. Put C = R₁ + R₂ into the formula for K: a chain must have more pitches than that. For our drive R₁ + R₂ = ${n(touching, 1)} mm, which gives ${n(touchingPitches, 2)} pitches, so a chain of ${tooShort} links will not go round. Real teeth stand out beyond the pitch circle, so a real drive needs even more room.`,
        'A common wrong idea. “A chain can be any length.” It comes in whole pitches, and normally in pairs of pitches.',
        'Where else. A toothed belt also comes only in whole numbers of teeth.',
      ],
      example: `For shafts ${CASES.P002.centreMm} mm apart our drive needs ${n(pitches, 2)} pitches. So use ${links} links and set the shafts ${apart} mm apart. In a real drive one shaft can be moved a little to take up the chain, so ${apart} mm is where it should come to, not something to measure to a tenth of a millimetre.` },
  ],
  recap: {
    ideas: ['A chain cannot slip, but it rides on a polygon. Count teeth for the ratio, and use more teeth for a smoother drive.'],
    formulas: [
      ['Pitch-circle diameter', 'd = p / sin(180°/z)', 'p is the straight distance from pin to pin'],
      ['Speed ratio', 'ω₂/ω₁ = +z₁/z₂, so n₂ = n₁ z₁/z₂', 'Subscript 1 is the driver and 2 the driven sprocket. Average over whole teeth; both turn the same way'],
      ['Greatest and least chain speed', 'ω₁ R₁ and ω₁ R₁ cos(180°/z₁)', 'Driver at a steady speed; straight part running onto the driver kept level; greatest when the carrying pin is on the radius at right angles to that part'],
      ['Mean chain speed', 'z₁ p n₁/60', 'n₁ in rev/min'],
      ['Ripple', '1 − cos(180°/z₁) of the greatest speed', 'Depends on the teeth only'],
      ['Ripples a second', 'z₁ n₁/60', 'n₁ in rev/min'],
      ['Rise and fall', 'R₁ (1 − cos(180°/z₁))', 'Straight part running onto the driver (top or bottom, by the direction of turning) kept level'],
      ['Least teeth for a ripple below a limit', 'The next whole number above 180° divided by the angle whose cosine is 1 − limit', 'Limit as a fraction'],
      ['Pitches in the chain', 'K = (z₁ + z₂)/2 + 2C/p + ((z₂ − z₁)/(2π))² p/C', 'A close estimate; round up to an even whole number, so the shafts end up no closer than wanted'],
      ['Distance for K links', 'C = (p/4)[(K − A) + √((K − A)² − 8B)]', 'A = (z₁ + z₂)/2, B = ((z₂ − z₁)/(2π))²'],
      ['Chain too short', 'The links must be more than K worked out with C = R₁ + R₂', 'Pitch circles only; real teeth need more room'],
    ],
    mistakes: [
      { wrong: 'No slip means a perfectly steady speed.', right: 'The chain rides on corners, so its speed ripples.' },
      { wrong: 'The speed ratio is the ratio of the pitch diameters.', right: 'Count teeth.' },
      { wrong: 'The pitch is measured along the circle.', right: 'It is a straight distance between pins.' },
      { wrong: 'A chain may have any length.', right: 'It has a whole number of links, usually even.' },
      { wrong: 'A big sprocket runs smoothly because it is big.', right: 'The number of teeth sets the ripple.' },
    ],
    limits: 'What this topic leaves out. The links and sprockets are treated as perfectly rigid. The straight part of the chain is kept level. The driven sprocket has a small ripple of its own, which depends on the length of the straight part and on how the two sprockets are set; only its average speed is given here. The length formula is an estimate. Nothing here is about loads, wear, noise or life. The chains and speeds are teaching values. Next topic: Slider-crank forces and torque. Look back at Gear terminology and ratio, where the speed ratio and its sign come from, and at Belt geometry and speed ratio, the belt that a chain replaces.',
    recall: [
      { objective: 'LO1', prompt: 'How do you find the pitch-circle diameter and the driven speed of a chain drive?', answer: 'd = p / sin(180°/z). Count teeth for the speed, n₂ = n₁ z₁/z₂; both sprockets turn the same way.' },
      { objective: 'LO2', prompt: 'Why does the chain’s speed ripple although the sprocket turns steadily?', answer: 'The carrying pin moves on a circle, and only the part of its speed along the chain moves the chain. It ripples once for every tooth.' },
      { objective: 'LO3', prompt: 'How do you make a chain drive smoother, and how do you choose its number of links?', answer: 'Use more teeth on the driver. Find the pitches needed, round up to an even whole number, and set the shafts apart to suit.' },
    ],
  },
};

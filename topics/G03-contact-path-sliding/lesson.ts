// G03 reading content: Overview, Concepts and Recap. Plain English for a second-year student. Numbers in the examples come from the model through
// content.ts and are checked by tests/content.test.ts. Wording is draft and has had no faculty review.
import type { LessonData } from '../../src/shared/gears/lesson';
import { show } from './content';
import { fig } from './view';

const s = show('W1'), stub = show('stub'), steep = show('steep'), three = show('three'), f3 = (x: number) => fig(x, 3), rel = Math.abs(s.w1) + Math.abs(s.w2);

export const lesson: LessonData = {
  topicId: 'G03',
  overview: {
    question: 'How does a gear keep driving when every tooth soon lets go?',
    paragraphs: [
      'A pair of teeth touches for only a short time. Then the teeth part, and the next pair must already be there. If it comes too late, the drive stops for a moment and then starts again with a knock.',
      'While two teeth touch, they also rub on each other. This sliding warms the teeth and wears them, so gears need oil. In this topic you find how long a pair touches, how many pairs share the drive, and how fast the teeth slide.',
    ],
    guess: 'One pair of teeth moves through the mesh. Do the teeth roll on each other all the time, slide all the time, or something between?',
    guessNote: 'Write your guess down. The last activity of the experiment will show you.',
    figure: 'path', figureTitle: 'The path of one contact point',
    prior: [{ to: '/lab/G01/concepts', label: 'Module, base pitch and tip circle', text: 'You need these from the topic on gear terms and ratio.' }, { to: '/lab/G02/concepts', label: 'Line of action, N1 and N2', text: 'You need these from the topic on the involute.' }],
  },
  scope: 'This topic treats two gears with outside teeth at the standard centre distance. The teeth are rigid and exact. It does not say how two pairs share the load, and it does not calculate friction, heat or wear. Draft content, faculty review pending.',
  symbols: [
    ['r1, r2', 'Pitch radii of the driver and the driven gear', 'mm'], ['rb1, rb2', 'Base radii', 'mm'], ['ra1, ra2', 'Tip radii', 'mm'], ['φ', 'Pressure angle, usually 20°', 'degrees'], ['P', 'Pitch point', 'none'], ['N1, N2', 'Ends of the line of action on the two base circles', 'none'],
    ['s', 'Distance of the contact point from P', 'mm'], ['pb', 'Base pitch: the distance between teeth along the line of action', 'mm'], ['Contact ratio', 'Path of contact divided by base pitch', 'none'], ['ω1, ω2', 'Speeds of the driver and the driven gear', 'rad/s'],
  ],
  concepts: [
    { id: 'path', title: 'Approach and recess', gist: 'The contact point moves along a straight line: towards the pitch point, through it, and away from it.', figure: 'ends',
      equations: ['path of approach = √(ra2² − rb2²) − r2 × sin φ', 'path of recess = √(ra1² − rb1²) − r1 × sin φ', 'path of contact = approach + recess'],
      check: { task: 'Which part of the teeth touches at the last contact?', options: ['The tip of the driver’s tooth.', 'The tip of the driven tooth.', 'Both teeth at the pitch circle.'], answer: 0,
        replies: ['Right. The contact point moves outwards along the driver’s tooth and leaves at its tip.', 'Not quite. The tip of the driven tooth touches at the first contact.', 'Not quite. The teeth meet on the pitch circles at P, in the middle of the contact.'] },
      body: ['The teeth can touch only on the line of action, and only inside both tip circles. So the first contact is where the tip circle of the driven gear cuts the line. The last contact is where the tip circle of the driver cuts it.', 'The part before P is the path of approach. The part after P is the path of recess. Together they are the path of contact.', 'These formulas have a condition. Approach must not be longer than PN1 = r1 × sin φ, and recess must not be longer than PN2 = r2 × sin φ. Beyond N1 or N2 the other tooth has no involute. The next topic looks at that case.'],
      example: `Module 4 mm, 18 teeth driving 45, 20°: approach = ${f3(s.approach)} mm and recess = ${f3(s.recess)} mm. The path of contact is ${f3(s.approach)} + ${f3(s.recess)} = ${f3(s.path)} mm.` },
    { id: 'arc', title: 'The arc of contact', gist: 'The arc of contact is how far a point on either pitch circle moves while one pair of teeth touches.', figure: 'path',
      equations: ['arc of contact = path of contact / cos φ', 'turn of the driver (rad) = path of contact / rb1', 'turn of the driven gear (rad) = path of contact / rb2'],
      check: { task: 'Which is longer, the path of contact or the arc of contact?', options: ['The path of contact.', 'They are equal.', 'The arc of contact.'], answer: 2,
        replies: ['Not quite. The arc is the path divided by cos φ, and cos φ is less than 1.', 'Not quite. They are measured on different lines: the path on the line of action, the arc on the pitch circles.', 'Right. Both belong to the same turn, but the pitch circle is larger than the base circle.'] },
      body: ['The line of action behaves like a string that unwinds from one base circle and winds onto the other. So the path of contact is the turn times the base radius.', 'The arc of contact is the same turn times the pitch radius. Both pitch circles roll together, so the arc is the same on both gears. The turns are not the same: the gear with more teeth turns less.'],
      example: `For the same pair: arc = ${f3(s.path)} / cos 20° = ${fig(s.arc, 2)} mm. The driver turns ${f3(s.path)} / ${fig(s.rb1, 4)} × 180 / π = ${fig(s.turn1, 2)}° while one pair touches.` },
    { id: 'ratio', title: 'The contact ratio', gist: 'The contact ratio tells how many pairs of teeth touch on average.', figure: 'strip',
      equations: ['contact ratio = path of contact / pb', 'contact ratio = arc of contact / circular pitch'],
      check: { task: 'The contact ratio of a pair is 1.6. What does that mean?', options: ['One pair and a part of another pair always touch.', 'Two pairs touch for 60 % of the time, and one pair for 40 %.', 'One pair touches for 60 % of the time, and two pairs for 40 %.'], answer: 1,
        replies: ['Not quite. At each instant the number of pairs is a whole number. The value 1.6 is an average over time.', 'Right. The average is 0.6 × 2 + 0.4 × 1, which is 1.6.', 'Not quite. It is the other way round. The part after the point belongs to the larger number of pairs.'] },
      body: ['Along the line of action the pairs of teeth follow one another at a distance of one base pitch. If the path of contact is longer than one base pitch, the next pair arrives before this pair leaves.', 'If the contact ratio is exactly 1, one pair leaves at the instant the next arrives. If it is less than 1, there are moments with no contact, and the pair cannot drive steadily.', 'For a contact ratio between 1 and 2, one or two pairs touch. Between 2 and 3, two or three pairs touch. The part after the decimal point is the share of the time with the larger number.'],
      example: `For the same pair, pb = ${f3(s.pb)} mm. The contact ratio is ${f3(s.path)} / ${f3(s.pb)} = ${f3(s.ratio)}. Two pairs touch for ${fig(s.percent, 1)} % of the time.` },
    { id: 'slide', title: 'Rolling and sliding', gist: 'The teeth slide on each other everywhere except at the pitch point.', figure: 'slide',
      equations: ['sliding speed = (size of ω1 + size of ω2) × s'],
      check: { task: 'The contact point is 4 mm from P and moves to 8 mm from P. What happens to the sliding speed?', options: ['It doubles.', 'It stays the same, because the gears turn at steady speeds.', 'It becomes half.'], answer: 0,
        replies: ['Right. The sliding speed is proportional to the distance from P.', 'Not quite. The gear speeds are steady, but the distance from P has changed.', 'Not quite. Further from P the teeth slide faster, not slower.'] },
      body: ['Along the line of push both teeth move equally fast. Along the surface they do not. The difference is the sliding speed.', 'Seen from one gear, the other gear turns about the pitch point P. Two outside gears turn opposite ways, so this turning speed is the sum of the two sizes. A point at the distance s from P moves at this turning speed times s.', 'At P the distance is zero, so the teeth roll there without sliding. This lasts for one instant only. The direction of sliding also changes at P.', 'The teeth slide fastest at one end of the path: at the end that is further from P.'],
      example: `At 750 rev/min, ω1 = ${f3(s.w1)} rad/s and ω2 has the size ${f3(Math.abs(s.w2))} rad/s. At the first contact the teeth slide at ${f3(rel)} × ${f3(s.approach)} / 1000 = ${f3(s.slideFirst)} m/s.` },
    { id: 'design', title: 'What makes the contact ratio larger', gist: 'Taller teeth, a smaller pressure angle and more teeth raise the contact ratio, while no tip reaches past N1 or N2.', figure: 'cut',
      check: { task: 'Two gears get a larger module. Tooth counts, pressure angle and tooth shape stay the same. What happens to the contact ratio?', options: ['It rises, because the teeth are larger.', 'It stays the same.', 'It falls, because the teeth are further apart.'], answer: 1,
        replies: ['Not quite. The path of contact does get longer. But the base pitch grows by the same factor.', 'Right. A larger module makes everything larger by the same factor.', 'Not quite. The base pitch does get longer. But the path of contact grows by the same factor.'] },
      body: ['Taller teeth have larger tip circles. They cut the line of action further from P, so the path is longer. A larger pressure angle has the opposite effect: the path becomes shorter.', 'With more teeth, the tip circles are flatter near P. They cut the line of action further from P.', 'All these rules have one condition: no tooth tip reaches past N1 or N2. In the picture a tip does. Contact on the involute ends at N1, so taller teeth on that gear add nothing there.', 'The same condition belongs to the rule about shafts that are too far apart. In a normal pair, moving the shafts apart shortens the contact. If a tip reaches past one end of the line, the contact keeps its length at first. If tips reach past both ends, the contact even gets longer at first.'],
      example: `For 18 and 45 teeth the contact ratio is ${f3(s.ratio)}. With an addendum of 0.8 module it falls to ${f3(stub.ratio)}. With 25° in place of 20° it falls to ${f3(steep.ratio)}. A pair with 40 and 80 teeth at 14.5° reaches ${f3(three.ratio)}.` },
  ],
  recap: {
    ideas: ['A pair of teeth touches along a straight path: approach before the pitch point, recess after it.', 'The driven tooth’s tip starts the contact. The driver’s tooth tip ends it.', 'The contact ratio is the average number of pairs in contact. It must be more than 1 for a steady drive.', 'The teeth slide everywhere except at the pitch point. The sliding speed is proportional to the distance from P.', 'Taller teeth, a smaller pressure angle and more teeth raise the contact ratio, while no tip reaches past N1 or N2.'],
    formulas: [['Path of approach', '√(ra2² − rb2²) − r2 × sin φ', 'Standard centres. Not longer than r1 × sin φ'], ['Path of recess', '√(ra1² − rb1²) − r1 × sin φ', 'Standard centres. Not longer than r2 × sin φ'], ['Path of contact', 'approach + recess', 'When no tip reaches past N1 or N2'], ['Arc of contact', 'path of contact / cos φ', 'On the pitch circles, the same for both gears'], ['Turn while one pair touches', 'path of contact / rb1 for the driver, path of contact / rb2 for the driven gear', 'In radians'], ['Contact ratio', 'path of contact / pb, with pb = π × m × cos φ', 'When no tip reaches past N1 or N2'], ['Sliding speed', '(size of ω1 + size of ω2) × s', 'Outside teeth, ω in rad/s, s from P in metres']],
    mistakes: [{ wrong: 'Gear teeth roll on each other without sliding.', right: 'They roll without sliding only at the pitch point. Everywhere else they slide.' }, { wrong: 'One pair of teeth always carries the drive alone.', right: 'In most pairs, two pairs of teeth share the drive for part of the time.' }, { wrong: 'A contact ratio of 1.6 means that 1.6 teeth touch at once.', right: 'It is an average. Two pairs touch for 60 % of the time, and one pair for 40 %.' }, { wrong: 'Taller teeth always give a larger contact ratio.', right: 'They do only while no tip reaches past N1 or N2.' }],
    limits: 'The model treats two gears with outside teeth at the standard centre distance, with rigid and exact teeth. If a tip reaches past N1 or N2, it gives no path of contact and no contact ratio. It does not calculate load sharing, friction or wear.',
    recall: [
      { objective: 'LO1', prompt: 'Which gear sets the path of approach, and which sets the path of recess?', answer: 'The tip circle of the driven gear sets the approach. The tip circle of the driver sets the recess. Add the two for the path of contact, and divide by cos φ for the arc.' },
      { objective: 'LO2', prompt: 'What does a contact ratio of 1.3 tell you?', answer: 'Two pairs of teeth touch for 30 % of the time, and one pair for the other 70 %. The next pair always arrives in time.' },
      { objective: 'LO3', prompt: 'How do you find the sliding speed, and where is it zero?', answer: 'Add the sizes of ω1 and ω2 and multiply by the distance of the contact point from P. It is zero at the pitch point.' },
      { objective: 'LO4', prompt: 'Name three changes that raise the contact ratio, and the condition.', answer: 'Taller teeth, a smaller pressure angle and more teeth. The condition is that no tooth tip reaches past N1 or N2. The module has no effect.' },
    ],
  },
};

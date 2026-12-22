// G07 reading content: Overview, Concepts and Recap. Plain English for a second-year student. Numbers in the examples come from the model through
// content.ts and are checked by tests/content.test.ts. Wording is draft and has had no faculty review.
import type { LessonData } from '../../src/shared/gears/lesson';
import { RIGHT_ANGLE as b, showHelical, showWorm } from './content';
import { fig } from './view';

const h = showHelical('W1'), w = showWorm('W3'), d = (x: number) => fig(x, 2);

export const lesson: LessonData = {
  topicId: 'G07',
  overview: {
    question: 'Two shafts must be joined. Which kind of gear fits?',
    paragraphs: [
      'The gears of the earlier topics sit on parallel shafts. Many machines need something else. A hand drill turns the motion through a right angle. A small motor on a hoist drives a drum whose shaft crosses over its own.',
      'The way the two shafts lie decides the kind of gear. After that, the ratio is found by counting, as before.',
    ],
    guess: 'A worm looks like a screw and drives a toothed wheel. You replace the worm by one that is twice as thick, with the same module and the same number of threads. Does the wheel turn faster, slower or at the same speed?',
    guessNote: 'Write your guess down. The experiment will show you.',
    figure: 'families', figureTitle: 'Three ways two shafts can lie',
    prior: [{ to: '/lab/G01/concepts', label: 'Gear terminology and ratio', text: 'You need the module, the pitch circle and ω2/ω1.' }],
  },
  scope: 'This topic is a demonstration. It treats each pair through its pitch surfaces and gives one ratio and one angle for each kind. Tooth shapes, forces, friction, efficiency and strength are left out. For bevel and worm pairs it gives the size of the speeds and not the direction. Draft content, faculty review pending.',
  symbols: [
    ['z1, z2', 'Number of teeth on the driver and on the driven gear', 'none'], ['ω2/ω1', 'Driven speed over driver speed. For a worm drive: wheel over worm', 'none'], ['d1, d2', 'Pitch diameters of gear 1 and gear 2. The worm is gear 1', 'mm'], ['a', 'Shortest distance between the two shafts', 'mm'],
    ['mn', 'Normal module of a helical gear: the size of the teeth, measured square to them', 'mm'], ['mt', 'Transverse module: the same, measured square to the shaft', 'mm'], ['β', 'Helix angle: the tilt of the teeth from the direction of the shaft', 'degrees'],
    ['Σ', 'Shaft angle of a bevel pair', 'degrees'], ['γ1, γ2', 'Pitch cone angles: from the shaft to the side of the cone', 'degrees'],
    ['Starts', 'Number of separate threads on a worm', 'none'], ['m', 'Axial module of a worm: the axial pitch divided by π', 'mm'], ['Lead', 'How far a thread moves along the worm in one turn', 'mm'], ['λ', 'Lead angle: the slope of the thread, measured from the direction round the worm', 'degrees'],
  ],
  concepts: [
    { id: 'family', title: 'The shafts decide the kind of gear', gist: 'Ask one question first: are the shafts parallel, do their centre lines meet, or do they cross without meeting?', figure: 'families',
      check: { task: 'Seen from above, two shafts cross at a right angle. Which gears do they need?', options: ['Bevel gears, because they cross at a right angle.', 'You cannot tell from this view alone.', 'A worm and wheel, because they cross.'], answer: 1,
        replies: ['Not quite. From above you cannot see whether one shaft passes over the other. Bevel gears need centre lines that really meet.', 'Right. A second view must show whether the centre lines meet or pass clear of each other.', 'Not quite. From above you cannot see whether the shafts are at the same height. If they are, they meet, and a worm does not fit.'] },
      body: ['Parallel shafts: two cylinders can roll on each other. Spur gears have straight teeth on these cylinders. Helical gears have tilted teeth.', 'Shafts that meet: two cones that share the meeting point can roll on each other. Bevel gears have their teeth on these cones. The angle is often 90°, but it does not have to be.', 'Shafts that cross without meeting: a worm and wheel is the usual choice for a large reduction. Crossed helical gears also work. This topic only names them.'] },
    { id: 'count', title: 'The ratio is still found by counting', gist: 'In every kind of pair the same number of teeth pass on both sides. A worm counts as a gear with as many teeth as it has starts.',
      equations: ['Helical pair: ω2/ω1 = −z1/z2', 'Bevel pair: size of ω2/ω1 = z1/z2', 'Worm drive: size of ω2/ω1 = starts / wheel teeth'],
      check: { task: 'A worm with 2 starts drives a wheel with 40 teeth. How many turns of the worm give one turn of the wheel?', options: ['40', '20', '80'], answer: 1,
        replies: ['Not quite. This would be right for one start. With 2 starts, each turn of the worm moves 2 teeth.', 'Right. Each turn of the worm moves 2 teeth, and the wheel has 40.', 'Not quite. The starts were multiplied. More starts move more teeth in each turn, so fewer turns are needed.'] },
      body: ['Two helical gears with outside teeth turn opposite ways, like spur gears. So their ratio has a minus sign.', 'The shafts of a bevel pair or a worm drive are not parallel. "Clockwise" then depends on where you stand, so this topic gives only the size of the ratio.', 'The number of starts is the number of separate threads. Look at the end of the worm and count where threads begin.'],
      example: `A worm with ${w.starts} starts turns at ${w.rpm} rev/min and drives a wheel with ${w.z} teeth. The wheel turns at ${w.rpm} × ${w.starts} / ${w.z} = ${fig(w.n2, 1)} rev/min.` },
    { id: 'helical', title: 'Helical gears: tilted teeth', gist: 'Tilting the teeth makes both gears wider. This lets one set of teeth fit many centre distances without changing the ratio.', figure: 'helical',
      equations: ['mt = mn / cos β', 'd = mt × z', 'a = mn × (z1 + z2) / (2 × cos β)'],
      check: { task: 'You keep the teeth and the normal module, and make the helix angle larger. What happens?', options: ['The shafts must move apart, and ω2/ω1 stays the same.', 'The shafts must move apart, and the driven gear turns slower.', 'Nothing moves, because the module is the same.'], answer: 0,
        replies: ['Right. Both gears grow in the same proportion, so the ratio does not change.', 'Not quite. The distance is right. But both gears grow in the same proportion, and the tooth counts are the same.', 'Not quite. The normal module is the same, but the teeth are tilted. Each one takes more room round the gear.'] },
      body: ['Cut a pitch cylinder along its length and unroll it. The tooth lines become straight lines, tilted from the shaft by the helix angle β.', 'The teeth are spaced by π × mn, measured square to the tooth lines. Measured round the gear, the spacing is longer: π × mt. The two are linked by the cosine of β.', 'On parallel shafts the two gears have the same helix angle but opposite hands. One tilts to the right and the other to the left.', 'When β = 0 the teeth are straight. This is a spur pair, and it has the smallest centre distance.'],
      example: `With mn = ${h.moduleMm} mm and ${h.z1} and ${h.z2} teeth, straight teeth need ${h.moduleMm} × (${h.z1} + ${h.z2}) / 2 = ${d(h.spur)} mm. To fit ${h.distance} mm, cos β = ${d(h.spur)} / ${h.distance} = ${fig(h.cos, 4)}, so β = ${d(h.beta)}°.` },
    { id: 'bevel', title: 'Bevel gears: two cones with one common point', gist: 'The pitch surfaces are cones. They touch along one line, and their points lie where the shafts meet.', figure: 'bevel',
      equations: ['γ1 + γ2 = Σ', 'tan γ1 = sin Σ / (z2/z1 + cos Σ)', 'When Σ = 90°: tan γ1 = z1/z2'],
      check: { task: 'Two bevel gears have the same tooth counts as before, but the shafts now meet at 75° and not at 90°. What changes?', options: ['The ratio and the cone angles.', 'The ratio only.', 'The cone angles only.'], answer: 2,
        replies: ['Not quite. The cone angles do change. But the same number of teeth still pass on both gears.', 'Not quite. The ratio comes from the tooth counts, and they are the same.', 'Right. The cones must fit the new shaft angle, but the tooth counts still set the ratio.'] },
      body: ['The cone angle γ is measured from the shaft to the side of the cone. The gear with more teeth has the larger cone angle.', 'Both cones touch along the same edge, so their wide ends have radii in the ratio of the tooth counts. This gives the formula for γ1.', 'If Σ is larger than 90°, cos Σ is negative. Keep its sign.', 'Two equal bevel gears on shafts at 90° are called mitre gears. Each has a cone angle of 45°.', 'If the shaft angle is too wide, the cone of the larger gear opens to 90° and becomes flat. This page stops before that.'],
      example: `${b.z1} teeth drive ${b.z2} teeth and the shafts meet at 90°. Then γ1 = tan⁻¹(${b.z1} / ${b.z2}) = ${d(b.g1)}° and γ2 = 90 − ${d(b.g1)} = ${d(b.g2)}°.` },
    { id: 'worm', title: 'Worm and wheel: a screw that drives a gear', gist: 'In one turn, each thread of the worm moves along by the lead and pushes the wheel by the same distance. The thickness of the worm is not in this.', figure: 'worm',
      equations: ['Axial pitch = π × m', 'Lead = starts × axial pitch', 'tan λ = lead / (π × worm pitch diameter)'],
      check: { task: 'You make the worm thicker and keep its starts and its module. What changes?', options: ['The lead angle becomes smaller. The ratio stays the same.', 'The wheel turns faster, because the rim of the worm is faster.', 'The lead becomes longer.'], answer: 0,
        replies: ['Right. The thread rises by the same lead over a longer way round.', 'Not quite. The rim is faster, but it slides across the wheel teeth. Only the movement along the worm pushes the wheel.', 'Not quite. The lead is the starts times the axial pitch. Neither has changed.'] },
      body: ['Unroll one turn of the worm. The thread is the long side of a right-angled triangle. Its base is the distance once round the worm, and its height is the lead.', 'The wheel moves by one lead at its pitch circle for each turn of the worm. The lead covers as many teeth as the worm has starts.', 'Whether the wheel can drive the worm depends on friction. This topic does not include friction, so it makes no claim about that.'],
      example: `A worm has ${w.starts} starts, module ${w.moduleMm} mm and pitch diameter ${w.d1} mm. The axial pitch is π × ${w.moduleMm} = ${fig(w.px, 3)} mm and the lead is ${w.starts} × ${fig(w.px, 3)} = ${d(w.lead)} mm. The lead angle is tan⁻¹(${d(w.lead)} / (π × ${w.d1})) = ${d(w.lambda)}°.` },
  ],
  recap: {
    ideas: ['Look at the shafts first. Parallel: spur or helical gears. Meeting: bevel gears. Crossing without meeting: a worm and wheel, or crossed helical gears.', 'The ratio is a ratio of counts in every kind of pair. A worm counts by its starts.', 'The helix angle fits a pair to a centre distance. It does not change the ratio.', 'The shaft angle sets the two cone angles of a bevel pair. It does not change the ratio.', 'The diameter of a worm changes its lead angle and not the ratio.'],
    formulas: [['ω2/ω1, helical pair', '−z1/z2', 'Parallel shafts, outside teeth'], ['Transverse module', 'mt = mn / cos β', 'Helical gear'], ['Centre distance, helical', 'a = mn × (z1 + z2) / (2 × cos β)', 'Parallel shafts'], ['Size of ω2/ω1, bevel pair', 'z1/z2', 'Shafts that meet at any angle'], ['Pitch cone angles', 'tan γ1 = sin Σ / (z2/z1 + cos Σ), γ2 = Σ − γ1', 'Both cone angles below 90°'], ['Size of ω2/ω1, worm drive', 'starts / wheel teeth', 'The worm drives'], ['Lead', 'starts × π × m', 'm is the axial module'], ['Lead angle', 'tan λ = lead / (π × worm pitch diameter)', 'Measured at the pitch diameter']],
    mistakes: [{ wrong: 'A thicker worm changes the ratio.', right: 'It changes the lead angle. The ratio is starts over wheel teeth.' }, { wrong: 'A larger helix angle slows the driven gear.', right: 'Both gears grow in the same proportion. The ratio depends on the tooth counts only.' }, { wrong: 'Bevel gears are only for shafts at a right angle.', right: 'They work for shafts that meet at other angles too. The cone angles change to fit.' }, { wrong: 'If the shafts cross in one view, they meet.', right: 'One may pass over the other. Check a second view.' }],
    limits: 'The model uses pitch surfaces and counts. It leaves out the shape and contact of the teeth, forces, end thrust, friction and efficiency. It does not say which way a bevel gear or a worm wheel turns, or whether a wheel can drive its worm. It does not size any gear for strength.',
    recall: [
      { objective: 'LO1', prompt: 'Which question do you ask first when you choose a kind of gear?', answer: 'How do the shafts lie: parallel, meeting at a point, or crossing without meeting?' },
      { objective: 'LO2', prompt: 'Why does the diameter of a worm not appear in its ratio?', answer: 'In one turn the thread moves along by the lead, which is the starts times the axial pitch. The diameter is in neither.' },
      { objective: 'LO3', prompt: 'How do you find the second cone angle of a bevel pair when you know the first?', answer: 'Subtract the first from the shaft angle. The two cones touch along one line between the shafts, so their angles add up to the shaft angle.' },
    ],
  },
};

// G01 reading content: Overview, Concepts and Recap. Plain English for a second-year student. Numbers in the examples come from the model through
// content.ts and are checked by tests/content.test.ts. Wording is draft and has had no faculty review.
import type { LessonData } from '../../src/shared/gears/lesson';
import { show } from './content';
import { START, fig, pairOf } from './view';

const w = show('W1'), i = show('W2'), up = pairOf({ ...START, z1: START.z2, z2: START.z1 });

export const lesson: LessonData = {
  topicId: 'G01',
  overview: {
    question: 'How can a fast motor drive a slow machine?',
    paragraphs: [
      'An electric motor runs best at high speed. A hoist or a mixer needs a slow shaft. A pair of gears between them changes the speed. The gears are in mesh: the teeth of one fit into the spaces of the other, so they cannot slip.',
      'To choose the pair you need three answers. How fast will the second gear turn? Which way will it turn? How far apart must the shafts be?',
    ],
    guess: `A gear with ${w.z1} teeth drives a gear with ${w.z2} teeth. Does the larger gear turn faster, slower or at the same speed? Does it turn the same way or the opposite way?`,
    guessNote: 'Write your guess down. The experiment will show you.',
    figure: 'first', figureTitle: 'Two gears in mesh',
    prior: [{ to: '/lab/M01/concepts', label: 'Links, joints and constrained motion', text: 'You need to know what a turning joint is.' }, { to: '/lab/G01/concepts', label: 'Speed of a point on a turning wheel', text: 'It is the turning speed in rad/s times the radius in metres. The first idea in Concepts uses it.' }],
  },
  scope: 'This topic treats two gears as two plain wheels that roll on each other, mounted at the standard distance. It does not check whether teeth foul each other or whether some teeth are always in contact. Strength, wear and play between the teeth are left out. Draft content, faculty review pending.',
  symbols: [
    ['m', 'Module: the size of the teeth', 'mm'], ['z1, z2', 'Number of teeth on the driver and on the driven gear', 'none'], ['d1, d2', 'Pitch diameters', 'mm'], ['r1, r2', 'Pitch radii, half of d1 and d2', 'mm'],
    ['p', 'Circular pitch: one tooth and one space along the pitch circle', 'mm'], ['φ', 'Pressure angle: sets the slope of the tooth sides, usually 20°', 'degrees'], ['pb', 'Base pitch: one tooth and one space along the base circle', 'mm'], ['a', 'Centre distance between the two shafts', 'mm'],
    ['ω1, ω2', 'Turning speeds of the driver and the driven gear, anticlockwise positive', 'rad/s'], ['n1, n2', 'The same speeds in revolutions per minute', 'rev/min'], ['ω2/ω1', 'Velocity ratio: driven speed over driver speed, with its sign', 'none'], ['G', 'Gear ratio: teeth of the larger gear over teeth of the smaller, always 1 or more', 'none'], ['v', 'Pitch-line speed: speed of the teeth at the pitch circle', 'm/s'],
  ],
  concepts: [
    { id: 'rolling', title: 'Two gears move like two rolling cylinders', gist: 'Replace each gear by a smooth cylinder. If the cylinders roll without slipping, they move exactly as the gears do.', figure: 'external',
      check: { task: 'At the pitch point P, how do the speeds of the two rims compare?', options: ['The rim of the larger gear is faster.', 'The two rims have the same speed.', 'The rim of the smaller gear is faster.'], answer: 1,
        replies: ['Not quite. The larger gear has a longer rim, but if its rim moved faster here the wheels would slip.', 'Right. Without slipping, the two rims move together at P.', 'Not quite. The smaller gear makes more turns, but its rim moves no faster. If it did, the wheels would slip.'] },
      body: ['The circles of these two cylinders are the pitch circles. They touch at one point on the line between the shafts. This is the pitch point P.', 'The teeth are there to stop slipping. Rolling means that both rims have the same speed at P. This speed is the pitch-line speed, v.', 'The speed of a rim is its turning speed times its radius. So a small wheel must turn faster than a large one to give the same rim speed.'],
      equations: ['v = ω1 × r1, using the size of ω1'], example: `A driver has a pitch radius of ${fig(w.r1, 2)} mm and turns at ${w.rpm} rev/min, which is ${fig(w.w1, 2)} rad/s. Its pitch-line speed is ${fig(w.w1, 2)} × ${fig(w.r1 / 1000, 3)} = ${fig(w.v, 2)} m/s.` },
    { id: 'circles', title: 'Module, pitch and the four circles', gist: 'The module gives the size of the teeth. The module and the number of teeth give the size of the gear.', figure: 'circles',
      equations: ['d = m × z', 'p = π × m', 'pb = p × cos φ'],
      check: { task: 'You keep the module and double the number of teeth. What happens?', options: ['The teeth become smaller.', 'The gear becomes twice as large.', 'Nothing changes except the count.'], answer: 1,
        replies: ['Not quite. The module sets the size of a tooth, and the module did not change.', 'Right. The teeth are the same size, so twice as many need a pitch circle twice as long.', 'Not quite. Teeth of the same size need room. More of them need a longer pitch circle.'] },
      body: ['The pitch circle is where a tooth and a space are equally wide. Its diameter is the pitch diameter d.', 'The tip circle (addendum circle) runs along the tops of the teeth. In this topic it is one module outside the pitch circle. The root circle (dedendum circle) runs along the bottoms of the spaces, 1.25 modules inside the pitch circle.', 'The curve of a tooth side begins at the base circle. The radius of this circle is the pitch radius times cos φ, where φ is the pressure angle, so it is always smaller than the pitch circle. On a gear with many teeth it lies even below the root circle, and only the outer part of the curve is used.', 'The teeth of a ring gear point inward. So the tip circle of a ring is inside its pitch circle, and its root circle is outside.'],
      example: `With m = ${w.moduleMm} mm and z = ${w.z1}, d = ${w.moduleMm} × ${w.z1} = ${fig(w.d1, 2)} mm. The circular pitch is π × ${w.moduleMm} = ${fig(w.p, 2)} mm, and the base pitch is ${fig(w.p, 2)} × cos 20° = ${fig(w.pb, 2)} mm.` },
    { id: 'ratio', title: 'How fast and which way', gist: 'The gear with more teeth turns slower. Two gears with outside teeth (an external pair) turn opposite ways. A gear inside a ring (an internal pair) turns the ring the same way.', figure: 'turning',
      equations: ['External pair: ω2/ω1 = −z1/z2', 'Internal pair: ω2/ω1 = +z1/z2'],
      check: { task: 'The driver has 20 teeth and the driven gear has 60. Both have outside teeth. What does the driven gear do?', options: ['It turns three times as fast, the opposite way.', 'It turns at one third of the speed, the same way.', 'It turns at one third of the speed, the opposite way.'], answer: 2,
        replies: ['Not quite. The way is right, but a larger gear does not turn faster. Its longer rim takes more time for one turn.', 'Not quite. The speed is right. Now look at P: the rims move together there, but the shafts are on opposite sides.', 'Right. More teeth mean fewer turns, and outside teeth reverse the motion.'] },
      body: ['Each tooth of the driver pushes one tooth of the driven gear past P. So the same number of teeth pass P on both gears. The gear with fewer teeth must make more turns.', 'In an external pair P lies between the two shafts. The rims move the same way at P, so the gears turn opposite ways. The minus sign says this.', 'In an internal pair both shafts lie on the same side of P. The gears then turn the same way, and the sign is plus.', 'The gear ratio G is a different number. It is the larger tooth count over the smaller one, so it is never below 1 and has no sign. It does not tell you which gear drives.'],
      example: `${w.z1} teeth drive ${w.z2} teeth, both outside: ω2/ω1 = −${w.z1}/${w.z2} = ${fig(w.e, 4)}. If the ${w.z2}-tooth gear drives instead, ω2/ω1 = −${w.z2}/${w.z1} = ${fig(up.omega2OverOmega1, 4)}. The gear ratio is ${fig(up.gearRatio, 1)} in both cases.` },
    { id: 'distance', title: 'Centre distance, and which gears can mesh', gist: 'At the standard distance the two pitch circles touch, so the pitch radii fix the distance between the shafts. The teeth must also be spaced alike.', figure: 'distances',
      equations: ['External pair: a = m × (z1 + z2) / 2', 'Internal pair: a = m × (z2 − z1) / 2'],
      check: { task: 'Two gears have the same pitch diameter but different modules. Can they mesh?', options: ['Yes, because they are the same size.', 'No, because their teeth are spaced differently.', 'Yes, if the shafts are moved a little.'], answer: 1,
        replies: ['Not quite. The gears are the same size, but their teeth are not. A tooth will not fit the space it meets.', 'Right. A different module means a different pitch, so the teeth soon run into each other.', 'Not quite. Moving the shafts does not change the spacing of the teeth on either gear.'] },
      body: ['In an external pair the shafts are on opposite sides of P, so you add the pitch radii. In an internal pair they are on the same side, so you subtract. The ring must have more teeth than the gear inside it.', 'Two standard gears can mesh only if they have the same module and the same pressure angle. Then their base pitches are equal, and each tooth arrives when the next space is ready.', 'The numbers of teeth do not have to match.'],
      example: `With m = ${w.moduleMm} mm, ${w.z1} and ${w.z2} outside teeth need a = ${w.moduleMm} × (${w.z1} + ${w.z2}) / 2 = ${fig(w.a, 2)} mm. With m = ${i.moduleMm} mm, ${i.z1} teeth inside a ring of ${i.z2} need a = ${i.moduleMm} × (${i.z2} − ${i.z1}) / 2 = ${fig(i.a, 2)} mm.` },
    { id: 'choose', title: 'Choosing tooth counts', gist: 'The centre distance fixes the sum of the teeth, and the ratio fixes how to share it. The answer must be whole numbers.',
      equations: ['z1 + z2 = 2 × a / m'],
      check: { task: 'The sum of the teeth must be 50 and the ratio z1 : z2 must be 1 : 2. Is there a pair?', options: ['Yes: 17 and 33.', 'No pair of whole numbers does both.', 'Yes: 16.7 and 33.3.'], answer: 1,
        replies: ['Not quite. The sum is right, but 17 to 33 is not exactly 1 to 2.', 'Right. The 50 teeth are 1 + 2 = 3 equal parts, and one part would be 16.67 teeth, so another module or centre distance is needed.', 'Not quite. A gear has a whole number of teeth.'] },
      body: ['For an external pair, first find z1 + z2 from the centre distance and the module. If this is not a whole number, no pair fits.', 'Next write the ratio z1 : z2 in its smallest whole numbers and add them. This gives the number of equal parts. Divide the sum of the teeth by it.', 'If one part is a whole number, multiply to get z1 and z2. If it is not, no pair gives exactly this ratio at this distance. Change the module or the distance.'] },
  ],
  recap: {
    ideas: ['Two gears in mesh move like two cylinders that roll without slipping. The cylinders are the pitch circles.', 'The same number of teeth pass the pitch point on both gears, so the gear with more teeth turns slower.', 'Outside teeth reverse the motion. A gear inside a ring does not.', 'The tooth counts give the size of ω2/ω1, and the kind of pair gives its sign. The module changes only the sizes.', 'Two standard gears can mesh only with the same module and the same pressure angle.'],
    formulas: [['Pitch diameter', 'd = m × z', 'Any spur gear'], ['Circular pitch', 'p = π × m', 'Measured on the pitch circle'], ['Base pitch', 'pb = p × cos φ', 'Equal on two gears that mesh'], ['ω2/ω1, external', '−z1/z2', 'Gear 1 drives. Opposite ways'], ['ω2/ω1, internal', '+z1/z2', 'Gear 1 drives inside ring 2. Same way'], ['Centre distance, external', 'a = m × (z1 + z2) / 2', 'Standard distance: the pitch circles touch'], ['Centre distance, internal', 'a = m × (z2 − z1) / 2', 'Standard distance. The ring has more teeth'], ['Pitch-line speed', 'v = ω1 × r1', 'ω1 in rad/s without its sign, r1 in metres']],
    mistakes: [{ wrong: 'The bigger gear turns faster.', right: 'It turns slower. Both rims have the same speed, and the bigger gear has a longer rim.' }, { wrong: 'Two gears always turn the same way.', right: 'They do only when one is inside a ring. Two gears with outside teeth turn opposite ways.' }, { wrong: 'Larger teeth change the speed.', right: 'The module changes the sizes. The size of the velocity ratio depends only on the tooth counts.' }, { wrong: 'Any two gears will mesh.', right: 'Standard gears need the same module and the same pressure angle.' }],
    limits: 'The model uses two pitch circles and rigid teeth without play, at the standard centre distance. It does not show whether the teeth foul each other or whether contact is continuous. Later topics in this chapter look at the shape of the teeth.',
    recall: [
      { objective: 'LO1', prompt: 'Name the four circles of an 18-tooth gear from the centre outward.', answer: 'Root, base, pitch and tip. The base circle is inside the pitch circle. On gears with many teeth it can lie inside the root circle too.' },
      { objective: 'LO2', prompt: 'What does the minus sign in ω2/ω1 tell you?', answer: 'The two gears turn opposite ways. This happens when both have outside teeth.' },
      { objective: 'LO3', prompt: 'Why do you subtract the pitch radii for a gear inside a ring?', answer: 'Both shafts are on the same side of the pitch point, so the distance between them is the difference of the two radii.' },
      { objective: 'LO4', prompt: 'When does a design with a given ratio and centre distance have no answer?', answer: 'When the sum of the teeth is not whole, or cannot be shared into whole numbers in the required ratio.' },
    ],
  },
};

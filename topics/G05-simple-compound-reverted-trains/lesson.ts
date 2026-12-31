// G05 reading content: Overview, Concepts and Recap. Plain English for a second-year student. Numbers in the examples come from the model through
// content.ts and are checked by tests/content.test.ts. Wording is draft and has had no faculty review.
import type { LessonData } from '../../src/shared/gears/lesson';
import { DESIGNS, design, show } from './content';
import { fig, ratio } from './view';

const c = show('W2'), i = show('W1'), v = show('W3'), two = show('P3'), inside = show('T6'), d = design(DESIGNS.W4).answer;
const [c1, c2] = c.stages as [typeof c.stages[number], typeof c.stages[number]], [v1, v2] = v.stages as [typeof v.stages[number], typeof v.stages[number]], [m1, m2] = two.stages as [typeof two.stages[number], typeof two.stages[number]], [r1, r2] = inside.stages as [typeof inside.stages[number], typeof inside.stages[number]];
const rpm = (x: number) => fig(x, 1) + ' rev/min';

export const lesson: LessonData = {
  topicId: 'G05',
  overview: {
    question: 'How do several gears share one large change of speed?',
    paragraphs: [
      'The motor of a small crane turns more than a thousand times a minute. Its drum must turn about a hundred times. One pair of gears could do this, but the second gear would be very large.',
      'So the change is shared by two or three pairs in a row. This is a gear train. You need to know how fast the last shaft turns, which way it turns, and where it is.',
    ],
    guess: `A gear with ${i.stages[0]!.driver} teeth drives a gear with ${i.stages[1]!.driven} teeth. You put a third gear between them. Does the last gear now turn slower? Does it turn the same way as before?`,
    guessNote: 'Write your guess down. The second activity of the experiment will show you.',
    figure: 'compound', figureTitle: 'A train of four gears on three shafts',
    prior: [{ to: '/lab/G01/concepts', label: 'Gear terminology and ratio', text: 'You need ω2/ω1 of one pair with its sign, and the centre distance of a pair.' }],
  },
  scope: 'This topic treats rigid gears on fixed shafts at steady speed. It does not check whether a gear runs into another shaft, whether teeth foul each other, or how strong the gears are. Trains whose shafts move round each other are a later topic. Draft content, faculty review pending.',
  symbols: [
    ['Stage', 'One pair of gears in mesh', 'none'], ['z1, z2', 'Teeth of the driver and of the driven gear of stage 1', 'none'], ['z3, z4', 'Teeth of the driver and of the driven gear of stage 2', 'none'],
    ['n1, n2, n3', 'Speeds of shafts 1, 2 and 3, all seen from the same end, anticlockwise positive', 'rev/min'], ['ω2/ω1', 'Speed of shaft 2 over speed of shaft 1, with its sign', 'none'], ['ω_out/ω_in', 'Train value: speed of the last shaft over speed of the first, with its sign', 'none'],
    ['m1, m2', 'Modules of stage 1 and stage 2', 'mm'], ['a1, a2', 'Centre distances of stage 1 and stage 2', 'mm'], ['S', 'Tooth sum of a stage: driver teeth plus driven teeth', 'none'],
  ],
  concepts: [
    { id: 'shaft', title: 'Two gears on one shaft turn together', gist: 'A gear train passes motion from shaft to shaft. A mesh can change the speed and the direction. A shaft cannot.', figure: 'compound',
      check: { task: 'Shaft 2 carries a gear with 54 teeth and a gear with 20 teeth. How do their speeds compare?', options: ['The 20-tooth gear turns faster.', 'They turn at the same speed, the same way.', 'They turn at the same speed, opposite ways.'], answer: 1,
        replies: ['Not quite. That is true for two gears in mesh. These two are fixed to one shaft.', 'Right. Both are fixed to the shaft, so they make every turn together.', 'Not quite. Only gears that mesh can turn opposite ways. These two do not touch each other.'] },
      body: ['Each pair of gears in mesh is one stage. The driven gear of stage 1 turns shaft 2. A second gear on shaft 2 is the driver of stage 2.', 'A train with two gears on at least one inner shaft is a compound train. A train with one gear on every shaft is a simple train.', 'Go through a train one mesh at a time. Find the speed of shaft 2 first, then use it as the input of stage 2.'],
      example: `${c1.driver} teeth drive ${c1.driven}, and on the same shaft ${c2.driver} teeth drive ${c2.driven}. The input is ${rpm(c.rpm)}. Shaft 2: −${c1.driver} / ${c1.driven} × ${c.rpm} = ${rpm(c.n[1]!)}. Shaft 3: −${c2.driver} / ${c2.driven} × (${fig(c.n[1]!, 1)}) = ${rpm(c.n[2]!)}.` },
    { id: 'value', title: 'The train value is a product', gist: 'Multiply the ratios of all the meshes. The sign tells you whether the last shaft turns the same way as the first.',
      equations: ['ω_out/ω_in = ω2/ω1 × ω3/ω2 × …', 'Size: teeth of all drivers multiplied / teeth of all driven gears multiplied', 'Sign: minus for an odd number of external meshes, plus for an even number'],
      check: { task: 'Stage 1 makes the speed three times smaller and stage 2 makes it four times smaller. What do both do together?', options: ['Seven times smaller.', 'Twelve times smaller.', 'Four times smaller, because the last stage decides.'], answer: 1,
        replies: ['Not quite. The numbers were added. Stage 2 works on a speed that is already three times smaller.', 'Right. A quarter of a third is a twelfth.', 'Not quite. Stage 2 does not start from the input speed. It starts from the speed of shaft 2.'] },
      body: ['The speed of shaft 2 is the input speed times ω2/ω1. The speed of shaft 3 is that result times ω3/ω2. So the ratios multiply.', 'Two gears with outside teeth in mesh are an outside pair. Their mesh is external, and each external mesh reverses the direction. A gear inside a ring does not. Two reversals bring back the first direction.', 'A size below 1 means that the train slows the motion down.'],
      example: `For the train above, ${c1.driver} / ${c1.driven} × ${c2.driver} / ${c2.driven} = ${ratio(c.e)}. There are two external meshes, so the sign is plus.` },
    { id: 'idler', title: 'An idler changes the direction of the last gear, not its speed', gist: 'A gear that is driven on one side and drives on the other is an idler. Its own teeth cancel.', figure: 'idler',
      equations: ['Three gears with outside teeth in a row: ω3/ω1 = (−z1/z2) × (−z2/z3) = +z1/z3'],
      check: { task: 'You replace an idler by one with twice as many teeth. What happens to the last gear?', options: ['It turns at half the speed.', 'It turns the other way.', 'Its speed and direction stay the same.'], answer: 2,
        replies: ['Not quite. The idler itself turns at half the speed. But it has twice as many teeth, so it passes on the same number of teeth.', 'Not quite. The number of meshes did not change, so the number of reversals did not change.', 'Right. The larger idler turns slower, but as many teeth pass as before.'] },
      body: ['The teeth of the idler are in both ratios: once as the driven gear and once as the driver. They cancel.', 'So an idler of any size leaves the size of the train value alone. But it adds one external mesh, and this reverses the last gear.', 'Idlers are used to choose the direction, or to bridge a gap between two shafts.', 'An idler is one gear, so it has one module in both of its meshes. A pair of gears of different size on one shaft is not an idler, and its teeth do not cancel.'],
      example: `${i.stages[0]!.driver} teeth drive an idler with ${i.stages[0]!.driven}, which drives ${i.stages[1]!.driven}. The input is ${rpm(i.rpm)}. The idler turns at ${rpm(i.n[1]!)}. The last gear turns at ${rpm(i.n[2]!)}, which is ${i.stages[0]!.driver} / ${i.stages[1]!.driven} × ${i.rpm} = ${rpm(i.n[2]!)}.` },
    { id: 'loop', title: 'Gears that close a loop can lock', gist: 'Go round a closed loop of gears and count the reversals. If the direction comes back reversed, the gears cannot turn.', figure: 'loop',
      check: { task: 'Three gears with outside teeth each mesh with the other two. Can they turn?', options: ['Yes, slowly.', 'Yes, if the tooth counts are equal.', 'No, they are locked.'], answer: 2,
        replies: ['Not quite. The speed does not matter here. Follow the directions round the loop.', 'Not quite. The tooth counts cancel round the loop. Only the three reversals are left.', 'Right. Three reversals ask gear 1 to turn against itself.'] },
      body: ['Let gear 1 turn anticlockwise. Then gear 2 turns clockwise and gear 3 turns anticlockwise. But gear 3 also meshes with gear 1, and this mesh needs gear 3 to turn clockwise.', 'Both cannot be true, so the only possible speed is zero.', 'Round any closed loop the product of the signed ratios must be +1. With four gears with outside teeth it is +1, so the directions agree. They can turn if the teeth also fit where the loop closes.'] },
    { id: 'reverted', title: 'A reverted train comes back to the first axis', gist: 'In a reverted train the last shaft is in line with the first. Both stages must then have the same centre distance.', figure: 'reverted',
      equations: ['Always: a1 = a2', 'Two outside pairs: m1 × (z1 + z2) = m2 × (z3 + z4)', 'Two outside pairs with one module: z1 + z2 = z3 + z4'],
      check: { task: 'Two outside pairs have the same tooth sum but different modules. Can they make a reverted train?', options: ['Yes, because the tooth sums are equal.', 'No, because the centre distances differ.', 'Yes, because the train value stays the same.'], answer: 1,
        replies: ['Not quite. Larger teeth need more room. Equal sums are enough only when both stages have one module.', 'Right. The larger module gives the larger distance, so the last shaft misses the first.', 'Not quite. The train value says how fast the last shaft turns. It does not say where the shaft is.'] },
      body: ['The middle shaft is parallel to the first. Stage 1 fixes its distance from shaft 1, and stage 2 fixes its distance from shaft 3. If both distances are equal, shafts 1 and 3 can lie on one line.', 'Reverted trains make short gearboxes. A clock uses one, so that the hour hand and the minute hand share one centre.', 'If a stage has a ring, subtract the teeth for that stage. The rule a1 = a2 is still true.', 'Equal distances allow the reverted layout but do not force it. The last shaft can also be placed further along.'],
      example: `One module: with m = ${v1.moduleMm} mm, ${v1.driver} + ${v1.driven} = ${v1.driver + v1.driven} and ${v2.driver} + ${v2.driven} = ${v2.driver + v2.driven}, so both distances are ${fig(v.a[0]!, 2)} mm. Two modules: ${m1.moduleMm} × (${m1.driver} + ${m1.driven}) / 2 = ${fig(two.a[0]!, 2)} mm and ${m2.moduleMm} × (${m2.driver} + ${m2.driven}) / 2 = ${fig(two.a[1]!, 2)} mm. With a ring: ${r1.moduleMm} × (${r1.driver} + ${r1.driven}) / 2 = ${fig(inside.a[0]!, 2)} mm and ${r2.moduleMm} × (${r2.driven} − ${r2.driver}) / 2 = ${fig(inside.a[1]!, 2)} mm.` },
    { id: 'choose', title: 'Choosing the teeth of a train', gist: 'Share the train value between the stages. Then find whole tooth counts that keep to the limits.',
      check: { task: 'Every gear may have from 20 to 60 teeth. How many stages does a train value of 1/12 need at least?', options: ['One.', 'Two.', 'Three.'], answer: 2,
        replies: ['Not quite. One stage can only go down to 20/60, which is 1/3.', 'Not quite. Two stages can only go down to 1/3 × 1/3 = 1/9.', 'Right. Two stages stop at 1/9, and three can go down to 1/27.'] },
      body: ['First check the limits. The smallest value of one stage is the smallest tooth count over the largest. If one stage is not enough, use two and multiply.', 'Choose the share of each stage. For a reverted train with one module, both stages need the same tooth sum S. Cut S into equal parts for each stage.', 'S must be a multiple of both numbers of parts. Take the smallest S for which no gear has too few teeth.', 'Some values have no answer within the limits. Then widen the limits, add a stage, or accept a value close to it.'],
      example: `A reverted train of value 1/${DESIGNS.W4.one} can use ${d[0]} to ${d[1]}, then ${d[2]} to ${d[3]}. The sums are ${d[0]} + ${d[1]} = ${d[0] + d[1]} and ${d[2]} + ${d[3]} = ${d[2] + d[3]}. The product is ${d[0]} / ${d[1]} × ${d[2]} / ${d[3]} = ${ratio(1 / DESIGNS.W4.one)}.` },
  ],
  recap: {
    ideas: ['Two gears on one shaft turn together.', 'The train value is the product of the signed ratios of all meshes.', 'One idler reverses the last gear and leaves the size of its speed alone.', 'A reverted train needs the same centre distance in both stages.', 'Tooth counts are whole numbers, so some train values cannot be reached within given limits.'],
    formulas: [['Train value', 'ω_out/ω_in = ω2/ω1 × ω3/ω2 × …', 'Every mesh counts once, with its sign'], ['Size of the train value', 'driver teeth multiplied / driven teeth multiplied', 'All stages'], ['Sign of the train value', 'plus for an even number of external meshes', 'A ring driven from the inside does not reverse'], ['Simple train', 'size = first teeth / last teeth', 'Every gear between is an idler'], ['Reverted train', 'a1 = a2', 'Two stages, any kind of mesh. Equal distances allow this layout but do not force it'], ['Reverted, outside pairs', 'm1 × (z1 + z2) = m2 × (z3 + z4)', 'Both meshes external'], ['Reverted, one module', 'z1 + z2 = z3 + z4', 'Both meshes external, one module'], ['Closed loop of gears', 'product of signed ratios = +1', 'Otherwise the gears are locked']],
    mistakes: [{ wrong: 'A bigger idler slows the last gear.', right: 'Only the idler itself turns slower. Its teeth cancel in the train value.' }, { wrong: 'The ratios of the stages add up.', right: 'They multiply. Each stage works on the speed that the stage before gives it.' }, { wrong: 'Any four gears can make a reverted train.', right: 'Both stages must have the same centre distance.' }, { wrong: 'A reverted train always has equal tooth sums.', right: 'That rule is for two outside pairs with one module. In every other case compare the centre distances.' }],
    limits: 'The model uses rigid gears on fixed shafts. It does not check whether a gear runs into another shaft, and it says nothing about strength, wear or noise. Values that are only close to the target are not searched.',
    recall: [
      { objective: 'LO1', prompt: 'How do you find the sign of a train value?', answer: 'Count the external meshes. An odd number gives minus and an even number gives plus. A gear inside a ring does not count.' },
      { objective: 'LO2', prompt: 'Why does the size of an idler not matter to the last gear?', answer: 'The idler passes on every tooth it receives. Its tooth count is in one ratio as driven gear and in the next as driver, so it cancels.' },
      { objective: 'LO3', prompt: 'What must be equal in every reverted train?', answer: 'The centre distances of the two stages. Equal tooth sums are enough only for two outside pairs with one module.' },
      { objective: 'LO4', prompt: 'How can you see quickly that two stages are not enough?', answer: 'Divide the smallest allowed tooth count by the largest and square the result. If the target is smaller, two stages cannot reach it.' },
    ],
  },
};

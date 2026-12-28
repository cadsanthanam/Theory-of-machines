// V04 reading content: Overview, Concepts and Recap. The wording is draft/content.md, in plain English for a second-year student; it has had
// no faculty review. Numbers in the examples come from model.ts and are checked against draft/fixtures.json by tests/content.test.ts.
import type { LessonData } from '../../src/shared/gears/lesson';
import { ratiosAt } from './model';
import { HEAVY_C, INSTRUMENT, LIGHT_C, MOUNTS, RIG, atRpm, crossoverRpm, designFor, fig, instrument, machine, naturalRpm, newtons, sig, solved, weightN } from './view';

const rig = solved(RIG), atRes = machine({ speedRadPerS: rig.naturalFrequencyRadPerS }), res = solved(atRes), half = solved(machine({ speedRadPerS: rig.naturalFrequencyRadPerS / 2 }));
const heavyRes = solved({ ...atRes, dampingNsPerM: HEAVY_C }), heavyRun = solved(machine({ dampingNsPerM: HEAVY_C }));
const nRpm = fig(naturalRpm, 0), xRpm = fig(crossoverRpm, 0), floor = (s: { floorForceAmplitudeN?: number }) => newtons(s.floorForceAmplitudeN!);
const spring = sig(rig.springPartN!), damper = sig(rig.damperPartN!), total = sig(rig.floorForceAmplitudeN!), plain = sig(rig.springPartN! + rig.damperPartN!);
const [stiff, , soft] = MOUNTS.map((m) => solved(machine({ stiffnessNPerM: m.k })));
/** The short form at 600 rev/min for a mount, in newtons. */
const short = (r: number) => sig(RIG.forceAmplitudeN / (r * r - 1));
const moving = solved(INSTRUMENT), stretchMm = sig(1000 * moving.mountStretchM!), moveMm = sig(1000 * moving.instrumentSwingM!), benchMm = fig(1000 * INSTRUMENT.baseAmplitudeM, 0);
const wrongStretch = sig(1000 * (INSTRUMENT.baseAmplitudeM - moving.instrumentSwingM!));
const lightlyDamped = sig(ratiosAt(designFor(0).requiredRatio, 0.05).transmissibility);
const slowBench = solved(instrument({ speedRadPerS: 10 }));

export const lesson: LessonData = {
  topicId: 'V04',
  overview: {
    question: 'Do spring mounts always keep a machine’s shaking away from the floor?',
    paragraphs: [
      'A machine with a small out-of-balance stands on four mounts on a workshop floor. Below it, people work at a bench that must stay still. The mounts act as springs and dampers. It seems sensible to stand a shaking machine on springs. Does that always help?',
      'You will find the share of the shaking force that reaches the floor, say when mounts reduce it and when damping helps or hurts, choose mounts that give the reduction you need, and, for a floor that moves, find how much the mounted mass moves and how much the mount stretches.',
    ],
    guess: `The machine shakes with a force of ${RIG.forceAmplitudeN} N. You will run it up from rest. Will the floor feel less than ${RIG.forceAmplitudeN} N at every speed, only above some speed, or at no speed?`,
    guessNote: 'Write your guess down. The experiment will show you.',
    figure: 'rig', figureTitle: 'A machine on spring and damper mounts',
    prior: [{ to: '/lab/V03/concepts', label: 'Forced vibration and resonance', text: 'There a force shook a mass on a spring, and the swing was largest near the natural frequency. Now the question is a different one: how much of the shaking reaches the floor?' }],
  },
  scope: 'The machine here moves only up and down, on ideal spring and damper mounts, on a floor that does not give way. The shaking force keeps the same size at every speed, which is a simplification: a real out-of-balance force grows fast with speed. Only steady running is computed, not the run-up. The numbers belong to this ideal model; they are not measurements. Draft content, faculty review pending.',
  symbols: [
    ['m, k, c', 'mass of the machine, total stiffness and total damping of the mounts', 'kg, N/m, N·s/m'], ['F₀', 'size of the shaking force', 'N'],
    ['ω', 'running speed as an angle each second', 'rad/s (rev/min)'], ['ωn', 'natural frequency of the machine on its mounts', 'rad/s (rev/min)'],
    ['r, ζ', 'frequency ratio ω/ωn and damping ratio c/cc', 'none'], ['TR', 'transmissibility: the share of the shaking force that reaches the floor', 'none'],
    ['isolation', 'the share kept away from the floor, (1 − TR) × 100 %, quoted only when TR is below 1', '%'],
    ['MF', 'magnification factor of Forced vibration and resonance, 1/√((1 − r²)² + (2ζr)²)', 'none'], ['X₀', 'slow-push displacement F₀/k', 'm (mm)'],
    ['mu e', 'out-of-balance: a small mass mu times its distance e from the axis', 'kg·m'], ['FT', 'size of the force on the floor, on top of the weight', 'N'],
    ['X', 'size of the machine’s swing', 'm (mm)'], ['δst', 'how far the weight squeezes the mounts', 'm (mm)'], ['Y, Z', 'size of the floor’s motion; size of the mount’s stretch', 'm (mm)'],
  ],
  concepts: [
    { id: 'paths', title: 'Two paths to the floor', figure: 'paths', gist: 'The mounts pass the shaking to the floor in two ways: through the springs and through the dampers.',
      body: [
        `The rig of this lesson is a 100 kg machine on mounts of 40 kN/m and 400 N·s/m in all, shaken by a force of 200 N. Its natural frequency on the mounts is ${sig(rig.naturalFrequencyRadPerS)} rad/s (${nRpm} rev/min) and ζ = ${sig(rig.dampingRatio)}.`,
        `The springs push harder the further the machine moves. The dampers push harder the faster it moves. The two pushes are a quarter of a cycle apart, so they do not add like two ordinary numbers. At 600 rev/min the springs pass ${spring} N and the dampers ${damper} N, and together the floor feels ${total} N, not ${plain} N. The mounts also carry the machine’s weight, ${sig(weightN)} N, all the time; the shaking part rides on top of it.`,
      ],
      equations: ['FT = X √(k² + (cω)²)'],
      check: { task: `If the springs pass ${spring} N and the dampers ${damper} N, does the floor feel ${plain} N?`, options: ['Yes.', 'No, less.'], answer: 1,
        replies: ['Not quite. The two pushes are not at their largest at the same moment.', `Right. They are a quarter of a cycle apart, so they add like two sides of a right angle: ${total} N.`] } },
    { id: 'transmissibility', title: 'Transmissibility', figure: 'curve', gist: 'Transmissibility TR is the share of the shaking force that reaches the floor.',
      body: [`Here r = ω/ωn and ζ are those of Forced vibration and resonance. At 600 rev/min TR = ${sig(rig.transmissibility!)}: the floor feels ${total} N of the machine’s 200 N.`],
      equations: ['TR = FT/F₀ = √(1 + (2ζr)²)/√((1 − r²)² + (2ζr)²), with r = ω/ωn'],
      check: { task: 'What value of TR would mean the mounts change nothing?', options: ['TR = 0.', 'TR = 1.'], answer: 1,
        replies: ['Not quite. That would mean nothing reaches the floor.', 'Right. The floor would feel the whole shaking force.'] } },
    { id: 'regions', title: 'Three regions', figure: 'regions', gist: 'Mounts can make things better or much worse, depending on the speed.',
      body: [`Running slowly, the floor feels a little more than the shaking force: ${sig(half.transmissibility!)} times at half the natural frequency. Near the natural frequency it feels much more: ${sig(res.transmissibility!)} times, ${floor(res)}, at ${nRpm} rev/min, while the machine swings ${sig(1000 * res.machineSwingM!)} mm. Only above 1.41 times the natural frequency, ${xRpm} rev/min, does the floor feel less than the shaking force, and less still the faster the machine runs. With no damper at all, running exactly at the natural frequency, there is no steady force: it keeps growing.`],
      check: { task: 'A machine on soft mounts runs exactly at the natural frequency on them. Does the floor feel less than the shaking force?', options: ['Yes.', 'No, much more.'], answer: 1,
        replies: ['Not quite. This is where it feels much more.', 'Right. Mounts help only above 1.41 times the natural frequency.'] } },
    { id: 'crossing', title: 'Why every curve crosses at 1.41', figure: 'crossing', gist: 'At r = √2 the floor feels the whole shaking force, whatever the damping.',
      body: ['At r = √2 the term (1 − r²)² equals 1, so the top and the bottom of TR are the same whatever the damping: TR = 1 exactly. Every curve, with any damper or with none, passes through that one point.'],
      check: { task: 'With a much heavier damper, will the curve still pass through TR = 1 at 1.41 times the natural frequency?', options: ['Yes.', 'No.'], answer: 0,
        replies: ['Right. The damping cancels out there.', 'Not quite. Put r = √2 into the formula: the top and the bottom are equal.'] } },
    { id: 'damping', title: 'The price of damping', figure: 'damping', gist: 'Below 1.41 times the natural frequency more damping passes less force; above it, more damping passes more.',
      body: [
        `The heavier damper (${HEAVY_C} N·s/m) cuts the force at ${nRpm} rev/min from ${floor(res)} to ${floor(heavyRes)}, and raises it at 600 rev/min from ${total} N to ${floor(heavyRun)}. So damping helps while the machine runs up through resonance and costs a little at its running speed.`,
        'These are steady values. If a machine is run up quickly, it passes through resonance before the swing has time to build up fully, and the floor feels less than the steady value. Run up slowly, or left near resonance, the floor can feel the full steady value.',
      ],
      check: { task: 'Above 1.41 times the natural frequency, does a heavier damper pass more force or less?', options: ['Less.', 'More.'], answer: 1,
        replies: ['Not quite. That is what happens below 1.41.', 'Right. It ties the machine more firmly to the floor.'] } },
    { id: 'choosing', title: 'Choosing mounts', figure: 'sink', gist: 'To isolate, the machine must run well above its natural frequency on the mounts, so the mounts must be soft.',
      body: [
        `With damping neglected, and r above 1, TR = 1/(r² − 1), so for a required TR you need r = √(1 + 1/TR). Then ωn = ω/r and k = m ωn². The weight squeezes softer mounts further: δst = g/ωn². At 600 rev/min this short form gives ${short(stiff!.frequencyRatio)} N for stiff mounts of 160 kN/m and ${short(soft!.frequencyRatio)} N for soft mounts of 25 kN/m. With dampers of ${LIGHT_C} N·s/m the true values are ${floor(stiff!)} and ${floor(soft!)}. The weight of the machine squeezes the soft mounts ${sig(1000 * soft!.staticDeflectionM)} mm.`,
        `Damping makes the mounts pass a little more than the short form says when it is light, and much more when it is heavier and the machine is far above resonance. For TR = 0.1 with ζ = 0.05 the true TR is ${lightlyDamped}. The soft mounts above have ζ = ${sig(soft!.dampingRatio)} and pass ${floor(soft!)}, not ${short(soft!.frequencyRatio)} N.`,
      ],
      equations: ['TR = 1/(r² − 1), so r = √(1 + 1/TR)', 'ωn = ω/r; k = m ωn²; δst = g/ωn²'],
      check: { task: 'A machine runs well above its natural frequency on its mounts. If the mounts are made a little stiffer, will they pass more shaking to the floor or less?', options: ['More.', 'Less.'], answer: 0,
        replies: ['Right. Stiffer mounts raise the natural frequency, so the machine runs closer to it.', 'Not quite. Holding the machine firmly is not the same as keeping the shaking off the floor.'] } },
    { id: 'floor', title: 'The other way round: a moving floor', figure: 'floor', gist: 'The same number that says how much force reaches the floor says how much floor motion reaches an instrument.',
      body: [`Now the floor moves, Y sin ωt, and an instrument on mounts should stay still. X/Y = TR. A 2 kg instrument on mounts of 800 N/m and 16 N·s/m (ωn = ${sig(moving.naturalFrequencyRadPerS)} rad/s, ζ = ${sig(moving.dampingRatio)}), on a bench that moves ${benchMm} mm at 50 rad/s, moves only ${moveMm} mm.`],
      equations: ['X/Y = TR'],
      check: { task: 'If the bench shakes slowly, will the instrument move less than the bench?', options: ['Yes.', 'No, a little more.'], answer: 1,
        replies: [`Not quite. Below 1.41 times the natural frequency it moves more than the bench: ${sig(1000 * slowBench.instrumentSwingM!)} mm at 10 rad/s.`, 'Right. Slowly shaken, the instrument goes with the bench and a bit beyond.'] } },
    { id: 'stretch', title: 'The stretch of the mount is a separate question', figure: 'stretch', gist: 'A still instrument does not mean a mount that hardly stretches.',
      body: [`The mount stretches by z = x − y, and Z/Y = r² × MF, a different curve from X/Y. For the instrument at 50 rad/s it is ${sig(moving.stretchRatio!)}: the mount stretches ${stretchMm} mm, more than the bench moves, while the instrument hardly moves. It is not ${benchMm} − ${moveMm} = ${wrongStretch} mm, because the instrument and the bench are not in step. Far above resonance Z/Y tends to 1, not 0: the instrument stays still and the bench moves under it.`],
      equations: ['Z/Y = r² × MF'],
      check: { task: 'The instrument hardly moves. Does its mount hardly stretch?', options: ['Yes.', 'No.'], answer: 1,
        replies: ['Not quite. The bench is still moving underneath it.', 'Right. The mount takes up nearly all the floor’s motion.'] } },
  ],
  recap: {
    ideas: [
      'Mounts keep a machine’s shaking from the floor only when it runs faster than 1.41 times the natural frequency of the machine on its mounts. Softer mounts isolate better and let the machine sink further; damping helps through resonance and costs a little at running speed.',
      'The floor gets the spring push and the damper push, a quarter of a cycle apart.',
      'TR = FT/F₀ is the share that gets through; isolation is (1 − TR) × 100 %.',
      'Every curve passes through r = √2, TR = 1.',
      'Below √2 the mounts make things worse; above it they isolate, and damping costs a little.',
      'Above √2, softer mounts isolate better, and the weight squeezes them further.',
      'A moving floor: X/Y is the same TR, but the stretch Z/Y is a different curve.',
    ],
    formulas: [
      ['Transmissibility', 'TR = FT/F₀ = √(1 + (2ζr)²)/√((1 − r²)² + (2ζr)²)', 'steady running'],
      ['Force on the floor', 'FT = X √(k² + (cω)²), not k X', 'steady running'],
      ['Crossover', 'TR = 1 at r = √2', 'any damping'],
      ['Isolation', '(1 − TR) × 100 %', 'r > √2 only'],
      ['Choosing mounts', 'TR = 1/(r² − 1), r = √(1 + 1/TR); ωn = ω/r; k = m ωn²; δst = g/ωn²', 'damping neglected, r above 1'],
      ['Moving floor', 'X/Y = TR; Z/Y = r² × MF', 'floor moving Y sin ωt'],
    ],
    mistakes: [
      { wrong: 'Any spring mount reduces the force.', right: 'Only above 1.41 times the natural frequency.' },
      { wrong: 'More damping always helps.', right: 'Above 1.41 ωn it passes more.' },
      { wrong: 'Stiffer mounts pass less shaking.', right: 'For a machine running well above its natural frequency on the mounts, softer mounts isolate better.' },
      { wrong: 'A still instrument means a mount that hardly stretches.', right: 'The mount takes up the floor’s motion.' },
      { wrong: 'The floor force is the spring force.', right: 'The damper pushes too.' },
    ],
    limits: 'A shaking force of fixed size at every speed (a real out-of-balance force grows with the square of the speed); steady running only, so the force while the machine runs up through resonance is not computed; ideal mounts and a rigid floor; one direction of motion. Nothing here says anything about comfort, noise, wear or safety. Where a machine’s shaking force comes from is taught with balancing.',
    recall: [
      { objective: 'LO1', prompt: `TR = ${sig(solved(atRpm(600)).transmissibility!)} and the shaking force is 200 N. What reaches the floor?`, answer: `${total} N.` },
      { objective: 'LO2', prompt: 'A machine runs at 1.2 times its natural frequency on its mounts. Do the mounts help?', answer: 'No.' },
      { objective: 'LO3', prompt: 'You need more isolation at the same speed: stiffer or softer mounts?', answer: 'Softer.' },
      { objective: 'LO4', prompt: 'Far above resonance, what does Z/Y tend to?', answer: '1.' },
    ],
  },
};

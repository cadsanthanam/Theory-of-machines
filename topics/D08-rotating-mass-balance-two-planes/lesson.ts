// D08 reading text: Overview, Concepts (one quick check each), Recap and the figure captions with their text alternatives.
// The wording is the audited lesson manuscript (draft/content.md). Every number is computed from model.ts and compared with
// draft/fixtures.json by tests/content.test.ts. Wording is draft and has had no faculty review.
import type { LessonData } from '../../src/shared/gears/lesson';
import { DEG } from '../../src/shared/learning/authoring';
import { PRESET } from './model';
import type { Params } from './model';
import { CASES } from './content';
import { at, degrees, fig, kgmm, kgmm2, mm, numberOf, pairCase, sig, solved, speedOf, rpmOf, wrapDeg } from './view';

const shaft = solved(PRESET), masses = PRESET.masses, speed = rpmOf(PRESET.speedRadPerS), twice = 2 * speed;
const omega = PRESET.speedRadPerS;
const kgText = (kg: number) => `${Math.abs(kg * 10 - Math.round(kg * 10)) < 1e-9 ? fig(kg, 1) : String(kg)} kg`;
const mmText = (m: number) => `${fig(mm(m), 0)} mm`;
const deg0 = (rad: number) => fig(rad / DEG, 0);
const listed = (parts: readonly string[]) => (parts.length === 1 ? parts[0]! : `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}`);
const timesWord = (ratio: number) => ['zero', 'one', 'two', 'three', 'four', 'five', 'six'][Math.round(ratio)]!;
const [planeL, planeM] = [PRESET.planes.lM, PRESET.planes.mM];
const span = PRESET.bearings.bM - PRESET.bearings.aM;

// ---- Concept 1: the pair of masses -------------------------------------------------------------------------------------------------
const pair = pairCase(), pairRun = solved(pair);
/** The pull of one of the two masses, as the total force of a shaft that carries it alone. */
const onePull = at({ ...pair, masses: [pair.masses[0]!] }, 0).totalForce;
const pairGap = pair.masses[1]!.axialM - pair.masses[0]!.axialM;
const pairForce = numberOf(pairRun.bearingForceA);

// ---- Concepts 2 and 5: the two couple polygons --------------------------------------------------------------------------------------
const mr = shaft.massRadius.map(kgmm), arms = shaft.arm.map(mm), mrArm = shaft.massRadiusArm.map(kgmm2);
const uz = kgmm2(shaft.couple), uzDeg = degrees(numberOf(shaft.coupleAngle));
const aboutM = solved({ ...PRESET, referenceM: planeM });
/** About plane M every arm is negative: the size of each couple arrow and the angle it is drawn at. */
const turned = aboutM.massRadiusArm.map((v, i) => ({ size: kgmm2(Math.abs(v)), deg: wrapDeg(masses[i]!.angleRad / DEG + (v < 0 ? 180 : 0)) }));
const uzAboutM = kgmm2(aboutM.couple), uzAboutMDeg = degrees(numberOf(aboutM.coupleAngle));

// ---- Concept 4: the balance ----------------------------------------------------------------------------------------------------------
const mass = { L: numberOf(shaft.correctionMassL), M: numberOf(shaft.correctionMassM) };
const balanceMr = { L: kgmm(numberOf(shaft.correctionL)), M: kgmm(numberOf(shaft.correctionM)) };
const balanceDeg = { L: degrees(numberOf(shaft.correctionAngleL)), M: degrees(numberOf(shaft.correctionAngleM)) };
const closing = wrapDeg(uzDeg + 180);
const closingAboutM = wrapDeg(uzAboutMDeg + 180);

/** One mass 100 mm beyond plane L, with planes 500 mm apart: what it puts on each plane, as a multiple of its own m r. */
const overhung = (() => {
  const m = CASES.P003.masses[0], planes = { lM: CASES.P003.planes[0] / 1000, mM: CASES.P003.planes[1] / 1000 };
  const run = solved({ ...PRESET, planes, masses: [{ massKg: m.kg, radiusM: m.mm / 1000, angleRad: m.deg * DEG, axialM: m.z / 1000 }] });
  return { beyond: -m.z, apart: CASES.P003.planes[1] - CASES.P003.planes[0], onL: numberOf(run.correctionL) / run.massRadius[0]!, onM: numberOf(run.correctionM) / run.massRadius[0]! };
})();

// ---- Concept 6: the bearings ------------------------------------------------------------------------------------------------------------
/** What one mass alone puts on each bearing, as an m r in kg·mm and its parts: the force on the bearing divided by ω². */
const shares = masses.map((one) => {
  const q = at({ ...PRESET, masses: [one] }, 0), per = (force: unknown) => kgmm(numberOf(force) / omega ** 2);
  return { a: per(q.bearingForceA), b: per(q.bearingForceB), ax: per(q.bearingForceAX), ay: per(q.bearingForceAY), bx: per(q.bearingForceBX), by: per(q.bearingForceBY) };
});
const force = { a: numberOf(shaft.bearingForceA), b: numberOf(shaft.bearingForceB), aDeg: degrees(numberOf(shaft.bearingForceAAngle)), bDeg: degrees(numberOf(shaft.bearingForceBAngle)) };
const carried = { a: kgmm(force.a / omega ** 2), b: kgmm(force.b / omega ** 2) };
const faster = solved({ ...PRESET, speedRadPerS: speedOf(twice) });
/** Terms of a sum written with their signs: "30.00 − 30.00 − 30.78". */
const added = (values: readonly number[]) => values.map((v, i) => {
  const said = Math.abs(v) < 1e-9 ? '0' : fig(Math.abs(v), 2);
  return i === 0 ? (v < -1e-9 ? '−' : '') + said : `${v < -1e-9 ? '−' : '+'} ${said}`;
}).join(' ');
const total = (values: readonly number[]) => fig(values.reduce((a, b) => a + b, 0), 2);

// ---- Concept 7: planes closer together ----------------------------------------------------------------------------------------------
/** The two planes placed evenly about the middle of the shaft, this far apart in mm. */
export function planesApart(gapMm: number): Params {
  const middle = PRESET.bearings.aM + span / 2;
  return { ...PRESET, planes: { lM: middle - gapMm / 2000, mM: middle + gapMm / 2000 } };
}
export const PLANE_GAPS_MM = [600, 300, 100, 10] as const;
const gaps = PLANE_GAPS_MM.map((gap) => {
  const run = solved(planesApart(gap));
  return { gap, l: numberOf(run.correctionMassL), m: numberOf(run.correctionMassM) };
});


const BEARINGS_BEFORE = `At ${fig(speed, 0)} rev/min the three-mass shaft pushes bearing A with ${sig(force.a)} N toward ${fig(force.aDeg, 1)}° and bearing B with ${sig(force.b)} N toward ${fig(force.bDeg, 1)}°, angles measured on the shaft; both forces turn with it.`;
/** The text alternative of each still of the bearing forces: the one after balancing does not repeat the forces before it. */
export const BEARING_STILLS = {
  before: BEARINGS_BEFORE,
  after: 'The same shaft with its balance masses in planes L and M: neither bearing is pushed.',
} as const;
export interface FigureText { readonly title: string; readonly text: string }
/** Captions and text alternatives. The drawings themselves are made on screen from the data in view.ts. */
export const FIGURES: Readonly<Record<string, FigureText>> = {
  shaft: { title: 'The shaft of this topic', text: `A shaft on two bearings, ${mmText(span)} apart. Three masses sit along it: ${masses.map((m, i) => `${kgText(m.massKg)} at ${mmText(m.axialM)}${i === 0 ? ' from bearing A' : ''}, ${mmText(m.radiusM)} from the axis, at ${deg0(m.angleRad)}°`).join('; ')}. Balance masses may be fixed in plane L at ${mmText(planeL)} or plane M at ${mmText(planeM)}. Angles are measured counter-clockwise, seen from the right-hand end.` },
  couplePair: { title: 'Two pulls, two bearing forces', text: `Side view of a shaft with two equal masses on opposite sides, at ${mmText(pair.masses[0]!.axialM)} and ${mmText(pair.masses[1]!.axialM)} along it, turned so that the first is on top. Their outward pulls point opposite ways. The shaft pushes bearing A up and bearing B down, with ${sig(pairForce)} N each at ${fig(speed, 0)} rev/min.` },
  coupleTable: { title: 'The table and the couple polygon', text: `Couple polygon about plane L: an arrow of ${mrArm.map((v, i) => `${sig(v, 4)} kg·mm² at ${deg0(masses[i]!.angleRad)}°`).join(', then ')}. The polygon does not close: the total is ${sig(uz, 4)} kg·mm² at ${fig(uzDeg, 1)}°.` },
  threeShafts: { title: 'Three shafts, three pairs of polygons', text: 'Three cases. First: neither polygon closes; the shaft is unbalanced. Second: the force polygon closes but the couple polygon does not; the shaft is balanced at rest only. Third: both close; the shaft is fully balanced.' },
  closedPolygons: { title: 'The two polygons closed', text: `First the couple polygon is closed by an arrow at ${fig(closing, 1)}°; this gives the balance mass for plane M. Then the force polygon, with that mass in it, is closed by an arrow at ${fig(balanceDeg.L, 1)}°; this gives the balance mass for plane L.` },
  twoReferences: { title: 'Two couple polygons, one answer', text: `Two couple polygons of the same shaft. About plane L: arrows of ${listed(mrArm.map((v, i) => `${sig(v, 4)} kg·mm² at ${deg0(masses[i]!.angleRad)}°`))}, closed by an arrow of ${sig(uz, 4)} at ${fig(closing, 1)}°. About plane M: arrows of ${listed(turned.map((t) => `${sig(t.size, 4)} kg·mm² at ${fig(t.deg, 0)}°`))}, closed by an arrow of ${sig(uzAboutM, 3)} at ${fig(closingAboutM, 1)}°. The shapes differ, but both lead to the same two balance masses.` },
  closerPlanes: { title: 'Closer planes, heavier masses', text: `With the balance planes ${fig(gaps[0]!.gap, 0)} mm apart the masses are about half a kilogram. With them ${fig(gaps[2]!.gap, 0)} mm apart they are about ${fig(gaps[2]!.l, 0)} kg. With them ${fig(gaps[3]!.gap, 0)} mm apart they are about ${fig(gaps[3]!.l, 0)} kg.` },
  bearingForces: { title: 'The force on each bearing', text: `${BEARINGS_BEFORE} After two-plane balancing neither bearing is pushed.` },
  p001Shaft: { title: 'The four masses of worked example 1', text: `Side view: a shaft on bearings at ${CASES.P001.bearings[0]} and ${CASES.P001.bearings[1]} mm, with masses 1 to 4 at ${listed(CASES.P001.masses.map((g) => String(g.z)))} mm. End view: ${listed(CASES.P001.masses.map((g, i) => `mass ${i + 1} at ${g.deg}°`))}.` },
  p002Drawing: { title: 'The drawing of worked example 2', text: `Masses of ${listed(CASES.P002.masses.map((g) => `${kgText(g.kg)} at ${g.z} mm`))} along the shaft, at ${listed(CASES.P002.masses.map((g) => `${g.deg}°`))}; balance planes at ${CASES.P002.planes[0]} and ${CASES.P002.planes[1]} mm; beside them a squared drawing.` },
  p003Overhung: { title: 'The overhung mass of worked example 3', text: `Side view: bearings at ${CASES.P003.bearings[0]} and ${CASES.P003.bearings[1]} mm; mass 1 outside them, ${-CASES.P003.masses[0].z} mm to the left of bearing A; mass 2 at ${CASES.P003.masses[1].z} mm. End view: mass 1 at ${CASES.P003.masses[0].deg}° and mass 2 at ${CASES.P003.masses[1].deg}°.` },
  p004Pair: { title: 'The two masses of worked example 4', text: `Side view: bearings at ${CASES.P004.bearings[0]} and ${CASES.P004.bearings[1]} mm; ${listed(CASES.P004.masses.map((g) => `${kgText(g.kg)} at ${g.z} mm`))}. End view: the two masses opposite each other, at ${listed(CASES.P004.masses.map((g) => `${g.deg}°`))}.` },
};

export const lesson: LessonData = {
  topicId: 'D08',
  overview: {
    question: 'The shaft does not roll on knife edges. Why does it still shake when it spins?',
    paragraphs: [
      'A long fan rotor or a crankshaft carries its masses at different places along the shaft. Such a shaft is spun on a balancing machine that measures the force at each bearing. A shaft can stay wherever you put it on knife edges and still shake its bearings when it runs. In this topic you find out why, and how to stop it.',
      'You will also use two school ideas: the moment (turning effect) of a force about a point, and the way the two supports of a beam share a load.',
    ],
    guess: 'You will balance this shaft with one mass in plane L and one in plane M. Which would you set first: the mass in L, the mass in M, or either one?',
    guessNote: 'Write your guess down. The third activity will test it.',
    figure: 'shaft', figureTitle: FIGURES.shaft!.title,
    prior: [{ to: '/lab/D07/concepts', label: 'Rotating mass balance: one plane', text: 'You added m r as arrows and closed the polygon with one balance mass. Here the masses are spread along a shaft.' }],
  },
  scope: 'This topic treats a stiff shaft that does not bend, point masses and two simple bearings, turning at a constant speed. Nothing here says how much unbalance is safe for a bearing. Draft content, faculty review pending.',
  symbols: [
    ['m, r', 'A mass and the distance of its centre from the shaft axis; their product m r is in kg·mm', 'kg, mm'],
    ['θ', 'Where a mass is round the shaft, measured from the shaft’s 0° line, counter-clockwise, seen from the right-hand end', 'degrees'],
    ['z', 'The position of a mass along the shaft, measured from the point z = 0 (at bearing A, where there are bearings), positive to the right', 'mm'],
    ['reference plane', 'A plane across the shaft that you choose to measure from', 'none'],
    ['arm', 'z of the mass minus z of the reference plane; negative for a mass to the left of the plane', 'mm'],
    ['ω', 'The shaft speed in radians per second: ω = rev/min × π/30', 'rad/s'],
    ['U', 'The total of the m r arrows, added head to tail', 'kg·mm'],
    ['U_z', 'The total of the m r × arm arrows about a reference plane; the small z is only part of its name', 'kg·mm²'],
    ['couple', 'Two equal, opposite forces along different lines, and their turning effect. The couple polygon and its couple arrows are named after it, but their sizes are m r × arm, in kg·mm²', 'N·m'],
    ['L and M', 'The two planes that take the balance masses; L is nearer the left end', 'none'],
    ['A and B', 'The two bearings that carry the shaft; A is the left one', 'none'],
    ['force on a bearing', 'The force the turning masses put on that one bearing. The two bearing forces, added as arrows, make ω² times U: the force on the two bearings together of the one-plane topic. You may see the product m r × arm written m r z elsewhere; the z there means the arm, not the position.', 'N'],
  ],
  concepts: [
    { id: 'couple', title: 'Balanced at rest, still shaking', gist: 'A closed force polygon does not mean a quiet shaft: two equal pulls at different places make a couple.', figure: 'couplePair',
      check: { task: 'These two masses balance on knife edges. Will the bearings feel anything when the shaft spins?', options: ['Nothing: the two pulls cancel.', 'A push on each bearing, the two pushes opposite ways.', 'A push on each bearing, both the same way.'], answer: 1,
        replies: ['Not quite. The pulls cancel as forces, but they act at different places along the shaft.', 'Right. The two pulls make a couple, and the bearings hold it with equal and opposite pushes.', 'Not quite. The two pulls are equal and opposite, so the two pushes cannot add in one direction.'] },
      body: [
        `Take a shaft on two bearings, A and B, ${mmText(span)} apart. It carries two equal masses, ${kgText(pair.masses[0]!.massKg)} each, both ${mmText(pair.masses[0]!.radiusM)} from the axis, on opposite sides of the shaft. One is ${mmText(pair.masses[0]!.axialM)} from bearing A and the other ${mmText(pair.masses[1]!.axialM)} from it.`,
        `Each mass has m r = ${fig(kgmm(pairRun.massRadius[0]!), 0)} kg·mm, and the two point opposite ways, so they add to nothing. On knife edges the shaft stays wherever you put it.`,
        `Now spin it at ${fig(speed, 0)} rev/min (ω = ${fig(omega, 2)} rad/s). Each mass pulls outward with m r ω² = ${fig(pairRun.massRadius[0]!, 3)} × ${fig(omega, 2)}² = ${fig(onePull, 0)} N, with m r in kg·m. The two pulls are equal and opposite, but they act ${fig(pairGap, 3)} m apart along the shaft. Together they try to tip the shaft end over end, with a couple of ${fig(onePull, 0)} N × ${fig(pairGap, 3)} m = ${fig(pairRun.coupleMoment, 0)} N·m. The bearings, ${fig(span, 3)} m apart, have to hold that couple, so each is pushed with ${fig(pairRun.coupleMoment, 0)} ÷ ${fig(span, 3)} = ${fig(pairForce, 0)} N, one bearing one way and the other the opposite way. The push turns with the shaft, once every turn.`,
        'A pair of equal, opposite forces that act along different lines is called a couple.',
        'A common wrong idea is that "balanced at rest" means "balanced when running". No: the knife-edge test only shows that the m r add to nothing. It cannot see where along the shaft each mass is.',
      ] },
    { id: 'arm', title: 'The arm, and the arrow m r × arm', gist: 'Measure each mass from a reference plane; multiply m r by that arm and draw it as an arrow, turned round if the arm is negative.', figure: 'coupleTable',
      equations: ['arm = z of the mass − z of the reference plane', 'U_z = Σ m r × arm, added as arrows'],
      check: { task: 'A mass sits to the left of the plane you measure from. Will its arrow point the same way as the mass, or the opposite way?', options: ['The same way as the mass.', 'The opposite way.'], answer: 1,
        replies: ['Not quite. A mass to the left has a negative arm, and a negative arm turns its arrow round.', 'Right. Its arm is negative, so its arrow is turned right round.'] },
      body: [
        'How much a pull tips the shaft depends on where it acts. So pick a reference plane across the shaft and measure each mass from it. The arm of a mass is its z minus the z of the reference plane: positive for a mass to the right of the plane, negative for a mass to the left.',
        'For each mass, multiply m r by the arm. Draw this product as an arrow: in the direction of the mass, if the arm is positive; turned right round (direction + 180°), if the arm is negative, with the size of the product as its length; no arrow at all, if the mass is in the reference plane.',
        'Add these arrows head to tail. This is the couple polygon, and its total is written U_z. Leave ω² out until the end, as before: at a speed ω, the turning moment of the pulls about the reference plane has the size ω² times the size of U_z, in N·m, with U_z in kg·m². (Drawn as an arrow, that moment lies a quarter turn ahead of U_z. For balancing only the arrows matter.)',
      ],
      example: `For the three-mass shaft, taking plane L (at z = ${mmText(planeL)}) as the reference: the arms are ${listed(arms.map((v) => fig(v, 0)))} mm, each m r is ${fig(mr[0]!, 0)} kg·mm, and m r × arm is ${listed(mrArm.map((v) => fig(v, 0)))} kg·mm². All three have the same m r, but the third has ${timesWord(mrArm[2]! / mrArm[0]!)} times the m r × arm of the first, because it is ${timesWord(arms[2]! / arms[0]!)} times as far from the reference plane. Added as arrows, U_z = ${sig(uz, 4)} kg·mm² at ${fig(uzDeg, 1)}°. At ${fig(speed, 0)} rev/min that is a turning moment of ${fig(shaft.coupleMoment, 0)} N·m about plane L.` },
    { id: 'states', title: 'Static and dynamic balance', gist: 'A closed force polygon means balanced at rest; the couple polygon must close too for the shaft to run quietly.', figure: 'threeShafts',
      check: { task: 'If the force polygon closes, must the couple polygon close too?', options: ['Yes.', 'No.'], answer: 1,
        replies: ['Not quite. Masses at different places can cancel as forces and still make a couple.', 'Right. The pair of masses on opposite sides of the shaft closes its force polygon and not its couple polygon.'] },
      body: [
        'A shaft has two polygons: the force polygon, the arrows m r, whose total is U, and the couple polygon, the arrows m r × arm, whose total is U_z.',
        'When the force polygon is closed (U = 0), U_z comes out the same about every reference plane. It then belongs to the shaft itself: ω² U_z is the couple on the shaft, in N·m.',
        'A shaft that is balanced at rest only cannot be put right with one balance mass. One more mass would add an arrow to the force polygon and open it again.',
        'Two common wrong ideas. "One balance plane is enough if the masses are close together along the shaft." If they are at different places at all, closeness makes the couple small, not zero. "A couple can be cancelled by a single mass." It cannot: cancelling a couple needs balance masses in two different planes, with equal and opposite m r.',
      ] },
    { id: 'planes', title: 'Two planes: couple first, then force', gist: 'Take moments about one balance plane: the couple polygon gives the other mass, then the force polygon gives the first.', figure: 'closedPolygons',
      check: { task: 'If you take moments about plane L, which balance mass do you find first?', options: ['The one in plane L.', 'The one in plane M.'], answer: 1,
        replies: ['Not quite. The mass in L has no arm about L, so the couple polygon cannot give it.', 'Right. The mass in L has no arm about L, so the couple polygon has only the M mass left to find.'] },
      body: [
        'Choose two planes across the shaft for the balance masses: L, nearer the left end, and M. They must be at different places, but they need not be planes that hold any of the masses.',
        'Take moments about plane L. The balance mass in L has no arm there, so it adds nothing to the couple polygon. That leaves one unknown.',
        'Draw the couple polygon of the masses about L, and close it with one more arrow, from the last head back to the start. That arrow is m r of the balance mass in M, times the distance from L to M. Divide by the distance to get m r for plane M.',
        'Add that m r arrow to the force polygon. Close the force polygon: the closing arrow is m r for plane L. Divide each m r by the radius at which the balance mass goes.',
        'A common wrong idea is that the balance masses must go in the planes of the masses. They go in any two different planes you choose.',
      ],
      example: `For the three-mass shaft, with balance masses at ${mmText(PRESET.correctionRadii.lM)}: the arrow that closes the couple polygon is ${sig(uz, 4)} kg·mm² at ${fig(closing, 1)}°. Divided by ${fig(mm(planeM - planeL), 0)} mm it gives ${sig(balanceMr.M, 4)} kg·mm for plane M. The force polygon is then closed by ${sig(balanceMr.L, 4)} kg·mm at ${fig(balanceDeg.L, 1)}° in plane L. So the balance masses are ${sig(mass.L)} kg at ${fig(balanceDeg.L, 1)}° in L and ${sig(mass.M)} kg at ${fig(balanceDeg.M, 1)}° in M.` },
    { id: 'anyPlane', title: 'Any reference plane gives the same answer', gist: 'The couple polygon depends on the plane you take moments about; the balance masses do not.', figure: 'twoReferences',
      check: { task: 'If you take moments about M instead of L, will the balance masses change?', options: ['Yes, the couple polygon changes, so the masses change.', 'No, the same two masses come out.'], answer: 1,
        replies: ['Not quite. The polygon does change, but it now gives the other mass, and the answer is the same.', 'Right. The polygon differs, and both lead to the same two balance masses.'] },
      body: [
        'You may take moments about plane M instead. Now the balance mass in M has no arm, so you find the L mass first.',
        `The couple polygon looks quite different. For the three-mass shaft all three masses are to the left of M, so every arm is negative and every arrow is turned round: ${listed(turned.map((t) => `${fig(t.size, 0)} kg·mm² at ${fig(t.deg, 0)}°`))}. The total is ${sig(uzAboutM, 3)} kg·mm² (${fig(uzAboutM, 0)} before rounding) at ${fig(uzAboutMDeg, 1)}°.`,
        `Take care with the last step. The L balance mass is also to the left of M, so it too has a negative arm: the arrow that closes the polygon (pointing to ${fig(closingAboutM, 1)}°) is that mass turned round. The mass itself goes at ${fig(balanceDeg.L, 1)}°, with m r = U_z ÷ ${fig(mm(planeM - planeL), 0)} = ${fig(uzAboutM, 0)} ÷ ${fig(mm(planeM - planeL), 0)} = ${sig(balanceMr.L, 4)} kg·mm. It is the same answer as before.`,
        `Another way to see it: each mass is shared between the two planes like a load on a beam. A mass between L and M is shared in two parts. A mass outside the planes puts more than its own m r on the nearer plane, and a pull the other way on the farther one. For planes ${overhung.apart} mm apart, a mass ${overhung.beyond} mm beyond L puts ${fig(overhung.onL, 1)} times its m r on plane L and ${fig(overhung.onM, 1)} times the other way on plane M.`,
        'A common wrong idea is that the answer depends on which plane you take moments about. The couple polygon depends on it; the balance masses do not.',
      ] },
    { id: 'bearings', title: 'The force on each bearing', gist: 'Share each pull between the two bearings like a load on a beam, add the shares as arrows, and multiply by ω².', figure: 'bearingForces',
      equations: ['share on B = z ÷ (distance from A to B)', 'force = ω² × the total of the shares, added as arrows'],
      check: { task: `After two-plane balancing at ${fig(speed, 0)} rev/min, what happens at ${fig(twice, 0)} rev/min?`, options: ['Each bearing still feels nothing.', 'Each bearing is pushed again, because the speed has changed.', 'Each bearing is pushed four times as hard as before balancing.'], answer: 0,
        replies: ['Right. Both polygons are closed, and they stay closed at every speed, because the speed is not in them.', 'Not quite. The speed multiplies U and U_z, and both are zero after balancing.', 'Not quite. Four times as hard is what the shaft would do if you had not balanced it.'] },
      body: [
        `Each bearing carries part of every pull, just as the two supports of a beam share a load. A pull near bearing B goes mostly to B. With bearings A and B a distance apart, a pull at distance z from A puts the share z ÷ (that distance) on B and the rest on A.`,
        'Add the shared pulls as arrows at each bearing. All of them turn with the shaft, so each bearing feels a force of steady size that turns once every turn.',
        `For the three-mass shaft, with bearing A at z = ${fig(mm(PRESET.bearings.aM), 0)} and bearing B at ${mmText(PRESET.bearings.bM)}:`,
        `At B: x: ${added(shares.map((s) => s.bx))} = ${total(shares.map((s) => s.bx))}; y: ${added(shares.map((s) => s.by))} = ${total(shares.map((s) => s.by))} kg·mm. The total is ${sig(carried.b, 4)} kg·mm at ${fig(force.bDeg, 1)}°.`,
        `At A: x: ${added(shares.map((s) => s.ax))} = ${total(shares.map((s) => s.ax))}; y: ${added(shares.map((s) => s.ay))} = ${total(shares.map((s) => s.ay))} kg·mm. The total is ${sig(carried.a, 4)} kg·mm at ${fig(force.aDeg, 1)}°.`,
        `At ${fig(speed, 0)} rev/min, ω = ${fig(omega, 2)} rad/s. With m r in kg·m: at B, ${fig(omega, 2)}² × ${fig(carried.b / 1000, 5)} = ${fig(force.b, 0)} N; at A, ${fig(omega, 2)}² × ${fig(carried.a / 1000, 5)} = ${fig(force.a, 0)} N. Each force points the way its total points, and turns with the shaft.`,
        'If the bearings are in the balance planes, each bearing feels ω² times the m r of its own plane’s balance mass. A shaft balanced at rest only pushes its two bearings with equal forces in opposite directions: the couple ω² U_z (with U_z in kg·m²) divided by the distance between the bearings. After balancing in two planes, both bearings feel nothing at any speed.',
        `At ${fig(twice, 0)} rev/min the unbalanced shaft would push with ${sig(numberOf(faster.bearingForceA))} N and ${sig(numberOf(faster.bearingForceB))} N, four times as much. The balanced shaft would still push with nothing.`,
        'These are the forces of the shaft on its bearings caused by the masses turning. The steady weight of the rotor is not part of them.',
      ],
      example: `So the three-mass shaft at ${fig(speed, 0)} rev/min pushes bearing A with ${sig(force.a)} N and bearing B with ${sig(force.b)} N.` },
    { id: 'limits', title: 'Limits: why two planes, and a stiff shaft', gist: 'The two planes must be apart, and the closer they are the heavier the balance masses must be.', figure: 'closerPlanes',
      check: { task: 'What happens to the balance masses as the two planes come together?', options: ['They get smaller.', 'They stay the same.', 'They get larger.'], answer: 2,
        replies: ['Not quite. With less distance between them, each mass must pull harder to make the same couple.', 'Not quite. The couple to be made is the same, but the distance it is made over is shorter.', 'Right. The same couple has to be made over a shorter distance.'] },
      body: [
        'Two balance masses in the same plane can only add a force there. They cannot make a couple, because there is no distance between them along the shaft. So the two planes must be apart.',
        `The closer the planes, the heavier the masses must be to make the same couple. For the three-mass shaft, with the two planes placed evenly about the middle of the shaft and masses at ${mmText(PRESET.correctionRadii.lM)}:`,
        'Halve the distance and the masses roughly double. So choose the planes as far apart as the machine allows.',
        'All of this assumes a stiff shaft that does not bend. A long, thin shaft near its whirling speed, the speed at which it starts to bow out and whip round, bends, and two planes are then not enough.',
        'A common wrong idea is that with heavy enough masses one plane can cancel a couple. No: two masses in one plane have no distance between them along the shaft, so however heavy they are, they make no couple.',
      ] },
  ],
  recap: {
    ideas: ['Balancing the forces stops the rolling. Balancing the couples too stops the shaking. That takes masses in two planes.'],
    formulas: [
      ['Unbalance', 'U = Σ m r, added as arrows', 'All cases'],
      ['Couple-polygon total about a plane', 'U_z = Σ m r × arm, added as arrows; arm = z of the mass − z of the plane; a negative arm turns an arrow round', 'All cases'],
      ['Balanced at rest', 'U = 0', 'What the knife-edge test checks'],
      ['Fully balanced', 'U = 0 and U_z = 0', 'All cases'],
      ['Two balance masses, moments about L', 'M mass: m r = −U_z ÷ (distance L to M); L mass: m r = −U − (M mass m r); each mass = m r ÷ its radius', 'The planes are at different places; any reference plane gives the same answer'],
      ['Bearing forces', 'B: ω² times the total of each m r shared by (z − z_A) ÷ (z_B − z_A), as arrows; A: ω² times the total of the remaining shares', 'Stiff shaft, two simple bearings'],
      ['Balanced at rest only', 'Each bearing ω² U_z ÷ (z_B − z_A), in opposite directions (U_z in kg·m², z in m)', 'U = 0'],
    ],
    mistakes: [
      { wrong: 'A shaft balanced at rest is balanced when running.', right: 'A shaft balanced at rest need not be balanced when running.' },
      { wrong: 'One balance plane is enough if the masses are close together along the shaft.', right: 'One balance plane is not enough for masses at different places along the shaft, however close together they are.' },
      { wrong: 'The balance masses must go in the planes of the masses.', right: 'The balance masses need not go in the planes of the masses.' },
      { wrong: 'The balance masses depend on which plane you take moments about.', right: 'The balance masses do not depend on which plane you take moments about.' },
      { wrong: 'A couple can be cancelled by a single mass.', right: 'A couple cannot be cancelled by a single mass.' },
    ],
    limits: 'A stiff shaft that does not bend, point masses, and two simple bearings (supports that hold the shaft sideways but let it tilt). A long, flexible rotor near its whirling speed, the speed at which it starts to bow out and whip round, needs more than two planes. Nothing here says how much unbalance is safe for a bearing. Next: Reciprocating mass balance asks what happens when the moving mass goes back and forth instead of round.',
    recall: [
      { objective: 'LO1', prompt: 'How do you tell whether a shaft is unbalanced, balanced at rest only, or fully balanced?', answer: 'Add the m r as arrows, then the m r × arm as arrows. An open force polygon means unbalanced; a closed force polygon with an open couple polygon means balanced at rest only; both closed means fully balanced.' },
      { objective: 'LO2', prompt: 'How do you find the two balance masses?', answer: 'Take moments about plane L and close the couple polygon for the M mass. Then put that mass in the force polygon and close it for the L mass.' },
      { objective: 'LO3', prompt: 'How do you find the force on each bearing?', answer: 'Share each pull between the two bearings like a load on a beam, add the shares at each bearing as arrows, and multiply by ω².' },
      { objective: 'LO4', prompt: 'Why is one balance mass not enough, and why must the two planes be apart?', answer: 'A couple can only be cancelled by two equal, opposite m r at different places along the shaft. Two masses in one plane make no couple.' },
    ],
  },
};

// ---- What the Concepts page lays out besides the text ---------------------------------------------------------------------------------
/** The concepts whose question is a prediction prompt of topic SSOT 3.2, asked before the text that answers it (5.5-F36). */
export const PREDICTIONS: ReadonlySet<string> = new Set(['couple', 'arm', 'states', 'planes', 'anyPlane', 'bearings']);
/** How many paragraphs of an explanation set its question up, and so stand above it. */
export const SETUP: Readonly<Record<string, number>> = { couple: 2 };

export interface ConceptTable {
  /** The paragraph of the explanation the table stands after, counted from 1. */
  readonly after: number;
  readonly label: string;
  readonly head: readonly string[];
  readonly rows: readonly (readonly string[])[];
}
/** The tables of the manuscript in concepts 3, 6 and 7. */
export const TABLES: Readonly<Record<string, ConceptTable>> = {
  states: { after: 1, label: 'Table of the three states of a shaft', head: ['Force polygon', 'Couple polygon', 'The shaft is', 'At the bearings'], rows: [
    ['open', 'open or closed', 'unbalanced: it rolls on knife edges', 'a force that turns with the shaft'],
    ['closed', 'open', 'balanced at rest only (static balance)', 'a couple: equal and opposite forces'],
    ['closed', 'closed', 'fully balanced (dynamic balance)', 'nothing, at any speed'],
  ] },
  bearings: { after: 3, label: 'Table of the share of each mass on the two bearings', head: ['Mass', 'm r (kg·mm)', 'angle', `share on B = z ÷ ${fig(mm(span), 0)}`, 'on B (kg·mm)', 'on A (kg·mm)'],
    rows: shares.map((s, i) => [String(i + 1), fig(mr[i]!, 0), `${deg0(masses[i]!.angleRad)}°`, fig(s.b / mr[i]!, 3), fig(s.b, 1), fig(s.a, 1)]) },
  limits: { after: 2, label: 'Table of the balance masses for planes closer together', head: ['Distance between the planes', 'Mass in L', 'Mass in M'],
    rows: gaps.map((g) => [`${g.gap} mm`, `${sig(g.l)} kg`, `${sig(g.m)} kg`]) },
};

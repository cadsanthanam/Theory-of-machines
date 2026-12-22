import { diagram } from '../../src/shared/learning/drawing';
// K04 written sections: Solved problems (K04-W1, W2, P1, P2) and Assessment items (K04-T1 to T8) of the topic SSOT, sections 3.3 and 3.4.
// Every number the learner is marked against is computed here from the K04 model (model.ts); tests/content.test.ts compares them with the values printed in the
// SSOT (reference script). The steps of "By the equations" are worked from the printed figures of the step before, so a learner can repeat them. Open assembly (rocker above the frame line); positions in mm from the crank shaft or from O2. Wording is draft [New], no faculty review.
// Where a question in the SSOT asks the learner to mark a point, here the learner enters its coordinates or distances.
import { centreCount, engineCentres, fourBarCentres, wheelAt } from './model';
import type { Problem } from '../../src/shared/learning/types';
import { DEG, choice, f, item, num } from '../../src/shared/learning/authoring';

type Rig = readonly [number, number, number, number];
/** A number as printed (true minus sign), and the value that print stands for: the next step uses the printed one. */
const t = (x: number, d: number): string => f(x, d).replace('-', '\u2212');
const cut = (x: number, d: number): number => Number(f(x, d));
const sin = (d: number) => Math.sin(d * DEG), cos = (d: number) => Math.cos(d * DEG);
const OPEN = 'open assembly (the rocker above the frame line)', FROM = 'measured anticlockwise from the frame line O2O4';
const SIZE = ' (size only, no sign)', TO_O4 = 'I24 along the frame line from O2 (positive toward O4)';
const FRAME_SLIP = 'Extend the line of the coupler AB, not the crank or the rocker, until it meets the frame line. A point beyond O2, away from O4, has a minus sign.';
const RATIO_SLIP = 'The two links share the velocity of I24. So ω4 = ω2 × (I24 to O2) / (I24 to O4), not the other way up.';
const SENSE_SLIP = 'Outside the two pivots, I24 makes the two links turn the same way. Between them, it makes them turn opposite ways.';
const SAME = 'The same way as the crank', OPP = 'The opposite way to the crank';
const senseField = (same: boolean) => ({ ...choice('sense', 'The rocker turns', [SAME, OPP], same ? 0 : 1), slip: SENSE_SLIP });
const rockerField = (w4: number, decimals = 2) => num('w4', 'Turning speed of the rocker' + SIZE, 'rad/s', Math.abs(w4), decimals, { slip: RATIO_SLIP });

export function engine(rMm: number, lMm: number, thetaDeg: number, omega: number) {
  const c = engineCentres(rMm, lMm, thetaDeg * DEG, omega);
  if (c.status !== 'valid') throw new Error(`K04 content: engine ${c.status} at ${thetaDeg} degrees`);
  return c as Required<Pick<typeof c, 'I13' | 'distA' | 'omega3' | 'I24y' | 'pistonSpeed' | 'A' | 'B'>>;
}
export function four(rig: Rig, thetaDeg: number, omega: number) {
  const c = fourBarCentres(rig, thetaDeg * DEG, omega);
  if (c.status !== 'valid') throw new Error(`K04 content: four-bar ${c.status} at ${thetaDeg} degrees`);
  return c as Required<Pick<typeof c, 'I24' | 'I13' | 'omega3' | 'd12' | 'd14' | 'ratio' | 'sameSense' | 'omega4'>>;
}
const wheel = (R: number, vc: number) => { const w = wheelAt(R, vc); if (!w) throw new Error('K04 content: wheel'); return w; };
const place = (x: number, g: number): number => (x < 0 ? 0 : x > g ? 2 : 1);
const PLACE = ['Outside the pivots, on the side of O2 away from O4', 'Between the two pivots', 'Outside the pivots, on the side of O4 away from O2'];
const placeField = (x: number, g: number) => ({ ...choice('place', 'Where I24 lies on the frame line', PLACE, place(x, g)), slip: 'Draw the linkage to scale and extend the line AB until it crosses the frame line. Then compare the crossing with O2 and O4.' });

function workedEngine(): Problem {
  const r = 40, l = 140, th = 30, w = 100, c = engine(r, l, th, w), v = c.pistonSpeed!;
  // the chain of printed values
  const up = cut(r * sin(th), 2), ax = cut(r * cos(th), 3), xB = cut(ax + Math.sqrt(l * l - up * up), 3), y13 = cut(xB * Math.tan(th * DEG), 2), dist = cut(xB / cos(th) - r, 2), w3 = 4 / (dist / 1000), y24 = cut((up * xB) / (xB - ax), 2);
  return { diagram:diagram('mm',['Rod centre I₁₃',c.I13,'Extend the crank line and the normal through the slider.']),id: 'K04-W1', kind: 'worked', slip: '', explanation: '', prompt: 'Find the piston speed and the rod\'s turning speed from the instantaneous centres of the slider-crank at the instant given. The links are 1 frame, 2 crank, 3 rod and 4 piston.',
    given: ['Slider-crank rig: crank 40 mm, rod 140 mm, in line', 'Crank angle 30° from the extended stop', 'Crank speed 100 rad/s, anticlockwise'],
    fields: [num('i24', 'I24 above the crank shaft', 'mm', c.I24y, 2), num('piston', 'Piston speed', 'm/s', Math.abs(v), 2), num('x13', 'I13, across from the crank shaft', 'mm', c.I13[0], 2), num('y13', 'I13, above the crank shaft', 'mm', c.I13[1], 2), num('d', 'Distance from A to I13', 'mm', c.distA, 2), num('w3', 'Turning speed of the rod' + SIZE, 'rad/s', c.omega3, 2)],
    methods: [
      { name: 'By construction', steps: [
        `Draw the linkage to scale first: the stroke line, and the crank, ${r} mm long, at ${th}°. Then find B on the stroke line, ${l} mm from A.`,
        'The pin A moves at right angles to the crank. So the instantaneous centre of the rod, I13, is on the crank line OA extended.',
        'The piston B moves along the stroke. So I13 is also on the line through B at right angles to the stroke.',
        `The two lines cross at I13 = (${f(c.I13[0], 2)}, ${f(c.I13[1], 2)}) mm from the crank shaft, ${f(c.distA, 2)} mm from A.`,
        'Now find I24. The piston slides on the frame, so I14 is at infinity at right angles to the stroke, and I12 is the crank shaft.',
        'The three-centres rule puts I12, I14 and I24 on one line. That line is the vertical through the crank shaft.',
        `The same rule puts I23 (the pin A), I34 (the pin B) and I24 on one line, the line of the rod. The two lines cross ${f(c.I24y, 2)} mm above the shaft.`] },
      { name: 'By the equations', steps: [
        `The pin: v_A = ω2 × OA = ${w} × ${f(r / 1000, 3)} = ${f(4, 2)} m/s.`,
        `The pin A is ${r} cos ${th}° = ${f(ax, 3)} mm across from the shaft and ${r} sin ${th}° = ${f(up, 2)} mm above it.`,
        `The piston pin B is at ${f(ax, 3)} + √(${l}² − ${f(up, 2)}²) = ${f(xB, 3)} mm from the shaft along the stroke. I13 is directly above B.`,
        `I13 is on the crank line, so its height is ${f(xB, 3)} tan ${th}° = ${f(y13, 2)} mm.`,
        `The shaft to I13 is ${f(xB, 3)} / cos ${th}°. Take away the crank to get A to I13: ${f(xB, 3)} / cos ${th}° − ${r} = ${f(dist, 2)} mm.`,
        `The rod turns about I13: ω3 = v_A / (A to I13) = 4.00 / ${f(dist / 1000, 4)} = ${f(w3, 2)} rad/s. A moves up and to the left below I13, so the rod turns clockwise.`,
        `I24 is where the rod's line meets the vertical through the shaft. The rod's line rises from 0 at B to ${f(up, 2)} mm at A, and goes on rising to the shaft.`,
        `By similar triangles the height of I24 is ${f(up, 2)} × ${f(xB, 3)} / (${f(xB, 3)} − ${f(ax, 3)}) = ${f(y24, 2)} mm.`,
        'I24 is a point of the crank and of the piston, with the same velocity in both. So the piston speed is ω2 × (shaft to I24).',
        `The piston speed is ${w} × ${f(y24 / 1000, 4)} = ${f((w * y24) / 1000, 2)} m/s.`] }
    ] };
}
function workedFour(): Problem {
  const [a, b, c0, g] = [30, 60, 70, 80] as const, th = 300, c = four([a, b, c0, g], th, 10), I13 = c.I13, dA = Math.hypot(I13[0] - a * cos(th), I13[1] - a * sin(th));
  // the chain of printed values; the pin A is below the frame line here
  const ax = cut(a * cos(th), 2), ay = cut(a * sin(th), 2), diag = cut(Math.hypot(g - ax, ay), 2), rise = cut(Math.atan(-ay / (g - ax)) / DEG, 2);
  const cosA = cut((b * b + diag * diag - c0 * c0) / (2 * b * diag), 4), atA = cut(Math.acos(cosA) / DEG, 2), slope = cut(atA + rise, 2), x = cut(ax - ay / Math.tan(slope * DEG), 2);
  return { diagram:diagram('mm',['Frame crossing I₂₄',[c.I24,0],'Extend the coupler to the frame.']),id: 'K04-W2', kind: 'worked', slip: '', explanation: '', prompt: 'Find the rocker\'s turning speed from the instantaneous centre I24 of the four-bar at the instant given. The links are 1 frame, 2 crank, 3 coupler and 4 rocker.',
    given: [`Four-bar rig: crank ${a} mm, coupler ${b} mm, rocker ${c0} mm, frame ${g} mm, ${OPEN}`, `Crank angle ${th}°, ${FROM}`, 'Crank speed 10 rad/s, anticlockwise'],
    fields: [num('d12', 'Distance from I24 to O2', 'mm', c.d12, 2), num('d14', 'Distance from I24 to O4', 'mm', c.d14, 2), rockerField(c.omega4), senseField(c.sameSense)],
    methods: [
      { name: 'By construction', steps: [
        `Draw the linkage to scale first. The pins give four centres at once: I12 is O2, I23 is A, I34 is B and I14 is O4.`,
        'The three-centres rule puts I12, I14 and I24 on one line, the frame line. It also puts I23, I34 and I24 on one line, the coupler line.',
        `Extend the line AB until it meets the frame line. It meets it at I24, ${f(c.d12, 2)} mm from O2 and ${f(c.d14, 2)} mm from O4.`,
        'I24 is a point of the crank and of the rocker with the same velocity. Compare its distances from O2 and O4.',
        `The sixth centre is I13, for the coupler and the frame. By the same rule it is where the lines O2A and O4B meet when they are extended.`,
        `It is at (${t(I13[0], 1)}, ${t(I13[1], 1)}) mm from O2, ${f(dA, 1)} mm from A. So the coupler turns at v_A / (A to I13) = 0.300 / ${f(dA / 1000, 4)} = ${f(Math.abs(c.omega3), 2)} rad/s.`] },
      { name: 'By the equations', steps: [
        `In mm from O2, A is at (${a} cos ${th}°, ${a} sin ${th}°) = (${t(ax, 2)}, ${t(ay, 2)}). It is below the frame line.`,
        `The line from A to O4 is √((${g} − ${t(ax, 2)})² + ${t(-ay, 2)}²) = ${t(diag, 2)} mm long. It rises at tan⁻¹(${t(-ay, 2)} / (${g} − ${t(ax, 2)})) = ${t(rise, 2)}°.`,
        `The cosine rule in triangle ABO4 gives the angle at A. Its cosine is (${b}² + ${t(diag, 2)}² − ${c0}²) / (2 × ${b} × ${t(diag, 2)}) = ${t(cosA, 4)}.`,
        `So the angle at A is cos⁻¹(${t(cosA, 4)}) = ${t(atA, 2)}°. The coupler rises at ${t(atA, 2)}° + ${t(rise, 2)}° = ${t(slope, 2)}°.`,
        `From A the coupler line climbs ${t(-ay, 2)} mm to reach the frame line. It meets it at ${t(ax, 2)} + ${t(-ay, 2)} / tan ${t(slope, 2)}° = ${t(x, 2)} mm from O2.`,
        `This point is I24, by the three-centres rule. Its distance from O4 is ${g} − ${t(x, 2)} = ${t(g - x, 2)} mm.`,
        'I24 has the same velocity in the crank and in the rocker: ω2 × (I24 to O2) = ω4 × (I24 to O4).',
        `ω4 = ω2 × (I24 to O2) / (I24 to O4) = 10 × ${t(x, 2)} / ${t(g - x, 2)} = ${f((10 * x) / (g - x), 2)} rad/s.`,
        `I24 is ${c.sameSense ? 'outside' : 'between'} the two pivots, so the rocker turns ${c.sameSense ? 'the same way as' : 'the opposite way to'} the crank.`] }
    ] };
}
const P1c = four([50, 120, 100, 150], 45, 8);
const P1: Problem = {diagram:diagram('mm',['Frame crossing I₂₄',[P1c.I24,0],'Use the frame direction from the crank pivot.']),id: 'K04-P1', kind: 'practice', prompt: 'Find the instantaneous centre I24 of the crank and the rocker of this four-bar, and the rocker\'s turning speed.',
  given: [`Crank 50 mm, coupler 120 mm, rocker 100 mm, frame 150 mm, ${OPEN}`, `Crank angle 45°, ${FROM}`, 'Crank speed 8 rad/s, anticlockwise'],
  fields: [num('d12', 'Distance from I24 to O2', 'mm', P1c.d12, 2, { slip: 'Extend the line of the coupler AB until it meets the frame line. Measure from there to O2.' }), placeField(P1c.I24, 150), rockerField(P1c.omega4), senseField(P1c.sameSense)],
  hint: 'Extend the coupler\'s line AB to the frame line. The ratio of the two distances from I24 gives the ratio of the turning speeds.',
  slip: 'Check which two distances you used: from I24 to O2 and from I24 to O4. The rocker\'s speed is ω2 × (I24 to O2) / (I24 to O4).', explanation: `I24 is ${f(P1c.d12, 2)} mm from O2. The rocker turns at ${f(Math.abs(P1c.omega4), 2)} rad/s.` };
const RIM_SLIP = 'This point is R across and R above the contact point. Its distance from the contact point is √2 × R, not R or 2R.';
const PAIR_SLIP = 'Each pair of links has one centre, not each link. Count the pairs, with the frame as one of the links.';
const pw = wheel(0.3, 2);
const P2: Problem = {diagram:diagram('m/s',['Wheel top',[wheel(.3,2).top.speed,0],'Take the hub moving right. Measure the radius from the contact.']),id: 'K04-P2', kind: 'practice', prompt: 'A wheel of radius 0.3 m rolls without slipping with its centre moving at 2 m/s. Find its turning speed and the speeds of two points of the rim. Then count centres.',
  given: ['Wheel radius 0.3 m', 'Centre speed 2 m/s', 'A mechanism of four links, and one of six'],
  fields: [num('w', 'Turning speed of the wheel', 'rad/s', pw.omega, 2, { slip: 'The hub is one radius from the contact point. Divide its speed by the radius in metres.' }), num('top', 'Speed of the top of the wheel', 'm/s', pw.top.speed, 1), num('side', 'Speed of a rim point level with the centre', 'm/s', pw.side.speed, 2, { slip: RIM_SLIP }), num('n4', 'Centres of a four-link mechanism', '', centreCount(4), 0, { integer: true, slip: PAIR_SLIP }), num('n6', 'Centres of a six-link mechanism', '', centreCount(6), 0, { integer: true, slip: PAIR_SLIP })],
  hint: 'The contact point is the instantaneous centre of the wheel. Every point moves at ω times its distance from it. The number of centres is n (n − 1) / 2.',
  slip: 'The contact point is the instantaneous centre. The hub is R from it and the top is 2R from it.', explanation: `The wheel turns at ${f(pw.omega, 2)} rad/s. The top moves at ${f(pw.top.speed, 1)} m/s.` };
export const solved: readonly Problem[] = [workedEngine(), workedFour(), P1, P2];

const t1w = wheel(0.25, 3), t2 = engine(50, 175, 50, 80), t5 = four([55, 130, 100, 140], 135, 5), t6 = four([40, 120, 90, 130], 250, 8);
const t7 = 15 * 24 / 56, t8 = 120 * 0.038;
const questions: readonly Problem[] = [
  item('K04-T1', 'LO1', 'A wheel of radius 0.25 m rolls without slipping with its centre moving at 3.0 m/s. Find the speed of the top of the wheel and of a point on the rim level with the centre.',
    [num('top', 'Speed of the top', 'm/s', t1w.top.speed, 1), num('side', 'Speed of the rim point level with the centre', 'm/s', t1w.side.speed, 2, { slip: RIM_SLIP })],
    'If you gave 3.0 for the top: the top is twice as far from the contact point as the hub is, and the contact point does not move.', `The wheel turns at ${f(t1w.omega, 0)} rad/s about the contact point. The top is at 0.5 m from it, so ${f(t1w.top.speed, 1)} m/s.`),
  item('K04-T2', 'LO1', 'Slider-crank with crank 50 mm and rod 175 mm. The crank is at 50° from the extended stop. It turns at 80 rad/s anticlockwise. Find the instantaneous centre I13 of the rod from the two velocity directions, and the size of the rod\'s turning speed.',
    [num('x', 'I13, across from the crank shaft (positive toward the piston)', 'mm', t2.I13[0], 1, { tol: 0.03 }), num('y', 'I13, above the crank shaft', 'mm', t2.I13[1], 1, { tol: 0.03 }), num('d', 'Distance from A to I13', 'mm', t2.distA, 1, { tol: 0.03, slip: 'Measure from the crank pin A, not from the crank shaft. Take the crank length away from the distance to the shaft.' }), num('w3', 'Turning speed of the rod' + SIZE, 'rad/s', t2.omega3, 1, { slip: 'Divide the speed of A by the distance from A to I13, in metres. Give the size only, without a sign.' })],
    'The lines go through each end of the rod, at right angles to the velocities there. The crossing is the instantaneous centre.', `I13 is at (${f(t2.I13[0], 1)}, ${f(t2.I13[1], 1)}) mm, ${f(t2.distA, 1)} mm from A. The rod turns at ${f(t2.omega3, 1)} rad/s, clockwise.`),
  item('K04-T3', 'LO2', 'How many centres has a mechanism of 5 links? Of 6 links?',
    [num('n5', 'Centres of 5 links', '', centreCount(5), 0, { integer: true }), num('n6', 'Centres of 6 links', '', centreCount(6), 0, { integer: true })],
    'If you gave 5 and 6: each pair of links has one centre, not each link.', 'N = n (n − 1) / 2, so 5 links give 10 centres and 6 links give 15.'),
  item('K04-T4', 'LO2', 'In the slider-crank (1 frame, 2 crank, 3 rod, 4 piston), where is the centre I14 of the piston and the frame? Which two centres are not found by inspection?',
    [{ ...choice('i14', 'I14 is', ['At the crank shaft', 'At the crank pin', 'At the piston pin', 'At infinity, at right angles to the stroke', 'At infinity, along the stroke'], 3),
      slips: ['The crank shaft joins the frame and the crank, so it is I12.', 'The crank pin joins the crank and the rod, so it is I23.', 'The piston pin joins the rod and the piston, so it is I34.', '', 'Infinity is right, but the direction is not. The piston moves along the stroke, so its centre is at right angles to the stroke.'] },
    { ...choice('left', 'The two centres still to find', ['I13 and I24', 'I12 and I34', 'I14 and I23'], 0),
      slips: ['', 'I12 is the crank shaft and I34 is the piston pin. A pin is a centre, so both are found by inspection.', 'I23 is the crank pin, and I14 is the centre of the sliding pair. Both are found by inspection.'] }],
    'A sliding pair has its centre at infinity, at right angles to the slide.', 'I12 is at the crank shaft, I23 at the crank pin and I34 at the piston pin. I14 is at infinity. I13 and I24 remain.'),
  item('K04-T5', 'LO3', `Four-bar with crank 55 mm, coupler 130 mm, rocker 100 mm, frame 140 mm, ${OPEN}. The crank is at 135°, ${FROM}, and turns at 5 rad/s. Find I24 on the frame line by the three-centres rule, with its sign. Then find the rocker's turning speed and sense.`,
    [num('x', TO_O4, 'mm', t5.I24, 0, { slip: FRAME_SLIP }), rockerField(t5.omega4), senseField(t5.sameSense)],
    'The coupler\'s line meets the frame line at I24. Outside the two pivots, the two links turn the same way.', `I24 is at x = ${f(t5.I24, 0)} mm: ${f(t5.d12, 0)} mm from O2 and ${f(t5.d14, 0)} mm from O4. ω4 = ${f(Math.abs(t5.omega4), 2)} rad/s.`),
  item('K04-T6', 'LO3', `Four-bar with crank 40 mm, coupler 120 mm, rocker 90 mm, frame 130 mm, ${OPEN}. The crank is at 250°, ${FROM}, and turns at 8 rad/s. Find I24, with its sign, and the rocker's turning speed and sense.`,
    [num('x', TO_O4, 'mm', t6.I24, 2, { slip: FRAME_SLIP }), rockerField(t6.omega4), senseField(t6.sameSense)],
    'If the sense is wrong: I24 outside the two pivots means the links turn the same way. Between them, opposite ways.', `I24 is at x = ${f(t6.I24, 2)} mm: ${f(t6.d12, 2)} mm from O2 and ${f(t6.d14, 1)} mm from O4. ω4 = ${f(Math.abs(t6.omega4), 2)} rad/s.`),
  item('K04-T7', 'LO4', 'In a four-bar I24 is 24 mm from the crank pivot and 56 mm from the rocker pivot, between them. The crank turns at 15 rad/s. How fast does the rocker turn, and which way?',
    [rockerField(t7), senseField(false)],
    'The link with the shorter distance to I24 turns faster. Between the pivots, the links turn opposite ways.', `ω4 = 15 × 24 / 56 = ${f(t7, 2)} rad/s, the opposite way to the crank.`),
  item('K04-T8', 'LO4', 'In a slider-crank I24 is 38 mm above the crank shaft and the crank turns at 120 rad/s. How fast does the piston move?',
    [num('v', 'Piston speed', 'm/s', t8, 2)],
    'I24 is a point of the crank and of the piston. Multiply the crank speed by its height above the shaft, in metres: 38 mm = 0.038 m.', `The piston speed is ω2 times the height of I24 above the crank shaft: 120 × 0.038 = ${f(t8, 2)} m/s.`)
];
const drawings: Record<string,ReturnType<typeof diagram>> = {
  'K04-T2': diagram('mm',['Rod centre from the shaft',t2.I13,'']),
  'K04-T5': diagram('mm',['Frame crossing from the crank pivot',[t5.I24,0],'']),
  'K04-T6': diagram('mm',['Frame crossing from the crank pivot',[t6.I24,0],''])
};
export const items:readonly Problem[]=questions.map(p=>drawings[p.id]?{...p,diagram:drawings[p.id]!}:p);
export const ASSESSMENT_NOTE='You may draw on paper or calculate first. For items with a board, check each vector by dragging or typing. Both parts count toward completion.';

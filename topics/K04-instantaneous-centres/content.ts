import { diagram } from '../../src/shared/learning/drawing';
// K04 written sections: Solved problems (K04-W1, W2, P1, P2) and Assessment items (K04-T1 to T8) of the topic SSOT, sections 3.3 and 3.4.
// Every number the learner is marked against and every number in a worked step is computed here from the K04 model (model.ts); tests/content.test.ts compares them
// with the values printed in the SSOT (reference script). Open assembly (rocker above the frame line); positions in mm from the crank shaft or from O2. Wording is draft [New], no faculty review.
// Where a question in the SSOT asks the learner to mark a point, here the learner enters its coordinates or distances.
import { centreCount, engineCentres, fourBarCentres, wheelAt } from './model';
import type { Problem } from '../../src/shared/learning/types';
import { DEG, choice, f, item, num } from '../../src/shared/learning/authoring';

type Rig = readonly [number, number, number, number];
const SAME = 'The same way as the crank', OPP = 'The opposite way to the crank';
const senseField = (same: boolean) => choice('sense', 'The rocker turns', [SAME, OPP], same ? 0 : 1);

export function engine(rMm: number, lMm: number, thetaDeg: number, omega: number) {
  const c = engineCentres(rMm, lMm, thetaDeg * DEG, omega);
  if (c.status !== 'valid') throw new Error(`K04 content: engine ${c.status} at ${thetaDeg} degrees`);
  return c as Required<Pick<typeof c, 'I13' | 'distA' | 'omega3' | 'I24y' | 'pistonSpeed' | 'A' | 'B'>>;
}
export function four(rig: Rig, thetaDeg: number, omega: number) {
  const c = fourBarCentres(rig, thetaDeg * DEG, omega);
  if (c.status !== 'valid') throw new Error(`K04 content: four-bar ${c.status} at ${thetaDeg} degrees`);
  return c as Required<Pick<typeof c, 'I24' | 'd12' | 'd14' | 'ratio' | 'sameSense' | 'omega4'>>;
}
const wheel = (R: number, vc: number) => { const w = wheelAt(R, vc); if (!w) throw new Error('K04 content: wheel'); return w; };
const place = (x: number, g: number): number => (x < 0 ? 0 : x > g ? 2 : 1);
const PLACE = ['Outside the pivots, on the side of O2 away from O4', 'Between the two pivots', 'Outside the pivots, on the side of O4 away from O2'];
const placeField = (x: number, g: number) => choice('place', 'Where I24 lies on the frame line', PLACE, place(x, g));

function workedEngine(): Problem {
  const c = engine(40, 140, 30, 100), v = c.pistonSpeed!;
  return { diagram:diagram('mm',['Rod centre I₁₃',c.I13,'Extend the crank line and the normal through the slider.']),id: 'K04-W1', kind: 'worked', slip: '', explanation: '', prompt: 'Find the piston speed and the rod\'s turning speed from the instantaneous centres of the slider-crank at the instant given.',
    given: ['Slider-crank rig: crank 40 mm, rod 140 mm, in line', 'Crank angle 30° from the extended stop', 'Crank speed 100 rad/s, counter-clockwise'],
    fields: [num('i24', 'I24 above the crank shaft', 'mm', c.I24y, 2), num('piston', 'Piston speed', 'm/s', Math.abs(v), 2), num('x13', 'I13, across from the crank shaft', 'mm', c.I13[0], 2), num('y13', 'I13, above the crank shaft', 'mm', c.I13[1], 2), num('d', 'Distance from A to I13', 'mm', c.distA, 2), num('w3', 'Turning speed of the rod', 'rad/s', c.omega3, 2)],
    methods: [
      { name: 'By construction', steps: [
        'Draw the rig to scale. The pin A moves at right angles to the crank, and the piston along the stroke line.',
        'The still point of the rod is on the line through A at right angles to v_A.',
        'It is also on the line through B at right angles to v_B, which is the line through B across the stroke.',
        `The two lines cross at I13 = (${f(c.I13[0], 2)}, ${f(c.I13[1], 2)}) mm, ${f(c.distA, 2)} mm from A.`,
        `For the piston, extend the rod's line AB to the vertical line through the crank shaft. It meets it at I24, ${f(c.I24y, 2)} mm above the shaft.`] },
      { name: 'By the equations', steps: [
        `The pin: v_A = ω2 × O2A = 100 × 0.040 = ${f(4, 2)} m/s.`,
        `The rod turns about I13: ω3 = v_A / (A to I13) = 4.00 / ${f(c.distA / 1000, 4)} = ${f(c.omega3, 2)} rad/s.`,
        'I24 belongs to the crank and to the piston, and has the same velocity in both. So the piston speed is ω2 × (O2 to I24).',
        `The piston speed is 100 × ${f(c.I24y / 1000, 4)} = ${f(Math.abs(v), 2)} m/s.`] }
    ] };
}
function workedFour(): Problem {
  const c = four([30, 60, 70, 80], 300, 10);
  return { diagram:diagram('mm',['Frame crossing I₂₄',[c.I24,0],'Extend the coupler to the frame.']),id: 'K04-W2', kind: 'worked', slip: '', explanation: '', prompt: 'Find the rocker\'s turning speed from the third centre I24 of the four-bar at the instant given.',
    given: ['Four-bar rig: crank 30 mm, coupler 60 mm, rocker 70 mm, frame 80 mm, open assembly', 'Crank angle 300°', 'Crank speed 10 rad/s, counter-clockwise'],
    fields: [num('d12', 'Distance from I24 to O2', 'mm', c.d12, 2), num('d14', 'Distance from I24 to O4', 'mm', c.d14, 2), num('w4', 'Turning speed of the rocker', 'rad/s', c.omega4 === undefined ? 0 : Math.abs(c.omega4), 2), senseField(c.sameSense)],
    methods: [
      { name: 'By construction', steps: [
        'Draw the rig to scale. The crank and the rocker turn about O2 and O4, so O2 and O4 are their centres with the frame.',
        'The coupler joins the two pins A and B. Extend the line AB until it meets the frame line.',
        `It meets it at I24, ${f(c.d12, 2)} mm from O2 and ${f(c.d14, 2)} mm from O4.`,
        'I24 is a point of the crank and of the rocker with the same velocity. Compare its distances from O2 and O4.'] },
      { name: 'By the equations', steps: [
        'The point I24 has the same velocity in the crank and in the rocker: ω2 × (I24 to O2) = ω4 × (I24 to O4).',
        `ω4 = ω2 × ${f(c.d12, 2)} / ${f(c.d14, 2)} = 10 × ${f(c.ratio, 4)} = ${f(Math.abs(c.omega4), 2)} rad/s.`,
        `I24 is ${c.sameSense ? 'outside' : 'between'} the two pivots, so the rocker turns ${c.sameSense ? 'the same way as' : 'the opposite way to'} the crank.`] }
    ] };
}
const P1c = four([50, 120, 100, 150], 45, 8);
const P1: Problem = {diagram:diagram('mm',['Frame crossing I₂₄',[P1c.I24,0],'Use the frame direction from the crank pivot.']),id: 'K04-P1', kind: 'practice', prompt: 'Find the third centre I24 of the four-bar of K01-W2, and the rocker\'s turning speed.',
  given: ['Crank 50 mm, coupler 120 mm, rocker 100 mm, frame 150 mm, open assembly', 'Crank angle 45°', 'Crank speed 8 rad/s, counter-clockwise'],
  fields: [num('d12', 'Distance from I24 to O2', 'mm', P1c.d12, 2), placeField(P1c.I24, 150), num('w4', 'Turning speed of the rocker', 'rad/s', Math.abs(P1c.omega4), 2), senseField(P1c.sameSense)],
  hint: 'Extend the coupler\'s line AB to the frame line. The ratio of the two distances from I24 gives the ratio of the turning speeds.',
  slip: 'Check which two distances you used: from I24 to O2 and from I24 to O4. The rocker\'s speed is ω2 × d12 / d14.', explanation: `I24 is ${f(P1c.d12, 2)} mm from O2. The rocker turns at ${f(Math.abs(P1c.omega4), 2)} rad/s.` };
const pw = wheel(0.3, 2);
const P2: Problem = {diagram:diagram('m/s',['Wheel top',[wheel(.3,2).top.speed,0],'Take the hub moving right. Measure the radius from the contact.']),id: 'K04-P2', kind: 'practice', prompt: 'A wheel of radius 0.3 m rolls without slipping with its centre moving at 2 m/s. Find its turning speed and the speeds of two points of the rim. Then count centres.',
  given: ['Wheel radius 0.3 m', 'Centre speed 2 m/s', 'A mechanism of four links, and one of six'],
  fields: [num('w', 'Turning speed of the wheel', 'rad/s', pw.omega, 2), num('top', 'Speed of the top of the wheel', 'm/s', pw.top.speed, 1), num('side', 'Speed of a rim point level with the centre', 'm/s', pw.side.speed, 2), num('n4', 'Centres of a four-link mechanism', '', centreCount(4), 0, { integer: true }), num('n6', 'Centres of a six-link mechanism', '', centreCount(6), 0, { integer: true })],
  hint: 'The contact point is the still point. Every point moves at ω times its distance from it. The number of centres is n (n − 1) / 2.',
  slip: 'The contact point is still, so the centre is R from it and the top is 2R from it. Each pair of links has one centre.', explanation: `The wheel turns at ${f(pw.omega, 2)} rad/s. The top moves at ${f(pw.top.speed, 1)} m/s.` };
export const solved: readonly Problem[] = [workedEngine(), workedFour(), P1, P2];

const t1w = wheel(0.25, 3), t2 = engine(50, 175, 50, 80), t5 = four([55, 130, 100, 140], 135, 5), t6 = four([40, 120, 90, 130], 250, 8);
const t7 = 15 * 24 / 56, t8 = 120 * 0.038;
const questions: readonly Problem[] = [
  item('K04-T1', 'LO1', 'A wheel of radius 0.25 m rolls without slipping with its centre moving at 3.0 m/s. Find the speed of the top of the wheel and of a point on the rim level with the centre.',
    [num('top', 'Speed of the top', 'm/s', t1w.top.speed, 1), num('side', 'Speed of the rim point level with the centre', 'm/s', t1w.side.speed, 2)],
    'If you gave 3.0 for the top: the top is twice as far from the still point as the centre is.', `The wheel turns at ${f(t1w.omega, 0)} rad/s about the contact point. The top is at 0.5 m from it, so ${f(t1w.top.speed, 1)} m/s.`),
  item('K04-T2', 'LO1', 'Slider-crank with crank 50 mm and rod 175 mm. The crank is at 50° from the extended stop and turns at 80 rad/s. Find the rod\'s still point I13 from the two velocity directions, and the rod\'s turning speed.',
    [num('x', 'I13, across from the crank shaft', 'mm', t2.I13[0], 1, { tol: 0.03 }), num('y', 'I13, above the crank shaft', 'mm', t2.I13[1], 1, { tol: 0.03 }), num('d', 'Distance from A to I13', 'mm', t2.distA, 1, { tol: 0.03 }), num('w3', 'Turning speed of the rod', 'rad/s', t2.omega3, 1)],
    'The lines go through each end of the rod, at right angles to the velocities there. The crossing is the still point.', `I13 is at (${f(t2.I13[0], 1)}, ${f(t2.I13[1], 1)}) mm, ${f(t2.distA, 1)} mm from A. The rod turns at ${f(t2.omega3, 1)} rad/s.`),
  item('K04-T3', 'LO2', 'How many centres has a mechanism of 5 links? Of 6 links?',
    [num('n5', 'Centres of 5 links', '', centreCount(5), 0, { integer: true }), num('n6', 'Centres of 6 links', '', centreCount(6), 0, { integer: true })],
    'If you gave 5 and 6: each pair of links has one centre, not each link.', 'N = n (n − 1) / 2, so 5 links give 10 centres and 6 links give 15.'),
  item('K04-T4', 'LO2', 'In the slider-crank (1 frame, 2 crank, 3 rod, 4 piston), where is the centre I14 of the piston and the frame? Which two centres are not found by inspection?',
    [choice('i14', 'I14 is', ['At the crank shaft', 'At the crank pin', 'At the piston pin', 'At infinity, at right angles to the stroke', 'At infinity, along the stroke'], 3), choice('left', 'The two centres still to find', ['I13 and I24', 'I12 and I34', 'I14 and I23'], 0)],
    'A sliding pair has its centre at infinity, at right angles to the slide.', 'I12 is at the crank shaft, I23 at the crank pin and I34 at the piston pin. I14 is at infinity. I13 and I24 remain.'),
  item('K04-T5', 'LO3', 'Four-bar with crank 55 mm, coupler 130 mm, rocker 100 mm, frame 140 mm, open assembly. Crank at 135°, 5 rad/s. Find I24 on the frame line by the three-centres rule, and the rocker\'s turning speed and sense.',
    [num('x', 'I24 along the frame line from O2', 'mm', t5.I24, 0), num('w4', 'Turning speed of the rocker', 'rad/s', Math.abs(t5.omega4), 2), senseField(t5.sameSense)],
    'The coupler\'s line meets the frame line at I24. Outside the two pivots, the two links turn the same way.', `I24 is at x = ${f(t5.I24, 0)} mm: ${f(t5.d12, 0)} mm from O2 and ${f(t5.d14, 0)} mm from O4. ω4 = ${f(Math.abs(t5.omega4), 2)} rad/s.`),
  item('K04-T6', 'LO3', 'Four-bar with crank 40 mm, coupler 120 mm, rocker 90 mm, frame 130 mm, open assembly. Crank at 250°, 8 rad/s. Find I24 and the rocker\'s turning speed and sense.',
    [num('x', 'I24 along the frame line from O2', 'mm', t6.I24, 2), num('w4', 'Turning speed of the rocker', 'rad/s', Math.abs(t6.omega4), 1), senseField(t6.sameSense)],
    'If the sense is wrong: I24 outside the two pivots means the links turn the same way. Between them, opposite ways.', `I24 is at x = ${f(t6.I24, 2)} mm: ${f(t6.d12, 2)} mm from O2 and ${f(t6.d14, 1)} mm from O4. ω4 = ${f(Math.abs(t6.omega4), 1)} rad/s.`),
  item('K04-T7', 'LO4', 'In a four-bar I24 is 24 mm from the crank pivot and 56 mm from the rocker pivot, between them. The crank turns at 15 rad/s. How fast does the rocker turn, and which way?',
    [num('w4', 'Turning speed of the rocker', 'rad/s', t7, 2), senseField(false)],
    'The link with the shorter distance to I24 turns faster. Between the pivots, the links turn opposite ways.', `ω4 = 15 × 24 / 56 = ${f(t7, 2)} rad/s, the opposite way to the crank.`),
  item('K04-T8', 'LO4', 'In a slider-crank I24 is 38 mm above the crank shaft and the crank turns at 120 rad/s. How fast does the piston move?',
    [num('v', 'Piston speed', 'm/s', t8, 2)],
    'Use metres: 38 mm = 0.038 m.', `The piston speed is ω2 times the height of I24 above the crank shaft: 120 × 0.038 = ${f(t8, 2)} m/s.`)
];
const drawings: Record<string,ReturnType<typeof diagram>> = {
  'K04-T2': diagram('mm',['Rod centre from the shaft',t2.I13,'']),
  'K04-T5': diagram('mm',['Frame crossing from the crank pivot',[t5.I24,0],'']),
  'K04-T6': diagram('mm',['Frame crossing from the crank pivot',[t6.I24,0],''])
};
export const items:readonly Problem[]=questions.map(p=>drawings[p.id]?{...p,diagram:drawings[p.id]!}:p);
export const ASSESSMENT_NOTE='You may draw on paper or calculate first. For items with a board, check each vector by dragging or typing. Both parts count toward completion.';

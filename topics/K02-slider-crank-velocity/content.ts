import { diagram } from '../../src/shared/learning/drawing';
// K02 written sections: Solved problems (K02-W1, W2, P1, P2) and Assessment items (K02-T1 to T8) of the topic SSOT, sections 3.3 and 3.4.
// Every number the learner is marked against is computed here from the K02 model (model.ts). The steps of "By the equations" are worked from the printed
// figures of the step before, so a learner who copies them gets every printed result. tests/content.test.ts compares the marked values with those
// printed in the SSOT (reference script). Crank angles are from the extended stop; anticlockwise is positive (KV6).
// Wording is draft [New] and has had no faculty review.
import { peakPistonSpeed, shortFormulaSpeed, velocitiesAt } from './model';
import type { Problem } from '../../src/shared/learning/types';
import { DEG, RPM, choice, f, item, num } from '../../src/shared/learning/authoring';

const SIGNED = ' (anticlockwise positive)';
const sense = (w: number): string => (w >= 0 ? 'anticlockwise' : 'clockwise');
/** A number as printed (true minus sign), and the value that print stands for: the next step uses the printed one. */
const t = (x: number, d: number): string => f(x, d).replace('-', '\u2212');
const cut = (x: number, d: number): number => Number(f(x, d));
const STOP = 'from the extended stop';

const size = (p: readonly [number, number]) => Math.hypot(p[0], p[1]);
/** Velocities of the engine; throws on a pose with no solution, so a bad preset fails the tests, not the learner. */
export function solve(rMm: number, lMm: number, thetaDeg: number, omega: number) {
  const v = velocitiesAt(rMm, lMm, thetaDeg * DEG, omega);
  if (v.status !== 'valid') throw new Error(`K02 content: ${v.status} at ${thetaDeg} degrees`);
  return { pin: size(v.vA!), piston: Math.abs(v.vB![0]), towardShaft: v.vB![0] < 0, omega3: v.omega3!, v };
}
const TOWARD = 'Toward the crank shaft', AWAY = 'Away from the crank shaft';
const HALVES = 'Look at the part of v_A along the stroke. It points toward the shaft from 0° to 180°, and away from it from 180° to 360°.';
const dirField = (towardShaft: boolean) => ({ ...choice('dir', 'Direction of the piston', [TOWARD, AWAY], towardShaft ? 0 : 1), slip: HALVES });
const ROD_SLIP = 'Divide v_BA by the rod length. The rod turns clockwise while the crank pin rises, and anticlockwise while it falls.';
const COMMON = (rMm: number, lMm: number, thetaDeg: number, omega: number, extra: Problem['fields'] = []): Problem['fields'] => {
  const s = solve(rMm, lMm, thetaDeg, omega);
  return [
    num('pin', 'Speed of the crank pin', 'm/s', s.pin, 2, { slip: 'Multiply the crank length in metres by the crank speed in rad/s.' }),
    num('piston', 'Speed of the piston', 'm/s', s.piston, 2, { slip: 'Read ob on the stroke line. It is not the pin speed, and not only the part of v_A along the stroke.' }),
    dirField(s.towardShaft), num('w3', 'Turning speed of the rod' + SIGNED, 'rad/s', s.omega3, 2, { slip: ROD_SLIP }), ...extra];
};

const plan=(r:ReturnType<typeof solve>)=>diagram('m/s',
 ['Crank pin A',r.v.vA!,'Turn the crank radius through a quarter turn.'],
 ['B relative to A',r.v.vBA!,'Cross the rod direction and finish on the stroke line.'],
 ['Slider B',r.v.vB!,'From the pole draw along the guide.',true]);
/** The worked solution by components, one printed line at a time, for a crank angle from 0 to 180 degrees. */
function equations(rMm: number, lMm: number, thetaDeg: number, omega: number): string[] {
  const w = cut(omega, 2), sin = (d: number) => Math.sin(d * DEG), cos = (d: number) => Math.cos(d * DEG), r = f(rMm / 1000, 3), l = f(lMm / 1000, 3);
  const vA = cut((w * rMm) / 1000, 4), s3 = cut((rMm * sin(thetaDeg)) / lMm, 4), phi = cut(Math.asin(s3) / DEG, 2);
  const along = cut(-vA * sin(thetaDeg), 4), up = cut(vA * cos(thetaDeg), 4), u = cut(-up / cos(phi), 4), vB = cut(along + u * sin(phi), 4), w3 = u / (lMm / 1000);
  return [
    `The crank pin has v_A = ω2 × OA = ${t(w, 2)} × ${r} = ${t(vA, 4)} m/s. It is at right angles to the crank.`,
    `Now find the slope φ of the rod. A and B are joined by the rod, so AB sin φ = OA sin θ.`,
    `sin φ = ${rMm} sin ${thetaDeg}° / ${lMm} = ${t(s3, 4)}, so φ = sin⁻¹(${t(s3, 4)}) = ${t(phi, 2)}°. The rod slopes down from A to B.`,
    `Along the stroke, the part of v_A is −${t(vA, 4)} sin ${thetaDeg}° = ${t(along, 4)} m/s. Upward, the part is ${t(vA, 4)} cos ${thetaDeg}° = ${t(up, 4)} m/s.`,
    'v_BA (the velocity of B relative to A) is at right angles to AB. Its parts are v_BA sin φ along the stroke and v_BA cos φ upward.',
    `The guide stops B from moving up or down. So ${t(up, 4)} + v_BA cos ${t(phi, 2)}° = 0.`,
    `That gives v_BA = −${t(up, 4)} / cos ${t(phi, 2)}° = ${t(u, 4)} m/s.`,
    `Along the stroke v_B = ${t(along, 4)} ${u < 0 ? '−' : '+'} ${t(Math.abs(u), 4)} sin ${t(phi, 2)}° = ${t(vB, 4)} m/s. The minus sign means toward the crank shaft.`,
    `ω3 = v_BA / AB = ${t(u, 4)} / ${l} = ${t(w3, 2)} rad/s, ${sense(w3)}.`];
}
/** The short formula of the lesson, worked with the figures of the problem and compared with the exact speed. */
function shortFormula(rMm: number, lMm: number, thetaDeg: number, omega: number): string[] {
  const vA = cut((cut(omega, 2) * rMm) / 1000, 4), a = cut(Math.sin(thetaDeg * DEG), 4), b = cut((rMm * Math.sin(2 * thetaDeg * DEG)) / (2 * lMm), 4);
  return [
    'Check it with the short formula. The piston speed is close to v_A × [sin θ + OA sin 2θ / (2 AB)].',
    `sin ${thetaDeg}° = ${t(a, 4)} and ${rMm} sin ${2 * thetaDeg}° / (2 × ${lMm}) = ${t(b, 4)}.`,
    `The short formula gives ${t(vA, 4)} × (${t(a, 4)} + ${t(b, 4)}) = ${t(vA * (a + b), 2)} m/s. The small difference is what the short formula leaves out.`];
}
function worked(id: string, prompt: string, given: string[], rMm: number, lMm: number, thetaDeg: number, omega: number, rpm: number, scale: string, extra: Problem['fields'] = [], more: string[] = []): Problem {
  const s = solve(rMm, lMm, thetaDeg, omega), v = s.v, ab = size(v.vBA!);
  const speed = `Change the speed first: ω2 = ${rpm} × 2π / 60 = ${f(omega, 2)} rad/s.`;
  return { diagram:plan(s), id, kind: 'worked', prompt, given, slip: '', explanation: '', fields: COMMON(rMm, lMm, thetaDeg, omega, extra),
    methods: [
      { name: 'By construction', steps: [
        speed,
        `Draw the linkage to scale first. Draw the stroke line, mark O on it, and draw the crank, ${rMm} mm long, at ${thetaDeg}°.`,
        `Find B with an arc of ${lMm} mm from A. B is where the arc cuts the stroke line on the side of the extended stop.`,
        `Choose a velocity scale, for example 1 cm for ${scale} m/s. Mark a start point o, called the pole.`,
        `From o draw oa at right angles to the crank, ${f(s.pin, 2)} m/s long, in the sense the crank turns.`,
        'The piston moves along the stroke line, so v_B is along it. From o draw a line along the stroke.',
        'v_BA is the velocity of B relative to A. The rod cannot stretch, so from a draw a line at right angles to AB.',
        `The lines cross at b. Then ob is the piston speed, ${f(s.piston, 2)} m/s, and ab is v_BA, ${f(ab, 4)} m/s.`,
        `Divide ab by the rod length: ${f(ab, 4)} / ${f(lMm / 1000, 3)} = ${f(ab / (lMm / 1000), 2)} rad/s. The arrow ab shows B swinging ${sense(s.omega3)} round A.`] },
      { name: 'By the equations', steps: [speed, ...equations(rMm, lMm, thetaDeg, omega), ...more] }
    ] };
}
function practice(id: string, prompt: string, given: string[], rMm: number, lMm: number, thetaDeg: number, omega: number, hint: string): Problem {
  const s = solve(rMm, lMm, thetaDeg, omega);
  return { diagram:plan(s), id, kind: 'practice', prompt, given, hint, fields: COMMON(rMm, lMm, thetaDeg, omega),
    slip: 'Check the speed in rad/s first. Then check that the piston moves along the stroke line and v_BA is at right angles to the rod.',
    explanation: `The model gives a piston speed of ${f(s.piston, 2)} m/s and ω3 = ${f(s.omega3, 2)} rad/s.` };
}

const rub = (relOmega: number, radiusMm: number) => relOmega * radiusMm / 1000;
const W2s = solve(60, 240, 60, 300 * RPM), W2rel = 300 * RPM - W2s.omega3;
const W1 = worked('K02-W1', 'A slider-crank engine is driven by its crank. Find the speed of the crank pin and of the piston, and the turning speed of the rod, at the instant given.',
  ['Station engine: crank 40 mm, rod 140 mm, in line', 'Crank angle 45° from the extended stop', 'Crank speed 1200 rev/min, anticlockwise'], 40, 140, 45, 1200 * RPM, 1200, '1', [], shortFormula(40, 140, 45, 1200 * RPM));
const W2 = worked('K02-W2', 'The same method, and then how fast the pin surfaces rub on each other. Find the speeds and the rubbing speed at each pin.',
  ['Crank 60 mm, rod 240 mm, in line', 'Crank angle 60° from the extended stop', 'Crank speed 300 rev/min, anticlockwise', 'Crank pin 30 mm in diameter, piston pin 20 mm in diameter'], 60, 240, 60, 300 * RPM, 300, '0.25',
  [num('rel', 'Relative turning speed at the crank pin', 'rad/s', W2rel, 2, { slip: 'The rod is turning too. Subtract the two signed turning speeds.' }), num('rubA', 'Rubbing speed at the crank pin', 'm/s', rub(W2rel, 15), 2, { slip: 'Multiply by the radius of the pin in metres, not by its diameter.' }), num('rubB', 'Rubbing speed at the piston pin', 'm/s', rub(Math.abs(W2s.omega3), 10), 2, { slip: 'The piston does not turn. Use the rod speed and the radius of the piston pin in metres.' })],
  [`At the crank pin the crank and the rod turn at different speeds. The difference is ${f(300 * RPM, 2)} − (${t(W2s.omega3, 2)}) = ${f(W2rel, 2)} rad/s.`,
   'Each surface rubs at the edge of the pin, so use the pin radius. Half of 30 mm is 0.015 m.',
   `Rubbing speed = relative turning speed × pin radius = ${f(W2rel, 2)} × 0.015 = ${f(rub(W2rel, 15), 2)} m/s.`,
   `The piston does not turn, so at the piston pin the relative speed is ${f(Math.abs(W2s.omega3), 2)} rad/s. Rubbing speed = ${f(Math.abs(W2s.omega3), 2)} × 0.010 = ${f(rub(Math.abs(W2s.omega3), 10), 2)} m/s.`]);
const P1 = practice('K02-P1', 'Find the speed of the crank pin and of the piston, and the turning speed of the rod.', ['Crank 50 mm, rod 200 mm, in line', 'Crank angle 120° from the extended stop', 'Crank speed 40 rad/s, anticlockwise'], 50, 200, 120, 40,
  'Start with v_A = ω2 × OA, at right angles to the crank. The piston moves along the stroke line.');
const P2 = practice('K02-P2', 'Find the speed of the crank pin and of the piston, and the turning speed of the rod.', ['Crank 75 mm, rod 300 mm, in line', 'Crank angle 30° from the extended stop', 'Crank speed 600 rev/min, anticlockwise'], 75, 300, 30, 600 * RPM,
  'Change 600 rev/min to rad/s first (× 2π / 60). Then the piston is along the stroke line.');
export const solved: readonly Problem[] = [W1, W2, P1, P2];

const t1 = solve(50, 200, 35, 80), t2 = solve(60, 180, 210, 40), t5 = solve(45, 160, 50, 900 * RPM), t6 = solve(100, 300, 110, 250 * RPM), t7 = solve(55, 220, 40, 480 * RPM), t8 = solve(80, 280, 125, 150 * RPM);
const peak = peakPistonSpeed(40, 140, 100);
if (!peak) throw new Error('K02 content: no peak');
const t7rel = 480 * RPM - t7.omega3, t8rel = Math.abs(t8.omega3);
const short5 = Math.abs(shortFormulaSpeed(45, 160, 50 * DEG, 900 * RPM));
const questions: readonly Problem[] = [
  item('K02-T1', 'LO1', `Slider-crank with crank 50 mm and rod 200 mm. The crank is at 35° ${STOP}. It turns at 80 rad/s anticlockwise. Draw the velocity triangle on paper, or work it out. Give the piston speed and its direction, and the rod's turning speed.`,
    [num('piston', 'Speed of the piston', 'm/s', t1.piston, 2, { tol: 0.05 }), dirField(t1.towardShaft), num('w3', 'Turning speed of the rod' + SIGNED, 'rad/s', t1.omega3, 1, { tol: 0.05, slip: ROD_SLIP })],
    'If the piston arrow is not along the stroke line, check it. Its direction is fixed by the guide.', `The piston moves at ${f(t1.piston, 2)} m/s toward the crank shaft. The rod turns at ${f(t1.omega3, 1)} rad/s.`),
  item('K02-T2', 'LO1', `Slider-crank with crank 60 mm and rod 180 mm. The crank is at 210° ${STOP}. It turns at 40 rad/s anticlockwise. Find the piston speed and its direction, and the rod's turning speed.`,
    [num('piston', 'Speed of the piston', 'm/s', t2.piston, 3, { tol: 0.05 }), dirField(t2.towardShaft), num('w3', 'Turning speed of the rod' + SIGNED, 'rad/s', t2.omega3, 1, { tol: 0.05, slip: ROD_SLIP })],
    'Which direction is known at the piston? And at the crank pin?', `The piston is on its return stroke. It moves at ${f(t2.piston, 3)} m/s away from the crank shaft. The rod turns at ${f(t2.omega3, 1)} rad/s.`, { hint: 'The piston moves along the stroke line. The crank pin moves at right angles to the crank.' }),
  item('K02-T3', 'LO2', 'Crank 40 mm, rod 140 mm. Give the crank angle from the extended stop at which the piston is fastest.',
    [num('theta', 'Crank angle of the greatest piston speed', '°', peak.theta / DEG, 1, { abs: 2, also: [360 - peak.theta / DEG] })],
    'If you gave 90°: at the quarter turn the speeds of slider and pin are equal, and the slider has already passed its inward peak. If you gave 82°: that is the middle of the stroke, not the peak.', `The two speed peaks are at ${f(peak.theta / DEG, 2)}° and ${f(360 - peak.theta / DEG, 2)}° from the extended stop.`),
  item('K02-T4', 'LO2', 'Why can the greatest piston speed be more than the crank pin\'s speed?',
    [{ ...choice('reason', 'The reason', ['The rod is longer than the crank, so its far end sweeps faster.', 'The tilting rod adds to the pin\'s motion along the guide.', 'The rod pushes the piston hardest just before the quarter turn.'], 1),
      slips: ['Length alone does not add speed. A longer rod tilts less, and the greatest piston speed falls toward the pin speed.', '', 'A push is a force. These speeds follow from the lengths and the angle alone, whatever the force is.'] }],
    'Compare the horizontal components of the pin and relative velocity arrows just before a quarter turn.',
    'As the rod tilts, its horizontal projection shortens. This adds inward motion. At 90° this contribution vanishes and the speeds agree.'),
  item('K02-T5', 'LO3', `Crank 45 mm, rod 160 mm, crank at 50° ${STOP}, turning at 900 rev/min. Use the formula to find the piston speed.`,
    [num('piston', 'Speed of the piston', 'm/s', t5.piston, 2)],
    'If you used 900 × 0.045 × …: change rev/min to rad/s first.', `ω2 = 94.25 rad/s. The piston speed is ${f(t5.piston, 2)} m/s toward the crank shaft. The short formula gives ${f(short5, 2)} m/s, which is also accepted.`),
  item('K02-T6', 'LO3', `Crank 100 mm, rod 300 mm, crank at 110° ${STOP}, turning at 250 rev/min anticlockwise. Find the piston speed and its direction, and the rod's turning speed.`,
    [num('piston', 'Speed of the piston', 'm/s', t6.piston, 2), dirField(t6.towardShaft), num('w3', 'Turning speed of the rod' + SIGNED, 'rad/s', t6.omega3, 2, { slip: 'Check the sign of cos θ beyond 90°: the rod turns the other way.' })],
    'The piston speed is not the pin speed. Beyond 90° the rod takes speed away from the part of v_A along the stroke.', `The piston moves at ${f(t6.piston, 2)} m/s toward the crank shaft. The rod turns at ${f(t6.omega3, 2)} rad/s.`),
  item('K02-T7', 'LO4', `Crank 55 mm, rod 220 mm, crank at 40° ${STOP}, turning at 480 rev/min. The crank pin is 24 mm in diameter. How fast do the two surfaces rub at the crank pin?`,
    [num('rel', 'Relative turning speed at the crank pin', 'rad/s', t7rel, 1), num('rub', 'Rubbing speed', 'm/s', rub(t7rel, 12), 2, { slip: 'Multiply the relative turning speed by the pin radius in metres. Half of 24 mm is 0.012 m.' })],
    'If you used only ω2: the rod is turning too. The rubbing is due to the difference of the two turning speeds.', `The relative turning speed is ${f(t7rel, 1)} rad/s, so the rubbing speed is ${f(rub(t7rel, 12), 2)} m/s.`),
  item('K02-T8', 'LO4', `Crank 80 mm, rod 280 mm, crank at 125° ${STOP}, turning at 150 rev/min. The piston pin is 18 mm in diameter. How fast do the two surfaces rub at the piston pin?`,
    [num('rel', 'Relative turning speed at the piston pin', 'rad/s', t8rel, 2), num('rub', 'Rubbing speed', 'm/s', rub(t8rel, 9), 4, { slip: 'Multiply the relative turning speed by the pin radius in metres. Half of 18 mm is 0.009 m.' })],
    'The piston is not turning. So the relative turning speed is the rod\'s own.', `The relative turning speed is ${f(t8rel, 2)} rad/s, so the rubbing speed is ${f(rub(t8rel, 9), 4)} m/s.`)
];
const drawings: Record<string,ReturnType<typeof diagram>> = {
  'K02-T1': plan(t1),
  'K02-T2': plan(t2),
  'K02-T5': plan(t5),
  'K02-T6': plan(t6)
};
export const items:readonly Problem[]=questions.map(p=>drawings[p.id]?{...p,diagram:drawings[p.id]!}:p);
export const ASSESSMENT_NOTE='You may draw on paper or calculate first. For items with a board, check each vector by dragging or typing. Both parts count toward completion.';

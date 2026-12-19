import { diagram } from '../../src/shared/learning/drawing';
// K02 written sections: Solved problems (K02-W1, W2, P1, P2) and Assessment items (K02-T1 to T8) of the topic SSOT, sections 3.3 and 3.4.
// Every number the learner is marked against and every number in a worked step is computed here from the K02 model (model.ts). tests/content.test.ts
// compares them with the values printed in the SSOT (reference script). Crank angles are from the extended stop; counter-clockwise is positive (KV6).
// Wording is draft [New] and has had no faculty review.
import { peakPistonSpeed, shortFormulaSpeed, velocitiesAt } from './model';
import type { Problem } from '../../src/shared/learning/types';
import { DEG, RPM, SIGNED, choice, f, item, num, sense, toward } from '../../src/shared/learning/authoring';

const size = (p: readonly [number, number]) => Math.hypot(p[0], p[1]);
/** Velocities of the engine; throws on a pose with no solution, so a bad preset fails the tests, not the learner. */
export function solve(rMm: number, lMm: number, thetaDeg: number, omega: number) {
  const v = velocitiesAt(rMm, lMm, thetaDeg * DEG, omega);
  if (v.status !== 'valid') throw new Error(`K02 content: ${v.status} at ${thetaDeg} degrees`);
  return { pin: size(v.vA!), piston: Math.abs(v.vB![0]), towardShaft: v.vB![0] < 0, omega3: v.omega3!, v };
}
const TOWARD = 'Toward the crank shaft', AWAY = 'Away from the crank shaft';
const dirField = (towardShaft: boolean) => toward('dir', 'Direction of the piston', TOWARD, AWAY, towardShaft);
const COMMON = (rMm: number, lMm: number, thetaDeg: number, omega: number, extra: Problem['fields'] = []): Problem['fields'] => {
  const s = solve(rMm, lMm, thetaDeg, omega);
  return [num('pin', 'Speed of the crank pin', 'm/s', s.pin, 2), num('piston', 'Speed of the piston', 'm/s', s.piston, 2), dirField(s.towardShaft), num('w3', 'Turning speed of the rod' + SIGNED, 'rad/s', s.omega3, 2), ...extra];
};

const plan=(r:ReturnType<typeof solve>)=>diagram('m/s',
 ['Crank pin A',r.v.vA!,'Turn the crank radius through a quarter turn.'],
 ['B relative to A',r.v.vBA!,'Cross the rod direction and finish on the stroke line.'],
 ['Slider B',r.v.vB!,'From the pole draw along the guide.',true]);
function worked(id: string, prompt: string, given: string[], rMm: number, lMm: number, thetaDeg: number, omega: number, rpm: number | null, extra: Problem['fields'] = [], more: string[] = []): Problem {
  const s = solve(rMm, lMm, thetaDeg, omega), r = rMm / 1000, v = s.v;
  const speed = rpm === null ? [] : [`Change the speed first: ω2 = ${rpm} × 2π / 60 = ${f(omega, 2)} rad/s.`];
  return { diagram:plan(s), id, kind: 'worked', prompt, given, slip: '', explanation: '', fields: COMMON(rMm, lMm, thetaDeg, omega, extra),
    methods: [
      { name: 'By construction', steps: [
        ...speed,
        'Choose a scale, for example 1 cm for 1 m/s. Mark the point o.',
        `From o draw oa at right angles to the crank, ${f(s.pin, 2)} m/s long, in the sense the crank turns.`,
        'The piston moves along the stroke line, so v_B is along it. From o draw a line along the stroke.',
        'The coupler gives the direction of v_BA: from a draw a line at right angles to AB.',
        `The lines cross at b. Then ob is the piston speed, ${f(s.piston, 2)} m/s, and ab is v_BA.`,
        'Divide ab by the rod length AB to get the rod\'s turning speed. The picture gives the sense.'] },
      { name: 'By the equations', steps: [
        ...speed,
        `The crank pin has v_A = ω2 × O2A = ${f(omega, 2)} × ${f(r, 3)} = ${f(s.pin, 2)} m/s. It is at right angles to the crank.`,
        'The piston moves along the stroke line, and v_BA is at right angles to AB. Together: v_B = v_A + v_BA.',
        'Write this in components. It is two equations for the two unknowns v_B and ω3.',
        `Solving gives a piston speed of ${f(s.piston, 2)} m/s, ${s.towardShaft ? 'toward' : 'away from'} the crank shaft.`,
        `ω3 = ${f(Math.abs(v.omega3!), 2)} rad/s, ${sense(v.omega3!)}.`, ...more] }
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
  ['Station engine: crank 40 mm, rod 140 mm, in line', 'Crank angle 45° from the extended stop', 'Crank speed 1200 rev/min, counter-clockwise'], 40, 140, 45, 1200 * RPM, 1200);
const W2 = worked('K02-W2', 'The same method, and then how fast the pin surfaces rub on each other. Find the speeds and the rubbing speed at each pin.',
  ['Crank 60 mm, rod 240 mm, in line', 'Crank angle 60° from the extended stop', 'Crank speed 300 rev/min, counter-clockwise', 'Crank pin 30 mm in diameter, piston pin 20 mm in diameter'], 60, 240, 60, 300 * RPM, 300,
  [num('rel', 'Relative turning speed at the crank pin', 'rad/s', W2rel, 2), num('rubA', 'Rubbing speed at the crank pin', 'm/s', rub(W2rel, 15), 2), num('rubB', 'Rubbing speed at the piston pin', 'm/s', rub(Math.abs(W2s.omega3), 10), 2)],
  [`At the crank pin the crank and the rod turn at ${f(300 * RPM, 2)} and ${f(W2s.omega3, 2)} rad/s. They differ by ${f(W2rel, 2)} rad/s.`,
   `Rubbing speed = relative turning speed × pin radius = ${f(W2rel, 2)} × 0.015 = ${f(rub(W2rel, 15), 2)} m/s.`,
   `The piston does not turn, so at the piston pin the relative speed is ${f(Math.abs(W2s.omega3), 2)} rad/s. That gives ${f(rub(Math.abs(W2s.omega3), 10), 2)} m/s.`]);
const P1 = practice('K02-P1', 'Find the speed of the crank pin and of the piston, and the turning speed of the rod.', ['Crank 50 mm, rod 200 mm, in line', 'Crank angle 120° from the extended stop', 'Crank speed 40 rad/s, counter-clockwise'], 50, 200, 120, 40,
  'Start with v_A = ω2 × O2A, at right angles to the crank. The piston moves along the stroke line.');
const P2 = practice('K02-P2', 'Find the speed of the crank pin and of the piston, and the turning speed of the rod.', ['Crank 75 mm, rod 300 mm, in line', 'Crank angle 30° from the extended stop', 'Crank speed 600 rev/min, counter-clockwise'], 75, 300, 30, 600 * RPM,
  'Change 600 rev/min to rad/s first (× 2π / 60). Then the piston is along the stroke line.');
export const solved: readonly Problem[] = [W1, W2, P1, P2];

const t1 = solve(50, 200, 35, 80), t2 = solve(60, 180, 150, 40), t5 = solve(45, 160, 50, 900 * RPM), t6 = solve(100, 300, 110, 250 * RPM), t7 = solve(55, 220, 40, 480 * RPM), t8 = solve(80, 280, 125, 150 * RPM);
const peak = peakPistonSpeed(40, 140, 100);
if (!peak) throw new Error('K02 content: no peak');
const t7rel = 480 * RPM - t7.omega3, t8rel = Math.abs(t8.omega3);
const short5 = Math.abs(shortFormulaSpeed(45, 160, 50 * DEG, 900 * RPM));
const questions: readonly Problem[] = [
  item('K02-T1', 'LO1', 'Slider-crank with crank 50 mm and rod 200 mm. The crank is at 35° from the extended stop and turns at 80 rad/s. Draw the velocity triangle on paper, or work it out. Give the piston speed and its direction, and the rod\'s turning speed.',
    [num('piston', 'Speed of the piston', 'm/s', t1.piston, 2, { tol: 0.05 }), dirField(t1.towardShaft), num('w3', 'Turning speed of the rod' + SIGNED, 'rad/s', t1.omega3, 1, { tol: 0.05 })],
    'If the piston arrow is not along the stroke line, check it. Its direction is fixed by the guide.', `The piston moves at ${f(t1.piston, 2)} m/s toward the crank shaft. The rod turns at ${f(t1.omega3, 1)} rad/s.`),
  item('K02-T2', 'LO1', 'Slider-crank with crank 60 mm and rod 180 mm. The crank is at 150° and turns at 40 rad/s. Find the piston speed and its direction, and the rod\'s turning speed.',
    [num('piston', 'Speed of the piston', 'm/s', t2.piston, 3, { tol: 0.05 }), dirField(t2.towardShaft), num('w3', 'Turning speed of the rod' + SIGNED, 'rad/s', t2.omega3, 1, { tol: 0.05 })],
    'Which direction is known at the piston? And at the crank pin?', `The piston moves at ${f(t2.piston, 3)} m/s. The rod turns at ${f(t2.omega3, 1)} rad/s.`, { hint: 'The piston moves along the stroke line. The crank pin moves at right angles to the crank.' }),
  item('K02-T3', 'LO2', 'Crank 40 mm, rod 140 mm. Give the crank angle from the extended stop at which the piston is fastest.',
    [num('theta', 'Crank angle of the greatest piston speed', '°', peak.theta / DEG, 1, { abs: 2, also: [360 - peak.theta / DEG] })],
    'If you gave 90°: at the quarter turn the speeds of slider and pin are equal, but the slider is still gaining until about 75°.', `The piston is fastest at ${f(peak.theta / DEG, 2)}° from the extended stop.`),
  item('K02-T4', 'LO2', 'Why is the greatest piston speed a little more than the crank pin\'s speed?',
    [choice('reason', 'The reason', ['The rod is longer than the crank.', 'The rod is almost at right angles to the crank there, so the rod\'s side of the triangle is short and the slider\'s side is the longer.', 'The piston is smaller than the crank pin.', 'It is not: they are always equal.'], 1)],
    'The first and third answers are not about the triangle. In the triangle the longest side is the slider\'s when the rod\'s side is nearly across.', 'The velocity triangle is a right-angled one near there, and the longest side is the piston\'s.'),
  item('K02-T5', 'LO3', 'Crank 45 mm, rod 160 mm, crank at 50° from the extended stop, 900 rev/min. Use the formula to find the piston speed.',
    [num('piston', 'Speed of the piston', 'm/s', t5.piston, 2)],
    'If you used 900 × 0.045 × …: change rev/min to rad/s first.', `ω2 = 94.25 rad/s. The piston speed is ${f(t5.piston, 2)} m/s toward the crank shaft. The short formula gives ${f(short5, 2)} m/s, which is also accepted.`),
  item('K02-T6', 'LO3', 'Crank 100 mm, rod 300 mm, crank at 110°, 250 rev/min. Find the piston speed and its direction, and the rod\'s turning speed.',
    [num('piston', 'Speed of the piston', 'm/s', t6.piston, 2), dirField(t6.towardShaft), num('w3', 'Turning speed of the rod' + SIGNED, 'rad/s', t6.omega3, 2)],
    'Check the sign of cos θ beyond 90°: the rod turns the other way.', `The piston moves at ${f(t6.piston, 2)} m/s toward the crank shaft. The rod turns at ${f(t6.omega3, 2)} rad/s.`),
  item('K02-T7', 'LO4', 'Crank 55 mm, rod 220 mm, crank at 40°, 480 rev/min. The crank pin is 24 mm in diameter. How fast do the two surfaces rub at the crank pin?',
    [num('rel', 'Relative turning speed at the crank pin', 'rad/s', t7rel, 1), num('rub', 'Rubbing speed', 'm/s', rub(t7rel, 12), 2)],
    'If you used only ω2: the rod is turning too. The rubbing is due to the difference of the two turning speeds.', `The relative turning speed is ${f(t7rel, 1)} rad/s, so the rubbing speed is ${f(rub(t7rel, 12), 2)} m/s.`),
  item('K02-T8', 'LO4', 'Crank 80 mm, rod 280 mm, crank at 125°, 150 rev/min. The piston pin is 18 mm in diameter. How fast do the two surfaces rub at the piston pin?',
    [num('rel', 'Relative turning speed at the piston pin', 'rad/s', t8rel, 2), num('rub', 'Rubbing speed', 'm/s', rub(t8rel, 9), 4)],
    'The piston is not turning. So the relative turning speed is the rod\'s own.', `The relative turning speed is ${f(t8rel, 2)} rad/s, so the rubbing speed is ${f(rub(t8rel, 9), 4)} m/s.`)
];
const drawings: Record<string,ReturnType<typeof diagram>> = {
  'K02-T1': plan(t1),
  'K02-T2': plan(t2),
  'K02-T5': plan(t5),
  'K02-T6': plan(t6)
};
export const items:readonly Problem[]=questions.map(p=>drawings[p.id]?{...p,diagram:drawings[p.id]!}:p);
export const ASSESSMENT_NOTE='You can use Draw this case where available, draw on paper or calculate. Enter your answers to check them.';

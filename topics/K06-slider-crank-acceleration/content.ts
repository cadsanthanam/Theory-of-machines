import { diagram } from '../../src/shared/learning/drawing';
// K06 written sections: Solved problems (K06-W1, W2, P1, P2) and Assessment items (K06-T1 to T8) of the topic SSOT, sections 3.3 and 3.4.
// Every number the learner is marked against and every number in a worked step is computed here from the K06 model (model.ts); tests/content.test.ts compares them
// with the values printed in the SSOT (reference script). Crank angles are from the extended stop; counter-clockwise is positive (KV6). Wording is draft [New], no faculty review.
// Where a question in the SSOT asks the learner to build the acceleration diagram, here the learner enters the values read from it (the construction tool is in K05's Experiment).
import { accelerationsAt, shortFormulaAccel, worstShortFormulaError, zeroAcceleration } from './model';
import type { Problem } from '../../src/shared/learning/types';
import { DEG, RPM, SIGNED, choice, f, item, num, sense, toward } from '../../src/shared/learning/authoring';

const size = (p: readonly [number, number]) => Math.hypot(p[0], p[1]);
export function solve(rMm: number, lMm: number, thetaDeg: number, omega: number, alpha = 0) {
  const a = accelerationsAt(rMm, lMm, thetaDeg * DEG, omega, alpha);
  if (a.status !== 'valid') throw new Error(`K06 content: ${a.status} at ${thetaDeg} degrees`);
  return { aB: Math.abs(a.aB![0]), towardShaft: a.aB![0] < 0, alpha3: a.alpha3!, omega3: a.omega3!, aAn: size(a.aAn!), aAt: size(a.aAt!), aBAn: size(a.aBAn!), aBAt: size(a.aBAt!), a };
}
const TOWARD = 'Toward the crank shaft', AWAY = 'Away from the crank shaft';
const dirField = (towardShaft: boolean) => toward('dir', 'Direction of the piston\'s acceleration', TOWARD, AWAY, towardShaft);
/** Decimals so that the printed answer has three significant figures. */
const dec3 = (v: number) => Math.max(0, 2 - Math.floor(Math.log10(Math.abs(v))));
const fields = (s: ReturnType<typeof solve>): Problem['fields'] => [num('aB', 'Acceleration of the piston', 'm/s²', s.aB, dec3(s.aB)), dirField(s.towardShaft), num('alpha3', 'Angular acceleration of the rod' + SIGNED, 'rad/s²', s.alpha3, dec3(s.alpha3))];

const plan=(r:ReturnType<typeof solve>)=>diagram('m/s²',
 ['Crank pin A',r.a.aA!,'Use the full acceleration at A.'],
 ['Rod normal',r.a.aBAn!,'Point back along the rod toward A.'],
 ['Rod tangent',r.a.aBAt!,'Draw across the rod to the piston direction.'],
 ['Slider B',r.a.aB!,'Start at the pole and draw on the line of stroke.',true]);
function worked(id: string, prompt: string, given: string[], rMm: number, lMm: number, thetaDeg: number, omega: number, rpm: number | null): Problem {
  const s = solve(rMm, lMm, thetaDeg, omega), r = rMm / 1000, l = lMm / 1000, short = Math.abs(shortFormulaAccel(rMm, lMm, thetaDeg * DEG, omega));
  const speed = rpm === null ? [] : [`Change the speed first: ω2 = ${rpm} × 2π / 60 = ${f(omega, 2)} rad/s.`];
  return { diagram:plan(s), id, kind: 'worked', prompt, given, slip: '', explanation: '', fields: fields(s),
    methods: [
      { name: 'By construction', steps: [
        ...speed,
        `First find ω3 from the velocity triangle: ω3 = ${f(Math.abs(s.omega3), 2)} rad/s, ${sense(s.omega3)}.`,
        `Choose a scale. From the point o' draw the crank pin's acceleration, ${f(s.aAn, 1)} m/s², toward the crank shaft.`,
        `From its end draw the rod's part toward A, along the rod: ω3² × AB = ${f(s.aBAn, 1)} m/s².`,
        'From the end of that part draw a line at right angles to the rod. The rod\'s other part lies on it.',
        `The piston accelerates along the stroke line, so draw that line through o'. It crosses the first line at b', and o'b' is ${f(s.aB, dec3(s.aB))} m/s².`,
        'The piece across the rod, divided by AB, gives the rod\'s angular acceleration.'] },
      { name: 'By the equations', steps: [
        ...speed,
        `The crank pin: a_A = ω2² × O2A = ${f(omega, 2)}² × ${f(r, 3)} = ${f(s.aAn, 1)} m/s², toward the crank shaft.`,
        `The rod's part toward A: ω3² × AB = ${f(Math.abs(s.omega3), 2)}² × ${f(l, 3)} = ${f(s.aBAn, 1)} m/s².`,
        'The piston has no acceleration across the stroke line. This gives the rod\'s angular acceleration.',
        `The part across the rod is α3 × AB, so α3 = ${f(s.alpha3, dec3(s.alpha3))} rad/s², ${sense(s.alpha3)}.`,
        `Adding the parts along the stroke gives the piston's acceleration: ${f(s.aB, dec3(s.aB))} m/s², ${s.towardShaft ? 'toward' : 'away from'} the crank shaft.`,
        `The short formula gives ${f(short, dec3(short))} m/s². It is approximate and is labelled so.`] }
    ] };
}
function practice(id: string, prompt: string, given: string[], rMm: number, lMm: number, thetaDeg: number, omega: number, alpha: number, hint: string): Problem {
  const s = solve(rMm, lMm, thetaDeg, omega, alpha);
  return { diagram:plan(s), id, kind: 'practice', prompt, given, hint, fields: fields(s),
    slip: 'Check the speed in rad/s first. Find ω3 from the velocity triangle. Then check each part of the acceleration.',
    explanation: `The model gives ${f(s.aB, dec3(s.aB))} m/s² ${s.towardShaft ? 'toward' : 'away from'} the crank shaft and α3 = ${f(s.alpha3, dec3(s.alpha3))} rad/s².` };
}
const W1 = worked('K06-W1', 'A slider-crank runs at a steady crank speed. Find the acceleration of the piston and the angular acceleration of the rod at the instant given.',
  ['Slider-crank rig: crank 40 mm, rod 140 mm, in line', 'Crank angle 45° from the extended stop', 'Crank speed 100 rad/s, steady'], 40, 140, 45, 100, null);
const W2 = worked('K06-W2', 'The engine of K02-W2 at the same position and speed. Find the piston\'s acceleration and the rod\'s angular acceleration.',
  ['Crank 60 mm, rod 240 mm, in line', 'Crank angle 60° from the extended stop', 'Crank speed 300 rev/min, steady'], 60, 240, 60, 300 * RPM, 300);
const P1 = practice('K06-P1', 'Find the acceleration of the piston and the angular acceleration of the rod.', ['Crank 50 mm, rod 200 mm, in line', 'Crank angle 120° from the extended stop', 'Crank speed 40 rad/s, steady'], 50, 200, 120, 40, 0,
  'Find ω3 first from the velocity triangle. The crank pin\'s part is ω2² × O2A toward the shaft.');
const P2 = practice('K06-P2', 'As P1, but the crank is also speeding up. Find the acceleration of the piston and the angular acceleration of the rod.', ['Crank 50 mm, rod 200 mm, in line', 'Crank angle 120° from the extended stop', 'Crank speed 40 rad/s, speeding up at 200 rad/s²'], 50, 200, 120, 40, 200,
  'The crank pin now has a second part, α2 × O2A, along its path and at right angles to the crank.');
export const solved: readonly Problem[] = [W1, W2, P1, P2];

const t1 = solve(55, 220, 40, 480 * RPM), t2 = solve(70, 245, 130, 20), ext3 = solve(35, 140, 0, 600 * RPM), fold3 = solve(35, 140, 180, 600 * RPM), ext4 = solve(90, 270, 0, 150 * RPM), fold4 = solve(90, 270, 180, 150 * RPM);
const zero = zeroAcceleration(40, 100, 100), e5 = worstShortFormulaError(40, 200, 100), e25 = worstShortFormulaError(40, 100, 100);
if (zero === null) throw new Error('K06 content: no zero');
const short2 = Math.abs(shortFormulaAccel(70, 245, 130 * DEG, 20));
const pc = (x: number) => x * 100;
const questions: readonly Problem[] = [
  item('K06-T1', 'LO1', 'Slider-crank with crank 55 mm and rod 220 mm. The crank is at 40° from the extended stop and turns steadily at 480 rev/min. Build the acceleration diagram on paper, or work it out. Give the piston\'s acceleration and its direction.',
    [num('aB', 'Acceleration of the piston', 'm/s²', t1.aB, 0, { tol: 0.05 }), dirField(t1.towardShaft)],
    'Known parts first: the crank pin\'s part toward the shaft, and the rod\'s part toward the crank pin. Then the lines along and across the rod.', `The piston's acceleration is ${f(t1.aB, 0)} m/s², toward the crank shaft.`,
    { hint: 'Find ω3 from the velocity triangle. Then the rod\'s part toward A is ω3² × AB.' }),
  item('K06-T2', 'LO1', 'Slider-crank with crank 70 mm and rod 245 mm. The crank is at 130° and turns steadily at 20 rad/s. Find the piston\'s acceleration with the exact formula, and its direction.',
    [num('aB', 'Acceleration of the piston', 'm/s²', t2.aB, 1), dirField(t2.towardShaft)],
    'Check the sign of cos θ and of cos 2θ at 130°.', `The exact value is ${f(t2.aB, 1)} m/s², away from the crank shaft. The short formula gives ${f(short2, 1)} m/s², which is accepted too.`),
  item('K06-T3', 'LO2', 'Crank 35 mm, rod 140 mm, 600 rev/min, steady. Find the piston\'s acceleration at the extended stop and at the folded stop. Which end is larger?',
    [num('ext', 'At the extended stop', 'm/s²', ext3.aB, 0), num('fold', 'At the folded stop', 'm/s²', fold3.aB, 0), choice('larger', 'The larger one', ['The extended stop', 'The folded stop', 'They are equal'], 0)],
    'If the two are equal: the rod\'s part toward the crank pin adds at one end and subtracts at the other.', `At the extended stop r ω² (1 + r/l) = ${f(ext3.aB, 0)} m/s². At the folded stop r ω² (1 − r/l) = ${f(fold3.aB, 0)} m/s².`),
  item('K06-T4', 'LO2', 'Crank 90 mm, rod 270 mm, 150 rev/min, steady. Find the piston\'s acceleration at both stops.',
    [num('ext', 'At the extended stop', 'm/s²', ext4.aB, 1), num('fold', 'At the folded stop', 'm/s²', fold4.aB, 1)],
    'Change rev/min to rad/s before squaring.', `The extended stop gives ${f(ext4.aB, 1)} m/s² and the folded stop ${f(fold4.aB, 1)} m/s².`),
  item('K06-T5', 'LO3', 'Crank 40 mm, rod 100 mm. Give the crank angle from the extended stop at which the piston\'s acceleration is zero.',
    [num('theta', 'Crank angle of zero acceleration', '°', zero / DEG, 1, { abs: 2, also: [360 - zero / DEG] })],
    'If you gave 90°: the acceleration is zero where the speed is greatest, and that is before the quarter turn.', `The acceleration is zero at ${f(zero / DEG, 1)}° (and at ${f(360 - zero / DEG, 1)}°).`),
  item('K06-T6', 'LO3', 'The crank turns at a steady, nonzero speed. On a graph of signed piston velocity against crank angle, where is piston acceleration zero?',
    [choice('where', 'Where it is zero', ['At the two ends of the stroke.', 'At the horizontal tangents of the signed velocity curve.', 'Where the speed is zero.'], 1)],
    'At a stop the velocity crosses zero as the piston reverses. Look for where signed velocity stops increasing or decreasing.', 'With θ in radians, acceleration is ω times dv/dθ. It vanishes at both interior velocity extrema. At the stops the velocity is zero and acceleration is nonzero.'),
  item('K06-T7', 'LO4', 'Crank 40 mm, rod 200 mm (n = 5). Is the short formula within 1 percent of r ω² at every crank angle? Give the largest difference.',
    [choice('yes', 'Within 1 percent at every angle?', ['Yes', 'No'], pc(e5.share) <= 1 ? 0 : 1), num('share', 'Largest difference', '% of r ω²', pc(e5.share), 2, { tol: 0.05 })],
    'The error falls as n grows: about 3.6 percent at n = 2.5, 1.2 percent at 3.5, 0.4 percent at 5.', `The largest difference is ${f(pc(e5.share), 2)} percent of r ω², so yes.`),
  item('K06-T8', 'LO4', 'Crank 40 mm, rod 100 mm (n = 2.5). Is the short formula within 2 percent of r ω² at every crank angle? Give the largest difference.',
    [choice('yes', 'Within 2 percent at every angle?', ['Yes', 'No'], pc(e25.share) <= 2 ? 0 : 1), num('share', 'Largest difference', '% of r ω²', pc(e25.share), 2, { tol: 0.05 })],
    'Use the exact formula when the rod is short.', `The largest difference is ${f(pc(e25.share), 2)} percent of r ω², so no.`)
];
const drawings: Record<string,ReturnType<typeof diagram>> = {
  'K06-T1': plan(t1),
  'K06-T2': plan(t2)
};
export const items:readonly Problem[]=questions.map(p=>drawings[p.id]?{...p,diagram:drawings[p.id]!}:p);
export const ASSESSMENT_NOTE='You may draw on paper or calculate first. For items with a board, check each vector by dragging or typing. Both parts count toward completion.';

import { diagram } from '../../src/shared/learning/drawing';
// K06 written sections: Solved problems (K06-W1, W2, W3, P1, P2) and Assessment items (K06-T1 to T8) of the topic SSOT, sections 3.3 and 3.4.
// Every number the learner is marked against and every number in a worked step is computed here from the K06 model (model.ts); tests/content.test.ts compares them
// with an independent solution and re-evaluates the printed arithmetic. Crank angles are from the extended stop; anticlockwise is positive (KV6). Wording is draft [New], no faculty review.
// The page pairs worked example i with practice i, so the order of `solved` puts each practice after the example of its kind.
// Where a question in the SSOT asks the learner to build the acceleration diagram, here the learner enters the values read from it (the construction tool is in K05's Experiment).
import { accelerationsAt, shortFormulaAccel, worstShortFormulaError, zeroAcceleration } from './model';
import type { Problem } from '../../src/shared/learning/types';
import { DEG, RPM, choice, f, item, num, toward } from '../../src/shared/learning/authoring';

const SIGNED = ' (anticlockwise positive)';
const sense = (w: number): string => (w >= 0 ? 'anticlockwise' : 'clockwise');
/** A printed signed number with a real minus sign. */
const sg = (v: number, d: number): string => f(v, d).replace('-', '−');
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
const fields = (s: ReturnType<typeof solve>): Problem['fields'] => [num('aB', 'Size of the piston\'s acceleration', 'm/s²', s.aB, dec3(s.aB)), dirField(s.towardShaft), num('alpha3', 'Angular acceleration of the rod' + SIGNED, 'rad/s²', s.alpha3, dec3(s.alpha3))];

const plan=(r:ReturnType<typeof solve>)=>diagram('m/s²',
 ['Crank pin A',r.a.aA!,'Use the full acceleration at A. Add the part along the path if the crank is speeding up.'],
 ['Rod part toward A',r.a.aBAn!,'Point back along the rod toward A.'],
 ['Rod part across',r.a.aBAt!,'Draw across the rod to the piston direction.'],
 ['Slider B',r.a.aB!,'Start at the pole and draw on the line of stroke.',true]);
/** The givens of a slider-crank problem. Every one says where the crank angle starts, which way the crank turns and on which side the piston is. */
const given = (rMm: number, lMm: number, thetaDeg: number, speed: string): string[] => [
  `Crank ${rMm} mm, rod ${lMm} mm`,
  'In line: the piston moves on a straight line through the crank shaft, to the right of the shaft',
  `Crank angle ${thetaDeg}°, measured anticlockwise from the extended stop, where the piston is farthest from the shaft`,
  `Crank turning anticlockwise at ${speed}`];
function worked(id: string, prompt: string, rMm: number, lMm: number, thetaDeg: number, omega: number, rpm: number | null, alpha = 0): Problem {
  const s = solve(rMm, lMm, thetaDeg, omega, alpha), r = rMm / 1000, l = lMm / 1000, short = shortFormulaAccel(rMm, lMm, thetaDeg * DEG, omega);
  // h: height of the crank pin above the stroke line; c: its distance along the line from the shaft; q: the length of the rod along the line
  const h = r * Math.sin(thetaDeg * DEG), c = r * Math.cos(thetaDeg * DEG), q = Math.sqrt(l * l - h * h), W3 = f(Math.abs(s.omega3), 3), W = f(omega, rpm === null ? 0 : 3);
  const speed = rpm === null ? [] : [`Change the speed first: ω2 = ${rpm} × 2π / 60 = ${f(omega, 2)} rad/s. Keep ${W} for the next steps.`];
  const signed = s.towardShaft ? -s.aB : s.aB, n1 = -omega * omega * c, n2 = -alpha * h, n3 = -s.omega3 * s.omega3 * q, n4 = s.alpha3 * h;
  const across = alpha === 0 ? `(${W}² − ${W3}²) × ${f(h, 5)}` : `((${W}² − ${W3}²) × ${f(h, 5)} − ${alpha} × ${f(c, 5)})`;
  return { diagram:plan(s), id, kind: 'worked', prompt, given: given(rMm, lMm, thetaDeg, (rpm === null ? `${omega} rad/s, ` : `${rpm} rev/min, `) + (alpha === 0 ? 'steady' : `speeding up at ${alpha} rad/s²`)), slip: '', explanation: '', fields: fields(s),
    methods: [
      { name: 'By construction', steps: [
        ...speed,
        `First find ω3 from the velocity triangle, because the rod's part toward A needs it: ω3 = ${W3} rad/s, ${sense(s.omega3)}.`,
        `Choose a scale. From the point o' draw the crank pin's part toward the crank shaft, ω2² × O2A = ${f(s.aAn, 1)} m/s².`,
        ...(alpha === 0 ? [] : [`The crank is speeding up. From the end of that part draw α2 × O2A = ${f(s.aAt, 2)} m/s², at right angles to the crank, the way A moves.`]),
        `From its end draw the rod's part toward A, along the rod: ω3² × AB = ${f(s.aBAn, 2)} m/s².`,
        'From the end of that part draw a line at right angles to the rod. The rod\'s other part lies on it.',
        `The piston accelerates along the stroke line, so draw that line through o'. It crosses the first line at b', and o'b' is ${f(s.aB, dec3(s.aB))} m/s².`,
        `The piece across the rod is ${f(s.aBAt, 3)} m/s². Divide it by AB: ${f(s.aBAt, 3)} ÷ ${f(l, 3)} = ${f(Math.abs(s.alpha3), dec3(s.alpha3))} rad/s², ${sense(s.alpha3)}.`] },
      { name: 'By the equations', steps: [
        ...speed,
        `Find the height of A above the stroke line and its distance along it. h = ${f(r, 3)} × sin ${thetaDeg}° = ${f(h, 5)} m and c = ${f(r, 3)} × cos ${thetaDeg}° = ${f(c, 5)} m.`,
        `The rod drops by h, so its length along the stroke line is q = √(${f(l, 3)}² − ${f(h, 5)}²) = ${f(q, 4)} m. Later steps carry one more figure than each result shows.`,
        `The piston cannot move across the line, so ω3 × q must cancel ω2 × c. In size, ω3 = ${W} × ${f(c, 5)} ÷ ${f(q, 5)} = ${f(Math.abs(s.omega3), 2)} rad/s, ${sense(s.omega3)}.`,
        `The crank pin: ω2² × O2A = ${W}² × ${f(r, 3)} = ${f(s.aAn, 1)} m/s², toward the crank shaft.`,
        ...(alpha === 0 ? [] : [`The crank is speeding up, so A also has α2 × O2A = ${alpha} × ${f(r, 3)} = ${f(s.aAt, 2)} m/s² along its path.`]),
        `The rod's part toward A: ω3² × AB = ${W3}² × ${f(l, 3)} = ${f(s.aBAn, 2)} m/s². The rod's other part, α3 × AB, is across the rod.`,
        `The piston has no acceleration across the stroke line, so the parts across the line add to zero: −ω2² h ${alpha === 0 ? '' : '+ α2 c '}+ ω3² h + α3 q = 0.`,
        `So α3 = ${across} ÷ ${f(q, 5)} = ${f(s.alpha3, dec3(s.alpha3))} rad/s², ${sense(s.alpha3)}.`,
        `Now add the parts along the line, away from the shaft positive: a = −ω2² c ${alpha === 0 ? '' : '− α2 h '}− ω3² q + α3 h.`,
        `a = ${sg(n1, 2)} ${alpha === 0 ? '' : `− ${f(-n2, 2)} `}− ${f(-n3, 2)} + ${f(n4, 2)} = ${sg(signed, dec3(s.aB))} m/s². The minus sign means toward the crank shaft.`,
        ...(alpha === 0 ? [`Check with the short formula, −r ω² (cos θ + (r/l) cos 2θ): it gives ${sg(short, dec3(short))} m/s². It is approximate.`] : ['The short formula is for a steady crank, so it cannot be used here.'])] }
    ] };
}
function practice(id: string, prompt: string, rMm: number, lMm: number, thetaDeg: number, omega: number, alpha: number, hint: string): Problem {
  const s = solve(rMm, lMm, thetaDeg, omega, alpha);
  return { diagram:plan(s), id, kind: 'practice', prompt, given: given(rMm, lMm, thetaDeg, `${omega} rad/s, ${alpha === 0 ? 'steady' : `speeding up at ${alpha} rad/s²`}`), hint, fields: fields(s),
    slip: 'Find ω3 from the velocity triangle. Then check each part of the acceleration and its direction.',
    explanation: `The piston accelerates at ${f(s.aB, dec3(s.aB))} m/s² ${s.towardShaft ? 'toward' : 'away from'} the crank shaft, and α3 = ${f(s.alpha3, dec3(s.alpha3))} rad/s².` };
}
const FIND = 'Find the acceleration of the piston and the angular acceleration of the rod at the instant given.';
const W1 = worked('K06-W1', 'A slider-crank runs at a steady crank speed. ' + FIND, 40, 140, 45, 100, null);
const W2 = worked('K06-W2', 'The crank speed of this engine is given in rev/min. ' + FIND, 60, 240, 60, 300 * RPM, 300);
const W3 = worked('K06-W3', 'The crank of this slider-crank is speeding up. ' + FIND, 60, 210, 50, 30, null, 150);
const P1 = practice('K06-P1', 'This slider-crank runs at a steady crank speed. ' + FIND, 50, 200, 120, 40, 0,
  'Find ω3 first from the velocity triangle. The crank pin\'s part is ω2² × O2A toward the shaft.');
const P2 = practice('K06-P2', 'The crank of this slider-crank is speeding up. ' + FIND, 50, 200, 120, 40, 200,
  'The crank pin has a second part, α2 × O2A, along its path and at right angles to the crank.');
export const solved: readonly Problem[] = [W1, W3, W2, P1, P2];

const t1 = solve(55, 220, 40, 480 * RPM), t2 = solve(70, 245, 130, 20), ext3 = solve(35, 140, 0, 600 * RPM), fold3 = solve(35, 140, 180, 600 * RPM), ext4 = solve(90, 270, 0, 150 * RPM), fold4 = solve(90, 270, 180, 150 * RPM);
const zero = zeroAcceleration(40, 100, 100), e7 = worstShortFormulaError(50, 225, 100), e8 = worstShortFormulaError(60, 165, 100);
if (zero === null) throw new Error('K06 content: no zero');
const short2 = Math.abs(shortFormulaAccel(70, 245, 130 * DEG, 20));
const pc = (x: number) => x * 100;
const questions: readonly Problem[] = [
  item('K06-T1', 'LO1', 'Build the acceleration diagram of this slider-crank on paper, or work it out. Give the piston\'s acceleration and its direction.',
    [num('aB', 'Size of the piston\'s acceleration', 'm/s²', t1.aB, 0, { tol: 0.05 }), dirField(t1.towardShaft)],
    'Known parts first: the crank pin\'s part toward the shaft, and the rod\'s part toward the crank pin. Then the lines along and across the rod.', `The piston's acceleration is ${f(t1.aB, 0)} m/s², toward the crank shaft.`,
    { given: given(55, 220, 40, '480 rev/min, steady'), hint: 'Find ω3 from the velocity triangle. Then the rod\'s part toward A is ω3² × AB.' }),
  item('K06-T2', 'LO1', 'Find the acceleration of this piston with the exact formula, and its direction.',
    [num('aB', 'Size of the piston\'s acceleration', 'm/s²', t2.aB, 1), dirField(t2.towardShaft)],
    'Check the signs at 130°: cos θ and cos 2θ are both negative there. Put n = l/r = 3.5 in the exact formula.', `The exact value is ${f(t2.aB, 1)} m/s², away from the crank shaft. The short formula gives ${f(short2, 1)} m/s², which is accepted too.`, { given: given(70, 245, 130, '20 rad/s, steady') }),
  item('K06-T3', 'LO2', 'An in-line slider-crank has a crank of 35 mm and a rod of 140 mm. The crank turns steadily at 600 rev/min. Find the piston\'s acceleration at the extended stop and at the folded stop. Which end is larger?',
    [num('ext', 'Size at the extended stop', 'm/s²', ext3.aB, 0), num('fold', 'Size at the folded stop', 'm/s²', fold3.aB, 0), choice('larger', 'The larger one', ['The extended stop', 'The folded stop', 'They are equal'], 0)],
    'If the two are equal: the rod\'s part toward the crank pin adds at one end and subtracts at the other.', `At the extended stop r ω² (1 + r/l) = ${f(ext3.aB, 0)} m/s². At the folded stop r ω² (1 − r/l) = ${f(fold3.aB, 0)} m/s².`),
  item('K06-T4', 'LO2', 'An in-line slider-crank has a crank of 90 mm and a rod of 270 mm. The crank turns steadily at 150 rev/min. Find the piston\'s acceleration at both stops.',
    [num('ext', 'Size at the extended stop', 'm/s²', ext4.aB, 1), num('fold', 'Size at the folded stop', 'm/s²', fold4.aB, 1)],
    'Change rev/min to rad/s before squaring. Then add the rod\'s part, r ω² × r/l, at the extended stop and subtract it at the folded stop.', `The extended stop gives ${f(ext4.aB, 1)} m/s² and the folded stop ${f(fold4.aB, 1)} m/s².`),
  item('K06-T5', 'LO3', 'An in-line slider-crank has a crank of 40 mm and a rod of 100 mm, and turns steadily. Give a crank angle, measured anticlockwise from the extended stop, at which the piston\'s acceleration is zero.',
    [num('theta', 'Crank angle of zero acceleration', '°', zero / DEG, 1, { abs: 2, also: [360 - zero / DEG] })],
    'If you gave 90°: the acceleration is zero where the speed is greatest, and that is before the quarter turn. The rod is not in line with the stroke there, so it adds a part of its own.', `The acceleration is zero at ${f(zero / DEG, 1)}° (and at ${f(360 - zero / DEG, 1)}°).`),
  item('K06-T6', 'LO3', 'The crank turns at a steady, nonzero speed. On a graph of signed piston velocity against crank angle, where is piston acceleration zero?',
    [choice('where', 'Where it is zero', ['At crank angles of 90° and 270°.', 'At the horizontal tangents of the signed velocity curve.', 'Where the speed is zero.'], 1)],
    'If you chose 90° and 270°: the slanting rod makes the piston fastest before the first quarter turn is complete. If you chose zero speed: the piston is reversing there, so its velocity is changing.', 'The velocity stops rising or falling where its curve is level. With θ in radians, acceleration is ω times dv/dθ. It vanishes at both interior velocity extrema. At the stops the velocity is zero and acceleration is nonzero.'),
  item('K06-T7', 'LO4', 'An in-line slider-crank has a crank of 50 mm and a rod of 225 mm. Is the short formula within 1 percent of r ω² at every crank angle? Give the largest difference.',
    [choice('yes', 'Within 1 percent at every angle?', ['Yes', 'No'], pc(e7.share) <= 1 ? 0 : 1), num('share', 'Size of the largest difference', '% of r ω²', pc(e7.share), 2, { tol: 0.05 })],
    'The difference is largest at 90° and 270°. Work out both formulas at 90° and compare their difference with r ω², not with the acceleration there.', `At 90° the exact size is r ω² ÷ √(n² − 1) and the short one is r ω² ÷ n, with n = 225 ÷ 50 = 4.5. The largest difference is ${f(pc(e7.share), 2)} percent of r ω², so yes.`),
  item('K06-T8', 'LO4', 'An in-line slider-crank has a crank of 60 mm and a rod of 165 mm. Is the short formula within 2 percent of r ω² at every crank angle? Give the largest difference.',
    [choice('yes', 'Within 2 percent at every angle?', ['Yes', 'No'], pc(e8.share) <= 2 ? 0 : 1), num('share', 'Size of the largest difference', '% of r ω²', pc(e8.share), 2, { tol: 0.05 })],
    'Find n = rod ÷ crank, then compare the two formulas at 90°, where they differ most. A shorter rod gives a larger difference.', `Here n = 165 ÷ 60 = 2.75. The largest difference is ${f(pc(e8.share), 2)} percent of r ω², so no. Use the exact formula when the rod is short.`)
];
const drawings: Record<string,ReturnType<typeof diagram>> = {
  'K06-T1': plan(t1),
  'K06-T2': plan(t2)
};
export const items:readonly Problem[]=questions.map(p=>drawings[p.id]?{...p,diagram:drawings[p.id]!}:p);
export const ASSESSMENT_NOTE='You may draw on paper or calculate first. For items with a board, check each vector by dragging or typing. Both parts count toward completion.';

import { diagram } from '../../src/shared/learning/drawing';
// K05 written sections: Solved problems (K05-W1, W2, W3, P1, P2) and Assessment items (K05-T1 to T8) of the topic SSOT, sections 3.3 and 3.4.
// Every number the learner is marked against and every number in a worked step is computed here from the K05 model (model.ts); tests/content.test.ts compares them
// with an independent solution and re-evaluates the printed arithmetic. Open assembly (rocker end above the frame line); anticlockwise is positive (KV6).
// Wording is draft [New], no faculty review. The page pairs worked example i with practice i, so the order of `solved` puts each practice after the example of its kind.
// Where a question in the SSOT asks the learner to build the acceleration diagram, here the learner enters the values read from it (the construction tool is in the Experiment, activity 3).
import { queryAt } from '../M03-four-bar/model';
import { accelerationsAt, rigInput } from './model';
import type { Problem } from '../../src/shared/learning/types';
import { DEG, choice, f, item, num } from '../../src/shared/learning/authoring';

type Rig = readonly [number, number, number, number];
type Pair = readonly [number, number];
const SIGNED = ' (anticlockwise positive)';
const sense = (w: number): string => (w >= 0 ? 'anticlockwise' : 'clockwise');
/** A printed signed number with a real minus sign; a value that is zero to rounding prints as 0. */
const sg = (v: number, d: number): string => (Math.abs(v) < 1e-9 ? '0' : f(v, d).replace('-', '−'));
/** The same number as a factor inside an expression: a negative one goes in brackets. */
const br = (v: number, d: number): string => (v < -1e-9 ? `(${sg(v, d)})` : sg(v, d));
/** The same number as a term that follows another one. */
const term = (v: number, d: number): string => (v < -1e-9 ? '− ' : '+ ') + sg(Math.abs(v), d);
const pair = (p: Pair, d: number): string => `(${sg(p[0], d)}, ${sg(p[1], d)})`;
const size = (p: Pair) => Math.hypot(p[0], p[1]);
export function solve(rig: Rig, thetaDeg: number, omega: number, alpha = 0) {
  const a = accelerationsAt(rig, thetaDeg * DEG, omega, alpha), q = queryAt(rigInput(rig), thetaDeg * DEG);
  if (a.status !== 'valid' || !q.A || !q.B) throw new Error(`K05 content: ${a.status} at ${thetaDeg} degrees`);
  const AB: Pair = [(q.B[0] - q.A[0]) / 1000, (q.B[1] - q.A[1]) / 1000], O4B: Pair = [(q.B[0] - rig[3]) / 1000, q.B[1] / 1000];
  return { aA: size(a.aA!), aAn: size(a.aAn!), aAt: size(a.aAt!), aBn: size(a.aBn!), aBt: size(a.aBt!), aB: size(a.aB!), aBAn: size(a.aBAn!), aBAt: size(a.aBAt!), omega3: a.omega3!, omega4: a.omega4!, alpha3: a.alpha3!, alpha4: a.alpha4!, a, AB, O4B };
}
/** Decimals so that the printed answer has three significant figures. */
const dec3 = (v: number) => Math.max(0, 2 - Math.floor(Math.log10(Math.abs(v) || 1)));
const fields = (s: ReturnType<typeof solve>): Problem['fields'] => [
  num('aA', 'Size of the acceleration of the crank pin A', 'm/s²', s.aA, dec3(s.aA)), num('aBn', 'Size of the part of a_B toward the rocker pivot', 'm/s²', s.aBn, 2), num('aBt', 'Size of the part of a_B along the path of B', 'm/s²', s.aBt, dec3(s.aBt)),
  num('aB', 'Size of a_B, the acceleration of the rocker end B', 'm/s²', s.aB, dec3(s.aB)), num('alpha3', 'Angular acceleration of the coupler' + SIGNED, 'rad/s²', s.alpha3, dec3(s.alpha3)), num('alpha4', 'Angular acceleration of the rocker' + SIGNED, 'rad/s²', s.alpha4, dec3(s.alpha4))];

const plan=(r:ReturnType<typeof solve>)=>diagram('m/s²',
 ['Crank pin A',r.a.aA!,'Include the part toward the pivot. Add the part along the path if the crank is speeding up.'],
 ['Coupler part toward A',r.a.aBAn!,'Point along the coupler toward A.'],
 ['Coupler part across',r.a.aBAt!,'At right angles to the coupler, close at the rocker arrow.'],
 ['Rocker part toward O4',r.a.aBn!,'Start at the pole and point toward the pivot. At a stop this part is zero.',true],
 ['Rocker part along path',r.a.aBt!,'Close the polygon across the rocker.']);

/** The givens of a four-bar problem. Every one says where the crank angle starts, which way the crank turns and what "open assembly" means. */
const given = ([a, b, c, g]: Rig, thetaDeg: number, omega: number, alpha = 0): string[] => [
  `Crank ${a} mm, coupler ${b} mm, rocker ${c} mm, frame ${g} mm`,
  'The frame line runs from the crank pivot O2 to the rocker pivot O4 on its right',
  'Open assembly: the rocker end B is above the frame line',
  `Crank angle ${thetaDeg}°, measured anticlockwise from the frame line`,
  `Crank turning anticlockwise at ${omega} rad/s, ${alpha === 0 ? 'steady' : `speeding up at ${alpha} rad/s²`}`];

function worked(id: string, prompt: string, rig: Rig, thetaDeg: number, omega: number, alpha: number): Problem {
  const s = solve(rig, thetaDeg, omega, alpha), [a, b, c] = rig, m = (mm: number) => f(mm / 1000, 3), stopped = Math.abs(s.omega4) < 1e-9;
  const w3 = f(Math.abs(s.omega3), 4), w4 = stopped ? '0' : f(Math.abs(s.omega4), 4), A = s.a.aA!, N3 = s.a.aBAn!, N4 = s.a.aBn!, [p, q] = s.AB, [u, v] = s.O4B;
  const E = N4[0] - A[0] - N3[0], F = N4[1] - A[1] - N3[1], a3 = sg(s.alpha3, dec3(s.alpha3)), a4 = sg(s.alpha4, dec3(s.alpha4)), aB = f(s.aB, dec3(s.aB));
  const toward2 = `ω2² × O2A = ${omega}² × ${m(a)} = ${f(s.aAn, 2)} m/s²`;
  const crank = alpha === 0 ? [`The crank turns steadily, so A has only the part toward O2: a_A = ${toward2}.`]
    : [`The crank pin A has a part toward O2: ${toward2}.`, `The crank is speeding up, so A also has a part along its path, the way it moves: α2 × O2A = ${alpha} × ${m(a)} = ${f(s.aAt, 3)} m/s².`,
      `The two parts are at right angles, so a_A = √(${f(s.aAn, 3)}² + ${f(s.aAt, 3)}²) = ${f(s.aA, 2)} m/s².`];
  const rocker = stopped ? 'The rocker is not turning at this instant, so its part toward O4 is zero.' : `The rocker's part toward O4: ω4² × O4B = ${w4}² × ${m(c)} = ${f(s.aBn, 4)} m/s².`;
  return { diagram:plan(s), id, kind: 'worked', prompt, given: given(rig, thetaDeg, omega, alpha), slip: '', explanation: '', fields: fields(s),
    methods: [
      { name: 'By construction', steps: [
        `First find the velocities, because the parts toward the pivots need them: ω3 = ${w3} and ω4 = ${w4} rad/s in size.`,
        ...(alpha === 0 ? [`Choose a scale. From the point o' draw a_A, ${f(s.aA, 2)} m/s², toward O2. Its end is a'.`]
          : [`Choose a scale. From the point o' draw the crank pin's part toward O2, ${f(s.aAn, 2)} m/s².`, `From its end draw the crank pin's part along its path, ${f(s.aAt, 2)} m/s², the way A moves. Its end is a'.`]),
        `From a' draw the coupler's part toward A, ω3² × AB = ${w3}² × ${m(b)} = ${f(s.aBAn, 3)} m/s². From its end draw a line at right angles to AB.`,
        stopped ? 'The rocker is not turning at this instant, so its part toward O4 is zero. There is nothing to draw for it.' : `From o' draw the rocker's part toward O4, ω4² × O4B = ${f(s.aBn, 4)} m/s².`,
        stopped ? 'The rocker\'s line therefore starts at o\' itself. Draw it through o\' at right angles to O4B.' : 'From the end of that part draw a line at right angles to O4B.',
        `B belongs to both links, so it lies on both lines. They cross at b', and o'b' is a_B: ${aB} m/s².`,
        `The piece across the coupler is ${f(s.aBAt, 4)} m/s². Divide it by AB: ${f(s.aBAt, 4)} ÷ ${m(b)} = ${f(Math.abs(s.alpha3), dec3(s.alpha3))} rad/s², ${sense(s.alpha3)}.`,
        `The piece across the rocker is ${f(s.aBt, 4)} m/s². Divide it by O4B: ${f(s.aBt, 4)} ÷ ${m(c)} = ${f(Math.abs(s.alpha4), dec3(s.alpha4))} rad/s², ${sense(s.alpha4)}.`] },
      { name: 'By the equations', steps: [
        ...crank,
        `Take x along the frame line from O2 to O4, and y upward. The positions give AB = ${pair(s.AB, 5)} m and O4B = ${pair(s.O4B, 5)} m. Later steps carry one more figure than each result shows.`,
        `The velocity equations give the angular speeds ω3 = ${w3} and ω4 = ${w4} rad/s in size.`,
        `The coupler's part toward A: ω3² × AB = ${w3}² × ${m(b)} = ${f(s.aBAn, 3)} m/s².`,
        rocker,
        `A part toward a pivot points back along its link. In (x, y) form a_A is ${pair(A, 4)}, the coupler's part is ${pair(N3, 4)} and the rocker's part is ${pair(N4, 4)} m/s².`,
        'The part across a link turns its (x, y) a quarter turn, to (−y, x), and multiplies it by α. Write a_B through the coupler and through the rocker. Both must agree.',
        `Along x: ${sg(A[0], 4)} ${term(N3[0], 4)} − ${br(q, 5)} α3 = ${sg(N4[0], 4)} − ${br(v, 5)} α4.`,
        `Along y: ${sg(A[1], 4)} ${term(N3[1], 4)} + ${br(p, 5)} α3 = ${sg(N4[1], 4)} + ${br(u, 5)} α4.`,
        `Collect the unknowns on the left: ${sg(-q, 5)} α3 ${term(v, 5)} α4 = ${sg(E, 4)}, and ${sg(p, 5)} α3 ${term(-u, 5)} α4 = ${sg(F, 4)}.`,
        `Multiply the first by ${sg(u, 5)} and the second by ${sg(v, 5)}, then add. The α4 terms cancel, which leaves α3 alone.`,
        `α3 = (${sg(E, 4)} × ${br(u, 5)} + ${br(F, 4)} × ${br(v, 5)}) ÷ (${sg(p, 5)} × ${br(v, 5)} − ${br(q, 5)} × ${br(u, 5)}) = ${a3} rad/s².`,
        `Put α3 back into the first: α4 = (${sg(E, 4)} + ${br(q, 5)} × ${br(s.alpha3, 3)}) ÷ ${br(v, 5)} = ${a4} rad/s².`,
        `Anticlockwise is positive, so α3 is ${sense(s.alpha3)} and α4 is ${sense(s.alpha4)}.`,
        `The part of a_B along the path: α4 × O4B = ${f(Math.abs(s.alpha4), 3)} × ${m(c)} = ${f(s.aBt, dec3(s.aBt))} m/s².`,
        stopped ? `The other part is zero, so a_B is the same: ${aB} m/s².` : `The two parts are at right angles, so a_B = √(${f(s.aBn, 4)}² + ${f(s.aBt, 4)}²) = ${aB} m/s².`] }
    ] };
}
function practice(id: string, prompt: string, rig: Rig, thetaDeg: number, omega: number, alpha: number, hint: string): Problem {
  const s = solve(rig, thetaDeg, omega, alpha);
  return { diagram:plan(s), id, kind: 'practice', prompt, given: given(rig, thetaDeg, omega, alpha), hint, fields: fields(s),
    slip: 'Find the velocities first: both ω3 and ω4 are needed. Then check each part of a_B and its direction.',
    explanation: `a_B = ${f(s.aB, dec3(s.aB))} m/s². α3 = ${sg(s.alpha3, dec3(s.alpha3))} and α4 = ${sg(s.alpha4, dec3(s.alpha4))} rad/s².` };
}
const FIND = 'Find the accelerations and the angular accelerations at the instant given.';
const W1 = worked('K05-W1', 'A four-bar linkage runs at a steady crank speed. Its rocker end is at the end of its swing, so it is stopped for an instant. ' + FIND, [30, 60, 70, 80], 240, 10, 0);
const W2 = worked('K05-W2', 'A four-bar linkage runs at a steady crank speed. ' + FIND, [50, 120, 100, 150], 45, 8, 0);
const W3 = worked('K05-W3', 'The crank of this four-bar linkage is speeding up. ' + FIND, [45, 130, 100, 140], 75, 6, 20);
const P1 = practice('K05-P1', 'The crank of this four-bar linkage is speeding up. ' + FIND, [50, 120, 100, 150], 45, 8, 20,
  'The crank pin has a part α2 × O2A along its path, as well as ω2² × O2A toward O2.');
const P2 = practice('K05-P2', 'This four-bar linkage runs at a steady crank speed. ' + FIND, [40, 110, 80, 120], 70, 12, 0,
  'Find ω3 and ω4 from the velocity triangle first. Then the two known parts at B.');
export const solved: readonly Problem[] = [W2, W3, W1, P2, P1];

const t1n = 12 * 12 * 0.045, t1t = 30 * 0.045, t1 = Math.hypot(t1n, t1t), t2n = 5 * 5 * 0.12, t2t = 8 * 0.12;
const R5: Rig = [35, 90, 75, 100], R6: Rig = [45, 110, 85, 120], RIG: Rig = [30, 60, 70, 80];
const t5 = solve(R5, 60, 10), t6 = solve(R6, 200, 6), p90 = solve(RIG, 90, 10);
// the two stops of the Experiment's rocker: crank and coupler in one line, stretched (cosine rule, 90 against 80 and 70 mm) and folded (240 degrees)
const stopA = solve(RIG, Math.acos((90 ** 2 + 80 ** 2 - 70 ** 2) / (2 * 90 * 80)) / DEG, 10).aB, stopB = solve(RIG, 240, 10).aB;
const questions: readonly Problem[] = [
  item('K05-T1', 'LO1', 'A crank 45 mm long turns at 12 rad/s and is speeding up at 30 rad/s². Give the part of the pin\'s acceleration toward the pivot, the part along its path, and the size of the whole.',
    [num('n', 'Size of the part toward the pivot', 'm/s²', t1n, 2), num('t', 'Size of the part along the path', 'm/s²', t1t, 2), num('a', 'Size of the whole acceleration', 'm/s²', t1, 2)],
    'Both parts exist when the crank is both turning and speeding up. The whole is the square root of the sum of their squares.', `ω² r = ${f(t1n, 2)} m/s² and α r = ${f(t1t, 2)} m/s², so the whole is ${f(t1, 2)} m/s².`),
  item('K05-T2', 'LO1', 'A point on a link is 120 mm from its pivot. The link turns at 5 rad/s and is slowing down at 8 rad/s². Give the part of the point\'s acceleration toward the pivot and the part along its path. Is the along-path part with or against the way the point moves?',
    [num('n', 'Size of the part toward the pivot', 'm/s²', t2n, 2), num('t', 'Size of the part along the path', 'm/s²', t2t, 2), choice('dir', 'The along-path part points', ['With the way the point is moving', 'Against the way the point is moving'], 1)],
    'If the along-path part points forward: the link is slowing, so it points against the motion.', `ω² r = ${f(t2n, 2)} m/s² toward the pivot. α r = ${f(t2t, 2)} m/s² along the path, against the motion.`),
  item('K05-T3', 'LO2', 'A crank turns steadily and drives a rocker. At one end of its swing the rocker end is stopped for an instant. Is the acceleration of the rocker end zero at that instant?',
    [choice('which', 'Its acceleration', ['Yes, it is not moving.', 'No: it has a part along its path and none toward the pivot.', 'No: it has a part toward the pivot only.'], 1)],
    'If you said yes: a speed of zero is not an acceleration of zero, because the point is about to turn back. If you said toward the pivot only: that part is ω² × length, and ω of the rocker is zero here.', `The rocker is not turning, so there is no part toward the pivot. The point is turning back, so it accelerates along its path. In the linkage of the Experiment that is ${f(stopA, 2)} m/s² at one end of the swing and ${f(stopB, 2)} m/s² at the other.`),
  item('K05-T4', 'LO2', 'The crank pin turns at a steady 10 rad/s on a 30 mm crank. Is its acceleration zero?',
    [choice('which', 'Its acceleration', ['Yes, the speed is steady.', 'No: it is 3.00 m/s² toward the pivot.', 'No: it is 0.30 m/s² along its path.'], 1)],
    'If you said yes: steady speed is not steady velocity, because the direction keeps changing. If you chose 0.30: that is ω r = 10 × 0.030 = 0.30 m/s, the speed of the pin. A steady crank gives no part along the path.', 'ω² r = 10² × 0.030 = 3.00 m/s², toward the pivot.'),
  item('K05-T5', 'LO3', 'Build the acceleration diagram of this four-bar on paper, or work it out. Give a_B, its part toward the rocker pivot, α3 and α4.',
    [num('aB', 'Size of a_B', 'm/s²', t5.aB, 2, { tol: 0.05 }), num('aBn', 'Size of the part of a_B toward the rocker pivot', 'm/s²', t5.aBn, 3, { tol: 0.05 }), num('alpha3', 'α3' + SIGNED, 'rad/s²', t5.alpha3, 1, { tol: 0.05 }), num('alpha4', 'α4' + SIGNED, 'rad/s²', t5.alpha4, 1, { tol: 0.05 })],
    'Find ω3 and ω4 from the velocity triangle first. The rocker is turning, so a_B has a part ω4² × O4B toward the pivot as well as a part along the path.', `a_B = ${f(t5.aB, 2)} m/s² (toward the pivot ${f(t5.aBn, 3)}, along the path ${f(t5.aBt, 2)}). α3 = ${f(t5.alpha3, 1)}, α4 = ${f(t5.alpha4, 1)} rad/s².`, { given: given(R5, 60, 10) }),
  item('K05-T6', 'LO3', 'Find the accelerations of this four-bar. Give a_B, its part toward the rocker pivot, α3 and α4.',
    [num('aB', 'Size of a_B', 'm/s²', t6.aB, 2, { tol: 0.05 }), num('aBn', 'Size of the part of a_B toward the rocker pivot', 'm/s²', t6.aBn, 4, { tol: 0.05 }), num('alpha3', 'α3' + SIGNED, 'rad/s²', t6.alpha3, 2, { tol: 0.05 }), num('alpha4', 'α4' + SIGNED, 'rad/s²', t6.alpha4, 1, { tol: 0.05 })],
    'The part toward O4 is along the rocker and is ω4² × O4B. It is small here, but not zero. The part across the rocker is α4 × O4B.', `a_B = ${f(t6.aB, 2)} m/s² (toward the pivot ${f(t6.aBn, 4)}, along the path ${f(t6.aBt, 2)}). α3 = ${f(t6.alpha3, 2)} rad/s², α4 = ${sg(t6.alpha4, 1)} rad/s².`, { given: given(R6, 200, 6), hint: 'At B the part toward O4 is along the rocker. The part across the rocker is at right angles to it.' }),
  item('K05-T7', 'LO4', 'With the crank steady at 10 rad/s, a four-bar gives a_B = 2.05 m/s² at a crank angle of 90°. The crank now runs steadily at 15 rad/s. What is the size of a_B at the same crank angle?',
    [num('aB', 'Size of a_B at 15 rad/s', 'm/s²', p90.aB * 2.25, 1)],
    'If you multiplied by 1.5: velocities scale with the speed, but accelerations scale with its square.', `The speed is 1.5 times as large, so a_B is 1.5² = 2.25 times as large: 2.05 × 2.25 = ${f(p90.aB * 2.25, 1)} m/s².`),
  item('K05-T8', 'LO4', 'The crank speed is tripled and kept steady. Which statement is true?',
    [choice('which', 'The true statement', ['Every acceleration, and α3 and α4, becomes 9 times as large.', 'Every acceleration becomes 3 times as large.', 'Only a_A changes.'], 0)],
    'If you chose 3 times: velocities grow 3 times, but each term of the acceleration equations holds a speed squared. If you chose only a_A: the parts at B hold ω3² and ω4², which grow too.', 'Every acceleration and angular acceleration grows with the square of the speed: 3² = 9.')
];
const drawings: Record<string,ReturnType<typeof diagram>> = {
  'K05-T5': plan(t5),
  'K05-T6': plan(t6)
};
export const items:readonly Problem[]=questions.map(p=>drawings[p.id]?{...p,diagram:drawings[p.id]!}:p);
export const ASSESSMENT_NOTE='You may draw on paper or calculate first. For items with a board, check each vector by dragging or typing. Both parts count toward completion.';

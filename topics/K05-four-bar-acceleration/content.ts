import { diagram } from '../../src/shared/learning/drawing';
// K05 written sections: Solved problems (K05-W1, W2, P1, P2) and Assessment items (K05-T1 to T8) of the topic SSOT, sections 3.3 and 3.4.
// Every number the learner is marked against and every number in a worked step is computed here from the K05 model (model.ts); tests/content.test.ts compares them
// with the values printed in the SSOT (reference script). Open assembly (rocker above the frame line); counter-clockwise is positive (KV6). Wording is draft [New], no faculty review.
// Where a question in the SSOT asks the learner to build the acceleration diagram, here the learner enters the values read from it (the construction tool is in the Experiment, activity 3).
import { accelerationsAt } from './model';
import type { Problem } from '../../src/shared/learning/types';
import { DEG, SIGNED, choice, f, item, num, sense } from '../../src/shared/learning/authoring';

type Rig = readonly [number, number, number, number];
const size = (p: readonly [number, number]) => Math.hypot(p[0], p[1]);
export function solve(rig: Rig, thetaDeg: number, omega: number, alpha = 0) {
  const a = accelerationsAt(rig, thetaDeg * DEG, omega, alpha);
  if (a.status !== 'valid') throw new Error(`K05 content: ${a.status} at ${thetaDeg} degrees`);
  return { aA: size(a.aA!), aAn: size(a.aAn!), aBn: size(a.aBn!), aBt: size(a.aBt!), aB: size(a.aB!), aBAn: size(a.aBAn!), aBAt: size(a.aBAt!), omega3: a.omega3!, omega4: a.omega4!, alpha3: a.alpha3!, alpha4: a.alpha4!, a };
}
/** Decimals so that the printed answer has three significant figures. */
const dec3 = (v: number) => Math.max(0, 2 - Math.floor(Math.log10(Math.abs(v) || 1)));
const fields = (s: ReturnType<typeof solve>): Problem['fields'] => [
  num('aA', 'Acceleration of the crank pin', 'm/s²', s.aA, dec3(s.aA)), num('aBn', 'Part of a_B toward the rocker pivot', 'm/s²', s.aBn, 2), num('aBt', 'Part of a_B along the rocker end\'s path', 'm/s²', s.aBt, dec3(s.aBt)),
  num('aB', 'Acceleration of the rocker end B', 'm/s²', s.aB, dec3(s.aB)), num('alpha3', 'Angular acceleration of the coupler' + SIGNED, 'rad/s²', s.alpha3, dec3(s.alpha3)), num('alpha4', 'Angular acceleration of the rocker' + SIGNED, 'rad/s²', s.alpha4, dec3(s.alpha4))];

const plan=(r:ReturnType<typeof solve>)=>diagram('m/s²',
 ['Crank pin A',r.a.aA!,'Include the inward and any prescribed tangential part.'],
 ['Coupler normal',r.a.aBAn!,'Point along the coupler toward A.'],
 ['Coupler tangent',r.a.aBAt!,'At right angles to the coupler, close at the rocker arrow.'],
 ['Rocker normal',r.a.aBn!,'Start at the pole and point inward. At rest this part is zero.',true],
 ['Rocker tangent',r.a.aBt!,'Close the polygon across the rocker.']);
function worked(id: string, prompt: string, given: string[], rig: Rig, thetaDeg: number, omega: number, alpha: number): Problem {
  const s = solve(rig, thetaDeg, omega, alpha), [a, b, c] = rig, m = (mm: number) => f(mm / 1000, 3), stopped = s.omega4 === 0 || Math.abs(s.omega4) < 1e-9;
  const crank = alpha === 0 ? [`The crank pin: a_A = ω2² × O2A = ${f(omega, 2)}² × ${m(a)} = ${f(s.aA, 2)} m/s², toward the crank pivot.`] : [`The crank pin has a part ω2² × O2A = ${f(s.aAn, 2)} toward the pivot, and a part α2 × O2A along its path.`, `Together a_A = ${f(s.aA, 2)} m/s².`];
  return { diagram:plan(s), id, kind: 'worked', prompt, given, slip: '', explanation: '', fields: fields(s),
    methods: [
      { name: 'By construction', steps: [
        `First find the velocities: ω3 = ${f(Math.abs(s.omega3), 2)} and ω4 = ${f(Math.abs(s.omega4), 2)} rad/s.`,
        `Choose a scale. From the point o' draw a_A, ${f(s.aA, 2)} m/s². Its end is a'.`,
        `From a' draw the coupler's part toward A, ω3² × AB = ${f(s.aBAn, 3)} m/s². From its end draw a line at right angles to AB.`,
        `From o' draw the rocker's part toward the pivot, ω4² × O4B = ${f(s.aBn, 3)} m/s². From its end draw a line at right angles to O4B.`,
        `The two lines cross at b'. Then o'b' is a_B: ${f(s.aB, dec3(s.aB))} m/s².`,
        'The pieces across each link, divided by its length, give α3 and α4. The picture gives the sense.'] },
      { name: 'By the equations', steps: [
        ...crank,
        `The coupler's part toward A: ω3² × AB = ${f(Math.abs(s.omega3), 2)}² × ${m(b)} = ${f(s.aBAn, 3)} m/s².`,
        stopped ? 'The rocker is not turning at this instant, so its part toward the pivot is zero.' : `The rocker's part toward the pivot: ω4² × O4B = ${f(Math.abs(s.omega4), 2)}² × ${m(c)} = ${f(s.aBn, 3)} m/s².`,
        'Each link has an unknown part across it, α × length. Writing a_B two ways gives two equations for α3 and α4.',
        `Solving gives α3 = ${f(s.alpha3, dec3(s.alpha3))} and α4 = ${f(s.alpha4, dec3(s.alpha4))} rad/s².`,
        `α3 is ${sense(s.alpha3)} and α4 is ${sense(s.alpha4)}. The along-path part of a_B is ${f(s.aBt, dec3(s.aBt))} m/s², and a_B is ${f(s.aB, dec3(s.aB))} m/s².`] }
    ] };
}
function practice(id: string, prompt: string, given: string[], rig: Rig, thetaDeg: number, omega: number, alpha: number, hint: string): Problem {
  const s = solve(rig, thetaDeg, omega, alpha);
  return { diagram:plan(s), id, kind: 'practice', prompt, given, hint, fields: fields(s),
    slip: 'Find the velocities first: both ω3 and ω4 are needed. Then check each part of a_B and its direction.',
    explanation: `The model gives a_B = ${f(s.aB, dec3(s.aB))} m/s², α3 = ${f(s.alpha3, dec3(s.alpha3))} and α4 = ${f(s.alpha4, dec3(s.alpha4))} rad/s².` };
}
const W1 = worked('K05-W1', 'A four-bar linkage runs at a steady crank speed. The rocker end is at the end of its swing. Find the accelerations and the angular accelerations at the instant given.',
  ['Four-bar rig: crank 30 mm, coupler 60 mm, rocker 70 mm, frame 80 mm, open assembly', 'Crank angle 240° (the rocker end is stopped)', 'Crank speed 10 rad/s, steady'], [30, 60, 70, 80], 240, 10, 0);
const W2 = worked('K05-W2', 'The same method on the four-bar of K01-W2. Find the accelerations and the angular accelerations.',
  ['Crank 50 mm, coupler 120 mm, rocker 100 mm, frame 150 mm, open assembly', 'Crank angle 45°', 'Crank speed 8 rad/s, steady'], [50, 120, 100, 150], 45, 8, 0);
const P1 = practice('K05-P1', 'As W2, but the crank is also speeding up. Find the accelerations and the angular accelerations.', ['Crank 50 mm, coupler 120 mm, rocker 100 mm, frame 150 mm, open assembly', 'Crank angle 45°', 'Crank speed 8 rad/s, speeding up at 20 rad/s²'], [50, 120, 100, 150], 45, 8, 20,
  'The crank pin now has a part α2 × O2A along its path, as well as ω2² × O2A toward the pivot.');
const P2 = practice('K05-P2', 'Find the accelerations and the angular accelerations of the four-bar of K01-P1.', ['Crank 40 mm, coupler 110 mm, rocker 80 mm, frame 120 mm, open assembly', 'Crank angle 70°', 'Crank speed 12 rad/s, steady'], [40, 110, 80, 120], 70, 12, 0,
  'Find ω3 and ω4 from the velocity triangle first. Then the two known parts at B.');
export const solved: readonly Problem[] = [W1, W2, P1, P2];

const t1n = 12 * 12 * 0.045, t1t = 30 * 0.045, t1 = Math.hypot(t1n, t1t), t2n = 5 * 5 * 0.12, t2t = 8 * 0.12;
const t5 = solve([35, 90, 75, 100], 60, 10), t6 = solve([45, 110, 85, 120], 200, 6), p90 = solve([30, 60, 70, 80], 90, 10);
const questions: readonly Problem[] = [
  item('K05-T1', 'LO1', 'A crank 45 mm long turns at 12 rad/s and is speeding up at 30 rad/s². Give the part of the pin\'s acceleration toward the pivot, the part along its path, and the size of the whole.',
    [num('n', 'Part toward the pivot', 'm/s²', t1n, 2), num('t', 'Part along the path', 'm/s²', t1t, 2), num('a', 'The whole acceleration', 'm/s²', t1, 2)],
    'Both parts exist when the crank is both turning and speeding up. The whole is the square root of the sum of their squares.', `ω² r = ${f(t1n, 2)} m/s² and α r = ${f(t1t, 2)} m/s², so the whole is ${f(t1, 2)} m/s².`),
  item('K05-T2', 'LO1', 'A point on a link is 120 mm from its pivot. The link turns at 5 rad/s and is slowing down at 8 rad/s². Give the part of the point\'s acceleration toward the pivot and the part along its path. Is the along-path part with or against the way the point moves?',
    [num('n', 'Part toward the pivot', 'm/s²', t2n, 2), num('t', 'Part along the path', 'm/s²', t2t, 2), choice('dir', 'The along-path part points', ['With the way the point is moving', 'Against the way the point is moving'], 1)],
    'If the along-path part points forward: the link is slowing, so it points against the motion.', `ω² r = ${f(t2n, 2)} m/s² toward the pivot. α r = ${f(t2t, 2)} m/s² along the path, against the motion.`),
  item('K05-T3', 'LO2', 'On the preset four-bar the rocker end is stopped for an instant while the crank turns steadily at 10 rad/s. Is its acceleration zero?',
    [choice('which', 'Its acceleration', ['Yes, it is not moving.', 'No: it has a part along its path and none toward the pivot.', 'No: it has a part toward the pivot only.'], 1)],
    'Speed zero is not acceleration zero. The point is about to turn back, so it is accelerating along its path.', 'At one end of the swing a_B is 5.28 m/s² and at the other 1.52 m/s². All of it is along the path.'),
  item('K05-T4', 'LO2', 'The crank pin turns at a steady 10 rad/s on a 30 mm crank. Is its acceleration zero?',
    [choice('which', 'Its acceleration', ['Yes, the speed is steady.', 'No: it is 3.00 m/s² toward the pivot.', 'No: it is 0.30 m/s² along its path.'], 1)],
    'Steady speed is not steady velocity. The direction keeps changing.', 'ω² r = 10² × 0.030 = 3.00 m/s², toward the pivot.'),
  item('K05-T5', 'LO3', 'Four-bar with crank 35 mm, coupler 90 mm, rocker 75 mm, frame 100 mm, open assembly. Crank at 60°, steady 10 rad/s. Build the acceleration diagram on paper, or work it out. Give a_B, α3 and α4.',
    [num('aB', 'a_B', 'm/s²', t5.aB, 2, { tol: 0.05 }), num('alpha3', 'α3' + SIGNED, 'rad/s²', t5.alpha3, 1, { tol: 0.05 }), num('alpha4', 'α4' + SIGNED, 'rad/s²', t5.alpha4, 1, { tol: 0.05 })],
    'Find ω3 and ω4 from the velocity triangle first. Then check each part of a_B.', `a_B = ${f(t5.aB, 2)} m/s² (toward the pivot ${f(t5.aBn, 3)}, along the path ${f(t5.aBt, 2)}). α3 = ${f(t5.alpha3, 1)}, α4 = ${f(t5.alpha4, 1)} rad/s².`),
  item('K05-T6', 'LO3', 'Four-bar with crank 45 mm, coupler 110 mm, rocker 85 mm, frame 120 mm, open assembly. Crank at 200°, steady 6 rad/s. Give a_B, α3 and α4.',
    [num('aB', 'a_B', 'm/s²', t6.aB, 2, { tol: 0.05 }), num('alpha3', 'α3' + SIGNED, 'rad/s²', t6.alpha3, 2, { tol: 0.05 }), num('alpha4', 'α4' + SIGNED, 'rad/s²', t6.alpha4, 1, { tol: 0.05 })],
    'What is the direction of the part toward O4 at B? And of the part across the rocker?', `a_B = ${f(t6.aB, 2)} m/s². α3 = ${f(t6.alpha3, 2)} rad/s², α4 = ${f(t6.alpha4, 1)} rad/s².`, { hint: 'At B the part toward O4 is along the rocker. The part across the rocker is at right angles to it.' }),
  item('K05-T7', 'LO4', 'At 10 rad/s the preset four-bar gives a_B = 2.05 m/s² at crank angle 90°. The crank now runs at 15 rad/s. What is a_B?',
    [num('aB', 'a_B at 15 rad/s', 'm/s²', p90.aB * 2.25, 1)],
    'Velocities scale with the speed. Accelerations scale with its square.', `a_B is ${f(p90.aB * 2.25, 2)} m/s², which is 2.05 × 1.5² = 2.05 × 2.25.`),
  item('K05-T8', 'LO4', 'The crank speed is tripled and kept steady. Which statement is true?',
    [choice('which', 'The true statement', ['Every acceleration, and α3 and α4, becomes 9 times as large.', 'Every acceleration becomes 3 times as large.', 'Only a_A changes.'], 0)],
    'Each term of the acceleration equations holds a speed squared.', 'Every acceleration and angular acceleration grows with the square of the speed: 3² = 9.')
];
const drawings: Record<string,ReturnType<typeof diagram>> = {
  'K05-T5': plan(t5),
  'K05-T6': plan(t6)
};
export const items:readonly Problem[]=questions.map(p=>drawings[p.id]?{...p,diagram:drawings[p.id]!}:p);
export const ASSESSMENT_NOTE='You may draw on paper or calculate first. For items with a board, check each vector by dragging or typing. Both parts count toward completion.';

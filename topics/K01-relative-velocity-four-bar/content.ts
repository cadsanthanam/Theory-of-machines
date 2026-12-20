import { diagram } from '../../src/shared/learning/drawing';
// K01 written sections: Solved problems (K01-W1, W2, P1, P2) and Assessment items (K01-T1 to T8) of the topic SSOT, sections 3.3 and 3.4.
// Every number the learner is marked against, and every number in a worked step, is computed here from the K01 velocity model (model.ts); none is typed in.
// tests/content.test.ts compares them with the values printed in the SSOT, which were computed by the independent reference script.
// Sense: counter-clockwise is positive (KV6). Wording is draft [New] and has had no faculty review.
import { velocitiesAt } from './model';
import type { Problem } from '../../src/shared/learning/types';
import { DEG, RPM, SIGNED, choice, f, item, num, sense } from '../../src/shared/learning/authoring';

type Rig = readonly [number, number, number, number];
const motionCases = new Map<string,{rig:Rig;thetaDeg:number;omega2:number}>();
export function motionFor(id:string) { return motionCases.get(id); }

/** The solution of a four-bar at one crank angle; throws if the pose has no solution, so a bad preset fails the tests, not the learner. */
export function solve(rig: Rig, thetaDeg: number, omega2: number) {
  const v = velocitiesAt(rig, thetaDeg * DEG, omega2);
  if (v.status !== 'valid') throw new Error(`K01 content: ${v.status} at ${thetaDeg} degrees`);
  const size = (p: readonly [number, number]) => Math.hypot(p[0], p[1]);
  return { vA: size(v.vA!), vB: size(v.vB!), vBA: size(v.vBA!), vP: size(v.vP!), omega3: v.omega3!, omega4: v.omega4!, v };
}

const plan=(r:ReturnType<typeof solve>)=>diagram('m/s',
 ['Crank pin A',r.v.vA!,'Start across the crank in the direction of turn.'],
 ['B relative to A',r.v.vBA!,'From the head of A start across the coupler.'],
 ['Rocker end B',r.v.vB!,'Draw from the pole to the triangle’s closing point.',true]);
function worked(id: string, prompt: string, given: string[], rig: Rig, thetaDeg: number, omega2: number, rpm: number | null): Problem {
  motionCases.set(id,{rig,thetaDeg,omega2});
  const s = solve(rig, thetaDeg, omega2), [a, b, c] = rig, m = (mm: number) => f(mm / 1000, 3);
  const speed = rpm === null ? [] : [`Change the speed first: ω2 = ${rpm} × 2π / 60 = ${f(omega2, 2)} rad/s.`];
  return { diagram:plan(s), id, kind: 'worked', prompt, given, slip: '', explanation: '',
    fields: [num('vA', "Speed of the crank pin A", 'm/s', s.vA, 2), num('vB', 'Speed of the rocker end B', 'm/s', s.vB, 2), num('vBA', 'Speed of B relative to A', 'm/s', s.vBA, 2), num('w3', 'Turning speed of the coupler' + SIGNED, 'rad/s', s.omega3, 2), num('w4', 'Turning speed of the rocker' + SIGNED, 'rad/s', s.omega4, 2)],
    methods: [
      { name: 'By construction', steps: [
        ...speed,
        'Choose a scale, for example 1 cm for 0.05 m/s. Mark the point o.',
        `From o draw oa at right angles to the crank, ${f(s.vA, 3)} m/s long, in the sense the crank turns.`,
        'The coupler gives the direction of v_BA: from a draw a line at right angles to AB.',
        'The rocker gives the direction of v_B: from o draw a line at right angles to O4B.',
        `The two lines cross at b. Then ab is v_BA and ob is v_B: ${f(s.vBA, 3)} and ${f(s.vB, 3)} m/s.`,
        'Divide each by its link length to get the turning speeds. The picture gives the sense.'] },
      { name: 'By the equations', steps: [
        ...speed,
        `The crank pin has v_A = ω2 × O2A = ${f(omega2, 2)} × ${m(a)} = ${f(s.vA, 3)} m/s. It is at right angles to the crank.`,
        'The rocker end moves at right angles to O4B, and v_BA is at right angles to AB. Together: v_B = v_A + v_BA.',
        'Write this in components. It is two equations for the two unknowns ω3 and ω4.',
        `Solving gives v_B = ${f(s.vB, 3)} m/s and v_BA = ${f(s.vBA, 3)} m/s.`,
        `ω3 = v_BA / AB = ${f(s.vBA, 3)} / ${m(b)} = ${f(Math.abs(s.omega3), 2)} rad/s, ${sense(s.omega3)}.`,
        `ω4 = v_B / O4B = ${f(s.vB, 3)} / ${m(c)} = ${f(Math.abs(s.omega4), 2)} rad/s, ${sense(s.omega4)}.`] }
    ] };
}

function practice(id: string, prompt: string, given: string[], rig: Rig, thetaDeg: number, omega2: number, hint: string): Problem {
  motionCases.set(id,{rig,thetaDeg,omega2});
  const s = solve(rig, thetaDeg, omega2);
  return { diagram:plan(s), id, kind: 'practice', prompt, given, hint,
    fields: [num('vA', "Speed of the crank pin A", 'm/s', s.vA, 2), num('vB', 'Speed of the rocker end B', 'm/s', s.vB, 2), num('vBA', 'Speed of B relative to A', 'm/s', s.vBA, 2), num('w3', 'Turning speed of the coupler' + SIGNED, 'rad/s', s.omega3, 2), num('w4', 'Turning speed of the rocker' + SIGNED, 'rad/s', s.omega4, 2)],
    slip: 'Check the speed in rad/s first. Then check that v_BA is at right angles to AB, and v_B at right angles to the rocker.',
    explanation: id==='K01-P2'
      ? `From one pole, the tips are close. Speeds ${f(s.vA,4)} and ${f(s.vB,4)} m/s differ little and the arrows are only ${f(Math.acos((s.vA**2+s.vB**2-s.vBA**2)/(2*s.vA*s.vB))/DEG,2)}° apart. Their vector difference has length ${f(s.vBA,5)} m/s.`
      : `The model gives v_B = ${f(s.vB, 2)} m/s and ω4 = ${f(s.omega4, 2)} rad/s.` };
}

const W1 = worked('K01-W1', 'A four-bar linkage is driven by its crank. Find every velocity and both turning speeds at the instant given.',
  ['Four-bar rig: crank 30 mm, coupler 60 mm, rocker 70 mm, frame 80 mm, open assembly (rocker above the frame line)', 'Crank angle 30°', 'Crank speed 120 rev/min, counter-clockwise'], [30, 60, 70, 80], 30, 120 * RPM, 120);
const W2 = worked('K01-W2', 'The same method on a different four-bar. Find every velocity and both turning speeds.',
  ['Crank 50 mm, coupler 120 mm, rocker 100 mm, frame 150 mm, open assembly', 'Crank angle 45°', 'Crank speed 8 rad/s, counter-clockwise'], [50, 120, 100, 150], 45, 8, null);
const P1 = practice('K01-P1', 'Find every velocity and both turning speeds.', ['Crank 40 mm, coupler 110 mm, rocker 80 mm, frame 120 mm, open assembly', 'Crank angle 70°', 'Crank speed 12 rad/s, counter-clockwise'], [40, 110, 80, 120], 70, 12,
  'Start with v_A = ω2 × O2A, at right angles to the crank. Then use the two known directions at B.');
const P2 = practice('K01-P2', 'Find every velocity and both turning speeds. Compare the lengths and directions of the velocity arrows at A and B. Why is v_BA small?', ['Crank 60 mm, coupler 150 mm, rocker 90 mm, frame 160 mm, open assembly', 'Crank angle 300°', 'Crank speed 90 rev/min, counter-clockwise'], [60, 150, 90, 160], 300, 90 * RPM,
  'Change 90 rev/min to rad/s first (× 2π / 60). Draw both velocities from the same pole. The short arrow joining their tips is v_BA.');
export const solved: readonly Problem[] = [W1, W2, P1, P2];

const CCW = SIGNED;

const t3 = solve([35, 90, 75, 100], 60, 10), t4 = solve([45, 110, 85, 120], 200, 6), t5 = solve([30, 60, 70, 80], 120, 15), t7 = velocitiesAt([30, 60, 70, 80], 90 * DEG, 10, 0.25), t8 = solve([30, 60, 70, 80], 30, 10);
if (t7.status !== 'valid') throw new Error('K01 content: T7 pose');
const T1v = (240 * RPM) * 0.045;
const questions: readonly Problem[] = [
  item('K01-T1', 'LO1', 'A crank 45 mm long turns at 240 rev/min. How fast does its pin move, and in which direction?',
    [num('v', 'Speed of the pin', 'm/s', T1v, 3), choice('dir', 'Direction of the pin\'s velocity', ['Along the crank, away from the pivot', 'Along the crank, toward the pivot', 'At right angles to the crank, in the sense of turning'], 2)],
    'If you got 10.8 or 240 × 0.045: change rev/min to rad/s first (× 2π / 60). The pin moves at right angles to the crank.', `ω2 = 25.13 rad/s, so v = 25.13 × 0.045 = ${f(T1v, 3)} m/s, at right angles to the crank.`),
  item('K01-T2', 'LO1', 'The crank O2A points at 120° and turns counter-clockwise. Four arrows are drawn at A, pointing at 120°, 210°, 300° and 30°. Which is the velocity of A?',
    [choice('arrow', 'The velocity of A', ['The arrow at 120°', 'The arrow at 210°', 'The arrow at 300°', 'The arrow at 30°'], 1)],
    'The arrow along the crank (120° or 300°) is the common slip. The velocity of a point on a turning link is at right angles to the link.', 'The velocity is 120° + 90° = 210°, at right angles to the crank in the sense of turning.'),
  item('K01-T3', 'LO2', 'Four-bar with crank 35 mm, coupler 90 mm, rocker 75 mm, frame 100 mm, open assembly. Crank at 60°, 10 rad/s counter-clockwise. Draw the velocity triangle on paper, or work it out. Give v_A, v_B and the rocker\'s turning speed.',
    [num('vA', 'v_A', 'm/s', t3.vA, 2), num('vB', 'v_B', 'm/s', t3.vB, 3, { tol: 0.05 }), num('w4', 'Turning speed of the rocker' + CCW, 'rad/s', t3.omega4, 2, { tol: 0.05 })],
    'If the triangle does not close, check that v_BA was drawn at right angles to AB and not along it.', `v_A = ${f(t3.vA, 2)} m/s, v_B = ${f(t3.vB, 4)} m/s, ω4 = ${f(t3.omega4, 2)} rad/s.`),
  item('K01-T4', 'LO2', 'Four-bar with crank 45 mm, coupler 110 mm, rocker 85 mm, frame 120 mm, open assembly. Crank at 200°, 6 rad/s counter-clockwise. Find v_B and the coupler\'s turning speed.',
    [num('vB', 'v_B', 'm/s', t4.vB, 4, { tol: 0.05 }), num('w3', 'Turning speed of the coupler' + CCW, 'rad/s', t4.omega3, 3, { tol: 0.05 })],
    'Which two directions are known at B? Then the third side of the triangle is v_BA.', `v_B = ${f(t4.vB, 4)} m/s, ω3 = ${f(t4.omega3, 3)} rad/s.`,
    { hint: 'At B, the rocker gives the direction of v_B and the coupler gives the direction of v_BA.' }),
  item('K01-T5', 'LO3', 'At 10 rad/s the rig (30, 60, 70, 80 mm) gives v_B = 0.303 m/s and ω4 = 4.33 rad/s at crank angle 120°. The crank now runs at 15 rad/s. Give v_B and ω4.',
    [num('vB', 'v_B', 'm/s', t5.vB, 3), num('w4', 'ω4' + CCW, 'rad/s', t5.omega4, 2)],
    'Velocities are in proportion to the crank speed: 15 / 10 = 1.5.', `Each value is 1.5 times larger: v_B = ${f(t5.vB, 3)} m/s, ω4 = ${f(t5.omega4, 2)} rad/s.`),
  item('K01-T6', 'LO3', 'The crank speed is doubled. Which statement is true?',
    [choice('statement', 'The true statement', ['Every arrow doubles and the triangle keeps its shape.', 'Every arrow doubles and the triangle changes shape.', 'Only v_A doubles.', 'Nothing changes.'], 0)],
    'The angles of the triangle depend on the crank angle and the link lengths, not on the speed. v_B and v_BA follow v_A.', 'Every side of the triangle doubles, so its shape stays the same.'),
  item('K01-T7', 'LO4', 'The rig (30, 60, 70, 80 mm) at crank 90°, 10 rad/s has v_A = 0.3 m/s and v_B = 0.252 m/s. A point P on the coupler is one quarter of the way from A to B. Find the speed of P.',
    [num('vP', 'Speed of P', 'm/s', Math.hypot(t7.vP![0], t7.vP![1]), 3, { tol: 0.02 })],
    'Mark P on the line ab of the triangle, one quarter of the way from a. Then o-p is its velocity.', `v_P = v_A + 0.25 v_BA, so its speed is ${f(Math.hypot(t7.vP![0], t7.vP![1]), 3)} m/s.`),
  item('K01-T8', 'LO4', 'The rig (30, 60, 70, 80 mm) at crank 30°, 10 rad/s. The velocity triangle o, a, b is drawn. Mark the point m that gives the velocity of the midpoint of the coupler. Give its speed.',
    [num('vM', 'Speed of the midpoint', 'm/s', t8.vP, 3, { tol: 0.05 })],
    'The image of the coupler lies on the line ab, not on ob. The midpoint is the midpoint of ab.', `The midpoint of the coupler has the speed ${f(t8.vP, 3)} m/s.`)
];
const drawings: Record<string,ReturnType<typeof diagram>> = {
  'K01-T3': plan(t3),
  'K01-T4': plan(t4),
  'K01-T5': plan(t5),
  'K01-T8': { ...diagram('m/s',['Coupler midpoint',t8.v.vP!,'']), segment:[t8.v.vA!,t8.v.vB!] }
};
export const items:readonly Problem[]=questions.map(p=>p.id==='K01-T2'?{...p,arrowAngles:[120,210,300,30]}:drawings[p.id]?{...p,diagram:drawings[p.id]!}:p);
export const ASSESSMENT_NOTE='You may draw on paper or calculate first. For items with a board, check each vector by dragging or typing. Both parts count toward completion.';

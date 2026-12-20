import { diagram } from '../../src/shared/learning/drawing';
import { times } from '../../src/shared/plant/bench/spec';
// K07 written sections: Solved problems (K07-W1, W2, P1, P2) and Assessment items (K07-T1 to K07-T6) of the topic SSOT, sections 3.3 and 3.4.
// Every number the learner is marked against and every number in a worked step is computed here from the K07 model (model.ts). tests/content.test.ts
// compares them with the values printed in the SSOT (reference script, fixtures K07-F1, K07-F10 to K07-F13 and the item answers). Counter-clockwise is positive (KV6).
// Wording is draft [New] and has had no faculty review.
import { PRESET } from '../K03-compound-linkage-velocity/model';
import { accelerationsAt, armAccel } from './model';
import type { ArmCase, Shaper } from './model';
import type { Problem } from '../../src/shared/learning/types';
import { DEG, RPM, SIGNED, choice, f, item, num, toward } from '../../src/shared/learning/authoring';

const shaper = (dMm: number, rMm: number, LMm: number, rodMm: number): Shaper => ({ dMm, rMm, LMm, rodMm });
/** Accelerations of the shaper drive; throws on a pose with no solution, so a bad preset fails the tests, not the learner. */
export function solve(s: Shaper, thetaDeg: number, omega: number) {
  const a = accelerationsAt(s, thetaDeg * DEG, omega);
  if (a.status !== 'valid') throw new Error(`K07 content: ${a.status} at ${thetaDeg} degrees`);
  return { cor: a.coriolis!, n: a.towardO!, path: a.path!, slide: a.slide!, alpha: a.alphaL!, ram: Math.abs(a.aR!), leftward: a.aR! < 0, pin: Math.hypot(a.aB![0], a.aB![1]), a };
}
const LEFT = 'Leftward', RIGHT = 'Rightward';
const SIDES = ['Along the arm, outward', 'Along the arm, inward', 'Across the arm, on its counter-clockwise side', 'Across the arm, on its clockwise side'];
const SLIDE_SIGN = ' (away from the lever pivot positive)';
const FIELDS = (s: Shaper, thetaDeg: number, omega: number): Problem['fields'] => {
  const r = solve(s, thetaDeg, omega);
  return [num('cor', 'Coriolis part' + SIGNED, 'm/s²', r.cor, 3), num('n', 'Lever point, toward the pivot', 'm/s²', r.n, 3), num('path', 'Lever point, along its path' + SIGNED, 'm/s²', r.path, 3),
    num('slide', 'Slide acceleration' + SLIDE_SIGN, 'm/s²', r.slide, 3), num('alpha', 'Lever angular acceleration' + SIGNED, 'rad/s²', r.alpha, 2),
    num('ram', 'Acceleration of the ram', 'm/s²', r.ram, 3), toward('ramDir', 'Direction of ram acceleration', LEFT, RIGHT, r.leftward)];
};

const plan=(r:ReturnType<typeof solve>)=>diagram('m/s²',
 ['Lever normal',times(r.a.e!,-r.n),'Point toward the pivot.'],
 ['Coriolis part',times(r.a.t!,r.cor),'Turn the relative slide arrow through a quarter turn.'],
 ['Sliding acceleration',times(r.a.e!,r.slide),'Resolve the remaining acceleration along the slot.'],
 ['Lever tangent',times(r.a.t!,r.path),'Complete the pin acceleration across the slot.']);
function worked(id: string, prompt: string, given: string[], s: Shaper, thetaDeg: number, omega: number, rpm: number | null): Problem {
  const r = solve(s, thetaDeg, omega), rad = s.rMm / 1000, v = accelerationsAt(s, thetaDeg * DEG, omega), sl = v.s!, wl = v.omegaL!;
  const speed = rpm === null ? [] : [`Change the speed first: ω = ${rpm} × 2π / 60 = ${f(omega, 2)} rad/s.`];
  const rho = Math.hypot(v.B![0], v.B![1]);
  return { diagram:plan(r), id, kind: 'worked', prompt, given, slip: '', explanation: '', fields: FIELDS(s, thetaDeg, omega),
    methods: [
      { name: 'By construction', steps: [
        ...speed,
        `The pin's acceleration is r ω² = ${f(rad * omega * omega, 3)} m/s², toward the crank centre. Draw it first.`,
        `From K03 the block slides at ${f(Math.abs(sl), 3)} m/s and the lever turns at ${f(Math.abs(wl), 2)} rad/s. Both are known.`,
        `The Coriolis part is 2 × ${f(Math.abs(wl), 2)} × ${f(Math.abs(sl), 3)} = ${f(Math.abs(r.cor), 3)} m/s², across the slot. Turn the slide velocity a quarter turn the way the lever turns.`,
        `The part toward the pivot is ρ ω_L² = ${f(rho, 3)} × ${f(wl * wl, 3)} = ${f(r.n, 3)} m/s², along the slot.`,
        'The slide acceleration is along the slot and the part along the path is across it. They close the polygon on the pin\'s acceleration.',
        `Read them off: ${f(r.slide, 3)} along the slot and ${f(r.path, 3)} along the path.`,
        `Divide the part along the path by ρ: α_L = ${f(r.alpha, 2)} rad/s². The ram's acceleration follows from the rod: ${f(r.ram, 3)} m/s², ${r.leftward ? 'leftward' : 'rightward'}.`] },
      { name: 'By the equations', steps: [
        ...speed,
        `The pin's acceleration is ${f(rad * omega * omega, 3)} m/s². Take its parts along the slot and across it.`,
        `The Coriolis part is 2 s ω_L = ${f(r.cor, 3)} m/s², across the slot.`,
        `The part toward the pivot is ρ ω_L² = ${f(r.n, 3)} m/s².`,
        `Along the slot: slide acceleration = (pin part along the slot) + ρ ω_L² = ${f(r.slide, 3)} m/s².`,
        `Across the slot: ρ α_L + 2 s ω_L = (pin part across the slot). That gives α_L = ${f(r.alpha, 2)} rad/s², and ρ α_L = ${f(r.path, 3)} m/s².`,
        `The rod pin P accelerates with L α_L and L ω_L². The rod loop then gives the ram: ${f(r.ram, 3)} m/s², ${r.leftward ? 'leftward' : 'rightward'}.`] }
    ] };
}
function practice(id: string, prompt: string, given: string[], s: Shaper, thetaDeg: number, omega: number, hint: string): Problem {
  const r = solve(s, thetaDeg, omega);
  return { diagram:plan(r), id, kind: 'practice', prompt, given, hint, fields: FIELDS(s, thetaDeg, omega),
    slip: 'Check that the four parts add up to the pin\'s acceleration, r ω², toward the crank centre. Check the sign of the sliding speed.',
    explanation: `The model gives a Coriolis part of ${f(r.cor, 3)} m/s², α_L = ${f(r.alpha, 2)} rad/s² and a ram acceleration of ${f(r.ram, 3)} m/s².` };
}

/** The plain arm problem (K07-P2): numbers from the model, the direction by the quarter-turn rule. */
const armProblem = (id: string, kind: 'practice' | 'worked', prompt: string, given: string[], c: ArmCase, hint: string): Problem => {
  const a = armAccel(c), sideIdx = a.side === 'counter-clockwise' ? 2 : 3;
  return { diagram:diagram('m/s²',['Inward part',[-armAccel(c).towardPivot,0],'Take the arm pointing right. The pivot is to the left.'],['Coriolis part',[0,armAccel(c).coriolis],'Turn the slide arrow in the rotation sense.']),id, kind, prompt, given, hint, slip: 'Turn the sliding arrow a quarter turn the way the arm turns. Inward sliding turned clockwise points the same way as outward sliding turned counter-clockwise.',
    explanation: `The Coriolis part is 2 × ${Math.abs(c.omega)} × ${Math.abs(c.s)} = ${f(a.size, 2)} m/s², ${a.side === 'counter-clockwise' ? 'on the counter-clockwise side' : 'on the clockwise side'} of the arm. The part toward the pivot is ω² ρ = ${f(a.towardPivot, 2)} m/s².`,
    fields: [num('cor', 'Coriolis part', 'm/s²', a.size, 2), num('toward', 'Part toward the pivot', 'm/s²', a.towardPivot, 2), choice('side', 'Direction of the Coriolis part', SIDES, sideIdx)] };
};

const W1 = worked('K07-W1', 'A shaper is driven by a crank and a slotted lever. Find the Coriolis part and the other parts of the acceleration of the block, the lever\'s angular acceleration and the ram\'s acceleration.',
  ['Station shaper: pivot distance 200 mm, crank 100 mm, lever 180 mm, rod 270 mm', 'Crank angle 30°', 'Crank speed 30 rev/min, counter-clockwise'], PRESET, 30, 30 * RPM, 30);
const W2 = worked('K07-W2', 'The same method on the machine and position of K03-W2. Find the same quantities.',
  ['Pivot distance 240 mm, crank 90 mm, lever 300 mm, rod 400 mm', 'Crank angle 45°', 'Crank speed 40 rev/min, counter-clockwise'], shaper(240, 90, 300, 400), 45, 40 * RPM, 40);
const P1 = practice('K07-P1', 'Find the Coriolis part and the other parts of the acceleration of the block, the lever\'s angular acceleration and the ram\'s acceleration.',
  ['Pivot distance 300 mm, crank 120 mm, lever 300 mm, rod 420 mm', 'Crank angle 240°', 'Crank speed 4 rad/s, counter-clockwise'], shaper(300, 120, 300, 420), 240, 4,
  'Start with the pin\'s acceleration r ω², then the sliding speed and the lever\'s turning speed of K03-P1.');
const P2 = armProblem('K07-P2', 'practice', 'A block slides on a turning arm. Find the Coriolis part, the part toward the pivot, and the direction of the Coriolis part.',
  ['Arm turning clockwise at 3 rad/s', 'Block 0.25 m from the pivot, sliding inward at 0.40 m/s'], { omega: -3, rho: 0.25, s: -0.4 }, 'The Coriolis part is 2 ω s. The part toward the pivot is ω² ρ. For the side, use the quarter-turn rule.');
export const solved: readonly Problem[] = [W1, W2, P1, P2];

const T3 = armAccel({ omega: 4, rho: 0.35, s: 0.6 }), T4 = armAccel({ omega: -2.5, rho: 0.3, s: -0.8 });
const T5 = solve(shaper(220, 80, 200, 300), 50, 40 * RPM), T6 = solve(shaper(180, 90, 160, 240), 250, 3);
const PRESENT = 'Present', ABSENT = 'Absent';
const t1 = (id: string, label: string, present: boolean) => choice(id, label, [PRESENT, ABSENT], present ? 0 : 1);
const questions: readonly Problem[] = [
  item('K07-T1', 'LO1', 'A Coriolis part needs a point that slides along a link and a link that turns. For each of six situations, is a Coriolis part present or absent?',
    [t1('s1', '1. A block slides in a slot of an arm that turns', true), t1('s2', '2. A block is clamped in a turning arm', false), t1('s3', '3. A block slides in a fixed slot', false),
      t1('s4', '4. The shaper\'s pin at mid-cut, where it is not sliding along the slot', false), t1('s5', '5. The shaper\'s pin at 30°', true), t1('s6', '6. The shaper\'s pin at 210°, where the lever is momentarily still', false)],
    'A Coriolis part needs both motions at once: sliding along the link and the link turning.', 'Present only in 1 and 5. In 2 nothing slides, in 3 the slot does not turn, in 4 the sliding speed is zero, and in 6 the lever is not turning.'),
  item('K07-T2', 'LO1', 'The shaper\'s motor is reversed, so the crank turns the other way. At the same crank angle, what happens to the Coriolis part?',
    [choice('rev', 'The Coriolis part', ['It reverses.', 'It is unchanged.', 'It becomes zero.'], 1)],
    'If it reverses: two things reverse together, the sliding speed and the lever\'s turning. Their product does not.', 'It is unchanged: the sliding speed and the lever\'s turning both change sign, so 2 s ω_L does not.'),
  item('K07-T3', 'LO2', 'An arm turns counter-clockwise at 4.0 rad/s. A block 0.35 m out slides outward at 0.60 m/s. Find the size and direction of its Coriolis part.',
    [num('cor', 'Coriolis part', 'm/s²', T3.size, 1), choice('side', 'Direction', SIDES, T3.side === 'counter-clockwise' ? 2 : 3)],
    'Turn the sliding arrow a quarter turn the way the arm turns.', `2 ω v = 2 × 4.0 × 0.60 = ${f(T3.size, 1)} m/s², on the counter-clockwise side of the arm.`),
  item('K07-T4', 'LO2', 'An arm turns clockwise at 2.5 rad/s. A block slides inward at 0.80 m/s. Find the size and direction of its Coriolis part.',
    [num('cor', 'Coriolis part', 'm/s²', T4.size, 1), choice('side', 'Direction', SIDES, T4.side === 'counter-clockwise' ? 2 : 3)],
    'Inward sliding turned a quarter turn clockwise points the same way as outward sliding turned counter-clockwise: both signs changed.', `2 ω v = 2 × 2.5 × 0.80 = ${f(T4.size, 1)} m/s², on the counter-clockwise side of the arm.`),
  item('K07-T5', 'LO3', 'Shaper with pivot distance 220 mm, crank 80 mm, lever 200 mm, rod 300 mm. The crank is at 50° and turns at 40 rev/min. Complete the acceleration diagram of the pin as parts, and give the Coriolis part, the other parts, the lever\'s angular acceleration and the ram\'s acceleration.',
    [num('cor', 'Coriolis part' + SIGNED, 'm/s²', T5.cor, 3, { tol: 0.05 }), num('n', 'Lever point, toward the pivot', 'm/s²', T5.n, 3, { tol: 0.05 }), num('path', 'Lever point, along its path' + SIGNED, 'm/s²', T5.path, 3, { tol: 0.05 }),
      num('slide', 'Slide acceleration' + SLIDE_SIGN, 'm/s²', T5.slide, 3, { tol: 0.05 }), num('alpha', 'Lever angular acceleration' + SIGNED, 'rad/s²', T5.alpha, 2, { tol: 0.05 }), num('ram', 'Acceleration of the ram', 'm/s²', T5.ram, 3, { tol: 0.05 }), toward('ramDir', 'Direction of ram acceleration', LEFT, RIGHT, T5.leftward)],
    'The parts add up to the pin\'s acceleration, r ω², toward the crank centre.', `Coriolis ${f(T5.cor, 3)}, toward the pivot ${f(T5.n, 3)}, along the path ${f(T5.path, 3)} and slide ${f(T5.slide, 3)} m/s². α_L = ${f(T5.alpha, 2)} rad/s². The ram: ${f(T5.ram, 3)} m/s², leftward. Stroke direction follows velocity.`),
  item('K07-T6', 'LO3', 'Shaper with pivot distance 180 mm, crank 90 mm, lever 160 mm, rod 240 mm. The crank is at 250° and turns at 3 rad/s. Complete the acceleration diagram and give the Coriolis part and the lever\'s angular acceleration.',
    [num('cor', 'Coriolis part' + SIGNED, 'm/s²', T6.cor, 3, { tol: 0.05 }), num('alpha', 'Lever angular acceleration' + SIGNED, 'rad/s²', T6.alpha, 1, { tol: 0.05 })],
    'Which parts are known from K03? Which line is along the slot?', `The Coriolis part is ${f(T6.cor, 3)} m/s² and α_L = ${f(T6.alpha, 1)} rad/s². The slide acceleration is ${f(T6.slide, 2)} m/s² and the ram's ${f(T6.ram, 2)} m/s².`)
];
const drawings: Record<string,ReturnType<typeof diagram>> = {
  'K07-T5': plan(T5),
  'K07-T6': plan(T6)
};
export const items:readonly Problem[]=questions.map(p=>drawings[p.id]?{...p,diagram:drawings[p.id]!}:p);
export const ASSESSMENT_NOTE='You may draw on paper or calculate first. For items with a board, check each vector by dragging or typing. Both parts count toward completion.';

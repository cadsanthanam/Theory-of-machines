import { diagram } from '../../src/shared/learning/drawing';
import { times } from '../../src/shared/plant/bench/spec';
// K07 written sections: Solved problems (K07-W1, W2, P1, P2) and Assessment items (K07-T1 to K07-T6) of the topic SSOT, sections 3.3 and 3.4.
// Every number the learner is marked against and every number in a worked step is computed here from the K07 model (model.ts). tests/content.test.ts
// compares them with the values printed in the SSOT (reference script, fixtures K07-F1, K07-F10 to K07-F13 and the item answers) and re-evaluates the printed arithmetic.
// Anticlockwise is positive (KV6); the sliding speed is s everywhere.
// Wording is draft [New] and has had no faculty review.
import { PRESET } from '../K03-compound-linkage-velocity/model';
import { accelerationsAt, armAccel } from './model';
import type { ArmCase, Shaper } from './model';
import type { Problem } from '../../src/shared/learning/types';
import { DEG, RPM, choice, f, item, num, toward } from '../../src/shared/learning/authoring';

const shaper = (dMm: number, rMm: number, LMm: number, rodMm: number): Shaper => ({ dMm, rMm, LMm, rodMm });
/** Accelerations of the shaper drive; throws on a pose with no solution, so a bad preset fails the tests, not the learner. */
export function solve(s: Shaper, thetaDeg: number, omega: number) {
  const a = accelerationsAt(s, thetaDeg * DEG, omega);
  if (a.status !== 'valid') throw new Error(`K07 content: ${a.status} at ${thetaDeg} degrees`);
  return { cor: a.coriolis!, n: a.towardO!, path: a.path!, slide: a.slide!, alpha: a.alphaL!, ram: Math.abs(a.aR!), leftward: a.aR! < 0, pin: Math.hypot(a.aB![0], a.aB![1]), a };
}
const LEFT = 'Leftward', RIGHT = 'Rightward';
const SIDES = ['Along the arm, outward', 'Along the arm, inward', 'Across the arm, on its anticlockwise side', 'Across the arm, on its clockwise side'];
const SIGNED = ' (anticlockwise positive)', ACROSS = ' (positive toward the anticlockwise side of the lever)', SLIDE_SIGN = ' (positive away from the lever pivot)';
/** A printed signed number with a real minus sign, and the same number as a factor inside an expression: a negative one goes in brackets. */
const sg = (v: number, d: number): string => f(v, d).replace('-', '−'), br = (v: number, d: number): string => (v < 0 ? `(${sg(v, d)})` : f(v, d));
/** A number that follows another one in a sum. */
const plus = (v: number, d: number): string => (v < 0 ? '− ' : '+ ') + f(Math.abs(v), d);
/** Decimals so that the printed value has three significant figures (KV7). */
const dec3 = (v: number) => Math.max(0, 2 - Math.floor(Math.log10(Math.abs(v) || 1)));
/** The seven answers of a shaper problem. The lever point is the point of the lever under the pin at that instant. */
const FIELDS = (r: ReturnType<typeof solve>, tol?: number): Problem['fields'] => {
  const x = tol === undefined ? {} : { tol };
  return [num('cor', 'Coriolis part' + ACROSS, 'm/s²', r.cor, 3, x), num('n', 'Lever point, size of the part toward the pivot', 'm/s²', r.n, 3, x), num('path', 'Lever point, part along its path' + SIGNED, 'm/s²', r.path, 3, x),
    num('slide', 'Sliding acceleration along the slot' + SLIDE_SIGN, 'm/s²', r.slide, 3, x), num('alpha', 'Angular acceleration of the lever' + SIGNED, 'rad/s²', r.alpha, 2, x),
    num('ram', 'Size of the ram\'s acceleration', 'm/s²', r.ram, 3, x), toward('ramDir', 'Direction of the ram\'s acceleration', LEFT, RIGHT, r.leftward)];
};
/** The givens of a shaper problem. Every one says where the crank angle starts, where the crank centre is and where the ram guide is. */
const given = (s: Shaper, thetaDeg: number, speed: string): string[] => [
  `Pivot distance OC ${s.dMm} mm, crank CB ${s.rMm} mm, lever OP ${s.LMm} mm, rod PR ${s.rodMm} mm`,
  'The crank centre C is straight above the lever pivot O',
  `The ram R slides on a horizontal guide ${s.LMm} mm above O (the lever length), and the rod runs to the right from P to R`,
  `Crank angle ${thetaDeg}°, measured anticlockwise from the horizontal line that runs from C to the right`,
  `Crank turning anticlockwise at ${speed}, steady`];

const plan=(r:ReturnType<typeof solve>)=>diagram('m/s²',
 ['Lever part toward O',times(r.a.e!,-r.n),'Point toward the pivot.'],
 ['Coriolis part',times(r.a.t!,r.cor),'Turn the sliding arrow a quarter turn the way the lever turns.'],
 ['Sliding acceleration',times(r.a.e!,r.slide),'Resolve the remaining acceleration along the slot.'],
 ['Lever part along path',times(r.a.t!,r.path),'Complete the pin acceleration across the slot.']);
function worked(id: string, prompt: string, s: Shaper, thetaDeg: number, rpm: number): Problem {
  const omega = rpm * RPM, r = solve(s, thetaDeg, omega), rad = s.rMm / 1000, d = s.dMm / 1000, L = s.LMm / 1000, rod = s.rodMm / 1000, sl = r.a.s!, wl = r.a.omegaL!, [Bx, By] = r.a.B!, [Px, Py] = r.a.P!;
  const rho = Math.hypot(Bx, By), phi = Math.atan2(By, Bx) / DEG, turn = thetaDeg - phi, along = -rad * omega * omega * Math.cos(turn * DEG), across = -rad * omega * omega * Math.sin(turn * DEG);
  const W = f(omega, 4), S = f(Math.abs(sl), 5), WL = f(Math.abs(wl), 5), pin = f(r.pin, 4);
  // the rod loop: b up and a across from P to R; w and al are the rod's angular velocity and acceleration
  const b = L - Py, a = Math.sqrt(rod * rod - b * b), w = -(wl * Px) / a, [aPx, aPy] = r.a.aP!, al = (w * w * b - aPy) / a, ram = r.a.aR!;
  const speed = `Change the speed first: ω = ${rpm} × 2π / 60 = ${f(omega, 2)} rad/s. Keep ${W} for the next steps.`;
  return { diagram:plan(r), id, kind: 'worked', prompt, given: given(s, thetaDeg, `${rpm} rev/min`), slip: '', explanation: '', fields: FIELDS(r),
    methods: [
      { name: 'By construction', steps: [
        speed,
        `The pin B moves in a circle about C at a steady speed. Its acceleration is r ω² = ${f(rad, 3)} × ${W}² = ${f(r.pin, 3)} m/s², toward C.`,
        `The velocity triangle gives two rates. The block slides ${sl >= 0 ? 'outward' : 'inward'} at ${S} m/s and the lever turns ${wl >= 0 ? 'anticlockwise' : 'clockwise'} at ${WL} rad/s.`,
        `The Coriolis part is 2 × ${WL} × ${S} = ${f(Math.abs(r.cor), 3)} m/s², across the slot. Turn the sliding arrow a quarter turn the way the lever turns.`,
        `The lever point has a part toward the pivot O, along the slot. Its size is ρ ω_L² = ${f(rho, 5)} × ${WL}² = ${f(r.n, 3)} m/s², where ρ = OB.`,
        'Two parts are left: the sliding acceleration, along the slot, and the lever point\'s part along its path, across the slot. They close the polygon on the pin\'s acceleration.',
        `Read off the one along the slot: ${sg(r.slide, 3)} m/s², where minus means toward the lever pivot. Read off the one across it: ${f(Math.abs(r.path), 3)} m/s², to the ${r.path >= 0 ? 'anticlockwise' : 'clockwise'} side.`,
        `Divide the part along the path by ρ: α_L = ${sg(r.path, 4)} ÷ ${f(rho, 5)} = ${sg(r.alpha, 2)} rad/s². The last set of steps finds the ram.`] },
      { name: 'By the equations', steps: [
        speed,
        `Place B from O: across x = ${f(rad, 3)} × cos ${thetaDeg}° = ${f(Bx, 5)} m, and up y = ${f(d, 3)} + ${f(rad, 3)} × sin ${thetaDeg}° = ${f(By, 5)} m. Later steps carry one more figure than each result shows.`,
        `So ρ = OB = √(${f(Bx, 5)}² + ${f(By, 5)}²) = ${f(rho, 4)} m. The slot makes the angle φ with the horizontal, where tan φ = y/x, so φ = ${f(phi, 3)}°.`,
        `The crank is at ${thetaDeg}° − ${f(phi, 3)}° = ${sg(turn, 3)}° from the slot. This angle splits every arrow of the pin into a part along the slot and a part across it.`,
        `The pin moves at r ω, at right angles to the crank. Along the slot, with plus away from O, this gives s = −${f(rad, 3)} × ${W} × sin(${sg(turn, 3)}°) = ${sg(sl, 4)} m/s.`,
        `Across the slot the pin carries the lever round: ω_L = ${f(rad, 3)} × ${W} × cos(${sg(turn, 3)}°) ÷ ${f(rho, 5)} = ${sg(wl, 4)} rad/s.`,
        `The pin's acceleration is r ω² = ${f(rad, 3)} × ${W}² = ${pin} m/s², toward C. Along the slot it is −${pin} × cos(${sg(turn, 3)}°) = ${sg(along, 4)} m/s².`,
        `Across the slot it is −${pin} × sin(${sg(turn, 3)}°) = ${sg(across, 4)} m/s².`,
        `The Coriolis part is 2 s ω_L = 2 × ${br(sl, 5)} × ${br(wl, 5)} = ${sg(r.cor, 3)} m/s², across the slot.`,
        `The lever point's part toward the pivot is ρ ω_L² = ${f(rho, 5)} × ${WL}² = ${f(r.n, 3)} m/s², along the slot.`,
        `Along the slot, the pin's part is the sliding acceleration minus ρ ω_L². So the sliding acceleration is ${sg(along, 4)} + ${f(r.n, 4)} = ${sg(r.slide, 3)} m/s², where minus means toward the lever pivot.`,
        `Across the slot, the pin's part is ρ α_L plus the Coriolis part. So ρ α_L = ${sg(across, 4)} ${plus(-r.cor, 4)} = ${sg(r.path, 3)} m/s².`,
        `Divide by ρ: α_L = ${sg(r.path, 4)} ÷ ${f(rho, 5)} = ${sg(r.alpha, 2)} rad/s².`] },
      { name: 'Then the ram, through the rod', steps: [
        `The end P of the lever is ${f(L, 3)} m from O, at the same angle φ. So P is ${f(L, 3)} × cos ${f(phi, 3)}° = ${f(Px, 5)} m across and ${f(L, 3)} × sin ${f(phi, 3)}° = ${f(Py, 5)} m up.`,
        `The guide is ${f(L, 3)} m up, so the rod rises b = ${f(L, 3)} − ${f(Py, 5)} = ${f(b, 5)} m. It runs a = √(${f(rod, 3)}² − ${f(b, 5)}²) = ${f(a, 4)} m to the right.`,
        `The ram cannot move up or down, so the rod turns to cancel the upward velocity of P: ω_R = −${f(wl, 5)} × ${f(Px, 5)} ÷ ${f(a, 5)} = ${sg(w, 4)} rad/s.`,
        'P moves in a circle about O, so it has α_L × OP along its path and ω_L² × OP toward O. Split both into across and up.',
        `Across: a_P = −${br(r.alpha, 4)} × ${f(Py, 5)} − ${WL}² × ${f(Px, 5)} = ${sg(aPx, 4)} m/s².`,
        `Up: a_P = ${sg(r.alpha, 4)} × ${f(Px, 5)} − ${WL}² × ${f(Py, 5)} = ${sg(aPy, 4)} m/s².`,
        `The ram has no upward acceleration, so the upward parts add to zero: a_P (up) + α_R a − ω_R² b = 0.`,
        `So α_R = (${f(Math.abs(w), 5)}² × ${f(b, 5)} − ${br(aPy, 5)}) ÷ ${f(a, 5)} = ${sg(al, 4)} rad/s².`,
        'Now add the parts across. The rod adds −α_R b, because it slopes, and −ω_R² a, toward P.',
        `The ram: ${sg(aPx, 5)} − ${br(al, 4)} × ${f(b, 5)} − ${f(Math.abs(w), 5)}² × ${f(a, 5)} = ${sg(ram, 3)} m/s². ${ram < 0 ? 'Minus means leftward' : 'Plus means rightward'}.`] }
    ] };
}
function practice(id: string, prompt: string, s: Shaper, thetaDeg: number, omega: number, hint: string): Problem {
  const r = solve(s, thetaDeg, omega);
  return { diagram:plan(r), id, kind: 'practice', prompt, given: given(s, thetaDeg, `${omega} rad/s`), hint, fields: FIELDS(r),
    slip: 'Check that the four parts add up to the pin\'s acceleration, r ω², toward the crank centre. Check the sign of the sliding speed.',
    explanation: `The Coriolis part is ${f(r.cor, dec3(r.cor))} m/s², α_L = ${sg(r.alpha, 1)} rad/s², and the ram accelerates at ${f(r.ram, dec3(r.ram))} m/s² ${r.leftward ? 'leftward' : 'rightward'}.` };
}

/** The plain arm problem (K07-P2): numbers from the model, the direction by the quarter-turn rule. */
const armProblem = (id: string, kind: 'practice' | 'worked', prompt: string, given: string[], c: ArmCase, hint: string): Problem => {
  const a = armAccel(c), sideIdx = a.side === 'counter-clockwise' ? 2 : 3;
  return { diagram:diagram('m/s²',['Part toward the pivot',[-armAccel(c).towardPivot,0],'Take the arm pointing right. The pivot is to the left.'],['Coriolis part',[0,armAccel(c).coriolis],'Turn the slide arrow in the rotation sense.']),id, kind, prompt, given, hint, slip: 'Turn the sliding arrow a quarter turn the way the arm turns. Here the sliding arrow points inward and the arm turns clockwise.',
    explanation: `The Coriolis part is 2 × ${Math.abs(c.omega)} × ${Math.abs(c.s)} = ${f(a.size, 2)} m/s², ${a.side === 'counter-clockwise' ? 'on the anticlockwise side' : 'on the clockwise side'} of the arm. The part toward the pivot is ω² ρ = ${f(a.towardPivot, 2)} m/s².`,
    fields: [num('cor', 'Size of the Coriolis part', 'm/s²', a.size, 2), num('toward', 'Size of the part toward the pivot', 'm/s²', a.towardPivot, 2), choice('side', 'Direction of the Coriolis part', SIDES, sideIdx)] };
};

const POINT = 'The pin B slides in the slot of the lever. The lever point is the point of the lever that lies under B at this instant.';
const FIND = `${POINT} Find the four parts of the pin's acceleration, the angular acceleration of the lever and the acceleration of the ram.`;
const W1 = worked('K07-W1', 'A shaper is driven by a crank and a slotted lever. ' + FIND, PRESET, 30, 30);
const W2 = worked('K07-W2', 'The same method on a shaper of another size. ' + FIND, shaper(240, 90, 300, 400), 45, 40);
const P1 = practice('K07-P1', 'This shaper drive is on its return side. ' + FIND, shaper(300, 120, 300, 420), 240, 4,
  'Start with the pin\'s acceleration r ω². Then find the sliding speed and the angular speed of the lever from the velocity triangle, with their signs.');
const P2 = armProblem('K07-P2', 'practice', 'A block slides on a turning arm. Find the Coriolis part, the part toward the pivot, and the direction of the Coriolis part.',
  ['Arm turning clockwise at 3 rad/s, steady', 'Block 0.25 m from the pivot, sliding inward at a steady 0.40 m/s'], { omega: -3, rho: 0.25, s: -0.4 }, 'The Coriolis part is 2 ω s. The part toward the pivot is ω² ρ. For the side, use the quarter-turn rule.');
export const solved: readonly Problem[] = [W1, W2, P1, P2];

const T3 = armAccel({ omega: 4, rho: 0.35, s: 0.6 }), T4 = armAccel({ omega: -2.5, rho: 0.3, s: -0.8 });
const S5 = shaper(220, 80, 200, 300), S6 = shaper(180, 90, 160, 240), T5 = solve(S5, 50, 40 * RPM), T6 = solve(S6, 250, 3);
const PRESENT = 'Present', ABSENT = 'Absent';
const t1 = (id: string, label: string, present: boolean) => choice(id, label, [PRESENT, ABSENT], present ? 0 : 1);
const questions: readonly Problem[] = [
  item('K07-T1', 'LO1', 'For each of six situations, is a Coriolis part present or absent at that instant? Situations 4 to 6 are the crank pin B of one shaper drive, whose block slides in the slotted lever.',
    [t1('s1', '1. A block slides in a slot of an arm that turns', true), t1('s2', '2. A block is clamped in a turning arm', false), t1('s3', '3. A block slides in a fixed slot', false),
      t1('s4', '4. The shaper\'s pin at a crank angle of 90°', false), t1('s5', '5. The shaper\'s pin at a crank angle of 30°', true), t1('s6', '6. The shaper\'s pin at a crank angle of 210°', false)],
    'Ask two questions each time: is the point sliding along the link at that instant, and is the link turning at that instant? For the shaper, sketch the crank and the lever. The pin moves at right angles to the crank.', 'Present only in 1 and 5. In 2 nothing slides, and in 3 the slot does not turn. In 4 the crank and the lever are in line, so the pin moves straight across the slot and does not slide. In 6 the crank is at right angles to the lever, so the pin moves along the slot and the lever is not turning.',
    { given: ['Pivot distance OC 200 mm, crank CB 100 mm', 'The crank centre C is straight above the lever pivot O', 'Crank angles are measured anticlockwise from the horizontal line that runs from C to the right', 'The crank turns steadily'] }),
  item('K07-T2', 'LO1', 'The shaper\'s motor is reversed, so the crank turns the other way at the same steady speed. At the same crank position, what happens to the Coriolis part?',
    [choice('rev', 'The Coriolis part', ['It reverses.', 'It is unchanged.', 'It becomes zero.'], 1)],
    'If you said it reverses: two things reverse together, the sliding speed and the turning of the lever, so look at their product. If you said zero: the block still slides and the lever still turns.', 'It is unchanged: the sliding speed s and the lever\'s angular speed ω_L both change sign, so 2 s ω_L does not.'),
  item('K07-T3', 'LO2', 'An arm turns anticlockwise at 4.0 rad/s. A block 0.35 m out slides outward at 0.60 m/s. Find the size and direction of its Coriolis part.',
    [num('cor', 'Size of the Coriolis part', 'm/s²', T3.size, 1), choice('side', 'Direction of the Coriolis part', SIDES, T3.side === 'counter-clockwise' ? 2 : 3)],
    'The size is 2 ω s: do not leave out the 2. For the direction, turn the sliding arrow a quarter turn the way the arm turns.', `2 ω s = 2 × 4.0 × 0.60 = ${f(T3.size, 1)} m/s², on the anticlockwise side of the arm.`),
  item('K07-T4', 'LO2', 'An arm turns clockwise at 2.5 rad/s. A block slides inward at 0.80 m/s. Find the size and direction of its Coriolis part.',
    [num('cor', 'Size of the Coriolis part', 'm/s²', T4.size, 1), choice('side', 'Direction of the Coriolis part', SIDES, T4.side === 'counter-clockwise' ? 2 : 3)],
    'The size is 2 ω s: do not leave out the 2. For the direction, start with the arrow pointing inward, then turn it a quarter turn clockwise. Both the slide and the turning are the other way from the usual case.', `2 ω s = 2 × 2.5 × 0.80 = ${f(T4.size, 1)} m/s², on the anticlockwise side of the arm.`),
  item('K07-T5', 'LO3', `${POINT} Complete the acceleration diagram of the pin. Give its four parts, the angular acceleration of the lever and the acceleration of the ram.`,
    FIELDS(T5, 0.05),
    'The four parts add up to the pin\'s acceleration, r ω², toward the crank centre. The Coriolis part is 2 s ω_L, with the 2.', `Coriolis ${f(T5.cor, 3)}, toward the pivot ${f(T5.n, 3)}, along the path ${f(T5.path, 3)} and sliding ${sg(T5.slide, 3)} m/s², where minus means toward the lever pivot. α_L = ${f(T5.alpha, 2)} rad/s². The ram: ${f(T5.ram, 3)} m/s², leftward.`, { given: given(S5, 50, '40 rev/min') }),
  item('K07-T6', 'LO3', 'Complete the acceleration diagram of the pin B of this shaper drive. Give the Coriolis part and the angular acceleration of the lever.',
    [num('cor', 'Coriolis part' + ACROSS, 'm/s²', T6.cor, 3, { tol: 0.05 }), num('alpha', 'Angular acceleration of the lever' + SIGNED, 'rad/s²', T6.alpha, 1, { tol: 0.05 })],
    'Find the sliding speed and the angular speed of the lever first, each with its sign. Then remove the Coriolis part from the pin\'s part across the slot before you divide by OB.', `The Coriolis part is ${f(T6.cor, 3)} m/s² and α_L = ${sg(T6.alpha, 1)} rad/s². The sliding acceleration is ${f(T6.slide, 2)} m/s² and the ram's ${f(T6.ram, 2)} m/s².`, { given: given(S6, 250, '3 rad/s') })
];
const drawings: Record<string,ReturnType<typeof diagram>> = {
  'K07-T5': plan(T5),
  'K07-T6': plan(T6)
};
export const items:readonly Problem[]=questions.map(p=>drawings[p.id]?{...p,diagram:drawings[p.id]!}:p);
export const ASSESSMENT_NOTE='You may draw on paper or calculate first. For items with a board, check each vector by dragging or typing. Both parts count toward completion.';

import { diagram,relative } from '../../src/shared/learning/drawing';
import { times } from '../../src/shared/plant/bench/spec';
// K03 written sections: Solved problems (K03-W1, W2, P1, P2) and Assessment items (K03-T1 to T6) of the topic SSOT, sections 3.3 and 3.4.
// Every number the learner is marked against and every number in a worked step is computed here from the K03 model (model.ts). tests/content.test.ts
// compares them with the values printed in the SSOT (reference script, fixtures K03-F11 to K03-F14 and the item answers). Crank angles are measured in the
// frame of M05 and counter-clockwise is positive (KV6). Wording is draft [New] and has had no faculty review.
import { PRESET, peakRamSpeeds, velocitiesAt } from './model';
import type { Shaper } from './model';
import type { Problem } from '../../src/shared/learning/types';
import { DEG, RPM, SIGNED, choice, f, item, num, sense, toward } from '../../src/shared/learning/authoring';

const size = (p: readonly [number, number]) => Math.hypot(p[0], p[1]);
const shaper = (dMm: number, rMm: number, LMm: number, rodMm: number): Shaper => ({ dMm, rMm, LMm, rodMm });
/** Velocities of the shaper drive; throws on a pose with no solution, so a bad preset fails the tests, not the learner. */
export function solve(s: Shaper, thetaDeg: number, omega: number) {
  const v = velocitiesAt(s, thetaDeg * DEG, omega);
  if (v.status !== 'valid') throw new Error(`K03 content: ${v.status} at ${thetaDeg} degrees`);
  return { pin: size(v.vB!), along: v.along!, across: v.across!, wl: v.omegaL!, ram: Math.abs(v.vR!), cutting: v.vR! < 0, wrod: v.omegaRod!, v };
}
const AWAY = 'Away from the lever pivot', TOWARD = 'Toward the lever pivot', CUT = 'Cutting (to the left)', BACK = 'Returning (to the right)';
const alongDir = (along: number) => toward('alongDir', 'Direction along the slot', TOWARD, AWAY, along < 0);
const ramDir = (cutting: boolean) => toward('ramDir', 'Direction of the ram', CUT, BACK, cutting);
const FIELDS = (s: Shaper, thetaDeg: number, omega: number, withRod: boolean): Problem['fields'] => {
  const r = solve(s, thetaDeg, omega);
  return [num('pin', 'Speed of the crank pin', 'm/s', r.pin, 2), num('along', 'Speed along the slot', 'm/s', Math.abs(r.along), 2), alongDir(r.along),
    num('across', 'Speed across the slot', 'm/s', Math.abs(r.across), 2), num('wl', 'Turning speed of the lever' + SIGNED, 'rad/s', r.wl, 2),
    num('ram', 'Speed of the ram', 'm/s', r.ram, 2), ramDir(r.cutting), ...(withRod ? [num('wrod', 'Turning speed of the rod' + SIGNED, 'rad/s', r.wrod, 2)] : [])];
};

const plan=(r:ReturnType<typeof solve>)=>diagram('m/s',
 ['Sliding along the slot',times(r.v.e!,r.along),'Project the crank-pin velocity along the slot.'],
 ['Carried across the slot',times(r.v.t!,r.across),'Close at the crank-pin velocity with a perpendicular.'],
 ['Rod pin P',r.v.vP!,'Use the lever rate at the fixed pin radius.',true],
 ['Ram relative to P',relative([r.v.vR!,0],r.v.vP!),'Go across the rod to the ram line through the pole.']);
function worked(id: string, prompt: string, given: string[], s: Shaper, thetaDeg: number, omega: number, rpm: number | null): Problem {
  const r = solve(s, thetaDeg, omega), rad = s.rMm / 1000, L = s.LMm / 1000;
  const speed = rpm === null ? [] : [`Change the speed first: ω = ${rpm} × 2π / 60 = ${f(omega, 2)} rad/s.`];
  const rho = Math.hypot(r.v.B![0], r.v.B![1]);
  return { diagram:plan(r), id, kind: 'worked', prompt, given, slip: '', explanation: '', fields: FIELDS(s, thetaDeg, omega, true),
    methods: [
      { name: 'By construction', steps: [
        ...speed,
        `Choose a scale. Draw the pin's arrow, ${f(r.pin, 2)} m/s long, at right angles to the crank in the sense it turns.`,
        'Draw the slot line through the lever pivot and the pin. Split the pin\'s arrow along this line and across it.',
        `The part along the slot is ${f(Math.abs(r.along), 2)} m/s, ${r.along < 0 ? 'toward' : 'away from'} the lever pivot. The part across is ${f(Math.abs(r.across), 2)} m/s.`,
        `The part across the slot turns the lever. Divide it by the distance from the pivot to the pin: ω_L = ${f(r.wl, 2)} rad/s, ${sense(r.wl)}.`,
        `The rod pin P moves ${f(Math.abs(r.wl) * L, 2)} m/s at right angles to the lever. Draw its arrow.`,
        'The ram pin moves along its rail, so draw a line from o parallel to the rail.',
        `The rod's own turning adds a part at right angles to the rod. Draw that line through the tip of the lever-top arrow.`,
        `The two lines cross at the ram's arrow: ${f(r.ram, 2)} m/s, ${r.cutting ? 'cutting' : 'returning'}.`] },
      { name: 'By the equations', steps: [
        ...speed,
        `The crank pin has v_B = ω × r = ${f(omega, 2)} × ${f(rad, 3)} = ${f(r.pin, 2)} m/s. It is at right angles to the crank.`,
        `The pin is ${f(rho, 3)} m from the lever pivot. Take its velocity along the slot and across it: ${f(r.along, 2)} and ${f(r.across, 2)} m/s.`,
        `Only the part across turns the lever: ω_L = ${f(r.across, 2)} / ${f(rho, 3)} = ${f(r.wl, 2)} rad/s, ${sense(r.wl)}.`,
        `The rod pin P is ${f(L, 3)} m from the pivot, so it moves at ${f(L, 3)} × ${f(Math.abs(r.wl), 2)} = ${f(Math.abs(r.wl) * L, 2)} m/s.`,
        'The ram pin stays on its rail, so its velocity is along the rail. Its velocity relative to the rod pin P is at right angles to the rod.',
        `Adding the two gives the ram's speed, ${f(r.ram, 2)} m/s, ${r.cutting ? 'cutting' : 'returning'}.`,
        `The rod turns at ${f(Math.abs(r.wrod), 2)} rad/s, ${sense(r.wrod)}.`] }
    ] };
}
function practice(id: string, prompt: string, given: string[], s: Shaper, thetaDeg: number, omega: number, hint: string): Problem {
  const r = solve(s, thetaDeg, omega);
  return { diagram:plan(r), id, kind: 'practice', prompt, given, hint, fields: FIELDS(s, thetaDeg, omega, false),
    slip: 'Check that the two parts of the pin\'s velocity are at right angles and make the pin\'s speed. Check the sign of the part across the slot.',
    explanation: `The model gives ${f(r.pin, 2)} m/s at the pin, ${f(Math.abs(r.across), 2)} m/s across the slot, ω_L = ${f(r.wl, 2)} rad/s and a ram speed of ${f(r.ram, 2)} m/s.` };
}

const W1 = worked('K03-W1', 'A shaper is driven by a crank and a slotted lever. Find the speeds along and across the slot, the lever\'s turning speed, the ram\'s speed and the rod\'s turning speed.',
  ['Station shaper: pivot distance 200 mm, crank 100 mm, lever 180 mm, rod 270 mm', 'Crank angle 120°', 'Crank speed 30 rev/min, counter-clockwise'], PRESET, 120, 30 * RPM, 30);
const W2 = worked('K03-W2', 'The same method on a different shaper. Find the same quantities.',
  ['Pivot distance 240 mm, crank 90 mm, lever 300 mm, rod 400 mm', 'Crank angle 45°', 'Crank speed 40 rev/min, counter-clockwise'], shaper(240, 90, 300, 400), 45, 40 * RPM, 40);
const P1 = practice('K03-P1', 'Find the speeds along and across the slot, the lever\'s turning speed and the ram\'s speed.', ['Pivot distance 300 mm, crank 120 mm, lever 300 mm, rod 420 mm', 'Crank angle 240°', 'Crank speed 4 rad/s, counter-clockwise'], shaper(300, 120, 300, 420), 240, 4,
  'Start with the pin\'s speed r × ω. Split it along and across the slot.');
const P2 = practice('K03-P2', 'Find the speeds along and across the slot, the lever\'s turning speed and the ram\'s speed.', ['Pivot distance 160 mm, crank 60 mm, lever 220 mm, rod 320 mm', 'Crank angle 300°', 'Crank speed 60 rev/min, counter-clockwise'], shaper(160, 60, 220, 320), 300, 60 * RPM,
  'Change 60 rev/min to rad/s first (× 2π / 60). Only the part across the slot turns the lever.');
export const solved: readonly Problem[] = [W1, W2, P1, P2];

const T3 = solve(shaper(220, 80, 200, 300), 50, 40 * RPM), T4 = solve(shaper(180, 90, 160, 240), 250, 3);
// T5: at mid-cut the pin is farthest from the lever pivot (d + r), at mid-return nearest (d - r); the rod does not turn there, so the lever's speed is the crank's speed across the slot over that distance.
const t5 = (d: number, r: number, omega: number) => ({ cut: (omega * r) / (d + r), back: (omega * r) / (d - r) });
const T5 = t5(240, 80, 40 * RPM);
const unseen = shaper(250, 100, 240, 360);
const peaks = peakRamSpeeds(unseen, 30 * RPM);
// Show the signed trace, leaving the two extrema and their ratio to the learner.
const trace = Array.from({ length: 361 }, (_, deg) => solve(unseen, deg, 30 * RPM).v.vR!);
if (!peaks) throw new Error('K03 content: no peaks');
const ORDERS = ['(b), (d), (c), (a)', '(b), (c), (d), (a)', '(d), (b), (c), (a)', '(b), (d), (a), (c)'];
const questions: readonly Problem[] = [
  item('K03-T1', 'LO1', 'To find the ram\'s velocity from the crank pin\'s velocity you do four things. (a) Fix the ram\'s velocity from the rod pin P\'s arrow and the rod\'s direction. (b) Draw the crank pin\'s arrow. (c) Find the rod pin P\'s arrow. (d) Split the crank pin\'s arrow along and across the slot. Which order is right?',
    [choice('order', 'The order', ORDERS, 0)],
    'If (c) comes before (d): the lever turns only because of the part across the slot, so split first.', 'First the pin, then its two parts, then the rod pin P, then the ram.'),
  item('K03-T2', 'LO1', 'You know the crank pin\'s velocity, the slot\'s direction and the lever pivot. Which point can you do next?',
    [choice('next', 'The next point', ['The ram.', 'The rod pin P.', 'The middle of the rod.'], 1)],
    'The ram needs the rod pin P first. The middle of the rod needs both ends of the rod.', 'The rod pin P: it moves at right angles to the lever, and its size follows from the lever\'s turning.'),
  item('K03-T3', 'LO2', 'Shaper with pivot distance 220 mm, crank 80 mm, lever 200 mm, rod 300 mm. The crank is at 50° and turns at 40 rev/min. Split the pin\'s velocity along and across the slot, and give the lever\'s turning speed.',
    [num('pin', 'Speed of the crank pin', 'm/s', T3.pin, 3, { tol: 0.05 }), num('along', 'Speed along the slot', 'm/s', Math.abs(T3.along), 3, { tol: 0.05 }), alongDir(T3.along),
      num('across', 'Speed across the slot', 'm/s', Math.abs(T3.across), 3, { tol: 0.05 }), num('wl', 'Turning speed of the lever' + SIGNED, 'rad/s', T3.wl, 2, { tol: 0.05 })],
    'If the two parts do not make the pin\'s speed: they are at right angles, so check with Pythagoras.', `The pin moves at ${f(T3.pin, 3)} m/s: ${f(Math.abs(T3.along), 3)} along the slot, away from the pivot, and ${f(Math.abs(T3.across), 3)} across. The lever turns at ${f(T3.wl, 2)} rad/s.`),
  item('K03-T4', 'LO2', 'Shaper with pivot distance 180 mm, crank 90 mm, lever 160 mm, rod 240 mm. The crank is at 250° and turns at 3 rad/s. Split the pin\'s velocity along and across the slot, and give the lever\'s turning speed.',
    [num('pin', 'Speed of the crank pin', 'm/s', T4.pin, 3, { tol: 0.05 }), num('along', 'Speed along the slot', 'm/s', Math.abs(T4.along), 3, { tol: 0.05 }), alongDir(T4.along),
      num('across', 'Speed across the slot', 'm/s', Math.abs(T4.across), 3, { tol: 0.05 }), num('wl', 'Turning speed of the lever' + SIGNED, 'rad/s', T4.wl, 2, { tol: 0.05 })],
    'Which way does the lever turn when the part across the slot points to the crank\'s side of the slot? Check the sign.', `The pin moves at ${f(T4.pin, 3)} m/s: ${f(Math.abs(T4.along), 3)} along the slot, toward the pivot, and ${f(Math.abs(T4.across), 3)} across. The lever turns at ${f(T4.wl, 2)} rad/s, ${sense(T4.wl)}.`),
  item('K03-T5', 'LO3', 'Shaper with pivot distance 240 mm and crank 80 mm, at 40 rev/min. Find the lever\'s turning speed at mid-cut and at mid-return, and how many times faster it turns on the return.',
    [num('cut', 'Turning speed of the lever at mid-cut', 'rad/s', T5.cut, 2), num('back', 'Turning speed of the lever at mid-return', 'rad/s', T5.back, 2), num('ratio', 'Return speed divided by cut speed', '', T5.back / T5.cut, 2)],
    'If the ratio is 1: the pin is farther from the pivot at mid-cut, so the same crank speed turns the lever more slowly there.', `At mid-cut ω_L = ω r / (d + r) = ${f(T5.cut, 2)} rad/s. At mid-return ω_L = ω r / (d − r) = ${f(T5.back, 2)} rad/s, the other way round. The ratio is (d + r) / (d − r) = ${f(T5.back / T5.cut, 2)}.`),
  item('K03-T6', 'LO3', 'Shaper with pivot distance 250 mm, crank 100 mm, lever 240 mm and rod 360 mm, at 30 rev/min. Using the signed velocity graph, find the greatest ram speed on the cut and on the return, and how many times faster the return is.',
    [num('cut', 'Greatest speed on the cut', 'm/s', peaks.cut.speed, 3), num('back', 'Greatest speed on the return', 'm/s', peaks.back.speed, 3), num('ratio', 'Return divided by cut', '', peaks.back.speed / peaks.cut.speed, 2)],
    'The ratio of the times is not the ratio of the top speeds. Use the speeds.', `The greatest speeds are ${f(peaks.cut.speed, 3)} m/s on the cut and ${f(peaks.back.speed, 3)} m/s on the return, at 90° and 270°. The return is ${f(peaks.back.speed / peaks.cut.speed, 2)} times as fast, which is (d + r) / (d − r).`)
];
const drawings: Record<string,ReturnType<typeof diagram>> = {
  'K03-T3': plan(T3),
  'K03-T4': plan(T4)
};
export const items:readonly Problem[]=questions.map(p=>p.id==='K03-T6'?{...p,velocityTrace:trace}:drawings[p.id]?{...p,diagram:drawings[p.id]!}:p);
export const ASSESSMENT_NOTE='You may draw on paper or calculate first. For items with a board, check each vector by dragging or typing. Both parts count toward completion.';

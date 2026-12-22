import { diagram,relative } from '../../src/shared/learning/drawing';
import { times } from '../../src/shared/plant/bench/spec';
// K03 written sections: Solved problems (K03-W1, W2, P1, P2) and Assessment items (K03-T1 to T6) of the topic SSOT, sections 3.3 and 3.4.
// Every number the learner is marked against is computed here from the K03 model (model.ts). The steps of "By the equations" are worked from the printed
// figures of the step before, so a learner who copies them gets every printed result. tests/content.test.ts compares the marked values with those printed in the SSOT (reference script, fixtures K03-F11 to K03-F13, K03-F20 and the item answers). Crank angles are measured in the
// frame of M05 and anticlockwise is positive (KV6). Wording is draft [New] and has had no faculty review.
import { PRESET, peakRamSpeeds, velocitiesAt } from './model';
import type { Shaper } from './model';
import type { Problem } from '../../src/shared/learning/types';
import { DEG, RPM, choice, f, item, num } from '../../src/shared/learning/authoring';

const SIGNED = ' (anticlockwise positive)';
const sense = (w: number): string => (w >= 0 ? 'anticlockwise' : 'clockwise');
/** A number as printed (true minus sign), and the value that print stands for: the next step uses the printed one. */
const t = (x: number, d: number): string => f(x, d).replace('-', '\u2212');
const cut = (x: number, d: number): number => Number(f(x, d));
/** What the crank angle is measured from, and where the pivots and the rail are. Every problem of the topic uses this layout. */
const DATUM = 'measured anticlockwise from the horizontal line to the right of the crank centre';
const PIVOTS = 'The lever pivot is directly below the crank centre.';
const layout = (LMm: number) => `Layout: the lever pivot is directly below the crank centre. The ram pin slides on a horizontal line ${LMm} mm above the lever pivot, to the right of it`;

const size = (p: readonly [number, number]) => Math.hypot(p[0], p[1]);
const shaper = (dMm: number, rMm: number, LMm: number, rodMm: number): Shaper => ({ dMm, rMm, LMm, rodMm });
/** Velocities of the shaper drive; throws on a pose with no solution, so a bad preset fails the tests, not the learner. */
export function solve(s: Shaper, thetaDeg: number, omega: number) {
  const v = velocitiesAt(s, thetaDeg * DEG, omega);
  if (v.status !== 'valid') throw new Error(`K03 content: ${v.status} at ${thetaDeg} degrees`);
  return { pin: size(v.vB!), along: v.along!, across: v.across!, wl: v.omegaL!, ram: Math.abs(v.vR!), cutting: v.vR! < 0, wrod: v.omegaRod!, v };
}
const AWAY = 'Away from the lever pivot', TOWARD = 'Toward the lever pivot', CUT = 'Cutting (to the left)', BACK = 'Returning (to the right)';
const ACROSS_SLIP = 'The across part is at right angles to the slot. With the along part it makes the pin speed by Pythagoras.';
const LEVER_SLIP = 'Divide the part across the slot by the distance from the lever pivot to the crank pin. A part pointing right turns the lever clockwise, which is negative.';
const alongDir = (along: number) => ({ ...choice('alongDir', 'Direction along the slot', [TOWARD, AWAY], along < 0 ? 0 : 1), slip: 'Is the pin getting nearer to the lever pivot or farther from it as the crank turns? The part along the slot points that way.' });
const ramDir = (cutting: boolean) => ({ ...choice('ramDir', 'Direction of the ram', [CUT, BACK], cutting ? 0 : 1), slip: 'The ram follows the top of the lever. An anticlockwise lever carries it to the left, and a clockwise lever to the right.' });
const FIELDS = (s: Shaper, thetaDeg: number, omega: number, withRod: boolean): Problem['fields'] => {
  const r = solve(s, thetaDeg, omega);
  return [num('pin', 'Speed of the crank pin', 'm/s', r.pin, 2, { slip: 'Multiply the crank length in metres by the crank speed in rad/s.' }),
    num('along', 'Speed along the slot', 'm/s', Math.abs(r.along), 2, { slip: 'Take the part of the pin velocity that lies on the line from the lever pivot to the pin.' }), alongDir(r.along),
    num('across', 'Speed across the slot', 'm/s', Math.abs(r.across), 2, { slip: ACROSS_SLIP }), num('wl', 'Turning speed of the lever' + SIGNED, 'rad/s', r.wl, 2, { slip: LEVER_SLIP }),
    num('ram', 'Speed of the ram', 'm/s', r.ram, 2, { slip: 'The ram does not move at the speed of the crank pin. Find the speed of the rod pin P first, then use the rod.' }), ramDir(r.cutting),
    ...(withRod ? [num('wrod', 'Turning speed of the rod' + SIGNED, 'rad/s', r.wrod, 2, { slip: 'Divide the velocity of R relative to P by the rod length PR. Do not use the lever.' })] : [])];
};

const split = (r: ReturnType<typeof solve>): Parameters<typeof diagram>[1][] => [
 ['Sliding along the slot',times(r.v.e!,r.along),'Project the crank-pin velocity along the slot.'],
 ['Carried across the slot',times(r.v.t!,r.across),'Close at the crank-pin velocity with a perpendicular.']];
/** The board of an item that asks only for the two parts of the pin velocity. */
const splitPlan = (r: ReturnType<typeof solve>) => diagram('m/s', ...split(r));
const plan=(r:ReturnType<typeof solve>)=>diagram('m/s', ...split(r),
 ['Rod pin P',r.v.vP!,'Use the lever rate at the fixed pin radius.',true],
 ['Ram relative to P',relative([r.v.vR!,0],r.v.vP!),'Go across the rod to the ram line through the pole.']);
/** The worked solution by components, one printed line at a time. */
function equations(s: Shaper, thetaDeg: number, omega: number): string[] {
  const w = cut(omega, 3), sin = (d: number) => Math.sin(d * DEG), cos = (d: number) => Math.cos(d * DEG), { dMm: d, rMm: r, LMm: L, rodMm: rod } = s;
  const vB = cut((w * r) / 1000, 4), x = cut(r * cos(thetaDeg), 2), y = cut(d + r * sin(thetaDeg), 2), rho = cut(Math.hypot(x, y), 2);
  const lean = cut(Math.atan(Math.abs(x) / y) / DEG, 2), slot = cut(90 - Math.sign(x) * lean, 2), dir = thetaDeg + 90, between = cut(dir - slot, 2);
  const along = cut(vB * cos(between), 4), across = cut(vB * sin(between), 4), wl = cut(across / cut(rho / 1000, 4), 3), vP = cut((L / 1000) * wl, 4);
  const px = cut(-vP * sin(slot), 4), py = cut(vP * cos(slot), 4), sg = cut((L - L * sin(slot)) / rod, 4), g = cut(Math.asin(sg) / DEG, 2);
  const u = cut(-py / cos(g), 4), vR = cut(px - u * sin(g), 4), wrod = u / (rod / 1000), pm = (v: number) => (v < 0 ? '−' : '+');
  return [
    `The crank pin has v_B = ω × r = ${t(w, 3)} × ${f(r / 1000, 3)} = ${t(vB, 4)} m/s. It points at ${thetaDeg}° + 90° = ${dir}°.`,
    `Take x across and y up from the lever pivot, in mm.`,
    `B is at x = ${r} cos ${thetaDeg}° = ${t(x, 2)} and y = ${d} + ${r} sin ${thetaDeg}° = ${t(y, 2)}.`,
    `So the pin is ρ = √(${t(Math.abs(x), 2)}² + ${t(y, 2)}²) = ${t(rho, 2)} mm from the lever pivot. In general ρ² = d² + r² + 2dr sin θ.`,
    `The slot leans to the ${x < 0 ? 'left' : 'right'} of upright by tan⁻¹(${t(Math.abs(x), 2)} / ${t(y, 2)}) = ${t(lean, 2)}°. So it points at 90° ${x < 0 ? '+' : '−'} ${t(lean, 2)}° = ${t(slot, 2)}°.`,
    `The angle from the slot to v_B is ${dir}° − ${t(slot, 2)}° = ${t(between, 2)}°.`,
    `Along the slot: ${t(vB, 4)} cos ${t(between, 2)}° = ${t(along, 4)} m/s, ${along < 0 ? 'toward' : 'away from'} the lever pivot. Across the slot: ${t(vB, 4)} sin ${t(between, 2)}° = ${t(across, 4)} m/s.`,
    `Only the part across turns the lever: ω_L = ${t(across, 4)} / ${f(rho / 1000, 4)} = ${t(wl, 3)} rad/s, ${sense(wl)}.`,
    `The rod pin P is ${f(L / 1000, 3)} m from the pivot, so v_P = ${f(L / 1000, 3)} × ${t(wl, 3)} = ${t(vP, 4)} m/s. It is at right angles to the lever.`,
    `Along the rail, the part of v_P is −${t(vP, 4)} sin ${t(slot, 2)}° = ${t(px, 4)} m/s. Upward, the part is ${t(vP, 4)} cos ${t(slot, 2)}° = ${t(py, 4)} m/s.`,
    `The rod PR rises to the right by an angle γ. sin γ = (${L} − ${L} sin ${t(slot, 2)}°) / ${rod} = ${t(sg, 4)}, so γ = sin⁻¹(${t(sg, 4)}) = ${t(g, 2)}°.`,
    'v_RP (the velocity of R relative to P) is at right angles to the rod. Its parts are −v_RP sin γ along the rail and v_RP cos γ upward.',
    `The rail stops R from moving up or down. So ${t(py, 4)} + v_RP cos ${t(g, 2)}° = 0, and v_RP = ${t(-py, 4)} / cos ${t(g, 2)}° = ${t(u, 4)} m/s.`,
    `Along the rail v_R = ${t(px, 4)} ${pm(-u)} ${t(Math.abs(u), 4)} sin ${t(g, 2)}° = ${t(vR, 4)} m/s. The ram is ${vR < 0 ? 'cutting, because minus means to the left' : 'returning, because plus means to the right'}.`,
    `ω_rod = v_RP / PR = ${t(u, 4)} / ${f(rod / 1000, 3)} = ${t(wrod, 2)} rad/s, ${sense(wrod)}.`];
}
function worked(id: string, prompt: string, given: string[], s: Shaper, thetaDeg: number, omega: number, rpm: number): Problem {
  const r = solve(s, thetaDeg, omega), L = s.LMm / 1000, rho = Math.hypot(r.v.B![0], r.v.B![1]), vP = Math.abs(r.wl) * L, rel = size(relative([r.v.vR!, 0], r.v.vP!));
  const speed = `Change the speed first: ω = ${rpm} × 2π / 60 = ${f(omega, 3)} rad/s.`;
  return { diagram:plan(r), id, kind: 'worked', prompt, given, slip: '', explanation: '', fields: FIELDS(s, thetaDeg, omega, true),
    methods: [
      { name: 'By construction', steps: [
        speed,
        `Draw the linkage to scale first. Put the lever pivot ${s.dMm} mm directly below the crank centre, and draw the crank at ${thetaDeg}°.`,
        `Draw the slot line from the lever pivot through the crank pin B. Measure the distance between them: ${f(rho * 1000, 1)} mm.`,
        `Mark the rod pin P on the slot line, ${s.LMm} mm from the pivot. The ram pin R is on the rail to the right, ${s.rodMm} mm from P.`,
        `Choose a velocity scale, for example 1 cm for 0.05 m/s. Mark a start point o, called the pole.`,
        `From o draw the arrow of the crank pin at right angles to the crank. It is ${f(r.pin, 3)} m/s long.`,
        'Split this arrow into a part along the slot and a part across it. The two parts are at right angles.',
        `The part along the slot is ${f(Math.abs(r.along), 3)} m/s, ${r.along < 0 ? 'toward' : 'away from'} the lever pivot. The part across is ${f(Math.abs(r.across), 3)} m/s.`,
        `Only the part across turns the lever: ω_L = ${f(Math.abs(r.across), 4)} / ${f(rho, 4)} = ${f(Math.abs(r.wl), 3)} rad/s, ${sense(r.wl)}.`,
        `The rod pin P moves at ${f(L, 3)} × ${f(Math.abs(r.wl), 3)} = ${f(vP, 3)} m/s. From o draw its arrow op at right angles to the lever.`,
        'The ram moves along its rail, so from o draw a line parallel to the rail.',
        'The velocity of R relative to P is at right angles to the rod. Draw a line in that direction through p.',
        `The two lines cross at the tip of the ram arrow: ${f(r.ram, 3)} m/s, ${r.cutting ? 'cutting' : 'returning'}.`,
        `The line from p to that tip is ${f(rel, 4)} m/s. Divide it by the rod length: ${f(rel, 4)} / ${f(s.rodMm / 1000, 3)} = ${f(Math.abs(r.wrod), 2)} rad/s, ${sense(r.wrod)}.`] },
      { name: 'By the equations', steps: [speed, ...equations(s, thetaDeg, omega)] }
    ] };
}
function practice(id: string, prompt: string, given: string[], s: Shaper, thetaDeg: number, omega: number, hint: string): Problem {
  const r = solve(s, thetaDeg, omega);
  return { diagram:plan(r), id, kind: 'practice', prompt, given, hint, fields: FIELDS(s, thetaDeg, omega, false),
    slip: 'Split the pin velocity into two parts at right angles, along the slot and across it. Only the part across turns the lever.',
    explanation: `The model gives ${f(r.pin, 2)} m/s at the pin, ${f(Math.abs(r.across), 2)} m/s across the slot, ω_L = ${f(r.wl, 2)} rad/s and a ram speed of ${f(r.ram, 2)} m/s.` };
}

const W1 = worked('K03-W1', 'A shaper is driven by a crank and a slotted lever. Find the speeds along and across the slot, the lever\'s turning speed, the ram\'s speed and the rod\'s turning speed.',
  ['Station shaper: pivot distance 200 mm, crank 100 mm, rod pin P 180 mm from the lever pivot, rod 270 mm', layout(180), `Crank angle 120°, ${DATUM}`, 'Crank speed 30 rev/min, anticlockwise'], PRESET, 120, 30 * RPM, 30);
const W2 = worked('K03-W2', 'The same method on a different shaper. Find the same quantities.',
  ['Pivot distance 240 mm, crank 90 mm, rod pin P 300 mm from the lever pivot, rod 400 mm', layout(300), `Crank angle 45°, ${DATUM}`, 'Crank speed 40 rev/min, anticlockwise'], shaper(240, 90, 300, 400), 45, 40 * RPM, 40);
const P1 = practice('K03-P1', 'Find the speeds along and across the slot, the lever\'s turning speed and the ram\'s speed.', ['Pivot distance 260 mm, crank 110 mm, rod pin P 280 mm from the lever pivot, rod 400 mm', layout(280), `Crank angle 230°, ${DATUM}`, 'Crank speed 4 rad/s, anticlockwise'], shaper(260, 110, 280, 400), 230, 4,
  'Start with the pin\'s speed r × ω. Split it along and across the slot.');
const P2 = practice('K03-P2', 'Find the speeds along and across the slot, the lever\'s turning speed and the ram\'s speed.', ['Pivot distance 160 mm, crank 60 mm, rod pin P 220 mm from the lever pivot, rod 320 mm', layout(220), `Crank angle 315°, ${DATUM}`, 'Crank speed 60 rev/min, anticlockwise'], shaper(160, 60, 220, 320), 315, 60 * RPM,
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
    [{ ...choice('order', 'The order', ORDERS, 0), slips: ['',
      'Here (c) comes before (d). The lever turns only because of the part across the slot, so split first.',
      'You cannot split the crank pin\'s arrow before you have drawn it.',
      'The ram\'s arrow is built on the arrow of the rod pin P, so find P first.'] }],
    'If (c) comes before (d): the lever turns only because of the part across the slot, so split first.', 'First the pin, then its two parts, then the rod pin P, then the ram.'),
  item('K03-T2', 'LO1', 'You know the crank pin\'s velocity, the slot\'s direction and the lever pivot. Which point can you do next?',
    [{ ...choice('next', 'The next point', ['The ram.', 'The rod pin P.', 'The middle of the rod.'], 1),
      slips: ['The rod carries the motion to the ram, and it starts at the rod pin P. Find P first.', '', 'A point in the middle of the rod needs the velocities at both ends of the rod.'] }],
    'The ram needs the rod pin P first. The middle of the rod needs both ends of the rod.', 'The rod pin P: it moves at right angles to the lever, and its size follows from the lever\'s turning.'),
  item('K03-T3', 'LO2', `Shaper drive with pivot distance 220 mm and crank 80 mm. ${PIVOTS} The crank is at 50°, ${DATUM}. It turns at 40 rev/min anticlockwise. Split the velocity of the crank pin along and across the slot, and give the turning speed of the lever.`,
    [num('pin', 'Speed of the crank pin', 'm/s', T3.pin, 3, { tol: 0.05 }), num('along', 'Speed along the slot', 'm/s', Math.abs(T3.along), 3, { tol: 0.05 }), alongDir(T3.along),
      num('across', 'Speed across the slot', 'm/s', Math.abs(T3.across), 3, { tol: 0.05 }), num('wl', 'Turning speed of the lever' + SIGNED, 'rad/s', T3.wl, 2, { tol: 0.05, slip: LEVER_SLIP })],
    'If the two parts do not make the pin\'s speed: they are at right angles, so check with Pythagoras.', `The pin moves at ${f(T3.pin, 3)} m/s: ${f(Math.abs(T3.along), 3)} along the slot, away from the pivot, and ${f(Math.abs(T3.across), 3)} across. The lever turns at ${f(T3.wl, 2)} rad/s.`),
  item('K03-T4', 'LO2', `Shaper drive with pivot distance 180 mm and crank 90 mm. ${PIVOTS} The crank is at 250°, ${DATUM}. It turns at 3 rad/s anticlockwise. Split the velocity of the crank pin along and across the slot, and give the turning speed of the lever.`,
    [num('pin', 'Speed of the crank pin', 'm/s', T4.pin, 3, { tol: 0.05 }), num('along', 'Speed along the slot', 'm/s', Math.abs(T4.along), 3, { tol: 0.05 }), alongDir(T4.along),
      num('across', 'Speed across the slot', 'm/s', Math.abs(T4.across), 3, { tol: 0.05 }), num('wl', 'Turning speed of the lever' + SIGNED, 'rad/s', T4.wl, 2, { tol: 0.05, slip: LEVER_SLIP })],
    'The two parts are at right angles, so together they must make the pin\'s speed by Pythagoras. Measure the slot direction from the lever pivot to the pin.', `The pin moves at ${f(T4.pin, 3)} m/s: ${f(Math.abs(T4.along), 3)} along the slot, toward the pivot, and ${f(Math.abs(T4.across), 3)} across. The lever turns at ${f(T4.wl, 2)} rad/s, ${sense(T4.wl)}.`),
  item('K03-T5', 'LO3', `Shaper drive with pivot distance 240 mm and crank 80 mm, turning at 40 rev/min. ${PIVOTS} The lever is upright twice in a turn: at mid-cut the crank pin is at the top of its circle, at mid-return at the bottom. Find the size of the lever's turning speed at each, and how many times faster it turns on the return.`,
    [num('cut', 'Size of the lever\'s turning speed at mid-cut (no sign)', 'rad/s', T5.cut, 2, { slip: 'At mid-cut the pin is farthest from the lever pivot: divide ω r by d + r.' }), num('back', 'Size of the lever\'s turning speed at mid-return (no sign)', 'rad/s', T5.back, 2, { slip: 'At mid-return the pin is nearest to the lever pivot: divide ω r by d − r. Give the size only.' }), num('ratio', 'Return speed divided by cut speed', '', T5.back / T5.cut, 2)],
    'If the ratio is 1: the pin is farther from the pivot at mid-cut, so the same crank speed turns the lever more slowly there.', `At mid-cut ω_L = ω r / (d + r) = ${f(T5.cut, 2)} rad/s. At mid-return ω_L = ω r / (d − r) = ${f(T5.back, 2)} rad/s, the other way round. The ratio is (d + r) / (d − r) = ${f(T5.back / T5.cut, 2)}.`),
  item('K03-T6', 'LO3', 'Shaper with pivot distance 250 mm, crank 100 mm, rod pin P 240 mm from the lever pivot and rod 360 mm, at 30 rev/min. The graph shows the ram velocity through one turn: negative on the cut, positive on the return. From it, find the greatest ram speed on the cut and on the return, and how many times faster the return is.',
    [num('cut', 'Greatest speed on the cut (no sign)', 'm/s', peaks.cut.speed, 3, { slip: 'Read the lowest point of the graph and leave out the minus sign.' }), num('back', 'Greatest speed on the return', 'm/s', peaks.back.speed, 3, { slip: 'Read the highest point of the graph.' }), num('ratio', 'Return divided by cut', '', peaks.back.speed / peaks.cut.speed, 2)],
    'The ratio of the times is not the ratio of the top speeds. Use the speeds.', `The greatest speeds are ${f(peaks.cut.speed, 3)} m/s on the cut and ${f(peaks.back.speed, 3)} m/s on the return, at 90° and 270°. The return is ${f(peaks.back.speed / peaks.cut.speed, 2)} times as fast, which is (d + r) / (d − r).`)
];
const drawings: Record<string,ReturnType<typeof diagram>> = {
  'K03-T3': splitPlan(T3),
  'K03-T4': splitPlan(T4)
};
export const items:readonly Problem[]=questions.map(p=>p.id==='K03-T6'?{...p,velocityTrace:trace}:drawings[p.id]?{...p,diagram:drawings[p.id]!}:p);
export const ASSESSMENT_NOTE='You may draw on paper or calculate first. For items with a board, check each vector by dragging or typing. Both parts count toward completion.';

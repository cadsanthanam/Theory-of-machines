import { diagram } from '../../src/shared/learning/drawing';
// K01 written sections: Solved problems (K01-W1, W2, P1, P2) and Assessment items (K01-T1 to T8) of the topic SSOT, sections 3.3 and 3.4.
// Every number the learner is marked against is computed here from the K01 velocity model (model.ts); none is typed in. The steps of "By the equations"
// are worked from the printed figures of the step before, so a learner who copies them gets every printed result; the last two equal the model's.
// tests/content.test.ts compares the marked values with those printed in the SSOT, which were computed by the independent reference script.
// Sense: anticlockwise is positive (KV6). Wording is draft [New] and has had no faculty review.
import { velocitiesAt } from './model';
import type { Problem } from '../../src/shared/learning/types';
import { DEG, RPM, choice, f, item, num } from '../../src/shared/learning/authoring';

type Rig = readonly [number, number, number, number];
const motionCases = new Map<string,{rig:Rig;thetaDeg:number;omega2:number}>();
export function motionFor(id:string) { return motionCases.get(id); }

const SIGNED = ' (anticlockwise positive)';
const sense = (w: number): string => (w >= 0 ? 'anticlockwise' : 'clockwise');
/** A number as printed (true minus sign), and the value that print stands for: the next step uses the printed one. */
const t = (x: number, d: number): string => f(x, d).replace('-', '\u2212');
/** A choice whose wrong options each say what they get wrong. */
const pick = (id: string, label: string, options: readonly string[], answer: number, slips: readonly string[]) => ({ ...choice(id, label, options, answer), slips });
const cut = (x: number, d: number): number => Number(f(x, d));
const FROM = 'measured anticlockwise from the frame line O2O4';
const OPEN = 'open assembly (B above the frame line)';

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
/** The worked solution by components, one printed line at a time. It holds for a crank between 0 and 90 degrees with B to the left of O4, which both worked examples are. */
function equations(rig: Rig, thetaDeg: number, omega2: number): string[] {
  const [a, b, c, g] = rig, w = cut(omega2, 3), sin = (d: number) => Math.sin(d * DEG), cos = (d: number) => Math.cos(d * DEG);
  const vA = cut((w * a) / 1000, 4), dir = thetaDeg + 90, ax = cut(vA * cos(dir), 4), ay = cut(vA * sin(dir), 4);
  const Ax = cut(a * cos(thetaDeg), 2), Ay = cut(a * sin(thetaDeg), 2), diag = cut(Math.hypot(g - Ax, Ay), 2), down = cut(Math.atan(Ay / (g - Ax)) / DEG, 2);
  const cosA = cut((b * b + diag * diag - c * c) / (2 * b * diag), 4), atA = cut(Math.acos(cosA) / DEG, 2), th3 = cut(atA - down, 2);
  const By = cut(b * sin(th3) + Ay, 2), th4 = cut(180 - Math.asin(By / c) / DEG, 2);
  const u = cut(-(ax * cos(th4) + ay * sin(th4)) / sin(th4 - th3), 4), vB = cut((-ax + u * sin(th3)) / sin(th4), 4);
  return [
    `The crank pin has v_A = ω2 × O2A = ${t(w, 3)} × ${f(a / 1000, 3)} = ${t(vA, 4)} m/s. It is at right angles to the crank.`,
    `So v_A points at ${thetaDeg}° + 90° = ${dir}°. Its parts are ${t(vA, 4)} cos ${dir}° = ${t(ax, 4)} along x and ${t(vA, 4)} sin ${dir}° = ${t(ay, 4)} along y.`,
    `Now find the link angles. In mm from O2, A is at (${a} cos ${thetaDeg}°, ${a} sin ${thetaDeg}°) = (${t(Ax, 2)}, ${t(Ay, 2)}).`,
    `The line from A to O4 is √((${g} − ${t(Ax, 2)})² + ${t(Ay, 2)}²) = ${t(diag, 2)} mm long. It slopes down at tan⁻¹(${t(Ay, 2)} / (${g} − ${t(Ax, 2)})) = ${t(down, 2)}°.`,
    `The cosine rule in triangle ABO4 gives the angle at A. Its cosine is (${b}² + ${t(diag, 2)}² − ${c}²) / (2 × ${b} × ${t(diag, 2)}) = ${t(cosA, 4)}.`,
    `So the angle at A is cos⁻¹(${t(cosA, 4)}) = ${t(atA, 2)}°. The coupler points at ${t(atA, 2)}° − ${t(down, 2)}° = ${t(th3, 2)}°.`,
    `B is ${b} sin ${t(th3, 2)}° + ${t(Ay, 2)} = ${t(By, 2)} mm above the frame line, left of O4. The rocker points at 180° − sin⁻¹(${t(By, 2)} / ${c}) = ${t(th4, 2)}°.`,
    'v_BA (the velocity of B relative to A) is at right angles to AB. v_B is at right angles to O4B, and v_A + v_BA = v_B.',
    `Along x: ${t(ax, 4)} − v_BA sin ${t(th3, 2)}° = −v_B sin ${t(th4, 2)}°. Along y: ${t(ay, 4)} + v_BA cos ${t(th3, 2)}° = v_B cos ${t(th4, 2)}°.`,
    `To remove v_B, multiply the x equation by cos ${t(th4, 2)}° and the y equation by sin ${t(th4, 2)}°. Then add them.`,
    `v_BA = −(${t(ax, 4)} cos ${t(th4, 2)}° + ${t(ay, 4)} sin ${t(th4, 2)}°) / sin(${t(th4, 2)}° − ${t(th3, 2)}°) = ${t(u, 4)} m/s.`,
    `The x equation then gives v_B = (${t(-ax, 4)} ${u < 0 ? '−' : '+'} ${t(Math.abs(u), 4)} sin ${t(th3, 2)}°) / sin ${t(th4, 2)}° = ${t(vB, 4)} m/s.`,
    `ω3 = v_BA / AB = ${t(u, 4)} / ${f(b / 1000, 3)} = ${t(u / (b / 1000), 2)} rad/s, ${sense(u)}. A minus sign means clockwise.`,
    `ω4 = v_B / O4B = ${t(vB, 4)} / ${f(c / 1000, 3)} = ${t(vB / (c / 1000), 2)} rad/s, ${sense(vB)}.`
  ];
}
const FIELDS = (s: ReturnType<typeof solve>, relativeDecimals = 2): Problem['fields'] => [
  num('vA', 'Speed of the crank pin A', 'm/s', s.vA, 2, { slip: 'Multiply the crank length in metres by the crank speed in rad/s.' }),
  num('vB', 'Speed of the rocker end B', 'm/s', s.vB, 2, { slip: 'B moves at right angles to the rocker, not to the crank. Close the triangle with that direction.' }),
  num('vBA', 'Speed of B relative to A', 'm/s', s.vBA, relativeDecimals, { slip: 'This is the length of the side ab. Subtracting the two speeds is not enough, because their directions differ.' }),
  num('w3', 'Turning speed of the coupler' + SIGNED, 'rad/s', s.omega3, 2, { slip: 'Divide the speed of B relative to A by the coupler length AB. Then see which way B swings round A.' }),
  num('w4', 'Turning speed of the rocker' + SIGNED, 'rad/s', s.omega4, 2, { slip: 'Divide the speed of B by the rocker length O4B. Then see which way B swings round O4.' })];
function worked(id: string, prompt: string, given: string[], rig: Rig, thetaDeg: number, omega2: number, rpm: number | null): Problem {
  motionCases.set(id,{rig,thetaDeg,omega2});
  const s = solve(rig, thetaDeg, omega2), [a, b, c, g] = rig, m = (mm: number) => f(mm / 1000, 3);
  const speed = rpm === null ? [] : [`Change the speed first: ω2 = ${rpm} × 2π / 60 = ${f(omega2, 3)} rad/s.`];
  return { diagram:plan(s), id, kind: 'worked', prompt, given, slip: '', explanation: '',
    fields: FIELDS(s),
    methods: [
      { name: 'By construction', steps: [
        ...speed,
        `Draw the linkage to scale first. Draw O2O4 = ${g} mm across the page, then the crank, ${a} mm long, at ${thetaDeg}°.`,
        `Find B with two arcs: ${b} mm from A and ${c} mm from O4. Take the crossing above the frame line.`,
        'Choose a velocity scale, for example 1 cm for 0.05 m/s. Mark a start point o, called the pole.',
        `From o draw oa at right angles to the crank, ${f(s.vA, 3)} m/s long, in the sense the crank turns.`,
        'v_BA is the velocity of B relative to A. The coupler cannot stretch, so from a draw a line at right angles to AB.',
        'The rocker gives the direction of v_B: from o draw a line at right angles to O4B.',
        `The two lines cross at b. Then ab is v_BA and ob is v_B: ${f(s.vBA, 4)} and ${f(s.vB, 4)} m/s.`,
        `Divide each speed by its link length: the coupler turns at ${f(s.vBA, 4)} / ${m(b)} = ${f(Math.abs(s.omega3), 2)} rad/s. The rocker turns at ${f(s.vB, 4)} / ${m(c)} = ${f(Math.abs(s.omega4), 2)} rad/s.`,
        `The arrow ab shows B swinging ${sense(s.omega3)} round A. The arrow ob shows B swinging ${sense(s.omega4)} round O4.`] },
      { name: 'By the equations', steps: [...speed, ...equations(rig, thetaDeg, omega2)] }
    ] };
}

function practice(id: string, prompt: string, given: string[], rig: Rig, thetaDeg: number, omega2: number, hint: string, relativeDecimals = 2): Problem {
  motionCases.set(id,{rig,thetaDeg,omega2});
  const s = solve(rig, thetaDeg, omega2);
  return { diagram:plan(s), id, kind: 'practice', prompt, given, hint, fields: FIELDS(s, relativeDecimals),
    slip: 'Check the speed in rad/s first. Then check that v_BA is at right angles to AB, and v_B at right angles to the rocker.',
    explanation: id==='K01-P2'
      ? `From one pole, the tips are close. Speeds ${f(s.vA,4)} and ${f(s.vB,4)} m/s differ little and the arrows are only ${f(Math.acos((s.vA**2+s.vB**2-s.vBA**2)/(2*s.vA*s.vB))/DEG,2)}° apart. Their vector difference has length ${f(s.vBA,5)} m/s.`
      : `The model gives v_B = ${f(s.vB, 2)} m/s and ω4 = ${f(s.omega4, 2)} rad/s.` };
}

const W1 = worked('K01-W1', 'A four-bar linkage is driven by its crank. Find every velocity and both turning speeds at the instant given.',
  [`Four-bar rig: crank 30 mm, coupler 60 mm, rocker 70 mm, frame 80 mm, ${OPEN}`, `Crank angle 30°, ${FROM}`, 'Crank speed 120 rev/min, anticlockwise'], [30, 60, 70, 80], 30, 120 * RPM, 120);
const W2 = worked('K01-W2', 'The same method on a different four-bar. Find every velocity and both turning speeds.',
  [`Crank 50 mm, coupler 120 mm, rocker 100 mm, frame 150 mm, ${OPEN}`, `Crank angle 45°, ${FROM}`, 'Crank speed 8 rad/s, anticlockwise'], [50, 120, 100, 150], 45, 8, null);
const P1 = practice('K01-P1', 'Find every velocity and both turning speeds.', [`Crank 40 mm, coupler 110 mm, rocker 80 mm, frame 120 mm, ${OPEN}`, `Crank angle 70°, ${FROM}`, 'Crank speed 12 rad/s, anticlockwise'], [40, 110, 80, 120], 70, 12,
  'Start with v_A = ω2 × O2A, at right angles to the crank. Then use the two known directions at B.');
const P2 = practice('K01-P2', 'Find every velocity and both turning speeds. Give the speed of B relative to A to four decimals. Then compare the velocity arrows at A and B. Why is v_BA small?', [`Crank 60 mm, coupler 150 mm, rocker 90 mm, frame 160 mm, ${OPEN}`, `Crank angle 300°, ${FROM}`, 'Crank speed 90 rev/min, anticlockwise'], [60, 150, 90, 160], 300, 90 * RPM,
  'Change 90 rev/min to rad/s first (× 2π / 60). Draw both velocities from the same pole. The short arrow joining their tips is v_BA.', 4);
export const solved: readonly Problem[] = [W1, W2, P1, P2];

const RIG: Rig = [30, 60, 70, 80], RIG_TEXT = `Four-bar with crank 30 mm, coupler 60 mm, rocker 70 mm, frame 80 mm, ${OPEN}.`;
const t3 = solve([35, 90, 75, 100], 60, 10), t4 = solve([45, 110, 85, 120], 200, 6), t5given = solve(RIG, 120, 10), t5 = solve(RIG, 120, 15), T7_DEG = 30, t7 = velocitiesAt(RIG, T7_DEG * DEG, 10, 0.25), t8 = solve(RIG, 30, 10);
if (t7.status !== 'valid') throw new Error('K01 content: T7 pose');
const len = (p: readonly [number, number]) => Math.hypot(p[0], p[1]);
const T7 = { vA: len(t7.vA!), vB: len(t7.vB!), vP: len(t7.vP!) };
const T1v = (240 * RPM) * 0.045;
const STRETCH = 'This arrow would stretch or shorten the crank, which is rigid. The pin can only move at right angles to the crank.';
const questions: readonly Problem[] = [
  item('K01-T1', 'LO1', 'A crank 45 mm long turns at 240 rev/min. How fast does its pin move, and in which direction?',
    [num('v', 'Speed of the pin', 'm/s', T1v, 3), pick('dir', 'Direction of the pin\'s velocity', ['Along the crank, away from the pivot', 'Along the crank, toward the pivot', 'At right angles to the crank, in the sense of turning'], 2, [STRETCH, STRETCH, ''])],
    'If you got 10.8 or 240 × 0.045: change rev/min to rad/s first (× 2π / 60). The pin moves at right angles to the crank.', `ω2 = 25.13 rad/s, so v = 25.13 × 0.045 = ${f(T1v, 3)} m/s, at right angles to the crank.`),
  item('K01-T2', 'LO1', 'The crank O2A points at 120° and turns anticlockwise. Four arrows are drawn at A, pointing at 120°, 210°, 300° and 30°. Which is the velocity of A?',
    [pick('arrow', 'The velocity of A', ['The arrow at 120°', 'The arrow at 210°', 'The arrow at 300°', 'The arrow at 30°'], 1, ['The arrow along the crank would stretch it. A pin on a turning crank moves at right angles to the crank.', '', 'The arrow along the crank would shorten it. A pin on a turning crank moves at right angles to the crank.', 'This arrow is at right angles to the crank, but it fits a crank that turns clockwise.'])],
    'The velocity of a point on a turning link is at right angles to the link.', 'The velocity is 120° + 90° = 210°, at right angles to the crank in the sense of turning.'),
  item('K01-T3', 'LO2', `Four-bar with crank 35 mm, coupler 90 mm, rocker 75 mm, frame 100 mm, ${OPEN}. The crank is at 60°, ${FROM}. It turns at 10 rad/s anticlockwise. Draw the velocity triangle on paper, or work it out. Give v_A, v_B and the rocker's turning speed.`,
    [num('vA', 'v_A', 'm/s', t3.vA, 2, { slip: 'Multiply the crank length in metres by the crank speed in rad/s.' }), num('vB', 'v_B', 'm/s', t3.vB, 3, { tol: 0.05 }), num('w4', 'Turning speed of the rocker' + SIGNED, 'rad/s', t3.omega4, 2, { tol: 0.05, slip: 'Divide v_B by the rocker length, not by the coupler or the crank. Then see which way B swings round O4.' })],
    'If the triangle does not close, check that v_BA was drawn at right angles to AB and not along it.', `v_A = ${f(t3.vA, 2)} m/s, v_B = ${f(t3.vB, 4)} m/s, ω4 = ${f(t3.omega4, 2)} rad/s.`),
  item('K01-T4', 'LO2', `Four-bar with crank 45 mm, coupler 110 mm, rocker 85 mm, frame 120 mm, ${OPEN}. The crank is at 200°, ${FROM}. It turns at 6 rad/s anticlockwise. Find v_B and the coupler's turning speed.`,
    [num('vB', 'v_B', 'm/s', t4.vB, 4, { tol: 0.05 }), num('w3', 'Turning speed of the coupler' + SIGNED, 'rad/s', t4.omega3, 3, { tol: 0.05, slip: 'Divide v_BA, the third side of the triangle, by the coupler length AB. Do not use v_B or the rocker length.' })],
    'Which two directions are known at B? Then the third side of the triangle is v_BA.', `v_B = ${f(t4.vB, 4)} m/s, ω3 = ${f(t4.omega3, 3)} rad/s.`,
    { hint: 'At B, the rocker gives the direction of v_B and the coupler gives the direction of v_BA.' }),
  item('K01-T5', 'LO3', `${RIG_TEXT} With the crank at 120° and turning at 10 rad/s, v_B = ${f(t5given.vB, 3)} m/s and ω4 = ${f(t5given.omega4, 2)} rad/s. The crank now runs at 15 rad/s, the same way. Give v_B and ω4 at 120° without a drawing.`,
    [num('vB', 'v_B', 'm/s', t5.vB, 3), num('w4', 'ω4' + SIGNED, 'rad/s', t5.omega4, 2)],
    'Velocities are in proportion to the crank speed: 15 / 10 = 1.5.', `Each value is 1.5 times larger: v_B = ${f(t5.vB, 3)} m/s, ω4 = ${f(t5.omega4, 2)} rad/s.`),
  item('K01-T6', 'LO3', 'The crank speed is doubled. Which statement is true?',
    [pick('statement', 'The true statement', ['Every arrow doubles and the triangle keeps its shape.', 'Every arrow doubles and the triangle changes shape.', 'Only v_A doubles.', 'Nothing changes.'], 0, ['', 'The angles of the triangle come from the crank angle and the link lengths. The speed does not change them.', 'v_B and v_BA are the other two sides of the same triangle, so they grow with v_A.', 'The size of v_A is the crank length times the crank speed, so it must change.'])],
    'The angles of the triangle depend on the crank angle and the link lengths, not on the speed. v_B and v_BA follow v_A.', 'Every side of the triangle doubles, so its shape stays the same.'),
  item('K01-T7', 'LO4', `${RIG_TEXT} The crank is at ${T7_DEG}°, ${FROM}. It turns at 10 rad/s anticlockwise. Then v_A = ${f(T7.vA, 3)} m/s and v_B = ${f(T7.vB, 3)} m/s. A point P on the coupler is one quarter of the way from A to B. Draw or calculate the speed of P.`,
    [num('vP', 'Speed of P', 'm/s', T7.vP, 3, { tol: 0.05 })],
    'Do not average the two speeds: v_A and v_B point different ways. Mark P on the side ab of the triangle, one quarter of the way from a. Then the line from o to that mark is its velocity.', `v_P = v_A + 0.25 v_BA, added as arrows, so its speed is ${f(T7.vP, 3)} m/s. Averaging the two speeds would give ${f(0.75 * T7.vA + 0.25 * T7.vB, 3)} m/s, which is wrong.`),
  item('K01-T8', 'LO4', `${RIG_TEXT} The crank is at 30° and turns at 10 rad/s anticlockwise. The velocity triangle o, a, b is drawn. Mark the point m that gives the velocity of the midpoint of the coupler. Give its speed.`,
    [num('vM', 'Speed of the midpoint', 'm/s', t8.vP, 3, { tol: 0.05 })],
    'The image of the coupler is the line ab, not ob. Its midpoint gives the velocity. Do not average the two speeds.', `The midpoint of the coupler has the speed ${f(t8.vP, 3)} m/s.`)
];
const drawings: Record<string,ReturnType<typeof diagram>> = {
  'K01-T3': plan(t3),
  'K01-T4': plan(t4),
  'K01-T8': { ...diagram('m/s',['Coupler midpoint',t8.v.vP!,'']), segment:[t8.v.vA!,t8.v.vB!] }
};
export const items:readonly Problem[]=questions.map(p=>p.id==='K01-T2'?{...p,arrowAngles:[120,210,300,30]}:drawings[p.id]?{...p,diagram:drawings[p.id]!}:p);
export const ASSESSMENT_NOTE='You may draw on paper or calculate first. For items with a board, check each vector by dragging or typing. Both parts count toward completion.';

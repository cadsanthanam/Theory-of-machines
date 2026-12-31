// C03 written problems: four worked examples, five practice problems and eight questions, two for each objective.
// The wording is that of draft/content.md. Every number a learner reads or is marked against is computed here from model.ts (directly or
// through view.ts) from the given sizes. tests/content.test.ts compares each one with draft/fixtures.json, which the reference scripts write
// without the model.
// Nothing that asks the model about a problem runs when the lesson loads: each page works out its own problems when it is first shown.
import type { Advice, GearProblem } from '../../src/shared/gears/lesson';
import { choice, DEG, num } from '../../src/shared/learning/authoring';
import type { LawKey } from '../C02-follower-motion-laws/model';
import { flatFaceHeldOff, rollerTouch, toCam, toGround } from './model';
import type { Follower } from './model';
import { bottomDeg, camOf, fig, mm, peaksOf, plain, solutionOf, START, wrapDeg } from './view';
import type { Settings } from './view';

/** A problem with its hints in order. The shared cards show `hint`, which holds them all; a screen may show them one at a time. */
export interface ProfileProblem extends GearProblem { readonly hints?: readonly string[] }
const withHint = (p: ProfileProblem): ProfileProblem => (p.hints ? { ...p, hint: p.hints.join(' ') } : p);

const cam = (tip: Follower, baseMm: number, rollerMm: number, offsetMm: number, liftMm: number, riseDeg: number, topDeg: number, returnDeg: number, riseLaw: LawKey = 'simple-harmonic', returnLaw: LawKey = riseLaw): Settings =>
  ({ tip, baseMm, rollerMm, offsetMm, liftMm, riseDeg, topDeg, returnDeg, riseLaw, returnLaw, rpm: START.rpm });
/** Every cam used in the text. The test compares each with its fixture. */
export const CASES = {
  preset: START,
  P003: cam('roller', 25, 8, 8, 30, 150, 30, 120, 'uniform-acceleration', 'simple-harmonic'),
  P004: cam('knife-edge', 20, 10, 0, 25, 90, 90, 120, 'uniform-velocity', 'simple-harmonic'),
  P005: { ...START, offsetMm: 5 },
  P006: cam('flat-face', 35, 10, 0, 16, 100, 50, 110, 'cycloidal', 'simple-harmonic'),
  P007: cam('flat-face', 20, 10, 0, 25, 90, 30, 90),
  P008: cam('flat-face', 25, 10, 0, 12, 60, 60, 120, 'uniform-acceleration', 'simple-harmonic'),
  P101: cam('roller', 25, 10, 0, 24, 120, 60, 120),
  P102: { ...START, offsetMm: 8 },
  P103: cam('roller', 25, 12, 0, 18, 90, 60, 90),
  P104: cam('roller', 28, 12, 0, 18, 90, 60, 120),
  P105: cam('roller', 22, 8, 0, 15, 100, 40, 120, 'cycloidal', 'simple-harmonic'),
  P106: cam('roller', 22, 8, 6, 15, 100, 40, 120, 'cycloidal', 'simple-harmonic'),
  P107: cam('flat-face', 55, 10, 0, 22, 110, 50, 80, 'simple-harmonic', 'cycloidal'),
  P108: cam('flat-face', 25, 10, 0, 18, 120, 30, 60),
} as const;
export type CaseId = keyof typeof CASES;
/** The written problems whose cam opens in the Experiment (?case=). C03-P009 gives one position and a slope, not a whole motion, so it has none. */
export const LAB_CASES = ['P001', 'P002', 'P003', 'P004', 'P005', 'P006', 'P007', 'P008', 'P101', 'P102', 'P103', 'P104', 'P105', 'P106', 'P107', 'P108'] as const;
export type LabId = (typeof LAB_CASES)[number];
/** The first worked example is the preset cam; the second is the same motion with a flat face. */
export const labStart = (id: LabId): Settings => (id === 'P001' ? CASES.preset : id === 'P002' ? { ...CASES.preset, tip: 'flat-face' } : CASES[id]);
/** The one solved problem that starts from a position and a slope and not from a whole motion. */
export const P009 = { baseMm: 35, rollerMm: 10, camDeg: 40, sMm: 8, slopeMm: 20 } as const;

const preset = CASES.preset, flat: Settings = { ...preset, tip: 'flat-face' }, knife: Settings = { ...preset, tip: 'knife-edge' };
/** The model's prime circle radius in millimetres, without the noise of the change of unit. */
export const primeOf = (s: Settings): number => Number(mm(camOf(s).primeRadius).toFixed(9));
/** Displacement, slopes and places at one cam angle, in millimetres and degrees. */
export function at(s: Settings, thetaDeg: number, side: 'before' | 'after' = 'after') {
  const p = camOf(s).at(wrapDeg(thetaDeg) * DEG, side), ground = toGround(p.profilePoint, p.angle);
  return {
    s: mm(p.s), s1: mm(p.slope), s2: mm(p.slope2), trace: mm(p.pitchRadius), traceX: mm(p.pitchPoint[0]), traceY: mm(p.pitchPoint[1]), height: mm(p.tracePoint[1]),
    normal: mm(p.normalLength), touch: p.touchAngle / DEG, phi: p.pressureAngle / DEG, camX: mm(p.profilePoint[0]), camY: mm(p.profilePoint[1]), camR: mm(p.profileRadius), fixedX: mm(ground[0]), fixedY: mm(ground[1]),
    rho: p.flatRadius === undefined ? NaN : mm(p.flatRadius),
  };
}
const faceOf = (s: Settings) => solutionOf(s).data.flatFace!;
export function face(s: Settings) {
  const f = faceOf(s);
  return { right: mm(f.furthestRight.offset), left: mm(Math.abs(f.furthestLeft.offset)), width: mm(f.faceWidth), least: mm(f.leastRadius), leastAt: f.leastRadiusAt / DEG, rightAt: f.furthestRight.angle / DEG, leftAt: f.furthestLeft.angle / DEG, baseLimit: mm(f.flatFaceBaseLimit) };
}
export const turnsBack = (s: Settings) => solutionOf(s).data.profileVerdict.turnBackIntervals.map(([a, b]) => [a / DEG, b / DEG] as const);
export const dwell = (s: Settings) => { const d = solutionOf(s).data.dwellPressureAngles!; return { low: d.low / DEG, high: d.high / DEG }; };

// The answer rule: 1 percent of the value plus 0.02 mm for a length or 0.2° for a pressure angle; a cam angle within 0.5 degrees.
const len = (id: string, label: string, value: number) => num(id, label, 'mm', value, 2, { abs: 0.01 * Math.abs(value) + 0.02 });
const phi = (id: string, label: string, value: number) => num(id, label, '°', value, 1, { abs: 0.01 * Math.abs(value) + 0.2 });
const camAngle = (id: string, label: string, value: number) => num(id, label, '°', value, 1, { abs: 0.5 });
const wrong = (otherwise: string, ...slips: readonly (readonly [number, string])[]): Advice => ({ otherwise, slips: slips.map(([value, says]) => ({ value, says })) });
const m2 = (x: number) => fig(x, 2) + ' mm', f1 = (x: number) => fig(x, 1) + '°', f2 = (x: number) => fig(x, 2), list = (xs: readonly string[]) => xs.join(', ').replace(/, ([^,]*)$/, ' and $1');
const given = (s: Settings) => `lift ${s.liftMm} mm`;
const rise = (s: Settings) => `rise ${s.riseDeg}°`, wait = (deg: number) => `dwell ${deg}°`;

/** A value worked out the first time it is asked for, and kept. */
export function once<T>(make: () => T): () => T {
  let kept: { readonly value: T } | undefined;
  return () => (kept ??= { value: make() }).value;
}

/** The four curves of the question "Which curve is the cam?", in the order of their letters. */
export const FOUR_CURVES = ['path of the roller’s centre', 'curve touching every roller circle from inside', 'path of the centre moved in by the roller radius', 'circle of the base radius'] as const;

/** The worked examples and the practice problems, worked out when their page is first shown. */
export const solved = once((): readonly ProfileProblem[] => {
  const p1 = preset, p1a = at(p1, 30), p1d = [0, 30, 60, 90].map((t) => at(p1, t)), p1stations = Array.from({ length: 12 }, (_, i) => at(p1, 30 * i).trace), p1pk = peaksOf(p1), p1k = peaksOf({ ...knife, baseMm: p1.baseMm });
  const p1prime = primeOf(p1), p1normal = p1a.normal, p60 = at(p1, 60);
  const flat30 = face(flat), ft = [0, 30, 60, 90].map((t) => at(flat, t).s1), back = [210, 225, 240].map((t) => at(flat, t).s1);
  const rho = { r0: at(flat, 0).rho, r60: at(flat, 60).rho, r180: at(flat, 180).rho, r210: at(flat, 210).rho, r240: at(flat, 240).rho }, rhoS = at(flat, 0).s2;
  const p3 = CASES.P003, p3prime = primeOf(p3), p3d = at(p3, 0).height, p3a = at(p3, 60), p3b = at(p3, 240), p3pk = peaksOf(p3), p3w = dwell(p3), p3slip = at({ ...p3, offsetMm: -p3.offsetMm }, 240).phi;
  const p4 = CASES.P004, p4pk = peaksOf(p4), p4after = at(p4, 0, 'after').phi, p4_30 = at(p4, 30), p4_60 = at(p4, 60), p4end = at(p4, 90, 'before').phi;
  const p5 = CASES.P005, p5d = at(p5, 0).height, p5a = at(p5, 60), p5touch = toCam([p5.offsetMm, 0], 60 * DEG), p5pk = peaksOf(p5), p5w = dwell(p5), p5ten = peaksOf({ ...preset, offsetMm: 10 });
  const p6 = CASES.P006, p6f = face(p6), p6rad = (deg: number) => deg * DEG;
  const p7 = CASES.P007, p7a = at(p7, 0), p7end = at(p7, 90, 'before'), p7f = face(p7), p7back = turnsBack(p7), p7held = flatFaceHeldOff(camOf(p7)), p7bigger = face({ ...p7, baseMm: 26 });
  const p7u = p7back[0]![0] / p7.riseDeg, p7half = p7.liftMm / 2, p7amp = p7a.s2 - p7half;
  const p8 = CASES.P008, p8s2 = at(p8, 45).s2, p8rho = at(p8, 30, 'after'), p8late = at(p8, 60, 'before'), p8back = turnsBack(p8), p8f = face(p8);
  const q = P009, q9 = rollerTouch(q.baseMm / 1000, q.rollerMm / 1000, q.sMm / 1000, q.slopeMm / 1000), q9height = Number(mm(q9.height).toFixed(9));
  const q9x = mm(q9.contact[0]), q9y = mm(q9.contact[1]), q9r = mm(q9.contactRadius), q9cam = toCam([q9x, q9y], q.camDeg * DEG), q9normal = mm(q9.normalLength);

  return ([
    { id: 'C03-P001', kind: 'worked', prompt: 'A roller cam in line. Find the pitch curve and the cam at the stations, the pressure angle, and its largest value on each stroke (found by trying angles: in the Experiment, open More and use Change the cam).',
      given: [`Base circle ${p1.baseMm} mm, roller ${p1.rollerMm} mm, ${given(p1)}`, `${rise(p1)} simple harmonic, ${wait(p1.topDeg)}, return ${p1.returnDeg}° simple harmonic, ${wait(bottomDeg(p1))}`, 'The follower’s line passes through the cam centre'], figure: 'stations-empty',
      fields: [len('r0', 'Distance from the centre at 0°', p1d[0]!.trace), len('r30', 'Distance from the centre at 30°', p1d[1]!.trace), len('r60', 'Distance from the centre at 60°', p1d[2]!.trace), len('r90', 'Distance from the centre at 90°', p1d[3]!.trace),
        len('cam30', 'Cam distance from the centre at 30°', p1a.camR), phi('phi30', 'Pressure angle at 30°', p1a.phi), phi('phi60', 'Pressure angle at 60°', p60.phi),
        phi('risemax', 'Largest pressure angle on the rise (size)', p1pk.rise), camAngle('riseat', 'Cam angle of the largest on the rise', p1pk.riseAt), phi('fallmax', 'Largest pressure angle on the return (size)', p1pk.fall), camAngle('fallat', 'Cam angle of the largest on the return', p1pk.fallAt)],
      methods: [{ name: 'Solution', steps: [
        `Prime circle radius Rp = ${p1.baseMm} + ${p1.rollerMm} = ${p1prime} mm. In line, d = Rp = ${p1prime} mm.`,
        `At 30°, the rise is a quarter done: s = ${f2(p1a.s)} mm and s′ = ${f2(p1a.s1)} mm/rad.`,
        `Hold the cam. The station line is 30° clockwise from the start line. The trace point is ${p1prime} + ${f2(p1a.s)} = ${f2(p1a.trace)} mm along it: (${f2(p1a.traceX)}, ${f2(p1a.traceY)}) mm in the cam’s axes (axes drawn on the cam, which lie along the fixed ones, x to the right and y up, at the start).`,
        `Do every station the same way. Distances from the centre: ${list(p1stations.map(f2))} mm.`,
        `Pressure angle at 30°: tan φ = ${f2(p1a.s1)}/${f2(p1a.trace)}, so φ = ${f1(p1a.phi)}, the push leaning left. At 60°: tan φ = ${f2(p60.s1)}/${f2(p60.trace)}, φ = ${f1(p60.phi)}.`,
        `The touching point at 30°, first in the fixed axes. The trace point is straight above the centre at (0, ${f2(p1a.height)}) mm. The normal passes through (s′, 0) = (${f2(p1a.s1)}, 0), which is ${f2(p1normal)} mm away, so the unit step along the normal is (${fig(p1a.s1 / p1normal, 3)}, ${fig(-p1a.height / p1normal, 3)}). The touching point is ${p1.rollerMm} mm along it: (0, ${f2(p1a.height)}) + ${p1.rollerMm} × (${fig(p1a.s1 / p1normal, 3)}, ${fig(-p1a.height / p1normal, 3)}) = (${f2(p1a.fixedX)}, ${f2(p1a.fixedY)}) mm. To draw it on the held cam, which has turned 30° anticlockwise, turn the point 30° clockwise: (${f2(p1a.camX)}, ${f2(p1a.camY)}) mm in the cam’s axes. Either way it is ${f2(p1a.camR)} mm from the centre.`,
        `A check on a tempting shortcut: ${f2(p1a.trace)} − ${p1.rollerMm} = ${f2(p1a.trace - p1.rollerMm)} mm along the radius is not on the cam. The cam is ${f2(p1a.trace - p1a.camR)} mm inside the trace point measured from the centre.`,
        `Trying more angles, the largest pressure angle is ${f1(p1pk.rise)} at ${f1(p1pk.riseAt)} on the rise and ${f1(p1pk.fall)} at ${f1(p1pk.fallAt)} on the return.`,
        `A knife edge on the same base circle (Rp = ${p1.baseMm} mm) has its pitch curve as the cam; its angles grow to ${f1(p1k.rise)} and ${f1(p1k.fall)}, because the trace point is closer to the centre.`,
      ] }], slip: '', explanation: '' },
    { id: 'C03-P004', kind: 'practice', prompt: 'A knife edge and a sudden change of speed. Find the cam’s distance from the centre at 30° and 60°; the pressure angle just after 0°, at 30°, at 60° and just before 90°; and the largest pressure angle on the return with its cam angle (found by trying angles: in the Experiment, open More and use Change the cam).',
      given: [`Knife edge in line, base circle ${p4.baseMm} mm`, `${given(p4)}: ${rise(p4)} uniform velocity, ${wait(p4.topDeg)}, return ${p4.returnDeg}° simple harmonic, ${wait(bottomDeg(p4))}`],
      fields: [len('r30', 'Distance from the centre at 30°', p4_30.trace), len('r60', 'Distance from the centre at 60°', p4_60.trace), phi('after0', 'Pressure angle just after 0°', p4after), phi('phi30', 'Pressure angle at 30°', p4_30.phi),
        phi('phi60', 'Pressure angle at 60°', p4_60.phi), phi('before90', 'Pressure angle just before 90°', p4end), phi('fallmax', 'Largest on the return (size)', p4pk.fall), camAngle('fallat', 'Cam angle of the largest on the return', p4pk.fallAt)],
      advice: {
        r30: wrong('for a knife edge the distance is the base circle radius plus s.'), r60: wrong('for a knife edge the distance is the base circle radius plus s.'),
        after0: wrong('just after 0° the follower has the speed of the rise and is at the base circle.'), phi30: wrong('tan φ = s′/(Rp + s).'), phi60: wrong('tan φ = s′/(Rp + s).'),
        before90: wrong('use the distance of the trace point just before the rise ends.', [p4after, `just before 90° the follower is ${plain(p4.baseMm + p4.liftMm)} mm from the centre, so the angle is smaller.`]),
        fallmax: wrong('look for the largest size over the whole return.'), fallat: wrong('the angle of the return runs from the end of the wait to its own end.'),
      },
      hints: ['For a knife edge Rp = Rb.', 'On the rise s′ = h/β everywhere.', 'At 0° and 90° the speed changes suddenly: give the value on each side.'],
      methods: [{ name: 'Solution', steps: [
        `Distances from the centre are ${p4.baseMm} + s.`,
        `s′ = ${p4.liftMm}/(π/2) = ${f2(p4_30.s1)} mm/rad on the rise.`,
        `φ: at 0° it jumps from 0° (waiting) to tan φ = ${f2(p4_30.s1)}/${p4.baseMm}, ${f1(p4after)}; at 30°, ${f2(p4_30.s1)}/${f2(p4_30.trace)}, ${f1(p4_30.phi)}; at 60°, ${f1(p4_60.phi)}; just before 90°, ${f2(p4_30.s1)}/${plain(p4.baseMm + p4.liftMm)}, ${f1(p4end)}, then 0°.`,
        `Largest on the return ${f1(p4pk.fall)} at ${f1(p4pk.fallAt)}, found by trying angles in the lab.`,
      ] }], slip: '', explanation: 'At uniform velocity the pressure angle jumps where the speed changes.' },
    { id: 'C03-P002', kind: 'worked', prompt: 'A flat face cam. Find where the face touches, the least width of face, and the radius of the cam outline.',
      given: ['The motion of worked example 1', `A flat face, base circle ${flat.baseMm} mm`],
      fields: [len('right', 'Furthest right of the follower’s line', flat30.right), len('left', 'Furthest left (size)', flat30.left), len('width', 'Least width of face', flat30.width),
        len('rho0', 'ρ at 0°', rho.r0), len('rho60', 'ρ at 60°', rho.r60), len('rholeast', 'Least ρ', flat30.least)],
      methods: [{ name: 'Solution', steps: [
        'The face is Rb + s above the centre and touches the cam s′ to the right of the follower’s line, because here the line passes through the cam centre (off centre it would be s′ − e).',
        `On the rise s′ is ${list(ft.map((x) => plain(x)))} mm/rad at 0°, 30°, 60° and 90°: the touching point moves up to ${f2(flat30.right)} mm to the right. On the return s′ = ${f2(back[0]!)} mm/rad at 210° and 240°, and ${f2(back[1]!)} at 225°: up to ${f2(flat30.left)} mm to the left.`,
        `Width at least ${f2(flat30.right)} + ${f2(flat30.left)} = ${f2(flat30.width)} mm.`,
        `Radius ρ = Rb + s + s″: at 0° ${flat.baseMm} + 0 + ${f2(rhoS)} = ${m2(rho.r0)}; at 60° ${flat.baseMm} + ${plain(p60.s)} + ${plain(at(flat, 60).s2)} = ${m2(rho.r60)}; just after 180° ${flat.baseMm} + ${flat.liftMm} − ${plain(-at(flat, 180).s2)} = ${m2(rho.r180)}; at 210° ${m2(rho.r210)}; at 240° ${m2(rho.r240)}.`,
        `The least is ${m2(flat30.least)}, above zero: the face can follow. With a base circle of ${plain(flat30.baseLimit)} mm the cam would come to a point; any smaller and the face could not follow.`,
      ] }], slip: '', explanation: '' },
    { id: 'C03-P006', kind: 'practice', prompt: 'Width of a flat face. Find how far the touching point moves to each side, the least width, and whether the face can follow.',
      given: [`Flat face on a stem whose line passes through the cam centre, base circle ${p6.baseMm} mm`, `${given(p6)}: ${rise(p6)} cycloidal, ${wait(p6.topDeg)}, return ${p6.returnDeg}° simple harmonic, ${wait(bottomDeg(p6))}`],
      fields: [len('right', 'Furthest right of the follower’s line', p6f.right), len('left', 'Furthest left (size)', p6f.left), len('width', 'Least width of face', p6f.width), len('rholeast', 'Least ρ', p6f.least), choice('follow', 'Can the face follow?', ['Yes', 'No'], turnsBack(p6).length ? 1 : 0)],
      advice: {
        right: wrong('the furthest right is the largest s′, on the rise.'), left: wrong('the furthest left is the most negative s′, on the return.'),
        width: wrong('add the two sides.', [2 * p6f.right, `the face must reach ${f2(p6f.right)} mm one way and ${f2(p6f.left)} mm the other, not ${f2(p6f.right)} mm both ways.`]),
        rholeast: wrong('find the least value of Rb + s + s″ over the whole turn.'),
        follow: ['', 'check that Rb + s + s″ stays above zero all the way round.'],
      },
      hints: ['The line passes through the cam centre, so the touching point is s′ from it.', 'Cycloidal: largest s′ = 2h/β. Simple harmonic: (π/2)h/β.', 'Check that Rb + s + s″ stays above zero.'],
      methods: [{ name: 'Solution', steps: [
        `Right: 2 × ${p6.liftMm}/${fig(p6rad(p6.riseDeg), 3)} = ${m2(p6f.right)}, at ${plain(p6f.rightAt, 0)}°.`,
        `Left: (π/2) × ${p6.liftMm}/${fig(p6rad(p6.returnDeg), 3)} = ${m2(p6f.left)}, at ${plain(p6f.leftAt, 0)}°.`,
        `Width ${m2(p6f.width)}.`,
        `The least Rb + s + s″ is ${m2(p6f.least)} at ${f1(p6f.leastAt)}: the face follows.`,
      ] }], slip: '', explanation: 'The face reaches further on the side of the quicker or sharper stroke.' },
    { id: 'C03-P005', kind: 'worked', prompt: 'Moving the follower’s line. Find the trace point at 60° and the pressure angles.',
      given: [`The preset motion, a roller of ${p5.rollerMm} mm on a base circle of ${p5.baseMm} mm`, `The follower’s line ${p5.offsetMm} mm to the right`],
      fields: [len('d', 'Start height d', p5d), len('r60', 'Trace point from the centre at 60°', p5a.trace), phi('phi60', 'Pressure angle at 60° (with its sign)', p5a.phi), phi('low', 'Pressure angle on the low dwell (with its sign)', p5w.low),
        phi('risemax', 'Largest on the rise (size)', p5pk.rise), phi('fallmax', 'Largest on the return (size)', p5pk.fall)],
      methods: [{ name: 'Solution', steps: [
        `Rp = ${p1prime} mm, d = √(${p1prime}² − ${p5.offsetMm}²) = ${m2(p5d)}.`,
        `Draw the offset circle, radius ${p5.offsetMm} mm. At the station for 60° the follower’s line touches it at (${f2(p5touch[0])}, ${f2(p5touch[1])}) mm.`,
        `Along that line the prime circle is ${m2(p5d)} on. Step off s = ${m2(p5a.s)} beyond it: ${f2(p5d + p5a.s)} mm along the line, ${f2(p5a.trace)} mm from the centre.`,
        `Pressure angle at 60°: tan φ = (${f2(p5a.s1)} − ${p5.offsetMm})/(${f2(p5d)} + ${f2(p5a.s)}), φ = ${f1(p5a.phi)}. The offset has lowered it from ${f1(p60.phi)}.`,
        `On the low dwell: tan φ = −${p5.offsetMm}/${f2(p5d)}, φ = ${f1(p5w.low)}: the push leans right even at rest.`,
        `Largest values: ${f1(p5pk.rise)} on the rise and ${f1(p5pk.fall)} on the return, against ${f1(p1pk.rise)} and ${f1(p1pk.fall)} in line. Moving the line 10 mm right helps the rise less than ${p5.offsetMm} mm does, ${f1(p5ten.rise)} at its very start, and the return grows to ${f1(p5ten.fall)}. These largest values are found by trying angles in the lab.`,
      ] }], slip: '', explanation: '' },
    { id: 'C03-P003', kind: 'practice', prompt: 'An offset roller. Find the prime radius and start height; the pressure angle at 60°, at 240° and in each wait; and the largest on each stroke (found by trying angles: in the Experiment, open More and use Change the cam). A pressure angle leaning left is positive.',
      given: [`Base circle ${p3.baseMm} mm, roller ${p3.rollerMm} mm, the follower’s line ${p3.offsetMm} mm to the right`, `${given(p3)}: ${rise(p3)} uniform acceleration and retardation, ${wait(p3.topDeg)}, return ${p3.returnDeg}° simple harmonic, ${wait(bottomDeg(p3))}`],
      fields: [len('prime', 'Prime circle radius', p3prime), len('d', 'Start height d', p3d), phi('phi60', 'Pressure angle at 60° (with its sign)', p3a.phi), phi('phi240', 'Pressure angle at 240° (with its sign)', p3b.phi),
        phi('low', 'Pressure angle on the low dwell (with its sign)', p3w.low), phi('high', 'Pressure angle on the high dwell (with its sign)', p3w.high),
        phi('risemax', 'Largest on the rise (size)', p3pk.rise), camAngle('riseat', 'Cam angle of the largest on the rise', p3pk.riseAt), phi('fallmax', 'Largest on the return (size)', p3pk.fall), camAngle('fallat', 'Cam angle of the largest on the return', p3pk.fallAt)],
      advice: {
        prime: wrong('the prime circle is the base circle plus the roller radius.'), d: wrong('d = √(Rp² − e²).'),
        phi60: wrong('tan φ = (s′ − e)/(d + s), with the values at 60°.'),
        phi240: wrong('tan φ = (s′ − e)/(d + s), with the values at 240°.', [p3slip, `on the return s′ is negative, so s′ − e is ${fig(p3b.s1 - p3.offsetMm, 1)}, not ${fig(p3b.s1 + p3.offsetMm, 1)}.`], [-p3slip, `on the return s′ is negative, so s′ − e is ${fig(p3b.s1 - p3.offsetMm, 1)}, not ${fig(p3b.s1 + p3.offsetMm, 1)}.`]),
        low: wrong('in a wait s′ is 0, so tan φ = −e/(d + s).', [0, 'with the line off centre the push leans even at rest.']),
        high: wrong('in a wait s′ is 0, so tan φ = −e/(d + s).'),
        risemax: wrong('look for the largest size over the whole rise, not at one station.'), riseat: wrong('on this rise the slope changes its trend half way.'),
        fallmax: wrong('look for the largest size over the whole return, not at one station.'), fallat: wrong('the angle of the return runs from the end of the wait to its own end.'),
      },
      hints: ['d = √(Rp² − e²).', `Step off along the line that touches the ${p3.offsetMm} mm circle.`, 'tan φ = (s′ − e)/(d + s).'],
      methods: [{ name: 'Solution', steps: [
        `Rp = ${p3prime} mm, d = √(${p3prime}² − ${p3.offsetMm}²) = ${m2(p3d)}.`,
        `At 60°, u = 60/${p3.riseDeg} = ${plain(60 / p3.riseDeg)}, in the first half of the rise: s = 2u²h = ${m2(p3a.s)} and s′ = 4uh/β = ${f2(p3a.s1)} mm/rad, with β = ${fig(p3.riseDeg * DEG, 3)} rad. tan φ = (${f2(p3a.s1)} − ${p3.offsetMm})/(${f2(p3d)} + ${f2(p3a.s)}), φ = ${f1(p3a.phi)}.`,
        `At 240°, half way down the return, u = (240 − ${p3.riseDeg + p3.topDeg})/${p3.returnDeg} = 0.5: s = h(1 + cos πu)/2 = ${m2(p3b.s)} and s′ = −(πh/(2β)) sin πu = ${f2(p3b.s1)} mm/rad, with β = ${fig(p3.returnDeg * DEG, 3)} rad. tan φ = (${f2(p3b.s1)} − ${p3.offsetMm})/${f2(p3d + p3b.s)}, φ = ${f1(p3b.phi)} (leans right).`,
        `Low dwell: tan φ = −${p3.offsetMm}/${f2(p3d)}, φ = ${f1(p3w.low)}. High dwell: tan φ = −${p3.offsetMm}/${f2(p3d + p3.liftMm)}, φ = ${f1(p3w.high)}.`,
        `Largest: ${f1(p3pk.rise)} at ${plain(p3pk.riseAt, 1)}° on the rise, half way, where s″ changes sign; ${f1(p3pk.fall)} at ${f1(p3pk.fallAt)} on the return, both found by trying angles in the lab.`,
        'The return angle is above 30°. Cam design constraints takes that up.',
      ] }], slip: '', explanation: 'With the line to the right the push leans right even while the follower waits.' },
    { id: 'C03-P007', kind: 'worked', prompt: 'Can a flat face follow? Find whether it can, and the smallest base circle that works.',
      given: [`Flat face, base circle ${p7.baseMm} mm`, `${given(p7)}: ${rise(p7)} simple harmonic, ${wait(p7.topDeg)}, return ${p7.returnDeg}° simple harmonic, ${wait(bottomDeg(p7))}`],
      fields: [len('leasts', 'Least s + s″', p7f.least - p7.baseMm), len('rhoend', 'ρ at the end of the rise', p7end.rho), camAngle('from', 'Turns back from (on the rise)', p7back[0]![0]), camAngle('to', 'Turns back to (on the rise)', p7back[0]![1]), len('limit', 'The base circle must exceed', p7f.baseLimit)],
      methods: [{ name: 'Solution', steps: [
        `On the rise s″ = ${plain(p7a.s2)} cos πu mm/rad², where u is the part of the rise done. So s + s″ = ${plain(p7half)} + ${plain(p7amp)} cos πu.`,
        `At the end of the rise (u = 1) it is ${fig(p7f.least - p7.baseMm, 0)} mm, and ρ = ${p7.baseMm} − ${fig(p7.baseMm - p7f.least, 0)} = ${fig(p7end.rho, 0)} mm.`,
        `It is below zero from where ${plain(p7half)} + ${plain(p7amp)} cos πu = −${p7.baseMm}, u = ${fig(p7u, 3)}: from ${f1(p7back[0]![0])} to ${plain(p7back[0]![1])}°. The return mirrors it: ${plain(p7back[1]![0])}° to ${f1(p7back[1]![1])}.`,
        `A flat face cannot follow this cam. Between ${plain(p7back[0]![0], 0)}° and ${plain(p7back[0]![1])}°, and between ${plain(p7back[1]![0])}° and ${plain(p7back[1]![1], 0)}°, the curve it needs turns back on itself. A face resting on that drawn curve is held off the intended motion from ${f1(p7held[0]!.from / DEG)} to ${f1(p7held[0]!.to / DEG)}, and again from ${f1(p7held[1]!.from / DEG)} to ${f1(p7held[1]!.to / DEG)}, by as much as ${m2(mm(p7held[0]!.largest))}, at ${f1(p7held[0]!.at / DEG)} and at ${f1(p7held[1]!.at / DEG)}. (From ${f1(p7held[0]!.from / DEG)} to 90° it rests on the point of the curve that it was drawn to touch at 90°, ${p7.baseMm + p7.liftMm} mm from the centre, so it is held off by ${p7.baseMm + p7.liftMm} sin θ − (${p7.baseMm} + ${p7.liftMm} sin² θ).)`,
        `The base circle must be larger than ${plain(p7f.baseLimit)} mm. With 26 mm the least radius is ${m2(p7bigger.least)} and the face follows.`,
      ] }], slip: '', explanation: '' },
    { id: 'C03-P008', kind: 'practice', prompt: 'A sharp motion on a flat face. Can a flat face follow? If not, where does the cam turn back, and how large must the base circle be?',
      given: [`Flat face, base circle ${p8.baseMm} mm`, `${given(p8)}: ${rise(p8)} uniform acceleration and retardation, ${wait(p8.topDeg)}, return ${p8.returnDeg}° simple harmonic, ${wait(bottomDeg(p8))}`],
      fields: [num('s2', 's″ in the second half of the rise', 'mm/rad²', p8s2, 2, { abs: 0.01 * Math.abs(p8s2) + 0.02 }), len('rho30', 'ρ just after 30°', p8rho.rho), camAngle('from', 'Turns back from', p8back[0]![0]), camAngle('to', 'Turns back to', p8back[0]![1]), len('limit', 'The base circle must exceed', p8f.baseLimit)],
      advice: {
        s2: wrong('for this law s″ has the size 4h/β², and in the second half it is negative.'), rho30: wrong('ρ = Rb + s + s″, with s″ of the second half.'),
        from: wrong('it is negative from the middle of the rise, where s″ changes sign.', [p8back[0]![1], 'it is negative from the middle of the rise, where s″ changes sign.']),
        to: wrong('ρ stays negative to the end of the rise.'), limit: wrong('the base circle must lift the least ρ above zero.'),
      },
      hints: ['For this law s″ = ±4h/β², the same size all the way.', 'In the second half of the rise s″ is negative.', 'Check just after 30° and just before 60°.'],
      methods: [{ name: 'Solution', steps: [
        `s″ = 4 × ${p8.liftMm}/(π/3)² = ${f2(-p8s2)} mm/rad² in size.`,
        `Second half: ρ = ${p8.baseMm} + s − ${f2(-p8s2)}. Just after 30° it is ${p8.baseMm} + ${plain(p8rho.s)} − ${f2(-p8s2)} = ${m2(p8rho.rho)}; just before 60° it is ${p8.baseMm} + ${plain(p8late.s)} − ${f2(-p8s2)} = ${m2(p8late.rho)}.`,
        `It is negative all through, so the cam turns back from ${plain(p8back[0]![0])}° to ${plain(p8back[0]![1])}°. The base circle must exceed ${f2(-p8s2)} − ${plain(p8rho.s)} = ${m2(p8f.baseLimit)}.`,
      ] }], slip: '', explanation: 'The turned-back part starts where the acceleration of the follower changes sign.' },
    { id: 'C03-P009', kind: 'practice', prompt: 'Finding the touching point. Find where the cam touches the roller: its place in the fixed axes (x to the right, y up, from the cam centre), its distance from the centre, and its place in the cam’s axes.',
      given: [`Roller follower on a line through the cam centre: base circle ${q.baseMm} mm, roller ${q.rollerMm} mm`, `The cam has turned ${q.camDeg}°; the follower is ${m2(q.sMm)} up and s′ = ${f2(q.slopeMm)} mm/rad`],
      fields: [len('height', 'Height of the trace point above the centre', q9height), len('x', 'Touching point, fixed axes, x', q9x), len('y', 'Touching point, fixed axes, y', q9y), len('r', 'Distance from the cam centre', q9r),
        len('camx', 'Touching point, cam’s axes, x', q9cam[0]), len('camy', 'Touching point, cam’s axes, y', q9cam[1])],
      advice: {
        height: wrong('the trace point is the prime radius plus s above the centre.'), x: wrong('step the roller radius from the trace point along the normal.'), y: wrong('step the roller radius from the trace point along the normal.'),
        r: wrong('measure from the centre to the touching point.', [q9height - q.rollerMm, `that is ${q.rollerMm} mm straight down the follower’s line; the roller touches the cam along the normal.`]),
        camx: wrong(`turn the point ${q.camDeg}° clockwise.`, [q9x, `that is in the fixed axes. The cam has turned ${q.camDeg}°, so turn the point ${q.camDeg}° clockwise.`]),
        camy: wrong(`turn the point ${q.camDeg}° clockwise.`),
      },
      hints: ['The normal at the trace point passes through the point s′ to the side of the cam centre.', `Step ${q.rollerMm} mm from the trace point along the normal, then turn the point back through the cam angle.`],
      methods: [{ name: 'Solution', steps: [
        `The trace point is at (0, ${q.baseMm} + ${q.rollerMm} + ${q.sMm}) = (0, ${q9height}) mm.`,
        `The normal passes through (${q.slopeMm}, 0). That point is √(${q.slopeMm}² + ${q9height}²) = ${m2(q9normal)} away, so the unit step along the normal is (${fig(q.slopeMm / q9normal, 3)}, ${fig(-q9height / q9normal, 3)}).`,
        `Touching point: (0, ${q9height}) + ${q.rollerMm} × (${fig(q.slopeMm / q9normal, 3)}, ${fig(-q9height / q9normal, 3)}) = (${f2(q9x)}, ${f2(q9y)}) mm, which is ${f2(q9r)} mm from the centre.`,
        `In the cam’s axes, turn it ${q.camDeg}° clockwise: x = ${f2(q9x)} cos ${q.camDeg}° + ${f2(q9y)} sin ${q.camDeg}° = ${m2(q9cam[0])}, y = −${f2(q9x)} sin ${q.camDeg}° + ${f2(q9y)} cos ${q.camDeg}° = ${m2(q9cam[1])}.`,
      ] }], slip: '', explanation: 'The roller touches the cam along the normal, not along the follower’s line.' },
  ] as readonly ProfileProblem[]).map(withHint);
});

/** The questions, worked out when the Assessment is first shown. */
export const items = once((): readonly ProfileProblem[] => {
  const a1 = CASES.P101, a1d = [60, 210, 270].map((t) => at(a1, t).trace), a1next = [90, 240, 300].map((t) => at(a1, t).trace);
  const a2 = CASES.P102, a2p = at(a2, 60), a2prime = primeOf(a2), a3 = CASES.P103, a4 = CASES.P104, a4p = at(a4, 45), a4prime = primeOf(a4);
  const a4off = a4p.touch;
  const a5 = CASES.P105, a5p = at(a5, 50), a5prime = primeOf(a5), a5b = at(a5, 25);
  // Using the base circle instead of the prime circle, or leaving the displacement out, give answers too close together to tell apart.
  const a5knife = at({ ...a5, tip: 'knife-edge' }, 50).phi;
  const a6 = CASES.P106, a6p = at(a6, 200), a6line = at({ ...a6, offsetMm: 0 }, 200).phi, a6other = at({ ...a6, offsetMm: -a6.offsetMm }, 200).phi, a6d = at(a6, 0).height, a6w = dwell(a6);
  const a6larger = peaksOf(a6).fall > peaksOf({ ...a6, offsetMm: 0 }).fall;
  const a7 = CASES.P107, a7f = face(a7), a7cyc = face({ ...a7, riseLaw: 'cycloidal' }).right, a7shm = face({ ...a7, returnLaw: 'simple-harmonic' }).left;
  const a8 = CASES.P108, a8after = at(a8, a8.riseDeg + a8.topDeg, 'after'), a8before = at(a8, a8.riseDeg + a8.topDeg, 'before'), a8back = turnsBack(a8);
  const prime5 = `Rp = ${a5prime} mm`;

  return ([
    { id: 'C03-P101', kind: 'item', lo: 'LO1', prompt: `A roller follower moves on a line through the cam centre: base circle ${a1.baseMm} mm, roller ${a1.rollerMm} mm. It rises ${a1.liftMm} mm with simple harmonic motion over ${a1.riseDeg}°, waits ${a1.topDeg}°, comes back over ${a1.returnDeg}° with simple harmonic motion and waits ${bottomDeg(a1)}°. The cam turns anticlockwise. Nine station points are drawn. Give the distance from the cam centre of the points at the stations for 60°, 210° and 270°.`,
      figure: 'stations-open',
      fields: [len('r60', 'At 60°, distance from the centre', a1d[0]!), len('r210', 'At 210°, distance from the centre', a1d[1]!), len('r270', 'At 270°, distance from the centre', a1d[2]!)],
      advice: Object.fromEntries(['r60', 'r210', 'r270'].map((id, i) => [id, wrong('the distance from the centre is the prime radius plus the displacement at that station.',
        [a1d[i]! - a1.rollerMm, `measure from the prime circle, ${a1.baseMm + a1.rollerMm} mm, not the base circle.`], [a1next[i]!, 'read the displacement at this station’s angle.'])])),
      hints: ['Step the stations off clockwise, against the turning.', 'The distance from the centre is the prime radius plus the displacement at that station.'],
      slip: '', explanation: 'Each point is the prime radius plus the displacement away from the centre, on its own station line.' },
    { id: 'C03-P102', kind: 'item', lo: 'LO1', prompt: `A roller follower is ${a2.offsetMm} mm to the right of the cam centre: base circle ${a2.baseMm} mm, roller ${a2.rollerMm} mm. At 60° the displacement is ${m2(a2p.s)}. How high above the cam centre is the roller’s centre, and how far is it from the cam centre?`,
      fields: [len('height', '(a) Height above the cam centre', a2p.height), len('distance', '(b) Distance from the cam centre', a2p.trace)],
      advice: {
        height: wrong('with an offset the start height is √(Rp² − e²), not Rp.', [a2prime + a2p.s, 'that ignores the offset: the follower’s line meets the prime circle lower down.']),
        distance: wrong('use Pythagoras with the height and e.', [Math.hypot(a2prime + a2p.s, a2.offsetMm), `start from √(${a2prime}² − ${a2.offsetMm}²) = ${f2(at(a2, 0).height)}, not ${a2prime}.`]),
      },
      hints: ['With an offset the start height is √(Rp² − e²), not Rp.', 'Then add s, and use Pythagoras with e.'],
      slip: '', explanation: 'The height is d + s, and the distance from the centre adds the offset at right angles.' },
    { id: 'C03-P103', kind: 'item', lo: 'LO2', prompt: `Four curves are drawn for one motion (roller, base circle ${a3.baseMm} mm, roller ${a3.rollerMm} mm, lift ${a3.liftMm} mm; rise ${a3.riseDeg}° simple harmonic, wait ${a3.topDeg}°, return ${a3.returnDeg}° simple harmonic, wait ${bottomDeg(a3)}°): A, the path of the roller’s centre; B, a curve that touches every roller circle from inside; C, curve A moved ${a3.rollerMm} mm straight in toward the centre at every point; D, a circle of ${a3.baseMm} mm. Which is the cam for this roller, and which would be the cam for a knife edge whose tip follows curve A?`,
      figure: 'four-curves',
      fields: [choice('roller', '(a) The cam for the roller', ['A', 'B', 'C', 'D'], 1), choice('knife', '(b) The cam for the knife edge', ['A', 'B', 'C', 'D'], 0)],
      advice: {
        roller: ['that is the path of the roller’s centre; the cam lies inside it, where it touches the roller circles.', '', 'moving straight in toward the centre is not along the normal; on the rise and return the two differ.', 'that is the base circle; the cam only meets it in the low wait.'],
        knife: ['', 'a knife edge’s tip is the trace point itself, so it follows curve A.', 'a knife edge has no roller radius to take off: its tip is the trace point itself.', 'that is the base circle; the follower would not move at all on it.'],
      },
      hints: ['The roller touches the cam along the line at right angles to the path, not along the radius.', 'A knife edge’s tip is the trace point itself.'],
      slip: '', explanation: 'The roller cam touches every roller circle from inside; the knife edge’s cam is the path of its tip.' },
    { id: 'C03-P104', kind: 'item', lo: 'LO2', prompt: `Roller follower on a line through the centre: base circle ${a4.baseMm} mm, roller ${a4.rollerMm} mm. At 45° the follower is ${m2(a4p.s)} up and s′ = ${f2(a4p.s1)} mm/rad. How far from the cam centre is the point where the cam touches the roller, and is that point on the station line?`,
      fields: [len('distance', '(a) Distance from the cam centre', a4p.camR), choice('line', '(b) Is the point on the station line?', ['Yes', 'No'], Math.abs(a4off) < 1e-6 ? 0 : 1)],
      advice: {
        distance: wrong('move the roller radius along the normal, then measure from the centre.', [a4p.trace - a4.rollerMm, `that is ${a4.rollerMm} mm straight in along the radius; the touching point is along the normal.`]),
        line: [`the normal leans by the pressure angle, so the touching point is ${f1(a4off)} off the station line.`, ''],
      },
      hints: [`The normal at the roller’s centre leans by the pressure angle, here tan φ = ${plain(a4p.s1)}/${plain(a4prime + a4p.s)}.`, `Move ${a4.rollerMm} mm along the normal, then measure from the centre.`],
      slip: '', explanation: 'The touching point is off the station line wherever the pressure angle is not zero.' },
    { id: 'C03-P105', kind: 'item', lo: 'LO3', prompt: `Roller follower on a line through the centre: base circle ${a5.baseMm} mm, roller ${a5.rollerMm} mm. Cycloidal rise of ${a5.liftMm} mm over ${a5.riseDeg}°. Find the pressure angle at 50° and at 25°.`,
      fields: [phi('at50', '(a) At 50°', a5p.phi), phi('at25', '(b) At 25°', a5b.phi)],
      advice: {
        at50: wrong(`tan φ = s′/(Rp + s), ${prime5}.`, [a5knife, `the distance is the prime radius, ${a5prime} mm, plus the displacement, ${plain(a5p.s)} mm: not the base circle, and not the prime radius alone.`], [Math.atan((a5p.s1 * DEG) / (a5prime + a5p.s)) / DEG, 'put the stroke angle in radians before dividing.']),
        at25: wrong(`tan φ = s′/(Rp + s), ${prime5}.`),
      },
      hints: ['s′ = (h/β)(1 − cos 2πu), with β in radians.', `tan φ = s′/(Rp + s), ${prime5}.`],
      slip: '', explanation: 'The slope and the distance both change along the rise, so the angle does too.' },
    { id: 'C03-P106', kind: 'item', lo: 'LO3', prompt: `Roller follower: base circle ${a6.baseMm} mm, roller ${a6.rollerMm} mm. It rises ${a6.liftMm} mm with cycloidal motion over ${a6.riseDeg}°, waits ${a6.topDeg}°, comes back with simple harmonic motion over ${a6.returnDeg}° and waits ${bottomDeg(a6)}°. The follower’s line is ${a6.offsetMm} mm to the right of the cam centre. Give the size of the pressure angle at 200°, half way down, and in the low wait, and say what this line does to the return’s pressure angle compared with a line through the cam centre.`,
      fields: [phi('at200', '(a) Size of the pressure angle at 200°', Math.abs(a6p.phi)), phi('low', '(b) Size of the pressure angle in the low wait', Math.abs(a6w.low)), choice('effect', '(c) The return’s pressure angle is', ['Larger', 'Smaller', 'No different'], a6larger ? 0 : 1)],
      advice: {
        at200: wrong('tan φ = (s′ − e)/(d + s), with the values at 200°.', [Math.abs(a6line), 'that is the value with the line through the centre; the offset changes it.'], [Math.abs(a6other), `s′ − e is ${fig(a6p.s1 - a6.offsetMm, 2)}, not ${fig(a6p.s1 + a6.offsetMm, 2)}.`]),
        low: wrong('in a wait s′ is 0, so tan φ = −e/(d + s).', [0, 'with an offset the push leans even at rest.'], [Math.atan(a6.offsetMm / (a6.baseMm + a6.rollerMm + a6.liftMm)) / DEG, 'in the low wait the follower is d from the centre, not Rp + h.']),
        effect: ['', 'on the return s′ is negative, so moving right makes s′ − e larger in size.', 'the offset enters tan φ, so it changes the angle on both strokes.'],
      },
      hints: [`s′ = ${f2(a6p.s1)} mm/rad at 200°, and d = √(${a6.baseMm + a6.rollerMm}² − ${a6.offsetMm}²) = ${f2(a6d)} mm.`, 'tan φ = (s′ − e)/(d + s).'],
      slip: '', explanation: 'A line to the right raises the pressure angle on the return.' },
    { id: 'C03-P107', kind: 'item', lo: 'LO4', prompt: `Flat-face follower on a stem whose line passes through the cam centre, base circle ${a7.baseMm} mm. It rises ${a7.liftMm} mm with simple harmonic motion over ${a7.riseDeg}°, waits ${a7.topDeg}°, comes back with cycloidal motion over ${a7.returnDeg}° and waits ${bottomDeg(a7)}°. At most, how far right of the stem does the face touch the cam on the rise, how far left on the return, and what is the least width of face?`,
      fields: [len('right', '(a) Furthest right on the rise', a7f.right), len('left', '(b) Furthest left on the return (size)', a7f.left), len('width', '(c) Least width of face', a7f.width)],
      advice: {
        right: wrong('the touching point is s′ from the stem; find the largest s′ of the rise.', [a7cyc, 'that uses the cycloidal factor; the rise is simple harmonic.']),
        left: wrong('find the most negative s′ of the return.', [a7shm, 'that uses the simple harmonic factor; the return is cycloidal: 2h/β.']),
        width: wrong('add the furthest reach on each side.', [2 * a7f.left, 'that is twice the larger side; the face reaches each side once, so add (a) and (b).'], [a7f.left, 'the face must also reach the other side: add (a).']),
      },
      hints: ['The touching point is s′ from the stem; find the largest s′ of each stroke.', 'Simple harmonic: (π/2)h/β; cycloidal: 2h/β.'],
      slip: '', explanation: 'The face must be wide enough for both sides together.' },
    { id: 'C03-P108', kind: 'item', lo: 'LO4', prompt: `Flat-face follower, base circle ${a8.baseMm} mm. It rises ${a8.liftMm} mm (simple harmonic, ${a8.riseDeg}°), waits ${a8.topDeg}°, returns with simple harmonic motion over ${a8.returnDeg}° and waits ${bottomDeg(a8)}°. Just after the return starts, s″ = ${fig(a8after.s2, 1)} mm/rad². What is Rb + s + s″ there, and can a flat face follow this cam?`,
      fields: [len('rho', '(a) Rb + s + s″ just after the return starts', a8after.rho), choice('follow', '(b) Can a flat face follow this cam?', ['Yes', 'No: the curve it needs turns back on itself'], a8back.length ? 1 : 0)],
      advice: {
        rho: wrong('add the base circle radius, the displacement and s″ at that angle.', [a8after.rho - a8after.s, `add the displacement, ${a8.liftMm} mm.`], [a8after.rho - 2 * a8after.s2, 's″ is negative here: the follower starts to come down.'], [a8before.rho, 'that is just before the return starts, in the wait.']),
        follow: ['if Rb + s + s″ is below zero anywhere, the face cannot follow.', ''],
      },
      hints: [`Just after ${a8.riseDeg + a8.topDeg}° the follower is still ${a8.liftMm} mm up.`, 'If Rb + s + s″ is below zero anywhere, the face cannot follow.'],
      slip: '', explanation: `The curve turns back on itself from ${plain(a8back[0]![0])}° to ${f1(a8back[0]![1])}.` },
  ] as readonly ProfileProblem[]).map(withHint);
});

export const ASSESSMENT_NOTE = 'An answer is accepted within 1 percent of the value plus a small margin: 0.02 mm for a length and 0.2° for a pressure angle. A cam angle within 0.5°. A “largest” pressure angle, and any box marked size, takes no sign. Draft questions, faculty review pending.';

const KIND_NAME = { worked: 'Worked example', practice: 'Practice', item: 'Question' } as const;
/** The order of the cards of the first two kinds on their page. A question's number is in its name. */
const WORKED = ['P001', 'P002', 'P005', 'P007'], PRACTICE = ['P004', 'P006', 'P003', 'P008', 'P009'];
/** The name the pages give the card of a case: its kind and its place among the cards of that kind. */
export function cardName(id: LabId): string {
  const kind = id.startsWith('P1') ? 'item' : WORKED.includes(id) ? 'worked' : 'practice';
  const place = kind === 'item' ? Number(id.slice(2)) : (kind === 'worked' ? WORKED : PRACTICE).indexOf(id) + 1;
  return `${KIND_NAME[kind]} ${place}`;
}

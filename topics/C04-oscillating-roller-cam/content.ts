// C04 written problems: four worked examples, four practice problems and eight questions, two for each objective.
// The wording is that of draft/content.md. Every number a learner reads or is marked against is computed here from model.ts (directly or
// through view.ts) from the given sizes. tests/content.test.ts compares each one with draft/fixtures.json, which the reference scripts write
// without the model. Working lines that only combine those figures (a sum, a difference, a printed product) are arithmetic in this file.
// Nothing that asks the model about a problem runs when the lesson loads: each page works out its own problems when it is first shown.
import type { Advice, GearProblem } from '../../src/shared/gears/lesson';
import { choice, DEG, num } from '../../src/shared/learning/authoring';
import type { LawKey } from '../C02-follower-motion-laws/model';
import { angleAtRoller, centreDistance, pressureLegs, startDirection, swingFromArc } from './model';
import type { Direction } from './model';
import { bottomDeg, fig, mm, peaksOf, plain, pointAt, solutionOf, START } from './view';
import type { Settings } from './view';

/** A problem with its hints in order. The shared cards show `hint`, which holds them all; a screen may show them one at a time. */
export interface SwingProblem extends GearProblem { readonly hints?: readonly string[] }
const withHint = (p: SwingProblem): SwingProblem => (p.hints ? { ...p, hint: p.hints.join(' ') } : p);

const follower = (pivotMm: number, armMm: number, baseMm: number, rollerMm: number, swingDeg: number, riseDeg: number, topDeg: number, returnDeg: number, law: LawKey = 'simple-harmonic', direction: Direction = 'counter-clockwise'): Settings =>
  ({ pivotMm, armMm, baseMm, rollerMm, direction, swingDeg, riseDeg, topDeg, returnDeg, riseLaw: law, returnLaw: law, rpm: START.rpm });
const B = follower(120, 100, 35, 12, 20, 150, 30, 120, 'cycloidal');
const M = follower(100, 80, 32, 10, 18, 120, 60, 90);
/** Every follower used in the text. The test compares each with its fixture. */
export const CASES = {
  preset: START,
  P003: B,
  P006: { ...B, direction: 'clockwise' },
  P101: M,
  P103: follower(90, 70, 28, 10, 16, 120, 30, 120),
  P104: START,
  P105: M,
  P107short: { ...M, swingDeg: 14 },
  P107: { ...M, swingDeg: 16 },
  P108: { ...START, swingDeg: 20, returnDeg: 120 },
} as const satisfies Record<string, Settings>;
export type CaseId = keyof typeof CASES;
/** The two swings given only by an arc: the sizes, and the arc the roller's centre must travel. */
export const ARCS = { P004: { armMm: 90, pivotMm: 110, primeMm: 45, arcMm: 24 }, P102: { armMm: 60, pivotMm: 100, primeMm: 45, arcMm: 14 } } as const;
/** The preset with a 30 degree return: its tightest radius is the one named in the question about the roller. */
export const thirty: Settings = { ...START, returnDeg: 30 };
export const RETURNS = [90, 105, 120] as const;
export const RISES = [150, 165, 180] as const;

/** The written problems whose cam opens in the Experiment (?case=). P004 and P102 give an arm and an arc only, not a motion, so they have none. P107 has two swings. */
export const LAB_CASES = ['P001', 'P002', 'P003', 'P005', 'P006', 'P007', 'P008', 'P101', 'P103', 'P104', 'P105', 'P106', 'P107short', 'P107', 'P108'] as const;
export type LabId = (typeof LAB_CASES)[number];
export const problemOf = (id: LabId): string => 'C04-' + id.slice(0, 4);
export function labStart(id: LabId): Settings {
  // The first, second, fifth and seventh examples work on the preset follower; the eighth on the follower of the third.
  if (id === 'P001' || id === 'P002' || id === 'P005' || id === 'P007') return CASES.preset;
  if (id === 'P008') return CASES.P003;
  if (id === 'P106') return CASES.P105;
  return CASES[id];
}

/** Swing, arm direction and places at one cam angle, in millimetres and degrees. */
export function at(s: Settings, thetaDeg: number) {
  const p = pointAt(s, thetaDeg);
  return { swing: p.swing / DEG, psi: p.armDirection / DEG, r: mm(p.radius), slope: p.swingSlope, phi: p.pressureAngle / DEG, camR: mm(p.profileRadius), arc: mm(p.arcTravel) };
}
export function solution(s: Settings) {
  const d = solutionOf(s).data;
  return {
    psi0: d.startDirection / DEG, prime: mm(d.primeRadius), full: mm(d.fullSwing.radius), gain: mm(d.fullSwing.radiusGain), arc: mm(d.fullSwing.arcTravel),
    low: d.dwellPressureAngles.low / DEG, high: d.dwellPressureAngles.high / DEG, tight: mm(d.leastPitchCurveRadius.radius), tightCam: mm(d.leastPitchCurveRadius.camRadiusThere), tightAt: d.leastPitchCurveRadius.camAngle / DEG,
    rates: (stroke: 'rise' | 'return') => d.rates.find((r) => r.stroke === stroke)!,
  };
}

// The answer rule: 1 percent of the value plus 0.02 mm for a length or 0.2° for an angle. Rates and times have margins of their own.
const MARGIN = { mm: 0.02, '°': 0.2, s: 0.0002, 'rad/s': 0.02, 'rad/s²': 0.5, 'm/s': 0.002, 'm/s²': 0.02 } as const;
const value = (id: string, label: string, unit: keyof typeof MARGIN, v: number, decimals: number) => num(id, label, unit, v, decimals, { abs: 0.01 * Math.abs(v) + MARGIN[unit] });
const len = (id: string, label: string, v: number) => value(id, label, 'mm', v, 2);
const ang = (id: string, label: string, v: number, decimals = 1) => value(id, label, '°', v, decimals);
const wrong = (otherwise: string, ...slips: readonly (readonly [number, string])[]): Advice => ({ otherwise, slips: slips.map(([v, says]) => ({ value: v, says })) });
const m2 = (x: number) => fig(x, 2) + ' mm', d1 = (x: number) => fig(x, 1) + '°', d2 = (x: number) => fig(x, 2) + '°', f2 = (x: number) => fig(x, 2);
const list = (xs: readonly string[]) => xs.join(', ').replace(/, ([^,]*)$/, ' and $1');

const p = START;
const given = (s: Settings) => `Pivot ${s.pivotMm} mm to the left of the cam centre, arm ${s.armMm} mm, base circle ${s.baseMm} mm, roller ${s.rollerMm} mm, swing ${s.swingDeg}°`;
const motion = (s: Settings, law: string) => `rise ${s.riseDeg}° ${law}, dwell ${s.topDeg}°, return ${s.returnDeg}° ${law}, dwell ${bottomDeg(s)}°`;

const rad = (x: number) => x * DEG;
const legs = (s: Settings, psiDeg: number) => pressureLegs(s.pivotMm / 1000, s.armMm / 1000, rad(psiDeg)).map(mm) as [number, number];
const inside = (s: Settings, psiDeg: number) => legs(s, psiDeg)[0], across = (s: Settings, psiDeg: number) => legs(s, psiDeg)[1];
/** The cam at 30°, which a worked example and a question both use. */
const at30 = once(() => {
  const p30 = at(p, 30);
  /** The angle at the roller's centre between the arm and the line to the cam centre. */
  const gamma = angleAtRoller(p.pivotMm / 1000, p.armMm / 1000, p30.r / 1000) / DEG, off = 90 - gamma, lean = off + Math.abs(p30.phi);
  const touching = (angle: number) => Math.sqrt(p30.r ** 2 + p.rollerMm ** 2 - 2 * p30.r * p.rollerMm * Math.cos(rad(angle)));
  return { p30, gamma, off, lean, touching };
});

/** A value worked out the first time it is asked for, and kept. */
export function once<T>(make: () => T): () => T {
  let kept: { readonly value: T } | undefined;
  return () => (kept ??= { value: make() }).value;
}

/** The worked examples and the practice problems, worked out when their page is first shown. */
export const solved = once((): readonly SwingProblem[] => {
  const P = solution(p), pk = peaksOf(p);
  const p60 = at(p, 60), p90 = at(p, 90);
  const p60N = inside(p, p60.psi), p60D = across(p, p60.psi), Ll = p.armMm * p60.slope, topPsi = P.psi0 + p.swingDeg;
  const stationList = Array.from({ length: 12 }, (_, i) => at(p, 30 * i).r);
  const { p30, gamma, off, lean } = at30();

  const p3 = B, P3 = solution(p3), pk3 = peaksOf(p3), p3r = P3.rates('rise'), p3f = P3.rates('return');
  const cw = peaksOf(CASES.P006), cwP = peaksOf({ ...p, direction: 'clockwise' });
  const a4 = ARCS.P004, a4swing = swingFromArc(a4.arcMm / 1000, a4.armMm / 1000), a4psi = startDirection(a4.pivotMm / 1000, a4.armMm / 1000, a4.primeMm / 1000), a4full = mm(centreDistance(a4.pivotMm / 1000, a4.armMm / 1000, a4psi + a4swing));
  const d60 = at(p, 60), e60 = at({ ...p, direction: 'clockwise' }, 60), d210 = at(p, 210), e210 = at({ ...p, direction: 'clockwise' }, 210), Lr = p.armMm * d210.slope, N210 = inside(p, d210.psi), D210 = across(p, d210.psi);
  const returns = RETURNS.map((returnDeg) => peaksOf({ ...p, returnDeg }).fall), LIMIT7 = 25, short7 = RETURNS[returns.findIndex((x) => x <= LIMIT7)]!;
  const rises = RISES.map((riseDeg) => peaksOf({ ...p3, riseDeg })), LIMIT8 = 27, short8 = RISES[rises.findIndex((x) => x.rise <= LIMIT8 && x.fall <= LIMIT8)]!;

  return ([
    { id: 'C04-P001', kind: 'worked', prompt: 'The whole construction. Find the layout at the start, the pitch curve and the cam at the stations, and the pressure angle.',
      given: [given(p), motion(p, 'simple harmonic')], figure: 'layout',
      fields: [ang('psi0', 'Arm’s starting angle above the line of centres', P.psi0, 2), len('r30', 'Distance from the cam centre at 30°', p30.r), len('r60', 'Distance from the cam centre at 60°', p60.r), len('r90', 'Distance from the cam centre at 90°', p90.r),
        ang('phi60', 'Pressure angle at 60° (with its sign)', p60.phi), ang('phitop', 'Pressure angle in the top wait (with its sign)', P.high), ang('risemax', 'Largest on the rise (size)', pk.rise), ang('riseat', 'Cam angle of the largest on the rise', pk.riseAt),
        ang('fallmax', 'Largest on the return (size)', pk.fall), ang('fallat', 'Cam angle of the largest on the return', pk.fallAt), len('gain', 'Gain in distance from the cam centre at full swing', P.gain), len('arc', 'Arc the roller’s centre travels', P.arc),
        len('cam30', 'Cam distance from the centre at 30°', p30.camR), len('tight', 'Tightest convex radius of the pitch curve', P.tight), len('tightcam', 'Cam radius there', P.tightCam)],
      methods: [{ name: 'Solution', steps: [
        `Prime radius Rp = ${P.prime.toFixed(0)} mm. cos ψ₀ = (${p.pivotMm}² + ${p.armMm}² − ${P.prime.toFixed(0)}²)/(2 × ${p.pivotMm} × ${p.armMm}) = ${fig(Math.cos(rad(P.psi0)), 4)}, so ψ₀ = ${d2(P.psi0)}. Check: ${P.prime.toFixed(0)}² + ${p.armMm}² = ${p.pivotMm}², so the angle at the roller’s centre is a right angle.`,
        `Station 60°: half way through the rise, so the swing is ${d2(p60.swing)} and ψ = ${d2(p60.psi)}. Distance from the cam centre: r² = ${p.pivotMm}² + ${p.armMm}² − 2 × ${p.pivotMm} × ${p.armMm} cos ${d2(p60.psi)}, r = ${m2(p60.r)}.`,
        `Hold the cam: the pivot is carried 60° clockwise round its circle. From there the arm points ${d2(p60.psi)} up from the line to the cam centre; its end is the pitch point. Stations: ${list(stationList.map(f2))} mm.`,
        `How fast it swings at 60°: λ′ = (π/2)(${p.swingDeg}/${p.riseDeg}) = ${fig(p60.slope, 5)} rad per rad, so Lλ′ = ${m2(Ll)}.`,
        `Pressure angle at 60°: L − c cos ψ = ${m2(p60N)}, c sin ψ = ${m2(p60D)}, tan φ = (${f2(p60N)} − ${f2(Ll)})/${f2(p60D)}, φ = ${d1(p60.phi)}: the push leans toward the pivot.`,
        `In the top wait λ′ = 0 and ψ = ${d2(topPsi)}: tan φ = (${p.armMm} − ${f2(p.armMm - inside(p, topPsi))})/${f2(across(p, topPsi))}, φ = ${d1(P.high)}. It is not zero: only in the low wait, where the arm is square to the line from the cam centre to the roller’s centre, is it zero.`,
        `Largest: ${d1(pk.rise)} at ${d1(pk.riseAt)} on the rise and ${d1(pk.fall)} at ${d1(pk.fallAt)} on the quicker return.`,
        `Full swing: ψ = ${d2(topPsi)}, r = ${m2(P.full)}, a gain of ${m2(P.gain)}; the arc is ${p.armMm} × ${p.swingDeg}° in radians = ${m2(P.arc)}.`,
        `The cam at 30°. The roller’s centre is ${m2(p30.r)} from the cam centre, and φ there is ${d1(Math.abs(p30.phi))} toward the pivot. At the roller’s centre, the angle γ between the arm and the line to the cam centre follows from cos γ = (${p.armMm}² + ${f2(p30.r)}² − ${p.pivotMm}²)/(2 × ${p.armMm} × ${f2(p30.r)}), so γ = ${d1(gamma)}. The way the centre can move, square to the arm, is therefore 90° − ${d1(gamma)} = ${d1(off)} off the line outward from the cam centre, on the pivot side. The push leans a further ${d1(Math.abs(p30.phi))} toward the pivot: ${d1(lean)} in all. The touching point is ${p.rollerMm} mm back along the push, so its distance from the cam centre is √(${f2(p30.r)}² + ${p.rollerMm}² − 2 × ${f2(p30.r)} × ${p.rollerMm} × cos ${d1(lean)}) = ${m2(p30.camR)}, keeping all the decimal places. It is not ${f2(p30.r)} − ${p.rollerMm} = ${m2(p30.r - p.rollerMm)} along the radius.`,
        `The pitch curve’s tightest convex radius is ${m2(P.tight)}, at the start of the return; the cam’s is ${m2(P.tightCam)}, above zero, so the roller follows.`,
      ] }], slip: '', explanation: '' },
    { id: 'C04-P002', kind: 'worked', prompt: 'Rates at a cam speed. Find the stroke times, the arm’s largest angular velocity and acceleration, and the roller centre’s speed along its arc.',
      given: [given(p), motion(p, 'simple harmonic'), `Cam at ${p.rpm} rev/min`],
      fields: [value('trise', 'Rise time', 's', P.rates('rise').duration, 3), value('tfall', 'Return time', 's', P.rates('return').duration, 3),
        value('wr', 'Rise: largest angular velocity', 'rad/s', P.rates('rise').angularVelocity, 2), value('ar', 'Rise: largest angular acceleration', 'rad/s²', P.rates('rise').angularAcceleration, 0),
        value('vr', 'Rise: largest speed of the roller’s centre', 'm/s', P.rates('rise').centreSpeed, 3), value('acr', 'Rise: largest acceleration of the centre', 'm/s²', P.rates('rise').centreAcceleration, 2),
        value('wf', 'Return: largest angular velocity', 'rad/s', P.rates('return').angularVelocity, 2), value('af', 'Return: largest angular acceleration', 'rad/s²', P.rates('return').angularAcceleration, 0),
        value('vf', 'Return: largest speed of the centre', 'm/s', P.rates('return').centreSpeed, 3), value('acf', 'Return: largest acceleration of the centre', 'm/s²', P.rates('return').centreAcceleration, 1)],
      methods: [{ name: 'Solution', steps: [
        `${p.rpm} rev/min = ${f2(p.rpm * 2 * Math.PI / 60)} rad/s. The rise takes ${fig(P.rates('rise').duration, 3)} s, the return ${fig(P.rates('return').duration, 3)} s.`,
        `The largest swing slope is (π/2)(Λ/β) = ${fig(p60.slope, 5)} rad per rad on the rise. Angular velocity ${f2(p.rpm * 2 * Math.PI / 60)} × ${fig(p60.slope, 5)} = ${f2(P.rates('rise').angularVelocity)} rad/s. Largest angular acceleration ${fig(P.rates('rise').angularAcceleration, 0)} rad/s².`,
        `The roller’s centre, along its arc: arm ${fig(p.armMm / 1000, 3)} m × ${f2(P.rates('rise').angularVelocity)} rad/s = ${fig(P.rates('rise').centreSpeed, 3)} m/s, and ${fig(p.armMm / 1000, 3)} m × ${fig(P.rates('rise').angularAcceleration, 1)} rad/s² = ${f2(P.rates('rise').centreAcceleration)} m/s².`,
        `Return: ${f2(P.rates('return').angularVelocity)} rad/s, ${fig(P.rates('return').angularAcceleration, 0)} rad/s², ${fig(P.rates('return').centreSpeed, 3)} m/s, ${fig(P.rates('return').centreAcceleration, 1)} m/s².`,
        `At 60°: the swing is ${d2(p60.swing)}, the angular velocity is at its largest, ${f2(P.rates('rise').angularVelocity)} rad/s, and the angular acceleration is zero.`,
      ] }], slip: '', explanation: '' },
    { id: 'C04-P004', kind: 'practice', prompt: 'A swing from an arc length. Find the swing, the starting angle and the distance of the roller’s centre at full swing.',
      given: [`An arm of ${a4.armMm} mm swings about a pivot ${a4.pivotMm} mm from the cam centre; the prime circle is ${a4.primeMm} mm`, `The roller’s centre must travel ${a4.arcMm} mm along its arc`],
      fields: [ang('swing', 'Swing', a4swing / DEG, 2), ang('psi0', 'Starting angle', a4psi / DEG, 2), len('full', 'Distance of the roller’s centre at full swing', a4full)],
      advice: {
        swing: wrong('arc = arm × swing in radians.', [a4swing, `${a4.arcMm}/${a4.armMm} is in radians; turn it into degrees.`]),
        psi0: wrong('cos ψ₀ = (c² + L² − Rp²)/(2cL).'),
        full: wrong('add the swing to the starting angle and use the cosine rule; the roller’s centre moves on an arc, so the arc is not added to the radius.'),
      },
      hints: ['Arc = arm × swing in radians.', 'Then add the swing to the starting angle and use the cosine rule.'],
      methods: [{ name: 'Solution', steps: [`Swing ${a4.arcMm}/${a4.armMm} = ${fig(a4swing, 4)} rad = ${d2(a4swing / DEG)}; ψ₀ = ${d2(a4psi / DEG)}; at full swing ${m2(a4full)}, a gain of ${m2(a4full - a4.primeMm)}.`] }],
      slip: '', explanation: 'An arc length gives the swing; the cosine rule then gives the distance.' },
    { id: 'C04-P003', kind: 'practice', prompt: 'A new layout. Find the starting angle, the swing at 60°, 90° and 240°, the distance at full swing and the arc, the pressure angle in each wait, the largest pressure angles, and the largest angular velocity and acceleration. Positive pressure angles lean away from the pivot.',
      given: [given(p3), motion(p3, 'cycloidal'), `Cam at ${p3.rpm} rev/min`],
      fields: [len('prime', 'Prime circle radius', P3.prime), ang('psi0', 'Arm’s starting angle', P3.psi0, 2), ang('s60', 'Swing at 60°', at(p3, 60).swing, 2), ang('s90', 'Swing at 90°', at(p3, 90).swing, 2), ang('s240', 'Swing at 240°', at(p3, 240).swing, 2),
        len('full', 'Distance from the cam centre at full swing', P3.full), len('arc', 'Arc travel', P3.arc), len('gain', 'Gain in distance from the cam centre', P3.gain), ang('low', 'Pressure angle in the low wait (with its sign)', P3.low), ang('high', 'Pressure angle in the high wait (with its sign)', P3.high),
        ang('risemax', 'Largest on the rise (size)', pk3.rise), ang('riseat', 'Cam angle of the largest on the rise', pk3.riseAt), ang('fallmax', 'Largest on the return (size)', pk3.fall), ang('fallat', 'Cam angle of the largest on the return', pk3.fallAt),
        value('wr', 'Rise: largest angular velocity', 'rad/s', p3r.angularVelocity, 2), value('ar', 'Rise: largest angular acceleration', 'rad/s²', p3r.angularAcceleration, 0), value('wf', 'Return: largest angular velocity', 'rad/s', p3f.angularVelocity, 2), value('af', 'Return: largest angular acceleration', 'rad/s²', p3f.angularAcceleration, 0)],
      advice: {
        prime: wrong('the prime radius is the base circle radius plus the roller radius.'), psi0: wrong('cos ψ₀ = (c² + L² − Rp²)/(2cL).'), s60: wrong('use the cycloidal law for the swing at 60°.'), s90: wrong('use the cycloidal law for the swing at 90°.'), s240: wrong('240° is half way down the return.'),
        full: wrong('use the cosine rule with the arm turned up by the full swing.'), arc: wrong('arc = arm × swing in radians.'), gain: wrong('take the prime radius from the distance at full swing; the gain in distance from the centre is not the arc.'),
        low: wrong('in a wait tan φ = (L − c cos ψ)/(c sin ψ), with ψ = ψ₀.', [0, `the arm is not square to the line from the cam centre to the roller’s centre here: ${p3.pivotMm}² is not ${p3.armMm}² + ${P3.prime.toFixed(0)}².`]),
        high: wrong('in a wait tan φ = (L − c cos ψ)/(c sin ψ), with ψ = ψ₀ + Λ.'), risemax: wrong('look for the largest size over the whole rise.'), riseat: wrong('look again for where the size is largest on the rise.'), fallmax: wrong('look for the largest size over the whole return.'), fallat: wrong('look again for where the size is largest on the return.'),
        wr: wrong('cycloidal: largest slope 2Λ/β, times the cam speed in rad/s.'), ar: wrong('cycloidal: largest second slope 2πΛ/β², times the cam speed squared.'), wf: wrong('cycloidal: largest slope 2Λ/β for the return.'), af: wrong('cycloidal: largest second slope 2πΛ/β² for the return.'),
      },
      hints: ['Prime radius = base + roller.', 'Cycloidal: largest slope 2Λ/β, largest acceleration 2πΛ/β².', 'In a wait use tan φ = (L − c cos ψ)/(c sin ψ).'],
      methods: [{ name: 'Solution', steps: [
        `Rp = ${P3.prime.toFixed(0)} mm; ψ₀ = ${d2(P3.psi0)}.`,
        `Swing ${d2(at(p3, 60).swing)}, ${d2(at(p3, 90).swing)} and ${d2(at(p3, 240).swing)}. Full swing ψ = ${d2(P3.psi0 + p3.swingDeg)}, distance ${m2(P3.full)} (gain ${m2(P3.gain)}); arc ${p3.armMm} × ${p3.swingDeg}° in radians = ${m2(P3.arc)}.`,
        `Low wait: tan φ = (${p3.armMm} − ${p3.pivotMm} cos ${d2(P3.psi0)})/(${p3.pivotMm} sin ${d2(P3.psi0)}), φ = ${d1(P3.low)} (toward the pivot); high wait ${d1(P3.high)}.`,
        `Largest ${d1(pk3.rise)} at ${d1(pk3.riseAt)} and ${d1(pk3.fall)} at ${d1(pk3.fallAt)}. The pitch curve’s tightest convex radius is ${m2(P3.tight)}, on the low wait; the cam’s there is ${m2(P3.tightCam)}.`,
        `Rates: rise ${f2(p3r.angularVelocity)} rad/s and ${fig(p3r.angularAcceleration, 0)} rad/s²; return ${f2(p3f.angularVelocity)} rad/s and ${fig(p3f.angularAcceleration, 0)} rad/s².`,
      ] }], slip: '', explanation: 'Where the arm is not square to the line from the cam centre, the push leans even in a wait.' },
    { id: 'C04-P005', kind: 'worked', prompt: 'Turn the cam the other way. The follower of the first problem is turned anticlockwise and then clockwise. Find the pressure angle at 60°, at 210° and in the top wait.',
      given: [given(p), motion(p, 'simple harmonic')],
      fields: [ang('a60', 'At 60°, anticlockwise (with its sign)', d60.phi), ang('c60', 'At 60°, clockwise (with its sign)', e60.phi), ang('a210', 'At 210°, anticlockwise (with its sign)', d210.phi), ang('c210', 'At 210°, clockwise (with its sign)', e210.phi), ang('top', 'Top wait (with its sign)', P.high)],
      methods: [{ name: 'Solution', steps: [
        'For a clockwise cam the stations go anticlockwise and the sign of Lλ′ changes: tan φ = (L − c cos ψ + Lλ′)/(c sin ψ).',
        `At 60° (rise, Lλ′ = ${m2(Ll)}): anticlockwise (${f2(p60N)} − ${f2(Ll)})/${f2(p60D)} gives ${d1(d60.phi)}; clockwise (${f2(p60N)} + ${f2(Ll)})/${f2(p60D)} gives ${d1(e60.phi)}.`,
        `At 210° (return, Lλ′ = ${m2(Lr)}, L − c cos ψ = ${f2(N210)}, c sin ψ = ${f2(D210)}): anticlockwise ${d1(d210.phi)}, clockwise ${d1(e210.phi)}.`,
        `In the top wait Lλ′ = 0: ${d1(P.high)} either way.`,
        `Largest: anticlockwise ${d1(pk.rise)} and ${d1(pk.fall)}; clockwise ${d1(cwP.rise)} and ${d1(cwP.fall)}. With this layout an anticlockwise cam is kinder to the rise and a clockwise one to the return.`,
      ] }], slip: '', explanation: '' },
    { id: 'C04-P006', kind: 'practice', prompt: 'Which direction keeps both below the limit? The cam turns clockwise. Find the largest pressure angle on each stroke, and which direction keeps both strokes below 30°.',
      given: [given(p3), motion(p3, 'cycloidal')],
      fields: [ang('rise', 'Largest on the rise (size)', cw.rise), ang('riseat', 'Cam angle of the largest on the rise', cw.riseAt), ang('fall', 'Largest on the return (size)', cw.fall), ang('fallat', 'Cam angle of the largest on the return', cw.fallAt),
        choice('dir', 'Direction that keeps both below 30°', ['anticlockwise', 'clockwise'], pk3.rise < 30 && pk3.fall < 30 ? 0 : 1)],
      advice: {
        rise: wrong('for a clockwise cam the top line has + Lλ′.'), riseat: wrong('look again for where the size is largest on the rise.'), fall: wrong('for a clockwise cam the top line has + Lλ′.'), fallat: wrong('look again for where the size is largest on the return.'),
        dir: ['', `clockwise the return reaches ${d1(cw.fall)}.`],
      },
      hints: ['Clockwise: + Lλ′ in the top line.', `Compare with ${d1(pk3.rise)} and ${d1(pk3.fall)}.`],
      methods: [{ name: 'Solution', steps: [`Clockwise ${d1(cw.rise)} at ${d1(cw.riseAt)} and ${d1(cw.fall)} at ${d1(cw.fallAt)}; anticlockwise keeps both below 30°.`] }],
      slip: '', explanation: 'The direction of turning changes which stroke is the harder one.' },
    { id: 'C04-P007', kind: 'worked', prompt: `The shortest return for a limit. The return (simple harmonic) must keep the pressure angle at or below ${LIMIT7}°. Try returns of ${list(RETURNS.map((x) => x + '°'))}.`,
      given: [given(p), `Rise ${p.riseDeg}° simple harmonic, dwell ${p.topDeg}°; the cam turns anticlockwise`],
      fields: [ang('r90', `Largest on the return (size) over ${RETURNS[0]}°`, returns[0]!), ang('r105', `Largest over ${RETURNS[1]}°`, returns[1]!), ang('r120', `Largest over ${RETURNS[2]}°`, returns[2]!),
        choice('short', 'Shortest return that meets the limit', RETURNS.map((x) => x + '°'), RETURNS.indexOf(short7)), value('wait', 'Wait at the bottom', '°', 360 - p.riseDeg - p.topDeg - short7, 0)],
      methods: [{ name: 'Solution', steps: [
        `Return ${RETURNS[0]}°: ${d1(returns[0]!)}, too large.`,
        `A slower return swings the arm more slowly, so Lλ′ is smaller. Return ${RETURNS[1]}°: ${d1(returns[1]!)}, meets the limit. Return ${RETURNS[2]}°: ${d1(returns[2]!)}.`,
        `The shortest that meets the limit is ${short7}°; the bottom wait becomes 360 − ${p.riseDeg} − ${p.topDeg} − ${short7} = ${360 - p.riseDeg - p.topDeg - short7}°. The rise is unchanged at ${d1(pk.rise)}.`,
      ] }], slip: '', explanation: '' },
    { id: 'C04-P008', kind: 'practice', prompt: `The shortest rise for a limit. Cycloidal rise, top wait ${p3.topDeg}°, cycloidal return of ${p3.returnDeg}°, then a wait for the rest of the turn. Both strokes must keep the pressure angle at or below ${LIMIT8}°. Try rises of ${list(RISES.map((x) => x + '°'))}.`,
      given: [given(p3), 'The cam turns anticlockwise'],
      fields: [ang('r150', `Largest on the rise (size) over ${RISES[0]}°`, rises[0]!.rise), ang('r165', `Largest over ${RISES[1]}°`, rises[1]!.rise), ang('r180', `Largest over ${RISES[2]}°`, rises[2]!.rise), ang('ret', 'Largest on the return (size)', rises[1]!.fall),
        choice('short', 'Shortest rise that meets the limit', RISES.map((x) => x + '°'), RISES.indexOf(short8)), value('wait', 'Wait at the bottom', '°', 360 - short8 - p3.topDeg - p3.returnDeg, 0)],
      advice: {
        r150: wrong('only the rise changes; find its largest value for this angle.'), r165: wrong('only the rise changes; find its largest value for this angle.'), r180: wrong('only the rise changes; find its largest value for this angle.'), ret: wrong('the return is the same for all three rises.'),
        short: [`its rise reaches ${d1(rises[0]!.rise)}.`, '', `that meets it, but ${short8}° is the shortest that does.`],
        wait: wrong('take the rise, the top wait and the return from 360°.'),
      },
      hints: ['Only the rise changes; check its largest value each time.', 'Check the return too.'],
      methods: [{ name: 'Solution', steps: [`${d1(rises[0]!.rise)} (no), ${d1(rises[1]!.rise)} (yes), ${d1(rises[2]!.rise)} (yes); the return stays at ${d1(rises[1]!.fall)}. A rise of ${short8}° and a bottom wait of ${360 - short8 - p3.topDeg - p3.returnDeg}°.`] }],
      slip: '', explanation: 'A slower rise swings the arm more slowly, so the push leans less.' },
  ] as readonly SwingProblem[]).map(withHint);
});

/** The questions, worked out when the Assessment is first shown. */
export const items = once((): readonly SwingProblem[] => {
  const { p30, off, touching } = at30();
  const M1 = solution(M), mPrime = M.baseMm + M.rollerMm;
  const start = (pivot: number, arm: number, radius: number) => startDirection(pivot / 1000, arm / 1000, radius / 1000) / DEG;
  const distance = (pivot: number, arm: number, psiDeg: number) => mm(centreDistance(pivot / 1000, arm / 1000, rad(psiDeg)));
  const atCentre = Math.acos((M.pivotMm ** 2 + mPrime ** 2 - M.armMm ** 2) / (2 * M.pivotMm * mPrime)) / DEG;
  const a2 = ARCS.P102, a2swing = swingFromArc(a2.arcMm / 1000, a2.armMm / 1000), a2psi = start(a2.pivotMm, a2.armMm, a2.primeMm), a2full = distance(a2.pivotMm, a2.armMm, a2psi + a2swing / DEG);
  const q3 = CASES.P103, q3s = solution(q3), q3pts = [60, 240].map((t) => at(q3, t)), band = 0.03 * q3s.arc;
  const q4push = Math.abs(p30.phi), q4other = touching(Math.abs(q4push - off));
  const least = solution(thirty).tight, Rr4 = START.rollerMm;
  /** The pressure angle if the slope of the swing were taken per degree of cam instead of per radian. */
  const perDegree = (s: Settings, thetaDeg: number) => { const q = at(s, thetaDeg); return Math.abs(Math.atan2(inside(s, q.psi) - s.armMm * q.slope * DEG, across(s, q.psi)) / DEG); };
  const c5 = { ...M, direction: 'clockwise' } as const, q5a = at(M, 60), q5b = at(M, 210), cw5 = peaksOf(c5), acw5 = peaksOf(M), M16 = solution(CASES.P107), M14 = solution(CASES.P107short);
  const q8 = [90, 120].map((returnDeg) => peaksOf({ ...CASES.P108, returnDeg })), LIMIT108 = 30;

  return ([
    { id: 'C04-P101', kind: 'item', lo: 'LO1', prompt: `A swinging roller follower: pivot ${M.pivotMm} mm to the left of the cam centre, roller above the line of centres, arm ${M.armMm} mm, base circle ${M.baseMm} mm, roller ${M.rollerMm} mm. The arm swings ${M.swingDeg}°. At what angle above the line of centres does the arm start, and how far is the roller’s centre from the cam centre at full swing?`,
      fields: [ang('a', '(a) Starting angle', M1.psi0, 2), len('b', '(b) Distance of the roller’s centre at full swing', M1.full)],
      advice: {
        a: wrong('cos ψ₀ = (c² + L² − Rp²)/(2cL).', [start(M.pivotMm, M.armMm, M.baseMm), `use the prime circle, ${mPrime} mm, not the base circle.`], [atCentre, 'that is the angle at the cam centre; the arm’s angle is at the pivot.']),
        b: wrong('add the swing to the starting angle and use the cosine rule.', [distance(M.pivotMm, M.armMm, M.swingDeg), 'add the swing to the starting angle, not to zero.'], [mPrime + M.swingDeg, 'the swing is an angle, not a length.']),
      },
      hints: [`The roller starts on the prime circle, ${mPrime} mm.`, `Cosine rule for the start; then add ${M.swingDeg}° and use it again.`],
      slip: '', explanation: 'The start comes from the triangle of cam centre, pivot and roller; the full swing turns the arm about the pivot.' },
    { id: 'C04-P102', kind: 'item', lo: 'LO1', prompt: `Arm ${a2.armMm} mm, pivot ${a2.pivotMm} mm from the cam centre, prime circle ${a2.primeMm} mm. The roller’s centre must travel ${a2.arcMm} mm along its arc. How large a swing is that, and how far is the roller’s centre from the cam centre at full swing?`,
      fields: [ang('a', '(a) Swing', a2swing / DEG, 2), len('b', '(b) Distance at full swing', a2full)],
      advice: {
        a: wrong('arc = arm × swing in radians.', [a2swing, `${a2.arcMm}/${a2.armMm} is in radians; turn it into degrees.`], [a2.arcMm / a2.primeMm / DEG, 'divide by the arm, not the prime radius.']),
        b: wrong('start at the starting angle, add the swing, then use the cosine rule.', [a2.primeMm + a2.arcMm, 'the roller’s centre moves on an arc, not straight out.'], [distance(a2.pivotMm, a2.armMm, a2swing / DEG), 'add the swing to the starting angle.']),
      },
      hints: ['Arc = arm × swing in radians.', `The start is at ${d2(a2psi)}; add the swing and use the cosine rule.`],
      slip: '', explanation: 'The arc gives the swing and the swing gives the new distance.' },
    { id: 'C04-P103', kind: 'item', lo: 'LO2', prompt: `Pivot ${q3.pivotMm} mm to the left of the cam centre, roller above the line of centres, arm ${q3.armMm} mm, base circle ${q3.baseMm} mm, roller ${q3.rollerMm} mm. The arm swings ${q3.swingDeg}° with simple harmonic motion over ${q3.riseDeg}°, waits ${q3.topDeg}°, comes back with simple harmonic motion over ${q3.returnDeg}° and waits ${bottomDeg(q3)}°. The cam turns anticlockwise. Ten station points are drawn. How far from the cam centre are the points for the stations at 60° and 240°?`,
      figure: 'stations-open',
      fields: [num('r60', 'At 60°, distance from the cam centre', 'mm', q3pts[0]!.r, 2, { abs: band }), num('r240', 'At 240°, distance from the cam centre', 'mm', q3pts[1]!.r, 2, { abs: band })],
      advice: Object.fromEntries((['r60', 'r240'] as const).map((id, i) => [id, wrong('carry the pivot round against the turning, then strike the arm’s arc from it.',
        [q3.baseMm + q3.rollerMm, 'add the swing at that station.'], [distance(q3.pivotMm, q3.armMm, q3s.psi0 - q3pts[i]!.swing), 'turn the arm away from the cam centre, not toward it.'])])),
      hints: ['Carry the pivot round against the turning, then strike the arm’s arc from it.', `Turn the arm up from where its arc meets the prime circle by the swing at that station: ${plain(q3pts[0]!.swing)}° at 60°.`],
      slip: '', explanation: 'Each point is where the arm ends after the swing of its station.' },
    { id: 'C04-P104', kind: 'item', lo: 'LO2', prompt: `A swinging roller follower: pivot ${START.pivotMm} mm to the left of the cam centre, roller above the line of centres, arm ${START.armMm} mm, roller ${Rr4} mm. The cam turns anticlockwise. At a cam angle of 30° the roller’s centre is ${m2(p30.r)} from the cam centre, and the push leans ${d1(q4push)} toward the pivot from the way the roller’s centre can move. How far from the cam centre does the cam touch the roller (answer within 0.1 mm)? Another cam’s pitch curve has a tightest convex radius of ${m2(least)}. Can a roller of ${Rr4} mm follow it?`,
      fields: [num('a', '(a) Distance of the touching point from the cam centre', 'mm', p30.camR, 2, { abs: 0.1 }), choice('b', '(b) Can a roller of 10 mm follow it?', ['Yes', 'No, the cam would turn back on itself', 'Only just'], Rr4 > least ? 1 : 0)],
      advice: {
        a: wrong('the roller touches the cam along the line of the push.', [p30.r - Rr4, `that is ${Rr4} mm straight in along the radius.`], [q4other, 'that leans the push away from the pivot; it leans toward it.']),
        b: ['A roller can follow only where the pitch curve’s convex radius is larger than the roller.', '', `That is when the two are equal; ${Rr4} mm is larger than ${m2(least)}.`],
      },
      hints: ['The roller touches the cam along the line of the push, not along the radius. First find the angle between the way the centre can move and the line from the cam centre.', 'A roller can follow only where the pitch curve’s convex radius is larger than the roller.'],
      slip: '', explanation: 'The touching point is one roller radius back along the push, and a tight pitch curve needs a smaller roller.' },
    { id: 'C04-P105', kind: 'item', lo: 'LO3', prompt: `A swinging roller follower: pivot ${M.pivotMm} mm to the left of the cam centre, roller above the line of centres, arm ${M.armMm} mm, base circle ${M.baseMm} mm, roller ${M.rollerMm} mm, swing ${M.swingDeg}°. It moves on rise ${M.riseDeg}° simple harmonic, dwell ${M.topDeg}°, return ${M.returnDeg}° simple harmonic, dwell ${bottomDeg(M)}°; the cam turns anticlockwise. Find the size of the pressure angle at 60° and at 210°.`,
      fields: [ang('a', '(a) At 60°', Math.abs(q5a.phi)), ang('b', '(b) At 210°', Math.abs(q5b.phi))],
      advice: Object.fromEntries((['a', 'b'] as const).map((id, i) => {
        const theta = i ? 210 : 60, q = i ? q5b : q5a;
        return [id, wrong('tan φ = (L − c cos ψ − Lλ′)/(c sin ψ).', [90 - Math.abs(q.phi), 'that is measured from the arm; measure from the line at right angles to it.'], [perDegree(M, theta), 'use the swing slope per radian, not per degree.'], [Math.abs(at(c5, theta).phi), 'that is for a cam turning clockwise.'])];
      })),
      hints: ['λ′ is the swing’s slope in radians per radian; at 60° it is at its largest, (π/2)(Λ/β).', 'tan φ = (L − c cos ψ − Lλ′)/(c sin ψ).'],
      slip: '', explanation: 'The angle is measured from the line at right angles to the arm.' },
    { id: 'C04-P106', kind: 'item', lo: 'LO3', prompt: `A swinging roller follower: pivot ${M.pivotMm} mm to the left of the cam centre, roller above the line of centres, arm ${M.armMm} mm, base circle ${M.baseMm} mm, roller ${M.rollerMm} mm, swing ${M.swingDeg}°. It moves on rise ${M.riseDeg}° simple harmonic, dwell ${M.topDeg}°, return ${M.returnDeg}° simple harmonic, dwell ${bottomDeg(M)}°. Which way should the cam turn to give the smaller largest pressure angle on the rise, and what is the size of the pressure angle in the top wait?`,
      fields: [choice('a', '(a) Turn the cam', ['anticlockwise', 'clockwise'], cw5.rise < acw5.rise ? 1 : 0), ang('b', '(b) Size of the pressure angle in the top wait', Math.abs(M1.high))],
      advice: {
        a: [`anticlockwise the rise reaches ${d1(acw5.rise)}; clockwise ${d1(cw5.rise)}.`, ''],
        b: wrong('in a wait λ′ = 0: tan φ = (L − c cos ψ)/(c sin ψ).', [0, 'the arm is still, but the push leans unless the arm is square to the line from the cam centre to the roller’s centre.'], [Math.abs(M1.low), `that is the low wait; in the top wait ψ = ψ₀ + ${M.swingDeg}°.`]),
      },
      hints: ['Compare the rise with + Lλ′ and with − Lλ′.', 'In a wait λ′ = 0: tan φ = (L − c cos ψ)/(c sin ψ).'],
      slip: '', explanation: 'The direction changes the angle while the arm moves, not while it waits.' },
    { id: 'C04-P107', kind: 'item', lo: 'LO4', prompt: `An arm of ${M.armMm} mm: the roller’s centre must travel at least 20 mm along its arc. Which of the swings 14° or 16° does it? With that swing, on a follower with its pivot ${M.pivotMm} mm to the left of the cam centre, roller above the line of centres, arm ${M.armMm} mm, base circle ${M.baseMm} mm and roller ${M.rollerMm} mm, what is the size of the pressure angle in the top wait?`,
      fields: [choice('a', '(a) Swing', ['14°', '16°'], M14.arc >= 20 ? 0 : 1), ang('b', '(b) Size of the pressure angle in the top wait', Math.abs(M16.high))],
      advice: {
        a: [`${M.armMm} × 14° in radians is ${m2(M14.arc)}, just short.`, ''],
        b: wrong('in the top wait ψ = ψ₀ + the swing.', [Math.abs(M14.high), 'that is for 14°; use the swing you chose.'], [0, 'the push leans in a wait too.']),
      },
      hints: [`Arc = ${M.armMm} × swing in radians.`, `Top wait: ψ = ${d2(M16.psi0)} + 16°.`],
      slip: '', explanation: 'Choose the swing from the arc needed, then check the lean it leaves at the top.' },
    { id: 'C04-P108', kind: 'item', lo: 'LO4', prompt: `A swinging roller follower: pivot ${START.pivotMm} mm to the left of the cam centre, roller above the line of centres, arm ${START.armMm} mm, base circle ${START.baseMm} mm, roller ${START.rollerMm} mm, swing ${CASES.P108.swingDeg}°; the cam turns anticlockwise. Rise ${START.riseDeg}° simple harmonic, dwell ${START.topDeg}°, return simple harmonic, then a wait for the rest of the turn. The pressure angle must stay at or below ${LIMIT108}° on the return. Which return, 90° or 120°, and what is the largest pressure angle on it?`,
      fields: [choice('a', '(a) Return angle', ['90°', '120°'], q8[0]!.fall <= LIMIT108 ? 0 : 1), ang('b', '(b) Largest pressure angle on that return (size)', q8[1]!.fall)],
      advice: {
        a: [`a 90° return reaches ${d1(q8[0]!.fall)}.`, ''],
        b: wrong('find the largest size over the whole return.', [q8[0]!.fall, 'that is the 90° return.'], [q8[1]!.rise, 'that is the rise.']),
      },
      hints: ['A slower return lowers Lλ′.', 'To find it, use the Experiment: open More, change the follower to this one and read the cam angles near 230°.'],
      slip: '', explanation: 'A slower return swings the arm more slowly and brings the angle under the limit.' },
  ] as readonly SwingProblem[]).map(withHint);
});

export const ASSESSMENT_NOTE = 'An answer is accepted within 1 percent of the value plus a small margin: 0.02 mm for a length and 0.2° for an angle, unless the question gives its own. A “largest” pressure angle, and any box marked size, takes no sign. For a distance read off the construction, the margin is 3 percent of the arc travel. Draft questions, faculty review pending.';

const KIND_NAME = { worked: 'Worked example', practice: 'Practice', item: 'Question' } as const;
const PART_NAME: Partial<Record<LabId, string>> = { P107short: ', the smaller swing', P107: ', the larger swing' };
/** The order of the cards of the first two kinds on their page. A question's number is in its name. */
const WORKED = ['P001', 'P002', 'P005', 'P007'], PRACTICE = ['P004', 'P003', 'P006', 'P008'];
/** The name the pages give the card of a case: its kind and its place among the cards of that kind. */
export function cardName(id: LabId): string {
  const of = id.slice(0, 4), kind = of.startsWith('P1') ? 'item' : WORKED.includes(of) ? 'worked' : 'practice';
  const place = kind === 'item' ? Number(of.slice(2)) : (kind === 'worked' ? WORKED : PRACTICE).indexOf(of) + 1;
  return `${KIND_NAME[kind]} ${place}${PART_NAME[id] ?? ''}`;
}

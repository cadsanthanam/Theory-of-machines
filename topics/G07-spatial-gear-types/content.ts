// G07 written problems: three worked examples, three practice problems and nine questions, three for each objective.
// Every number a learner reads or is marked against is computed here from model.ts. tests/content.test.ts compares each one with
// tests/content-reference.json, which reference/make_content_reference.py writes without the model. All cases are newly authored; wording is draft.
import type { Advice, GearProblem } from '../../src/shared/gears/lesson';
import { DEG, choice, num } from '../../src/shared/learning/authoring';
import { FAMILY_OPTIONS, FAMILY_REPLIES, LAYOUTS, LIE_OPTIONS, LIE_REPLIES, axesOf, bevelOf, fig, helicalOf, kindOf, rpmOf, wormOf } from './view';
import type { Bevel, Helical, LayoutId, Worm } from './view';

/** Every pair used in the text, so that the test can check all of them. Speeds are sizes; a direction is said in the words of the problem. */
export const HELICAL = { W1: { moduleMm: 3, z1: 22, z2: 55, distance: 120, rpm: 1100 }, P1: { moduleMm: 4, z1: 25, z2: 60, distance: 180, rpm: 960 }, T4: { moduleMm: 2.5, z1: 28, z2: 70, distance: 130, rpm: 1500 }, T7: { moduleMm: 5, z1: 19, z2: 38, distance: 150, rpm: 0 } } as const satisfies Record<string, Helical>;
export const BEVEL = { W2: { z1: 20, z2: 48, sigma: 75, rpm: 720 }, P2: { z1: 18, z2: 30, sigma: 110, rpm: 800 }, T5: { z1: 16, z2: 40, sigma: 80, rpm: 900 }, T8: { z1: 20, z2: 50, sigma: 60, rpm: 0 }, R: { z1: 20, z2: 48, sigma: 90, rpm: 0 } } as const satisfies Record<string, Bevel>;
export const WORM = { W3: { starts: 3, z: 54, moduleMm: 5, q: 10, rpm: 1440 }, P3: { starts: 2, z: 36, moduleMm: 4, q: 12, rpm: 1080 }, T6: { starts: 4, z: 60, moduleMm: 5, q: 12, rpm: 1500 }, T9: { starts: 3, z: 40, moduleMm: 6, q: 11, rpm: 0 } } as const satisfies Record<string, Worm>;
/** The numbers of each case in the units of the page. */
export function showHelical(id: keyof typeof HELICAL) {
  const s: Helical = HELICAL[id], d = helicalOf(s);
  return { ...s, spur: 1000 * d.smallestCentreDistance_m, cos: (1000 * d.smallestCentreDistance_m) / s.distance, beta: d.helixAngle_rad / DEG, mt: 1000 * d.transverseModule_m, d1: 1000 * d.pitchDiameter1_m, d2: 1000 * d.pitchDiameter2_m, e: d.omega2OverOmega1, n2: rpmOf(d.omega2_rad_s!) };
}
export function showBevel(id: keyof typeof BEVEL) {
  const s: Bevel = BEVEL[id], d = bevelOf(s);
  return { ...s, g1: d.pitchConeAngle1_rad / DEG, g2: d.pitchConeAngle2_rad / DEG, e: d.omega2OverOmega1Magnitude, n2: rpmOf(d.omega2Magnitude_rad_s!) };
}
export function showWorm(id: keyof typeof WORM) {
  const s: Worm = WORM[id], d = wormOf(s);
  return { ...s, d1: s.q * s.moduleMm, d2: 1000 * d.wheelPitchDiameter_m, px: 1000 * d.axialPitch_m, lead: 1000 * d.lead_m, lambda: d.leadAngle_rad / DEG, e: d.omegaWheelOverOmegaWormMagnitude, n2: rpmOf(d.omegaWheelMagnitude_rad_s) };
}

const mm = (x: number) => fig(x, 2) + ' mm', rpm = (x: number) => fig(x, 1) + ' rev/min', deg = (x: number) => fig(x, 2) + '°';
/** An answer copied to the printed digits, or within half a percent of it. */
const FINE = { tol: 0.005 } as const, ANGLE = { abs: 0.1 } as const;
const wrong = (otherwise: string, ...slips: readonly (readonly [number, string])[]): Advice => ({ otherwise, slips: slips.map(([value, says]) => ({ value, says })) });
const FLIPPED = 'this is the ratio upside down. The driver goes on top, because ω2/ω1 is driven over driver.';
const SIZE = ', without a sign';

type H = ReturnType<typeof showHelical>; type B = ReturnType<typeof showBevel>; type W = ReturnType<typeof showWorm>;
const betaAdvice = (s: H) => wrong('first find the centre distance with straight teeth. Divide it by the real centre distance to get the cosine of the helix angle.',
  [90 - s.beta, 'this is measured from the wrong line. It is the angle whose sine is the ratio of the distances. Use the cosine.'], [Math.atan(s.cos) / DEG, 'the tangent was used. The ratio of the two distances is the cosine of the helix angle.'], [s.beta * DEG, 'this is in radians. Give the angle in degrees.']);
const helicalRatio = (s: H) => wrong('divide the teeth of the driver by the teeth of the driven gear, then choose the sign.', [-s.e, 'the size is right but the sign is not. Both gears have outside teeth, so think about which way the second one turns.'], [1 / s.e, FLIPPED], [-1 / s.e, FLIPPED],
  [s.e * Math.cos(s.beta * DEG), 'the helix angle was put into the ratio. It makes both gears larger in the same proportion, so it cancels.'], [s.e / Math.cos(s.beta * DEG), 'the helix angle was put into the ratio. It makes both gears larger in the same proportion, so it cancels.']);
const helicalSpeed = (s: H, n1: number) => { const n2 = n1 * s.e, angle = 'the helix angle was put into the speed. It cancels in ω2/ω1, so only the tooth counts and the driver speed are needed.'; return wrong('multiply the driver speed, with its sign, by ω2/ω1.', [-n2, 'the size is right but the direction is not. Keep the sign of the driver speed as well as the sign of ω2/ω1.'], [n1 / s.e, 'the driver speed was divided by ω2/ω1. It should be multiplied.'], [-n1 / s.e, 'the driver speed was divided by ω2/ω1. It should be multiplied.'], [n2 * Math.cos(s.beta * DEG), angle], [n2 / Math.cos(s.beta * DEG), angle]); };
const coneAdvice = (s: B, own: 1 | 2) => {
  const [g, other, z, zo] = own === 1 ? [s.g1, s.g2, s.z1, s.z2] : [s.g2, s.g1, s.z2, s.z1], S = Math.sin(s.sigma * DEG), C = Math.cos(s.sigma * DEG), turn = (x: number) => (x < 0 ? x + 180 : x), slips: [number, string][] = [
    [other, 'this is the cone angle of the other gear. The gear with more teeth has the larger cone angle.'],
    [s.sigma / 2, 'the shaft angle was cut in half. The cones are equal only when the tooth counts are equal.'],
    [Math.atan(z / zo) / DEG, 'this rule is only for shafts at 90°. Use the shaft angle of this pair.'],
    [turn(Math.atan(S / (zo / z - C)) / DEG), 'the sign of cos Σ is the wrong way round. It is added, and it is negative only when Σ is larger than 90°.'],
    [(s.sigma * z) / (z + zo), 'the shaft angle was shared in the ratio of the teeth. The sines of the cone angles are in this ratio, not the angles.']];
  return { otherwise: own === 1 ? 'divide sin Σ by z2/z1 + cos Σ. This is the tangent of the cone angle.' : 'the two cone angles add up to the shaft angle.', slips: slips.filter(([v]) => Math.abs(v - g) > 0.3).map(([value, says]) => ({ value, says })) } satisfies Advice;
};
const bevelSpeed = (s: B) => { const angle = 'the shaft angle was put into the speed. The ratio depends on the tooth counts only.'; return wrong('multiply the driver speed by the teeth of the driver, and divide by the teeth of the driven gear.', [-s.n2, 'this box is for the size only. Leave out the sign.'], [s.rpm / s.e, 'the tooth counts are the wrong way up. The gear with more teeth turns slower.'], [s.n2 * Math.cos(s.sigma * DEG), angle], [s.n2 * Math.sin(s.sigma * DEG), angle], [s.rpm, 'this is the speed of the driver.']); };
const wormRatio = (s: W) => wrong('divide the number of starts by the number of teeth on the wheel.', [1 / s.z, 'this is right only for a worm with one start. Each turn of the worm moves one tooth for every start.'], [s.z / s.starts, FLIPPED], [s.d1 / s.d2, 'the pitch diameters were used. A worm does not roll on its wheel like a spur gear, so count its starts.'], [-s.e, 'this box is for the size only. Leave out the sign.']);
const wormSpeed = (s: W) => wrong('multiply the speed of the worm by its starts, and divide by the teeth of the wheel.', [s.rpm / s.z, 'the starts are missing. Each turn of the worm moves one tooth for every start.'], [(s.rpm * s.d1) / s.d2, 'the pitch diameters were used. The size of the worm does not set the ratio. Count its starts.'], [s.rpm / s.e, 'the counts are the wrong way up. The wheel turns much slower than the worm.'], [-s.n2, 'this box is for the size only. Leave out the sign.']);
const leadAdvice = (s: W) => wrong('the lead is the number of starts times the axial pitch, and the axial pitch is π times the module.', [s.px, 'this is the axial pitch, from one thread to the next. In one turn a thread moves one pitch for every start.'], [s.starts * s.moduleMm, 'π is missing. The axial pitch is π times the module.'], [Math.PI * s.d1, 'this is the distance once round the worm. The lead is measured along the worm.']);
const lambdaAdvice = (s: W) => wrong('divide the lead by the distance once round the worm. This is the tangent of the lead angle.', [90 - s.lambda, 'the fraction is upside down. The lead goes on top, because the lead angle is measured from the direction round the worm.'], [Math.atan(s.px / (Math.PI * s.d1)) / DEG, 'the axial pitch was used. Use the lead, which is the starts times the axial pitch.'], [Math.atan(s.lead / s.d1) / DEG, 'π is missing below the line. The distance once round the worm is π times its pitch diameter.'], [Math.atan((2 * s.lead) / (Math.PI * s.d1)) / DEG, 'the radius of the worm was used. Go once round with the pitch diameter.'], [s.lambda * DEG, 'this is in radians. Give the angle in degrees.']);

const w1 = showHelical('W1'), p1 = showHelical('P1'), w2 = showBevel('W2'), p2 = showBevel('P2'), w3 = showWorm('W3'), p3 = showWorm('P3'), right = showBevel('R');
const helicalSteps = (s: H): string[] => [
  `With straight teeth the distance would be mn × (z1 + z2) / 2 = ${s.moduleMm} × (${s.z1} + ${s.z2}) / 2 = ${mm(s.spur)}.`,
  `Tilting the teeth makes both pitch diameters larger by the factor 1/cos β. So cos β is the straight distance over the real one: ${fig(s.spur, 2)} / ${s.distance} = ${fig(s.cos, 5)}.`,
  `The helix angle is the angle with this cosine: β = cos⁻¹(${fig(s.cos, 5)}) = ${deg(s.beta)}.`,
  `The module across the shaft is larger than the normal module: mt = mn / cos β = ${s.moduleMm} / ${fig(s.cos, 5)} = ${fig(s.mt, 4)} mm.`,
  `Each pitch diameter is mt times the teeth: d1 = ${fig(s.mt, 4)} × ${s.z1} = ${mm(s.d1)} and d2 = ${fig(s.mt, 4)} × ${s.z2} = ${mm(s.d2)}.`,
  `The helix angle cancels in the ratio, and outside teeth reverse the motion: ω2/ω1 = −${s.z1} / ${s.z2} = ${fig(s.e, 4)}.`,
  `The driver turns anticlockwise, so its speed is positive: n2 = −${s.z1} / ${s.z2} × ${s.rpm} = ${rpm(s.n2)}. The driven gear turns clockwise.`];
const helicalFields = (s: H) => [num('beta', 'Helix angle, β', '°', s.beta, 2, ANGLE), num('d1', 'Pitch diameter of the driver', 'mm', s.d1, 2, FINE), num('ratio', 'ω2/ω1, with its sign', '', s.e, 4, FINE), num('n2', 'Speed of the driven gear (anticlockwise positive)', 'rev/min', s.n2, 1, FINE)];
const helicalGiven = (s: H) => [`Normal module ${s.moduleMm} mm`, `Driver: ${s.z1} teeth`, `Driven gear: ${s.z2} teeth`, `Centre distance: ${s.distance} mm`, `Driver speed: ${s.rpm} rev/min anticlockwise`];
const bevelSteps = (s: B): string[] => [
  'The two pitch cones touch along one line and share the point where the shafts meet. So the two cone angles add up to the shaft angle.',
  `The rims move at equal speeds and the cones share one edge, so tan γ1 = sin Σ / (z2/z1 + cos Σ). At 90° this is simply z1/z2.`,
  `Put in the numbers: tan γ1 = sin ${s.sigma}° / (${s.z2} / ${s.z1} + cos ${s.sigma}°) = ${fig(Math.tan(s.g1 * DEG), 5)}.`,
  `The first cone angle is γ1 = tan⁻¹(${fig(Math.tan(s.g1 * DEG), 5)}) = ${deg(s.g1)}.`,
  `The second is what is left of the shaft angle: γ2 = ${s.sigma} − ${fig(s.g1, 2)} = ${deg(s.g2)}.`,
  `The same number of teeth pass on both gears, whatever the shaft angle. The size of ω2/ω1 is ${s.z1} / ${s.z2} = ${fig(s.e, 4)}.`,
  `The driven gear turns at ${s.rpm} × ${s.z1} / ${s.z2} = ${rpm(s.n2)}.`];
const bevelFields = (s: B) => [num('g1', 'Pitch cone angle of the driver, γ1', '°', s.g1, 2, ANGLE), num('g2', 'Pitch cone angle of the driven gear, γ2', '°', s.g2, 2, ANGLE), num('n2', 'Speed of the driven gear' + SIZE, 'rev/min', s.n2, 1, FINE)];
const bevelGiven = (s: B) => [`Driver: ${s.z1} teeth`, `Driven gear: ${s.z2} teeth`, `Shaft angle: ${s.sigma}°`, `Driver speed: ${s.rpm} rev/min`];
const wormSteps = (s: W): string[] => [
  `One turn of the worm moves one tooth of the wheel for every start. The size of ω2/ω1 is ${s.starts} / ${s.z} = ${fig(s.e, 4)}.`,
  `The wheel turns at ${s.rpm} × ${s.starts} / ${s.z} = ${rpm(s.n2)}.`,
  `The threads are one axial pitch apart: π × ${s.moduleMm} = ${fig(s.px, 4)} mm.`,
  `In one turn a thread moves one pitch for every start. This is the lead: ${s.starts} × ${fig(s.px, 4)} = ${fig(s.lead, 3)} mm.`,
  `Unroll one turn: the thread rises by the lead over the distance π × ${s.d1} = ${fig(Math.PI * s.d1, 3)} mm. So tan λ = ${fig(s.lead, 3)} / ${fig(Math.PI * s.d1, 3)} = ${fig(s.starts / s.q, 4)}.`,
  `The lead angle is λ = tan⁻¹(${fig(s.starts / s.q, 4)}) = ${deg(s.lambda)}.`];
const wormFields = (s: W) => [num('n2', 'Speed of the wheel' + SIZE, 'rev/min', s.n2, 1, FINE), num('lead', 'Lead of the worm', 'mm', s.lead, 2, FINE), num('lambda', 'Lead angle, λ', '°', s.lambda, 2, ANGLE)];
const wormGiven = (s: W) => [`Worm: ${s.starts} starts, pitch diameter ${s.d1} mm`, `Wheel: ${s.z} teeth`, `Axial module: ${s.moduleMm} mm`, `Speed of the worm: ${s.rpm} rev/min`];

export const solved: readonly GearProblem[] = [
  { id: 'G07-W1', kind: 'worked', prompt: 'Two parallel shafts carry a helical pair. Find the helix angle that fits the centre distance, the pitch diameter of the driver, ω2/ω1 and the driven speed.', given: helicalGiven(w1), figure: 'helical', fields: helicalFields(w1), methods: [{ name: 'Solution', steps: helicalSteps(w1) }], slip: '', explanation: '' },
  { id: 'G07-P1', kind: 'practice', prompt: 'Another helical pair joins two parallel shafts. Find the helix angle, the pitch diameter of the driver, ω2/ω1 and the driven speed. Give ω2/ω1 to four decimals.', given: helicalGiven(p1), fields: helicalFields(p1), methods: [{ name: 'Solution', steps: helicalSteps(p1) }],
    advice: { beta: betaAdvice(p1), d1: wrong('divide the normal module by cos β to get the transverse module. Then multiply by the teeth.', [p1.moduleMm * p1.z1, 'the normal module was used. Across the shaft the module is larger, mn / cos β.'], [p1.moduleMm * p1.z1 * p1.cos, 'the normal module was multiplied by cos β. It should be divided, because tilted teeth make the pitch diameter larger.'], [p1.d1 / 2, 'this is the pitch radius. The transverse module times the teeth gives the diameter.'], [p1.d2, 'this is the pitch diameter of the driven gear.']), ratio: helicalRatio(p1), n2: helicalSpeed(p1, p1.rpm) },
    hint: 'What would the centre distance be with straight teeth? Compare it with the real one.', slip: '', explanation: 'The helix angle makes the pair fit the distance. It does not change the speeds.' },
  { id: 'G07-W2', kind: 'worked', prompt: 'Two shafts meet at an angle and carry a bevel pair. Find the two pitch cone angles and the driven speed.', given: bevelGiven(w2), figure: 'bevel', fields: bevelFields(w2), methods: [{ name: 'Solution', steps: bevelSteps(w2) }], slip: '', explanation: '' },
  { id: 'G07-P2', kind: 'practice', prompt: 'A bevel pair joins two shafts that meet at more than 90°. Find the two pitch cone angles and the driven speed.', given: bevelGiven(p2), fields: bevelFields(p2), methods: [{ name: 'Solution', steps: bevelSteps(p2) }],
    advice: { g1: coneAdvice(p2, 1), g2: coneAdvice(p2, 2), n2: bevelSpeed(p2) }, hint: 'The cosine of an angle larger than 90° is negative. The two cone angles add up to the shaft angle.', slip: '', explanation: 'The larger gear has the larger cone angle, and the two angles add up to the shaft angle.' },
  { id: 'G07-W3', kind: 'worked', prompt: 'A worm drives a wheel. The shafts cross at 90° without meeting. Find the speed of the wheel, the lead of the worm and its lead angle.', given: wormGiven(w3), figure: 'worm', fields: wormFields(w3), methods: [{ name: 'Solution', steps: wormSteps(w3) }], slip: '', explanation: '' },
  { id: 'G07-P3', kind: 'practice', prompt: 'Another worm drives a wheel. The shafts cross at 90° without meeting. Find the speed of the wheel, the lead and the lead angle.', given: wormGiven(p3), fields: wormFields(p3), methods: [{ name: 'Solution', steps: wormSteps(p3) }],
    advice: { n2: wormSpeed(p3), lead: leadAdvice(p3), lambda: lambdaAdvice(p3) }, hint: 'Count the starts, not the diameter, for the speed. The diameter is needed only for the lead angle.', slip: '', explanation: 'The starts and the wheel teeth set the speed. The diameter of the worm changes only the lead angle.' },
];

const t3 = LAYOUTS.T3[1].point, gap3 = 1000 * axesOf(LAYOUTS.T3).shaftDistance_m;
const layoutItem = (id: 'T1' | 'T2', prompt: string): GearProblem => { const k = kindOf(LAYOUTS[id as LayoutId]);
  return { id: 'G07-' + id, kind: 'item', lo: 'LO1', prompt, figure: 'layout' + id, fields: [choice('lie', 'How do the two shafts lie?', LIE_OPTIONS, k), choice('family', 'Which gears suit them?', FAMILY_OPTIONS, k)], advice: { lie: LIE_REPLIES, family: FAMILY_REPLIES }, slip: '',
    explanation: k === 1 ? 'The centre lines meet, so two cones that share this point can roll on each other. The angle does not have to be 90°.' : 'The shafts cross without meeting, so neither cylinders side by side nor cones with a common point can work.' }; };
const t4 = showHelical('T4'), t5 = showBevel('T5'), t6 = showWorm('T6'), t7 = showHelical('T7'), t8 = showBevel('T8'), t9 = showWorm('T9');
export const items: readonly GearProblem[] = [
  layoutItem('T1', 'The drawing shows two shafts from above and from the front. The two views are lined up.'),
  layoutItem('T2', 'The drawing shows two other shafts from above and from the front.'),
  { id: 'G07-T3', kind: 'item', lo: 'LO1', prompt: `Points are given as (x, y, z) in mm. Shaft 1 runs along the z axis. Shaft 2 passes through the points (${t3.join(', ')}) and (${t3[0]}, ${t3[1]}, ${t3[2] + 150}). How far apart are the centre lines, and which gears suit the shafts?`,
    fields: [num('gap', 'Shortest distance between the centre lines', 'mm', gap3, 2, FINE), choice('family', 'Which gears suit them?', FAMILY_OPTIONS, kindOf(LAYOUTS.T3))],
    advice: { gap: wrong('the shortest distance is square to both shafts. Use only the two coordinates across the shafts.', [Math.hypot(...t3), 'the z coordinate was included. Moving along a shaft does not bring it closer to the other one.'], [t3[0] + t3[1], 'the two coordinates were added. They are at right angles, so use the square root of the sum of their squares.'], [t3[2], 'this is a distance along the shaft, not between the shafts.']), family: FAMILY_REPLIES }, slip: '', explanation: 'Parallel shafts keep the same distance everywhere, so two cylinders can roll on each other.' },
  { id: 'G07-T4', kind: 'item', lo: 'LO2', prompt: 'A helical pair joins two parallel shafts. Find ω2/ω1 and the speed of the driven gear.', given: [`Normal module ${t4.moduleMm} mm, centre distance ${t4.distance} mm`, `Driver: ${t4.z1} teeth, ${t4.rpm} rev/min clockwise`, `Driven gear: ${t4.z2} teeth`],
    fields: [num('ratio', 'ω2/ω1, with its sign', '', t4.e, 3, FINE), num('n2', 'Speed of the driven gear (anticlockwise positive)', 'rev/min', -t4.n2, 1, FINE)], advice: { ratio: helicalRatio(t4), n2: helicalSpeed(t4, -t4.rpm) }, slip: '', explanation: 'Only the tooth counts are needed. The driver turns clockwise, so the driven gear turns anticlockwise.' },
  { id: 'G07-T5', kind: 'item', lo: 'LO2', prompt: 'A bevel pair joins two shafts that meet. Find the size of ω2/ω1 and the speed of the driven gear.', given: bevelGiven(t5),
    fields: [num('ratio', 'Size of ω2/ω1' + SIZE, '', t5.e, 3, FINE), num('n2', 'Speed of the driven gear' + SIZE, 'rev/min', t5.n2, 1, FINE)],
    advice: { ratio: wrong('divide the teeth of the driver by the teeth of the driven gear.', [1 / t5.e, FLIPPED], [-t5.e, 'this box is for the size only. Leave out the sign.'], [t5.g1 / t5.g2, 'the cone angles were divided. The speeds follow the tooth counts.']), n2: bevelSpeed(t5) }, slip: '', explanation: 'The shaft angle is not needed for the speeds. It sets the cone angles.' },
  { id: 'G07-T6', kind: 'item', lo: 'LO2', prompt: 'A worm drives a wheel. Find the size of ω2/ω1, wheel over worm, and the speed of the wheel. Then a new pair is made. Its worm has twice the diameter, with the same starts and module, and its wheel has the same number of teeth. What happens to the speed of the wheel?', given: wormGiven(t6),
    fields: [num('ratio', 'Size of ω2/ω1' + SIZE, '', t6.e, 4, FINE), num('n2', 'Speed of the wheel' + SIZE, 'rev/min', t6.n2, 1, FINE), choice('thick', 'With the thicker worm, the speed of the wheel', ['doubles', 'halves', 'stays the same'], 2)],
    advice: { ratio: wormRatio(t6), n2: wormSpeed(t6), thick: ['a thicker worm has a faster rim, but its rim slides across the wheel teeth. Think about how far a thread moves along the worm in one turn.', 'this would be true if the lead became half as long. Think about which numbers set the lead.', ''] }, slip: '', explanation: 'The lead depends on the starts and the module, so the thicker worm still moves the same number of teeth in each turn.' },
  { id: 'G07-T7', kind: 'item', lo: 'LO3', prompt: 'Two parallel shafts must be joined by a helical pair. Which helix angle fits the centre distance?', given: [`Normal module ${t7.moduleMm} mm`, `${t7.z1} and ${t7.z2} teeth`, `Centre distance ${t7.distance} mm`], fields: [num('beta', 'Helix angle, β', '°', t7.beta, 2, ANGLE)], advice: { beta: betaAdvice(t7) }, slip: '', explanation: 'The cosine of the helix angle is the straight-tooth distance over the real distance.' },
  { id: 'G07-T8', kind: 'item', lo: 'LO3', prompt: 'Find the two pitch cone angles of this bevel pair.', given: [`Driver: ${t8.z1} teeth`, `Driven gear: ${t8.z2} teeth`, `Shaft angle: ${t8.sigma}°`], fields: bevelFields(t8).slice(0, 2), advice: { g1: coneAdvice(t8, 1), g2: coneAdvice(t8, 2) }, slip: '', explanation: 'The two angles add up to the shaft angle, and the gear with more teeth has the larger one.' },
  { id: 'G07-T9', kind: 'item', lo: 'LO3', prompt: 'Find the lead and the lead angle of this worm.', given: [`${t9.starts} starts`, `Axial module ${t9.moduleMm} mm`, `Pitch diameter ${t9.d1} mm`], fields: wormFields(t9).slice(1), advice: { lead: leadAdvice(t9), lambda: lambdaAdvice(t9) }, slip: '', explanation: 'The lead is the starts times π times the module. Its ratio to the distance round the worm is the tangent of the lead angle.' },
];
export const ASSESSMENT_NOTE = 'The driver is always gear 1. For parallel shafts anticlockwise is positive. For bevel and worm pairs only the size of a speed is asked. Give at least three figures. Draft questions, faculty review pending.';
export const RIGHT_ANGLE = right;

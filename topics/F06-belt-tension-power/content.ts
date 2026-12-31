// F06 written problems: three worked examples, three practice problems and eight assessment questions.
// Every answer a learner is marked against, every common-slip value and every computed number in the text comes from model.ts; only
// the given data of a case, and arithmetic on it or on the model's outputs, is written here. tests/content.test.ts compares each
// number with draft/fixtures.json, which the independent reference wrote without the model. The wording is the draft manuscript's.
import type { Advice, GearProblem } from '../../src/shared/gears/lesson';
import { choice, num } from '../../src/shared/learning/authoring';
import type { NumberField } from '../../src/shared/learning/grade';
import { wrapRatio } from './model';
import type { F06Data } from './model';
import {
  DEG, DRIVE, LIMIT_N, PRESET, V_BELT, dataOf, degrees, fig, force, given, kilowatts, limitInput, loadInput, percent,
  ratio, requiredInput, speed,
} from './view';
import type { Belt } from './view';

/** A problem with its two hints kept apart, for a page that can show one at a time. `hint` holds both. */
export type F06Problem = GearProblem & { readonly hints?: readonly [string, string]; readonly find?: string };

// Answer margins of SSOT 3.6: a fixed part plus a part of the unrounded value.
type Margin = { readonly fixed: number; readonly part: number };
export const MARGINS = {
  tension: { fixed: 0.5, part: 0.002 }, power: { fixed: 0.005, part: 0.005 }, ratio: { fixed: 0.002, part: 0.002 },
  speed: { fixed: 0.02, part: 0.002 }, angle: { fixed: 0.1, part: 0.002 }, percent: { fixed: 0.1, part: 0.02 },
} as const satisfies Readonly<Record<string, Margin>>;
const margin = (value: number, m: Margin): Partial<NumberField> => ({ abs: m.fixed + m.part * Math.abs(value) });
const field = (id: string, label: string, unit: string, value: number, decimals: number, m: Margin) => num(id, label, unit, value, decimals, margin(value, m));

const tensionField = (id: string, label: string, x_N: number, decimals = 1) => field(id, label, 'N', x_N, decimals, MARGINS.tension);
const powerField = (id: string, label: string, p_W: number) => field(id, label, 'kW', p_W / 1000, 2, MARGINS.power);
const ratioField = (id: string, label: string, r: number) => field(id, label, '', r, 3, MARGINS.ratio);
const speedField = (id: string, label: string, v: number) => field(id, label, 'm/s', v, 2, MARGINS.speed);
const countField = (id: string, label: string, n: number) => num(id, label, '', n, 0, { integer: true });

export const PULLEYS = ['The small pulley', 'The large pulley'] as const;
export const BELT_STATES = ['holds', 'is on the point of slipping', 'slips'] as const;
export const PAIR_STATES = ['holds', 'is on the point of slipping', 'is impossible'] as const;
const STATE_INDEX = { holding: 0, 'on-the-point-of-slipping': 1, slipping: 2 } as const;
const stateIndex = (d: F06Data): number => {
  if (d.slipState === undefined || d.slipState === 'no-grip') throw new Error('F06 content: a case with no grip.');
  return STATE_INDEX[d.slipState];
};
const stateField = (id: string, label: string, options: readonly string[], d: F06Data) => choice(id, label, options, stateIndex(d));
const pulleyField = (d: F06Data) => choice('pulley', 'Slips first', PULLEYS, d.governingPulley === 'driven' ? 1 : 0);

const wrong = (otherwise: string, ...slips: readonly (readonly [number, string])[]): Advice => ({ otherwise, slips: slips.map(([value, says]) => ({ value, says })) });

// The cases, as the problems give them. P001, P002 and P005 are the preset drive.

export const CASES = {
  P002: { loadW: 20_000 },
  P003: { mu: 0.25, wrapDeg: 160, massPerMetre: 0.5, speedMPerS: 15, loadW: 7500 },
  P004: { mu: 0.28, grooveDeg: 38, wrapDeg: 150, massPerMetre: 0.4, speedMPerS: 20, limitN: 1200, loadW: 40_000 },
  P005: { slackenedN: 400, loadW: 3000 },
  P006: { mu: 0.35, wrapDeg: 170, massPerMetre: 0.25, speedMPerS: 12, limitN: 800, initialN: 500, loadW: 2500 },
  P101: { mu: 0.3, wrapDeg: 160, massPerMetre: 0.2, speedMPerS: 10, a: [600, 300], b: [650, 290] },
  P102: { mu: 0.25, wrapDeg: 158, largeWrapDeg: 202 },
  P103: { mu: 0.25, wrapDeg: 170, massPerMetre: 0.4, speedMPerS: 15, limitN: 1000 },
  P104: { mu: 0.3, wrapDeg: 165, massPerMetre: 0.3, speedMPerS: 12, limitN: 1500, loadW: 12_000 },
  P105: { mu: 0.3, wrapDeg: 160, massPerMetre: 0.3, speedMPerS: 10, initialN: 450, loadW: 3000, limitN: 700 },
  P106: { mu: 0.3, wrapDeg: 170, massPerMetre: 0.5, limitN: 1200 },
  P107: { mu: 0.25, grooveDeg: 40, wrapDeg: 150 },
  P108: { mu: 0.3, grooveDeg: 36, wrapDeg: 160, massPerMetre: 0.25, speedMPerS: 18, limitN: 700, loadW: 25_000 },
} as const;

interface BeltCase { readonly mu: number; readonly wrapDeg: number; readonly massPerMetre?: number; readonly speedMPerS?: number; readonly grooveDeg?: number }
/**
 * The belt of a case, with its one wrap: no key for a second pulley. A case that gives no mass or speed asks for nothing that
 * depends on them.
 */
export const beltOf = (c: BeltCase): Belt => ({
  ...(c.grooveDeg === undefined ? { section: 'flat' as const } : { section: 'v-belt' as const, grooveAngleRad: c.grooveDeg * DEG }),
  frictionCoefficient: c.mu, wrapDriverRad: c.wrapDeg * DEG, beltMassPerMetre: c.massPerMetre ?? 0, beltSpeedMPerS: c.speedMPerS ?? 1,
});
/** A case's tensions at its limit. */
const limitOf = (c: BeltCase & { readonly limitN: number }, change: Partial<Belt> = {}): F06Data =>
  dataOf({ ...beltOf(c), ...change, given: 'tension-limit', tensionLimitN: c.limitN });
const loadOf = (c: BeltCase, initialTensionN: number, loadPowerW: number, change: Partial<Belt> = {}): F06Data =>
  dataOf({ ...beltOf(c), ...change, given: 'initial-tension', initialTensionN, loadPowerW });
const neededOf = (c: BeltCase, loadPowerW: number, tensionLimitN?: number, change: Partial<Belt> = {}): F06Data =>
  dataOf({ ...beltOf(c), ...change, given: 'power-required', loadPowerW, ...(tensionLimitN === undefined ? {} : { tensionLimitN }) });
const pairOf = (c: BeltCase, [tightTensionN, slackTensionN]: readonly [number, number]): F06Data =>
  dataOf({ ...beltOf(c), given: 'tension-pair', tightTensionN, slackTensionN });
const ratioAt = (frictionCoefficient: number, wrapRad: number): number => {
  const r = wrapRatio({ frictionCoefficient, wrapRad });
  if (r.status !== 'valid') throw new Error('F06 content: ' + r.code);
  return r.limitingRatio;
};
const NO_MASS = { beltMassPerMetre: 0 } as const;

const kWFig = (p_W: number): string => `${kilowatts(p_W)} kW`;
/** The result of a product, in the watts it comes out in and then in kilowatts. */
const wFig = (p_W: number): string => `${fig(p_W, 0)} W = ${kWFig(p_W)}`;
const nFig = (x_N: number): string => `${force(x_N)} N`;
const degFig = (rad: number): string => `${degrees(rad)}°`;
const vFig = (v: number): string => `${speed(v)} m/s`;
const kWGiven = (p_W: number): string => `${given(p_W / 1000)} kW`;
const sin = (d: number): number => Math.sin(d * DEG);
/** θ in radians, to the places a solution quotes. */
const rad = (d: number, places: number): string => fig(d * DEG, places);

// ---------------------------------------------------------------- worked problems

const preset = dataOf(), presetNoMass = dataOf(limitInput(NO_MASS));
const muP = PRESET.frictionCoefficient, mP = PRESET.beltMassPerMetre, vP = PRESET.beltSpeedMPerS;
const theta1 = PRESET.wrapDriverRad, theta2 = PRESET.wrapDrivenRad!;
const T1 = preset.tightTensionN!, T2 = preset.slackTensionN!, Tc = preset.centrifugalTensionN, R = preset.limitingRatio;
const driveWords = `pulleys ${DRIVE.driverDiameterMm} and ${DRIVE.drivenDiameterMm} mm, shafts ${DRIVE.centreDistanceMm / 1000} m apart, belt at ${vFig(vP)}`;

const vee = dataOf(limitInput(V_BELT));
const flatBelts = dataOf(requiredInput(CASES.P002.loadW, {}, LIMIT_N));
const veeBelts = dataOf(requiredInput(CASES.P002.loadW, V_BELT, LIMIT_N));
const best = dataOf(limitInput({ beltSpeedMPerS: preset.bestSpeedMPerS! }));

const c5 = CASES.P005;
const T0 = preset.initialTensionN!;
const held = dataOf(loadInput(T0, c5.loadW, {}, LIMIT_N));
const slack5 = dataOf(loadInput(c5.slackenedN, c5.loadW, {}, LIMIT_N));
const range5 = dataOf(requiredInput(c5.loadW, {}, LIMIT_N));
const pull5 = held.rimPullN!, half5 = held.halfRimPullN!;

const worked: readonly F06Problem[] = [
  {
    id: 'F06-P001', kind: 'worked', figure: 'p001', slip: '', explanation: '',
    find: 'The pulley that slips first; T_c and T₂; P and T₀; P with the mass left out and its error.',
    prompt: `The drive of Belt geometry (${driveWords}) uses a flat belt of ${fig(mP, 2)} kg per metre with μ = ${fig(muP, 2)} on both pulleys. The belt may carry at most ${LIMIT_N} N. (a) Which pulley slips first? (b) Find the centrifugal tension and the slack-side tension when the tight side is at its limit. (c) What power can the belt carry, and what initial tension goes with it? (d) What would you get with the belt's mass left out?`,
    given: [`wraps ${degFig(theta1)} (small pulley) and ${degFig(theta2)} (large pulley), v = ${vFig(vP)}`, `m = ${fig(mP, 2)} kg/m, μ = ${fig(muP, 2)}, Tₘₐₓ = ${LIMIT_N} N`],
    fields: [
      pulleyField(preset), tensionField('tc', 'Centrifugal tension', Tc), tensionField('t2', 'Slack-side tension', T2),
      powerField('p', 'Power the belt can carry', preset.powerW!), tensionField('t0', 'Initial tension (approximate)', T0),
      powerField('p0', "Power with the belt's mass left out", preset.powerMassIgnoredW!),
      field('err', 'That is too high by', '%', preset.massErrorPercent!, 1, MARGINS.percent),
    ],
    methods: [{ name: 'Solution', steps: [
      `Wraps in radians. Small pulley ${degFig(theta1)} = ${fig(theta1, 3)} rad; large ${degFig(theta2)} = ${fig(theta2, 3)} rad.`,
      `Limits. e^(${fig(muP, 2)} × ${fig(theta1, 3)}) = ${ratio(R)} (${fig(R, 4)}) and e^(${fig(muP, 2)} × ${fig(theta2, 3)}) = ${ratio(ratioAt(muP, theta2))}. The small pulley holds less, so it slips first.`,
      `Centrifugal tension. T_c = m v² = ${fig(mP, 2)} × ${speed(vP)}² = ${nFig(Tc)}.`,
      `Slack side. At the point of slipping (T₁ − T_c)/(T₂ − T_c) = ${ratio(R)}, so T₂ = ${force(Tc)} + (${LIMIT_N} − ${force(Tc)})/${fig(R, 4)} = ${force(Tc)} + ${force(T2 - Tc)} = ${nFig(T2)}.`,
      `Power. Rim pull ${force(T1)} − ${force(T2)} = ${nFig(preset.rimPullN!)}. P = ${fig(preset.rimPullN!, 2)} × ${fig(vP, 4)} = ${wFig(preset.powerW!)}.`,
      `Initial tension. T₀ = (${fig(T1, 3)} + ${fig(T2, 3)})/2 = ${fig(T0, 3)} N, that is ${nFig(T0)}. (approximate)`,
      `Mass left out. T₂ = ${LIMIT_N}/${fig(R, 4)} = ${nFig(presetNoMass.slackTensionN!)} and P = (${LIMIT_N} − ${fig(presetNoMass.slackTensionN!, 2)}) × ${fig(vP, 4)} = ${wFig(preset.powerMassIgnoredW!)}, which is ${percent(preset.massErrorPercent!)} % too high.`,
      `Meaning. The belt can carry ${kWFig(preset.powerW!)}. A motor that asks for more makes it slip on the small pulley, even though the belt is whole. Compare gripping tensions: the whole tensions, ${force(T1)} and ${nFig(T2)}, are in the ratio ${ratio(T1 / T2)}, not ${ratio(R)}.`,
    ] }],
  },
  {
    id: 'F06-P002', kind: 'worked', figure: 'p002', slip: '', explanation: '',
    find: 'v for most power, P there, v for no power; μₑ, limiting ratio, T₂ and P for the V-belt; numbers of belts.',
    prompt: `A flat belt of ${fig(mP, 2)} kg per metre, with μ = ${fig(muP, 2)}, runs on a smaller wrap of ${degFig(theta1)} and may carry at most ${LIMIT_N} N. (a) At what speed does it carry the most power, how much, and at what speed can it carry nothing? (b) A V-belt of the same mass and tension limit runs in a ${given(V_BELT.grooveAngleRad / DEG)}° groove on the same wrap at ${vFig(vP)}. Find its effective coefficient, its limiting ratio, its slack side and its power. (c) A machine needs ${kWGiven(CASES.P002.loadW)} at ${vFig(vP)}. How many flat belts, and how many V-belts? The belts run side by side and share the load equally; each behaves like the single belt above.`,
    given: [`m = ${fig(mP, 2)} kg/m, Tₘₐₓ = ${LIMIT_N} N, μ = ${fig(muP, 2)}, wrap ${degFig(theta1)}`, `V groove 2β = ${given(V_BELT.grooveAngleRad / DEG)}°, load ${kWGiven(CASES.P002.loadW)}`],
    fields: [
      speedField('vb', 'Speed for the most power', preset.bestSpeedMPerS!), powerField('pb', 'Most power', preset.bestPowerW!),
      speedField('v0', 'Speed with no power', preset.noPowerSpeedMPerS!), ratioField('me', 'V-belt effective coefficient', vee.effectiveCoefficient),
      ratioField('r', 'V-belt limiting ratio', vee.limitingRatio), tensionField('t2', 'V-belt slack side', vee.slackTensionN!),
      powerField('pv', 'V-belt power', vee.powerW!), countField('nf', 'Flat belts needed', flatBelts.beltsNeeded!),
      countField('nv', 'V-belts needed', veeBelts.beltsNeeded!),
    ],
    methods: [{ name: 'Solution', steps: [
      `Best speed. The power is greatest where Tₘₐₓ = 3 m v²: v = √(${LIMIT_N}/(3 × ${fig(mP, 2)})) = ${vFig(preset.bestSpeedMPerS!)}. There T_c = ${nFig(best.centrifugalTensionN)}.`,
      `Most power. P = (${LIMIT_N} − ${given(best.centrifugalTensionN)})(1 − 1/${fig(R, 4)}) × ${fig(preset.bestSpeedMPerS!, 3)} = ${wFig(preset.bestPowerW!)}. (exact for the model)`,
      `No power. When m v² = Tₘₐₓ: v = √(${LIMIT_N}/${fig(mP, 2)}) = ${vFig(preset.noPowerSpeedMPerS!)}.`,
      `V-belt. β = ${given(V_BELT.grooveAngleRad / DEG / 2)}°, so μₑ = ${fig(muP, 2)}/sin ${given(V_BELT.grooveAngleRad / DEG / 2)}° = ${fig(vee.effectiveCoefficient, 5)}, that is ${ratio(vee.effectiveCoefficient)}. The limiting ratio is e^(${fig(vee.effectiveCoefficient, 5)} × ${fig(theta1, 5)}) = ${ratio(vee.limitingRatio)}.`,
      `V-belt at ${vFig(vP)}. T₂ = ${force(Tc)} + ${force(T1 - Tc)}/${ratio(vee.limitingRatio)} = ${nFig(vee.slackTensionN!)}. Rim pull ${force(T1)} − ${force(vee.slackTensionN!)} = ${nFig(vee.rimPullN!)}, so P = ${fig(vee.rimPullN!, 2)} × ${fig(vP, 4)} = ${wFig(vee.powerW!)}, ${fig(vee.powerW! / preset.powerW!, 2)} times the flat belt's.`,
      `Number of belts. One flat belt carries ${fig(preset.powerW! / 1000, 3)} kW: ${given(CASES.P002.loadW / 1000)}/${fig(preset.powerW! / 1000, 3)} = ${fig(flatBelts.beltsNeededExact!, 3)}, so ${flatBelts.beltsNeeded} flat belts. One V-belt carries ${fig(vee.powerW! / 1000, 3)} kW: ${given(CASES.P002.loadW / 1000)}/${fig(vee.powerW! / 1000, 3)} = ${fig(veeBelts.beltsNeededExact!, 3)}, so ${veeBelts.beltsNeeded} V-belts.`,
      'Meaning. Round the number of belts up: part of a belt cannot be fitted, and fewer belts would slip.',
    ] }],
  },
  {
    id: 'F06-P005', kind: 'worked', figure: 'p005', slip: '', explanation: '',
    find: `The state at each initial tension; the wrap needed; the slip power at ${c5.slackenedN} N; the least and most initial tension.`,
    prompt: `A flat belt of ${fig(mP, 2)} kg per metre, with μ = ${fig(muP, 2)} on both pulleys, runs at ${vFig(vP)} on a smaller wrap of ${degFig(theta1)} and may carry at most ${LIMIT_N} N. It is set up with an initial tension of ${nFig(T0)} and drives a ${kWGiven(c5.loadW)} load. (a) Does it hold, and how much of the wrap does it need? (b) In service the belt stretches and its initial tension falls to ${c5.slackenedN} N. Does it still hold ${kWGiven(c5.loadW)}? At what load does it slip? (c) What range of initial tension carries ${kWGiven(c5.loadW)} without the tight side passing ${LIMIT_N} N?`,
    given: [`T₀ = ${nFig(T0)}, then ${c5.slackenedN} N; P = ${kWGiven(c5.loadW)}`, `μ = ${fig(muP, 2)}, m = ${fig(mP, 2)} kg/m, wrap ${degFig(theta1)}`, `v = ${vFig(vP)}, T_c = ${nFig(Tc)}, limiting ratio ${ratio(R)}, Tₘₐₓ = ${LIMIT_N} N`],
    fields: [
      tensionField('t1', `Tight side at ${nFig(T0)}`, held.tightTensionN!), tensionField('t2', `Slack side at ${nFig(T0)}`, held.slackTensionN!),
      ratioField('r', `Gripping ratio at ${nFig(T0)}`, held.grippingRatio!), stateField('state', `At ${nFig(T0)} the belt`, BELT_STATES, held),
      field('wrap', 'Wrap needed', '°', held.wrapNeededRad! / DEG, 1, MARGINS.angle),
      stateField('state400', `At ${c5.slackenedN} N the belt`, BELT_STATES, slack5),
      powerField('ps', `Slip power at ${c5.slackenedN} N`, slack5.slipPowerW!),
      tensionField('lo', `Least initial tension for ${kWGiven(c5.loadW)} (approximate)`, range5.leastInitialTensionN!),
      tensionField('hi', `Most initial tension for ${kWGiven(c5.loadW)} (approximate)`, range5.mostInitialTensionN!),
    ],
    methods: [{ name: 'Solution', steps: [
      `Rim pull. The speed is ${fig(vP, 3)} m/s, shown rounded as ${speed(vP)}. ${c5.loadW}/${fig(vP, 3)} = ${nFig(pull5)}, and half of it is ${fig(half5, 3)} N.`,
      `Tensions. T₁ = ${fig(T0, 3)} + ${fig(half5, 3)} = ${fig(held.tightTensionN!, 3)}, so ${nFig(held.tightTensionN!)}, and T₂ = ${fig(T0, 3)} − ${fig(half5, 3)} = ${fig(held.slackTensionN!, 3)}, so ${nFig(held.slackTensionN!)}.`,
      `State. (${fig(held.tightTensionN!, 3)} − ${fig(Tc, 3)})/(${fig(held.slackTensionN!, 3)} − ${fig(Tc, 3)}) = ${ratio(held.grippingRatio!)}, below the limiting ratio ${ratio(R)}: the belt holds.`,
      `Wrap needed. ln(${fig(held.grippingRatio!, 4)})/${fig(muP, 2)} = ${fig(held.wrapNeededRad!, 4)} rad = ${degFig(held.wrapNeededRad!)} of the ${degFig(theta1)} available.`,
      `At ${c5.slackenedN} N. T₁ = ${c5.slackenedN} + ${fig(half5, 3)} = ${nFig(slack5.tightTensionN!)} and T₂ = ${c5.slackenedN} − ${fig(half5, 3)} = ${nFig(slack5.slackTensionN!)}. The ratio (${fig(slack5.tightTensionN!, 3)} − ${fig(Tc, 3)})/(${fig(slack5.slackTensionN!, 3)} − ${fig(Tc, 3)}) = ${ratio(slack5.grippingRatio!)} is above ${ratio(R)}: the belt slips.`,
      `Slip power. Pₛ = 2(T₀ − T_c)(e^(μθ) − 1)/(e^(μθ) + 1) × v = 2 × (${c5.slackenedN} − ${fig(Tc, 3)}) × ${fig(R - 1, 4)}/${fig(R + 1, 4)} × ${fig(vP, 3)} = ${wFig(slack5.slipPowerW!)}.`,
      `Least. With the belt just on the point of slipping, T₂ = ${fig(Tc, 3)} + ${fig(pull5, 3)}/${fig(R - 1, 4)} = ${fig(range5.slackTensionN!, 2)} N and T₁ = ${fig(range5.slackTensionN!, 2)} + ${fig(pull5, 2)} = ${fig(range5.tightTensionN!, 2)} N, so T₀ = (${fig(range5.tightTensionN!, 2)} + ${fig(range5.slackTensionN!, 2)})/2 = ${nFig(range5.leastInitialTensionN!)}. (approximate)`,
      `Most. T₁ = T₀ + ${force(half5)} must stay within ${LIMIT_N} N, so T₀ = ${LIMIT_N} − ${force(half5)} = ${nFig(range5.mostInitialTensionN!)}. (approximate)`,
      `Meaning. ${kWGiven(c5.loadW)} holds for any initial tension from ${nFig(range5.leastInitialTensionN!)} to ${nFig(range5.mostInitialTensionN!)}. The setting of ${nFig(T0)} is inside this range; ${c5.slackenedN} N is not.`,
    ] }],
  },
];

const bothHints = (p: F06Problem): F06Problem => ({ ...p, hint: p.hints!.join(' ') });

// ---------------------------------------------------------------- practice problems

const c3 = CASES.P003;
const d3 = neededOf(c3, c3.loadW), d3NoMass = neededOf(c3, c3.loadW, undefined, NO_MASS);
/** The wrap left in degrees: far outside the ratio entry's range, so worked out here. */
const degreesRatio = (mu: number, wrapDeg: number): number => Math.exp(mu * wrapDeg);
const c4 = CASES.P004;
const d4 = limitOf(c4), d4NoMass = limitOf(c4, NO_MASS), flat4 = limitOf({ mu: c4.mu, wrapDeg: c4.wrapDeg, massPerMetre: c4.massPerMetre, speedMPerS: c4.speedMPerS, limitN: c4.limitN });
const many4 = neededOf(c4, c4.loadW, c4.limitN);
const wholeGroove4 = limitOf(c4, { grooveAngleRad: 2 * c4.grooveDeg * DEG }).effectiveCoefficient;
const cosine4 = c4.mu / Math.cos((c4.grooveDeg / 2) * DEG);
const halfSpeed = (limitN: number, massPerMetre: number): number => Math.sqrt(limitN / (2 * massPerMetre));

const c6 = CASES.P006;
const d6 = loadOf(c6, c6.initialN, c6.loadW);
const limit6 = limitOf(c6), range6 = neededOf(c6, c6.loadW, c6.limitN), range6NoMass = neededOf(c6, c6.loadW, c6.limitN, NO_MASS);
const slip6NoMass = loadOf(c6, c6.initialN, c6.loadW, NO_MASS).slipPowerW!;
const pull6 = d6.rimPullN!, half6 = d6.halfRimPullN!, Tc6 = d6.centrifugalTensionN, R6 = d6.limitingRatio;
const power6At = (v: number, change: Partial<Belt> = {}): number => limitOf(c6, { beltSpeedMPerS: v, ...change }).powerW!;

const practice: readonly F06Problem[] = [
  {
    id: 'F06-P003', kind: 'practice', slip: '',
    find: 'e^(μθ), T_c, T₂, T₁, T₀.',
    prompt: `A flat belt must carry ${kWGiven(c3.loadW)} at ${c3.speedMPerS} m/s. μ = ${fig(c3.mu, 2)}, the wrap is ${c3.wrapDeg}° and the belt has a mass of ${given(c3.massPerMetre)} kg per metre. Find the limiting ratio, the centrifugal tension, and the least tight-side, slack-side and initial tensions that will carry the load.`,
    given: [`P = ${kWGiven(c3.loadW)}, v = ${c3.speedMPerS} m/s`, `μ = ${fig(c3.mu, 2)}, θ = ${c3.wrapDeg}°, m = ${given(c3.massPerMetre)} kg/m`],
    fields: [
      ratioField('r', 'Limiting ratio', d3.limitingRatio), tensionField('tc', 'Centrifugal tension', d3.centrifugalTensionN),
      tensionField('t2', 'Least slack-side tension', d3.slackTensionN!), tensionField('t1', 'Least tight-side tension', d3.tightTensionN!, 0),
      tensionField('t0', 'Least initial tension (approximate)', d3.initialTensionN!),
    ],
    hints: ['The rim pull is P/v. With the least tensions the belt is just on the point of slipping.', 'T₂ − T_c = rim pull / (e^(μθ) − 1).'],
    advice: {
      r: wrong('Work out e^(μθ) with θ in radians.', [degreesRatio(c3.mu, c3.wrapDeg), `Put the wrap in radians: ${c3.wrapDeg}° = ${rad(c3.wrapDeg, 3)} rad.`]),
      tc: wrong('T_c = m v².', [c3.massPerMetre * c3.speedMPerS, 'Square the speed: T_c = m v².']),
      t2: wrong('T₂ = T_c + rim pull/(e^(μθ) − 1).', [d3NoMass.slackTensionN!, "You left out the belt's mass. Add T_c to the gripping part."]),
      t1: wrong('T₁ = T₂ + rim pull.', [d3NoMass.tightTensionN!, 'Add T_c: the tight side includes the centrifugal tension.']),
      t0: wrong('T₀ = (T₁ + T₂)/2.', [d3NoMass.initialTensionN!, 'Include T_c in both tensions before taking the mean.']),
    },
    methods: [{ name: 'Full solution', steps: [
      `θ = ${c3.wrapDeg}° = ${rad(c3.wrapDeg, 6)} rad. e^(${fig(c3.mu, 2)} × ${rad(c3.wrapDeg, 6)}) = ${fig(d3.limitingRatio, 5)}, that is ${ratio(d3.limitingRatio)}.`,
      `T_c = ${given(c3.massPerMetre)} × ${c3.speedMPerS}² = ${nFig(d3.centrifugalTensionN)}.`,
      `Rim pull = ${c3.loadW}/${c3.speedMPerS} = ${nFig(d3.rimPullN!)}.`,
      `T₂ = ${force(d3.centrifugalTensionN)} + ${force(d3.rimPullN!)}/${fig(d3.limitingRatio - 1, 5)} = ${nFig(d3.slackTensionN!)}.`,
      `T₁ = ${force(d3.slackTensionN!)} + ${force(d3.rimPullN!)} = ${fig(d3.tightTensionN!, 1)} N, that is ${fig(d3.tightTensionN!, 0)} N.`,
      `T₀ = (${fig(d3.tightTensionN!, 1)} + ${force(d3.slackTensionN!)})/2 = ${nFig(d3.initialTensionN!)}. (approximate)`,
    ] }],
    explanation: 'Any less initial tension and the belt would slip. More is allowed, as long as the tight side stays within the limit.',
  },
  {
    id: 'F06-P004', kind: 'practice', slip: '',
    find: 'μₑ, limiting ratio, T_c, T₂, P per belt, number of belts; speed for most power, that power, speed for none.',
    prompt: `V-belts run in grooves of ${c4.grooveDeg}°, with μ = ${fig(c4.mu, 2)} and a wrap of ${c4.wrapDeg}°. Each has a mass of ${fig(c4.massPerMetre, 2)} kg per metre, runs at ${c4.speedMPerS} m/s and may carry ${given(c4.limitN / 1000)} kN. (a) Find the effective coefficient, the limiting ratio, the centrifugal tension, the slack side and the power one belt can carry. (b) How many belts are needed for ${kWGiven(c4.loadW)}? (c) At what speed would one belt carry the most power, how much, and at what speed none?`,
    given: [`2β = ${c4.grooveDeg}°, μ = ${fig(c4.mu, 2)}, θ = ${c4.wrapDeg}°`, `m = ${fig(c4.massPerMetre, 2)} kg/m, v = ${c4.speedMPerS} m/s, Tₘₐₓ = ${c4.limitN} N, load ${kWGiven(c4.loadW)}`],
    fields: [
      ratioField('me', 'Effective coefficient', d4.effectiveCoefficient), ratioField('r', 'Limiting ratio', d4.limitingRatio),
      tensionField('tc', 'Centrifugal tension', d4.centrifugalTensionN), tensionField('t2', 'Slack-side tension', d4.slackTensionN!),
      powerField('p', 'Power per belt', d4.powerW!), countField('n', 'Belts needed', many4.beltsNeeded!),
      speedField('vb', 'Speed for the most power', d4.bestSpeedMPerS!), powerField('pb', 'Most power per belt', d4.bestPowerW!),
      speedField('v0', 'Speed with no power', d4.noPowerSpeedMPerS!),
    ],
    hints: ['μₑ = μ/sin β, where β is half the groove angle.', 'Number of belts = load ÷ one belt’s power, rounded up. For the best speed, T_c = Tₘₐₓ/3.'],
    advice: {
      me: wrong('μₑ = μ/sin β.', [wholeGroove4, `Use half the groove angle: sin ${c4.grooveDeg / 2}°, not sin ${c4.grooveDeg}°.`], [cosine4, 'Divide by sin β, not cos β.']),
      r: wrong('e^(μₑ θ) with θ in radians.', [ratioAt(wholeGroove4, c4.wrapDeg * DEG), 'Use half the groove angle in μₑ.'],
        [ratioAt(c4.mu, c4.wrapDeg * DEG), 'For a V-belt use μₑ, not μ.']),
      tc: wrong('T_c = m v².'),
      t2: wrong('T₂ = T_c + (Tₘₐₓ − T_c)/ratio.', [d4NoMass.slackTensionN!, 'You left out the centrifugal tension.']),
      p: wrong('P = (Tₘₐₓ − T₂) v.', [d4.powerMassIgnoredW! / 1000, "You left out the belt's mass: T_c does not grip."], [flat4.powerW! / 1000, 'For a V-belt use μₑ, not μ.']),
      n: wrong('Divide the load by one belt’s power and round up.', [Math.floor(many4.beltsNeededExact!), 'Part of a belt cannot be fitted: round the number of belts up, not down.']),
      vb: wrong('v = √(Tₘₐₓ/(3m)).', [halfSpeed(c4.limitN, c4.massPerMetre), 'At the best speed T_c is a third of the limit, not a half.'],
        [d4.noPowerSpeedMPerS!, 'That is the speed at which the belt carries nothing.']),
      pb: wrong('Put T_c = Tₘₐₓ/3 and the best speed into the power formula.', [d4.powerW! / 1000, `That is the power at ${c4.speedMPerS} m/s, not at the best speed.`]),
      v0: wrong('v = √(Tₘₐₓ/m).', [d4.bestSpeedMPerS!, 'That is the best speed. No power when m v² = Tₘₐₓ.']),
    },
    methods: [{ name: 'Full solution', steps: [
      `β = ${c4.grooveDeg / 2}°, so μₑ = ${fig(c4.mu, 2)}/sin ${c4.grooveDeg / 2}° = ${fig(d4.effectiveCoefficient, 6)}, that is ${ratio(d4.effectiveCoefficient)}.`,
      `θ = ${c4.wrapDeg}° = ${rad(c4.wrapDeg, 6)} rad. Limiting ratio e^(${fig(d4.effectiveCoefficient, 6)} × ${rad(c4.wrapDeg, 6)}) = ${ratio(d4.limitingRatio)}.`,
      `T_c = ${fig(c4.massPerMetre, 2)} × ${c4.speedMPerS}² = ${nFig(d4.centrifugalTensionN)}.`,
      `T₂ = ${force(d4.centrifugalTensionN)} + (${c4.limitN} − ${force(d4.centrifugalTensionN)})/${ratio(d4.limitingRatio)} = ${nFig(d4.slackTensionN!)}. P = (${c4.limitN} − ${fig(d4.slackTensionN!, 2)}) × ${c4.speedMPerS} = ${wFig(d4.powerW!)}.`,
      `Belts: ${given(c4.loadW / 1000)}/${kilowatts(d4.powerW!)} = ${fig(many4.beltsNeededExact!, 3)}, so ${many4.beltsNeeded} belts.`,
      `Best speed √(${c4.limitN}/(3 × ${fig(c4.massPerMetre, 2)})) = ${vFig(d4.bestSpeedMPerS!)}; most power ${kWFig(d4.bestPowerW!)} per belt; no power at ${vFig(d4.noPowerSpeedMPerS!)}.`,
    ] }],
    explanation: `With the belt's mass left out you would get ${kWFig(d4.powerMassIgnoredW!)} per belt, ${percent(d4.massErrorPercent!)} % too much. At ${c4.speedMPerS} m/s the belt's mass matters.`,
  },
  {
    id: 'F06-P006', kind: 'practice', slip: '',
    find: 'T₁, T₂ and the state; the slip power; the best speed and power; the least and most initial tension.',
    prompt: `A flat belt with μ = ${fig(c6.mu, 2)} and a wrap of ${c6.wrapDeg}° runs at ${c6.speedMPerS} m/s. It has a mass of ${fig(c6.massPerMetre, 2)} kg per metre and may carry ${c6.limitN} N. It is set up with ${c6.initialN} N of initial tension and drives ${kWGiven(c6.loadW)}. (a) Find the tight and slack sides. Does it hold? (b) At what load would it slip at this initial tension? (c) At what speed could it carry the most power at its limit, and how much? (d) Over what range of initial tension does it carry ${kWGiven(c6.loadW)} without passing ${c6.limitN} N?`,
    given: [`μ = ${fig(c6.mu, 2)}, θ = ${c6.wrapDeg}°, v = ${c6.speedMPerS} m/s, m = ${fig(c6.massPerMetre, 2)} kg/m`, `T₀ = ${c6.initialN} N, P = ${kWGiven(c6.loadW)}, Tₘₐₓ = ${c6.limitN} N`],
    fields: [
      tensionField('t1', 'Tight side', d6.tightTensionN!), tensionField('t2', 'Slack side', d6.slackTensionN!),
      stateField('state', 'The belt', BELT_STATES, d6), powerField('ps', 'Slip power', d6.slipPowerW!),
      speedField('vb', 'Speed for the most power', limit6.bestSpeedMPerS!), powerField('pb', 'Most power', limit6.bestPowerW!),
      tensionField('lo', `Least initial tension for ${kWGiven(c6.loadW)} (approximate)`, range6.leastInitialTensionN!),
      tensionField('hi', `Most initial tension for ${kWGiven(c6.loadW)} (approximate)`, range6.mostInitialTensionN!),
    ],
    hints: ['T₁ and T₂ are T₀ plus and minus half the rim pull P/v. Compare (T₁ − T_c)/(T₂ − T_c) with e^(μθ).',
      `Slip power = 2(T₀ − T_c)(e^(μθ) − 1)/(e^(μθ) + 1) × v. For (d), the least setting puts the belt just on the point of slipping; the most puts the tight side at ${c6.limitN} N.`],
    advice: {
      t1: wrong('T₁ = T₀ + P/(2v).', [c6.initialN + pull6, 'Only half the rim pull is added to T₀; the other half is taken from it.']),
      t2: wrong('T₂ = T₀ − P/(2v).', [c6.initialN - pull6, 'Only half the rim pull is taken from T₀.']),
      state: ['', 'The belt is on the point of slipping only if the ratio of the gripping tensions, T − T_c, equals e^(μθ) exactly. Work out both.',
        'The belt slips only if the ratio of the gripping tensions, T − T_c, is more than e^(μθ). Work out both before you choose.'],
      ps: wrong('Use the slip power formula.', [slip6NoMass / 1000, 'Take T_c = m v² off the initial tension: only T₀ − T_c grips.']),
      vb: wrong('v = √(Tₘₐₓ/(3m)).', [halfSpeed(c6.limitN, c6.massPerMetre), 'At the best speed T_c is a third of the limit, not a half.'],
        [limit6.noPowerSpeedMPerS!, 'That is the speed with no power.']),
      pb: wrong('Put T_c = Tₘₐₓ/3 into the power formula at the limit.', [power6At(halfSpeed(c6.limitN, c6.massPerMetre)) / 1000, 'Use T_c = Tₘₐₓ/3 at the best speed.'],
        [power6At(limit6.bestSpeedMPerS!, NO_MASS) / 1000, "You left out the belt's mass."]),
      lo: wrong('T₀ = T_c + (P/(2v)) × (e^(μθ) + 1)/(e^(μθ) − 1).', [range6NoMass.leastInitialTensionN!, 'Add T_c: only the tension above T_c grips.']),
      hi: wrong('T₀ = Tₘₐₓ − P/(2v).', [c6.limitN - pull6, 'Only half the rim pull is added to T₀ on the tight side.']),
    },
    methods: [{ name: 'Full solution', steps: [
      `Rim pull ${c6.loadW}/${c6.speedMPerS} = ${nFig(pull6)}, so T₁ = ${c6.initialN} + ${force(half6)} = ${nFig(d6.tightTensionN!)} and T₂ = ${c6.initialN} − ${force(half6)} = ${nFig(d6.slackTensionN!)}.`,
      `T_c = ${fig(c6.massPerMetre, 2)} × ${c6.speedMPerS}² = ${nFig(Tc6)}. Ratio (${force(d6.tightTensionN!)} − ${force(Tc6)})/(${force(d6.slackTensionN!)} − ${force(Tc6)}) = ${ratio(d6.grippingRatio!)}, below the limiting ratio e^(${fig(c6.mu, 2)} × ${rad(c6.wrapDeg, 3)}) = ${ratio(R6)}: the belt holds. It needs only ${degFig(d6.wrapNeededRad!)} of wrap.`,
      `Slip power = 2 × (${c6.initialN} − ${force(Tc6)}) × (${fig(R6, 4)} − 1)/(${fig(R6, 4)} + 1) × ${c6.speedMPerS} = ${wFig(d6.slipPowerW!)}.`,
      `Best speed √(${c6.limitN}/(3 × ${fig(c6.massPerMetre, 2)})) = ${vFig(limit6.bestSpeedMPerS!)}; most power ${kWFig(limit6.bestPowerW!)}. No power at ${vFig(limit6.noPowerSpeedMPerS!)}.`,
      `Half the rim pull is ${fig(half6, 3)} N. Least: ${force(Tc6)} + ${fig(half6, 3)} × ${fig(R6 + 1, 5)}/${fig(R6 - 1, 5)} = ${nFig(range6.leastInitialTensionN!)}. Most: ${c6.limitN} − ${force(half6)} = ${nFig(range6.mostInitialTensionN!)}. (approximate)`,
    ] }],
    explanation: `The setting of ${c6.initialN} N is inside this range, so the belt holds, as you found in (a).`,
  },
];

export const solved: readonly F06Problem[] = [...worked, ...practice.map(bothHints)];

// ---------------------------------------------------------------- assessment

const question = (p: Omit<F06Problem, 'kind' | 'slip' | 'hint'>): F06Problem => ({ slip: '', ...p, kind: 'item', hint: p.hints!.join(' ') });

const c101 = CASES.P101, a101 = pairOf(c101, c101.a), b101 = pairOf(c101, c101.b);
/** The gripping tensions of a pair, as the figures of the pair. */
const gripping101 = (d: F06Data): readonly [string, string] => [given(d.tightGrippingTensionN!), given(d.slackGrippingTensionN!)];
const [a1, a2] = gripping101(a101), [b1, b2] = gripping101(b101);
const L101 = ratio(a101.limitingRatio), ga = ratio(a101.grippingRatio!), gb = ratio(b101.grippingRatio!);

const c102 = CASES.P102;
const d102 = dataOf({ ...beltOf(c102), wrapDrivenRad: c102.largeWrapDeg * DEG, given: 'power-required', loadPowerW: 0 });
const large102 = ratioAt(c102.mu, c102.largeWrapDeg * DEG);

const c103 = CASES.P103, d103 = limitOf(c103);
const c104 = CASES.P104, d104 = limitOf(c104), many104 = neededOf(c104, c104.loadW, c104.limitN);
const c105 = CASES.P105, d105 = loadOf(c105, c105.initialN, c105.loadW), range105 = neededOf(c105, c105.loadW, c105.limitN);
const noMass105 = loadOf(c105, c105.initialN, c105.loadW, NO_MASS), bare105 = neededOf(c105, c105.loadW, c105.limitN, NO_MASS);
const half105 = d105.halfRimPullN!, R105 = d105.limitingRatio, Tc105 = d105.centrifugalTensionN, ps105 = d105.slipPowerW!;

const c106 = CASES.P106;
const d106 = limitOf({ ...c106, speedMPerS: 1 });
const halfV106 = halfSpeed(c106.limitN, c106.massPerMetre);
const power106At = (v: number, change: Partial<Belt> = {}): number => limitOf(c106, { beltSpeedMPerS: v, ...change }).powerW!;

const c107 = CASES.P107;
const d107 = neededOf(c107, 0), flat107 = ratioAt(c107.mu, c107.wrapDeg * DEG), half107 = c107.grooveDeg / 2;
const whole107 = c107.mu / sin(c107.grooveDeg), cos107 = c107.mu / Math.cos(half107 * DEG);
const times107 = d107.limitingRatio / flat107;

const c108 = CASES.P108, d108 = limitOf(c108), many108 = neededOf(c108, c108.loadW, c108.limitN);
const whole108 = limitOf(c108, { grooveAngleRad: 2 * c108.grooveDeg * DEG });
const flat108 = limitOf({ mu: c108.mu, wrapDeg: c108.wrapDeg, massPerMetre: c108.massPerMetre, speedMPerS: c108.speedMPerS, limitN: c108.limitN });

export const items: readonly F06Problem[] = [
  question({
    id: 'F06-P101', lo: 'LO1',
    prompt: `A flat belt (μ = ${fig(c101.mu, 2)}, wrap ${c101.wrapDeg}°, ${given(c101.massPerMetre)} kg/m) runs at ${c101.speedMPerS} m/s. For each pair of tensions, say whether the belt holds, is on the point of slipping, or the pair is impossible.`,
    given: [`(a) ${c101.a[0]} N and ${c101.a[1]} N`, `(b) ${c101.b[0]} N and ${c101.b[1]} N`],
    fields: [
      choice('a', `(a) ${c101.a[0]} N and ${c101.a[1]} N`, PAIR_STATES, stateIndex(a101)),
      choice('b', `(b) ${c101.b[0]} N and ${c101.b[1]} N`, PAIR_STATES, stateIndex(b101)),
    ],
    hints: [`T_c = m v² = ${given(a101.centrifugalTensionN)} N. Compare (T₁ − T_c)/(T₂ − T_c), not T₁/T₂.`, 'The limiting ratio is e^(μθ) with θ in radians.'],
    advice: {
      a: ['', 'The pair is on the point of slipping only if the ratio of the gripping tensions, T − T_c on each side, equals e^(μθ). Work out both.',
        'A pair is impossible only if the ratio of the gripping tensions is more than e^(μθ). Take T_c from both tensions, then compare.'],
      b: ['Do not compare the whole tensions. Take T_c from both first, then set the ratio of what is left against e^(μθ).',
        'The pair is on the point of slipping only if the gripping ratio equals e^(μθ) exactly. Work out both to three decimals.', ''],
    },
    explanation: `θ = ${rad(c101.wrapDeg, 4)} rad, limiting ratio e^(${fig(c101.mu, 2)} × ${rad(c101.wrapDeg, 4)}) = ${L101}. (a) ${a1}/${a2} = ${ga}: holds. (b) ${b1}/${b2} = ${gb}: impossible; the belt would slip first.`,
  }),
  question({
    id: 'F06-P102', lo: 'LO1',
    prompt: `An open drive: the belt wraps ${c102.wrapDeg}° of the small pulley and ${c102.largeWrapDeg}° of the large one, with μ = ${fig(c102.mu, 2)} on both. Which pulley slips first, and what is the limiting ratio of gripping tensions for the drive?`,
    given: [`wraps ${c102.wrapDeg}° and ${c102.largeWrapDeg}°, μ = ${fig(c102.mu, 2)}`],
    fields: [pulleyField(d102), ratioField('r', 'Limiting ratio', d102.limitingRatio)],
    hints: ['Each pulley can hold e^(μθ) with its own wrap.', 'The one with the smaller limiting ratio slips first.'],
    advice: {
      pulley: ['', 'Work out e^(μθ) for each pulley with its own wrap. The pulley with the smaller value slips first.'],
      r: wrong('Use the smaller wrap, in radians.', [large102, "That is the large pulley's limit. The pulley with the smaller limit governs the drive."],
        [degreesRatio(c102.mu, c102.wrapDeg), `Put the wrap in radians: ${c102.wrapDeg}° = ${rad(c102.wrapDeg, 3)} rad.`]),
    },
    explanation: `e^(${fig(c102.mu, 2)} × ${rad(c102.wrapDeg, 3)}) = ${ratio(d102.limitingRatio)} for the small pulley and e^(${fig(c102.mu, 2)} × ${rad(c102.largeWrapDeg, 4)}) = ${ratio(large102)} for the large one. The small pulley governs.`,
  }),
  question({
    id: 'F06-P103', lo: 'LO2',
    prompt: `A flat belt (μ = ${fig(c103.mu, 2)}, wrap ${c103.wrapDeg}°, ${given(c103.massPerMetre)} kg/m) runs at ${c103.speedMPerS} m/s and may carry at most ${c103.limitN} N. What power can it carry?`,
    given: [`μ = ${fig(c103.mu, 2)}, θ = ${c103.wrapDeg}°, m = ${given(c103.massPerMetre)} kg/m, v = ${c103.speedMPerS} m/s, Tₘₐₓ = ${c103.limitN} N`],
    fields: [powerField('p', 'Power', d103.powerW!)],
    hints: ['T_c = m v². At the limit T₂ = T_c + (Tₘₐₓ − T_c)/e^(μθ).', 'P = (T₁ − T₂) v.'],
    advice: {
      p: wrong('Find T_c, then T₂, then (Tₘₐₓ − T₂) v.',
        [d103.powerMassIgnoredW! / 1000, `You left out the belt's mass: T_c = ${given(d103.centrifugalTensionN)} N does not grip.`],
        [(c103.limitN - d103.centrifugalTensionN) * c103.speedMPerS / 1000, 'You multiplied all of Tₘₐₓ − T_c by the speed. The slack side grips with some tension too: find T₂ from the ratio first.']),
    },
    explanation: `T_c = ${given(d103.centrifugalTensionN)} N, limiting ratio ${fig(d103.limitingRatio, 4)}, T₂ = ${given(d103.centrifugalTensionN)} + (${c103.limitN} − ${given(d103.centrifugalTensionN)})/${fig(d103.limitingRatio, 4)} = ${nFig(d103.slackTensionN!)}, P = (${c103.limitN} − ${fig(d103.slackTensionN!, 2)}) × ${c103.speedMPerS} = ${wFig(d103.powerW!)}.`,
  }),
  question({
    id: 'F06-P104', lo: 'LO2',
    prompt: `One flat belt (μ = ${fig(c104.mu, 2)}, wrap ${c104.wrapDeg}°, ${given(c104.massPerMetre)} kg/m, ${c104.speedMPerS} m/s) may carry at most ${c104.limitN} N. (a) What power can one belt carry? (b) How many such belts, side by side and sharing the load equally, are needed for ${kWGiven(c104.loadW)}?`,
    given: [`μ = ${fig(c104.mu, 2)}, θ = ${c104.wrapDeg}°, m = ${given(c104.massPerMetre)} kg/m, v = ${c104.speedMPerS} m/s, Tₘₐₓ = ${c104.limitN} N, load ${kWGiven(c104.loadW)}`],
    fields: [powerField('p', '(a) Power of one belt', d104.powerW!), countField('n', '(b) Belts needed', many104.beltsNeeded!)],
    hints: ['Find one belt’s power at its limit first.', `Belts = ${kWGiven(c104.loadW)} ÷ one belt’s power, rounded up.`],
    advice: {
      p: wrong('(Tₘₐₓ − m v²)(1 − e^(−μθ)) v.', [d104.powerMassIgnoredW! / 1000, 'Include the centrifugal tension m v²: that part of the tension does not grip.']),
      n: wrong('Divide the load by one belt’s power and round up.', [Math.floor(many104.beltsNeededExact!), 'Part of a belt cannot be fitted: round the number of belts up, not down.']),
    },
    explanation: `One belt carries ${kWFig(d104.powerW!)}. ${given(c104.loadW / 1000)}/${kilowatts(d104.powerW!)} = ${fig(many104.beltsNeededExact!, 3)}, so ${many104.beltsNeeded} belts.`,
  }),
  question({
    id: 'F06-P105', lo: 'LO3',
    prompt: `A flat belt (μ = ${fig(c105.mu, 2)}, wrap ${c105.wrapDeg}°, ${given(c105.massPerMetre)} kg/m, ${c105.speedMPerS} m/s) is set up with ${c105.initialN} N of initial tension. (a) Does it hold a ${kWGiven(c105.loadW)} load? (b) At what load does it slip? (c) The belt may carry at most ${c105.limitN} N. Over what range of initial tension does it carry ${kWGiven(c105.loadW)}?`,
    given: [`μ = ${fig(c105.mu, 2)}, θ = ${c105.wrapDeg}°, m = ${given(c105.massPerMetre)} kg/m, v = ${c105.speedMPerS} m/s, T₀ = ${c105.initialN} N`,
      `for (c): Tₘₐₓ = ${c105.limitN} N, load ${kWGiven(c105.loadW)}`],
    fields: [
      stateField('a', `(a) At ${kWGiven(c105.loadW)} the belt`, BELT_STATES, d105), powerField('ps', '(b) Slip power', ps105),
      tensionField('lo', '(c) Least initial tension', range105.leastInitialTensionN!), tensionField('hi', '(c) Most initial tension', range105.mostInitialTensionN!),
    ],
    hints: ['T₁ = T₀ + P/(2v) and T₂ = T₀ − P/(2v).',
      `Slip power = 2(T₀ − T_c)(e^(μθ) − 1)/(e^(μθ) + 1) × v. For (c), the least setting puts the belt just on the point of slipping; the most puts the tight side at ${c105.limitN} N.`],
    advice: {
      a: ['', 'The belt is on the point of slipping only if the ratio of the gripping tensions equals e^(μθ) exactly. Work out both.',
        'Add only half the rim pull to T₀ and take half from it, take T_c from each, and set the ratio of what is left against e^(μθ).'],
      ps: wrong('Use the slip power formula.', [noMass105.slipPowerW! / 1000, 'Take T_c = m v² off the initial tension: only T₀ − T_c grips.'],
        [ps105 / 2 / 1000, 'Both sides change, so the rim pull is twice (T₀ − T_c)(e^(μθ) − 1)/(e^(μθ) + 1).']),
      lo: wrong('T₀ = T_c + (P/(2v)) × (e^(μθ) + 1)/(e^(μθ) − 1).', [bare105.leastInitialTensionN!, 'Add T_c: only the tension above T_c grips.']),
      hi: wrong('T₀ = Tₘₐₓ − P/(2v).', [c105.limitN - d105.rimPullN!, 'Only half the rim pull is added to T₀ on the tight side.']),
    },
    explanation: `(a) T₁ = ${c105.initialN} + ${given(half105)} = ${given(d105.tightTensionN!)} N, T₂ = ${c105.initialN} − ${given(half105)} = ${given(d105.slackTensionN!)} N, ratio ${given(d105.tightGrippingTensionN!)}/${given(d105.slackGrippingTensionN!)} = ${ratio(d105.grippingRatio!)} < ${ratio(R105)}: holds. (b) 2 × (${c105.initialN} − ${given(Tc105)}) × ${fig(R105 - 1, 4)}/${fig(R105 + 1, 4)} × ${c105.speedMPerS} = ${wFig(ps105)}. (c) Least ${given(Tc105)} + ${given(half105)} × ${fig(R105 + 1, 4)}/${fig(R105 - 1, 4)} = ${nFig(range105.leastInitialTensionN!)}; most ${c105.limitN} − ${given(half105)} = ${nFig(range105.mostInitialTensionN!)}.`,
  }),
  question({
    id: 'F06-P106', lo: 'LO3',
    prompt: `A flat belt (μ = ${fig(c106.mu, 2)}, wrap ${c106.wrapDeg}°, ${given(c106.massPerMetre)} kg/m) may carry at most ${c106.limitN} N. At what speed does it carry the most power, and how much?`,
    given: [`μ = ${fig(c106.mu, 2)}, θ = ${c106.wrapDeg}°, m = ${given(c106.massPerMetre)} kg/m, Tₘₐₓ = ${c106.limitN} N`],
    fields: [speedField('v', 'Speed', d106.bestSpeedMPerS!), powerField('p', 'Most power', d106.bestPowerW!)],
    hints: ['The most power comes when T_c = Tₘₐₓ/3.', 'v = √(Tₘₐₓ/(3m)).'],
    advice: {
      v: wrong('v = √(Tₘₐₓ/(3m)).', [halfV106, 'At the best speed T_c is a third of the limit, not a half.'],
        [d106.noPowerSpeedMPerS!, 'That is the speed at which the belt carries nothing.']),
      p: wrong('(Tₘₐₓ − T_c)(1 − e^(−μθ)) v at that speed.', [power106At(halfV106) / 1000, 'Use T_c = Tₘₐₓ/3 at the best speed.'],
        [power106At(d106.bestSpeedMPerS!, NO_MASS) / 1000, "You left out the belt's mass."]),
    },
    explanation: `v = √(${c106.limitN}/(3 × ${given(c106.massPerMetre)})) = ${vFig(d106.bestSpeedMPerS!)}, T_c = ${c106.limitN}/3 = ${given(limitOf(c106, { beltSpeedMPerS: d106.bestSpeedMPerS! }).centrifugalTensionN)} N, P = ${kWFig(d106.bestPowerW!)}.`,
  }),
  question({
    id: 'F06-P107', lo: 'LO4',
    prompt: `A V-belt runs in a groove of ${c107.grooveDeg}°, with μ = ${fig(c107.mu, 2)} and a wrap of ${c107.wrapDeg}°. Find its effective coefficient and its limiting ratio. How many times is that the limiting ratio of a flat belt with the same μ and wrap?`,
    given: [`2β = ${c107.grooveDeg}°, μ = ${fig(c107.mu, 2)}, θ = ${c107.wrapDeg}°`],
    fields: [
      ratioField('me', 'Effective coefficient', d107.effectiveCoefficient), ratioField('rv', 'Limiting ratio, V-belt', d107.limitingRatio),
      ratioField('times', 'Times the ratio of a flat belt with the same μ and wrap', times107),
    ],
    hints: [`β is half the groove angle: ${half107}°.`, 'μₑ = μ/sin β; ratio e^(μₑ θ). The flat belt’s ratio is e^(μθ).'],
    advice: {
      me: wrong('μ/sin β.', [whole107, `Use half the groove angle: sin ${half107}°, not sin ${c107.grooveDeg}°.`], [cos107, 'Divide by sin β, not cos β.']),
      rv: wrong('e^(μₑ θ).', [ratioAt(whole107, c107.wrapDeg * DEG), 'Use half the groove angle in μₑ.'],
        [ratioAt(cos107, c107.wrapDeg * DEG), 'Divide by sin β, not cos β.'], [flat107, "That is the flat belt's ratio."]),
      times: wrong('Divide the two ratios.', [1 / times107, "Divide the V-belt's ratio by that of the flat belt with the same μ and wrap, not the other way round."],
        [d107.effectiveCoefficient / c107.mu, 'That compares the coefficients. Compare the ratios.']),
    },
    explanation: `μₑ = ${fig(c107.mu, 2)}/sin ${half107}° = ${fig(d107.effectiveCoefficient, 5)}. V-belt: e^(${fig(d107.effectiveCoefficient, 5)} × ${rad(c107.wrapDeg, 5)}) = ${fig(d107.limitingRatio, 4)}. Flat belt with the same μ and wrap: e^(${fig(c107.mu, 2)} × ${rad(c107.wrapDeg, 5)}) = ${fig(flat107, 4)}. ${fig(d107.limitingRatio, 4)}/${fig(flat107, 4)} = ${ratio(times107)} times.`,
  }),
  question({
    id: 'F06-P108', lo: 'LO4',
    prompt: `V-belts in ${c108.grooveDeg}° grooves (μ = ${fig(c108.mu, 2)}, wrap ${c108.wrapDeg}°, ${given(c108.massPerMetre)} kg/m, ${c108.speedMPerS} m/s) may each carry ${c108.limitN} N. How much power can one belt carry, and how many are needed for ${kWGiven(c108.loadW)}?`,
    given: [`2β = ${c108.grooveDeg}°, μ = ${fig(c108.mu, 2)}, θ = ${c108.wrapDeg}°, m = ${given(c108.massPerMetre)} kg/m, v = ${c108.speedMPerS} m/s, Tₘₐₓ = ${c108.limitN} N, load ${kWGiven(c108.loadW)}`],
    fields: [powerField('p', 'Power of one belt', d108.powerW!), countField('n', 'Belts needed', many108.beltsNeeded!)],
    hints: [`μₑ = ${fig(c108.mu, 2)}/sin ${c108.grooveDeg / 2}°.`, 'Find one belt at its limit, then round the number of belts up.'],
    advice: {
      p: wrong('(Tₘₐₓ − m v²)(1 − e^(−μₑ θ)) v.', [d108.powerMassIgnoredW! / 1000, `Include T_c = ${given(d108.centrifugalTensionN)} N.`],
        [whole108.powerW! / 1000, `Use half the groove angle: sin ${c108.grooveDeg / 2}°, not sin ${c108.grooveDeg}°.`], [flat108.powerW! / 1000, 'For a V-belt use μₑ, not μ.']),
      n: wrong('Divide the load by one belt’s power and round up.', [Math.floor(many108.beltsNeededExact!), 'Part of a belt cannot be fitted: round the number of belts up, not down.']),
    },
    explanation: `μₑ = ${fig(c108.mu, 2)}/sin ${c108.grooveDeg / 2}° = ${fig(d108.effectiveCoefficient, 5)}; limiting ratio e^(${fig(d108.effectiveCoefficient, 5)} × ${rad(c108.wrapDeg, 5)}) = ${ratio(d108.limitingRatio)}; one belt (${c108.limitN} − ${given(d108.centrifugalTensionN)}) × (1 − 1/${ratio(d108.limitingRatio)}) × ${c108.speedMPerS} = ${wFig(d108.powerW!)}; ${given(c108.loadW / 1000)}/${kilowatts(d108.powerW!)} = ${fig(many108.beltsNeededExact!, 3)}, so ${many108.beltsNeeded} belts.`,
  }),
];

export const ASSESSMENT_NOTE = 'Two questions for each objective. Check your answer, ask for a hint, and try again as often as you like. A tension is accepted within 0.5 N plus 0.2 % of the answer, a power within 0.005 kW plus 0.5 %, a ratio or an effective coefficient within 0.002 plus 0.2 %, a speed within 0.02 m/s plus 0.2 %, and an angle within 0.1° plus 0.2 %. A number of belts must be exact. A choice, such as a state or a pulley, is marked on its own, apart from the numbers. Draft questions, faculty review pending.';

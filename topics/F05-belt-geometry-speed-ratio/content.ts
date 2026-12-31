// F05 written problems: three worked examples, three practice problems and eight assessment questions.
// Every answer a learner is marked against, every common-slip value and every computed number in the text comes from model.ts; only
// the given data of a case, and arithmetic on it or on the model's outputs, is written here. tests/content.test.ts compares each
// number with draft/fixtures.json, which the independent reference wrote without the model. The wording is the draft manuscript's.
import type { Advice, GearProblem } from '../../src/shared/gears/lesson';
import { choice, num } from '../../src/shared/learning/authoring';
import type { NumberField } from '../../src/shared/learning/grade';
import { shortFormulaCentreDistance, solveBeltDrive } from './model';
import type { F05Data } from './model';
import { DEG, STOCK_LENGTH_M, beltSpeed, dataOf, diff, drivenSpeeds, fig, fineDeg, inputFor, metres, mm, mmFine, rpm, signedRatio, wayWords, wrapDeg } from './view';
import type { DriveCase } from './view';

/**
 * A problem with its two hints kept apart, for a page that can show one at a time (`hint` holds both), and the line that says what is to
 * be found in a worked or practice problem.
 */
export type F05Problem = GearProblem & { readonly hints?: readonly [string, string]; readonly find?: string };

// Answer margins of SSOT 3.6: a fixed part plus a part of the unrounded value.
type Margin = { readonly fixed: number; readonly part: number };
export const MARGINS = {
  speed: { fixed: 0.05, part: 0.002 }, angle: { fixed: 0.05, part: 0.002 }, length: { fixed: 0.0005, part: 0.0005 },
  difference: { fixed: 0.05, part: 0.02 }, centre: { fixed: 0.05, part: 0.0001 }, rim: { fixed: 0.005, part: 0.002 }, ratio: { fixed: 0.0005, part: 0.002 },
} as const satisfies Readonly<Record<string, Margin>>;
const margin = (value: number, m: Margin): Partial<NumberField> => ({ abs: m.fixed + m.part * Math.abs(value) });
const field = (id: string, label: string, unit: string, value: number, decimals: number, m: Margin) => num(id, label, unit, value, decimals, margin(value, m));

const revs = (w_radPerS: number): number => Math.abs(w_radPerS) * 30 / Math.PI;
const angleField = (id: string, label: string, rad: number, decimals = 1) => field(id, label, '°', rad / DEG, decimals, MARGINS.angle);
const speedField = (id: string, label: string, w_radPerS: number) => field(id, label, 'rev/min', revs(w_radPerS), 1, MARGINS.speed);
const lengthField = (id: string, label: string, x_m: number) => field(id, label, 'm', x_m, 3, MARGINS.length);
const differenceField = (id: string, label: string, x_m: number, decimals: number) => field(id, label, 'mm', 1000 * x_m, decimals, MARGINS.difference);
const centreField = (id: string, label: string, x_m: number, decimals: number) => field(id, label, 'mm', 1000 * x_m, decimals, MARGINS.centre);
const rimField = (id: string, label: string, v: number) => field(id, label, 'm/s', v, 2, MARGINS.rim);
const ratioField = (id: string, label: string, r: number) => field(id, label, '', r, 4, MARGINS.ratio);

export const SENSE_OF_MOTOR = ['The same way as the motor', 'The opposite way to the motor'] as const;
export const SENSE_OF_DRIVER = ['The same way as the driver', 'The opposite way to the driver'] as const;
const senseField = (id: string, label: string, options: readonly string[], d: F05Data) => choice(id, label, options, d.drivenSense === 'opposite' ? 1 : 0);

const wrong = (otherwise: string, ...slips: readonly (readonly [number, string])[]): Advice => ({ otherwise, slips: slips.map(([value, says]) => ({ value, says })) });

// The cases, as the problems give them.

export const CASES = {
  P001: { drive: 'open', d1Mm: 200, d2Mm: 500, cMm: 1200, tMm: 5, slipPercent: 3, revPerMin: 900 },
  P002: { drive: 'crossed', d1Mm: 200, d2Mm: 500, cMm: 1200, tMm: 5, slipPercent: 3, revPerMin: 900 },
  P003: { drive: 'open', d1Mm: 150, d2Mm: 450, cMm: 900, tMm: 6, slipPercent: 2, revPerMin: 1440 },
  P004: { drive: 'crossed', d1Mm: 300, d2Mm: 600, cMm: 1500, tMm: 8, slipPercent: 4, revPerMin: 240 },
  // The belt of P005 is open in part (a) and crossed in part (b).
  P005: { drive: 'open', d1Mm: 200, d2Mm: 500, lengthM: STOCK_LENGTH_M },
  P006: { drive: 'crossed', d1Mm: 250, d2Mm: 350, lengthM: 3 },
  // The shaft distances of P101 and P102 are stand-ins: the speeds asked for do not depend on them.
  P101: { drive: 'open', d1Mm: 120, d2Mm: 360, cMm: 1000, revPerMin: 1450 },
  P102: { drive: 'crossed', d1Mm: 250, d2Mm: 400, cMm: 1200, tMm: 6, slipPercent: 2, revPerMin: 600 },
  P103: { drive: 'open', d1Mm: 180, d2Mm: 540, cMm: 1000 },
  P104: { drive: 'crossed', d1Mm: 160, d2Mm: 400, cMm: 800 },
  P105: { drive: 'open', d1Mm: 240, d2Mm: 600, cMm: 1500 },
  P106: { drive: 'crossed', d1Mm: 300, d2Mm: 500, cMm: 500 },
  P107: { drive: 'open', d1Mm: 200, d2Mm: 400, lengthM: 3 },
  // Part (b) of P108 has a 2.4 m belt; part (a), a 1.2 m belt, does not fit.
  P108: { drive: 'crossed', d1Mm: 200, d2Mm: 300, lengthM: 2.4 },
} as const satisfies Readonly<Record<string, DriveCase>>;
export const P108_SHORT_BELT_M = 1.2;

const of = (c: DriveCase, change: Partial<DriveCase> = {}): F05Data => dataOf(inputFor({ ...c, ...change }));
const speedsOf = (c: DriveCase) => drivenSpeeds(inputFor(c));
/** Radii in mm, smaller first. */
const radii = (c: DriveCase): readonly [r: number, R: number] => [Math.min(c.d1Mm, c.d2Mm) / 2, Math.max(c.d1Mm, c.d2Mm) / 2];
const large = (d: F05Data): number => Math.max(d.wrapDriverRad, d.wrapDrivenRad);
/** The same drive with each diameter taken for a radius: the slip "diameters as radii". */
const doubled = (c: DriveCase): F05Data => of(c, { d1Mm: 2 * c.d1Mm, d2Mm: 2 * c.d2Mm });

// Worked problems 1 and 2: the preset drive, open and crossed
const c1 = CASES.P001, c2 = CASES.P002;
const d1 = of(c1), d2 = of(c2), s1 = speedsOf(c1), s2 = speedsOf(c2);
const [r1, R1] = radii(c1);
/** Practice problems 1 and 2 */
const c3 = CASES.P003, c4 = CASES.P004;
const d3 = of(c3), s3 = speedsOf(c3), d4 = of(c4), s4 = speedsOf(c4), o4 = of(c4, { drive: 'open' });
const [r3, R3] = radii(c3), [r4, R4] = radii(c4);

// Worked problem 3: the stock belt, open and crossed
const c5 = CASES.P005;
const [r5, R5] = radii(c5);
const open5 = of(c5), crossed5 = of(c5, { drive: 'crossed' });
const cs5 = open5.shortFormulaCentreDistanceM!, xcs5 = crossed5.shortFormulaCentreDistanceM!;
/** The exact length at the short formula's centre distance, and the one correction by hand. */
const hand5 = open5.handCorrection!, xhand5 = crossed5.handCorrection!;
/** The open drive with its pulleys all but touching (C = R + r), for the parts of the shortest belt. */
const touching = of({ drive: 'open', d1Mm: c5.d1Mm, d2Mm: c5.d2Mm, cMm: (r5 + R5) * (1 + 1e-9) });

// Practice problem 3
const c6 = CASES.P006;
const [r6, R6] = radii(c6);
const d6 = of(c6), hand6 = d6.handCorrection!, open6 = of(c6, { drive: 'open' });

const gammaFig = (rad: number): string => `${fineDeg(rad)}°`;
const wrapFig = (rad: number): string => `${wrapDeg(rad)}°`;
const speedFig = (w: number): string => `${rpm(w)} rev/min`;
const mFig = (x_m: number): string => `${metres(x_m)} m`;
const mmValue = (x_m: number): string => `${mmFine(x_m)} mm`;
const turnOf = (w: number): string => (w < 0 ? 'clockwise' : 'anticlockwise');
const thickDiameters = (c: DriveCase): string => `${c.d1Mm + c.tMm!}/${c.d2Mm + c.tMm!}`;
const kept = (c: DriveCase): string => fig(1 - c.slipPercent! / 100, 2);
const givenDrive = (c: DriveCase): string => `d₁ = ${c.d1Mm} mm, d₂ = ${c.d2Mm} mm, C = ${c.cMm} mm`;
const givenBelt = (c: DriveCase): string => `t = ${c.tMm} mm, s = ${c.slipPercent} %`;

const worked: readonly F05Problem[] = [
  {
    id: 'F05-P001', kind: 'worked', figure: 'p001', slip: '', explanation: '',
    find: 'γ and the two wraps; L, the short formula’s error and the middle-line length; the driven speed in four cases, its direction and the rim speed of the motor pulley.',
    prompt: `A motor pulley of ${c1.d1Mm} mm diameter drives a machine pulley of ${c1.d2Mm} mm diameter by an open flat belt. The shafts are ${c1.cMm / 1000} m apart and the motor turns at ${c1.revPerMin} rev/min anticlockwise. (a) Find the belt-line angle and the angle of wrap on each pulley. (b) Find the exact belt length, and how far the short formula is from it. The belt is ${c1.tMm} mm thick: how long is its middle line, the line half way through its thickness? (c) How fast, and which way, does the machine pulley turn: for a thin belt with no slip, for the ${c1.tMm} mm belt, with ${c1.slipPercent} % slip, and with both?`,
    given: [givenDrive(c1), givenBelt(c1), `n₁ = ${c1.revPerMin} rev/min anticlockwise`],
    fields: [
      angleField('gamma', 'Belt-line angle', d1.beltLineAngleRad, 2), angleField('wrap1', 'Wrap on the motor pulley', d1.wrapDriverRad),
      angleField('wrap2', 'Wrap on the machine pulley', d1.wrapDrivenRad), lengthField('len', 'Belt length, exact', d1.beltLengthM),
      lengthField('mid', 'Length of the middle line', d1.centreLineLengthM!), speedField('n', 'Speed, thin belt, no slip', s1.thin),
      speedField('nt', `Speed, ${c1.tMm} mm belt`, s1.thick), speedField('ns', `Speed, ${c1.slipPercent} % slip`, s1.slipping),
      speedField('nb', 'Speed, belt and slip', s1.both), senseField('sense', 'The machine turns', SENSE_OF_MOTOR, d1),
      rimField('v', 'Rim speed of the motor pulley', d1.beltSpeedMPerS),
    ],
    methods: [{ name: 'Solution', steps: [
      `Radii. r = ${r1} mm (motor), R = ${R1} mm (machine).`,
      `Belt-line angle. Open belt: sin γ = (R − r)/C = ${R1 - r1}/${c1.cMm} = ${fig(d1.sinBeltLineAngle, 3)}, so γ = ${gammaFig(d1.beltLineAngleRad)} (${fig(d1.beltLineAngleRad, 4)} rad).`,
      `Wraps. The motor pulley is the small one: π − 2γ = ${wrapFig(d1.wrapDriverRad)} (${fig(d1.wrapDriverRad, 5)} rad). The machine pulley: π + 2γ = ${wrapFig(d1.wrapDrivenRad)} (${fig(d1.wrapDrivenRad, 5)} rad). Together they make 360°.`,
      `Length. Each straight part is C cos γ = ${mmValue(d1.spanLengthM)}. The curves are ${r1} × ${fig(d1.wrapDriverRad, 5)} = ${mmValue(d1.arcDriverM)} and ${R1} × ${fig(d1.wrapDrivenRad, 5)} = ${mmValue(d1.arcDrivenM)}. L = 2 × ${mmFine(d1.spanLengthM)} + ${mmFine(d1.arcDriverM)} + ${mmFine(d1.arcDrivenM)} = ${mmValue(d1.beltLengthM)}, that is ${mFig(d1.beltLengthM)}.`,
      `Short formula. 2C + π(R + r) + (R − r)²/C = ${2 * c1.cMm} + ${mmFine(d1.halfRimsM)} + ${fig(1000 * d1.shortFormulaLastTermM, 2)} = ${mmValue(d1.shortFormulaLengthM)}. It is ${diff(d1.shortFormulaShortfallM)} mm short. (approximate, and good enough here)`,
      `Middle line. It runs half a thickness outside each pulley. The straight parts stay the same, and the two curves together gain π × t, because the wraps add to a full turn. π × ${c1.tMm} = ${mm(d1.centreLineLengthM! - d1.beltLengthM)} mm, so ${mFig(d1.centreLineLengthM!)}.`,
      `Speeds. Thin belt: n₂ = ${c1.revPerMin} × ${c1.d1Mm}/${c1.d2Mm} = ${speedFig(s1.thin)}. With thickness: ${c1.revPerMin} × ${thickDiameters(c1)} = ${fig(revs(s1.thick), 3)}, so ${speedFig(s1.thick)}. With slip: ${rpm(s1.thin)} × ${kept(c1)} = ${speedFig(s1.slipping)}. With both: ${fig(revs(s1.thick), 3)} × ${kept(c1)} = ${speedFig(s1.both)}.`,
      `Direction. An open belt: ${turnOf(s1.both)}, the same way as the motor.`,
      `Rim speed of the motor pulley. v = π × ${fig(c1.d1Mm / 1000, 3)} × ${c1.revPerMin}/60 = ${beltSpeed(d1.beltSpeedMPerS)} m/s. This would be the belt speed if the belt were thin.`,
      `Meaning. You would order a belt of about ${mFig(d1.beltLengthM)} on the pulleys, and the machine would turn at about ${fig(revs(s1.both), 0)} rev/min, not ${fig(revs(s1.thin), 0)}. The thick belt and the slip pull the speed in opposite directions.`,
    ] }],
  },
  {
    id: 'F05-P002', kind: 'worked', figure: 'p002', slip: '', explanation: '',
    find: 'γ and θ; L, the short formula’s error and the extra length; the driven speed, its direction and ω₂/ω₁.',
    prompt: `A motor pulley of ${c2.d1Mm} mm diameter drives a machine pulley of ${c2.d2Mm} mm diameter by a crossed flat belt. The shafts are ${c2.cMm / 1000} m apart. The belt is ${c2.tMm} mm thick and slips ${c2.slipPercent} %. The motor turns at ${c2.revPerMin} rev/min anticlockwise. (a) Find the belt-line angle and the wraps. (b) Find the exact length, how far the short formula is from it, and how much it differs from the open belt on the same pulleys and shafts, which is ${fig(1000 * d1.beltLengthM, 3)} mm long. (c) Which way does the machine pulley turn, and how fast with the ${c2.tMm} mm belt and ${c2.slipPercent} % slip?`,
    given: [givenDrive(c2), `${givenBelt(c2)}, n₁ = ${c2.revPerMin} rev/min anticlockwise`],
    fields: [
      angleField('gamma', 'Belt-line angle', d2.beltLineAngleRad, 2), angleField('wrap', 'Wrap on each pulley', d2.wrapDriverRad),
      lengthField('len', 'Belt length, exact', d2.beltLengthM),
      differenceField('err', 'Difference between the exact and short-formula lengths', d2.shortFormulaShortfallM, 2),
      differenceField('extra', 'Difference from the open belt’s length', d2.beltLengthM - d1.beltLengthM, 1),
      speedField('nb', 'Speed, belt and slip', s2.both), senseField('sense', 'The machine turns', SENSE_OF_MOTOR, d2),
      ratioField('ratio', 'ω₂/ω₁, with its sign', d2.velocityRatio.withBoth),
    ],
    methods: [{ name: 'Solution', steps: [
      `Belt-line angle. Crossed: sin γ = (R + r)/C = ${R1 + r1}/${c2.cMm} = ${fig(d2.sinBeltLineAngle, 4)}, so γ = ${gammaFig(d2.beltLineAngleRad)}.`,
      `Wraps. Both pulleys: π + 2γ = ${wrapFig(d2.wrapDriverRad)} (${fig(d2.wrapDriverRad, 5)} rad). On the small pulley that is ${wrapFig(d2.wrapDriverRad - d1.wrapDriverRad)} more than with the open belt.`,
      `Length. Each straight part is C cos γ = ${mmValue(d2.spanLengthM)}. The two curves together are ${fig(d2.wrapDriverRad, 5)} × ${R1 + r1} = ${mmValue(d2.arcDriverM + d2.arcDrivenM)}. L = 2 × ${mmFine(d2.spanLengthM)} + ${mmFine(d2.arcDriverM + d2.arcDrivenM)} = ${mmValue(d2.beltLengthM)}, that is ${mFig(d2.beltLengthM)}.`,
      `Compare. The open belt is ${fig(1000 * d1.beltLengthM, 3)} mm. ${fig(1000 * d2.beltLengthM, 3)} − ${fig(1000 * d1.beltLengthM, 3)} = ${fig(1000 * (d2.beltLengthM - d1.beltLengthM), 3)} mm, so the crossed belt is ${diff(d2.beltLengthM - d1.beltLengthM)} mm longer.`,
      `Short formula. ${2 * c2.cMm} + ${mmFine(d2.halfRimsM)} + ${fig(1000 * d2.shortFormulaLastTermM, 2)} = ${mmValue(d2.shortFormulaLengthM)}, ${diff(d2.shortFormulaShortfallM)} mm short. (approximate)`,
      `Speed. ${c2.revPerMin} × ${thickDiameters(c2)} × ${kept(c2)} = ${speedFig(s2.both)} with both. A crossed belt reverses the direction: ${turnOf(s2.both)}, the opposite way to the motor.`,
      `Signed ratio. ω₂/ω₁ = −(${thickDiameters(c2)}) × ${kept(c2)} = ${signedRatio(d2.velocityRatio.withBoth, 4)}.`,
      'Meaning. Crossing the belt reverses the machine and costs a little more belt. It also covers more of each pulley.',
    ] }],
  },
  {
    id: 'F05-P005', kind: 'worked', figure: 'p005', slip: '', explanation: '',
    find: 'The shortest belt, C by the short formula, C exact and the small pulley’s wrap, for each belt.',
    prompt: `The pulleys of ${c5.d1Mm} mm and ${c5.d2Mm} mm are to take a belt from stock that is ${mFig(c5.lengthM)} long. (a) For an open belt, how far apart must the shafts be? Find it by the short formula, then correct it. What is the shortest belt that fits at all? (b) Do the same for a crossed belt.`,
    given: [`d₁ = ${c5.d1Mm} mm, d₂ = ${c5.d2Mm} mm`, `L = ${mFig(c5.lengthM)}`],
    fields: [
      lengthField('smin', 'Shortest open belt', open5.shortestBeltM!), centreField('cs', 'Open: centre distance, short formula', cs5, 2),
      centreField('c', 'Open: centre distance, exact', open5.centreDistanceM, 2), angleField('wrap', 'Open: wrap on the small pulley', open5.wrapSmallerRad),
      lengthField('xmin', 'Shortest crossed belt', crossed5.shortestBeltM!), centreField('xcs', 'Crossed: centre distance, short formula', xcs5, 2),
      centreField('xc', 'Crossed: centre distance, exact', crossed5.centreDistanceM, 2), angleField('xwrap', 'Crossed: wrap on each pulley', crossed5.wrapDriverRad),
    ],
    methods: [{ name: 'Solution', steps: [
      `Can it fit? With the pulleys touching, C = R + r = ${r5 + R5} mm, and sin γ = (R − r)/C = ${R5 - r5}/${r5 + R5}, so γ = ${fig(touching.beltLineAngleRad / DEG, 3)}° (${fig(touching.beltLineAngleRad, 5)} rad). Each straight part is ${r5 + R5} × cos γ = ${mmValue(touching.spanLengthM)}. The curves are π(R + r) = ${mmValue(touching.halfRimsM)} and 2γ(R − r) = 2 × ${fig(touching.beltLineAngleRad, 5)} × ${R5 - r5} = ${mmValue(touching.extraArcM)}. The shortest open belt is 2 × ${mmFine(touching.spanLengthM)} + ${mmFine(touching.halfRimsM)} + ${mmFine(touching.extraArcM)} = ${mmValue(open5.shortestBeltM!)}, ${mFig(open5.shortestBeltM!)}. ${mFig(c5.lengthM)} is longer, so it fits.`,
      `Short formula. b = L − π(R + r) = ${metres(c5.lengthM)} − ${fig(open5.halfRimsM, 5)} = ${fig(hand5.bM, 5)} m. Solve 2C² − bC + (R − r)² = 0: C = (b + √(b² − 8(R − r)²))/4 = ${mmValue(cs5)}. (approximate)`,
      `Check. The exact length at ${mmValue(cs5)} is ${fig(hand5.beltLengthM, 6)} m, a little too long. There γ = ${gammaFig(hand5.beltLineAngleRad)} and 2 cos γ = ${fig(hand5.twiceCosine, 3)}.`,
      `Correct. Too long by ${fig(1000 * hand5.excessM, 3)} mm, so move the shafts in by ${fig(1000 * hand5.excessM, 3)}/${fig(hand5.twiceCosine, 3)} = ${fig(1000 * hand5.moveM, 3)} mm: C = ${mmValue(open5.centreDistanceM)}.`,
      `Wrap on the small pulley: ${wrapFig(open5.wrapSmallerRad)}.`,
      `Crossed. The shortest crossed belt is 2π(R + r) = ${mFig(crossed5.shortestBeltM!)}. The short formula, with (R + r)², gives ${mmValue(xcs5)}.`,
      `Check and correct. The exact length at ${mmValue(xcs5)} is ${fig(xhand5.beltLengthM, 5)} m, ${mmFine(xhand5.excessM)} mm too long. There 2 cos γ = ${fig(xhand5.twiceCosine, 3)}, so move in by ${mmFine(xhand5.moveM)} mm: C = ${mmValue(crossed5.centreDistanceM)}, with a wrap of ${wrapFig(crossed5.wrapDriverRad)} on each pulley.`,
      `Meaning. The short formula is very close for the open belt and ${mmFine(crossed5.shortFormulaCentreExcessM!)} mm out for the crossed one. The crossed belt needs the shafts closer.`,
    ] }],
  },
];

const bothHints = (p: F05Problem): F05Problem => ({ ...p, hint: p.hints!.join(' ') });

// Slip values of the practice problems: the value each named mistake gives.
const wide3 = doubled(c3), wide4 = doubled(c4);
// Each is a run of the model on the wrong drive.
/** The two diameters changed over, thin belt: the ratio used upside down. */
const inverted = (c: DriveCase): number => revs(speedsOf({ ...c, d1Mm: c.d2Mm, d2Mm: c.d1Mm }).thin);
/** The thickness added to the driver only, with the slip left out unless it is asked for. */
const driverOnly = (c: DriveCase, slipPercent = 0): number => revs(of(c, { d1Mm: c.d1Mm + c.tMm!, tMm: 0, slipPercent }).drivenSpeedRadPerS);
/** The slip added where it is taken off: a wrong sum on a speed of the model. */
const added = (c: DriveCase, n: number): number => n * (1 + c.slipPercent! / 100);
const ADD_TO_BOTH = 'Add the thickness to both diameters.';

// In the order of the worked problems they follow, so that each pair of cards shares its method.
const practice: readonly F05Problem[] = [
  {
    id: 'F05-P003', kind: 'practice', slip: '',
    find: 'γ, the wraps θ₁ and θ₂, L, four speeds, the direction and v.',
    prompt: `An open belt joins pulleys of ${c3.d1Mm} mm (driver, ${c3.revPerMin} rev/min) and ${c3.d2Mm} mm, with the shafts ${c3.cMm} mm apart. The belt is ${c3.tMm} mm thick and slips ${c3.slipPercent} %. Find the belt-line angle, both wraps, the exact length, the driven speed (thin and no slip; with thickness; with slip; with both), its direction and the rim speed of the driver (the belt speed if the belt were thin).`,
    given: [givenDrive(c3), `${givenBelt(c3)}, n₁ = ${c3.revPerMin} rev/min`],
    fields: [
      angleField('gamma', 'Belt-line angle', d3.beltLineAngleRad, 2), angleField('wrap1', 'Wrap on the driver', d3.wrapDriverRad),
      angleField('wrap2', 'Wrap on the driven pulley', d3.wrapDrivenRad), lengthField('len', 'Belt length, exact', d3.beltLengthM),
      speedField('n', 'Speed, thin belt, no slip', s3.thin), speedField('nt', 'Speed with thickness', s3.thick), speedField('ns', 'Speed with slip', s3.slipping),
      speedField('nb', 'Speed with both', s3.both), senseField('sense', 'The driven pulley turns', SENSE_OF_DRIVER, d3),
      rimField('v', 'Rim speed of the driver', d3.beltSpeedMPerS),
    ],
    hints: ['Open belt: sin γ = (R − r)/C, with radii. The small pulley’s wrap is 180° − 2γ.', 'Speed: n₂ = n₁ (d₁ + t)/(d₂ + t) × (1 − s), with s as a fraction. The rim speed of the driver is π d₁ n₁/60, with d₁ in metres.'],
    advice: {
      gamma: wrong('sin γ = (R − r)/C.', [wide3.beltLineAngleRad / DEG, `Use the radii, ${r3} mm and ${R3} mm, and for an open belt take their difference.`]),
      wrap1: wrong('180° − 2γ.', [d3.wrapDrivenRad / DEG, 'That is the large pulley’s wrap. The driver is the small one.'],
        [180, 'Half a turn is right only for equal pulleys.'], [wide3.wrapDriverRad / DEG, 'Use radii, not diameters, to find γ.']),
      wrap2: wrong('180° + 2γ.', [d3.wrapDriverRad / DEG, 'That is the small pulley’s wrap.'], [wide3.wrapDrivenRad / DEG, 'Use radii, not diameters, to find γ.']),
      len: wrong('Two straight parts C cos γ plus two curves.',
        [d3.beltLengthM - d3.extraArcM, 'Add the extra 2γ(R − r): the large pulley’s curve is longer than half its rim.'],
        [d3.beltLengthM + d3.halfRimsM, 'Use radii in π(R + r), not diameters.']),
      n: wrong('n₁ d₁ = n₂ d₂.', [inverted(c3), 'The larger pulley turns slower: multiply by d₁/d₂.']),
      nt: wrong('(d₁ + t)/(d₂ + t).', [driverOnly(c3), 'Add the thickness to both diameters, not only the driver’s.'], [revs(s3.thin), 'You left out the thickness.']),
      ns: wrong(`Take ${c3.slipPercent} % off the thin-belt speed.`, [added(c3, revs(s3.thin)), `Slip makes the driven pulley slower: multiply by ${kept(c3)}.`]),
      nb: wrong('Use both.', [added(c3, revs(s3.thick)), `Slip makes the driven pulley slower: multiply by ${kept(c3)}, not ${fig(1 + c3.slipPercent / 100, 2)}.`],
        [revs(s3.thick), 'You left out the slip.'], [revs(s3.slipping), 'You left out the thickness.']),
      sense: ['', 'An open belt runs round both pulleys the same way.'],
      v: wrong('v = π d₁ n₁/60, with d₁ in metres.', [of(c3, { d1Mm: c3.d2Mm }).beltSpeedMPerS, 'Use the driver’s diameter with the driver’s speed.'],
        [d3.beltSpeedCentreLineMPerS, `That is the speed of the middle of the ${c3.tMm} mm belt. This box asks for the rim speed of the driver, so use its own diameter, ${c3.d1Mm} mm.`]),
    },
    methods: [{ name: 'Full solution', steps: [
      `r = ${r3} mm, R = ${R3} mm. sin γ = ${R3 - r3}/${c3.cMm} = ${fig(d3.sinBeltLineAngle, 4)}, so γ = ${gammaFig(d3.beltLineAngleRad)}.`,
      `Wraps: π − 2γ = ${wrapFig(d3.wrapDriverRad)} and π + 2γ = ${wrapFig(d3.wrapDrivenRad)}.`,
      `Straight parts ${fig(d3.spanLengthM, 5)} m each; curves ${fig(d3.arcDriverM, 5)} m and ${fig(d3.arcDrivenM, 5)} m. L = 2 × ${fig(d3.spanLengthM, 5)} + ${fig(d3.arcDriverM, 5)} + ${fig(d3.arcDrivenM, 5)}, that is ${mFig(d3.beltLengthM)}. The short formula is ${diff(d3.shortFormulaShortfallM)} mm short.`,
      `n₂ = ${c3.revPerMin} × ${c3.d1Mm}/${c3.d2Mm} = ${speedFig(s3.thin)}; with thickness ${c3.revPerMin} × ${thickDiameters(c3)} = ${speedFig(s3.thick)}; with slip ${speedFig(s3.slipping)}; with both ${speedFig(s3.both)}.`,
      `Open belt: ${wayWords(c3.drive)} the driver.`,
      `Rim speed of the driver: v = π × ${fig(c3.d1Mm / 1000, 3)} × ${c3.revPerMin}/60 = ${beltSpeed(d3.beltSpeedMPerS)} m/s.`,
    ] }],
    explanation: 'A higher motor speed gives a higher rim speed and belt speed. The ratio depends only on the diameters, the thickness and the slip, not on the shaft distance.',
  },
  {
    id: 'F05-P004', kind: 'practice', slip: '',
    find: 'γ, the wrap θ, L and four speeds (crossed); the wraps θ₁ and θ₂ and L (open); the difference.',
    prompt: `A crossed belt joins pulleys of ${c4.d1Mm} mm (driver, ${c4.revPerMin} rev/min) and ${c4.d2Mm} mm, with the shafts ${c4.cMm / 1000} m apart. The belt is ${c4.tMm} mm thick and slips ${c4.slipPercent} %. Find the belt-line angle, the wrap, the exact length and the driven speed (thin and no slip; with thickness; with slip; with both) and its direction. Then find the wraps and the length of an open belt on the same pulleys, and the difference in length.`,
    given: [givenDrive(c4), `${givenBelt(c4)}, n₁ = ${c4.revPerMin} rev/min`],
    fields: [
      angleField('gamma', 'Belt-line angle', d4.beltLineAngleRad, 2), angleField('wrap', 'Wrap on each pulley', d4.wrapDriverRad),
      lengthField('len', 'Crossed belt length', d4.beltLengthM), speedField('n', 'Speed, thin belt, no slip', s4.thin),
      speedField('nt', 'Speed with thickness', s4.thick), speedField('ns', 'Speed with slip', s4.slipping), speedField('nb', 'Speed with both', s4.both),
      senseField('sense', 'The driven pulley turns', SENSE_OF_DRIVER, d4), angleField('o1', 'Open belt: wrap on the driver', o4.wrapDriverRad),
      angleField('o2', 'Open belt: wrap on the driven pulley', o4.wrapDrivenRad), lengthField('olen', 'Open belt length', o4.beltLengthM),
      differenceField('extra', 'Difference between the two lengths', d4.beltLengthM - o4.beltLengthM, 1),
    ],
    hints: ['Crossed: sin γ = (R + r)/C, and both wraps are 180° + 2γ.', 'The open belt uses R − r instead. Its wraps are 180° − 2γ and 180° + 2γ.'],
    advice: {
      gamma: wrong('sin γ = (R + r)/C.', [o4.beltLineAngleRad / DEG, 'That is the open belt. A crossed belt uses R + r.'], [wide4.beltLineAngleRad / DEG, 'Use radii, not diameters.']),
      wrap: wrong('180° + 2γ, with γ for a crossed belt.', [360 - d4.wrapDriverRad / DEG, 'A crossed belt covers more than half of each pulley: 180° + 2γ.'],
        [o4.wrapDrivenRad / DEG, 'That is the large pulley of the open belt.']),
      len: wrong('2C cos γ + (π + 2γ)(R + r).', [o4.beltLengthM, 'That is the open belt.']),
      n: wrong('n₁ d₁ = n₂ d₂.', [inverted(c4), 'The larger pulley turns slower: multiply by d₁/d₂.']),
      nt: wrong('(d₁ + t)/(d₂ + t).', [driverOnly(c4), ADD_TO_BOTH]),
      ns: wrong(`Take ${c4.slipPercent} % off.`, [added(c4, revs(s4.thin)), `Slip makes the driven pulley slower: multiply by ${kept(c4)}.`]),
      nb: wrong('Use both.', [added(c4, revs(s4.thick)), `Slip makes the driven pulley slower: multiply by ${kept(c4)}, not ${fig(1 + c4.slipPercent / 100, 2)}.`],
        [revs(s4.thick), 'You left out the slip.'], [revs(s4.slipping), 'You left out the thickness.']),
      sense: ['A crossed belt turns the two pulleys opposite ways.', ''],
      o1: wrong('180° − 2γ, with sin γ = (R − r)/C.', [o4.wrapDrivenRad / DEG, 'That is the large pulley’s wrap. The driver is the small one.']),
      o2: wrong('180° + 2γ.', [o4.wrapDriverRad / DEG, 'That is the small pulley’s wrap.']),
      olen: wrong('2C cos γ + π(R + r) + 2γ(R − r).', [d4.beltLengthM, 'That is the crossed belt.']),
      extra: wrong('Subtract the open length from the crossed length before rounding.'),
    },
    methods: [{ name: 'Full solution', steps: [
      `r = ${r4} mm, R = ${R4} mm. Crossed: sin γ = ${R4 + r4}/${c4.cMm} = ${fig(d4.sinBeltLineAngle, 1)}, so γ = ${gammaFig(d4.beltLineAngleRad)}.`,
      `Wrap on both: π + 2γ = ${wrapFig(d4.wrapDriverRad)}.`,
      `L = 2C cos γ + (π + 2γ)(R + r) = ${fig(2 * d4.spanLengthM, 4)} + ${fig(d4.arcDriverM + d4.arcDrivenM, 4)} m, so ${mFig(d4.beltLengthM)}.`,
      `Speeds: ${c4.revPerMin} × ${c4.d1Mm}/${c4.d2Mm} = ${speedFig(s4.thin)}; with thickness ${c4.revPerMin} × ${thickDiameters(c4)} = ${speedFig(s4.thick)}; with slip ${speedFig(s4.slipping)}; with both ${speedFig(s4.both)}.`,
      `Crossed: ${wayWords(c4.drive)} the driver.`,
      `Open: sin γ = ${R4 - r4}/${c4.cMm}, wraps ${wrapFig(o4.wrapDriverRad)} and ${wrapFig(o4.wrapDrivenRad)}, L = ${mFig(o4.beltLengthM)}.`,
      `The crossed belt is ${diff(d4.beltLengthM - o4.beltLengthM)} mm longer.`,
    ] }],
    explanation: 'The crossed belt wraps the small pulley much more than the open one. Both pulleys are wrapped more than half way round.',
  },
  {
    id: 'F05-P006', kind: 'practice', slip: '',
    find: 'C (short formula), C (exact), the shortest belt.',
    prompt: `A crossed belt ${mFig(c6.lengthM)} long joins pulleys of ${c6.d1Mm} mm and ${c6.d2Mm} mm. Find the centre distance by the short formula and exactly. What is the shortest crossed belt for these pulleys?`,
    given: [`d₁ = ${c6.d1Mm} mm, d₂ = ${c6.d2Mm} mm, L = ${mFig(c6.lengthM)}`],
    fields: [
      centreField('cs', 'Centre distance, short formula', d6.shortFormulaCentreDistanceM!, 1), centreField('c', 'Centre distance, exact', d6.centreDistanceM, 1),
      lengthField('smin', 'Shortest crossed belt', d6.shortestBeltM!),
    ],
    hints: ['Short formula: 2C² − bC + (R + r)² = 0 with b = L − π(R + r). Take the larger root.', 'Check the exact length at that C, then add (L − L(C))/(2 cos γ).'],
    advice: {
      cs: wrong('C = (b + √(b² − 8(R + r)²))/4.', [1000 * open6.shortFormulaCentreDistanceM!, 'That is the formula for an open belt. A crossed belt has (R + r)².'],
        [1000 * d6.centreDistanceM, 'That is the corrected value. This box asks for the short formula’s answer.']),
      c: wrong('Correct the short-formula value once with the exact length.',
        [1000 * d6.shortFormulaCentreDistanceM!, 'That is the short formula’s value. Work out the exact length there and correct it once.'],
        [1000 * open6.shortFormulaCentreDistanceM!, 'That is for an open belt. A crossed belt uses R + r.']),
      smin: wrong('With the pulleys touching, a crossed belt has no straight parts: 2π(R + r).', [open6.shortestBeltM!, 'That is the shortest open belt. A crossed belt needs more.']),
    },
    methods: [{ name: 'Full solution', steps: [
      `R + r = ${R6} + ${r6} = ${R6 + r6} mm. b = ${metres(c6.lengthM)} − ${fig(d6.halfRimsM, 4)} = ${fig(hand6.bM, 4)} m.`,
      `Short formula: C = (b + √(b² − ${fig(hand6.rootTermM2, 2)}))/4 = ${mm(d6.shortFormulaCentreDistanceM!)} mm.`,
      `The exact length there is ${fig(hand6.beltLengthM, 5)} m, ${mmFine(hand6.excessM)} mm too long. γ = ${gammaFig(hand6.beltLineAngleRad)} and 2 cos γ = ${fig(hand6.twiceCosine, 3)}.`,
      `C = ${mm(d6.shortFormulaCentreDistanceM!)} − ${mmFine(hand6.excessM)}/${fig(hand6.twiceCosine, 3)}, that is ${mm(d6.centreDistanceM)} mm.`,
      `Shortest crossed belt: 2π × ${fig((R6 + r6) / 1000, 3)} = ${mFig(d6.shortestBeltM!)}.`,
    ] }],
    explanation: `The short formula puts the shafts ${mmFine(d6.shortFormulaCentreExcessM!)} mm too far apart. That small gap would leave the belt a little tight.`,
  },
];

export const solved: readonly F05Problem[] = [...worked, ...practice.map(bothHints)];

const question = (p: Omit<F05Problem, 'kind' | 'slip' | 'hint'>): F05Problem => ({ slip: '', ...p, kind: 'item', hint: p.hints!.join(' ') });

// Assessment
const c101 = CASES.P101, c102 = CASES.P102, c103 = CASES.P103, c104 = CASES.P104, c105 = CASES.P105, c106 = CASES.P106, c107 = CASES.P107, c108 = CASES.P108;
const d101 = of(c101), d102 = of(c102), s102 = speedsOf(c102), d103 = of(c103), wide103 = doubled(c103);
const d104 = of(c104), open104 = of(c104, { drive: 'open' });
const d105 = of(c105), d106 = of(c106), open106 = of(c106, { drive: 'open' });
const d107 = of(c107), crossed107 = of(c107, { drive: 'crossed' });
const d108 = of(c108), open108 = of(c108, { drive: 'open' });
const short108 = solveBeltDrive(inputFor({ ...c108, lengthM: P108_SHORT_BELT_M }));
const openShort108 = solveBeltDrive(inputFor({ ...c108, drive: 'open', lengthM: P108_SHORT_BELT_M }));
/** What the open-belt short formula gives, also for a belt that cannot be fitted: a learner may reach it. */
const openShortRootM = (c: DriveCase, lengthM: number): number => shortFormulaCentreDistance('open', c.d1Mm / 1000, c.d2Mm / 1000, lengthM)!;
const roundedDiff106 = 1000 * (Number(metres(d106.beltLengthM)) - Number(metres(d106.shortFormulaLengthM)));

const WHICH = [`The ${c103.d1Mm} mm pulley`, `The ${c103.d2Mm} mm pulley`, 'Both are the same'] as const;
const USE = ['Yes', 'No'] as const;

export const items: readonly F05Problem[] = [
  question({
    id: 'F05-P101', lo: 'LO1',
    prompt: `A ${c101.d1Mm} mm motor pulley turning at ${c101.revPerMin} rev/min drives a ${c101.d2Mm} mm pulley by an open belt (thin, no slip). How fast does the driven pulley turn, and which way?`,
    given: [`d₁ = ${c101.d1Mm} mm, d₂ = ${c101.d2Mm} mm, n₁ = ${c101.revPerMin} rev/min`],
    fields: [speedField('n', 'Driven speed', d101.drivenSpeedRadPerS), senseField('sense', 'Direction', SENSE_OF_MOTOR, d101)],
    hints: ['The rims move at the belt’s speed: n₁ d₁ = n₂ d₂.', 'An open belt keeps the direction.'],
    advice: {
      n: wrong('n₂ = n₁ d₁/d₂.', [inverted(c101), 'The larger pulley turns slower, not faster: multiply by d₁/d₂, which is less than 1.']),
      sense: ['', 'Only a crossed belt reverses the direction.'],
    },
    explanation: `n₂ = ${c101.revPerMin} × ${c101.d1Mm}/${c101.d2Mm} = ${speedFig(d101.drivenSpeedRadPerS)}, the same way as the motor.`,
  }),
  question({
    id: 'F05-P102', lo: 'LO1',
    prompt: `A ${c102.d1Mm} mm pulley at ${c102.revPerMin} rev/min drives a ${c102.d2Mm} mm pulley by a crossed belt ${c102.tMm} mm thick, with ${c102.slipPercent} % slip. Find the driven speed and its direction.`,
    given: [`d₁ = ${c102.d1Mm} mm, d₂ = ${c102.d2Mm} mm, n₁ = ${c102.revPerMin} rev/min`, givenBelt(c102)],
    fields: [speedField('n', 'Driven speed', d102.drivenSpeedRadPerS), senseField('sense', 'Direction', SENSE_OF_DRIVER, d102)],
    hints: [ADD_TO_BOTH, `Then take ${c102.slipPercent} % off: multiply by ${kept(c102)}.`],
    advice: {
      n: wrong('n₂ = n₁ (d₁ + t)/(d₂ + t) × (1 − s).',
        [driverOnly(c102, c102.slipPercent), 'Add the thickness to both pulleys, not only the driver.'],
        [added(c102, revs(s102.thick)), `Slip makes the driven pulley slower: multiply by ${kept(c102)}, not ${fig(1 + c102.slipPercent / 100, 2)}.`],
        [revs(s102.slipping), 'You left out the belt’s thickness.'],
        [revs(s102.thick), 'You left out the slip.']),
      sense: ['A crossed belt turns the two pulleys opposite ways.', ''],
    },
    explanation: `n₂ = ${c102.revPerMin} × ${thickDiameters(c102)} × ${kept(c102)} = ${speedFig(d102.drivenSpeedRadPerS)}, the opposite way to the driver.`,
  }),
  question({
    id: 'F05-P103', lo: 'LO2',
    prompt: `An open belt joins pulleys of ${c103.d1Mm} mm and ${c103.d2Mm} mm diameter with the shafts ${fig(c103.cMm / 1000, 1)} m apart. (a) On which pulley is the angle of wrap smaller? (b) What is that angle?`,
    given: [`d = ${c103.d1Mm} mm and ${c103.d2Mm} mm, C = ${c103.cMm} mm`],
    fields: [
      choice('which', '(a) The smaller angle of wrap is on', WHICH, d103.smallerWrapPulley === 'driver' ? 0 : d103.smallerWrapPulley === 'driven' ? 1 : 2),
      angleField('wrap', '(b) That angle of wrap', d103.wrapSmallerRad),
    ],
    hints: ['sin γ = (R − r)/C, with radii.', 'On an open drive one wrap is 180° − 2γ and the other is 180° + 2γ.'],
    advice: {
      which: ['', 'The belt covers more than half of the larger pulley.', 'The two wraps are equal only when the pulleys are equal.'],
      wrap: wrong('180° − 2γ with sin γ = (R − r)/C.', [wide103.wrapSmallerRad / DEG, `Use the radii, ${radii(c103)[0]} mm and ${radii(c103)[1]} mm, not the diameters.`],
        [large(d103) / DEG, 'That is the large pulley’s wrap; the small one has 180° − 2γ.'], [180, 'The belt covers half of each pulley only when the pulleys are equal.']),
    },
    explanation: `The smaller pulley, ${c103.d1Mm} mm, has the smaller wrap. sin γ = ${radii(c103)[1] - radii(c103)[0]}/${c103.cMm}, γ = ${gammaFig(d103.beltLineAngleRad)}, wrap = 180° − 2γ = ${wrapFig(d103.wrapSmallerRad)} (${fig(d103.wrapSmallerRad, 3)} rad).`,
  }),
  question({
    id: 'F05-P104', lo: 'LO2',
    prompt: `A crossed belt joins pulleys of ${c104.d1Mm} mm and ${c104.d2Mm} mm diameter with the shafts ${fig(c104.cMm / 1000, 1)} m apart. What angle of each pulley does the belt cover?`,
    given: [`d = ${c104.d1Mm} mm and ${c104.d2Mm} mm, C = ${c104.cMm} mm`],
    fields: [angleField('wrap', 'Wrap on each pulley', d104.wrapDriverRad)],
    hints: ['Crossed: sin γ = (R + r)/C.', 'Both wraps are 180° + 2γ.'],
    advice: {
      wrap: wrong('180° + 2γ with sin γ = (R + r)/C.', [open104.wrapSmallerRad / DEG, 'For a crossed belt use R + r, not R − r.'],
        [360 - d104.wrapDriverRad / DEG, 'A crossed belt covers more than half of each pulley: 180° + 2γ.']),
    },
    explanation: `sin γ = ${radii(c104)[0] + radii(c104)[1]}/${c104.cMm} = ${fig(d104.sinBeltLineAngle, 2)}, γ = ${gammaFig(d104.beltLineAngleRad)}, wrap = 180° + 2γ = ${wrapFig(d104.wrapDriverRad)} (${fig(d104.wrapDriverRad, 3)} rad) on both.`,
  }),
  question({
    id: 'F05-P105', lo: 'LO3',
    prompt: `An open belt joins pulleys of ${c105.d1Mm} mm and ${c105.d2Mm} mm diameter with the shafts ${fig(c105.cMm / 1000, 1)} m apart. Find the exact belt length.`,
    given: [`d = ${c105.d1Mm} mm and ${c105.d2Mm} mm, C = ${c105.cMm} mm`],
    fields: [lengthField('len', 'Belt length, exact', d105.beltLengthM)],
    hints: ['Two straight parts C cos γ, plus π(R + r), plus 2γ(R − r) with γ in radians.', 'sin γ = (R − r)/C.'],
    advice: {
      len: wrong('2C cos γ + π(R + r) + 2γ(R − r).', [d105.beltLengthM - d105.extraArcM, 'Add the extra 2γ(R − r): the large pulley’s curve is longer than half its rim.'],
        [d105.beltLengthM + d105.halfRimsM, 'Use radii in π(R + r), not diameters.']),
    },
    explanation: `γ = ${gammaFig(d105.beltLineAngleRad)}; L = ${fig(2 * d105.spanLengthM, 4)} + ${fig(d105.halfRimsM, 4)} + ${fig(d105.extraArcM, 4)} = ${mFig(d105.beltLengthM)}. The short formula also gives ${mFig(d105.shortFormulaLengthM)} here (only ${diff(d105.shortFormulaShortfallM)} mm short), so its answer is accepted.`,
  }),
  question({
    id: 'F05-P106', lo: 'LO3',
    prompt: `A crossed belt joins pulleys of ${c106.d1Mm} mm and ${c106.d2Mm} mm diameter with the shafts only ${fig(c106.cMm / 1000, 1)} m apart. Find the exact length, and say by how many millimetres the short formula misses it.`,
    given: [`d = ${c106.d1Mm} mm and ${c106.d2Mm} mm, C = ${c106.cMm} mm`],
    fields: [lengthField('len', 'Belt length, exact', d106.beltLengthM), differenceField('err', 'Difference between the exact and short-formula lengths', d106.shortFormulaShortfallM, 1)],
    hints: [`sin γ = (R + r)/C, which is ${fig(d106.sinBeltLineAngle, 1)} here.`, 'Short formula: 2C + π(R + r) + (R + r)²/C.'],
    advice: {
      len: wrong('2C cos γ + (π + 2γ)(R + r).', [d106.shortFormulaLengthM, `That is the short formula. With the shafts this close it is well short.`]),
      err: wrong('Exact length minus short formula.',
        [1000 * (d106.beltLengthM - open106.shortFormulaLengthM), 'For a crossed belt the last term of the short formula has (R + r)², not (R − r)².'],
        [roundedDiff106, 'Subtract first and round after.']),
    },
    explanation: `γ = ${gammaFig(d106.beltLineAngleRad)}; L = ${mmFine(2 * d106.spanLengthM)} + ${mmFine(d106.arcDriverM + d106.arcDrivenM)} = ${mmValue(d106.beltLengthM)}, that is ${mFig(d106.beltLengthM)}. The short formula gives ${mmValue(d106.shortFormulaLengthM)}, ${diff(d106.shortFormulaShortfallM)} mm short.`,
  }),
  question({
    id: 'F05-P107', lo: 'LO4',
    prompt: `An open belt ${mFig(c107.lengthM)} long joins pulleys of ${c107.d1Mm} mm and ${c107.d2Mm} mm diameter. How far apart must the shafts be?`,
    given: [`d = ${c107.d1Mm} mm and ${c107.d2Mm} mm, L = ${mFig(c107.lengthM)}`],
    fields: [centreField('c', 'Centre distance', d107.centreDistanceM, 1)],
    hints: ['Short formula: 2C² − bC + (R − r)² = 0 with b = L − π(R + r).', 'Take the larger root, then check the exact length.'],
    advice: {
      c: wrong('Take the larger root of the short formula.',
        [1000 * openShortRootM({ ...c107, d1Mm: 2 * c107.d1Mm, d2Mm: 2 * c107.d2Mm }, c107.lengthM), 'Use radii in π(R + r) and in (R − r)², not diameters.'],
        [1000 * crossed107.shortFormulaCentreDistanceM!, 'That has (R + r)², which is for a crossed belt.']),
    },
    explanation: `b = ${fig(d107.handCorrection!.bM, 4)} m; C = (b + √(b² − ${fig(d107.handCorrection!.rootTermM2, 2)}))/4 = ${mm(d107.shortFormulaCentreDistanceM!)} mm. The exact value differs by only ${fig(1000 * d107.shortFormulaCentreExcessM!, 3)} mm.`,
  }),
  question({
    id: 'F05-P108', lo: 'LO4',
    prompt: `Two pulleys of ${c108.d1Mm} mm and ${c108.d2Mm} mm diameter are to be joined by a crossed belt. (a) Can a ${P108_SHORT_BELT_M} m belt be used? (b) How far apart must the shafts be for a ${c108.lengthM} m belt?`,
    given: [`d = ${c108.d1Mm} mm and ${c108.d2Mm} mm; L = ${P108_SHORT_BELT_M} m for (a), L = ${c108.lengthM} m for (b)`],
    fields: [
      choice('use', `(a) Can the ${P108_SHORT_BELT_M} m belt be used?`, USE, short108.status === 'infeasible' ? 1 : 0),
      centreField('c', `(b) Centre distance for ${c108.lengthM} m`, d108.centreDistanceM, 1),
    ],
    hints: ['With the pulleys touching, a crossed belt has no straight parts: L = 2π(R + r).', 'For (b), use the short formula with (R + r)², then correct it once.'],
    advice: {
      use: [`With the pulleys touching, a crossed belt already needs ${mFig(d108.shortestBeltM!)}, so ${P108_SHORT_BELT_M} m is too short. If the short formula gave you about ${fig(1000 * openShortRootM(c108, P108_SHORT_BELT_M), 0)} mm, you used (R − r)², which is for an open belt. With (R + r)², the equation for this belt has no real answer. ${mFig(openShort108.data!.shortestBeltM!)} is the shortest open belt; a crossed belt needs more.`, ''],
      c: wrong('Find the short-formula value, then add (L − L(C))/(2 cos γ).',
        [1000 * d108.shortFormulaCentreDistanceM!, 'That is the short formula’s value. Work out the exact length there and correct it once.'],
        [1000 * open108.shortFormulaCentreDistanceM!, 'That has (R − r)², which is for an open belt.']),
    },
    explanation: `(a) No: a crossed belt needs more than ${mFig(d108.shortestBeltM!)}. (b) Short formula ${mmValue(d108.shortFormulaCentreDistanceM!)}; corrected ${mmValue(d108.centreDistanceM)}, that is ${mm(d108.centreDistanceM)} mm.`,
  }),
];

export const ASSESSMENT_NOTE = 'Two questions for each objective. Check your answer, ask for a hint, and try again as often as you like. A shaft speed is accepted within 0.05 rev/min plus 0.2 % of the answer, an angle within 0.05° plus 0.2 %, a belt length within 0.0005 m plus 0.05 %, a difference of lengths within 0.05 mm plus 2 %, and a centre distance within 0.05 mm plus 0.01 %. A choice, such as a direction, is marked on its own, apart from the numbers. Draft questions, faculty review pending.';

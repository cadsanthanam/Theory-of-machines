// F08 written problems: three worked examples, three practice problems and eight questions. The wording is the audited lesson
// manuscript (draft/content.md). Each case states its givens once; every other number a learner reads or is marked against is computed
// from them by model.ts. The known slips (a pitch taken along the arc, a ratio of diameters, a pitch used as a radius and the like) are
// plain arithmetic on the givens and on model values. tests/content.test.ts compares each number with draft/fixtures.json, which the
// independent Python reference writes without the model. All cases are newly authored; wording is draft.
// The manuscript's comparison of worked problem 2 with a belt on the pitch circles is left out: F08's model does not compute it.
import type { Advice, GearProblem } from '../../src/shared/gears/lesson';
import { choice, num } from '../../src/shared/learning/authoring';
import type { NumberField } from '../../src/shared/learning/grade';
import type { Params } from './model';
import {
  centresCase, dataOf, driveCase, fig, linksCase, mm, numberOf, percentNumber, pitchesText, rateText, ratioText, rpmOf, speedNumber,
  speedOf, trimmed,
} from './view';
import type { DriveCase } from './view';

// ---- The givens ----------------------------------------------------------------------------------------------------------------------

/** Pitches and distances in mm, speeds in rev/min, ripple limits as fractions. */
export const CASES = {
  P001: { pitchMm: 15.875, z1: 17, z2: 38, rpm: 300 },
  P002: { centreMm: 500 },
  P003: { pitchMm: 19.05, z1: 21, z2: 57, rpm: 480, sense: 'cw', centreMm: 760, links: 60 },
  P004: { pitchMm: 12.7, rpm: 600, reduction: 3, a: { z1: 11, z2: 33 }, b: { z1: 25, z2: 75 } },
  P005: { pitchMm: 12.7, rpm: 200, limit: 0.02, reduction: 2.5 },
  P006: { limit: 0.005, a: { pitchMm: 25.4, z1: 32 }, b: { pitchMm: 50.8, z1: 16 } },
  P101: { pitchMm: 12.7, z1: 19, z2: 47, rpm: 720 },
  P102: { pitchMm: 15.875, z1: 15, rpm: 900, drivenRpm: 300 },
  P103: { pitchMm: 19.05, z1: 13, rpm: 400 },
  P105: { limit: 0.015 },
  P106: { pitchMm: 12.7, z1: 15, z2: 45, centreMm: 450 },
  P107: { pitchMm: 25.4, z1: 11, rpm: 150 },
  P108: { pitchMm: 15.875, z1: 19, z2: 57, links: 110, tooFew: 64 },
} as const;

// ---- What the model gives for them -------------------------------------------------------------------------------------------------

/** The model's data for a drive, in the units of the page. */
function drive(g: DriveCase) {
  const d = dataOf(driveCase(g));
  return {
    d, d1: mm(d.pitchDiameterM[0]), d2: mm(d.pitchDiameterM[1]), R1: mm(d.pitchRadiusM[0]), R2: mm(d.pitchRadiusM[1]),
    n2: Math.abs(rpmOf(d.drivenSpeedRadS)), vmax: d.chainSpeedMaxMPerS, vmin: d.chainSpeedMinMPerS, vmean: d.chainSpeedMeanMPerS,
    ripple: 100 * d.rippleShare, rise: mm(d.strandRiseM), rate: d.rippleRateHz,
  };
}
/** The chain for a case that asks for its length, in the units of the page. */
function length(p: Params) {
  const d = dataOf(p);
  return {
    d, pitches: p.lengthMode === 'given-centres' ? numberOf(d.pitchesShortFormula) : 0,
    links: typeof d.linksChosen === 'number' ? d.linksChosen : 0, chain: typeof d.chainLengthM === 'number' ? mm(d.chainLengthM) : 0,
    centres: typeof d.centreDistanceForLinksM === 'number' ? mm(d.centreDistanceForLinksM) : 0,
    touching: mm(numberOf(d.touchingCentreDistanceM)), touchingPitches: numberOf(d.touchingPitches),
  };
}
/** The least tooth count for a ripple below a limit, and the figure it is above. */
function least(limit: number) {
  const d = dataOf({ ...driveCase(), rippleTargetShare: limit });
  return { teeth: numberOf(d.leastDriverTeeth), bound: numberOf(d.leastTeethBound) };
}
const rippleOf = (z1: number): string => percentNumber(dataOf(driveCase({ z1 })).rippleShare);
/** The diameter that the pitch taken along the arc would give: a known slip, not a result. */
const arc = (pitchMm: number, z: number): number => (z * pitchMm) / Math.PI;

const c1 = CASES.P001, s1 = drive(c1);
const c2 = { ...CASES.P001, ...CASES.P002 }, s2 = length(centresCase(c2.centreMm, c2));
const c3 = CASES.P003, s3 = drive(c3), l3 = length(centresCase(c3.centreMm, c3)), short3 = length(linksCase(c3.links, c3));
const c4 = CASES.P004, a4 = drive({ pitchMm: c4.pitchMm, rpm: c4.rpm, ...c4.a }), b4 = drive({ pitchMm: c4.pitchMm, rpm: c4.rpm, ...c4.b });
const c5 = CASES.P005, least5 = least(c5.limit), z5 = least5.teeth, big5 = z5 * c5.reduction;
const s5 = drive({ pitchMm: c5.pitchMm, rpm: c5.rpm, z1: z5, z2: big5 });
const c6 = CASES.P006, least6 = least(c6.limit), a6 = drive(c6.a), b6 = drive(c6.b);
const c101 = CASES.P101, s101 = drive(c101);
const c102 = CASES.P102, z102 = (c102.z1 * c102.rpm) / c102.drivenRpm, s102 = drive({ pitchMm: c102.pitchMm, z1: c102.z1, z2: z102, rpm: c102.rpm });
const c103 = CASES.P103, s103 = drive(c103);
const least105 = least(CASES.P105.limit);
const c106 = CASES.P106, s106 = length(centresCase(c106.centreMm, c106));
const c107 = CASES.P107, s107 = drive(c107);
const c108 = CASES.P108, s108 = length(linksCase(c108.links, c108));
const too108 = length(linksCase(c108.tooFew, c108));

// ---- Words from the numbers ------------------------------------------------------------------------------------------------------

const n = (x: number, decimals: number): string => fig(x, decimals);
/** A pitch in mm as the manuscript writes it, and in metres as the working writes it. */
const P = (pitchMm: number): string => trimmed(pitchMm, 3);
const metres = (pitchMm: number): string => trimmed(pitchMm / 1000, 6);
const D = (mmValue: number): string => n(mmValue, 1);
const V = speedNumber, pc = (percent: number): string => n(percent, 2);
/** The half angle of one tooth, in degrees, and its sine. */
const half = (z: number): string => trimmed(180 / z, 3);
const halfFixed = (z: number): string => n(180 / z, 3);
const sine = (pitchMm: number, diameterMm: number): string => n(pitchMm / diameterMm, 5);
const omega = (rpm: number, decimals: number): string => n(speedOf(rpm), decimals);
const SENSES = ['counter-clockwise', 'clockwise'] as const;
const sum = (g: { readonly z1: number; readonly z2: number }): number => (g.z1 + g.z2) / 2;
/** The two other parts of the length formula, as the working prints them. */
const parts = (g: { readonly pitchMm: number; readonly z1: number; readonly z2: number }, centreMm: number) => {
  const straight = (2 * centreMm) / g.pitchMm, square = ((g.z2 - g.z1) / (2 * Math.PI)) ** 2, ratio = g.pitchMm / centreMm;
  return { straight, square, ratio, slope: square * ratio };
};
/** K − A, 8B and the root of the centre-distance formula, as the working prints them. */
const solveFor = (g: { readonly z1: number; readonly z2: number }, links: number) => {
  const rest = links - sum(g), eightB = 8 * ((g.z2 - g.z1) / (2 * Math.PI)) ** 2;
  return { rest, eightB, root: Math.sqrt(rest * rest - eightB) };
};

// ---- Fields, tolerances and feedback -----------------------------------------------------------------------------------------------

/** The answer rule of SSOT 3.6, in the unit of the box: within atol plus rtol of the answer. Teeth and links are exact. */
export const RULE = {
  diameter: [0.06, 0], length: [0.05, 0.002], rise: [0.005, 0.002], speed: [0.0005, 0.001], shaft: [0.05, 0.002], ripple: [0.005, 0.002], rate: [0.05, 0.002],
} as const;
type Kind = keyof typeof RULE;
const field = (id: string, label: string, unit: string, kind: Kind, expected: number, decimals: number): NumberField =>
  num(id, label, unit, expected, decimals, { abs: RULE[kind][0] + RULE[kind][1] * Math.abs(expected) });
const diameter = (id: string, label: string, value: number) => field(id, label, 'mm', 'diameter', value, 1);
const distance = (id: string, label: string, value: number) => field(id, label, 'mm', 'length', value, 1);
const rise = (id: string, label: string, value: number) => field(id, label, 'mm', 'rise', value, 2);
const speed = (id: string, label: string, value: number) => field(id, label, 'm/s', 'speed', value, 3);
const shaft = (id: string, label: string, value: number) => field(id, label, 'rev/min', 'shaft', value, 1);
const ripple = (id: string, label: string, value: number) => field(id, label, '%', 'ripple', value, 2);
const rate = (id: string, label: string, value: number) => field(id, label, 'per second', 'rate', value, Number.isInteger(Math.round(value * 10) / 10) ? 0 : 1);
const count = (id: string, label: string, unit: 'teeth' | 'links', value: number) => num(id, label, unit, value, 0, { integer: true });

const wrong = (otherwise: string, ...slips: readonly (readonly [number, string])[]): Advice => ({ otherwise, slips: slips.map(([value, says]) => ({ value, says })) });

const PITCH_FORMULA = 'd = p / sin(180°/z).';
const COUNT_TEETH = 'Count teeth for the speed.';
const NOT_AN_ARC = 'The pitch is a straight distance, not an arc round the circle. Use d = p / sin(180°/z).';

export const TITLES: Readonly<Record<string, string>> = {
  'F08-P001': 'One drive, from teeth to chain speed', 'F08-P002': 'How long is the chain?', 'F08-P005': 'How many teeth for a smooth enough drive?',
  'F08-P003': 'A drive turning clockwise', 'F08-P004': 'Same ratio, different teeth', 'F08-P006': 'Teeth or size?',
  'F08-P101': 'Diameters and driven speed', 'F08-P102': 'Teeth for a wanted speed', 'F08-P103': 'Three chain speeds', 'F08-P104': 'Why does the speed ripple?',
  'F08-P105': 'Least number of teeth', 'F08-P106': 'Links, length and shaft distance', 'F08-P107': 'Rise, fall and ripples', 'F08-P108': 'A chain of a given length',
};
/** Said under a worked example: the activity of the Experiment that has the same drive. */
export const TRY_IN_LAB: Readonly<Record<string, string>> = {
  'F08-P001': 'Try it in the lab. Activity 1 has this drive.',
  'F08-P002': 'Try it in the lab. Activity 3 has this drive.',
};
export const SOLVE_NOTE: readonly string[] = [
  'Four methods are taught here, each with a worked problem and at least one practice problem: the pitch circle and the speed ratio from the tooth numbers; the greatest, least and mean chain speed, the ripple, and the rise and fall; the number of links and the distance between the shafts; the least number of teeth that keeps the ripple below a limit.',
  'How answers are checked: each number has a small allowance. Numbers of teeth and links must be exact. A direction or a choice is checked on its own. Type answers in the unit shown beside the box. Keep at least five figures in a sine while you work, and round only your final answer.',
];
export const ASSESSMENT_NOTE = 'One question at a time. Type answers in the unit shown beside the box, and round only your final answer. You can ask for a hint and try again as often as you like.';

/** The drawing of each figure that shows a particular drive. `unknown` hides the tooth numbers, which are to be found. */
export const FIGURE_CASES: Readonly<Record<string, { readonly input: Params; readonly teeth: 'shown' | 'unknown'; readonly distance: 'value' | 'letter' | 'none' }>> = {
  p001Drive: { input: driveCase(c1), teeth: 'shown', distance: 'none' },
  p002Drive: { input: driveCase(c2), teeth: 'shown', distance: 'letter' },
  p005Drive: { input: driveCase({ pitchMm: c5.pitchMm, rpm: c5.rpm, z1: z5, z2: big5 }), teeth: 'unknown', distance: 'none' },
  p003Drive: { input: driveCase(c3), teeth: 'shown', distance: 'none' },
  p101Drive: { input: driveCase(c101), teeth: 'shown', distance: 'none' },
};

/**
 * Hints in order of help. The shared pages show a practice problem's hints from its `hint`, but give a question no hint control: each
 * question therefore has a figure key, `hints-` and its ID (the drawing's key where it has a drawing), where the screens put them.
 */
export const HINTS: Readonly<Record<string, readonly string[]>> = {
  'F08-P003': [`${PITCH_FORMULA} ${COUNT_TEETH}`, 'Round the pitches up to an even whole number, then solve for the distance. For the last part, find the pitches needed when C = R₁ + R₂.'],
  'F08-P004': ['Both drives have the same ratio, so they give the same driven speed.', 'The ripple depends on the driver’s teeth only.'],
  'F08-P006': [`z must be greater than 180° divided by the angle whose cosine is 1 − ${c6.limit}.`, 'The ripple depends on the number of teeth, not on the size.'],
  'F08-P101': [PITCH_FORMULA, COUNT_TEETH],
  'F08-P102': ['The slower sprocket needs more teeth: z₂ = z₁ × n₁/n₂.', PITCH_FORMULA],
  'F08-P103': ['Greatest: ω R. Least: ω R cos(180°/z).', 'Mean: teeth × pitch × turns per second.'],
  'F08-P104': ['Look at the pin that carries the chain.', 'Which part of its velocity moves the chain?'],
  'F08-P105': [`1 − cos(180°/z) < ${CASES.P105.limit}.`, `z must be greater than 180° divided by the angle whose cosine is ${trimmed(1 - CASES.P105.limit, 3)}.`],
  'F08-P106': ['K = (z₁ + z₂)/2 + 2C/p + ((z₂ − z₁)/(2π))² × p/C.', 'Round up to an even whole number, then solve for the distance.'],
  'F08-P107': ['Rise and fall: R × (1 − cos(180°/z)).', 'There is one ripple for every tooth.'],
  'F08-P108': ['C = (p/4) × [(K − A) + √((K − A)² − 8B)].', 'Work out the pitches needed when the two pitch circles just touch.'],
};
const hintOf = (id: string): string => HINTS[id]!.join(' ');

// ---- Worked examples -----------------------------------------------------------------------------------------------------------------

const par2 = parts(c2, c2.centreMm), back2 = solveFor(c2, s2.links);
const half5 = 180 / least5.bound;

export const worked: readonly GearProblem[] = [
  {
    id: 'F08-P001', kind: 'worked', figure: 'p001Drive', slip: 'Count teeth for the speed, and keep five figures in each sine.',
    prompt: `Chain pitch p = ${P(c1.pitchMm)} mm. Driver z₁ = ${c1.z1} teeth, driven sprocket z₂ = ${c1.z2} teeth. The driver turns at ${c1.rpm} rev/min counter-clockwise. Find (a) both pitch-circle diameters; (b) the driven speed and its direction; (c) the greatest, least and mean chain speed, the ripple, and the rise and fall of the straight part; (d) how many times a second the speed ripples.`,
    fields: [
      diameter('d1', 'Driver pitch-circle diameter', s1.d1), diameter('d2', 'Driven pitch-circle diameter', s1.d2), shaft('n2', 'Driven speed', s1.n2),
      choice('turn', 'The driven sprocket turns', SENSES, 0), speed('vmax', 'Greatest chain speed', s1.vmax), speed('vmin', 'Least chain speed', s1.vmin),
      speed('vmean', 'Mean chain speed', s1.vmean), ripple('ripple', 'Ripple', s1.ripple), rise('rise', 'Rise and fall', s1.rise), rate('rate', 'Ripples a second', s1.rate),
    ],
    methods: [{ name: 'Pitch circle, teeth, then the chain', steps: [
      'Principle. d = p / sin(180°/z). Count teeth for the speed. The chain speed is the part of the carrying pin’s speed along the chain.',
      `(a) Driver: 180°/${c1.z1} = ${half(c1.z1)}°, and sin ${half(c1.z1)}° = ${sine(c1.pitchMm, s1.d1)}. So d₁ = ${P(c1.pitchMm)} / ${sine(c1.pitchMm, s1.d1)} = ${D(s1.d1)} mm.`,
      `Driven: 180°/${c1.z2} = ${halfFixed(c1.z2)}°, and sin ${halfFixed(c1.z2)}° = ${sine(c1.pitchMm, s1.d2)}. So d₂ = ${P(c1.pitchMm)} / ${sine(c1.pitchMm, s1.d2)} = ${D(s1.d2)} mm.`,
      `(b) ω₂/ω₁ = +${c1.z1}/${c1.z2} = ${ratioText(s1.d.speedRatio)}. So n₂ = ${c1.rpm} × ${c1.z1}/${c1.z2} = ${n(s1.n2, 1)} rev/min, counter-clockwise, the same way as the driver.`,
      `(c) ω₁ = ${c1.rpm} × π/30 = ${omega(c1.rpm, 2)} rad/s, and R₁ = ${n(s1.R1, 2)} mm.`,
      `Greatest speed, pin at the top: ${omega(c1.rpm, 2)} × ${n(s1.R1 / 1000, 5)} = ${V(s1.vmax)} m/s.`,
      `Least speed, at a change of pin: ${V(s1.vmax)} × cos ${half(c1.z1)}° = ${V(s1.vmin)} m/s.`,
      `Mean speed: ${c1.z1} × ${metres(c1.pitchMm)} m × ${c1.rpm}/60 = ${V(s1.vmean)} m/s.`,
      `Ripple: 1 − cos ${half(c1.z1)}° = ${pc(s1.ripple)} %.`,
      `Rise and fall: ${n(s1.R1, 2)} × (1 − cos ${half(c1.z1)}°) = ${n(s1.rise, 2)} mm.`,
      `(d) There is one ripple for every tooth: ${c1.z1} × ${c1.rpm}/60 = ${rateText(s1.rate)} a second.`,
      `Answer. d₁ = ${D(s1.d1)} mm, d₂ = ${D(s1.d2)} mm; ${n(s1.n2, 1)} rev/min, counter-clockwise; chain speed ${V(s1.vmax)}, ${V(s1.vmin)} and ${V(s1.vmean)} m/s (greatest, least, mean); ripple ${pc(s1.ripple)} %; rise and fall ${n(s1.rise, 2)} mm; ${rateText(s1.rate)} ripples a second.`,
      `What it means. The chain cannot slip, yet its speed ripples ${rateText(s1.rate)} times a second, because it rides on the corners of a polygon. If you had used the diameters for the speed you would have got ${n(c1.rpm / s1.d.pitchDiameterRatio, 1)} rev/min, which is wrong.`,
    ] }],
    explanation: '',
  },
  {
    id: 'F08-P002', kind: 'worked', figure: 'p002Drive', slip: 'Round the pitches up to an even whole number before you solve for the distance.',
    prompt: `A chain of ${P(c2.pitchMm)} mm pitch joins a ${c2.z1}-tooth driver and a ${c2.z2}-tooth driven sprocket (the drive of worked problem 1). The shafts are to be about ${c2.centreMm} mm apart. Find how many links the chain needs, how long it is, and how far apart the shafts must be set.`,
    fields: [count('links', 'Number of links', 'links', s2.links), distance('chain', 'Chain length', s2.chain), distance('centres', 'Distance between the shafts', s2.centres)],
    methods: [{ name: 'Pitches, whole links, then the distance', steps: [
      'Principle. Find the pitches by the length formula, round up to an even whole number, then solve for the distance.',
      `(z₁ + z₂)/2 = ${trimmed(sum(c2), 1)} and 2C/p = 2 × ${c2.centreMm}/${P(c2.pitchMm)} = ${n(par2.straight, 2)}.`,
      `((${c2.z2} − ${c2.z1})/(2π))² = ${n(par2.square, 2)}, and p/C = ${n(par2.ratio, 5)}. Their product is ${n(par2.slope, 3)}.`,
      `K = ${trimmed(sum(c2), 1)} + ${n(par2.straight, 2)} + ${n(par2.slope, 3)} = ${pitchesText(s2.pitches)} pitches.`,
      `Round up to an even whole number: ${s2.links} links.`,
      `Length: ${s2.links} × ${P(c2.pitchMm)} = ${D(s2.chain)} mm.`,
      `Distance for ${s2.links} links: A = ${trimmed(sum(c2), 1)}, so K − A = ${trimmed(back2.rest, 1)}; 8B = ${n(back2.eightB, 2)}; √(${trimmed(back2.rest, 1)}² − ${n(back2.eightB, 2)}) = ${n(back2.root, 2)}.`,
      `C = (${P(c2.pitchMm)}/4) × (${trimmed(back2.rest, 1)} + ${n(back2.root, 2)}) = ${D(s2.centres)} mm.`,
      `Answer. ${s2.links} links, ${D(s2.chain)} mm of chain, shafts ${D(s2.centres)} mm apart.`,
      `What it means. The shafts move ${n(s2.centres - c2.centreMm, 1)} mm further apart than you first wanted. The length formula is a close estimate. A real drive has one shaft that can be moved, so the chain is set by adjusting it.`,
    ] }],
    explanation: '',
  },
  {
    id: 'F08-P005', kind: 'worked', figure: 'p005Drive', slip: 'Turn the ripple condition round to find the number of teeth, then round up.',
    prompt: `The speed of a conveyor’s drive chain must ripple by less than ${trimmed(100 * c5.limit, 2)} %. The chain pitch is ${P(c5.pitchMm)} mm and the driver turns at ${c5.rpm} rev/min. The conveyor shaft must turn ${c5.reduction} times slower than the driver. Find (a) the least number of teeth on the driver; (b) its pitch-circle diameter and the greatest, least and mean chain speed; (c) the teeth and the speed of the conveyor sprocket.`,
    fields: [
      count('z1', 'Least number of teeth on the driver', 'teeth', z5), diameter('d1', 'Driver pitch-circle diameter', s5.d1), speed('vmax', 'Greatest chain speed', s5.vmax),
      speed('vmin', 'Least chain speed', s5.vmin), speed('vmean', 'Mean chain speed', s5.vmean), count('z2', 'Teeth on the conveyor sprocket', 'teeth', big5), shaft('n2', 'Conveyor speed', s5.n2),
    ],
    methods: [{ name: 'Turn the ripple condition round', steps: [
      'Principle. The ripple is 1 − cos(180°/z). Turn the condition round to find z.',
      `(a) 1 − cos(180°/z) < ${c5.limit} means cos(180°/z) > ${trimmed(1 - c5.limit, 3)}.`,
      `So 180°/z must be less than ${n(half5, 2)}°, and z must be greater than 180/${n(half5, 2)} = ${n(least5.bound, 2)}.`,
      `A sprocket has a whole number of teeth: ${z5} teeth. Check: ${z5 - 1} teeth ripple by ${rippleOf(z5 - 1)} %, which is too much; ${z5} teeth ripple by ${pc(s5.ripple)} %.`,
      `(b) d = ${P(c5.pitchMm)} / sin ${half(z5)}° = ${D(s5.d1)} mm.`,
      `ω = ${c5.rpm} × π/30 = ${omega(c5.rpm, 2)} rad/s. Greatest ${V(s5.vmax)} m/s, least ${V(s5.vmin)} m/s, mean ${z5} × ${metres(c5.pitchMm)} × ${c5.rpm}/60 = ${V(s5.vmean)} m/s.`,
      `(c) Conveyor sprocket: ${z5} × ${c5.reduction} = ${big5} teeth, turning at ${c5.rpm} × ${z5}/${big5} = ${n(s5.n2, 1)} rev/min, the same way.`,
      `Answer. ${z5} teeth; ${D(s5.d1)} mm; ${V(s5.vmax)}, ${V(s5.vmin)}, ${V(s5.vmean)} m/s; ${big5} teeth, ${n(s5.n2, 1)} rev/min.`,
      'What it means. A limit on the ripple is a limit on the number of teeth of the driving sprocket. Changing the pitch or the speed would not have helped.',
    ] }],
    explanation: '',
  },
];

// ---- Practice -----------------------------------------------------------------------------------------------------------------------

const par3 = parts(c3, c3.centreMm), back3 = solveFor(c3, l3.links), atTouch3 = parts(c3, short3.touching);
const rows4 = ([['A', a4], ['B', b4]] as const).flatMap(([k, s]) => [
  diameter(`d${k}`, `Drive ${k}: driver pitch-circle diameter`, s.d1), speed(`vmax${k}`, `Drive ${k}: greatest chain speed`, s.vmax),
  speed(`vmin${k}`, `Drive ${k}: least chain speed`, s.vmin), speed(`vmean${k}`, `Drive ${k}: mean chain speed`, s.vmean),
  ripple(`ripple${k}`, `Drive ${k}: ripple`, s.ripple), rise(`rise${k}`, `Drive ${k}: rise and fall`, s.rise),
  rate(`rate${k}`, `Drive ${k}: ripples a second`, s.rate), shaft(`n2${k}`, `Drive ${k}: driven speed`, s.n2),
]);
const RIPPLE_SLIP = 'Put each number of teeth into 1 − cos(180°/z).';
const advice4 = (s: typeof a4): Readonly<Record<string, Advice>> => {
  const k = s === a4 ? 'A' : 'B';
  return {
    [`d${k}`]: wrong(PITCH_FORMULA), [`vmax${k}`]: wrong('The greatest speed is ω R.'), [`vmin${k}`]: wrong('The least speed is ω R cos(180°/z).'),
    [`vmean${k}`]: wrong('The mean is z p n / 60.'), [`ripple${k}`]: wrong('The ripple is 1 − cos(180°/z).'),
    [`rise${k}`]: wrong('Rise and fall: R × (1 − cos(180°/z)).'), [`rate${k}`]: wrong('There is one ripple for every tooth.'), [`n2${k}`]: wrong(COUNT_TEETH),
  };
};
const bare6 = `Smoothness is set by the number of teeth. ${RIPPLE_SLIP}`;

export const practice: readonly GearProblem[] = [
  {
    id: 'F08-P003', kind: 'practice', figure: 'p003Drive', slip: 'Count teeth for the speed, and round the links up to an even number.',
    prompt: `Chain pitch ${P(c3.pitchMm)} mm. A ${c3.z1}-tooth driver and a ${c3.z2}-tooth driven sprocket. The driver turns at ${c3.rpm} rev/min clockwise. The shafts are to be about ${c3.centreMm} mm apart. Find both pitch-circle diameters; the driven speed and its direction; the greatest, least and mean chain speed; the ripple; the number of links; the distance between the shafts that suits them; and whether a chain of ${c3.links} links could go round these sprockets.`,
    fields: [
      diameter('d1', 'Driver pitch-circle diameter', s3.d1), diameter('d2', 'Driven pitch-circle diameter', s3.d2), shaft('n2', 'Driven speed', s3.n2),
      choice('turn', 'The driven sprocket turns', SENSES, 1), speed('vmax', 'Greatest chain speed', s3.vmax), speed('vmin', 'Least chain speed', s3.vmin),
      speed('vmean', 'Mean chain speed', s3.vmean), ripple('ripple', 'Ripple', s3.ripple), count('links', 'Number of links', 'links', l3.links),
      distance('centres', 'Distance between the shafts', l3.centres), choice('short', `Could a chain of ${c3.links} links go round these sprockets?`, ['yes', 'no'], short3.links ? 0 : 1),
    ],
    hint: hintOf('F08-P003'),
    methods: [{ name: 'Teeth, speeds, then the chain', steps: [
      `d₁ = ${P(c3.pitchMm)} / sin ${halfFixed(c3.z1)}° = ${P(c3.pitchMm)} / ${sine(c3.pitchMm, s3.d1)} = ${D(s3.d1)} mm.`,
      `d₂ = ${P(c3.pitchMm)} / sin ${halfFixed(c3.z2)}° = ${P(c3.pitchMm)} / ${sine(c3.pitchMm, s3.d2)} = ${D(s3.d2)} mm.`,
      `n₂ = ${c3.rpm} × ${c3.z1}/${c3.z2} = ${n(s3.n2, 1)} rev/min, clockwise, the same way as the driver.`,
      `ω₁ = ${c3.rpm} × π/30 = ${omega(c3.rpm, 3)} rad/s and R₁ = ${n(s3.R1, 3)} mm. Greatest speed ${omega(c3.rpm, 3)} × ${n(s3.R1 / 1000, 6)} = ${V(s3.vmax)} m/s. (With the driver turning clockwise the chain runs onto it along the bottom; the speeds are found in the same way.)`,
      `Least speed ${V(s3.vmax)} × cos ${halfFixed(c3.z1)}° = ${V(s3.vmin)} m/s. Mean speed ${c3.z1} × ${metres(c3.pitchMm)} × ${c3.rpm}/60 = ${V(s3.vmean)} m/s.`,
      `Ripple 1 − cos ${halfFixed(c3.z1)}° = ${pc(s3.ripple)} %.`,
      `K = ${trimmed(sum(c3), 1)} + ${n(par3.straight, 2)} + ${n(par3.square, 2)} × ${n(par3.ratio, 5)} = ${pitchesText(l3.pitches)} pitches, so ${l3.links} links, ${D(l3.chain)} mm of chain.`,
      `K − A = ${trimmed(back3.rest, 1)} and 8B = ${n(back3.eightB, 1)}, so C = (${P(c3.pitchMm)}/4) × (${trimmed(back3.rest, 1)} + √(${trimmed(back3.rest, 1)}² − ${n(back3.eightB, 1)})) = ${D(l3.centres)} mm.`,
      `With the pitch circles touching, C = R₁ + R₂ = ${n(s3.R1, 3)} + ${n(s3.R2, 3)} = ${D(short3.touching)} mm, and K = ${trimmed(sum(c3), 1)} + ${n(atTouch3.straight, 2)} + ${n(atTouch3.slope, 2)} = ${pitchesText(short3.touchingPitches)} pitches. ${c3.links} links are fewer, so a chain of ${c3.links} links will not go round.`,
    ] }],
    explanation: `${D(s3.d1)} mm, ${D(s3.d2)} mm; ${n(s3.n2, 1)} rev/min clockwise; ${V(s3.vmax)}, ${V(s3.vmin)}, ${V(s3.vmean)} m/s; ripple ${pc(s3.ripple)} %; ${l3.links} links; ${D(l3.centres)} mm; ${c3.links} links: no.`,
    advice: {
      d1: wrong(PITCH_FORMULA, [arc(c3.pitchMm, c3.z1), NOT_AN_ARC]),
      d2: wrong(PITCH_FORMULA, [arc(c3.pitchMm, c3.z2), NOT_AN_ARC]),
      n2: wrong(COUNT_TEETH),
      turn: ['A chain turns both sprockets the same way as each other.', ''],
      vmax: wrong('The greatest speed is ω R.'),
      vmin: wrong('The least speed is ω R cos(180°/z).'),
      vmean: wrong('The mean is z p n / 60.', [s3.vmax, 'The mean is z p n / 60, not ω R.']),
      ripple: wrong('The ripple is 1 − cos(180°/z).'),
      links: wrong('Round the pitches up to an even whole number.', [l3.links - 1, 'Round up, and to an even number.']),
      centres: wrong('Solve for the distance with the number of links you chose.'),
      short: [`With the sprockets touching, the chain already needs ${pitchesText(short3.touchingPitches)} pitches.`, ''],
    },
  },
  {
    id: 'F08-P004', kind: 'practice', slip: 'The ripple depends on the driver’s teeth only.',
    prompt: `Chain pitch ${P(c4.pitchMm)} mm. The driver turns at ${c4.rpm} rev/min, and the speed is to be reduced ${c4.reduction} to 1. Compare drive A, ${c4.a.z1} teeth driving ${c4.a.z2}, with drive B, ${c4.b.z1} teeth driving ${c4.b.z2}. For each find the pitch-circle diameter of the driver; the greatest, least and mean chain speed; the ripple; the rise and fall; how many times a second the speed ripples; and the driven speed. Which drive runs more smoothly?`,
    fields: [...rows4, choice('smooth', 'Which drive runs more smoothly?', ['drive A', 'drive B', 'both the same'], a4.ripple < b4.ripple ? 0 : 1)],
    hint: hintOf('F08-P004'),
    methods: [{ name: 'Same ratio, different teeth', steps: [
      `Drive A: d = ${P(c4.pitchMm)} / sin ${n(180 / c4.a.z1, 2)}° = ${P(c4.pitchMm)} / ${sine(c4.pitchMm, a4.d1)} = ${D(a4.d1)} mm, so R = ${n(a4.R1, 2)} mm.`,
      `Drive B: d = ${P(c4.pitchMm)} / sin ${trimmed(180 / c4.b.z1, 2)}° = ${P(c4.pitchMm)} / ${sine(c4.pitchMm, b4.d1)} = ${D(b4.d1)} mm, so R = ${n(b4.R1, 2)} mm.`,
      `ω = ${c4.rpm} × π/30 = ${omega(c4.rpm, 2)} rad/s, and there are ${c4.rpm / 60} turns a second.`,
      `Drive A: greatest ${V(a4.vmax)} m/s, least ${V(a4.vmin)} m/s, mean ${c4.a.z1} × ${metres(c4.pitchMm)} × ${c4.rpm / 60} = ${V(a4.vmean)} m/s.`,
      `Drive B: greatest ${V(b4.vmax)} m/s, least ${V(b4.vmin)} m/s, mean ${c4.b.z1} × ${metres(c4.pitchMm)} × ${c4.rpm / 60} = ${V(b4.vmean)} m/s.`,
      `Ripple: A ${pc(a4.ripple)} %, B ${pc(b4.ripple)} %. Rise and fall: A ${n(a4.rise, 2)} mm, B ${n(b4.rise, 2)} mm.`,
      `There is one ripple for every tooth: A ${c4.a.z1} × ${c4.rpm / 60} = ${rateText(a4.rate)} a second, B ${c4.b.z1} × ${c4.rpm / 60} = ${rateText(b4.rate)} a second.`,
      `Driven speed: ${c4.rpm}/${c4.reduction} = ${n(a4.n2, 1)} rev/min for both, the same way as the driver.`,
    ] }],
    explanation: `A: ${D(a4.d1)} mm; ${V(a4.vmax)}, ${V(a4.vmin)}, ${V(a4.vmean)} m/s; ${pc(a4.ripple)} %; ${n(a4.rise, 2)} mm; ${rateText(a4.rate)} a second. B: ${D(b4.d1)} mm; ${V(b4.vmax)}, ${V(b4.vmin)}, ${V(b4.vmean)} m/s; ${pc(b4.ripple)} %; ${n(b4.rise, 2)} mm; ${rateText(b4.rate)} a second. Both ${n(a4.n2, 1)} rev/min. Drive B runs more smoothly: about a fifth of the ripple, although its chain moves more than twice as fast.`,
    advice: {
      ...advice4(a4), ...advice4(b4),
      smooth: ['Smoothness here means a small ripple. Compare the ripples, not the speeds.', '', 'The two drives have the same ratio, but not the same number of teeth on the driver.'],
    },
  },
  {
    id: 'F08-P006', kind: 'practice', slip: 'The ripple depends on the number of teeth, not on the size.',
    prompt: `(a) The ripple must be less than ${trimmed(100 * c6.limit, 2)} %. (b) Sprocket A has ${c6.a.z1} teeth for a ${P(c6.a.pitchMm)} mm chain. Sprocket B has ${c6.b.z1} teeth for a ${P(c6.b.pitchMm)} mm chain. Each sprocket is used as the driver of its own drive. Find (a) the least number of teeth; (b) both pitch-circle diameters and both ripples. Which sprocket runs more smoothly?`,
    fields: [
      count('teeth', '(a) Least number of teeth', 'teeth', least6.teeth), diameter('dA', '(b) Sprocket A, pitch-circle diameter', a6.d1),
      diameter('dB', '(b) Sprocket B, pitch-circle diameter', b6.d1), ripple('rippleA', '(b) Sprocket A, ripple', a6.ripple), ripple('rippleB', '(b) Sprocket B, ripple', b6.ripple),
      choice('smooth', 'Which sprocket runs more smoothly?', ['sprocket A', 'sprocket B', 'both the same'], a6.ripple < b6.ripple ? 0 : 1),
    ],
    hint: hintOf('F08-P006'),
    methods: [{ name: 'Least teeth, then size against teeth', steps: [
      `(a) The angle whose cosine is ${trimmed(1 - c6.limit, 3)} is ${n(180 / least6.bound, 3)}°. So z > 180/${n(180 / least6.bound, 3)} = ${n(least6.bound, 2)}, and the least is ${least6.teeth} teeth. With ${least6.teeth - 1} teeth the ripple would be ${rippleOf(least6.teeth - 1)} %.`,
      `(b) A: d = ${P(c6.a.pitchMm)} / sin ${trimmed(180 / c6.a.z1, 3)}° = ${D(a6.d1)} mm. B: d = ${P(c6.b.pitchMm)} / sin ${trimmed(180 / c6.b.z1, 3)}° = ${D(b6.d1)} mm.`,
      `Ripple: A ${pc(a6.ripple)} %, B ${pc(b6.ripple)} %.`,
    ] }],
    explanation: `${least6.teeth} teeth. ${D(a6.d1)} mm and ${D(b6.d1)} mm; ${pc(a6.ripple)} % and ${pc(b6.ripple)} %. A runs more smoothly. The two sprockets are almost the same size, but A has a quarter of the ripple because it has twice the teeth.`,
    advice: {
      teeth: wrong('z must be greater than 180° divided by the angle whose cosine is 1 − limit.', [least6.teeth - 1, `The number of teeth must be greater than ${n(least6.bound, 2)}. Round up.`]),
      dA: wrong(PITCH_FORMULA, [arc(c6.a.pitchMm, c6.a.z1), NOT_AN_ARC]),
      dB: wrong(PITCH_FORMULA, [arc(c6.b.pitchMm, c6.b.z1), NOT_AN_ARC]),
      rippleA: wrong('The ripple is 1 − cos(180°/z).'),
      rippleB: wrong('The ripple is 1 − cos(180°/z).'),
      smooth: ['', bare6, `Size does not set the ripple. ${RIPPLE_SLIP}`],
    },
  },
];

// ---- Assessment -------------------------------------------------------------------------------------------------------------------

const question = (id: string, lo: string, prompt: string, fields: GearProblem['fields'], explanation: string, advice: Readonly<Record<string, Advice>>, figure?: string): GearProblem => ({
  id, kind: 'item', lo, prompt, fields, explanation, advice, slip: HINTS[id]![0]!, hint: hintOf(id), figure: figure ?? `hints-${id}`,
});
const usedPitch = c107.pitchMm * (s107.d.rippleShare);

export const items: readonly GearProblem[] = [
  question('F08-P101', 'LO1',
    `A chain of ${P(c101.pitchMm)} mm pitch runs on a ${c101.z1}-tooth driver and a ${c101.z2}-tooth driven sprocket. The driver turns at ${c101.rpm} rev/min counter-clockwise. Find both pitch-circle diameters and the driven speed. Which way does the driven sprocket turn?`,
    [diameter('d1', 'Driver pitch-circle diameter', s101.d1), diameter('d2', 'Driven pitch-circle diameter', s101.d2), shaft('n2', 'Driven speed', s101.n2), choice('turn', 'The driven sprocket turns', SENSES, 0)],
    `d₁ = ${P(c101.pitchMm)} / sin(180°/${c101.z1}) = ${D(s101.d1)} mm, d₂ = ${P(c101.pitchMm)} / sin(180°/${c101.z2}) = ${D(s101.d2)} mm; n₂ = ${c101.rpm} × ${c101.z1}/${c101.z2} = ${n(s101.n2, 1)} rev/min, counter-clockwise.`,
    {
      d1: wrong(PITCH_FORMULA, [arc(c101.pitchMm, c101.z1), NOT_AN_ARC]),
      d2: wrong(PITCH_FORMULA, [arc(c101.pitchMm, c101.z2), NOT_AN_ARC]),
      n2: wrong(COUNT_TEETH,
        [c101.rpm / s101.d.pitchDiameterRatio, `You used the ratio of the pitch diameters. Count teeth: ${c101.rpm} × ${c101.z1}/${c101.z2}.`],
        [(c101.rpm * c101.z2) / c101.z1, 'The driven sprocket has more teeth, so it turns more slowly.']),
      turn: ['', 'A chain turns both sprockets the same way.'],
    }, 'p101Drive'),
  question('F08-P102', 'LO1',
    `A ${c102.z1}-tooth driver for a ${P(c102.pitchMm)} mm chain turns at ${c102.rpm} rev/min. The driven sprocket must turn at ${c102.drivenRpm} rev/min. How many teeth does it need, and what is its pitch-circle diameter?`,
    [count('z2', 'Teeth on the driven sprocket', 'teeth', z102), diameter('d2', 'Its pitch-circle diameter', s102.d2)],
    `z₂ = ${c102.z1} × ${c102.rpm}/${c102.drivenRpm} = ${z102}; d₂ = ${P(c102.pitchMm)} / sin(180°/${z102}) = ${D(s102.d2)} mm.`,
    {
      z2: wrong('The slower sprocket needs more teeth: z₂ = z₁ × n₁/n₂.', [(c102.z1 * c102.drivenRpm) / c102.rpm, 'The slower sprocket needs more teeth, not fewer.']),
      d2: wrong(PITCH_FORMULA,
        [s102.d1 * s102.d.toothRatio, `That is three times the driver’s ${D(s102.d1)} mm. Pitch diameters are not in the ratio of the teeth. Use d = p / sin(180°/${z102}).`],
        [arc(c102.pitchMm, z102), `The pitch is a straight distance, not an arc round the circle. Use d = p / sin(180°/${z102}).`]),
    }),
  question('F08-P103', 'LO2',
    `A ${c103.z1}-tooth driver for a ${P(c103.pitchMm)} mm chain turns at ${c103.rpm} rev/min. Find the greatest, least and mean speed of the chain.`,
    [speed('vmax', 'Greatest chain speed', s103.vmax), speed('vmin', 'Least chain speed', s103.vmin), speed('vmean', 'Mean chain speed', s103.vmean)],
    `R = ${n(s103.R1, 2)} mm and ω = ${omega(c103.rpm, 2)} rad/s: greatest ${V(s103.vmax)} m/s; least ${V(s103.vmax)} × cos(180°/${c103.z1}) = ${V(s103.vmin)} m/s; mean ${c103.z1} × ${metres(c103.pitchMm)} × ${c103.rpm}/60 = ${V(s103.vmean)} m/s.`,
    {
      vmax: wrong('Greatest: ω R.', [s103.vmin, 'The chain is fastest when the pin’s velocity points straight along the chain. The cosine factor belongs to the least speed.']),
      vmin: wrong('Least: ω R cos(180°/z).', [s103.vmax, 'The chain is fastest when the pin’s velocity points straight along the chain. The cosine factor belongs to the least speed.']),
      vmean: wrong('Mean: teeth × pitch × turns per second.', [s103.vmax, 'That is the speed of a pin on the pitch circle, which is the greatest chain speed. The mean is z p n / 60.']),
    }),
  question('F08-P104', 'LO2',
    'The sprocket turns at a steady speed and the chain cannot slip. Why does the speed of the chain still ripple? Choose one.',
    [choice('why', 'Why does the speed ripple?', [
      'The pin carrying the chain moves on a circle, so its speed along the chain changes.',
      'The chain slips a little on each tooth and then catches up with the sprocket.',
      'The links stretch a little and spring back each time a tooth takes the load.',
      'The sprocket itself speeds up and slows down a little once for every tooth.',
    ], 0)],
    'The chain moves with the part of the carrying pin’s velocity that lies along it.',
    {
      why: ['', 'A chain cannot slip: each tooth holds a pin.', 'The links are rigid in this model, and the speed still ripples.', 'The sprocket turns steadily. The chain’s speed ripples all the same.'],
    }),
  question('F08-P105', 'LO3',
    `The speed of a chain must ripple by less than ${trimmed(100 * CASES.P105.limit, 2)} %. What is the least number of teeth on the driver?`,
    [count('teeth', 'Least number of teeth', 'teeth', least105.teeth)],
    `z must be greater than 180° divided by the angle whose cosine is ${trimmed(1 - CASES.P105.limit, 3)}, which is ${n(least105.bound, 2)}, so ${least105.teeth} teeth.`,
    {
      teeth: wrong(HINTS['F08-P105']![1]!, [least105.teeth - 1, `${least105.teeth - 1} teeth give ${rippleOf(least105.teeth - 1)} %, just above ${trimmed(100 * CASES.P105.limit, 2)} %. Take the next whole number above ${n(least105.bound, 2)}.`]),
    }),
  question('F08-P106', 'LO3',
    `A chain of ${P(c106.pitchMm)} mm pitch joins a ${c106.z1}-tooth sprocket and a ${c106.z2}-tooth sprocket, with the shafts about ${c106.centreMm} mm apart. How many links should the chain have, how long is it, and how far apart must the shafts then be?`,
    [count('links', 'Number of links', 'links', s106.links), distance('chain', 'Chain length', s106.chain), distance('centres', 'Distance between the shafts', s106.centres)],
    `K = ${pitchesText(s106.pitches)}, so ${s106.links} links; length ${s106.links} × ${P(c106.pitchMm)} = ${D(s106.chain)} mm; C = ${D(s106.centres)} mm.`,
    {
      links: wrong('Round up to an even whole number.', [s106.links - 1, `Round up, and to an even number: ${pitchesText(s106.pitches)} becomes ${s106.links}.`]),
      chain: wrong('The length is the number of links times the pitch.'),
      centres: wrong('Solve for the distance with the number of links you chose.'),
    }),
  question('F08-P107', 'LO2',
    `An ${c107.z1}-tooth driver for a ${P(c107.pitchMm)} mm chain turns at ${c107.rpm} rev/min. By how much does the straight part of the chain rise and fall, and how many times a second does its speed ripple?`,
    [rise('rise', 'Rise and fall', s107.rise), rate('rate', 'Ripples a second', s107.rate)],
    `R = ${n(s107.R1, 2)} mm, so rise and fall = ${n(s107.R1, 2)} × (1 − cos(180°/${c107.z1})) = ${n(s107.rise, 2)} mm; ${c107.z1} × ${c107.rpm}/60 = ${rateText(s107.rate)} times a second.`,
    {
      rise: wrong('Rise and fall: R × (1 − cos(180°/z)).', [usedPitch, 'You used the pitch in place of the pitch-circle radius.']),
      rate: wrong('There is one ripple for every tooth.', [c107.rpm / 60, `That is the number of turns a second. Each turn has ${c107.z1} teeth, and each tooth gives one ripple.`]),
    }),
  question('F08-P108', 'LO3',
    `A chain of ${P(c108.pitchMm)} mm pitch joins a ${c108.z1}-tooth sprocket and a ${c108.z2}-tooth sprocket. (a) The chain has ${c108.links} links. How far apart must the shafts be? (b) Could a chain of ${c108.tooFew} links be used on these sprockets?`,
    [distance('centres', '(a) Distance between the shafts', s108.centres), choice('short', `(b) Could a chain of ${c108.tooFew} links be used?`, ['yes', 'no'], too108.links ? 0 : 1)],
    `(a) A = ${trimmed(sum(c108), 1)}, K − A = ${trimmed(solveFor(c108, c108.links).rest, 1)}, C = ${D(s108.centres)} mm. (b) No: with the pitch circles touching, ${D(too108.touching)} mm apart, the length formula already asks for ${pitchesText(too108.touchingPitches)} pitches.`,
    {
      centres: wrong('C = (p/4) × [(K − A) + √((K − A)² − 8B)].'),
      short: [`With the sprockets touching, the chain already needs ${pitchesText(too108.touchingPitches)} pitches. ${c108.tooFew} links will not go round.`, ''],
    }),
];

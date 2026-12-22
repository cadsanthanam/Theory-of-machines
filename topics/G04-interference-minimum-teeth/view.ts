// G04 view: turns the model's SI results into millimetres for the drawings, and into the sentences of the Experiment.
// Every gear quantity comes from this topic's model.ts, G01 or G02; this file scales, places, rounds and words. Lengths to 0.01 mm, or finer when 0.01 would print as zero.
import { gearOutline } from '../../src/shared/gears/toothOutline';
import { DEG } from '../../src/shared/learning/authoring';
import { parseNumber } from '../../src/shared/learning/grade';
import type { Vec } from '../../src/shared/kinematics/arrows';
import { ADDENDUM_DEFAULT, DEDENDUM_DEFAULT, baseRadius, pitchRadius, rootRadius, tipRadius } from '../G01-gear-terminology-ratio/model';
import { involuteFunction, standardMesh } from '../G02-involute-law-of-gearing/model';
import type { MeshData } from '../G02-involute-law-of-gearing/model';
import { checkPair, checkRack, minimumPinionTeeth, pairForRatio } from './model';
import type { InterferenceClassification, MinimumTeethData, PairCheckData, PairCheckInput, RackCheckData, ToothPair } from './model';

/** k1 and k2: tooth height above the pitch circle, in modules. Gear 1 is drawn on the left. */
export interface Settings { readonly moduleMm: number; readonly z1: number; readonly z2: number; readonly phiDeg: number; readonly k1: number; readonly k2: number }
export const START: Settings = { moduleMm: 4, z1: 18, z2: 45, phiDeg: 20, k1: ADDENDUM_DEFAULT, k2: ADDENDUM_DEFAULT };
/** The pair that activity 3 asks the learner to repair. */
export const FAILING: Settings = { ...START, z1: 12, z2: 30 };
export const MODULES = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10] as const;
export const PRESSURE_ANGLES = [14.5, 20, 25] as const;
export const RATIOS = [['1', 1], ['3:2', 1.5], ['2', 2], ['5:2', 2.5], ['3', 3], ['4', 4], ['5', 5], ['10', 10], ['Rack', 'rack']] as const;
export type RatioName = (typeof RATIOS)[number][0];
export const ratioValue = (name: RatioName): number | 'rack' => RATIOS.find(([n]) => n === name)![1];
export const RANGE = { z: { min: 8, max: 150, step: 1 }, pinion: { min: 8, max: 40, step: 1 }, addendum: { min: 0.5, max: 1.2, step: 0.05 } } as const;

/** A rounded number with a true minus sign, and never "−0.00". */
export function fig(x: number, decimals: number): string {
  const s = Math.abs(x).toFixed(decimals);
  return (x < 0 && Number(s) !== 0 ? '−' : '') + s;
}
/** The size of a small distance in mm: two decimals, or as many as its first figure needs. */
export function gapText(metres: number): string {
  const x = Math.abs(1000 * metres);
  for (let n = 2; n < 16; n++) if (x >= 10 ** -n) return x.toFixed(n) + ' mm';
  return '0.00 mm';
}
export const NOT_DEFINED = 'Not defined';
const mm = (metres: number) => fig(1000 * metres, 2) + ' mm';

export const inputOf = (s: Settings): PairCheckInput => ({ module_m: s.moduleMm / 1000, z1: s.z1, z2: s.z2, pressureAngle_rad: s.phiDeg * DEG, addendumCoefficient1: s.k1, addendumCoefficient2: s.k2 });
/** Data that must exist. Throws otherwise, so a bad constant fails a test and never reaches a learner. */
function must<T>(r: { status: string; data?: unknown; diagnostics: readonly { message: string }[] }): T {
  if (r.status !== 'valid') throw new Error('G04 view: ' + (r.diagnostics[0]?.message ?? r.status));
  return r.data as T;
}
export const checkOf = (s: Settings): PairCheckData => must(checkPair(inputOf(s)));
/** Which tips the model says reach past the end of the line of action. */
export const pastOf = (s: Settings): { readonly wheel: boolean; readonly pinion: boolean } => { const codes = checkPair(inputOf(s)).diagnostics.map((d) => d.code); return { wheel: codes.includes('wheel-tip-interference'), pinion: codes.includes('pinion-tip-interference') }; };
export const rackOf = (moduleMm: number, z: number, phiDeg: number, k: number): RackCheckData => must(checkRack({ module_m: moduleMm / 1000, pinionTeeth: z, pressureAngle_rad: phiDeg * DEG, addendumCoefficient: k }));
export const fewestOf = (gearRatio: number | 'rack', phiDeg: number, k: number): MinimumTeethData => must(minimumPinionTeeth({ gearRatio, pressureAngle_rad: phiDeg * DEG, addendumCoefficient: k }));

// ---- typed values -----------------------------------------------------------------------------------------------------
export type Texts = Readonly<{ z1: string; z2: string; k1: string; k2: string }>;
export const textsOf = (s: Settings): Texts => ({ z1: String(s.z1), z2: String(s.z2), k1: String(s.k1), k2: String(s.k2) });
export type Rest = Pick<Settings, 'moduleMm' | 'phiDeg'>;
export interface Entry { readonly settings: Settings | null; readonly errors: Partial<Record<keyof Texts, string>> }
/** Reads the typed values. Either there are settings that the model accepts, or there is a message and the caller keeps the previous pair. */
export function read(texts: Texts, rest: Rest): Entry {
  const errors: Partial<Record<keyof Texts, string>> = {}, n = { z1: parseNumber(texts.z1), z2: parseNumber(texts.z2), k1: parseNumber(texts.k1), k2: parseNumber(texts.k2) };
  const s: Settings = { ...rest, z1: n.z1 ?? NaN, z2: n.z2 ?? NaN, k1: n.k1 ?? NaN, k2: n.k2 ?? NaN }, told = checkPair(inputOf(s)).diagnostics;
  for (const key of ['z1', 'z2'] as const) {
    const said = told.find((d) => d.code === `${key}-not-finite` || d.code === `${key}-not-integer`);
    if (said) errors[key] = said.message;
    else if (s[key] < RANGE.z.min || s[key] > RANGE.z.max) errors[key] = `Use from ${RANGE.z.min} to ${RANGE.z.max} teeth.`;
  }
  for (const key of ['k1', 'k2'] as const) {
    if (n[key] === null) errors[key] = 'Enter the addendum as a number.';
    else if (s[key] < RANGE.addendum.min || s[key] > RANGE.addendum.max) errors[key] = `Use from ${RANGE.addendum.min} to ${RANGE.addendum.max} modules.`;
  }
  return { settings: Object.keys(errors).length ? null : s, errors };
}
/** A typed number of pinion teeth for activity 2. */
export function readPinion(text: string): { readonly z: number } | { readonly error: string } {
  const r = pairForRatio({ pinionTeeth: parseNumber(text) ?? NaN, gearRatio: 1, pressureAngle_rad: START.phiDeg * DEG, addendumCoefficient: ADDENDUM_DEFAULT }), z = parseNumber(text) ?? NaN;
  const said = r.diagnostics.find((d) => d.code === 'pinion-teeth-not-finite' || d.code === 'pinion-teeth-not-integer');
  if (said) return { error: said.message };
  return z < RANGE.pinion.min || z > RANGE.pinion.max ? { error: `Use from ${RANGE.pinion.min} to ${RANGE.pinion.max} teeth.` } : { z };
}

// ---- the drawing --------------------------------------------------------------------------------------------------------
export const RATIO = 0.6; // height of a mesh stage over its width
const gearOf = (moduleMm: number, z: number, phiDeg: number, k: number) => {
  const m = moduleMm / 1000, c = { pitchMm: 1000 * pitchRadius(m, z), baseMm: 1000 * baseRadius(m, z, phiDeg * DEG), tipMm: 1000 * tipRadius(m, z, k, false), rootMm: 1000 * rootRadius(m, z, DEDENDUM_DEFAULT, false) };
  return { ...c, outlineMm: gearOutline({ teeth: z, baseRadiusMm: c.baseMm, pitchRadiusMm: c.pitchMm, tipRadiusMm: c.tipMm, rootRadiusMm: c.rootMm, pointsPerFlank: 14 }) };
};
type DrawnGear = ReturnType<typeof gearOf> & { readonly centreMm: Vec };
/** Where a tip circle (or the tip line of a rack) cuts the line of action. `past` when that is beyond the interference point `limitMm`. */
export interface TipMark { readonly of: Part; readonly atMm: Vec; readonly limitMm: Vec; readonly past: boolean }
export type Part = 'pinion' | 'wheel' | 'rack';
export interface Layout {
  readonly moduleMm: number;
  readonly gear1: DrawnGear;
  readonly gear2: DrawnGear | null;
  /** Points of a few teeth of the rack, from below to above, for the rack at the drawn position. */
  readonly rack: { readonly outlineMm: readonly Vec[]; readonly tipXMm: number; readonly pitchXMm: number } | null;
  readonly names: readonly [Part, Part];
  readonly pitchPointMm: Vec;
  readonly n1Mm: Vec;
  /** For a rack the line has no second end. This is then the point where the pinion's tip circle cuts it. */
  readonly n2Mm: Vec;
  readonly usedMm: readonly [Vec, Vec];
  readonly tips: readonly TipMark[];
  readonly angles: readonly [number, number];
}
/** Which tooth tip stands on the line of action in the picture. */
export type Shown = 1 | 2;
/** Drawing angles that put a tooth of both gears in contact at the distance s from P (a quarter of a tooth spacing from the middle of a tooth to its side). */
const anglesAt = (s: Settings, baseMm: number, sMm: number, omega2OverOmega1: number): readonly [number, number] => {
  const turn = sMm / baseMm;
  return [turn - Math.PI / (2 * s.z1), Math.PI - Math.PI / (2 * s.z2) + omega2OverOmega1 * turn];
};
export function layout(s: Settings, shown: Shown): Layout {
  const d = checkOf(s), mesh = must<MeshData>(standardMesh({ module_m: s.moduleMm / 1000, z1: s.z1, z2: s.z2, cutterPressureAngle_rad: s.phiDeg * DEG, addendumCoefficient1: s.k1, addendumCoefficient2: s.k2 }));
  const g1 = gearOf(s.moduleMm, s.z1, s.phiDeg, s.k1), g2 = gearOf(s.moduleMm, s.z2, s.phiDeg, s.k2), P: Vec = [g1.pitchMm, 0], u = mesh.lineOfActionDirection, along = (metres: number): Vec => [P[0] + 1000 * metres * u[0], 1000 * metres * u[1]];
  const n1Mm = along(-mesh.interferencePoint1Distance_m), n2Mm = along(mesh.interferencePoint2Distance_m), names = d.pinionIsGear === 1 ? ['pinion', 'wheel'] as const : ['wheel', 'pinion'] as const;
  const over = pastOf(s);
  return {
    moduleMm: s.moduleMm, gear1: { ...g1, centreMm: [0, 0] }, gear2: { ...g2, centreMm: [g1.pitchMm + g2.pitchMm, 0] }, rack: null, names, pitchPointMm: P, n1Mm, n2Mm, usedMm: [along(mesh.contactStart_m), along(mesh.contactEnd_m)],
    tips: [{ of: names[1], atMm: along(mesh.drivenTipCrossing_m), limitMm: n1Mm, past: over[names[1]] }, { of: names[0], atMm: along(mesh.driverTipCrossing_m), limitMm: n2Mm, past: over[names[0]] }],
    angles: anglesAt(s, g1.baseMm, 1000 * (shown === 2 ? mesh.drivenTipCrossing_m : mesh.driverTipCrossing_m), mesh.omega2OverOmega1),
  };
}
/** Which tip to put on the line of action when the learner has not chosen: the one that reaches too far, and the wheel's when there is a doubt. */
export function telling(s: Settings): Shown { const d = checkOf(s), wheel = d.pinionIsGear === 1 ? 2 : 1; return d.pinionTipExcess_m > d.wheelTipExcess_m ? d.pinionIsGear : wheel; }
/** A pinion with a rack. A rack tooth has straight sides at the pressure angle, so this drawing of the rack is exact down to its root. */
export function rackLayout(moduleMm: number, z: number, phiDeg: number, k: number): Layout {
  const d = rackOf(moduleMm, z, phiDeg, k), g = gearOf(moduleMm, z, phiDeg, k), P: Vec = [g.pitchMm, 0], u: Vec = [Math.sin(phiDeg * DEG), Math.cos(phiDeg * DEG)], along = (x: number): Vec => [P[0] + x * u[0], x * u[1]];
  const largest = 1000 * d.largestRackAddendum_m, n1 = -largest / u[0], tip = (-k * moduleMm) / u[0], end = Math.sqrt(g.tipMm ** 2 - g.baseMm ** 2) + n1, turn = tip / g.baseMm;
  // Half a rack tooth at its tip and at its root, and the middle of the tooth whose lower side touches at P when nothing has turned.
  const pitch = Math.PI * moduleMm, slope = Math.tan(phiDeg * DEG), half = (x: number) => pitch / 4 + slope * x, tipX = P[0] - k * moduleMm, rootX = P[0] + DEDENDUM_DEFAULT * moduleMm, middle = pitch / 4 + g.pitchMm * turn;
  const each = Math.ceil((1.1 * g.tipMm) / pitch) + 3; // enough teeth to fill the height of either view
  const teeth = Array.from({ length: 2 * each + 1 }, (_, i) => i - each).flatMap((i): Vec[] => { const y = middle + i * pitch; return [[rootX, y - half(DEDENDUM_DEFAULT * moduleMm)], [tipX, y - half(-k * moduleMm)], [tipX, y + half(-k * moduleMm)], [rootX, y + half(DEDENDUM_DEFAULT * moduleMm)]]; });
  const n1Mm = along(n1), n2Mm = along(end);
  return {
    moduleMm, gear1: { ...g, centreMm: [0, 0] }, gear2: null, rack: { outlineMm: teeth, tipXMm: tipX, pitchXMm: P[0] }, names: ['pinion', 'rack'], pitchPointMm: P, n1Mm, n2Mm, usedMm: [along(Math.max(tip, n1)), n2Mm],
    tips: [{ of: 'rack', atMm: along(tip), limitMm: n1Mm, past: d.classification === 'interference' }], angles: [turn - Math.PI / (2 * z), 0],
  };
}
export interface Box { readonly x: number; readonly y: number; readonly width: number; readonly height: number }
export type Zoom = 'close' | 'whole';
export function boxOf(at: Layout, zoom: Zoom): Box {
  // The close view is wider when a tip reaches so far past the end that it would fall outside (tall teeth at 14.5°).
  if (zoom === 'close') { const far = Math.max(0, ...at.tips.filter((t) => t.past).map((t) => Math.abs(t.atMm[1] - at.pitchPointMm[1]))), width = Math.max(15 * at.moduleMm, (2.4 * far) / RATIO), height = width * RATIO; return { x: at.pitchPointMm[0] - width / 2, y: -height / 2, width, height }; }
  const left = -at.gear1.tipMm, right = at.gear2 ? at.gear2.centreMm[0] + at.gear2.tipMm : at.pitchPointMm[0] + 6 * at.moduleMm, width = Math.max(1.06 * (right - left), (2.12 * Math.max(at.gear1.tipMm, at.gear2?.tipMm ?? 0)) / RATIO), height = width * RATIO;
  return { x: (left + right) / 2 - width / 2, y: -height / 2, width, height };
}

// ---- the sentences ---------------------------------------------------------------------------------------------------------
export type Rows = readonly (readonly [string, string])[];
const NAMES = { wheel: 'wheel', pinion: 'pinion', rack: 'rack' } as const;
const reach = (of: Part, excess: number, module_m: number, past = false): string => {
  const what = of === 'rack' ? 'The tip line of the rack' : `The ${NAMES[of]}’s tip circle`;
  if (!past && Math.abs(excess) <= 1e-9 * module_m) return `${what} passes exactly through the interference point.`;
  return excess > 0 ? (of === 'rack' ? `${what} reaches ${gapText(excess)} too far.` : `${what} is too large by ${gapText(excess)}.`) : `${what} clears its limit by ${gapText(excess)}.`;
};
export const wheelSentence = (s: Settings, d = checkOf(s)): string => reach('wheel', d.wheelTipExcess_m, s.moduleMm / 1000, pastOf(s).wheel);
export const pinionSentence = (s: Settings, d = checkOf(s)): string => reach('pinion', d.pinionTipExcess_m, s.moduleMm / 1000, pastOf(s).pinion);
export function verdict(d: PairCheckData): string {
  if (d.classification === 'clear') return 'No interference.';
  if (d.classification === 'limit') return 'The tip passes exactly through the interference point. This is the largest addendum this pair allows.';
  const wheel = d.wheelTipExcess_m > 0, pinion = d.pinionTipExcess_m > 0;
  return `Interference. ${wheel && pinion ? 'Both tips reach too far.' : `The ${wheel ? 'wheel' : 'pinion'}’s tips reach too far.`} These teeth would dig in.`;
}
export const contactText = (d: PairCheckData): string => {
  if (typeof d.contactRatio !== 'number') return NOT_DEFINED;
  for (let n = 3; n < 9; n++) { const t = fig(d.contactRatio, n); if (Number(t) !== 1 || d.contactClassification === 'limit') return t; }
  return fig(d.contactRatio, 9);
};
const modules = (metres: number, moduleMm: number) => `${mm(metres)} (${fig((1000 * metres) / moduleMm, 3)} modules)`;
export function pairRows(s: Settings): Rows {
  const d = checkOf(s), m = s.moduleMm / 1000;
  return [
    ['Tip radius of the wheel', mm(d.largestWheelTipRadius_m + d.wheelTipExcess_m)], ['Largest tip radius the wheel may have', mm(d.largestWheelTipRadius_m)], ['Largest addendum of the wheel', modules(d.largestWheelAddendum_m, 1000 * m)],
    ['Tip radius of the pinion', mm(d.largestPinionTipRadius_m + d.pinionTipExcess_m)], ['Largest tip radius the pinion may have', mm(d.largestPinionTipRadius_m)], ['Largest addendum of the pinion', modules(d.largestPinionAddendum_m, 1000 * m)],
    ['Contact ratio', contactText(d)],
  ];
}
/** The teeth of one gear would come to a point before they reach the tip circle, so the drawn tooth is shorter than the numbers say. */
export function pointed(s: Settings): readonly Part[] {
  const thin = (z: number, k: number) => { const m = s.moduleMm / 1000, phi = s.phiDeg * DEG; return Math.PI / (2 * z) + involuteFunction(phi) - involuteFunction(Math.acos(baseRadius(m, z, phi) / tipRadius(m, z, k, false))) < 0; };
  const pinionFirst = s.z1 <= s.z2, [pinion, wheel] = pinionFirst ? [thin(s.z1, s.k1), thin(s.z2, s.k2)] : [thin(s.z2, s.k2), thin(s.z1, s.k1)];
  return [...(wheel ? ['wheel' as const] : []), ...(pinion ? ['pinion' as const] : [])];
}
export const pointedNote = (parts: readonly Part[]): string => (parts.length ? `At this tooth height the teeth of the ${parts.join(' and the ')} come to a point before they reach the tip circle. The numbers use the tip circle, so for these teeth they are only a guide.` : '');

// ---- activity 1: find the interference point ----------------------------------------------------------------------------------
export type First = 'the tips of the wheel reach past N1' | 'the tips of the pinion reach past N2' | 'nothing goes wrong';
export const FIRSTS: readonly (readonly [First, string])[] = [['the tips of the wheel reach past N1', 'The tips of the wheel reach past N1'], ['the tips of the pinion reach past N2', 'The tips of the pinion reach past N2'], ['nothing goes wrong', 'Nothing goes wrong']];
/** Said once a tip reaches too far, so the guess is answered by the picture and not before. */
export const firstAnswer = (d: PairCheckData, guess: First | null): string => (guess && d.classification === 'interference' ? `You guessed: ${guess}.` : '');

// ---- activity 2: how few teeth ---------------------------------------------------------------------------------------------------
export const GUESSES = ['12', '14', '16', '17', '18'] as const;
export type Guess = (typeof GUESSES)[number];
export interface Choice2 { readonly ratio: RatioName; readonly pinion: number; readonly phiDeg: number; readonly k: number; readonly moduleMm: number }
export const START2: Choice2 = { ratio: '5:2', pinion: START.z1, phiDeg: START.phiDeg, k: ADDENDUM_DEFAULT, moduleMm: START.moduleMm };
/** Wheel teeth for the chosen ratio and pinion, or the sentence that says why there is none. */
export function wheelFor(c: Choice2): { readonly z: number } | { readonly needed: number; readonly next: ToothPair | null; readonly says: string } {
  const g = ratioValue(c.ratio);
  if (g === 'rack') throw new Error('G04 view: a rack has no number of teeth');
  const r = pairForRatio({ pinionTeeth: c.pinion, gearRatio: g, pressureAngle_rad: c.phiDeg * DEG, addendumCoefficient: c.k });
  if (r.status === 'valid') return { z: r.data.wheelTeeth };
  const next = r.data?.nextWholePair ?? null, needed = r.data?.wheelTeethRequired ?? NaN;
  // A pair can be free of interference and still lose contact, so "works" is said only when the contact ratio is above 1 too.
  const good = next && checkOf(settingsOf({ ...c, pinion: next[0] }, next[1])).contactClassification === 'continuous';
  return { needed, next, says: `${c.pinion} teeth cannot make ${c.ratio} with a whole wheel.${next ? ` The next pair ${good ? 'that works' : 'without interference'} is ${next[0]} and ${next[1]}.${good ? '' : ' But its contact ratio is not above 1.'}` : ''}` };
}
export const settingsOf = (c: Choice2, wheel: number): Settings => ({ moduleMm: c.moduleMm, z1: c.pinion, z2: wheel, phiDeg: c.phiDeg, k1: c.k, k2: c.k });
export function rackVerdict(d: RackCheckData): string {
  const said: Record<InterferenceClassification, string> = {
    clear: 'No interference with a rack. A rack-shaped cutter would not undercut this pinion.',
    limit: 'The tip line passes exactly through the interference point. This is the largest addendum the rack may have.',
    interference: 'Interference with a rack. A rack-shaped cutter would undercut this pinion.',
  };
  return said[d.classification];
}
export const rackSentence = (c: Choice2): string => reach('rack', rackOf(c.moduleMm, c.pinion, c.phiDeg, c.k).rackTipExcess_m, c.moduleMm / 1000);
/** The other question, asked of the same pinion: what happened when it was cut. k is the height of the straight part of the cutter's tooth. The cutter makes the
 * space for the wheel's tips, so this is the wheel's addendum and not the pinion's. */
export const cutSentence = (moduleMm: number, z: number, phiDeg: number, k: number): string => (rackOf(moduleMm, z, phiDeg, k).classification === 'interference' ? `A rack-shaped cutter would undercut a gear with ${z} teeth.` : `A rack-shaped cutter would not undercut a gear with ${z} teeth.`) + ` This is for a cutter whose straight part is ${k} module high.`;
/** Addendum of the gear with more teeth, in modules. */
export const wheelAddendumOf = (s: Settings): number => (s.z1 <= s.z2 ? s.k2 : s.k1);
/** Said beside the picture when a real pinion like the drawn one could not have the drawn tooth side. */
export const notDrawn = (moduleMm: number, z: number, phiDeg: number, k: number): string => (rackOf(moduleMm, z, phiDeg, k).classification === 'interference' ? ` A rack-shaped cutter would cut away a part of the tooth side of a real gear with ${z} teeth. That is not drawn.` : ' No undercut is drawn.');
export function fewestRows(c: Choice2): Rows {
  const g = ratioValue(c.ratio), d = fewestOf(g, c.phiDeg, c.k), rack = fewestOf('rack', c.phiDeg, c.k);
  if (g === 'rack') return [['The formula for a rack gives', fig(d.thresholdTeeth, 2)], ['Fewest teeth with a rack, or with a rack-shaped cutter', String(d.minimumPinionTeeth)]];
  return [['The formula for this ratio gives', fig(d.thresholdTeeth, 2)], ['Fewest pinion teeth that avoid interference in mesh', String(d.minimumPinionTeeth)], ['Smallest whole pair with this ratio', d.smallestWholePair ? `${d.smallestWholePair[0]} and ${d.smallestWholePair[1]}` : 'none'], ['For comparison: fewest teeth that a rack-shaped cutter does not undercut', String(rack.minimumPinionTeeth)]];
}
/** The guess was about 5:2 at 20° with full-depth teeth, so it is judged only for that case. */
export function guessAnswer(c: Choice2, guess: Guess | null): string {
  if (!guess || c.ratio !== START2.ratio || c.phiDeg !== START2.phiDeg || c.k !== START2.k) return '';
  const pair = fewestOf(2.5, c.phiDeg, c.k).smallestWholePair![0];
  if (Number(guess) > pair && 'needed' in wheelFor({ ...c, pinion: Number(guess) })) return `You guessed ${guess}. That is enough teeth to avoid interference, but ${guess} teeth cannot make 5:2 with a whole wheel. A smaller pinion works.`;
  return Number(guess) === pair ? `You guessed ${guess}. That is right.` : `You guessed ${guess}.${Number(guess) > pair ? ' That pinion has no interference, but a smaller one works too.' : ' That pinion is too small.'}`;
}

// ---- activity 3: a pair that works -------------------------------------------------------------------------------------------------
export type Repair = 'teeth' | 'angle' | 'short';
export const REPAIRS: readonly { readonly id: Repair; readonly name: string; readonly cost: string }[] = [
  { id: 'teeth', name: 'More teeth on both gears', cost: 'Cost: the gears are larger and the shafts are further apart.' },
  { id: 'angle', name: 'A larger pressure angle', cost: 'Cost: the contact ratio is smaller than with more teeth, and the teeth push the shafts apart harder.' },
  { id: 'short', name: 'Shorter teeth', cost: 'Cost: the contact ratio is smaller than with more teeth.' },
];
const small = (s: Settings) => Math.min(s.z1, s.z2), large = (s: Settings) => Math.max(s.z1, s.z2);
/** The gear ratio is larger over smaller, so it does not matter which gear is on the left. */
const sameRatio = (a: Settings, b: Settings) => small(a) * large(b) === large(a) * small(b);
export const works = (s: Settings): boolean => { const d = checkOf(s); return d.classification !== 'interference' && d.contactClassification === 'continuous'; };
/** The one way in which this pair repairs the failing pair, or null when it does not work, has another ratio, or changes several things. */
export function repairOf(s: Settings): Repair | null {
  // Another module changes the sizes too, and a taller tooth is not a shorter one: neither belongs to a single repair.
  if (!works(s) || !sameRatio(s, FAILING) || s.moduleMm !== FAILING.moduleMm || s.k1 > FAILING.k1 || s.k2 > FAILING.k2) return null;
  const changed: Repair[] = [...(small(s) !== small(FAILING) ? ['teeth' as const] : []), ...(s.phiDeg !== FAILING.phiDeg ? ['angle' as const] : []), ...(s.k1 !== FAILING.k1 || s.k2 !== FAILING.k2 ? ['short' as const] : [])];
  return changed.length === 1 ? changed[0]! : null;
}
export function repairSentence(s: Settings): string {
  const d = checkOf(s), centres = (x: Settings) => 1000 * (pitchRadius(x.moduleMm / 1000, x.z1) + pitchRadius(x.moduleMm / 1000, x.z2));
  if (d.classification === 'interference') return s.moduleMm !== FAILING.moduleMm && small(s) === small(FAILING) && large(s) === large(FAILING) && s.phiDeg === FAILING.phiDeg && s.k1 === FAILING.k1 && s.k2 === FAILING.k2
    ? 'Still interference. Another module changes every length by the same factor, so it does not help.' : 'This pair fails: interference.';
  if (d.contactClassification !== 'continuous') return d.contactClassification === 'limit' ? 'This pair fails in another way: one pair of teeth leaves at the instant the next arrives.' : 'This pair fails in another way: there is no interference, but the contact ratio is less than 1. For part of the time no teeth touch.';
  if (!sameRatio(s, FAILING)) return 'This pair works, but its gear ratio is no longer 5:2. Keep the ratio.';
  const way = repairOf(s);
  if (!way) return 'This pair works. You changed more than one thing. Try to repair the first pair with one kind of change.';
  const r = REPAIRS.find((x) => x.id === way)!;
  return `This pair works. ${r.cost}${way === 'teeth' ? ` The shafts are ${fig(centres(s), 0)} mm apart. They were ${fig(centres(FAILING), 0)} mm apart.` : ''}`;
}

// G04 science: whether a tooth tip reaches past an interference point, the largest addendum that avoids it, and the fewest teeth a pinion may have.
// SI in, SI out. Equations and input rules: topic SSOT section 2. No React, no drawing. No topic imports this file yet; its exported names follow the plan.
// External spur pair on the standard centre distance, or a pinion with a rack. Which gear drives does not matter here, so there is no speed.
// The pinion is the gear with fewer teeth (gear 1 when the counts are equal) and the wheel is the other. The line of action and its two ends are G02's,
// the contact ratio is G03's. Pointed teeth, profile shift, ring gears and the shape of an undercut tooth are not judged here.
import { ADDENDUM_MAX, PRESSURE_ANGLE_MAX_RAD, PRESSURE_ANGLE_MIN_RAD, Z_MAX, Z_MIN, baseRadius, pitchRadius, tipRadius } from '../G01-gear-terminology-ratio/model';
import { standardMesh } from '../G02-involute-law-of-gearing/model';
import { solveContact } from '../G03-contact-path-sliding/model';
import type { ContactData, ContactInput, Quantity } from '../G03-contact-path-sliding/model';
import type { Diagnostic, Failure, Outcome } from '../../src/shared/scientific-run';

export type PairCheckInput = Omit<ContactInput, 'omega1_rad_s'>;
export type InterferenceClassification = 'clear' | 'limit' | 'interference';
export interface PairCheckData {
  readonly classification: InterferenceClassification;
  readonly pinionIsGear: 1 | 2;
  /** How far a tip circle is larger than the largest one that avoids interference, along a radius. Negative when clear. */
  readonly wheelTipExcess_m: number;
  readonly pinionTipExcess_m: number;
  readonly largestWheelTipRadius_m: number;
  readonly largestPinionTipRadius_m: number;
  readonly largestWheelAddendum_m: number;
  readonly largestPinionAddendum_m: number;
  /** With both addenda at their largest, so that the teeth use the whole line from N1 to N2. */
  readonly largestContactRatio: number;
  /** G03's answers for the same pair. The contact ratio is withheld when there is interference. */
  readonly contactRatio: Quantity;
  readonly contactClassification: ContactData['classification'];
}
export interface MinimumTeethInput {
  readonly pressureAngle_rad: number;
  /** Of the tooth whose tip endangers the pinion: the wheel's, the rack's or the cutter's, in modules. */
  readonly addendumCoefficient: number;
  /** Teeth of the wheel over teeth of the pinion, 1 or more. */
  readonly gearRatio: number | 'rack';
}
/** Teeth of the pinion, teeth of the wheel. */
export type ToothPair = readonly [number, number];
export interface MinimumTeethData {
  /** The limit as a real number. */
  readonly thresholdTeeth: number;
  /** The next whole number, and never fewer than a gear can have in these models. */
  readonly minimumPinionTeeth: number;
  /** The smallest pair with exactly this gear ratio. Left out for a rack, and when no pair in the range of tooth counts has it. */
  readonly smallestWholePair?: ToothPair;
}
export interface PairForRatioInput { readonly pinionTeeth: number; readonly gearRatio: number; readonly pressureAngle_rad: number; readonly addendumCoefficient: number }
export interface PairForRatioData {
  readonly wheelTeeth: number;
  /** Given only with a refusal. */
  readonly wheelTeethRequired?: number;
  /** The next pair with this gear ratio that also avoids interference in mesh. Left out when there is none in the range of tooth counts. */
  readonly nextWholePair?: ToothPair;
}
export interface RackCheckInput { readonly module_m: number; readonly pinionTeeth: number; readonly pressureAngle_rad: number; readonly addendumCoefficient: number }
export interface RackCheckData {
  readonly classification: InterferenceClassification;
  /** How far the tip line of the rack lies past the pinion's interference point, towards the shaft. Negative when clear. */
  readonly rackTipExcess_m: number;
  readonly largestRackAddendum_m: number;
}

const note = (code: string, message: string, ...fields: string[]): Diagnostic => ({ code, message, fields });
const positive = (x: number) => Number.isFinite(x) && x > 0;
/** Width of the band in which a tip counts as exactly at its limit, in modules (chapter plan, section 4.5). For a pair it is measured along the line of action, as in G03. */
const BAND = 1e-9;
const AT_LIMIT = 'interference-at-limit';
const classify = (furthest: number, module_m: number): InterferenceClassification => (furthest > BAND * module_m ? 'interference' : furthest >= -BAND * module_m ? 'limit' : 'clear');
const atLimit = (...fields: string[]) => note(AT_LIMIT, 'The tip passes exactly through the interference point. This is the largest addendum allowed here.', ...fields);

/** Whether the tips of an external pair reach past the interference points, by how much, and how large the addenda could be. */
export function checkPair(input: PairCheckInput): Outcome<PairCheckData> {
  const { module_m: m, z1, z2, pressureAngle_rad: phi, addendumCoefficient1: k1, addendumCoefficient2: k2 } = input, contact = solveContact({ ...input, omega1_rad_s: 0 });
  if (contact.status !== 'valid' && contact.status !== 'event-limited') return { status: contact.status, diagnostics: contact.diagnostics };
  const mesh = standardMesh({ module_m: m, z1, z2, cutterPressureAngle_rad: phi, addendumCoefficient1: k1, addendumCoefficient2: k2 });
  if (mesh.status !== 'valid') return { status: mesh.status as Failure, diagnostics: mesh.diagnostics };
  // O1 N1 N2 and O2 N2 N1 have a right angle at the gear's own base circle, so the other interference point is at √(rb² + N1N2²) from the shaft.
  const line = mesh.data.interferencePoint1Distance_m + mesh.data.interferencePoint2Distance_m;
  const gear = (z: number, k: number) => { const largest = Math.hypot(baseRadius(m, z, phi), line); return { excess: tipRadius(m, z, k, false) - largest, largest, addendum: largest - pitchRadius(m, z) }; };
  // The class asks G03's question, on the same lengths: does the tip crossing lie past the interference point along the line? So the two topics cannot disagree at the limit.
  const one = { ...gear(z1, k1), field: 'addendumCoefficient1', beyond: mesh.data.driverTipCrossing_m - mesh.data.interferencePoint2Distance_m }, two = { ...gear(z2, k2), field: 'addendumCoefficient2', beyond: -mesh.data.drivenTipCrossing_m - mesh.data.interferencePoint1Distance_m }, pinionIsGear = z1 <= z2 ? 1 : 2;
  const [pinion, wheel] = pinionIsGear === 1 ? [one, two] : [two, one], classification = classify(Math.max(wheel.beyond, pinion.beyond), m), past = BAND * m;
  return {
    status: 'valid',
    data: {
      classification, pinionIsGear, wheelTipExcess_m: wheel.excess, pinionTipExcess_m: pinion.excess, largestWheelTipRadius_m: wheel.largest, largestPinionTipRadius_m: pinion.largest,
      largestWheelAddendum_m: wheel.addendum, largestPinionAddendum_m: pinion.addendum, largestContactRatio: line / mesh.data.basePitch_m,
      contactRatio: contact.data.contactRatio, contactClassification: contact.data.classification,
    },
    diagnostics: classification === 'limit' ? [atLimit(...[wheel, pinion].filter((g) => g.beyond >= -past).map((g) => g.field))] : [
      ...(wheel.beyond > past ? [note('wheel-tip-interference', 'The tips of the wheel reach too far. They would dig into the teeth of the pinion.', 'z1', 'z2', 'pressureAngle_rad', wheel.field)] : []),
      ...(pinion.beyond > past ? [note('pinion-tip-interference', 'The tips of the pinion reach too far. They would dig into the teeth of the wheel.', 'z1', 'z2', 'pressureAngle_rad', pinion.field)] : []),
    ],
  };
}

function checkTooth(phi: number, k: number): Diagnostic[] {
  const slack = 1e-12; // an angle converted from degrees may miss a limit by one rounding step
  return [
    ...(phi >= PRESSURE_ANGLE_MIN_RAD - slack && phi <= PRESSURE_ANGLE_MAX_RAD + slack ? [] : [note('pressure-angle-out-of-range', 'Use a pressure angle from 10° to 30°.', 'pressureAngle_rad')]),
    ...(!positive(k) ? [note('addendum-not-positive', 'The addendum must be greater than 0.', 'addendumCoefficient')] : k > ADDENDUM_MAX ? [note('addendum-out-of-range', `The addendum can be at most ${ADDENDUM_MAX} modules.`, 'addendumCoefficient')] : []),
  ];
}
function checkRatio(g: number): Diagnostic[] {
  if (!Number.isFinite(g)) return [note('gear-ratio-not-finite', 'Enter the gear ratio as a number.', 'gearRatio')];
  return g < 1 ? [note('gear-ratio-below-one', 'The gear ratio is the larger tooth count divided by the smaller. It is never less than 1.', 'gearRatio')] : [];
}
function checkPinion(z: number): Diagnostic[] {
  if (!Number.isFinite(z)) return [note('pinion-teeth-not-finite', 'Enter the number of teeth.', 'pinionTeeth')];
  if (!Number.isInteger(z)) return [note('pinion-teeth-not-integer', 'A gear has a whole number of teeth.', 'pinionTeeth')];
  return z < Z_MIN || z > Z_MAX ? [note('pinion-teeth-out-of-range', `Use from ${Z_MIN} to ${Z_MAX} teeth.`, 'pinionTeeth')] : [];
}

/** The pinion of a rack: z ≥ 2 k / sin² φ. Also the limit for a rack-shaped cutter. */
const rackThreshold = (phi: number, k: number) => (2 * k) / Math.sin(phi) ** 2;
/** z ≥ 2 k / (√(G² + (1 + 2G) sin² φ) − G), written without the difference, which loses digits when G is large. */
const pairThreshold = (g: number, phi: number, k: number) => { const s = (1 + 2 * g) * Math.sin(phi) ** 2; return (2 * k * (Math.sqrt(g * g + s) + g)) / s; };
const minimumOf = (threshold: number) => Math.max(Z_MIN, Math.ceil(threshold - 1e-12));
/** Teeth of the wheel, or null when this pinion needs a fraction of a tooth. A ratio such as 4/3 may miss a whole number by one rounding step. */
const wholeWheel = (pinion: number, g: number): number | null => { const z = Math.round(g * pinion); return Math.abs(g * pinion - z) <= 1e-9 * z ? z : null; };
/** Bounded search: at most Z_MAX pinions. */
function firstPair(from: number, g: number): ToothPair | null {
  for (let z = from; z <= Z_MAX && g * z <= Z_MAX + 0.5; z++) { const wheel = wholeWheel(z, g); if (wheel !== null) return [z, wheel]; }
  return null;
}

/** The fewest teeth of a pinion that a wheel, a rack or a rack-shaped cutter with this addendum does not interfere with. */
export function minimumPinionTeeth(input: MinimumTeethInput): Outcome<MinimumTeethData> {
  const { pressureAngle_rad: phi, addendumCoefficient: k, gearRatio: g } = input, bad = [...checkTooth(phi, k), ...(g === 'rack' ? [] : checkRatio(g))];
  if (bad.length) return { status: 'invalid-input', diagnostics: bad };
  if (g === 'rack') { const thresholdTeeth = rackThreshold(phi, k); return { status: 'valid', data: { thresholdTeeth, minimumPinionTeeth: minimumOf(thresholdTeeth) }, diagnostics: [] }; }
  const thresholdTeeth = pairThreshold(g, phi, k), least = minimumOf(thresholdTeeth), pair = firstPair(least, g);
  return {
    status: 'valid', data: { thresholdTeeth, minimumPinionTeeth: least, ...(pair ? { smallestWholePair: pair } : {}) },
    diagnostics: pair ? [] : [note('no-whole-pair-in-range', `No two whole tooth counts up to ${Z_MAX} give this gear ratio without interference.`, 'gearRatio')],
  };
}

/** The wheel that gives a gear ratio with a chosen pinion. It does not say whether that pair interferes: checkPair does. */
export function pairForRatio(input: PairForRatioInput): Outcome<PairForRatioData> {
  const { pinionTeeth: z, gearRatio: g, pressureAngle_rad: phi, addendumCoefficient: k } = input, bad = [...checkPinion(z), ...checkRatio(g), ...checkTooth(phi, k)];
  if (bad.length) return { status: 'invalid-input', diagnostics: bad };
  const wheel = wholeWheel(z, g);
  if (wheel !== null && wheel <= Z_MAX) return { status: 'valid', data: { wheelTeeth: wheel }, diagnostics: [] };
  if (wheel !== null) return { status: 'infeasible', data: { wheelTeethRequired: wheel }, diagnostics: [note('wheel-teeth-out-of-range', `The wheel would need more than ${Z_MAX} teeth.`, 'pinionTeeth', 'gearRatio')] };
  const next = firstPair(Math.max(z, minimumOf(pairThreshold(g, phi, k))), g);
  return { status: 'infeasible', data: { wheelTeethRequired: g * z, ...(next ? { nextWholePair: next } : {}) }, diagnostics: [note('wheel-teeth-not-whole', 'This pinion needs a wheel with a fraction of a tooth.', 'pinionTeeth', 'gearRatio')] };
}

/** The same check for a pinion with a rack. With a rack-shaped cutter in place of the rack, interference means that the cutter undercuts the pinion. */
export function checkRack(input: RackCheckInput): Outcome<RackCheckData> {
  const { module_m: m, pinionTeeth: z, pressureAngle_rad: phi, addendumCoefficient: k } = input, bad = [...(positive(m) ? [] : [note('module-not-positive', 'The module must be greater than 0.', 'module_m')]), ...checkPinion(z), ...checkTooth(phi, k)];
  if (bad.length) return { status: 'invalid-input', diagnostics: bad };
  // N1 lies r sin φ from P along the line of action, so r sin² φ inside the pitch line.
  const largest = pitchRadius(m, z) * Math.sin(phi) ** 2, excess = k * m - largest, classification = classify(excess, m);
  return {
    status: 'valid', data: { classification, rackTipExcess_m: excess, largestRackAddendum_m: largest },
    diagnostics: classification === 'clear' ? [] : [classification === 'limit' ? atLimit('addendumCoefficient') : note('rack-tip-interference', 'The tips of the rack reach past the interference point of the pinion.', 'pinionTeeth', 'pressureAngle_rad', 'addendumCoefficient')],
  };
}

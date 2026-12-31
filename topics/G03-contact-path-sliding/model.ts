// G03 science: how long one pair of teeth stays in contact, how many pairs touch at once, and how fast the teeth slide. SI in, SI out, anticlockwise
// positive. Equations and input rules: topic SSOT section 2. No React, no drawing. G04 imports this file, so its exported names are frozen.
// External spur pair on the standard centre distance. Gear 1 drives and may be the larger gear. The line of action, its two interference points, the tip
// crossings and the position of a contact point are G02's; this file names, compares and counts them and adds the sliding speed.
// Where a tooth tip reaches past an interference point the involute contact ends there. The status is then `event-limited`, and every quantity that
// would need the missing part is withheld with its reason. Nothing is ever replaced by a shortened value.
import { centreDistance } from '../G01-gear-terminology-ratio/model';
import { queryMesh, standardMesh } from '../G02-involute-law-of-gearing/model';
import type { MeshData, StandardMeshInput } from '../G02-involute-law-of-gearing/model';
import type { Diagnostic, Failure, Numeric, Outcome } from '../../src/shared/scientific-run';

export interface ContactInput {
  readonly module_m: number;
  /** Gear 1 is the driver. */
  readonly z1: number;
  readonly z2: number;
  readonly pressureAngle_rad: number;
  readonly addendumCoefficient1: number;
  readonly addendumCoefficient2: number;
  /** Signed: anticlockwise positive. */
  readonly omega1_rad_s: number;
}
export type ContactClassification = 'continuous' | 'limit' | 'discontinuous';
/** A quantity that is not defined for this pair, with the reason. */
export type Withheld = Extract<Numeric, { valueSI: null }>;
/** A number, or the statement that it is not defined. */
export type Quantity = number | Withheld;
export interface PairInterval {
  readonly fromTurn_rad: number;
  readonly toTurn_rad: number;
  /** Pairs of teeth in contact while the followed pair is between these two turns. */
  readonly pairs: number;
}
export interface InterferenceEvent {
  readonly type: 'interference-point-reached';
  readonly end: 'approach' | 'recess';
  readonly positionAlongLine_m: number;
  readonly turnFromPitchPoint_rad: number;
}
interface ContactBase {
  /** P N1 and P N2: the longest path of approach and of recess that is still involute contact. */
  readonly approachLimit_m: number;
  readonly recessLimit_m: number;
  readonly basePitch_m: number;
  readonly omega2_rad_s: number;
  /** +1 when the driver turns anticlockwise or is at rest, -1 when it turns clockwise. */
  readonly drivingSense: 1 | -1;
  /** Unit vector along the line of action, the way the contact point travels. */
  readonly lineOfActionDirection: readonly [number, number];
  readonly slidingSpeedAtPitchPoint_m_s: 0;
  /** Turn of the driver from pitch-point contact at first and last involute contact, in its own direction of rotation. Both ends belong to it. */
  readonly validTurnInterval_rad: readonly [number, number];
}
/** A pair whose tooth tips stay on the line of action between the two interference points. */
export interface FullContact extends ContactBase {
  readonly classification: ContactClassification;
  readonly pathOfApproach_m: number;
  readonly pathOfRecess_m: number;
  readonly pathOfContact_m: number;
  /** Measured on the pitch circles. */
  readonly arcOfContact_m: number;
  readonly angleOfApproach1_rad: number;
  readonly angleOfRecess1_rad: number;
  readonly angleOfAction1_rad: number;
  readonly angleOfApproach2_rad: number;
  readonly angleOfRecess2_rad: number;
  readonly angleOfAction2_rad: number;
  readonly contactRatio: number;
  readonly pairsInContactMinimum: number;
  readonly pairsInContactMaximum: number;
  /** Share of the time with the larger number of pairs, from 0 to 1. */
  readonly shareOfCycleAtMaximum: number;
  readonly slidingSpeedAtFirstContact_m_s: number;
  readonly slidingSpeedAtLastContact_m_s: number;
  /** How many pairs touch while one pair goes from first to last contact, in order and without gaps. */
  readonly pairIntervals: readonly PairInterval[];
}
/** A pair with a tooth tip past an interference point. What needs the missing part of the path is withheld. */
export interface InterferingContact extends ContactBase {
  readonly classification: 'interference';
  readonly pathOfApproach_m: Quantity;
  readonly pathOfRecess_m: Quantity;
  readonly pathOfContact_m: Withheld;
  readonly arcOfContact_m: Withheld;
  readonly angleOfApproach1_rad: Quantity;
  readonly angleOfRecess1_rad: Quantity;
  readonly angleOfAction1_rad: Withheld;
  readonly angleOfApproach2_rad: Quantity;
  readonly angleOfRecess2_rad: Quantity;
  readonly angleOfAction2_rad: Withheld;
  readonly contactRatio: Withheld;
  readonly pairsInContactMinimum: Withheld;
  readonly pairsInContactMaximum: Withheld;
  readonly shareOfCycleAtMaximum: Withheld;
  readonly slidingSpeedAtFirstContact_m_s: Quantity;
  readonly slidingSpeedAtLastContact_m_s: Quantity;
  /** How far the tip crossing lies past the interference point, along the line of action. G04 measures the same event along a radius. */
  readonly approachOverrun_m?: number;
  readonly recessOverrun_m?: number;
  readonly events: readonly InterferenceEvent[];
}
/** Test `classification === 'interference'` to tell the two apart. */
export type ContactData = FullContact | InterferingContact;
export interface ContactQueryData {
  /** From the pitch point, positive the way the contact point travels. */
  readonly positionAlongLine_m: number;
  readonly contactPoint_m: readonly [number, number];
  /** Size of the velocity of one tooth surface over the other. */
  readonly slidingSpeed_m_s: number;
  /** Withheld for a pair with interference. */
  readonly pairsInContact: Quantity;
  readonly driverAngle_rad: number;
  readonly drivenAngle_rad: number;
  /** Every pair in contact at this instant, from the first contact on; only the followed pair when there is interference. */
  readonly positionsInContact_m: readonly number[];
  readonly contactPoints_m: readonly (readonly [number, number])[];
}
export interface RatioInput { readonly pathOfContact_m: number; readonly basePitch_m: number }
export interface RatioData { readonly classification: ContactClassification; readonly contactRatio: number; readonly slidingSpeedAtPitchPoint_m_s: 0 }

const note = (code: string, message: string, ...fields: string[]): Diagnostic => ({ code, message, fields });
/** Relative width of the band in which two lengths, or a ratio and a whole number, count as equal (chapter plan, section 4.5). */
const BAND = 1e-9;
const ON_APPROACH = 'interference-on-approach', ON_RECESS = 'interference-on-recess';

const meshInput = (i: ContactInput): StandardMeshInput => ({ module_m: i.module_m, z1: i.z1, z2: i.z2, cutterPressureAngle_rad: i.pressureAngle_rad, addendumCoefficient1: i.addendumCoefficient1, addendumCoefficient2: i.addendumCoefficient2 });
const renamed = (all: readonly Diagnostic[]): Diagnostic[] => all.map((d) => ({ ...d, fields: d.fields.map((f) => (f === 'cutterPressureAngle_rad' ? 'pressureAngle_rad' : f)) }));

function ratioOf(path: number, pitch: number): { ratio: number; classification: ContactClassification; diagnostics: Diagnostic[] } {
  const ratio = path / pitch, classification: ContactClassification = Math.abs(ratio - 1) <= BAND ? 'limit' : ratio > 1 ? 'continuous' : 'discontinuous';
  return { ratio, classification, diagnostics: classification === 'continuous' ? [] : [classification === 'limit'
    ? note('contact-ratio-at-limit', 'One pair leaves at the instant the next arrives. There is no overlap.', 'addendumCoefficient1', 'addendumCoefficient2')
    : note('contact-ratio-below-one', 'For part of each tooth spacing no pair of teeth is touching. This pair cannot drive steadily.', 'addendumCoefficient1', 'addendumCoefficient2')] };
}
/** n + 1 pairs touch for the share ratio − n of the time and n pairs for the rest, where n is the whole part of the contact ratio. */
function pairCounts(ratio: number): { least: number; most: number; share: number } {
  const whole = Math.round(ratio);
  if (whole >= 1 && Math.abs(ratio - whole) <= BAND) return { least: whole, most: whole, share: 0 };
  const n = Math.floor(ratio);
  return { least: n, most: n + 1, share: ratio - n };
}
/** Where every pair in contact is when the followed pair is at s. The pairs follow one another one base pitch apart. */
function neighbours(s: number, start: number, end: number, pitch: number, slack: number): number[] {
  const back = Math.floor((s - start + slack) / pitch), ahead = Math.floor((end - s + slack) / pitch);
  return Array.from({ length: Math.max(0, back) + Math.max(0, ahead) + 1 }, (_, i) => s + (i - Math.max(0, back)) * pitch);
}
function intervals(start: number, end: number, pitch: number, turnAt: (s: number) => number, slack: number): PairInterval[] {
  const cuts = [start, end];
  for (let k = 1; k * pitch < end - start; k++) cuts.push(start + k * pitch, end - k * pitch);
  cuts.sort((a, b) => a - b);
  const out: PairInterval[] = [];
  for (let i = 1; i < cuts.length; i++) {
    const a = cuts[i - 1]!, b = cuts[i]!;
    if (b - a > slack) out.push({ fromTurn_rad: out.at(-1)?.toTurn_rad ?? turnAt(start), toTurn_rad: turnAt(b), pairs: neighbours((a + b) / 2, start, end, pitch, 0).length });
  }
  return out;
}

/** The whole path of contact of an external pair on its standard centres, with the contact ratio and the sliding speeds. */
export function solveContact(input: ContactInput): Outcome<ContactData> {
  const w1 = input.omega1_rad_s, solved = standardMesh(meshInput(input)), slow = Number.isFinite(w1) ? [] : [note('speed-not-finite', 'Enter the speed of the driver as a number.', 'omega1_rad_s')];
  if (solved.status === 'invalid-input' || slow.length) return { status: 'invalid-input', diagnostics: [...(solved.status === 'invalid-input' ? renamed(solved.diagnostics) : []), ...slow] };
  if (solved.status !== 'valid') return { status: solved.status as Failure, diagnostics: renamed(solved.diagnostics) };
  const d: MeshData = solved.data, near = BAND * input.module_m, ratio21 = Math.abs(d.omega2OverOmega1), w2 = d.omega2OverOmega1 * w1 + 0, relative = Math.abs(w1 - w2), sense = w1 < 0 ? -1 : 1;
  const approach = -d.drivenTipCrossing_m, recess = d.driverTipCrossing_m, limitA = d.interferencePoint1Distance_m, limitR = d.interferencePoint2Distance_m, [from, to] = d.validTurnInterval_rad;
  const base = {
    approachLimit_m: limitA, recessLimit_m: limitR, basePitch_m: d.basePitch_m, omega2_rad_s: w2, drivingSense: sense,
    lineOfActionDirection: [d.lineOfActionDirection[0], sense * d.lineOfActionDirection[1]], slidingSpeedAtPitchPoint_m_s: 0, validTurnInterval_rad: [from, to],
  } as const;
  const badA = approach > limitA + near, badR = recess > limitR + near;
  if (badA || badR) {
    const both = [...(badA ? [ON_APPROACH] : []), ...(badR ? [ON_RECESS] : [])].join(' and '), no = (unitSI: string, reason = both): Withheld => ({ valueSI: null, unitSI, status: 'unsupported', reason });
    const a = <T,>(x: T, unit: string) => (badA ? no(unit, ON_APPROACH) : x), r = <T,>(x: T, unit: string) => (badR ? no(unit, ON_RECESS) : x);
    return {
      status: 'event-limited',
      data: {
        ...base, classification: 'interference', pathOfApproach_m: a(approach, 'm'), pathOfRecess_m: r(recess, 'm'), pathOfContact_m: no('m'), arcOfContact_m: no('m'),
        angleOfApproach1_rad: a(-from, 'rad'), angleOfRecess1_rad: r(to, 'rad'), angleOfAction1_rad: no('rad'), angleOfApproach2_rad: a(-from * ratio21, 'rad'), angleOfRecess2_rad: r(to * ratio21, 'rad'), angleOfAction2_rad: no('rad'),
        contactRatio: no('1'), pairsInContactMinimum: no('1'), pairsInContactMaximum: no('1'), shareOfCycleAtMaximum: no('1'),
        slidingSpeedAtFirstContact_m_s: a(relative * approach, 'm/s'), slidingSpeedAtLastContact_m_s: r(relative * recess, 'm/s'),
        ...(badA ? { approachOverrun_m: approach - limitA } : {}), ...(badR ? { recessOverrun_m: recess - limitR } : {}),
        events: [
          ...(badA ? [{ type: 'interference-point-reached', end: 'approach', positionAlongLine_m: d.contactStart_m, turnFromPitchPoint_rad: from } as const] : []),
          ...(badR ? [{ type: 'interference-point-reached', end: 'recess', positionAlongLine_m: d.contactEnd_m, turnFromPitchPoint_rad: to } as const] : []),
        ],
      },
      diagnostics: [
        ...(badA ? [note(ON_APPROACH, 'Not defined: the driven gear’s tooth tip reaches past the end of the line of action.', 'z1', 'z2', 'pressureAngle_rad', 'addendumCoefficient2')] : []),
        ...(badR ? [note(ON_RECESS, 'Not defined: the driver’s tooth tip reaches past the end of the line of action.', 'z1', 'z2', 'pressureAngle_rad', 'addendumCoefficient1')] : []),
      ],
    };
  }
  const path = approach + recess, pb = d.basePitch_m, { ratio, classification, diagnostics } = ratioOf(path, pb), { least, most, share } = pairCounts(ratio), length = d.contactEnd_m - d.contactStart_m;
  return {
    status: 'valid',
    data: {
      ...base, classification, pathOfApproach_m: approach, pathOfRecess_m: recess, pathOfContact_m: path, arcOfContact_m: path / Math.cos(input.pressureAngle_rad),
      angleOfApproach1_rad: -from, angleOfRecess1_rad: to, angleOfAction1_rad: to - from, angleOfApproach2_rad: -from * ratio21, angleOfRecess2_rad: to * ratio21, angleOfAction2_rad: (to - from) * ratio21,
      contactRatio: ratio, pairsInContactMinimum: least, pairsInContactMaximum: most, shareOfCycleAtMaximum: share,
      slidingSpeedAtFirstContact_m_s: relative * approach, slidingSpeedAtLastContact_m_s: relative * recess,
      pairIntervals: intervals(d.contactStart_m, d.contactEnd_m, pb, (s) => from + ((s - d.contactStart_m) / length) * (to - from), 2 * BAND * pb),
    },
    diagnostics,
  };
}

/** One instant, by the angle the driver has turned since the followed pair touched at the pitch point, in the driver's own direction of rotation. */
export function queryContact(input: ContactInput, turnFromPitchPoint_rad: number): Outcome<ContactQueryData> {
  const solved = solveContact(input);
  if (solved.status !== 'valid' && solved.status !== 'event-limited') return { status: solved.status, diagnostics: solved.diagnostics };
  const mesh = meshInput(input), q = queryMesh({ ...mesh, centreDistance_m: centreDistance(input.module_m, input.z1, input.z2, 'external') }, turnFromPitchPoint_rad), d = solved.data;
  if (q.status !== 'valid') return { status: q.status as Failure, diagnostics: renamed(q.diagnostics) };
  // G02 describes a driver that turns anticlockwise. For a clockwise driver the whole picture is mirrored in the line of centres.
  const { positionAlongLine_m: s, contactPoint_m: c, driverAngle_rad, drivenAngle_rad } = q.data, sense = d.drivingSense, u = d.lineOfActionDirection;
  const all = d.classification === 'interference' ? [s] : neighbours(s, -d.pathOfApproach_m, d.pathOfRecess_m, d.basePitch_m, BAND * d.basePitch_m), point = [c[0], sense * c[1] + 0] as const;
  return {
    status: 'valid',
    data: {
      positionAlongLine_m: s, contactPoint_m: point, slidingSpeed_m_s: Math.abs(input.omega1_rad_s - d.omega2_rad_s) * Math.abs(s),
      pairsInContact: d.classification === 'interference' ? d.pairsInContactMaximum : all.length, driverAngle_rad: sense * driverAngle_rad + 0, drivenAngle_rad: sense * drivenAngle_rad + 0,
      positionsInContact_m: all, contactPoints_m: all.map((x) => [point[0] + (x - s) * u[0], point[1] + (x - s) * u[1]] as const),
    },
    diagnostics: [],
  };
}

/** The contact ratio when the two lengths are already known. The teeth never slide at the pitch point, whatever the lengths are. */
export function contactRatioFromPath(input: RatioInput): Outcome<RatioData> {
  const bad: Diagnostic[] = [], ok = (x: number) => Number.isFinite(x) && x > 0;
  if (!ok(input.pathOfContact_m)) bad.push(note('path-not-positive', 'The path of contact must be greater than 0.', 'pathOfContact_m'));
  if (!ok(input.basePitch_m)) bad.push(note('base-pitch-not-positive', 'The base pitch must be greater than 0.', 'basePitch_m'));
  if (bad.length) return { status: 'invalid-input', diagnostics: bad };
  const { ratio, classification, diagnostics } = ratioOf(input.pathOfContact_m, input.basePitch_m);
  return { status: 'valid', data: { classification, contactRatio: ratio, slidingSpeedAtPitchPoint_m_s: 0 }, diagnostics: diagnostics.map((d) => ({ ...d, fields: ['pathOfContact_m', 'basePitch_m'] })) };
}

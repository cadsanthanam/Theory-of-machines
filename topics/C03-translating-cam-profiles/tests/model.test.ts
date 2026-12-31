// C03 model against every fixture of draft/fixtures.json (values from the reference scripts, never from this model), the input rules no
// fixture covers, and the properties of topic SSOT 5.2. The "held off" values are found here by lowering the follower onto the model's cam.
import { describe, expect, it } from 'vitest';
import ref from '../draft/fixtures.json';
import * as model from '../model';
import type { Cam, CamData, CamInput, Follower, Vec } from '../model';
import type { LawKey, MotionInput } from '../../C02-follower-motion-laws/model';

type Bag = Record<string, unknown>;
interface Fixture { id: string; inputs: Bag; expected: Bag; tolerance: { rtol: number; atolLength_m: number; atolAngle_rad: number } }
const fixtures = ref.fixtures as unknown as Fixture[];
const byId = (id: string) => fixtures.find((f) => f.id === id)!;
const TAU = 2 * Math.PI, rad = (deg: number) => (deg * Math.PI) / 180;

const near = (f: Fixture, got: unknown, want: unknown, atol: number, what: string) => {
  expect(typeof got, `${f.id} ${what}`).toBe('number');
  expect(typeof want, `${f.id} ${what}`).toBe('number');
  expect(Math.abs((got as number) - (want as number)), `${f.id} ${what}: ${got as number} against ${want as number}`).toBeLessThanOrEqual(atol + f.tolerance.rtol * Math.abs(want as number));
};
/** Lengths, and travel rates in metres per radian. */
const length = (f: Fixture, got: unknown, want: unknown, what: string) => near(f, got, want, f.tolerance.atolLength_m, what);
const angle = (f: Fixture, got: unknown, want: unknown, what: string) => near(f, got, want, f.tolerance.atolAngle_rad, what);
const vec = (f: Fixture, got: Vec, want: unknown, what: string) => (want as number[]).forEach((w, i) => length(f, got[i], w, `${what} ${i}`));

/** The case of a fixture, without its query keys. */
const caseOf = (i: Bag, patch: Partial<CamInput> = {}): CamInput => ({
  program: i.program as MotionInput, follower: i.follower as Follower, baseRadius: i.baseRadius as number, offset: i.offset as number,
  ...(i.rollerRadius === undefined ? {} : { rollerRadius: i.rollerRadius as number }), ...patch,
});
const camOf = (input: CamInput): Cam => {
  const made = model.prepare(input);
  if (!made.ok) throw new Error(made.diagnostics.map((d) => d.code).join());
  return made.cam;
};
const solved = (input: CamInput): CamData => {
  const r = model.solve(input);
  if (r.status !== 'valid') throw new Error(`${r.status} ${r.diagnostics.map((d) => d.code)}`);
  return r.data as CamData;
};
const radius = (p: Vec) => Math.hypot(p[0], p[1]);

function stations(f: Fixture, input: CamInput, want: unknown) {
  const cam = camOf(input);
  for (const [deg, row] of Object.entries(want as Record<string, Bag>)) {
    const p = cam.at(rad(Number(deg))), what = `${deg}°`;
    length(f, p.s, row.s, `${what} s`);
    length(f, p.slope, row.slope, `${what} slope`);
    if (row.traceRadius !== undefined) length(f, radius(p.tracePoint), row.traceRadius, `${what} trace radius`);
    if (row.pressureAngle !== undefined) angle(f, p.pressureAngle, row.pressureAngle, `${what} pressure angle`);
    if (row.profileRadius !== undefined) length(f, p.profileRadius, row.profileRadius, `${what} cam radius`);
    if (row.contactOffset !== undefined) length(f, p.contactOffset, row.contactOffset, `${what} contact offset`);
    if (row.flatRadius !== undefined) length(f, p.flatRadius, row.flatRadius, `${what} flat radius`);
    vec(f, p.profilePoint, row.profilePoint, `${what} cam point`);
  }
}
function peaks(f: Fixture, input: CamInput, want: unknown) {
  const got = solved(input).pressurePeaks!;
  (want as { stroke: string; size: number; camAngle: number; signed: number }[]).forEach((w, i) => {
    expect(got[i]!.stroke, f.id).toBe(w.stroke);
    angle(f, got[i]!.size, w.size, `${w.stroke} size`);
    angle(f, got[i]!.camAngle, w.camAngle, `${w.stroke} where`);
    angle(f, got[i]!.signed, w.signed, `${w.stroke} signed`);
  });
}
function turnBack(f: Fixture, input: CamInput, want: unknown, what: string) {
  const w = want as { intervals: number[][]; leastTravelRate: number }, got = solved(input).profileVerdict;
  expect(got.turnBackIntervals, `${f.id} ${what}`).toHaveLength(w.intervals.length);
  w.intervals.forEach(([a, b], i) => { angle(f, got.turnBackIntervals[i]![0], a, `${what} from ${i}`); angle(f, got.turnBackIntervals[i]![1], b, `${what} to ${i}`); });
  if (w.leastTravelRate !== undefined) length(f, got.leastTravelRate, w.leastTravelRate, `${what} least travel rate`);
  expect(got.verdict === 'turns-back', what).toBe(w.intervals.length > 0);
}

/**
 * Lowers the follower onto the finished cam: how far above its intended place the cam holds it. The highest any point of the cam pushes it is
 * reached where the drawn curve has a point (the ends of the turn-back intervals) or where it is meant to touch; a dense set of cam points is
 * added, so that a larger push elsewhere would show up as a disagreement.
 */
function follower(input: CamInput) {
  const cam = camOf(input), corners = solved(input).profileVerdict.turnBackIntervals.flat();
  const points = [...corners, ...Array.from({ length: 3600 }, (_, i) => rad(i / 10))].map((t) => cam.at(t).profilePoint);
  const e = input.offset, Rr = input.rollerRadius ?? 0, flat = input.follower === 'flat-face';
  const push = (theta: number) => {
    let top = -Infinity, at: Vec = [0, 0];
    for (const p of points) {
      const [x, y] = model.toGround(p, theta);
      if (!flat && Math.abs(x - e) > Rr) continue;
      const reach = flat ? y : y + Math.sqrt(Rr * Rr - (x - e) ** 2);
      if (reach > top) { top = reach; at = [x, y]; }
    }
    return { top, at };
  };
  const nominal = (theta: number) => (flat ? input.baseRadius : cam.startHeight) + cam.at(theta).s;
  return {
    held: (theta: number) => Math.max(0, push(theta).top - nominal(theta)),
    /** d(held)/dtheta for a flat face: the face's height of the touching cam point turns with the cam. */
    rate: (theta: number) => push(theta).at[0] - cam.at(theta).slope,
  };
}
const bisect = (test: (t: number) => boolean, lo: number, hi: number) => {
  const start = test(lo);
  for (let i = 0; i < 80; i++) { const mid = (lo + hi) / 2; if (test(mid) === start) lo = mid; else hi = mid; }
  return (lo + hi) / 2;
};
const heldAt = (f: Fixture, input: CamInput, want: unknown) => {
  const drop = follower(input);
  for (const [deg, w] of Object.entries(want as Bag)) length(f, drop.held(rad(Number(deg))), w, `held off at ${deg}`);
};

const flatValues = (f: Fixture, input: CamInput) => {
  const data = solved(input), face = data.flatFace!;
  length(f, face.furthestRight.offset, f.expected.right, 'right');
  angle(f, face.furthestRight.angle, f.expected.rightAt, 'right at');
  length(f, face.furthestLeft.offset, f.expected.left, 'left');
  angle(f, face.furthestLeft.angle, f.expected.leftAt, 'left at');
  length(f, face.faceWidth, f.expected.width, 'width');
  length(f, face.leastRadius - input.baseRadius, f.expected.leastSPlusS2, 'least s + s"');
  length(f, face.leastRadius, f.expected.leastRadius, 'least radius');
  if (f.expected.leastAt !== undefined) angle(f, face.leastRadiusAt, f.expected.leastAt, 'least radius at');
  expect(data.profileVerdict.verdict).toBe(f.expected.verdict);
};

const checks: Record<string, (f: Fixture) => void> = {
  'C03-F0': (f) => {
    const cam = camOf(caseOf(f.inputs));
    length(f, cam.at(rad(300)).profileRadius, f.expected.lowDwellRadius, 'low dwell');
    length(f, cam.at(rad(150)).profileRadius, f.expected.highDwellRadius, 'high dwell');
  },
  'C03-F1': (f) => stations(f, caseOf(f.inputs), f.expected),
  'C03-F2': (f) => peaks(f, caseOf(f.inputs), f.expected.peaks),
  'C03-F3': (f) => {
    const p = camOf(caseOf(f.inputs)).at(f.inputs.theta as number);
    length(f, radius(p.tracePoint) - p.profileRadius, f.expected.insideTracePoint, 'inside');
    length(f, radius(p.tracePoint) - (f.inputs.rollerRadius as number), f.expected.radialSlip, 'radial slip');
    length(f, p.profileRadius, f.expected.camRadius, 'cam radius');
  },
  'C03-F4': (f) => peaks(f, caseOf(f.inputs), f.expected.peaks),
  'C03-F5': (f) => {
    const knife = camOf(caseOf(f.inputs)), roller = camOf(caseOf(byId('C03-F2').inputs));
    for (let d = 0; d < 360; d++) {
      const a = knife.at(rad(d)).pitchPoint, b = roller.at(rad(d)).pitchPoint;
      expect(Math.hypot(a[0] - b[0], a[1] - b[1])).toBeLessThanOrEqual(f.expected.largestDifferenceBelow_m as number);
    }
  },
  'C03-F6': (f) => stations(f, caseOf(f.inputs), f.expected),
  'C03-F7': (f) => flatValues(f, caseOf(f.inputs)),
  'C03-F8': (f) => {
    const face = solved(caseOf(f.inputs)).flatFace!;
    length(f, face.furthestRight.offset, f.expected.rightOfStem, 'right of stem');
    length(f, face.furthestLeft.offset, f.expected.leftOfStem, 'left of stem');
    length(f, face.faceWidth, f.expected.width, 'width');
    for (let d = 0; d < 360; d++) expect(camOf(caseOf(f.inputs)).at(rad(d)).profilePoint).toEqual(camOf(caseOf(f.inputs, { offset: 0 })).at(rad(d)).profilePoint);
  },
  'C03-F9': (f) => {
    for (const [mm, row] of Object.entries(f.expected as Record<string, Bag>)) {
      const input = caseOf(f.inputs, { offset: Number(mm) / 1000 }), data = solved(input);
      length(f, data.startHeight, row.startHeight, `${mm} start height`);
      peaks(f, input, row.peaks);
      angle(f, data.dwellPressureAngles!.low, row.lowDwellAngle, `${mm} low dwell`);
      angle(f, data.dwellPressureAngles!.high, row.highDwellAngle, `${mm} high dwell`);
    }
  },
  'C03-F10': (f) => {
    const input = caseOf(f.inputs), data = solved(input);
    vec(f, model.toCam([input.offset, 0], rad(60)), f.expected.tangentPoint, 'tangent point');
    length(f, data.startHeight, f.expected.startHeight, 'start height');
    stations(f, input, f.expected.stations);
    peaks(f, input, f.expected.peaks);
    angle(f, data.dwellPressureAngles!.low, f.expected.lowDwellAngle, 'low dwell');
  },
  'C03-F11': (f) => {
    const input = caseOf(f.inputs), data = solved(input);
    length(f, data.primeRadius, f.expected.primeRadius, 'prime');
    length(f, data.startHeight, f.expected.startHeight, 'start height');
    stations(f, input, f.expected.stations);
    peaks(f, input, f.expected.peaks);
    angle(f, data.dwellPressureAngles!.low, f.expected.lowDwellAngle, 'low dwell');
    angle(f, data.dwellPressureAngles!.high, f.expected.highDwellAngle, 'high dwell');
    expect(data.profileVerdict.verdict).toBe('follows');
  },
  'C03-F12': (f) => {
    const input = caseOf(f.inputs), cam = camOf(input);
    stations(f, input, f.expected.stations);
    for (const d of [0, 90]) {
      angle(f, cam.at(rad(d), 'before').pressureAngle, f.expected[`angleAt${d}Before`], `${d} before`);
      angle(f, cam.at(rad(d), 'after').pressureAngle, f.expected[`angleAt${d}After`], `${d} after`);
    }
    peaks(f, input, f.expected.peaks);
    expect(solved(input).leastPitchCurveRadiusOmitted).toBe('velocity-step-corner');
  },
  'C03-F13': (f) => flatValues(f, caseOf(f.inputs)),
  'C03-F14': (f) => {
    const input = caseOf(f.inputs), larger = caseOf(f.inputs, { baseRadius: 0.026 });
    length(f, solved(input).flatFace!.leastRadius - input.baseRadius, f.expected.leastSPlusS2, 'least s + s"');
    turnBack(f, input, f.expected.base20, 'base 20');
    turnBack(f, larger, f.expected.base26, 'base 26');
    heldAt(f, input, f.expected.heldOff);
    const drop = follower(input), off = (t: number) => drop.held(t) > 1e-14;
    const from = bisect(off, rad(45), rad(60)), to = bisect(off, rad(90), rad(105));
    angle(f, from, f.expected.heldOffFrom, 'from');
    angle(f, to, f.expected.heldOffTo, 'to');
    angle(f, bisect(off, rad(105), rad(120)), f.expected.mirroredFrom, 'mirrored from');
    // The model's own entry for the same figures, which the worked problem prints.
    const [first, second] = model.flatFaceHeldOff(camOf(input));
    angle(f, first!.from, f.expected.heldOffFrom, 'held from');
    angle(f, first!.to, f.expected.heldOffTo, 'held to');
    angle(f, second!.from, f.expected.mirroredFrom, 'held mirrored from');
    angle(f, second!.to, f.expected.mirroredTo, 'held mirrored to');
    for (const part of [first!, second!]) length(f, part.largest, f.expected.largestHeldOff, 'model largest held off');
    expect(first!.at).toBeCloseTo(f.expected.largestAt as number, 6);
    expect(model.flatFaceHeldOff(camOf(larger))).toEqual([]);
    angle(f, bisect(off, rad(150), rad(165)), f.expected.mirroredTo, 'mirrored to');
    const top = bisect((t) => drop.rate(t) > 0, from + 1e-3, to - 1e-3);
    angle(f, top, f.expected.largestAt, 'largest at');
    length(f, drop.held(top), f.expected.largestHeldOff, 'largest held off');
  },
  'C03-F15': (f) => {
    const input = caseOf(f.inputs), cam = camOf(input);
    for (const d of [30, 60]) {
      length(f, cam.at(rad(d), 'before').flatRadius, f.expected[`radiusAt${d}Before`], `${d} before`);
      length(f, cam.at(rad(d), 'after').flatRadius, f.expected[`radiusAt${d}After`], `${d} after`);
    }
    turnBack(f, input, f.expected.turnBack, 'base 25');
    length(f, solved(input).flatFace!.flatFaceBaseLimit, f.expected.baseMustExceed, 'base must exceed');
    heldAt(f, input, f.expected.heldOff);
  },
  'C03-F16': (f) => {
    const base20 = solved(caseOf(f.inputs)), base30 = solved(caseOf(f.inputs, { baseRadius: 0.03 }));
    length(f, base30.flatFace!.leastRadius, f.expected.base30LeastRadius, 'base 30');
    length(f, base20.flatFace!.leastRadius, f.expected.base20LeastRadius, 'base 20');
    expect([base30.profileVerdict.verdict, base20.profileVerdict.verdict]).toEqual([f.expected.base30Verdict, f.expected.base20Verdict]);
    expect(model.solve(caseOf(f.inputs)).diagnostics.map((d) => d.code)).toEqual(['sharp-point']);
  },
  'C03-F17': (f) => {
    const input = caseOf(f.inputs);
    length(f, solved(input).flatFace!.leastRadius, f.expected.leastRadius, 'least radius');
    turnBack(f, input, { intervals: f.expected.turnBack }, 'base 15');
    heldAt(f, input, f.expected.heldOff);
  },
  'C03-F18': (f) => {
    for (const Rb of f.inputs.baseRadius as number[]) {
      const want = f.expected[(Rb * 1000).toFixed(3)] as { leastTravelRate: number; turnsBack: boolean };
      const verdict = solved({ program: f.inputs.program as MotionInput, follower: 'flat-face', baseRadius: Rb, offset: 0 }).profileVerdict;
      length(f, verdict.leastTravelRate, want.leastTravelRate, `base ${Rb}`);
      expect(verdict.verdict).toBe(want.turnsBack ? 'turns-back' : 'follows');
    }
  },
  'C03-F19': (f) => {
    turnBack(f, caseOf(f.inputs), f.expected.roller10, 'roller 10');
    turnBack(f, caseOf(f.inputs, { rollerRadius: 0.008 }), f.expected.roller8, 'roller 8');
    heldAt(f, caseOf(f.inputs), f.expected.heldOff10);
  },
  'C03-F20': (f) => {
    length(f, follower(caseOf(f.inputs)).held(rad(216)), f.expected.heldOffAt216, 'held off at 216');
    turnBack(f, caseOf(f.inputs), f.expected.turnBack, 'brief');
  },
  'C03-F21': (f) => {
    const cam = camOf(caseOf(f.inputs));
    for (const [d, w] of Object.entries(f.expected.radius as Bag)) length(f, radius(cam.at(rad(Number(d))).pitchPoint), w, `at ${d}`);
  },
  'C03-F22': (f) => {
    const p = camOf(caseOf(f.inputs)).at(f.inputs.theta as number);
    length(f, p.tracePoint[1], f.expected.height, 'height');
    length(f, radius(p.tracePoint), f.expected.distance, 'distance');
  },
  'C03-F23': (f) => {
    const input = caseOf(f.inputs), t = f.inputs.theta as number, p = camOf(input).at(t);
    length(f, radius(p.tracePoint), f.expected.A, 'A');
    length(f, p.profileRadius, f.expected.B, 'B');
    length(f, radius(p.tracePoint) - input.rollerRadius!, f.expected.C, 'C');
    length(f, camOf(input).at(rad(300)).profileRadius, f.expected.D, 'D');
    // The point on the cam is B for the roller, and A for a knife edge on the same prime circle.
    const knife = camOf({ program: input.program, follower: 'knife-edge', baseRadius: input.baseRadius + input.rollerRadius!, offset: 0 }).at(t);
    expect([f.expected.answerRoller, f.expected.answerKnife]).toEqual(['B', 'A']);
    length(f, knife.profileRadius, f.expected.A, 'knife');
  },
  'C03-F24': (f) => {
    const t = f.inputs.theta as number, p = camOf(caseOf(f.inputs)).at(t), [x, y] = model.toGround(p.profilePoint, t);
    length(f, p.profileRadius, f.expected.distance, 'distance');
    angle(f, p.touchAngle, f.expected.offStationLine, 'off the station line');
    expect(Math.atan2(x, y)).toBeCloseTo(p.touchAngle, 12);
    expect(Math.abs(p.touchAngle) > 1e-6 ? 'no' : 'yes').toBe(f.expected.onStationLine);
  },
  'C03-F25': (f) => {
    const cam = camOf(caseOf(f.inputs));
    angle(f, cam.at(rad(50)).pressureAngle, f.expected.at50, 'at 50');
    angle(f, cam.at(rad(25)).pressureAngle, f.expected.at25, 'at 25');
    peaks(f, caseOf(f.inputs), f.expected.peaks);
  },
  'C03-F26': (f) => {
    const offset = camOf(caseOf(f.inputs)), line = camOf(caseOf(f.inputs, { offset: 0 })), t = f.inputs.theta as number;
    angle(f, Math.abs(offset.at(t).pressureAngle), f.expected.sizeAt200, 'at 200');
    angle(f, Math.abs(offset.at(rad(300)).pressureAngle), f.expected.lowDwell, 'low dwell');
    angle(f, Math.abs(line.at(t).pressureAngle), f.expected.inLineAt200, 'in line at 200');
    expect(Math.abs(offset.at(t).pressureAngle) > Math.abs(line.at(t).pressureAngle) ? 'larger' : 'smaller').toBe(f.expected.effect);
  },
  'C03-F27': (f) => {
    const face = solved(caseOf(f.inputs)).flatFace!;
    length(f, face.furthestRight.offset, f.expected.right, 'right');
    length(f, -face.furthestLeft.offset, f.expected.left, 'left');
    length(f, face.faceWidth, f.expected.width, 'width');
    length(f, face.leastRadius, f.expected.leastRadius, 'least radius');
    angle(f, face.leastRadiusAt, f.expected.leastAt, 'least at');
    turnBack(f, caseOf(f.inputs, { baseRadius: 0.04 }), f.expected.base40, 'base 40');
  },
  'C03-F28': (f) => {
    const input = caseOf(f.inputs);
    length(f, camOf(input).at(f.inputs.theta as number).flatRadius, f.expected.radiusAfter150, 'after 150');
    turnBack(f, input, { intervals: f.expected.turnBack }, 'P108');
    length(f, solved(input).flatFace!.flatFaceBaseLimit, f.expected.baseMustExceed, 'base must exceed');
    expect(solved(input).profileVerdict.verdict).toBe(f.expected.verdict);
  },
  'C03-F29': (f) => {
    const cam = camOf(caseOf(f.inputs));
    for (let d = 0; d < 360; d++) {
      const p = cam.at(rad(d));
      expect(Math.abs(Math.hypot(p.pitchPoint[0] - p.profilePoint[0], p.pitchPoint[1] - p.profilePoint[1]) - (f.inputs.rollerRadius as number))).toBeLessThanOrEqual(f.expected.largestErrorBelow_m as number);
    }
  },
  'C03-F30': (f) => {
    const cam = camOf(caseOf(f.inputs)), [a, b] = f.inputs.theta as number[];
    vec(f, cam.at(a!).profilePoint, f.expected.profileAt0, 'at 0');
    vec(f, cam.at(b!, 'before').profilePoint, f.expected.profileAt360, 'at 360');
  },
  'C03-F31': (f) => {
    (f.inputs.offset as number[]).forEach((e, i) => angle(f, camOf(caseOf(f.inputs, { offset: e })).at(rad(300)).pressureAngle, (f.expected.lowDwell as number[])[i], `offset ${e}`));
  },
  'C03-F32': (f) => {
    const cam = camOf(caseOf(f.inputs));
    for (const [d, row] of Object.entries(f.expected as Record<string, Bag>)) {
      length(f, cam.at(rad(Number(d)), 'before').travelRate, row.travelRateBefore, `${d} before`);
      length(f, cam.at(rad(Number(d)), 'after').travelRate, row.travelRateAfter, `${d} after`);
    }
  },
  'C03-F33': (f) => {
    const cam = camOf(caseOf(f.inputs));
    for (const [d, row] of Object.entries(f.expected as Record<string, Bag>)) {
      length(f, cam.at(rad(Number(d)), 'before').flatRadius, row.radiusBefore, `${d} before`);
      length(f, cam.at(rad(Number(d)), 'after').flatRadius, row.radiusAfter, `${d} after`);
    }
  },
  'C03-F34': (f) => {
    const cases = f.expected.cases as { label: string; inputs: Bag; code: string }[];
    expect(cases).toHaveLength(f.inputs.cases as number);
    for (const c of cases) {
      const raw = Object.fromEntries(Object.entries(c.inputs).map(([k, v]) => [k, v === 'NaN' ? NaN : v]));
      // The reference writes a refusal other than invalid input as "status code".
      const words = c.code.split(' '), code = words.at(-1)!, status = words.length > 1 ? words[0] : code === 'valid' ? 'valid' : 'invalid-input';
      const r = model.solve(raw as unknown as CamInput);
      expect([r.status, code === 'valid' ? 'valid' : r.diagnostics.map((d) => d.code).join()], c.label).toEqual([status, code]);
    }
  },
  'C03-F35': (f) => {
    const knife = solved(caseOf(f.inputs.slow as Bag)).pressurePeaks!, roller = solved(caseOf(f.inputs.fast as Bag)).profileVerdict;
    angle(f, knife[0]!.size, f.expected.knifeRisePeak, 'rise peak');
    angle(f, knife[1]!.size, f.expected.knifeReturnPeak, 'return peak');
    length(f, roller.leastTravelRate, f.expected.rollerLeastTravelRate, 'least travel rate');
    expect(roller.verdict).toBe('follows');
  },
  'C03-F36': (f) => {
    // Straight lines between the points one degree apart, against 49 points inside each degree. Every join of this cam is a whole degree.
    const cam = camOf(caseOf(f.inputs));
    let worst = 0;
    for (let d = 0; d < 360; d++) {
      const [ax, ay] = cam.at(rad(d)).profilePoint, [bx, by] = cam.at(rad(d + 1), 'before').profilePoint, size = Math.hypot(bx - ax, by - ay);
      for (let k = 1; k < 50; k++) {
        const [x, y] = cam.at(rad(d + k / 50)).profilePoint;
        worst = Math.max(worst, Math.abs((bx - ax) * (y - ay) - (by - ay) * (x - ax)) / size);
      }
    }
    length(f, worst, f.expected.largestError, 'chord error');
  },
  'C03-F37': (f) => {
    const input = caseOf(f.inputs), cam = camOf(input);
    length(f, cam.startHeight, f.expected.startHeight, 'start height');
    for (let d = 0; d < 360; d += 15) {
      const p = cam.at(rad(d)), [x, y] = model.toGround(p.pitchPoint, rad(d));
      expect(Math.hypot(x - input.offset, y - (cam.startHeight + p.s))).toBeLessThanOrEqual(1e-12);
    }
  },
  // A record of the reference scripts' own agreement, not a case the model can run.
  'C03-F38': (f) => expect(f.expected.chapterValuesMatched).toBe(f.expected.chapterValuesChecked),
  'C03-F39': (f) => {
    for (const [name, want] of Object.entries(f.expected as Record<string, { radius: number; camAngle: number; camRadiusThere: number }>)) {
      const got = solved(caseOf(f.inputs[name] as Bag)).leastPitchCurveRadius!;
      length(f, got.radius, want.radius, `${name} radius`);
      angle(f, got.camAngle, want.camAngle, `${name} angle`);
      length(f, got.camRadiusThere, want.camRadiusThere, `${name} cam radius`);
    }
  },
  'C03-F40': (f) => {
    const cam = camOf(caseOf(f.inputs)), points = f.expected.points as number[][];
    expect(points).toHaveLength(360);
    points.forEach((w, d) => vec(f, cam.at(rad(d)).profilePoint, w, `${d}°`));
  },
  'C03-F41': (f) => {
    const i = f.inputs as Record<string, number>, d = i.baseRadius! + i.rollerRadius!;
    const touch = model.rollerTouch(i.baseRadius!, i.rollerRadius!, i.s!, i.slopePerRad!), fixed = touch.contact;
    expect(i.offset).toBe(0);
    length(f, touch.height, f.expected.traceHeight, 'height');
    length(f, touch.contactRadius, f.expected.distanceFromCentre, 'contact radius');
    // The normal runs from the trace point to the point on the line through the centre that is one slope to the side.
    length(f, touch.normalLength, Math.hypot(i.slopePerRad!, d + i.s!), 'normal length');
    vec(f, fixed, f.expected.touchingPointFixed, 'fixed axes');
    vec(f, model.toCam(fixed, i.camAngle!), f.expected.touchingPointCam, 'cam axes');
    length(f, radius(fixed), f.expected.distanceFromCentre, 'distance');
  },
};

describe('every fixture of draft/fixtures.json', () => {
  it('uses this model and convention, and each fixture has its check', () => {
    expect([ref.model, ref.conventionId]).toEqual([model.MODEL_ID, model.CONVENTION_ID]);
    expect(fixtures.map((f) => f.id)).toEqual(Object.keys(checks));
  });
  for (const f of fixtures) it(f.id, () => checks[f.id]!(f));
});

const preset = caseOf(byId('C03-F2').inputs);
const codes = (r: { diagnostics: { code: string }[] }) => r.diagnostics.map((d) => d.code);
const refused = (patch: Bag, status: string, ...want: string[]) => {
  const r = model.solve({ ...preset, ...patch } as CamInput);
  expect([r.status, codes(r)]).toEqual([status, want]);
  expect(r.data).toBeUndefined();
  for (const d of r.diagnostics) { expect(d.message.length).toBeGreaterThan(10); expect(d.fields.length).toBeGreaterThan(0); }
};

describe('input rules', () => {
  it('rejects missing, unknown and non-numeric input', () => {
    for (const key of ['program', 'follower', 'baseRadius', 'offset']) refused({ [key]: undefined }, 'invalid-input', 'missing-key');
    refused({ colour: 'red' }, 'invalid-input', 'unknown-key');
    for (const v of [NaN, Infinity, '30', null]) refused({ baseRadius: v }, 'invalid-input', 'not-a-number');
    for (const raw of [null, 3, []]) expect(codes(model.solve(raw as unknown as CamInput))).toEqual(['missing-key']);
  });
  it('rejects a value outside the model range', () => {
    for (const v of [0.0049, 0.2001]) refused({ baseRadius: v }, 'invalid-input', 'base-range');
    for (const v of [0.0009, 0.101]) refused({ rollerRadius: v }, 'invalid-input', 'roller-range');
    for (const v of [-0.101, 0.101]) refused({ offset: v }, 'invalid-input', 'offset-range');
    refused({ baseRadius: 1, offset: 1 }, 'invalid-input', 'base-range', 'offset-range');
  });
  it("passes on C02's refusal of a program, naming its fields", () => {
    const bad = { ...preset.program, lift: 0 };
    refused({ program: bad }, 'invalid-input', 'lift-range');
    expect(model.solve({ ...preset, program: bad }).diagnostics[0]!.fields).toEqual(['program.lift']);
  });
  it('the query takes one turn only', () => {
    for (const t of [-0.001, TAU + 1e-9, NaN]) expect(model.query(preset, t)).toMatchObject({ status: 'unsupported' });
    expect(model.query(preset, TAU).data).toEqual(model.query(preset, 0).data);
    expect(model.query({ ...preset, baseRadius: 1 }, 0).status).toBe('invalid-input');
  });
  it('a position says what jumps, what is not convex and what is turned back', () => {
    const at = model.query(preset, rad(180)).data!;
    expect(at.atJoin).toBeDefined();
    expect(at.contactOffset).toBeUndefined();
    expect(at.flatRadius).toBeUndefined();
    // The preset's pitch curve is convex everywhere; a rise of 30 degrees bends it inwards at its start.
    const sharp = { ...preset, program: { ...preset.program, riseAngle: rad(30), bottomDwell: rad(180) } };
    expect(model.query(sharp, rad(1)).data!.pitchCurveRadius).toMatchObject({ status: 'unsupported', reason: 'not-convex', valueSI: null });
    const uv = caseOf(byId('C03-F12').inputs);
    expect(model.query(uv, 0).data!.pitchCurveRadius).toMatchObject({ status: 'singular', valueSI: null });
    const tight = caseOf(byId('C03-F19').inputs);
    expect(model.query(tight, rad(181)).data!.insideTurnBack).toBe(true);
    expect(model.query(tight, rad(190)).data!.insideTurnBack).toBe(false);
  });
});

const make = (riseLaw: LawKey, returnLaw: LawKey): MotionInput => ({ ...preset.program, riseLaw, returnLaw, returnAngle: rad(110), bottomDwell: rad(70) });
const SMOOTH_LAWS = ['simple-harmonic', 'uniform-acceleration', 'cycloidal', 'polynomial-345'] as const;
const LAWS = ['uniform-velocity', ...SMOOTH_LAWS] as const;
const grid = Array.from({ length: 3600 }, (_, i) => rad((i + 0.37) / 10));

describe('properties over 3600 cam angles (SSOT 5.2)', () => {
  for (const follower of model.FOLLOWERS)
    for (const e of [-15, -5, 0, 5, 15])
      it(`${follower}, line at ${e} mm`, () => {
        const laws = follower === 'knife-edge' ? LAWS : SMOOTH_LAWS;
        for (const [k, riseLaw] of laws.entries()) {
          const returnLaw = laws[(k + 1) % laws.length]!;
          const input: CamInput = { program: make(riseLaw, returnLaw), follower, baseRadius: 0.03, offset: e / 1000, ...(follower === 'roller' ? { rollerRadius: 0.01 } : {}) };
          const cam = camOf(input), inLine = follower === 'flat-face' ? camOf({ ...input, offset: 0 }) : null;
          for (let i = 0; i < grid.length; i += 9) {
            const t = grid[i]!, p = cam.at(t), [x, y] = model.toGround(p.pitchPoint, t);
            expect(Math.hypot(x - input.offset, y - (cam.startHeight + p.s))).toBeLessThanOrEqual(1e-12);
            const q = cam.at(t + 1e-6), r = cam.at(t - 1e-6);
            if (follower === 'flat-face') {
              expect(p.pressureAngle).toBe(0);
              const other = inLine!.at(t).profilePoint;
              expect([p.profilePoint[0], p.profilePoint[1]]).toEqual([other[0], other[1]]);
            } else {
              // The pressure angle is the direction of the pitch curve's tangent, seen in the ground axes.
              const [vx, vy] = model.toGround([q.pitchPoint[0] - r.pitchPoint[0], q.pitchPoint[1] - r.pitchPoint[1]], t);
              expect(Math.abs(Math.atan2(vy, vx) - p.pressureAngle)).toBeLessThanOrEqual(1e-5);
              expect(p.contactOffset).toBeUndefined();
              expect(p.flatRadius).toBeUndefined();
              const gap = Math.hypot(p.pitchPoint[0] - p.profilePoint[0], p.pitchPoint[1] - p.profilePoint[1]);
              expect(Math.abs(gap - (input.rollerRadius ?? 0))).toBeLessThanOrEqual(1e-12);
            }
            // The travel rate is the speed of the touching point along the cam, signed by the pitch curve's direction.
            const move: Vec = [(q.profilePoint[0] - r.profilePoint[0]) / 2e-6, (q.profilePoint[1] - r.profilePoint[1]) / 2e-6];
            const along: Vec = follower === 'flat-face' ? model.toCam([1, 0], t) : model.toCam(model.pitchTangent(cam.startHeight, input.offset, p.s, p.slope), t);
            const size = Math.hypot(...along);
            expect(Math.abs((move[0] * along[0] + move[1] * along[1]) / size - p.travelRate)).toBeLessThanOrEqual(1e-6);
          }
        }
      });
  it('the verdict is turns-back exactly when the travel rate is negative somewhere, and then the follower is held off', () => {
    for (const Rb of [0.012, 0.02, 0.04]) {
      const input: CamInput = { program: preset.program, follower: 'flat-face', baseRadius: Rb, offset: 0 }, data = solved(input), cam = camOf(input);
      const negative = grid.some((t) => cam.at(t).travelRate < -1e-10);
      expect(data.profileVerdict.verdict === 'turns-back').toBe(negative);
      const drop = follower(input), held = Math.max(...Array.from({ length: 360 }, (_, d) => drop.held(rad(d))));
      expect(held > 1e-9).toBe(negative);
    }
  });
  it('mirroring the program and the line mirrors the cam', () => {
    // The rise and the return change places and the line changes side: the cam is the mirror image.
    const p = preset.program, mirrored: MotionInput = { ...p, riseAngle: p.returnAngle, returnAngle: p.riseAngle, topDwell: p.topDwell, riseLaw: p.returnLaw, returnLaw: p.riseLaw };
    const a = camOf({ ...preset, offset: 0.005 }), b = camOf({ ...preset, offset: -0.005, program: mirrored });
    const end = p.riseAngle + p.topDwell + p.returnAngle;
    for (let i = 0; i < grid.length; i += 17) {
      const t = grid[i]!, left = a.at(t).profilePoint, right = b.at(end - t).profilePoint, turned = model.toCam(right, -end);
      expect(Math.hypot(left[0] + turned[0], left[1] - turned[1])).toBeLessThanOrEqual(1e-12);
    }
  });
  it('no number in a run or a position is anything but finite', () => {
    for (const follower of model.FOLLOWERS) {
      const input: CamInput = { program: preset.program, follower, baseRadius: 0.005, offset: 0, ...(follower === 'roller' ? { rollerRadius: 0.1 } : {}) };
      const all = [solved(input), ...[0, 1, 2.5, 4, 6].map((t) => model.query(input, t).data)];
      expect(JSON.stringify(all, (_, v) => (typeof v === 'number' && !Number.isFinite(v) ? 'bad' : v))).not.toContain('"bad"');
    }
  });
});

describe('the normal the written problems print', () => {
  it('runs from the trace point to the line through the centre: 44.22 mm at 30 degrees of the preset', () => {
    const f = ref.fixtures.find((x) => x.id === 'C03-F1')!, want = (f.expected as unknown as Record<string, { slope: number; traceRadius: number }>)['30']!;
    const cam = camOf(caseOf(f.inputs as unknown as Bag));
    expect(cam.at(rad(30)).normalLength).toBeCloseTo(Math.hypot(want.slope, want.traceRadius), 12);
  });
});

// The learner's own construction: the same rules applied to the points alone. Twelve exact points must bring back the model's cam.
describe('the cam from points placed on the station lines', () => {
  const bag = () => ref.fixtures.find((x) => x.id === 'C03-F1')!.inputs as unknown as Bag;
  const first = () => caseOf(bag());
  const inputs: readonly (readonly [string, () => CamInput])[] = [
    ['roller', first],
    ['knife edge', () => caseOf({ ...bag(), follower: 'knife-edge', rollerRadius: undefined }, { baseRadius: 0.04 })],
    ['flat face', () => caseOf({ ...bag(), follower: 'flat-face', rollerRadius: undefined })],
    ['roller, line off centre', () => ({ ...first(), offset: 0.005 })],
  ];
  const marksOf = (cam: Cam) => Array.from({ length: 12 }, (_, i) => {
    const thetaDeg = 30 * i, [x, y] = cam.at(rad(thetaDeg)).pitchPoint;
    // On the station line the point is given by its distance and direction from the centre, as the model's pitch point in the cam's axes.
    return { thetaDeg: ((Math.atan2(x, y) * 180) / Math.PI + 360) % 360, point: [x, y] as Vec };
  });
  it.each(inputs)('is within 1.5 mm of the model’s cam: %s', (_, make) => {
    const input = make(), cam = camOf(input), outline = Array.from({ length: 3600 }, (_, i) => cam.at(rad(i / 10)).profilePoint);
    const drawn = model.camFromPoints(input.follower, input.rollerRadius ?? 0, marksOf(cam));
    expect(drawn.length).toBeGreaterThan(100);
    const worst = Math.max(...drawn.map(([x, y]) => Math.min(...outline.map(([a, b]) => Math.hypot(x - a, y - b)))));
    expect(worst).toBeLessThan(0.0015);
  });
  it('draws nothing from fewer than three points', () => { expect(model.camFromPoints('roller', 0.01, marksOf(camOf(first())).slice(0, 2))).toEqual([]); });
});

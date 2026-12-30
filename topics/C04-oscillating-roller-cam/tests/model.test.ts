// C04 model against every fixture of draft/fixtures.json (values from the reference scripts, never from this model), the input rules no
// fixture covers, and the properties of topic SSOT 5.2. The "held off" values are found here by swinging the roller down onto the model's cam.
import { describe, expect, it } from 'vitest';
import ref from '../draft/fixtures.json';
import * as model from '../model';
import type { Direction, SwingCam, SwingCamData, SwingCamInput, SwingPosition, Vec } from '../model';
import { solve as solveMotion } from '../../C02-follower-motion-laws/model';
import type { LawKey } from '../../C02-follower-motion-laws/model';

type Bag = Record<string, unknown>;
type Tolerance = Partial<Record<'rtol' | 'atol' | 'atolLength_m' | 'atolAngle_rad' | 'atolPeakCamAngle_rad' | 'atolRate' | 'atolTravelRate_m' | 'atolDropTest_m' | 'directionBand_rad' | 'atLeast', number>>;
interface Fixture { id: string; inputs: Bag; expected: Bag; tolerance: Tolerance }
const fixtures = ref.fixtures as unknown as Fixture[];
const byId = (id: string) => fixtures.find((f) => f.id === id)!;
const TAU = 2 * Math.PI, rad = (deg: number) => (deg * Math.PI) / 180, SPEED = (200 * TAU) / 60;

const near = (f: Fixture, got: unknown, want: unknown, atol: number, what: string) => {
  expect(typeof got, `${f.id} ${what}`).toBe('number');
  expect(typeof want, `${f.id} ${what}`).toBe('number');
  expect(Math.abs((got as number) - (want as number)), `${f.id} ${what}: ${got as number} against ${want as number}`).toBeLessThanOrEqual(atol + (f.tolerance.rtol ?? 0) * Math.abs(want as number));
};
const length = (f: Fixture, got: unknown, want: unknown, what: string) => near(f, got, want, f.tolerance.atolLength_m ?? 0, what);
const angle = (f: Fixture, got: unknown, want: unknown, what: string) => near(f, got, want, f.tolerance.atolAngle_rad ?? 0, what);
/** The cam angle of a flat extreme is held more loosely (SSOT 2.9). */
const extremeAt = (f: Fixture, got: unknown, want: unknown, what: string) => near(f, got, want, f.tolerance.atolPeakCamAngle_rad!, what);
const rate = (f: Fixture, got: unknown, want: unknown, what: string) => near(f, got, want, f.tolerance.atolRate ?? 0, what);
const vec = (f: Fixture, got: Vec, want: unknown, what: string) => (want as number[]).forEach((w, i) => length(f, got[i], w, `${what} ${i}`));

/** The model's input from a fixture's case. */
const caseOf = (i: Bag, patch: Partial<SwingCamInput> = {}, program: Bag = {}): SwingCamInput => {
  const p = { ...(i.program as Bag), ...program };
  return {
    program: {
      swing: p.swing_rad as number, riseAngle: p.rise_rad as number, topDwell: p.topDwell_rad as number, returnAngle: p.return_rad as number,
      bottomDwell: p.bottomDwell_rad as number, riseLaw: p.riseLaw as LawKey, returnLaw: p.returnLaw as LawKey,
      camSpeed: (i.camSpeed_rad_per_s as number | undefined) ?? SPEED,
    },
    pivotDistance: i.pivotDistance_m as number, armLength: i.armLength_m as number, baseRadius: i.baseRadius_m as number,
    rollerRadius: i.rollerRadius_m as number, direction: i.direction as Direction, ...patch,
  };
};
const camOf = (input: SwingCamInput): SwingCam => {
  const made = model.prepare(input);
  if (!made.ok) throw new Error(made.diagnostics.map((d) => d.code).join());
  return made.cam;
};
const solved = (input: SwingCamInput): SwingCamData => {
  const r = model.solve(input);
  if (r.status !== 'valid') throw new Error(`${r.status} ${r.diagnostics.map((d) => d.code)}`);
  return r.data as SwingCamData;
};
const hypot = (p: Vec) => Math.hypot(p[0], p[1]);
const position = (input: SwingCamInput, theta: number) => model.query(input, theta).data as SwingPosition;

function peaks(f: Fixture, input: SwingCamInput, want: unknown) {
  const got = solved(input).pressurePeaks;
  (want as { stroke: string; pressureAngle_rad: number; camAngle_rad: number }[]).forEach((w, i) => {
    expect(got[i]!.stroke, f.id).toBe(w.stroke);
    angle(f, got[i]!.signed, w.pressureAngle_rad, `${w.stroke} largest`);
    extremeAt(f, got[i]!.camAngle, w.camAngle_rad, `${w.stroke} where`);
  });
}
function stations(f: Fixture, input: SwingCamInput) {
  const cam = camOf(input);
  for (const row of f.expected.stations as Bag[]) {
    const p = cam.at(row.camAngle_rad as number), what = `at ${row.camAngle_rad as number}`;
    angle(f, p.swing, row.swing_rad, `${what} swing`);
    length(f, p.radius, row.radius_m, `${what} radius`);
    angle(f, p.pressureAngle, row.pressureAngle_rad, `${what} pressure angle`);
    length(f, p.pitchCurveRadius, row.pitchCurveRadius_m, `${what} pitch curve radius`);
    length(f, p.profileRadius, row.profileRadius_m, `${what} cam radius`);
  }
}
/** The largest sizes on each stroke, for a follower whose rise or return angle has been changed (the low dwell takes up the rest). */
function sizes(input: SwingCamInput, change: { rise?: number; returns?: number }) {
  const p = input.program, riseAngle = change.rise ?? p.riseAngle, returnAngle = change.returns ?? p.returnAngle;
  const [a, b] = solved({ ...input, program: { ...p, riseAngle, returnAngle, bottomDwell: TAU - riseAngle - p.topDwell - returnAngle } }).pressurePeaks;
  return { rise: a!.size, ret: b!.size };
}

/**
 * Swings the roller down onto the finished cam and returns how far along its arc it is held above the intended swing. Each cam point closes a
 * range of arm directions; the arm rests at the top of the highest one. The points are the ends of the turned-back intervals and a dense set.
 */
function follower(input: SwingCamInput) {
  const cam = camOf(input), c = input.pivotDistance, L = input.armLength, Rr = input.rollerRadius;
  const corners = solved(input).profileVerdict.turnBackIntervals.flat();
  const points = [...corners, ...Array.from({ length: 14400 }, (_, i) => rad(i / 40))].map((t) => cam.at(t).profilePoint);
  return (theta: number) => {
    const nominal = cam.at(theta).armDirection;
    let top = -Infinity;
    for (const p of points) {
      const [x, y] = model.toCam(p, theta, -cam.delta), d = Math.hypot(x + c, y), k = (L * L + d * d - Rr * Rr) / (2 * L * d);
      if (Math.abs(k) >= 1) continue;
      const above = Math.atan2(y, x + c) + Math.acos(k);
      if (above > top && above < nominal + 0.5) top = above;
    }
    return L * Math.max(0, top - nominal);
  };
}

const checks: Record<string, (f: Fixture) => void> = {
  'C04-F0': (f) => vec(f, model.armPoint(f.inputs.pivot_m as [number, number], f.inputs.armLength_m as number, f.inputs.armDirection_rad as number), f.expected.rollerCentre_m, 'centre'),
  'C04-F1': (f) => stations(f, caseOf(f.inputs)),
  'C04-F2': (f) => peaks(f, caseOf(f.inputs), f.expected.peaks),
  'C04-F3': (f) => {
    const p = camOf(caseOf(f.inputs)).at(f.inputs.camAngle_rad as number);
    length(f, p.profileRadius, f.expected.profileRadius_m, 'cam radius');
    length(f, p.radius - (f.inputs.rollerRadius_m as number), f.expected.rollerCentreLessRollerRadius_m, 'radial');
  },
  'C04-F4': (f) => {
    const input = caseOf(f.inputs), data = solved(input);
    length(f, data.fullSwing.radius, f.expected.radiusAtFullSwing_m, 'full swing');
    length(f, data.fullSwing.radiusGain, f.expected.radiusGain_m, 'gain');
    length(f, data.fullSwing.arcTravel, f.expected.arcTravel_m, 'arc');
    expect(Math.abs(input.pivotDistance ** 2 - input.armLength ** 2 - data.primeRadius ** 2) < 1e-12).toBe(f.expected.startSquare);
    angle(f, data.dwellPressureAngles.low, 0, 'start');
  },
  'C04-F5': (f) => {
    const data = solved(caseOf(f.inputs)), least = data.leastPitchCurveRadius;
    length(f, least.radius, f.expected.leastPitchCurveRadius_m, 'radius');
    extremeAt(f, least.camAngle, f.expected.camAngle_rad, 'where');
    length(f, least.camRadiusThere, f.expected.camRadiusThere_m, 'cam there');
    length(f, data.profileVerdict.leastTravelRate, f.expected.leastTravelRate_m, 'travel rate');
    expect([data.profileVerdict.verdict, data.profileVerdict.turnBackIntervals]).toEqual([f.expected.profileVerdict, f.expected.turnBackIntervals_rad]);
  },
  'C04-F6': (f) => {
    const input = caseOf(f.inputs), rates = solved(input).rates;
    near(f, input.program.camSpeed, f.expected.camSpeed_rad_per_s, 0, 'speed');
    near(f, rates[0]!.duration, f.expected.riseTime_s, 0, 'rise time');
    near(f, rates[1]!.duration, f.expected.returnTime_s, 0, 'return time');
    (f.expected.rates as Bag[]).forEach((w, i) => {
      const got = rates[i]!;
      expect(got.stroke).toBe(w.stroke);
      rate(f, got.angularVelocity, w.angularVelocity_rad_per_s, 'w');
      rate(f, got.angularAcceleration, w.angularAcceleration_rad_per_s2, 'alpha');
      rate(f, got.centreSpeed, w.centreSpeed_m_per_s, 'v');
      rate(f, got.centreAcceleration, w.centreAcceleration_m_per_s2, 'a');
    });
  },
  'C04-F7': (f) => {
    const got = position(caseOf(f.inputs), f.inputs.camAngle_rad as number);
    angle(f, got.swing.valueSI, f.expected.swing_rad, 'swing');
    rate(f, got.angularVelocity.valueSI, f.expected.angularVelocity_rad_per_s, 'w');
    rate(f, got.angularAcceleration.valueSI, f.expected.angularAcceleration_rad_per_s2, 'alpha');
  },
  'C04-F8': (f) => {
    const input = caseOf(f.inputs, { direction: 'clockwise' }), data = solved(input);
    peaks(f, input, f.expected.peaks);
    length(f, data.leastPitchCurveRadius.radius, f.expected.leastPitchCurveRadius_m, 'radius');
    extremeAt(f, data.leastPitchCurveRadius.camAngle, f.expected.camAngle_rad, 'where');
    expect(data.profileVerdict.verdict).toBe(f.expected.profileVerdict);
  },
  'C04-F9': (f) => {
    const input = caseOf(f.inputs), cam = camOf(input), [x, y] = cam.at(0).rollerCentre;
    angle(f, cam.startDirection, f.expected.startDirection_rad, 'start');
    vec(f, [x, y], f.expected.rollerCentre_m, 'centre');
    const toO: Vec = [-x, -y], toP: Vec = [-input.pivotDistance - x, -y];
    angle(f, Math.acos((toO[0] * toP[0] + toO[1] * toP[1]) / (hypot(toO) * hypot(toP))), f.expected.angleOCP_rad, 'OCP');
  },
  'C04-F10': (f) => {
    const input = caseOf(f.inputs), data = solved(input);
    angle(f, data.startDirection, f.expected.startDirection_rad, 'start');
    stations(f, input);
    angle(f, data.dwellPressureAngles.low, f.expected.pressureAngleLowDwell_rad, 'low dwell');
    angle(f, data.dwellPressureAngles.high, f.expected.pressureAngleHighDwell_rad, 'high dwell');
    peaks(f, input, f.expected.peaks);
    length(f, data.fullSwing.radius, f.expected.radiusAtFullSwing_m, 'full swing');
    length(f, data.fullSwing.radiusGain, f.expected.radiusGain_m, 'gain');
    length(f, data.fullSwing.arcTravel, f.expected.arcTravel_m, 'arc');
    length(f, data.leastPitchCurveRadius.radius, f.expected.leastPitchCurveRadius_m, 'radius');
    expect(data.profileVerdict.verdict).toBe(f.expected.profileVerdict);
  },
  'C04-F11': (f) => {
    const rates = solved(caseOf(f.inputs)).rates;
    (f.expected.rates as Bag[]).forEach((w, i) => {
      near(f, rates[i]!.angularVelocity, w.angularVelocity_rad_per_s, 0, 'w');
      near(f, rates[i]!.angularAcceleration, w.angularAcceleration_rad_per_s2, 0, 'alpha');
    });
  },
  'C04-F12': (f) => {
    const i = f.inputs as Record<string, number>, c = i.pivotDistance_m!, L = i.armLength_m!, swing = model.swingFromArc(i.arcTravel_m!, L);
    const psi0 = model.startDirection(c, L, i.primeRadius_m!), full = model.centreDistance(c, L, psi0 + swing);
    angle(f, swing, f.expected.swing_rad, 'swing');
    angle(f, psi0, f.expected.startDirection_rad, 'start');
    length(f, full, f.expected.radiusAtFullSwing_m, 'full swing');
    length(f, full - i.primeRadius_m!, f.expected.radiusGain_m, 'gain');
  },
  'C04-F13': (f) => {
    for (const w of f.expected.byDirection as Bag[]) {
      const cam = camOf(caseOf(f.inputs, { direction: w.direction as Direction }));
      angle(f, cam.at(rad(60)).pressureAngle, w.pressureAngle60_rad, 'at 60');
      angle(f, cam.at(rad(210)).pressureAngle, w.pressureAngle210_rad, 'at 210');
      angle(f, cam.at(rad(150)).pressureAngle, w.pressureAngleTopDwell_rad, 'top dwell');
    }
  },
  'C04-F14': (f) => peaks(f, caseOf(f.inputs), f.expected.peaks),
  'C04-F15': (f) => {
    for (const w of f.expected.choices as Bag[]) {
      const got = sizes(caseOf(f.inputs), { returns: w.return_rad as number });
      angle(f, got.rise, w.largestRise_rad, 'rise');
      angle(f, got.ret, w.largestReturn_rad, 'return');
      expect(Math.max(got.rise, got.ret) <= (f.inputs.limit_rad as number)).toBe(w.meets25deg);
    }
    expect(f.expected.choices).toHaveLength((f.inputs.offeredReturns_rad as number[]).length);
  },
  'C04-F16': (f) => {
    for (const w of f.expected.choices as Bag[]) {
      const got = sizes(caseOf(f.inputs), { rise: w.rise_rad as number });
      angle(f, got.rise, w.largestRise_rad, 'rise');
      angle(f, got.ret, w.largestReturn_rad, 'return');
      expect(Math.max(got.rise, got.ret) <= (f.inputs.limit_rad as number)).toBe(w.meets27deg);
    }
    expect(f.expected.choices).toHaveLength((f.inputs.offeredRises_rad as number[]).length);
  },
  'C04-F17': (f) => {
    const data = solved(caseOf(f.inputs));
    length(f, data.leastPitchCurveRadius.radius, f.expected.leastPitchCurveRadius_m, 'radius');
    length(f, data.profileVerdict.leastTravelRate, f.expected.leastTravelRate_m, 'travel rate');
    expect([data.profileVerdict.verdict, data.profileVerdict.turnBackIntervals]).toEqual([f.expected.profileVerdict, f.expected.turnBackIntervals_rad]);
  },
  'C04-F18': (f) => {
    for (const w of f.expected.cases as Bag[]) {
      const Rr = w.rollerRadius_m as number;
      const verdict = solved(caseOf(f.inputs, { rollerRadius: Rr, baseRadius: (f.inputs.primeRadius_m as number) - Rr })).profileVerdict;
      near(f, verdict.leastTravelRate, w.leastTravelRate_m, f.tolerance.atolTravelRate_m!, `roller ${Rr}`);
      expect(verdict.verdict, `roller ${Rr}`).toBe(w.profileVerdict);
    }
  },
  'C04-F19': (f) => {
    const input = caseOf(f.inputs), data = solved(input), want = f.expected.turnBackIntervals_rad as number[][];
    length(f, data.leastPitchCurveRadius.radius, f.expected.leastPitchCurveRadius_m, 'radius');
    length(f, data.profileVerdict.leastTravelRate, f.expected.leastTravelRate_m, 'travel rate');
    expect(data.profileVerdict.verdict).toBe(f.expected.profileVerdict);
    expect(data.profileVerdict.turnBackIntervals).toHaveLength(want.length);
    want.forEach(([a, b], i) => { near(f, data.profileVerdict.turnBackIntervals[i]![0], a, 1e-9, 'from'); near(f, data.profileVerdict.turnBackIntervals[i]![1], b, 1e-9, 'to'); });
    const held = follower(input);
    for (const row of f.expected.dropTestHeldOff_m as Bag[]) near(f, held(row.camAngle_rad as number), row.arc_m, f.tolerance.atolDropTest_m!, `held off at ${row.camAngle_rad as number}`);
    expect(model.solve(input).diagnostics.map((d) => d.code)).toEqual(['turns-back']);
  },
  'C04-F20': (f) => {
    const cam = camOf(caseOf(f.inputs));
    for (let d = 0; d < 360; d++) {
      const p = cam.at(rad(d));
      length(f, Math.abs(Math.hypot(p.pitchPoint[0] - p.profilePoint[0], p.pitchPoint[1] - p.profilePoint[1]) - (f.inputs.rollerRadius_m as number)), f.expected.largestDistanceError_m, `${d}°`);
    }
  },
  'C04-F21': (f) => {
    for (const w of f.expected.bySwing as Bag[]) {
      const input = caseOf(f.inputs, {}, { swing_rad: w.swing_rad }), [a, b] = solved(input).pressurePeaks;
      angle(f, a!.size, w.rise_rad, 'rise');
      angle(f, b!.size, w.return_rad, 'return');
    }
  },
  'C04-F22': (f) => {
    const data = solved(caseOf(f.inputs));
    angle(f, data.startDirection, f.expected.startDirection_rad, 'start');
    length(f, data.fullSwing.radius, f.expected.radiusAtFullSwing_m, 'full swing');
  },
  'C04-F23': (f) => {
    const i = f.inputs as Record<string, number>, swing = model.swingFromArc(i.arcTravel_m!, i.armLength_m!), psi0 = model.startDirection(i.pivotDistance_m!, i.armLength_m!, i.primeRadius_m!);
    angle(f, swing, f.expected.swing_rad, 'swing');
    angle(f, psi0, f.expected.startDirection_rad, 'start');
    length(f, model.centreDistance(i.pivotDistance_m!, i.armLength_m!, psi0 + swing), f.expected.radiusAtFullSwing_m, 'full swing');
  },
  // A construction marked by band: distance within the fixture's distance band, direction from the cam centre within its angle band.
  'C04-F24': (f) => {
    const cam = camOf(caseOf(f.inputs)), band = f.expected.distanceBand_m as number;
    for (const w of f.expected.points as Bag[]) {
      const p = cam.at(w.station_rad as number).pitchPoint, [x, y] = w.pitchPoint_m as number[];
      expect(Math.abs(hypot(p) - (w.distanceFromO_m as number))).toBeLessThanOrEqual(band);
      expect(Math.abs(Math.atan2(p[1], p[0]) - Math.atan2(y!, x!))).toBeLessThanOrEqual(f.tolerance.directionBand_rad!);
    }
  },
  'C04-F25': (f) => length(f, camOf(caseOf(f.inputs)).at(f.inputs.camAngle_rad as number).profileRadius, f.expected.profileRadius_m, 'cam radius'),
  'C04-F26': (f) => {
    const cam = camOf(caseOf(f.inputs));
    angle(f, Math.abs(cam.at(rad(60)).pressureAngle), f.expected.pressureAngle60_rad, 'at 60');
    angle(f, Math.abs(cam.at(rad(210)).pressureAngle), f.expected.pressureAngle210_rad, 'at 210');
  },
  'C04-F27': (f) => {
    const ccw = solved(caseOf(f.inputs)), cw = solved(caseOf(f.inputs, { direction: 'clockwise' }));
    angle(f, ccw.pressurePeaks[0]!.size, f.expected.riseCounterClockwise_rad, 'rise ccw');
    angle(f, cw.pressurePeaks[0]!.size, f.expected.riseClockwise_rad, 'rise cw');
    expect(cw.pressurePeaks[0]!.size < ccw.pressurePeaks[0]!.size ? 'clockwise' : 'counter-clockwise').toBe(f.expected.smallerRiseDirection);
    for (const d of [ccw, cw]) angle(f, Math.abs(d.dwellPressureAngles.high), f.expected.pressureAngleTopDwell_rad, 'top dwell');
  },
  'C04-F28': (f) => {
    const arcs = [14, 16].map((deg) => solved(caseOf(f.inputs, {}, { swing_rad: rad(deg) })).fullSwing.arcTravel);
    length(f, arcs[0], f.expected.arcTravel14_m, 'arc 14');
    length(f, arcs[1], f.expected.arcTravel16_m, 'arc 16');
    const chosen = [14, 16].find((_, i) => arcs[i]! >= (f.inputs.requiredArcTravel_m as number))!;
    angle(f, rad(chosen), f.expected.chosenSwing_rad, 'chosen');
    angle(f, Math.abs(solved(caseOf(f.inputs, {}, { swing_rad: rad(chosen) })).dwellPressureAngles.high), f.expected.pressureAngleTopDwell_rad, 'top dwell');
  },
  'C04-F29': (f) => {
    const r90 = sizes(caseOf(f.inputs), { returns: rad(90) }).ret, r120 = sizes(caseOf(f.inputs), { returns: rad(120) }).ret;
    angle(f, r90, f.expected.return90_rad, '90');
    angle(f, r120, f.expected.return120_rad, '120');
    angle(f, r90 <= (f.inputs.limit_rad as number) ? rad(90) : rad(120), f.expected.chosenReturn_rad, 'chosen');
  },
  'C04-F30': (f) => {
    const cam = camOf(caseOf(f.inputs));
    vec(f, cam.at(0).profilePoint, f.expected.profileAt0_m, 'at 0');
    vec(f, cam.at(TAU, 'before').profilePoint, f.expected.profileAt360_m, 'at 360');
  },
  'C04-F31': (f) => {
    const preset = caseOf(byId('C04-F2').inputs);
    const inputs = [preset, { ...preset, direction: 'clockwise' as const }, caseOf(byId('C04-F22').inputs), caseOf(byId('C04-F10').inputs)];
    let smallest = Infinity;
    for (const input of inputs) {
      const cam = camOf(input);
      for (let i = 0; i < 3600; i++) {
        const p = cam.at(rad(i / 10));
        smallest = Math.min(smallest, hypot(model.pitchTangent(input.pivotDistance, input.armLength, p.armDirection, p.swingSlope, cam.delta)) / (input.pivotDistance * Math.sin(p.armDirection)));
      }
    }
    expect(smallest).toBeGreaterThanOrEqual(f.tolerance.atLeast!);
    expect(smallest).toBeLessThanOrEqual((f.expected.smallestSpeedOverCSinPsi as number) + 1e-9);
  },
  'C04-F32': (f) => {
    ['C04-F2', 'C04-F10', 'C04-F22'].forEach((id, i) => {
      const w = (f.expected.layouts as Bag[])[i]!, input = caseOf(byId(id).inputs), data = solved(input);
      length(f, input.pivotDistance, w.pivotDistance_m, 'c');
      length(f, input.armLength, w.armLength_m, 'L');
      length(f, data.primeRadius, w.primeRadius_m, 'Rp');
      angle(f, data.dwellPressureAngles.low, w.pressureAngleStart_rad, `${id} start`);
      expect(Math.abs(input.pivotDistance ** 2 - input.armLength ** 2 - data.primeRadius ** 2) < 1e-12).toBe(w.startIsSquare);
    });
  },
  'C04-F33': (f) => {
    const ccw = camOf(caseOf(f.inputs)), cw = camOf(caseOf(f.inputs, { direction: 'clockwise' }));
    for (const w of f.expected.dwells as Bag[]) {
      angle(f, ccw.at(w.camAngle_rad as number).pressureAngle, w.counterClockwise_rad, 'ccw');
      angle(f, cw.at(w.camAngle_rad as number).pressureAngle, w.clockwise_rad, 'cw');
    }
  },
  'C04-F34': (f) => {
    const cam = camOf(caseOf(f.inputs)), h = f.inputs.offset_rad as number;
    for (const w of f.expected.joins as Bag[]) {
      const j = w.camAngle_rad as number, before = cam.at((j - h + TAU) % TAU), after = cam.at(j + h);
      for (const [side, p] of [['Before', before], ['After', after]] as const) {
        angle(f, p.pressureAngle, w[`pressureAngle${side}_rad`], `${j} ${side} angle`);
        length(f, p.pitchCurveRadius, w[`pitchCurveRadius${side}_m`], `${j} ${side} radius`);
        length(f, p.travelRate, w[`travelRate${side}_m`], `${j} ${side} travel rate`);
      }
    }
  },
  'C04-F35': (f) => {
    const base = f.inputs.base as Bag, degreesProgram = base.program as Bag;
    for (const c of f.expected.cases as { case: string; changesFromPreset: Bag; status: string }[]) {
      const changes = Object.entries(c.changesFromPreset), top: Bag = { ...base }, prog: Bag = { ...degreesProgram };
      for (const [k, v] of changes) {
        if (k.startsWith('prog_')) prog[k.slice(5)] = v;
        else if (v === null) delete top[k];
        else top[k] = v === 'NaN' ? NaN : v;
      }
      top.program = {
        swing: rad(prog.swing as number), riseAngle: rad(prog.rise as number), topDwell: rad(prog.top as number), returnAngle: rad(prog.return as number),
        bottomDwell: rad(prog.bottom as number), riseLaw: prog.riseLaw, returnLaw: prog.returnLaw, camSpeed: SPEED,
      };
      // The reference writes "unsupported code", "code (C02)", or the code of an invalid input.
      const words = c.status.split(' '), unsupported = words[0] === 'unsupported', code = unsupported ? words[1]! : words[0]!;
      const r = model.solve(top as unknown as SwingCamInput);
      expect([r.status, code === 'valid' ? 'valid' : r.diagnostics.map((d) => d.code).join()], c.case).toEqual([code === 'valid' ? 'valid' : unsupported ? 'unsupported' : 'invalid-input', code]);
    }
  },
  'C04-F36': (f) => {
    (f.inputs.cases as Bag[]).forEach((inputs, i) => {
      const w = (f.expected.cases as Bag[])[i]!, data = solved(caseOf(inputs));
      angle(f, data.pressurePeaks[0]!.size, w.largestRise_rad, `${i} rise`);
      angle(f, data.pressurePeaks[1]!.size, w.largestReturn_rad, `${i} return`);
      length(f, data.profileVerdict.leastTravelRate, w.leastTravelRate_m, `${i} travel rate`);
      expect(data.profileVerdict.verdict === 'turns-back').toBe(w.turnsBack);
    });
  },
  'C04-F37': (f) => {
    const cam = camOf(caseOf(f.inputs)), t = f.inputs.camAngle_rad as number, p = cam.at(t), [x, y] = model.toCam(p.pitchPoint, t, -cam.delta);
    length(f, Math.hypot(x - p.rollerCentre[0], y - p.rollerCentre[1]), f.expected.turnedForwardLessRollerCentre_m, 'inversion');
  },
  // A record of the reference scripts' own agreement, not a case the model can run.
  'C04-F38': (f) => expect(f.expected.chapterValuesAgreeing).toBe(306),
};

describe('every fixture of draft/fixtures.json', () => {
  it('uses this model and convention, and each fixture has its check', () => {
    expect([ref.model, ref.conventionId]).toEqual([model.MODEL_ID, model.CONVENTION_ID]);
    expect(fixtures.map((f) => f.id)).toEqual(Object.keys(checks));
  });
  for (const f of fixtures) it(f.id, () => checks[f.id]!(f));
});

const preset = caseOf(byId('C04-F2').inputs);
const codes = (r: { diagnostics: { code: string }[] }) => r.diagnostics.map((d) => d.code);
const refused = (patch: Bag, status: string, ...want: string[]) => {
  const r = model.solve({ ...preset, ...patch } as SwingCamInput);
  expect([r.status, codes(r)]).toEqual([status, want]);
  expect(r.data).toBeUndefined();
  for (const d of r.diagnostics) { expect(d.message.length).toBeGreaterThan(10); expect(d.fields.length).toBeGreaterThan(0); }
};
const program = (patch: Bag) => ({ program: { ...preset.program, ...patch } });

describe('input rules', () => {
  it('rejects missing, unknown and non-numeric input', () => {
    for (const key of ['program', 'pivotDistance', 'armLength', 'baseRadius', 'rollerRadius', 'direction']) refused({ [key]: undefined }, 'invalid-input', 'missing-key');
    refused({ program: 3 }, 'invalid-input', 'missing-key');
    refused(program({ swing: undefined }), 'invalid-input', 'missing-key');
    refused(program({ lift: 0.02 }), 'invalid-input', 'unknown-key');
    refused({ offset: 0 }, 'invalid-input', 'unknown-key');
    for (const v of [NaN, Infinity, '75', null]) refused({ armLength: v }, 'invalid-input', 'not-a-number');
    refused(program({ swing: NaN }), 'invalid-input', 'not-a-number');
    refused({ direction: 'left' }, 'invalid-input', 'unknown-direction');
    for (const raw of [null, 3, []]) expect(codes(model.solve(raw as unknown as SwingCamInput))).toEqual(['missing-key']);
  });
  it('rejects a value outside the model range', () => {
    refused({ pivotDistance: 0.6 }, 'invalid-input', 'pivot-range');
    refused({ armLength: 0.004 }, 'invalid-input', 'arm-range');
    refused({ baseRadius: 0.3 }, 'invalid-input', 'base-range');
    refused({ rollerRadius: 0.2 }, 'invalid-input', 'roller-range');
    refused(program({ swing: rad(61) }), 'invalid-input', 'swing-range');
  });
  it("passes on C02's refusal of a program, naming its fields", () => {
    refused(program({ camSpeed: 0 }), 'invalid-input', 'speed-range');
    expect(model.solve({ ...preset, ...program({ camSpeed: 0 }) } as SwingCamInput).diagnostics[0]!.fields).toEqual(['program.camSpeed']);
  });
  it('refuses a uniform-velocity return as well as a rise', () => refused(program({ returnLaw: 'uniform-velocity' }), 'unsupported', 'velocity-step-with-roller'));
  it('the query takes one turn only', () => {
    for (const t of [-0.001, TAU + 1e-9, NaN]) expect(model.query(preset, t)).toMatchObject({ status: 'unsupported' });
    expect(model.query(preset, TAU).data).toEqual(model.query(preset, 0).data);
  });
  it('a position says what jumps, what is not convex and what is turned back', () => {
    const join = position(preset, rad(180));
    expect(join.atJoin!.before.pitchCurveRadius).not.toBeCloseTo(join.atJoin!.after.pitchCurveRadius!, 3);
    expect(position(preset, rad(1)).atJoin).toBeUndefined();
    const sharp = caseOf(byId('C04-F36').inputs.cases ? (byId('C04-F36').inputs.cases as Bag[])[0]! : {});
    const flat = Array.from({ length: 360 }, (_, d) => position(sharp, rad(d))).find((p) => p.pitchCurveRadius.status !== 'valid')!;
    expect(flat.pitchCurveRadius).toMatchObject({ status: 'unsupported', reason: 'not-convex', valueSI: null });
    const tight = caseOf(byId('C04-F19').inputs);
    expect(position(tight, rad(181)).insideTurnBack).toBe(true);
    expect(position(tight, rad(190)).insideTurnBack).toBe(false);
  });
});

const SMOOTH_LAWS: LawKey[] = ['simple-harmonic', 'uniform-acceleration', 'cycloidal', 'polynomial-345'];
describe('properties (SSOT 5.2)', () => {
  const layouts = ['C04-F2', 'C04-F10', 'C04-F22'].map((id) => caseOf(byId(id).inputs));
  for (const direction of model.DIRECTIONS)
    it(`every law pair on the three layouts, turning ${direction}`, () => {
      for (const layout of layouts)
        for (const [k, riseLaw] of SMOOTH_LAWS.entries()) {
          const input: SwingCamInput = { ...layout, direction, program: { ...layout.program, riseLaw, returnLaw: SMOOTH_LAWS[(k + 1) % SMOOTH_LAWS.length]! } };
          const cam = camOf(input), c = input.pivotDistance, L = input.armLength;
          for (let i = 0; i < 3600; i += 11) {
            const t = rad((i + 0.37) / 10), p = cam.at(t), q = cam.at(t + 1e-6), r = cam.at(t - 1e-6);
            const [x, y] = model.toCam(p.pitchPoint, t, -cam.delta);
            expect(Math.hypot(x - p.rollerCentre[0], y - p.rollerCentre[1])).toBeLessThanOrEqual(1e-12);
            expect(Math.abs(Math.hypot(p.pitchPoint[0] - p.profilePoint[0], p.pitchPoint[1] - p.profilePoint[1]) - input.rollerRadius)).toBeLessThanOrEqual(1e-12);
            expect(Math.abs(p.pressureAngle)).toBeLessThan(Math.PI / 2);
            // The numeric tangent of the pitch curve, seen in the ground axes, and the normal made from it give the pressure angle again.
            const [vx, vy] = model.toCam([(q.pitchPoint[0] - r.pitchPoint[0]) / 2e-6, (q.pitchPoint[1] - r.pitchPoint[1]) / 2e-6], t, -cam.delta);
            expect(Math.hypot(vx, vy)).toBeGreaterThanOrEqual(c * Math.sin(p.armDirection) - 1e-6);
            const n: Vec = [(-cam.delta * vy) / Math.hypot(vx, vy), (cam.delta * vx) / Math.hypot(vx, vy)];
            const a: Vec = [Math.cos(p.armDirection), Math.sin(p.armDirection)];
            expect(Math.abs(Math.atan2(n[0] * a[0] + n[1] * a[1], -n[0] * a[1] + n[1] * a[0]) - p.pressureAngle)).toBeLessThanOrEqual(1e-6);
            // The travel rate is the speed of the touching point along the cam, signed by the pitch curve's direction.
            const tangent = model.toCam(model.pitchTangent(c, L, p.armDirection, p.swingSlope, cam.delta), t, cam.delta);
            const along = ((q.profilePoint[0] - r.profilePoint[0]) * tangent[0] + (q.profilePoint[1] - r.profilePoint[1]) * tangent[1]) / (2e-6 * hypot(tangent));
            expect(Math.abs(along - p.travelRate)).toBeLessThanOrEqual(1e-6);
          }
        }
    });
  it('dwell values are the same in both directions, and zero at the start only for a right triangle', () => {
    for (const layout of layouts) {
      const a = solved(layout), b = solved({ ...layout, direction: 'clockwise' });
      expect(a.dwellPressureAngles).toEqual(b.dwellPressureAngles);
      const square = Math.abs(layout.pivotDistance ** 2 - layout.armLength ** 2 - a.primeRadius ** 2) < 1e-12;
      expect(Math.abs(a.dwellPressureAngles.low) < 1e-9).toBe(square);
    }
  });
  it("the swing is the amplitude times C02's displacement for any lift in C02's range", () => {
    const { swing, ...rest } = preset.program, cam = camOf(preset);
    for (const lift of [0.001, 0.02, 0.1]) {
      const motion = solveMotion({ lift, ...rest });
      expect(motion.data!.strokePeaks![0]!.velocity / lift).toBeCloseTo(solved(preset).rates[0]!.angularVelocity / swing, 9);
    }
    expect(cam.at(rad(60)).swing).toBeCloseTo(swing / 2, 12);
  });
  it('the verdict is turns-back exactly when the travel rate is negative somewhere, and then the roller is held off', () => {
    for (const returns of [90, 40, 30, 20]) {
      const input: SwingCamInput = { ...preset, program: { ...preset.program, returnAngle: rad(returns), bottomDwell: rad(180 - returns) } };
      const data = solved(input), cam = camOf(input);
      const negative = Array.from({ length: 3600 }, (_, i) => cam.at(rad(i / 10))).some((p) => p.travelRate < -1e-10);
      expect(data.profileVerdict.verdict === 'turns-back', `return ${returns}`).toBe(negative);
      const drop = follower(input);
      const held = Math.max(...Array.from({ length: 81 }, (_, i) => drop(rad(176 + i / 4))));
      expect(held > 1e-7, `return ${returns} held off`).toBe(negative);
    }
  });
  it('no number in a run or a position is anything but finite', () => {
    for (const direction of model.DIRECTIONS) {
      const all = [solved({ ...preset, direction }), ...[0, 1, 2.5, 4, 6].map((t) => model.query({ ...preset, direction }, t).data)];
      expect(JSON.stringify(all, (_, v) => (typeof v === 'number' && !Number.isFinite(v) ? 'bad' : v))).not.toContain('"bad"');
    }
  });
});

describe('the triangle the written problems print', () => {
  const f = ref.fixtures.find((x) => x.id === 'C04-F1')!, cam = camOf(caseOf(f.inputs as unknown as Bag)), { armLength: L, pivotDistance: c } = cam.input;
  it('the two legs give the pressure angle of a wait, and of a moving arm with the swing slope taken off', () => {
    for (const deg of [0, 60, 150, 210]) {
      const p = cam.at((deg * Math.PI) / 180), [along, across] = model.pressureLegs(c, L, p.armDirection);
      expect(Math.atan2(along - L * p.swingSlope, across), String(deg)).toBeCloseTo(p.pressureAngle, 12);
    }
  });
  it('the angle at the roller is the angle between the arm and the line to the cam centre', () => {
    for (const deg of [0, 30, 90, 200]) {
      const p = cam.at((deg * Math.PI) / 180), [x, y] = p.rollerCentre, toPivot = [-c - x, -y] as const;
      const between = Math.acos((toPivot[0] * -x + toPivot[1] * -y) / (Math.hypot(...toPivot) * Math.hypot(x, y)));
      expect(model.angleAtRoller(c, L, p.radius), String(deg)).toBeCloseTo(between, 9);
    }
  });
});

// The learner's own construction: the roller offset applied to the placed points alone. Twelve exact points must bring back the model's cam.
describe('the cam from points placed on the pivot stations', () => {
  const first = () => caseOf(ref.fixtures.find((x) => x.id === 'C04-F1')!.inputs as unknown as Bag);
  const marksOf = (cam: SwingCam) => Array.from({ length: 12 }, (_, i) => cam.at((i * Math.PI) / 6).pitchPoint);
  it.each(['counter-clockwise', 'clockwise'] as const)('is within 1.5 mm of the model’s cam, turning %s', (direction) => {
    const input = { ...first(), direction }, cam = camOf(input), outline = Array.from({ length: 3600 }, (_, i) => cam.at((i * Math.PI) / 1800).profilePoint);
    const drawn = model.camFromPoints(marksOf(cam), input.rollerRadius);
    expect(drawn.length).toBeGreaterThan(100);
    const worst = Math.max(...drawn.map(([x, y]) => Math.min(...outline.map(([a, b]) => Math.hypot(x - a, y - b)))));
    expect(worst).toBeLessThan(0.0015);
  });
  it('draws nothing from fewer than three points', () => { expect(model.camFromPoints(marksOf(camOf(first())).slice(0, 2), 0.01)).toEqual([]); });
});

// C05 model against every fixture of draft/fixtures.json (expected numbers from the topic's reference scripts, never from this model), the
// input rules and the properties of topic SSOT 5.2. Where a fixture asks for something that only an owner answers, or a bisection between two
// runs, the test finds it here from the owners' public answers. The drop test is found here from the shape of the cam as cut.
import { describe, expect, it, vi } from 'vitest';
import fixtureFile from '../draft/fixtures.json';
import * as model from '../model';
import type { DesignData, DesignInput, DesignPosition, SearchResult } from '../model';
import * as translating from '../../C03-translating-cam-profiles/model';
import type { Cam, CamInput, CamPosition } from '../../C03-translating-cam-profiles/model';
import * as swinging from '../../C04-oscillating-roller-cam/model';
import type { SwingCamInput } from '../../C04-oscillating-roller-cam/model';
import type { LawKey } from '../../C02-follower-motion-laws/model';

type Bag = Record<string, unknown>;
type Fixture = { id: string; title: string; inputs: Bag; expected: Bag; tolerance: Record<string, number | string> };
// Several tests here search or sweep a whole cycle and take seconds; under a loaded machine the default 5 s limit is too short.
vi.setConfig({ testTimeout: 30_000 });

const fixtures = fixtureFile.fixtures as unknown as Fixture[];
const byId = (id: string) => fixtures.find((f) => f.id === id)!;

const rad = (deg: number) => (deg * Math.PI) / 180;
const deg = (angle: number) => (angle * 180) / Math.PI;
const LAW: Record<string, LawKey> = { UV: 'uniform-velocity', SHM: 'simple-harmonic', PAR: 'uniform-acceleration', CYC: 'cycloidal', P345: 'polynomial-345' };

const within = (f: Fixture, got: unknown, want: unknown, atol: number, what: string) => {
  expect(typeof got, `${f.id} ${what}`).toBe('number');
  expect(typeof want, `${f.id} ${what}`).toBe('number');
  const tol = Math.max(Number(f.tolerance.rtol ?? 0) * Math.abs(want as number), atol);
  expect(Math.abs((got as number) - (want as number)), `${f.id} ${what}: ${got as number} against ${want as number}`).toBeLessThanOrEqual(tol);
};
const length = (f: Fixture, got: unknown, want: unknown, what: string) => within(f, got, want, Number(f.tolerance.atolLength_m ?? 7e-11), what);
const angle = (f: Fixture, got: unknown, want: unknown, what: string) => within(f, got, want, Number(f.tolerance.atolAngle_rad ?? 1e-9), what);
const value = (f: Fixture, got: unknown, want: unknown, what: string) => within(f, got, want, 1e-9, what);

/** A sliding follower's cam from a fixture's inputs. The cam speed changes no length or angle; 200 rev/min where none is given. */
function slide(i: Bag, patch: Partial<CamInput> = {}, program: Partial<CamInput['program']> = {}): CamInput {
  const flat = i.follower === 'flat-face';
  return {
    program: {
      lift: i.lift_m as number, riseAngle: i.rise_rad as number, topDwell: i.topDwell_rad as number, returnAngle: i.return_rad as number,
      bottomDwell: i.bottomDwell_rad as number, riseLaw: LAW[i.riseLaw as string]!, returnLaw: LAW[i.returnLaw as string]!, camSpeed: rad(1200), ...program,
    },
    follower: flat ? 'flat-face' : 'roller',
    baseRadius: i.baseRadius_m as number, offset: i.offset_m as number,
    ...(flat ? {} : { rollerRadius: i.rollerRadius_m as number }),
    ...patch,
  };
}
const BRIEF_INPUTS = byId('C05-F1').inputs;
const brief = (patch: Partial<CamInput> = {}, program: Partial<CamInput['program']> = {}) => slide(BRIEF_INPUTS, patch, program);
/** A program with other rise and return angles: the bottom dwell takes up the difference. */
const spans = (rise: number, top: number, back: number) => ({ riseAngle: rise, topDwell: top, returnAngle: back, bottomDwell: 2 * Math.PI - rise - top - back });

const design = (cam: CamInput, patch: Partial<Pick<DesignInput, 'limit' | 'change' | 'searchFrom' | 'searchTo'>> = {}): DesignInput =>
  ({ camModel: 'c03-translating-cam', cam, limit: rad(30), change: 'base-radius', ...patch });
const solved = (input: DesignInput): DesignData => {
  const run = model.solve(input);
  expect(run.status === 'valid' ? [] : run.diagnostics).toEqual([]);
  expect(run.status).toBe('valid');
  return run.data as DesignData;
};
/** A judgement without a search: the law comparison. */
const judged = (cam: CamInput, limit = rad(30)) => solved(design(cam, { change: 'law', limit }));
const at = (cam: CamInput, theta: number): CamPosition => (model.query(design(cam), theta).data as DesignPosition).cam as CamPosition;
const camOf = (input: CamInput): Cam => {
  const made = translating.prepare(input);
  expect(made.ok).toBe(true);
  return (made as { ok: true; cam: Cam }).cam;
};
const stroke = <T extends { stroke: string }>(rows: readonly T[], name: 'rise' | 'return') => rows.find((r) => r.stroke === name)!;
const peakSizes = (input: CamInput) => {
  const peaks = translating.pressurePeaks(camOf(input));
  return { rise: stroke(peaks, 'rise').size, return: stroke(peaks, 'return').size };
};
const bisect = (test: (x: number) => boolean, lo: number, hi: number) => {
  const start = test(lo);
  for (let i = 0; i < 90; i++) { const mid = (lo + hi) / 2; if (test(mid) === start) lo = mid; else hi = mid; }
  return (lo + hi) / 2;
};

function search(f: Fixture, got: SearchResult, want: Bag) {
  expect(got.state, f.id).toBe(want.state);
  if (want.value_m === null) expect(got.value, f.id).toBeNull();
  else length(f, got.value, want.value_m, 'search value');
}

/** The swinging follower of C05-P007, with simple harmonic strokes. */
function swing(i: Bag, patch: { returnAngle: number; baseRadius: number; pivotDistance: number }): SwingCamInput {
  return {
    program: {
      swing: i.swing_rad as number, ...spans(i.rise_rad as number, i.topDwell_rad as number, patch.returnAngle),
      riseLaw: 'simple-harmonic', returnLaw: 'simple-harmonic', camSpeed: rad(1200),
    },
    pivotDistance: patch.pivotDistance, armLength: i.armLength_m as number, baseRadius: patch.baseRadius, rollerRadius: i.rollerRadius_m as number,
    direction: 'counter-clockwise',
  };
}
const swingDesign = (cam: SwingCamInput, limit = rad(30)): DesignInput => ({ camModel: 'c04-swinging-roller-cam', cam, limit, change: 'law' });

/**
 * How far a roller on a translating follower sits below its intended place on the cam as cut. A cutter the size of the roller, run round the
 * pitch curve, takes off the small loop of an undercut profile and leaves a corner where the two sides of the curve cross. Away from the loop
 * the cam is as intended. Inside it the roller rests on the corner.
 */
function cutCam(input: CamInput) {
  const cam = camOf(input), [from, to] = translating.profileVerdict(cam).turnBackIntervals[0] ?? [0, 0];
  if (to <= from) return { below: () => 0, corner: null };
  // The two cam angles whose profile points coincide: Newton's method from just outside the turn-back.
  const point = (t: number) => cam.at(t).profilePoint;
  let a = from - (to - from), b = to + (to - from);
  for (let i = 0; i < 60; i++) {
    const h = 1e-7, p = point(a), q = point(b), pa = point(a + h), qb = point(b + h);
    const fx = p[0] - q[0], fy = p[1] - q[1];
    const j = [(pa[0] - p[0]) / h, -(qb[0] - q[0]) / h, (pa[1] - p[1]) / h, -(qb[1] - q[1]) / h] as const;
    const det = j[0] * j[3] - j[1] * j[2];
    a -= (fx * j[3] - j[1] * fy) / det;
    b -= (j[0] * fy - fx * j[2]) / det;
  }
  const corner = point(a), e = input.offset, Rr = input.rollerRadius!;
  return {
    corner: { from: a, to: b, gap: Math.hypot(point(a)[0] - point(b)[0], point(a)[1] - point(b)[1]) },
    below: (theta: number) => {
      if (theta <= a || theta >= b) return 0;
      const [x, y] = translating.toGround(corner, theta);
      return Math.max(0, cam.startHeight + cam.at(theta).s - (y + Math.sqrt(Rr * Rr - (x - e) ** 2)));
    },
  };
}

const CHECKS: Record<string, (f: Fixture) => void> = {
  'C05-F0': (f) => {
    const R = f.inputs.pitchCircleRadius_m as number, Rr = f.inputs.rollerRadius_m as number, kappa = model.pitchCurvature(R, 0, 0, 0, 0);
    value(f, kappa, f.expected.pitchCurvature_per_m, 'curvature');
    length(f, model.camRadius(R, Rr), f.expected.camRadius_m, 'cam radius');
    value(f, model.camCurvature(kappa, Rr), f.expected.camCurvature_per_m, 'cam curvature');
  },
  'C05-F1': (f) => {
    for (const want of f.expected.stations as Bag[]) {
      const p = at(slide(f.inputs), want.camAngle_rad as number), what = `at ${deg(want.camAngle_rad as number).toFixed(0)}`;
      length(f, p.s.valueSI, want.displacement_m, what);
      length(f, p.slope.valueSI, want.slope_m_per_rad, what);
      length(f, p.pitchRadius.valueSI, want.radius_m, what);
      angle(f, p.pressureAngle.valueSI, want.pressureAngle_rad, what);
      length(f, p.pitchCurveRadius!.valueSI, want.pitchCurveRadius_m, what);
    }
  },
  'C05-F2': (f) => {
    const rows = judged(slide(f.inputs)).limitCheck, peaks = f.expected.peaks as Record<'rise' | 'return', Bag>;
    for (const name of ['rise', 'return'] as const) {
      angle(f, stroke(rows, name).size, peaks[name].pressureAngle_rad, name);
      within(f, stroke(rows, name).camAngle, peaks[name].camAngle_rad, 1e-6, `${name} where`);
    }
    expect(stroke(rows, 'rise').meets).toBe(f.expected.riseMeetsLimit);
    expect(stroke(rows, 'return').meets).toBe(f.expected.returnMeetsLimit);
    expect(stroke(rows, 'return').signed).toBeLessThan(0);
  },
  'C05-F3': (f) => {
    const cam = slide(f.inputs), c = judged(cam).curvature, least = c.leastPitchCurveRadius!;
    length(f, least.radius, f.expected.leastPitchCurveRadius_m, 'radius');
    angle(f, least.camAngle, f.expected.camAngle_rad, 'where');
    length(f, least.camRadiusThere, f.expected.camRadiusThere_m, 'cam radius');
    length(f, c.leastTravelRate, f.expected.leastTravelRate_m, 'travel rate');
    expect(c.verdict).toBe(f.expected.verdict);
    // The most negative curvature is just before the return ends.
    const end = at(cam, rad(240)).atJoin!.before, d = camOf(cam).startHeight;
    value(f, model.pitchCurvature(d, 0, end.s, end.slope, end.slope2), f.expected.leastCurvature_per_m, 'least curvature');
  },
  'C05-F4': (f) => {
    const rows = solved(design(slide(f.inputs))).sweep!;
    for (const want of f.expected.sweep as Bag[]) {
      const row = rows.find((r) => Math.abs(r.value - (want.baseRadius_m as number)) < 1e-12)!;
      angle(f, row.rise, want.rise_rad, 'rise');
      angle(f, row.return, want.return_rad, 'return');
    }
  },
  'C05-F5': (f) => {
    const got = solved(design(slide(f.inputs), { searchFrom: f.inputs.searchFrom_m as number, searchTo: f.inputs.searchTo_m as number })).search!.forLimit!;
    search(f, got, f.expected);
    expect([got.leastWhole, got.gridPoints, got.crossings]).toEqual([f.expected.leastWholeMillimetre, f.expected.gridPoints, f.expected.crossings]);
  },
  'C05-F6': (f) => {
    const data = solved(design(slide(f.inputs), { change: 'offset' }));
    length(f, data.search!.forLimit!.value, f.expected.offset_m, 'offset');
    expect(data.search!.side).toBe(-1);
    angle(f, data.costs!.rise, f.expected.riseThen_rad, 'rise then');
    const equal = f.expected.equalStrokes as Bag;
    const e = bisect((x) => { const p = peakSizes(slide(f.inputs, { offset: x })); return p.rise > p.return; }, -0.015, 0);
    length(f, e, equal.offset_m, 'equal offset');
    angle(f, peakSizes(slide(f.inputs, { offset: e })).rise, equal.pressureAngle_rad, 'equal angle');
    const own = model.equalStrokesOffset(slide(f.inputs))!;
    length(f, own.offset, equal.offset_m, 'equal offset of the model');
    angle(f, own.pressureAngle, equal.pressureAngle_rad, 'equal angle of the model');
    for (const want of f.expected.sweep as Bag[]) {
      const row = data.sweep!.find((r) => Math.abs(r.value - (want.offset_m as number)) < 1e-12)!;
      angle(f, row.rise, want.rise_rad, 'rise');
      angle(f, row.return, want.return_rad, 'return');
    }
  },
  'C05-F7': (f) => {
    const data = solved(design(slide(f.inputs), { change: 'stroke-angle' }));
    expect(data.search!.stroke).toBe('return');
    angle(f, data.search!.forLimit!.value, f.expected.returnAngle_rad, 'return angle');
    angle(f, data.costs!.bottomDwell, f.expected.bottomDwell_rad, 'bottom dwell');
  },
  'C05-F8': (f) => {
    const rows = judged(slide(f.inputs)).laws!;
    for (const want of f.expected.byLaw as Bag[]) {
      const row = rows.find((r) => r.law === LAW[want.returnLaw as string])!;
      angle(f, stroke(row.strokes!, 'return').pressureAngle, want.largestReturn_rad, `${row.law} angle`);
      length(f, row.leastPitchCurveRadius, want.leastPitchCurveRadius_m, `${row.law} radius`);
    }
    expect(rows.find((r) => r.law === 'uniform-velocity')!.refused).toBe('velocity-step-needs-knife-edge');
  },
  'C05-F9': (f) => {
    const data = solved(design(slide(f.inputs), { change: 'roller-radius' }));
    for (const want of f.expected.sweep as Bag[]) {
      const row = data.sweep!.find((r) => Math.abs(r.value - (want.rollerRadius_m as number)) < 1e-12)!;
      angle(f, row.return, want.largestReturn_rad, 'return');
      length(f, row.leastPitchCurveRadius, want.leastPitchCurveRadius_m, 'radius');
      length(f, row.camRadiusThere, want.camRadiusThere_m, 'cam radius');
    }
    expect(data.search!.forLimit!.state).toBe(f.expected.state);
    length(f, data.search!.forLimit!.value, f.expected.leastRollerRadius_m, 'roller');
    length(f, data.costs!.camRadiusThere, f.expected.camRadiusThere_m, 'cam radius left');
  },
  'C05-F10': (f) => {
    const rows = solved(design(slide(f.inputs), { change: 'stroke-angle' })).sweep!;
    for (const want of f.expected.sweep as Bag[]) {
      const row = rows.find((r) => Math.abs(r.value - (want.returnAngle_rad as number)) < 1e-9)!;
      length(f, row.leastPitchCurveRadius, want.leastPitchCurveRadius_m, 'radius');
      length(f, row.camRadiusThere, want.camRadiusThere_m, 'cam radius');
      expect(row.verdict).toBe(want.verdict);
    }
  },
  'C05-F11': (f) => {
    const cam = (back: number) => slide(f.inputs, {}, spans(rad(120), rad(60), back));
    const pointed = bisect((b) => translating.leastPitchCurveRadius(camOf(cam(b))).radius > 0.01, rad(30), rad(60));
    angle(f, pointed, f.expected.pointedReturnAngle_rad, 'pointed');
    expect(judged(cam(f.expected.pointedReturnAngle_rad as number)).curvature.verdict).toBe(f.expected.verdict);
    angle(f, model.pointedStrokeAngle(cam(rad(60)), 'return'), f.expected.pointedReturnAngle_rad, 'pointed, by the model');
    expect(model.pointedStrokeAngle(cam(rad(30)), 'return')).toBeNull();
  },
  'C05-F12': (f) => {
    const r = f.inputs.primeRadiusPlusLift_m as number;
    for (const want of f.expected.rows as Bag[]) {
      const start = at(brief({}, spans(rad(120), rad(60), want.returnAngle_rad as number)), rad(180)).atJoin!.after;
      length(f, start.slope2, want.secondDerivative_m_per_rad2, 's2');
      length(f, model.noseRadius(r, start.slope2), want.noseRadius_m, 'nose radius');
      length(f, start.pitchCurveRadius, want.noseRadius_m, 'the owner agrees');
    }
  },
  'C05-F13': (f) => {
    const rows = solved(design(slide(f.inputs), { change: 'roller-radius' })).sweep!;
    for (const want of f.expected.rows as Bag[]) {
      const row = rows.find((r) => Math.abs(r.value - (want.rollerRadius_m as number)) < 1e-12)!;
      length(f, row.leastPitchCurveRadius, want.leastPitchCurveRadius_m, 'radius');
      length(f, row.camRadiusThere, want.camRadiusThere_m, 'cam radius');
    }
  },
  'C05-F14': (f) => {
    const data = solved(design(slide(f.inputs))), face = data.curvature.flatFace!, [from, to] = data.curvature.turnBackIntervals[0]!;
    length(f, face.faceRight, f.expected.faceRight_m, 'right');
    length(f, face.faceLeft, f.expected.faceLeft_m, 'left');
    length(f, face.faceWidth, f.expected.faceWidthAtLeast_m, 'width');
    length(f, face.leastRadius, f.expected.leastRbPlusSPlusS2_m, 'least');
    angle(f, face.leastRadiusAt, f.expected.camAngle_rad, 'where');
    length(f, face.baseRadiusMustExceed, f.expected.baseRadiusMustExceed_m, 'base');
    angle(f, from, f.expected.negativeFrom_rad, 'from');
    angle(f, to, f.expected.negativeTo_rad, 'to');
    expect(data.search).toBeUndefined();
    expect(data.limitCheck).toEqual([]);
  },
  'C05-F15': (f) => {
    const face = solved(design(slide(f.inputs))).curvature.flatFace!;
    length(f, face.leastRadius, f.expected.leastRbPlusSPlusS2_m, 'least');
    length(f, face.baseRadiusMustExceed, f.expected.baseRadiusMustExceed_m, 'base');
    length(f, face.faceWidth, f.expected.faceWidthAtLeast_m, 'width');
  },
  'C05-F16': (f) => {
    const omega = (f.inputs.rise_rad as number) / (f.inputs.strokeTime_s as number);
    const cam = slide(f.inputs, {}, { camSpeed: omega }), rows = judged(cam).laws!;
    for (const want of f.expected.byLaw as Bag[]) {
      const law = LAW[want.law as string]!, row = rows.find((r) => r.law === law)!, rise = stroke(row.strokes!, 'rise');
      value(f, rise.velocity, want.peakVelocity_m_per_s, `${law} v`);
      value(f, rise.acceleration, want.peakAcceleration_m_per_s2, `${law} a`);
      value(f, rise.jerk, want.peakFiniteJerk_m_per_s3, `${law} j`);
      value(f, Math.abs(row.stepsInAcceleration!.find((s) => s.angle === 0)!.step), want.stepInAcceleration_m_per_s2, `${law} step`);
      angle(f, rise.pressureAngle, want.largestRise_rad, `${law} angle`);
      length(f, row.leastPitchCurveRadius, want.leastPitchCurveRadius_m, `${law} radius`);
      // The radius on the rise alone, read from C03 at many angles of the rise.
      const owner = camOf({ ...cam, program: { ...cam.program, riseLaw: law, returnLaw: law } }), top = cam.program.riseAngle;
      const onRise = Math.min(...Array.from({ length: 12001 }, (_, i) => owner.at((i / 12000) * top, i === 12000 ? 'before' : 'after').pitchCurveRadius ?? Infinity));
      within(f, onRise, want.leastPitchCurveRadiusOnRise_m, 1e-9, `${law} radius on the rise`);
      length(f, rise.leastPitchCurveRadius, want.leastPitchCurveRadiusOnRise_m, `${law} radius on the rise, by the model`);
    }
  },
  'C05-F17': (f) => {
    const stroke80 = f.inputs.strokeAngle_rad as number, omega = f.inputs.camSpeed_rad_per_s as number;
    const cam = brief({}, { lift: f.inputs.lift_m as number, camSpeed: omega, ...spans(stroke80, rad(60), stroke80) }), rows = judged(cam).laws!;
    within(f, stroke80 / omega, f.expected.strokeTime_s, 0, 'stroke time');
    for (const want of f.expected.byLaw as Bag[]) {
      const row = rows.find((r) => r.law === LAW[want.law as string])!, rise = stroke(row.strokes!, 'rise');
      value(f, rise.velocity, want.peakVelocity_m_per_s, `${row.law} v`);
      value(f, rise.acceleration, want.peakAcceleration_m_per_s2, `${row.law} a`);
      value(f, rise.jerk, want.peakFiniteJerk_m_per_s3, `${row.law} j`);
      value(f, Math.abs(row.stepsInAcceleration!.find((s) => s.angle === 0)!.step), want.stepInAcceleration_m_per_s2, `${row.law} step`);
    }
  },
  'C05-F18': (f) => {
    const data = solved(design(slide(f.inputs), { limit: f.inputs.limit_rad as number })), found = data.search!.forLimit!;
    angle(f, stroke(data.limitCheck, 'rise').size, f.expected.rise_rad, 'rise');
    angle(f, stroke(data.limitCheck, 'rise').camAngle, f.expected.riseCamAngle_rad, 'rise where');
    angle(f, stroke(data.limitCheck, 'return').size, f.expected.return_rad, 'return');
    length(f, found.value, f.expected.leastBaseRadius_m, 'base');
    expect(found.leastWhole).toBe(f.expected.leastWholeMillimetre);
    angle(f, peakSizes(slide(f.inputs, { baseRadius: found.leastWhole! / 1000 })).return, f.expected.returnAtThatBase_rad, 'return at that base');
    length(f, data.curvature.leastPitchCurveRadius!.radius, f.expected.leastPitchCurveRadius_m, 'radius');
    angle(f, data.curvature.leastPitchCurveRadius!.camAngle, f.expected.camAngle_rad, 'radius where');
    expect(data.curvature.verdict).toBe(f.expected.verdict);
  },
  'C05-F19': (f) => {
    const cam = slide(f.inputs), data = solved(design(cam)), base = f.expected.atBase30 as Bag;
    length(f, data.curvature.leastPitchCurveRadius!.radius, base.leastPitchCurveRadius_m, 'radius');
    angle(f, stroke(data.limitCheck, 'return').size, base.largestReturn_rad, 'return');
    expect(data.curvature.verdict).toBe(base.verdict);
    const start = at(cam, rad(180)).atJoin!.after, lift = cam.program.lift, Rr = cam.rollerRadius!;
    length(f, model.pointedNoseReach(Rr, start.slope2) - lift - Rr, f.expected.noseQuadraticBase_m, 'nose quadratic');
    length(f, data.search!.noUndercut!.value, f.expected.leastBaseNoUndercut_m, 'no undercut');
    length(f, data.search!.forLimit!.value, f.expected.leastBaseForLimit_m, 'limit');
    expect(data.search!.combined).toMatchObject({ leastWhole: f.expected.leastWholeMillimetre, governs: 'limit' });
    for (const want of f.expected.sweep as Bag[]) expect(judged(slide(f.inputs, { baseRadius: want.baseRadius_m as number })).curvature.verdict).toBe(want.verdict);
  },
  'C05-F20': (f) => {
    const cam = slide(f.inputs), drop = cutCam(cam), atol = Number(f.tolerance.atolDropTest_m);
    expect(drop.corner!.gap).toBeLessThan(1e-12);
    for (const want of f.expected.atBase30 as Bag[]) within(f, drop.below(want.camAngle_rad as number), want.below_m, atol, 'below');
    const largest = Math.max(...Array.from({ length: 4001 }, (_, i) => drop.below(drop.corner!.from + (i / 4000) * (drop.corner!.to - drop.corner!.from))));
    within(f, largest, f.expected.largestBelow_m, atol, 'largest');
    const least = solved(design(cam)).search!.noUndercut!.value!;
    within(f, cutCam(slide(f.inputs, { baseRadius: least })).below(rad(181)), f.expected.belowAtLeastBase_m, atol, 'at the least base');
  },
  'C05-F21': (f) => {
    const data = solved(design(slide(f.inputs), { limit: f.inputs.limit_rad as number })), as28 = f.expected.atBase28 as Bag;
    angle(f, stroke(data.limitCheck, 'return').size, as28.return_rad, 'return');
    angle(f, stroke(data.limitCheck, 'return').camAngle, as28.returnCamAngle_rad, 'return where');
    length(f, data.curvature.leastPitchCurveRadius!.radius, as28.leastPitchCurveRadius_m, 'radius');
    angle(f, data.curvature.leastPitchCurveRadius!.camAngle, as28.camAngle_rad, 'radius where');
    expect(data.curvature.verdict).toBe(as28.verdict);
    length(f, data.search!.noUndercut!.value, f.expected.leastBaseNoUndercut_m, 'no undercut');
    length(f, data.search!.forLimit!.value, f.expected.leastBaseForLimit_m, 'limit');
    expect(data.search!.combined!.leastWhole).toBe(f.expected.leastWholeMillimetre);
    const then = peakSizes(slide(f.inputs, { baseRadius: data.search!.combined!.leastWhole / 1000 })), want = f.expected.atWhole as Bag;
    angle(f, then.rise, want.rise_rad, 'rise then');
    angle(f, then.return, want.return_rad, 'return then');
  },
  'C05-F22': (f) => {
    for (const want of f.expected.cases as Bag[]) {
      const data = solved(swingDesign(swing(f.inputs, { returnAngle: want.returnAngle_rad as number, baseRadius: want.baseRadius_m as number, pivotDistance: want.pivotDistance_m as number })));
      angle(f, stroke(data.limitCheck, 'rise').size, want.largestRise_rad, 'rise');
      angle(f, stroke(data.limitCheck, 'return').size, want.largestReturn_rad, 'return');
      within(f, stroke(data.limitCheck, 'return').camAngle, want.returnCamAngle_rad, 1e-6, 'return where');
      length(f, data.curvature.leastPitchCurveRadius!.radius, want.leastPitchCurveRadius_m, 'radius');
    }
  },
  'C05-F23': (f) => {
    const back = (baseRadius: number) => {
      const run = swinging.solve(swing(f.inputs, { returnAngle: f.inputs.return_rad as number, baseRadius, pivotDistance: f.inputs.pivotDistance_m as number }));
      return stroke(run.data!.pressurePeaks!, 'return').size;
    };
    for (const want of f.expected.sweep as Bag[]) within(f, back(want.baseRadius_m as number), want.largestReturn_rad, Number(f.tolerance.atol), 'return');
    const sizes = Array.from({ length: 46 }, (_, i) => back((15 + i) / 1000));
    const turns = sizes.slice(2).filter((s, i) => (s - sizes[i + 1]!) * (sizes[i + 1]! - sizes[i]!) < 0).length;
    expect(turns).toBe(f.expected.changesOfDirection);
    expect((15 + sizes.indexOf(Math.min(...sizes))) / 1000).toBe(f.expected.leastAtBaseRadius_m);
  },
  'C05-F24': (f) => {
    const offset = brief({ offset: 0.005 }), line = solved(design(brief())).search!, off = solved(design(offset)).search!;
    const rules = [
      line.forLimit!, line.noUndercut!, off.forLimit!, off.noUndercut!,
      solved(design(brief(), { change: 'roller-radius' })).search!.forLimit!,
      solved(design(brief(), { change: 'stroke-angle' })).search!.forLimit!,
    ];
    const against = rules.reduce((n, r) => n + r.grid.filter((g, i) => i > 0 && g.margin < r.grid[i - 1]!.margin - 1e-9).length, 0);
    expect(against).toBe(f.expected.stepsAgainstExpectedDirection);
  },
  'C05-F25': (f) => {
    const i = f.inputs, check = (cam: CamInput, want: Bag) => {
      const rows = judged(cam).limitCheck;
      angle(f, stroke(rows, 'rise').size, want.rise_rad, 'rise');
      angle(f, stroke(rows, 'return').size, want.return_rad, 'return');
      return rows.every((r) => r.meets);
    };
    check(slide(i), f.expected.asGiven as Bag);
    const changes: Record<string, CamInput> = {
      'line 4 mm right': slide(i, { offset: 0.004 }),
      'rise over 100 deg': slide(i, {}, spans(rad(100), i.topDwell_rad as number, i.return_rad as number)),
      'cycloidal rise': slide(i, {}, { riseLaw: 'cycloidal' }),
    };
    const meeting = (f.expected.changes as Bag[]).filter((w) => check(changes[w.change as string]!, w)).map((w) => w.change);
    expect(meeting).toEqual([f.expected.answer]);
  },
  'C05-F26': (f) => {
    const rows = judged(slide(f.inputs, { offset: -0.003 })).limitCheck, want = f.expected.offset3Left as Bag;
    angle(f, stroke(rows, 'rise').size, want.rise_rad, 'rise');
    angle(f, stroke(rows, 'return').size, want.return_rad, 'return');
  },
  'C05-F27': (f) => {
    const Rb = f.inputs.baseRadius_m as number, Rr = f.inputs.rollerRadius_m as number, lift = f.inputs.lift_m as number;
    const cam = brief({ baseRadius: Rb, rollerRadius: Rr }, { lift, ...spans(rad(120), rad(60), f.inputs.returnAngle_rad as number) });
    const start = at(cam, rad(180)).atJoin!.after, rho = model.noseRadius(Rb + Rr + lift, start.slope2);
    length(f, start.slope2, f.expected.secondDerivativeAtTip_m_per_rad2, 's2');
    length(f, rho, f.expected.noseRadius_m, 'nose radius');
    length(f, start.pitchCurveRadius, f.expected.noseRadius_m, 'the owner agrees');
    length(f, model.camRadius(rho, Rr), f.expected.camRadiusThere_m, 'cam radius');
  },
  'C05-F28': (f) => {
    const face = solved(design(slide(f.inputs))).curvature.flatFace!;
    length(f, face.leastRadius - (f.inputs.baseRadius_m as number), f.expected.leastSPlusS2_m, 'least s + s2');
    length(f, face.baseRadiusMustExceed, f.expected.baseRadiusMustExceed_m, 'base');
  },
  'C05-F29': (f) => {
    const found = solved(design(slide(f.inputs), { limit: f.inputs.limit_rad as number })).search!.forLimit!;
    length(f, found.value, f.expected.leastBaseRadius_m, 'base');
    expect(found.leastWhole).toBe(f.expected.leastWholeMillimetre);
  },
  'C05-F30': (f) => {
    const Rr = f.inputs.rollerRadius_m as number, lift = f.inputs.lift_m as number;
    const cam = brief({ rollerRadius: Rr }, { lift, ...spans(rad(120), rad(60), f.inputs.returnAngle_rad as number) });
    const reach = model.pointedNoseReach(Rr, at(cam, rad(180)).atJoin!.after.slope2);
    length(f, reach, f.expected.radiusToTip_m, 'reach');
    length(f, model.pointedBaseRadius(Rr, lift, at(cam, rad(180)).atJoin!.after.slope2), f.expected.leastBaseRadius_m, 'base');
    length(f, solved(design(cam)).search!.noUndercut!.value, f.expected.leastBaseRadius_m, 'the search agrees');
  },
  'C05-F31': (f) => {
    // A knife edge, so that uniform velocity is offered too.
    const laws = f.inputs.laws as string[], knife = brief({}, { camSpeed: 1 });
    const bare: CamInput = { program: knife.program, follower: 'knife-edge', baseRadius: knife.baseRadius, offset: knife.offset };
    const rows = judged(bare).laws!, T = knife.program.riseAngle;
    const coefficients = laws.map((l) => rows.find((r) => r.law === LAW[l])!.stepsInAcceleration!.find((s) => s.angle === 0)!.step / (knife.program.lift / T ** 2));
    (f.expected.accelerationCoefficients as number[]).forEach((want, i) => value(f, coefficients[i], want, laws[i]!));
    expect(laws.filter((_, i) => Math.abs(coefficients[i]!) < 1e-9 && laws[i] !== 'UV')).toEqual(f.expected.noStep);
  },
  'C05-F32': (f) => {
    const span = f.inputs.strokeAngle_rad as number, cam = brief({}, { lift: f.inputs.lift_m as number, camSpeed: f.inputs.camSpeed_rad_per_s as number, ...spans(span, rad(60), span) });
    const rows = judged(cam).laws!, a = (law: LawKey) => stroke(rows.find((r) => r.law === law)!.strokes!, 'rise').acceleration;
    value(f, a('simple-harmonic'), f.expected.simpleHarmonic_m_per_s2, 'SHM');
    value(f, a('cycloidal'), f.expected.cycloidal_m_per_s2, 'CYC');
  },
  'C05-F33': (f) => {
    const preset = design(brief(), { searchFrom: 0.005, searchTo: 0.2 }) as unknown as Bag;
    const rocker = swingDesign(swing(byId('C05-F22').inputs, { returnAngle: rad(60), baseRadius: 0.03, pivotDistance: 0.085 })) as unknown as Bag;
    const noLimit = Object.fromEntries(Object.entries(preset).filter(([k]) => k !== 'limit'));
    const cases: Record<string, Bag> = {
      'preset search': preset,
      'limit 9 deg': { ...preset, limit: rad(9) },
      'limit 61 deg': { ...preset, limit: rad(61) },
      'limit not a number': { ...preset, limit: Number.NaN },
      'unknown change': { ...preset, change: 'bigger' },
      'range out of order': { ...preset, searchFrom: 0.2, searchTo: 0.005 },
      'swinging follower, base-radius search': { ...rocker, change: 'base-radius' },
      'swinging follower, law comparison': rocker,
      'unknown cam model': { ...preset, camModel: 'c09' },
      'extra key': { ...preset, colour: 'red' },
      'no limit': noLimit,
    };
    for (const want of f.expected.cases as Bag[]) {
      const run = model.solve(cases[want.case as string] as unknown as DesignInput);
      if (want.status === 'valid') expect(run.status, want.case as string).toBe('valid');
      else expect([run.status, run.diagnostics[0]?.code], want.case as string).toEqual(['invalid-input', want.status]);
    }
    expect((f.expected.cases as Bag[]).length).toBe(Object.keys(cases).length);
  },
  'C05-F34': (f) => {
    const run = (limit: number, searchFrom: number, searchTo = 0.2, cam = brief()) => solved(design(cam, { limit, searchFrom, searchTo })).search!;
    const chapter = slide(byId('C05-F15').inputs, { follower: 'roller', rollerRadius: 0.01 });
    const got: Record<string, SearchResult> = {
      '30 deg, base 5 to 200 mm': run(rad(30), 0.005).forLimit!,
      '12 deg, base 5 to 200 mm': run(rad(12), 0.005).forLimit!,
      '30 deg, base 40 to 200 mm': run(rad(30), 0.04).forLimit!,
      '10 deg, base 5 to 100 mm': run(rad(10), 0.005, 0.1).forLimit!,
      'chapter cam, no undercutting': run(rad(30), 0.005, 0.2, chapter).noUndercut!,
    };
    const wanted = f.expected.searches as Bag[];
    expect(wanted.map((w) => w.case)).toEqual(Object.keys(got));
    for (const want of wanted) search(f, got[want.case as string]!, want);
  },
  'C05-F35': (f) => {
    const cam = slide(f.inputs), owner = camOf(cam), Rr = cam.rollerRadius!;
    let forms = 0, travel = 0;
    for (let i = 0; i < 3600; i++) {
      const p = owner.at(rad(i / 10)), kappa = model.pitchCurvature(owner.startHeight, cam.offset, p.s, p.slope, p.slope2);
      const size = Math.hypot(owner.startHeight + p.s, p.slope - cam.offset);
      forms = Math.max(forms, Math.abs(kappa - (1 - p.pressureAngleRate) / size) / Math.max(1, Math.abs(kappa)));
      if (p.pitchCurveRadius !== null) travel = Math.max(travel, Math.abs(p.travelRate - (1 - p.pressureAngleRate) * (p.pitchCurveRadius - Rr)) / Math.abs(p.travelRate));
    }
    expect(forms).toBeLessThanOrEqual(Number(f.tolerance.atol));
    expect(travel).toBeLessThanOrEqual(Number(f.tolerance.atol));
  },
  'C05-F36': (f) => {
    const prime = f.inputs.primeRadius_m as number;
    for (const offset of [-0.01, 0, 0.01]) {
      const small = judged(brief({ rollerRadius: 0.005, baseRadius: prime - 0.005, offset })), large = judged(brief({ rollerRadius: 0.015, baseRadius: prime - 0.015, offset }));
      for (const name of ['rise', 'return'] as const) angle(f, stroke(small.limitCheck, name).size, stroke(large.limitCheck, name).size, `${name} at ${offset}`);
      if (offset !== 0) continue;
      length(f, small.curvature.leastPitchCurveRadius!.radius, f.expected.leastPitchCurveRadius_m, 'radius 5');
      length(f, large.curvature.leastPitchCurveRadius!.radius, f.expected.leastPitchCurveRadius_m, 'radius 15');
      length(f, small.curvature.leastPitchCurveRadius!.camRadiusThere, f.expected.camRadius5_m, 'cam 5');
      length(f, large.curvature.leastPitchCurveRadius!.camRadiusThere, f.expected.camRadius15_m, 'cam 15');
    }
  },
  'C05-F37': (f) => {
    const cam = slide(f.inputs), kappa = (r: unknown) => 1 / (r as number), join = at(cam, rad(180)).atJoin!;
    value(f, kappa(at(cam, rad(300)).pitchCurveRadius!.valueSI), f.expected.lowDwellCurvature_per_m, 'low dwell');
    value(f, kappa(at(cam, rad(150)).pitchCurveRadius!.valueSI), f.expected.topDwellCurvature_per_m, 'top dwell');
    value(f, kappa(join.before.pitchCurveRadius), f.expected.beforeJoin180_per_m, 'before');
    value(f, kappa(join.after.pitchCurveRadius), f.expected.afterJoin180_per_m, 'after');
  },
  // A record of how the reference agrees with itself and with the chapter run: nothing in it is a model output.
  'C05-F38': (f) => {
    expect(f.expected.chapterValuesChecked as number - (f.expected.chapterValuesAgreeing as number)).toBe(1);
  },
  'C05-F39': (f) => {
    const cam = slide(f.inputs), data = solved(design(cam)), face = data.curvature.flatFace!, Rb = cam.baseRadius, [from, to] = data.curvature.turnBackIntervals[0]!;
    length(f, at(cam, rad(90)).atJoin!.before.flatRadius! - Rb, f.expected.sPlusS2AtRiseEnd_m, 'rise end');
    length(f, at(cam, rad(120)).atJoin!.after.flatRadius! - Rb, f.expected.sPlusS2AtReturnStart_m, 'return start');
    length(f, face.leastRadius, f.expected.leastRbPlusSPlusS2_m, 'least');
    angle(f, face.leastRadiusAt, f.expected.camAngle_rad, 'where');
    length(f, face.baseRadiusMustExceed, f.expected.baseRadiusMustExceed_m, 'base');
    angle(f, from, f.expected.negativeFrom_rad, 'from');
    angle(f, to, f.expected.negativeTo_rad, 'to');
    length(f, face.faceRight, f.expected.faceRight_m, 'right');
    length(f, face.faceLeft, f.expected.faceLeft_m, 'left');
  },
};

describe('C05 fixtures', () => {
  it('checks every fixture and no other', () => expect(Object.keys(CHECKS)).toEqual(fixtures.map((f) => f.id)));
  for (const f of fixtures) it(`${f.id} ${f.title}`, () => CHECKS[f.id]!(f), 60_000);
});

describe('C05 input rules', () => {
  const good = () => design(brief()) as unknown as Bag;
  const code = (patch: Bag, without: string[] = []) => {
    const raw = { ...good(), ...patch };
    for (const k of without) delete raw[k];
    const run = model.solve(raw as unknown as DesignInput);
    return [run.status, run.diagnostics[0]?.code];
  };
  it('refuses what it cannot open', () => {
    expect(model.solve(null as unknown as DesignInput).diagnostics[0]?.code).toBe('missing-key');
    expect(code({ extra: 1 })).toEqual(['invalid-input', 'unknown-key']);
    for (const key of ['camModel', 'cam', 'limit', 'change']) expect(code({}, [key])).toEqual(['invalid-input', 'missing-key']);
    expect(code({ camModel: 'other' })).toEqual(['invalid-input', 'unknown-cam-model']);
    expect(code({ change: 'colour' })).toEqual(['invalid-input', 'unknown-change']);
    expect(code({ limit: '30' })).toEqual(['invalid-input', 'not-a-number']);
    expect(code({ searchFrom: Infinity })).toEqual(['invalid-input', 'not-a-number']);
    expect(code({ limit: rad(9.9) })).toEqual(['invalid-input', 'limit-range']);
    expect(code({ searchFrom: 0.05, searchTo: 0.05 })).toEqual(['invalid-input', 'range-order']);
  });
  it('keeps a search inside the range of the cam', () => {
    expect(code({ searchFrom: 0.001 })).toEqual(['invalid-input', 'base-range']);
    expect(code({ change: 'roller-radius', searchTo: 0.2 })).toEqual(['invalid-input', 'roller-range']);
    expect(code({ change: 'offset', searchFrom: -0.001 })).toEqual(['invalid-input', 'offset-range']);
    expect(code({ change: 'stroke-angle', searchTo: rad(350) })).toEqual(['invalid-input', 'rise-range']);
  });
  it("shows an owner's refusal with the owner's code", () => {
    const run = model.solve(design(brief({ baseRadius: 1 })));
    expect([run.status, run.diagnostics[0]?.code, run.diagnostics[0]?.fields]).toEqual(['invalid-input', 'base-range', ['cam.baseRadius']]);
    expect(code({ cam: brief({}, { returnLaw: 'uniform-velocity' }) })).toEqual(['unsupported', 'velocity-step-needs-knife-edge']);
  });
  it('offers no change that the follower does not have', () => {
    const face = slide(byId('C05-F14').inputs);
    for (const change of ['roller-radius', 'offset']) expect(code({ cam: face, change })).toEqual(['invalid-input', 'unknown-change']);
    for (const change of ['base-radius', 'roller-radius', 'offset', 'stroke-angle'])
      expect(model.solve({ ...swingDesign(swing(byId('C05-F22').inputs, { returnAngle: rad(60), baseRadius: 0.03, pivotDistance: 0.085 })), change } as unknown as DesignInput).diagnostics[0]?.code)
        .toBe('search-needs-translating');
  });
});

describe('C05 properties', () => {
  const finite = (x: unknown, where: string): void => {
    if (typeof x === 'number') expect(Number.isFinite(x), where).toBe(true);
    else if (x && typeof x === 'object') for (const [k, v] of Object.entries(x)) finite(v, `${where}.${k}`);
  };
  it('judge is solve without what the change asks for, whatever the change', () => {
    const swing: SwingCamInput = { program: { swing: rad(15), riseAngle: rad(120), topDwell: rad(60), returnAngle: rad(60), bottomDwell: rad(120), riseLaw: 'simple-harmonic', returnLaw: 'simple-harmonic', camSpeed: rad(1200) },
      pivotDistance: 0.085, armLength: 0.075, baseRadius: 0.03, rollerRadius: 0.01, direction: 'counter-clockwise' };
    for (const input of [design(brief(), { change: 'law' }), design(brief({}, spans(rad(90), rad(60), rad(30))), { change: 'law' }), design(slide(byId('C05-F19').inputs), { change: 'law' }), swingDesign(swing)]) {
      const { laws, ...rest } = solved(input), run = model.solve(input), short = model.judge(input);
      expect(laws!.length).toBeGreaterThan(0);
      expect(short.data).toEqual(rest);
      expect(short.diagnostics).toEqual(run.diagnostics);
    }
    const searched = design(brief()), short = model.judge(searched).data as DesignData;
    expect([short.sweep, short.search, short.costs, short.laws]).toEqual([undefined, undefined, undefined, undefined]);
    expect(short.limitCheck).toEqual(solved(searched).limitCheck);
    expect(model.judge(design(brief({ baseRadius: -1 }))).status).toBe(model.solve(design(brief({ baseRadius: -1 }))).status);
  });
  it('a value found meets its rule, the grid point below does not, and the combined value is the larger', () => {
    for (const cam of [brief(), brief({ offset: 0.008 }), slide(byId('C05-F19').inputs), slide(byId('C05-F21').inputs)]) {
      for (const change of ['base-radius', 'roller-radius', 'stroke-angle'] as const) {
        const data = solved(design(cam, { change }));
        finite(data, change);
        const results = [data.search!.forLimit, data.search!.noUndercut].filter((r): r is SearchResult => r?.state === 'found');
        for (const r of results) {
          expect(r.grid.filter((g) => g.x < r.value!).every((g) => g.margin < 0)).toBe(true);
          expect(r.grid.filter((g) => g.x >= r.value!).every((g) => g.margin >= 0)).toBe(true);
          expect(r.leastWhole! - 1).toBeLessThan(change === 'stroke-angle' ? deg(r.value!) : r.value! * 1000);
          expect(r.leastWhole!).toBeGreaterThanOrEqual((change === 'stroke-angle' ? deg(r.value!) : r.value! * 1000) - 1e-6);
        }
        const { forLimit, noUndercut, combined } = data.search!;
        if (combined) expect(combined.value).toBe(Math.max(forLimit!.value!, noUndercut!.value!));
      }
    }
  }, 120_000);
  it("takes the cam's values from its owner unchanged", () => {
    const cam = brief({ offset: -0.004 }), owner = translating.solve(cam).data!, data = judged(cam);
    expect(data.limitCheck.map((r) => [r.stroke, r.size, r.camAngle])).toEqual(owner.pressurePeaks!.map((p) => [p.stroke, p.size, p.camAngle]));
    expect(data.curvature.leastPitchCurveRadius).toEqual(owner.leastPitchCurveRadius);
    expect(data.curvature.verdict).toBe(owner.profileVerdict!.verdict);
    expect(at(cam, rad(200))).toEqual(translating.query(cam, rad(200)).data);
    const rocker = swing(byId('C05-F22').inputs, { returnAngle: rad(60), baseRadius: 0.03, pivotDistance: 0.085 }), from = swinging.solve(rocker).data!;
    expect(solved(swingDesign(rocker)).curvature.leastPitchCurveRadius).toEqual(from.leastPitchCurveRadius);
    expect((model.query(swingDesign(rocker), 3).data as DesignPosition).cam).toEqual(swinging.query(rocker, 3).data);
  });
  it('marks the angles over the limit and refuses an angle outside the turn', () => {
    const over = (t: number) => (model.query(design(brief()), rad(t)).data as DesignPosition).overLimit;
    expect([over(52), over(213), over(0)]).toEqual([false, true, false]);
    expect(model.query(design(brief()), 7).diagnostics[0]?.code).toBe('angle-out-of-range');
    expect(model.query(design(brief({ baseRadius: 1 })), 1).status).toBe('invalid-input');
  });
  it('says what the state is', () => {
    const said = (input: DesignInput) => Object.fromEntries(model.solve(input).diagnostics.map((d) => [d.code, d.message]));
    expect(said(design(brief()))['over-limit']).toBe('The return reaches 31.5°, over the 30° line. Choose one change to bring it under.');
    expect(said(design(brief(), { limit: rad(32) }))['meets-limit']).toBe('Both strokes stay under 32°: the largest is 31.5° on the return.');
    expect(model.solve(design(brief())).diagnostics.find((d) => d.fields[0] === 'search.forLimit')?.message).toBe(
      'The least base circle radius that meets the rule is 32.92 mm; in whole millimetres, 33 mm.');
    expect(said(design(slide(byId('C05-F19').inputs)))['turns-back']).toBe(
      'This cam is undercut. Near 180.0° the pitch curve bends round more tightly (8.57 mm) than the roller (10.00 mm), so the cam the roller needs turns back on itself and cannot be cut.');
    expect(said(design(brief({}, spans(rad(120), rad(60), byId('C05-F11').expected.pointedReturnAngle_rad as number))))['sharp-point']).toMatch(/^The cam comes to a point at 180\.0°/);
    expect(said(design(brief(), { searchFrom: 0.04, searchTo: 0.2 }))['already-meets']).toBe('The cam already meets the rule at 40.00 mm.');
    expect(said(design(brief(), { limit: rad(10), searchTo: 0.04 }))['not-in-range']).toBe('No base circle radius up to 40.00 mm meets the rule. Try another change.');
    expect(said(design(slide(byId('C05-F14').inputs)))['turns-back']).toContain('A flat face cannot follow this cam.');
  });
});

describe('the limit', () => {
  it('counts an angle at the limit, to rounding, as meeting it, on either side of the path', () => {
    expect(model.overLimit(rad(30), rad(30))).toBe(false);
    expect(model.overLimit(rad(29.999), rad(30))).toBe(false);
    expect(model.overLimit(-rad(30.001), rad(30))).toBe(true);
  });
});

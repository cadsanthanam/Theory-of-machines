// F08 model against every fixture of draft/fixtures.json (written by the independent reference scripts, read in place), the property
// tests of SSOT 5.2 and the input rules that no fixture covers. Expected numbers never come from the model.
import { describe, expect, it } from 'vitest';
import file from '../draft/fixtures.json';
import * as model from '../model';
import { chainRun } from '../run';
import type { Params, QueryData, RunData } from '../model';
import { createRun } from '../../../src/shared/scientific-run';
import type { Run } from '../../../src/shared/scientific-run';

type Tol = 'exact' | { rtol: number; atol: number };
type Case = { inputs: Record<string, unknown>; query?: { chiRad: number }; expected: Record<string, unknown>; units?: Record<string, string>; tolerance: 'exact' | Record<string, Tol> };
type AnswerRule = { name: string; quantity: string; unit: string; answer: number; expected: number; atol: number; rtol: number; accept: boolean };
type Fixture = { id: string; cases?: Case[]; property?: string; answerRule?: AnswerRule[] } & Partial<Case>;

const fixtures = file.fixtures as unknown as Fixture[];
const casesOf = (f: Fixture): Case[] => f.cases ?? [f as Case];
const TURN = 2 * Math.PI;

/** The model has no solverConfig parameter: it goes into the snapshot. "NaN" stands for a number that JSON cannot hold. */
function runOf(inputs: Record<string, unknown>): Run<Params, RunData> {
  const { solverConfig, ...rest } = inputs;
  const parameters = Object.fromEntries(Object.entries(rest).map(([k, v]) => [k, v === 'NaN' ? NaN : v])) as unknown as Params;
  const input = { ...model.snapshotOf(parameters), solverConfig: (solverConfig ?? {}) as Record<string, unknown> };
  return { runId: 'test', input, result: model.solve(input) };
}
const codes = (r: { diagnostics: { code: string }[] }) => r.diagnostics.map((d) => d.code);

function near(got: unknown, want: unknown, tol: Tol, what: string): void {
  if (Array.isArray(want)) {
    expect(Array.isArray(got), what).toBe(true);
    expect(got, what).toHaveLength(want.length);
    want.forEach((w, i) => near((got as unknown[])[i], w, tol, `${what}[${i}]`));
    return;
  }
  expect(typeof got, what).toBe('number');
  if (tol === 'exact') expect(got, what).toBe(want);
  else expect(Math.abs((got as number) - (want as number)), what).toBeLessThanOrEqual(tol.atol + tol.rtol * Math.abs(want as number));
}

const SPEED_AND_RIPPLE = ['chainSpeedMaxMPerS', 'chainSpeedMinMPerS', 'chainSpeedMeanMPerS', 'rippleShare', 'rippleRateHz', 'strandRiseM', 'drivenSpeedRadS', 'pitchRadiusM'] as const;
const LENGTHS = ['linksChosen', 'chainLengthM', 'centreDistanceForLinksM'] as const;

/** Compares every key of one case's `expected` and returns the keys it compared. A key it does not know fails the test. */
function compare(c: Case, label: string): string[] {
  const done: string[] = [];
  const tolOf = (key: string): Tol => {
    if (c.tolerance === 'exact') return 'exact';
    const t = c.tolerance[key];
    expect(t, `${label}: no tolerance for ${key}`).toBeDefined();
    return t!;
  };

  // Not a model run: a property of equation (1), at tooth counts the model itself refuses (F5).
  if ('equation' in c.inputs) {
    const { pitchM, teeth } = c.inputs as { pitchM: number; teeth: number };
    for (const [key, want] of Object.entries(c.expected)) {
      expect(key).toBe('radiusOverThin');
      near(model.pitchRadiusM(pitchM, teeth) / ((teeth * pitchM) / TURN), want, tolOf(key), `${label} ${key}`);
      done.push(key);
    }
    return done;
  }

  const run = runOf(c.inputs);
  const outcome = c.query ? model.query(run, c.query.chiRad) : run.result;
  const data = (outcome.data ?? {}) as Record<string, unknown>;
  const refused = typeof c.expected.code === 'string';

  for (const [key, want] of Object.entries(c.expected)) {
    const what = `${label} ${key}`;
    if (key === 'status') expect(outcome.status, what).toBe(want);
    else if (key === 'code') expect(codes(outcome), what).toEqual([want]);
    else if (key === 'field') expect(outcome.diagnostics.flatMap((d) => d.fields), what).toEqual([want]);
    else if (key === 'diagnostics') expect(codes(outcome), what).toEqual(want);
    else if (key === 'absent') for (const missing of want as string[]) expect(Object.keys(data), what).not.toContain(missing);
    else if (key === 'validOutputs') {
      expect(want, what).toBe('the speed and ripple outputs stay valid; the length outputs are empty');
      const plain: Record<string, unknown> = { ...c.inputs, lengthMode: 'none' };
      delete plain.centreDistanceM;
      delete plain.links;
      const alone = runOf(plain).result.data as unknown as Record<string, unknown>;
      for (const k of SPEED_AND_RIPPLE) expect(data[k], `${what} ${k}`).toEqual(alone[k]);
      for (const k of LENGTHS) expect(data[k], `${what} ${k}`).toMatchObject({ valueSI: null, status: 'infeasible', reason: outcome.diagnostics[0]!.message });
    } else if (key === 'meanPerUnitSpeed') {
      near((data.chainSpeedMeanMPerS as number) / Math.abs(c.inputs.driverSpeedRadS as number), want, tolOf(key), what);
    } else near(data[key], want, tolOf(key), what);
    done.push(key);
  }
  // The status and codes of a case that names neither diagnostics nor a code must still be clean.
  if (!refused && !('diagnostics' in c.expected) && 'status' in c.expected) expect(codes(outcome), label).toEqual([]);
  if (c.units) for (const key of Object.keys(c.units)) expect(Object.keys(c.expected), `${label}: unit without a value`).toContain(key);
  if (c.tolerance !== 'exact') for (const key of Object.keys(c.tolerance)) expect(Object.keys(c.expected), `${label}: tolerance without a value`).toContain(key);
  return done;
}

describe('every fixture of the draft', () => {
  let casesRun = 0, keysCompared = 0;

  it('is here: 34 fixtures F08-F0 to F08-F33 with 95 cases and 554 expected entries', () => {
    expect(file.modelId).toBe(model.MODEL_ID);
    expect(file.modelVersion).toBe(model.MODEL_VERSION);
    expect(file.conventionId).toBe(model.CONVENTION_ID);
    expect(fixtures.map((f) => f.id)).toEqual(Array.from({ length: 34 }, (_, i) => `F08-F${i}`));
    expect(fixtures.flatMap(casesOf)).toHaveLength(95);
    expect(fixtures.flatMap(casesOf).reduce((n, c) => n + Object.keys(c.expected).length, 0)).toBe(554);
  });

  for (const f of fixtures) it(f.id, () => {
    casesOf(f).forEach((c, i) => {
      const done = compare(c, `${f.id}[${i}]`);
      expect(done).toEqual(Object.keys(c.expected));
      casesRun += 1;
      keysCompared += done.length;
    });
  });

  it('compared all of them', () => {
    expect(casesRun).toBe(95);
    expect(keysCompared).toBe(554);
  });
});

describe('the statements that fixtures add in words', () => {
  const byId = (id: string) => fixtures.find((f) => f.id === id)!;

  it('only F4, F23 and F30 carry a property', () => { expect(fixtures.filter((f) => f.property).map((f) => f.id)).toEqual(['F08-F4', 'F08-F23', 'F08-F30']); });

  it('F4: the ripple share falls strictly as the driver teeth rise', () => {
    const rows = casesOf(byId('F08-F4')).map((c) => ({ z: c.inputs.driverTeeth as number, share: runOf(c.inputs).result.data!.rippleShare! }));
    for (let i = 1; i < rows.length; i++) {
      expect(rows[i]!.z).toBeGreaterThan(rows[i - 1]!.z);
      expect(rows[i]!.share).toBeLessThan(rows[i - 1]!.share);
    }
  });

  it('F23: the clockwise pins are the counter-clockwise pins with y reversed', () => {
    const [ccw, cw] = casesOf(byId('F08-F23')).slice(1).map((c) => model.query(runOf(c.inputs), c.query!.chiRad).data!.pinPositionsM);
    expect(cw).toEqual(ccw!.map(([x, y]) => [x, -y]));
  });

  it('F30: the time average of the chain speed over one tooth is the mean speed', () => {
    const c = casesOf(byId('F08-F30'))[0]!, run = runOf(c.inputs), tooth = TURN / (c.inputs.driverTeeth as number), n = 4000;
    let sum = 0;
    for (let i = 0; i < n; i++) sum += model.query(run, ((i + 0.5) / n) * tooth).data!.chainSpeedMPerS!;
    // The midpoint sum of 4000 points is good to a few parts in 1e9, not to the fixture's 1e-9.
    expect(sum / n).toBeCloseTo(run.result.data!.chainSpeedMeanMPerS!, 8);
  });

  it('F33: the learner answer rule of SSOT 3.6 (not a model output: each entry is checked against the rule itself)', () => {
    // atol and rtol of SSOT 3.6, by quantity, in the unit of the learner's box.
    const rule: Record<string, [atol: number, rtol: number]> = {
      diameter: [0.06, 0], length: [0.05, 0.002], rise: [0.005, 0.002], speed: [0.0005, 0.001], shaft: [0.05, 0.002],
      ripple: [0.005, 0.002], ratio: [0.0005, 0.002], rate: [0.05, 0.002], count: [0, 0],
    };
    const rows = byId('F08-F33').answerRule!;
    expect(rows).toHaveLength(40);
    expect(new Set(rows.map((r) => r.name)).size).toBe(40);
    for (const r of rows) {
      expect([r.atol, r.rtol], r.name).toEqual(rule[r.quantity]);
      expect(Math.abs(r.answer - r.expected) <= r.atol + r.rtol * Math.abs(r.expected), r.name).toBe(r.accept);
    }
  });
});

const P = model.PRESET;
const drive = (patch: Record<string, unknown> = {}) => runOf({ ...P, solverConfig: {}, ...patch });
const data = (patch: Record<string, unknown> = {}): RunData => {
  const r = drive(patch).result;
  if (r.status !== 'valid') throw new Error(`${r.status} ${codes(r).join()}`);
  return r.data;
};
const at = (chiRad: number, patch: Record<string, unknown> = {}): QueryData => {
  const r = model.query(drive(patch), chiRad);
  if (r.status !== 'valid') throw new Error(`${r.status} ${codes(r).join()}`);
  return r.data;
};
const TEETH = [7, 8, 11, 17, 25, 38, 60, 150];
const close = (got: number, want: number, what = '') => expect(Math.abs(got - want), what).toBeLessThanOrEqual(1e-9 * Math.abs(want) + 1e-12);

describe('the teeth of a driven sprocket that must turn more slowly', () => {
  // equation (2) turned round, against the two drives of the reference that are built this way: P102 (F14) and P005 (F11)
  it.each([['F08-F14', 0, 3, 45], ['F08-F11', 1, 2.5, 40]] as const)('%s', (id, at, turnsSlower, teeth) => {
    const c = casesOf(fixtures.find((f) => f.id === id)!)[at]!;
    expect(c.inputs.drivenTeeth).toBe(teeth);
    expect(model.drivenTeethFor(c.inputs.driverTeeth as number, turnsSlower)).toBe(teeth);
    expect(runOf(c.inputs).result.data!.toothRatio).toBeCloseTo(turnsSlower, 12);
  });
});

describe('properties of SSOT 5.2', () => {
  it('the mean of v over any whole number of teeth is z p n', () => {
    for (const z of [7, 17, 38]) for (const teeth of [1, 3, z]) {
      const n = 500 * teeth, span = (TURN * teeth) / z;
      let sum = 0;
      for (let i = 0; i < n; i++) sum += at(((i + 0.5) / n) * span, { driverTeeth: z }).chainSpeedMPerS;
      // v has a corner at each handover, and each panel of the midpoint sum lies inside one tooth.
      expect(sum / n).toBeCloseTo((z * P.pitchM * 5), 5);
    }
  });

  it('the displacement grows by one pitch per tooth, and its rate of change is v', () => {
    for (const z of TEETH) {
      const tooth = TURN / z, patch = { driverTeeth: z };
      for (let k = 0; k < z; k++) close(at((k + 0.3) * tooth, patch).strandDisplacementM, at(0.3 * tooth, patch).strandDisplacementM + k * P.pitchM, `z ${z} k ${k}`);
      const h = 1e-6, chi = 0.7 * tooth, rate = (at(chi + h, patch).strandDisplacementM - at(chi - h, patch).strandDisplacementM) / (2 * h);
      expect(rate * P.driverSpeedRadS).toBeCloseTo(at(chi, patch).chainSpeedMPerS, 7);
    }
  });

  it('a whole number of teeth hands the strand to the new pin, and one turn ends where it began', () => {
    for (const z of [7, 9, 17, 25, 41, 149, 150]) {
      for (let k = 0; k <= z; k++) {
        const q = at(Math.min((TURN / z) * k, TURN), { driverTeeth: z });
        expect(q.teethTurned, `z ${z} k ${k}`).toBe(k);
        close(q.psiRad, -Math.PI / z);
      }
      const start = at(0, { driverTeeth: z }), end = at(TURN, { driverTeeth: z });
      close(end.strandDisplacementM, z * P.pitchM);
      end.pinPositionsM.forEach(([x, y], i) => { expect(x).toBeCloseTo(start.pinPositionsM[i]![0], 12); expect(y).toBeCloseTo(start.pinPositionsM[i]![1], 12); });
    }
  });

  it('the pins sit a pitch apart, on the pitch circle and along the strand', () => {
    for (const z of TEETH) for (const share of [0, 0.25, 0.5, 0.9]) {
      const q = at((share * TURN) / z, { driverTeeth: z }), r = model.pitchRadiusM(P.pitchM, z);
      const sprocket = q.pinPositionsM.slice(0, z), strand = q.pinPositionsM.slice(z);
      expect(strand).toHaveLength(model.STRAND_PIN_COUNT);
      sprocket.forEach(([x, y], i) => {
        close(Math.hypot(x, y), r);
        const next = sprocket[(i + 1) % z]!;
        close(Math.hypot(next[0] - x, next[1] - y), P.pitchM);
      });
      // The carrying pin is one of the sprocket's pins, and the strand leaves it level.
      const carrier: [number, number] = [strand[0]![0] - P.pitchM, strand[0]![1]];
      expect(sprocket.some(([x, y]) => Math.hypot(x - carrier[0], y - carrier[1]) < 1e-12), `z ${z} share ${share}`).toBe(true);
      strand.forEach(([x, y], i) => { close(x, carrier[0] + (i + 1) * P.pitchM); close(y, q.carryingPinHeightM); });
    }
  });

  it('the ripple share depends on the driver teeth only and falls as they rise', () => {
    let before = 1;
    for (let z = model.MODEL_TEETH_MIN; z <= model.TEETH_MAX; z++) {
      const share = data({ driverTeeth: z }).rippleShare;
      expect(share).toBeLessThan(before);
      expect(data({ driverTeeth: z, pitchM: 0.0508, driverSpeedRadS: -3, drivenTeeth: 100 }).rippleShare).toBe(share);
      before = share;
    }
  });

  it('R is above z p / 2π and tends to it', () => {
    let before = Infinity;
    for (let z = model.MODEL_TEETH_MIN; z <= model.TEETH_MAX; z++) {
      const ratio = data({ driverTeeth: z }).pitchRadiusM[0] / ((z * P.pitchM) / TURN);
      expect(ratio).toBeGreaterThan(1);
      expect(ratio).toBeLessThan(before);
      before = ratio;
    }
    expect(before - 1).toBeLessThan(1e-4);
  });

  it('the speed ratio is positive, and swapping the sprockets inverts it', () => {
    for (const z1 of TEETH) for (const z2 of TEETH) {
      const here = data({ driverTeeth: z1, drivenTeeth: z2 }), swapped = data({ driverTeeth: z2, drivenTeeth: z1 });
      expect(here.speedRatio).toBeGreaterThan(0);
      close(here.speedRatio * swapped.speedRatio, 1);
      close(here.speedRatio * here.toothRatio, 1);
    }
  });

  it('mirroring the sense of the driver mirrors every position and keeps every speed size', () => {
    const back = -P.driverSpeedRadS, here = data(), there = data({ driverSpeedRadS: back });
    for (const key of ['chainSpeedMaxMPerS', 'chainSpeedMinMPerS', 'chainSpeedMeanMPerS', 'rippleRateHz', 'toothPeriodS'] as const) expect(there[key]).toBe(here[key]);
    expect(there.drivenSpeedRadS).toBe(-here.drivenSpeedRadS);
    for (const chi of [0, 0.1, 1.234, TURN]) {
      const a = at(chi), b = at(chi, { driverSpeedRadS: back });
      expect(b.pinPositionsM).toEqual(a.pinPositionsM.map(([x, y]) => [x, -y]));
      expect([b.chainSpeedMPerS, b.carryingPinHeightM, b.psiRad]).toEqual([a.chainSpeedMPerS, a.carryingPinHeightM, a.psiRad]);
    }
  });

  const centres = (C: number, patch: Record<string, unknown> = {}) => data({ lengthMode: 'given-centres', centreDistanceM: C, ...patch });
  const links = (K: number, patch: Record<string, unknown> = {}) => data({ lengthMode: 'given-links', links: K, ...patch });

  it('the short formula is symmetric in the two tooth counts', () => {
    for (const z1 of TEETH) for (const z2 of TEETH) close(centres(3, { driverTeeth: z1, drivenTeeth: z2 }).pitchesShortFormula as number, centres(3, { driverTeeth: z2, drivenTeeth: z1 }).pitchesShortFormula as number);
  });

  it('the centres for a number of links give that number back, and the chosen links are even and enough', () => {
    for (const [z1, z2] of [[17, 38], [7, 150], [57, 19], [25, 25]] as const) for (const C of [1.3, 2.5, 7]) {
      const patch = { driverTeeth: z1, drivenTeeth: z2 }, first = centres(C, patch);
      const n = first.linksChosen as number, K = first.pitchesShortFormula as number;
      expect(n % 2).toBe(0);
      expect(n).toBeGreaterThanOrEqual(K - model.WHOLE_STEP_BAND);
      expect(n - K).toBeLessThan(2);
      close(centres(first.centreDistanceForLinksM as number, patch).pitchesShortFormula as number, n);
      expect(first.centreDistanceForLinksM as number).toBeGreaterThanOrEqual(C * (1 - 1e-9));
      close(links(n, patch).centreDistanceForLinksM as number, first.centreDistanceForLinksM as number);
    }
  });

  it('the pitches needed rise with the centre distance beyond touching', () => {
    for (const [z1, z2] of [[17, 38], [7, 150], [150, 7]] as const) {
      const patch = { driverTeeth: z1, drivenTeeth: z2 }, touching = centres(5, patch).touchingCentreDistanceM!;
      let before = 0;
      for (let i = 1; i <= 100; i++) {
        const K = centres(touching + i * 0.02, patch).pitchesShortFormula as number;
        expect(K).toBeGreaterThan(before);
        before = K;
      }
    }
  });

  it('the least tooth count for r ripples below r, and one tooth less does not', () => {
    const shares = [model.RIPPLE_TARGET_MIN, 0.0005, 0.001, 0.005, 0.01, 0.015, 0.02, 0.05, model.RIPPLE_TARGET_MAX];
    for (const r of shares) {
      const least = data({ rippleTargetShare: r }).leastDriverTeeth!;
      expect(least).toBeGreaterThanOrEqual(8);
      expect(least).toBeLessThanOrEqual(model.TEETH_MAX);
      expect(data({ driverTeeth: least }).rippleShare).toBeLessThan(r);
      expect(data({ driverTeeth: least - 1 }).rippleShare).toBeGreaterThan(r);
    }
    // A target equal to a sprocket's own ripple is a tie: "below" asks for one tooth more.
    expect(data({ rippleTargetShare: 1 - Math.cos(Math.PI / 23) }).leastDriverTeeth).toBe(24);
  });
});

describe('input and state rules', () => {
  const refused = (patch: Record<string, unknown>, status: string, code: string, ...fields: string[]) => {
    const r = drive(patch).result;
    expect([r.status, codes(r)], JSON.stringify(patch)).toEqual([status, [code]]);
    expect(r.diagnostics[0]!.fields).toEqual(fields);
    expect(r.diagnostics[0]!.message.length).toBeGreaterThan(10);
  };

  it('a missing, non-finite, mistyped or unknown value', () => {
    for (const bad of [NaN, Infinity, -Infinity, '0.015', null, undefined]) refused({ pitchM: bad }, 'invalid-input', 'f08.not-valid', 'pitchM');
    refused({ lengthMode: 'given-centres' }, 'invalid-input', 'f08.not-valid', 'centreDistanceM');
    refused({ lengthMode: 'given-links' }, 'invalid-input', 'f08.not-valid', 'links');
    refused({ lengthMode: 'given-links', links: 92, centreDistanceM: 0.5 }, 'invalid-input', 'f08.not-valid', 'centreDistanceM');
    refused({ rippleTargetShare: undefined }, 'invalid-input', 'f08.not-valid', 'rippleTargetShare');
    refused({ module: 2 }, 'invalid-input', 'f08.not-valid', 'module');
    for (const mode of ['given', 'toString', 1]) refused({ lengthMode: mode, links: 92 }, 'invalid-input', 'f08.not-valid', 'lengthMode');
    for (const raw of [null, 5, 'x', []]) expect(model.validate(raw)).toMatchObject({ ok: false, diagnostics: [{ code: 'f08.not-valid' }] });
  });

  it('gives one diagnostic for each sentence and names every field', () => {
    const r = drive({ driverTeeth: 17.5, drivenTeeth: 38.5, driverSpeedRadS: -401 }).result;
    expect(r.status).toBe('invalid-input');
    expect(r.diagnostics.map((d) => [d.code, d.fields])).toEqual([['f08.teeth-not-whole', ['driverTeeth', 'drivenTeeth']], ['f08.out-of-range', ['driverSpeedRadS']]]);
  });

  it('accepts both ends of every range', () => {
    for (const pitchM of [model.PITCH_MIN_M, model.PITCH_MAX_M]) data({ pitchM });
    for (const driverSpeedRadS of [-model.DRIVER_SPEED_MAX_RAD_S, model.DRIVER_SPEED_MAX_RAD_S]) data({ driverSpeedRadS });
    data({ driverTeeth: model.MODEL_TEETH_MIN, drivenTeeth: model.TEETH_MAX });
    for (const centreDistanceM of [model.CENTRE_DISTANCE_MIN_M, model.CENTRE_DISTANCE_MAX_M]) {
      expect(drive({ pitchM: 0.005, driverTeeth: 7, drivenTeeth: 7, lengthMode: 'given-centres', centreDistanceM }).result.status).toBe('valid');
    }
    expect(drive({ lengthMode: 'given-links', links: model.LINKS_MAX }).result.status).toBe('valid');
    refused({ lengthMode: 'given-links', links: model.LINKS_MIN }, 'infeasible', 'f08.chain-too-short', 'links');
    for (const rippleTargetShare of [model.RIPPLE_TARGET_MIN, model.RIPPLE_TARGET_MAX]) data({ rippleTargetShare });
  });

  it('the sentences of the named states', () => {
    const message = (patch: Record<string, unknown>) => drive(patch).result.diagnostics[0]!.message;
    expect(message({ driverTeeth: 6 })).toBe('This lab works with sprockets of 7 teeth or more. With fewer, the chain swings up and down so much that a straight strand is no longer a fair picture.');
    expect(message({ lengthMode: 'given-centres', centreDistanceM: 0.1 })).toBe('The sprockets would touch. Move the shafts apart.');
    expect(message({ lengthMode: 'given-links', links: 46 })).toBe('46 links will not go round both sprockets. Even with the sprockets touching, the chain needs more than 46.32 pitches.');
    expect(message({ lengthMode: 'given-links', links: 91 })).toBe('An odd number of links needs one special cranked link. Most chains have an even number.');
    expect(message({ pitchM: 1 })).toBe('Choose a pitch from 5 to 100 mm.');
    expect(message({ pitchM: NaN })).toBe('Enter a number for pitch.');
    expect(message({ driverTeeth: 1.5 })).toBe('A sprocket has a whole number of teeth.');
    expect(message({ lengthMode: 'given-links', links: 92.5 })).toBe('A chain has a whole number of links.');
  });

  it('too few teeth gives no values, also for both sprockets at once', () => {
    refused({ driverTeeth: 6, drivenTeeth: 1, lengthMode: 'given-links', links: 40 }, 'unsupported', 'f08.too-few-teeth', 'driverTeeth', 'drivenTeeth');
    expect(drive({ driverTeeth: 6 }).result.data).toBeUndefined();
  });

  it('the touching and chain-too-short boundaries', () => {
    const touch = data({ lengthMode: 'given-links', links: 92 }).touchingCentreDistanceM!;
    for (const C of [touch, touch * (1 + 0.5 * model.TOUCHING_BAND)]) refused({ lengthMode: 'given-centres', centreDistanceM: C }, 'infeasible', 'f08.sprockets-overlap', 'centreDistanceM');
    data({ lengthMode: 'given-centres', centreDistanceM: touch * (1 + 3 * model.TOUCHING_BAND) });
    // An odd number that is also too short is refused for being too short.
    refused({ lengthMode: 'given-links', links: 45 }, 'infeasible', 'f08.chain-too-short', 'links');
    expect(data({ lengthMode: 'given-links', links: 47 }).centreDistanceForLinksM).toBeGreaterThan(touch);
  });

  it('no length keys without a length mode, and no short-formula pitches for given links', () => {
    const lengthKeys = ['pitchesShortFormula', 'linksChosen', 'chainLengthM', 'centreDistanceForLinksM', 'touchingCentreDistanceM', 'touchingPitches'];
    for (const key of lengthKeys) expect(Object.keys(data())).not.toContain(key);
    expect(Object.keys(data({ lengthMode: 'given-links', links: 92 }))).not.toContain('pitchesShortFormula');
    for (const key of ['leastDriverTeeth', 'leastTeethBound']) expect(Object.keys(data())).not.toContain(key);
  });

  it('accepts a run as the run adapter records it, with no solver setting', async () => {
    const run = await chainRun.run(P);
    expect(run.input.solverConfig).toEqual({});
    expect(model.solve(run.input)).toEqual(run.result);
    expect(run.result.status).toBe('valid');
  });

  it('a snapshot of another model, version or setting is unsupported', () => {
    const good = model.snapshotOf(P);
    for (const patch of [{ topicId: 'F05' }, { modelId: 'x' }, { modelVersion: '0.2.0' }, { schemaVersion: 2 }, { conventionId: 'x' }, { solverConfig: { grid: 1 } }]) {
      const r = model.solve({ ...good, ...patch });
      expect([r.status, codes(r)], JSON.stringify(patch)).toEqual(['unsupported', ['f08.unsupported-snapshot']]);
    }
  });

  it('a driver at rest gives plain zeros, never minus zero', () => {
    for (const driverSpeedRadS of [0, -0]) {
      const d = data({ driverSpeedRadS }), q = at(1, { driverSpeedRadS });
      for (const value of [d.drivenSpeedRadS, d.chainSpeedMaxMPerS, d.chainSpeedMinMPerS, d.chainSpeedMeanMPerS, d.rippleRateHz, q.chainSpeedMPerS]) expect(Object.is(value, 0)).toBe(true);
      expect(d).not.toHaveProperty('toothPeriodS');
      expect(q.pinPositionsM).toEqual(at(1).pinPositionsM);
    }
  });

  it('a query outside one turn, without a number, or on a run without a drive', () => {
    const run = drive();
    for (const chi of [-0.01, -1e-12, TURN + 1e-12, 100]) expect(codes(model.query(run, chi))).toEqual(['f08.angle-outside-turn']);
    for (const chi of [NaN, Infinity]) expect(model.query(run, chi)).toMatchObject({ status: 'invalid-input', diagnostics: [{ code: 'f08.not-valid' }] });
    for (const patch of [{ driverTeeth: 6 }, { pitchM: 0 }, { solverConfig: { a: 1 } }]) {
      expect(model.query(drive(patch), 0)).toMatchObject({ status: 'unsupported', diagnostics: [{ code: 'f08.no-drive' }] });
    }
    // A chain that cannot be fitted still has a turning driver.
    expect(model.query(drive({ lengthMode: 'given-links', links: 40 }), 1).data).toEqual(at(1));
  });

  it('validates to a copy, and the runs can be saved as canonical JSON', async () => {
    const raw = { ...P }, checked = model.validate(raw);
    expect(checked.ok && checked.value).toEqual(raw);
    expect(checked.ok && checked.value).not.toBe(raw);
    const validateSnapshot = (s: unknown) => s as ReturnType<typeof model.snapshotOf>;
    for (const p of [P, { ...P, driverSpeedRadS: 0 }, { ...P, lengthMode: 'given-centres', centreDistanceM: 0.1 } as Params]) {
      const run = await createRun(model.snapshotOf(p), validateSnapshot, model.solve);
      expect(run.runId).toMatch(/^[0-9a-f]{64}$/);
    }
  });
});

describe('the carrying pin among the pins returned', () => {
  it('is the one at the reference angle and height of every query of the preset, and of one whole turn', () => {
    type Query = { inputs: Record<string, unknown>; query: { chiRad: number }; expected: { psiRad: number; carryingPinHeightM: number } };
    const all = file.fixtures as unknown as { id: string; cases?: Query[]; expected?: { pitchRadiusM: number[] } }[];
    const radius = all.find((f) => f.id === 'F08-F1')!.expected!.pitchRadiusM[0]!, cases = all.find((f) => f.id === 'F08-F2')!.cases!;
    const at = (inputs: Record<string, unknown>, chiRad: number) => {
      const { solverConfig: _, ...p } = inputs; void _;
      const input = model.snapshotOf(p as unknown as model.Params);
      const data = model.query({ runId: '', input, result: model.solve(input) }, chiRad).data as model.QueryData;
      return { data, pin: data.pinPositionsM[data.carryingPinIndex]! };
    };
    for (const c of cases) {
      const { data, pin } = at(c.inputs, c.query.chiRad);
      expect(data.carryingPinIndex).toBeLessThan(17);
      expect(pin[0]).toBeCloseTo(-radius * Math.sin(c.expected.psiRad), 9);
      expect(pin[1]).toBeCloseTo(c.expected.carryingPinHeightM, 9);
    }
    expect(at(cases[0]!.inputs, 2 * Math.PI).data.carryingPinIndex).toBe(0);
  });
});

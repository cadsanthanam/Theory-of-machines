// The Plant visit what-if choices are properties of the M05 model, not of the renderer (chapter SSOT X3, PV5).
// These tests tie every sentence the station can say to the model, and every choice combination to a valid case.
import { describe, expect, it } from 'vitest';
import { cslPose, cslRun, validateCsl } from '../model';
import { partById } from '../parts';
import { reasonFor } from '../station';
import { START_CASE } from '../plantStore';
import type { CaseKey, CaseValues } from '../plantStore';

const MM = 0.001;
const values = (key: CaseKey) => partById(({ r: 'crank', L: 'lever', d: 'frame', rod: 'rod' } as const)[key]).choices.map(c => c.value);
const runFor = (c: CaseValues) => cslRun({ d: c.d * MM, r: c.r * MM, L: c.L * MM, rodLength: c.rod * MM, omega: Math.PI });
const withKey = (key: CaseKey, value: number): CaseValues => ({ ...START_CASE, [key]: value });
const timing = (run: ReturnType<typeof cslRun>) => { if (!('ratio' in run.timing)) throw new Error('no strokes'); return run.timing; };

const all: CaseValues[] = [];
for (const r of values('r')) for (const L of values('L')) for (const d of values('d')) for (const rod of values('rod')) all.push({ r, L, d, rod });

describe('every combination the learner can reach is a valid case', () => {
  it('has 81 cases and the model accepts each one', () => {
    expect(all.length).toBe(81);
    for (const c of all) {
      const v = validateCsl({ d: c.d * MM, r: c.r * MM, L: c.L * MM, rodLength: c.rod * MM, omega: Math.PI });
      expect(v.ok, JSON.stringify(c)).toBe(true);
    }
  });
  it('the start case is the pilot case of chapter SSOT 0.6', () => { expect(START_CASE).toEqual({ r: 100, L: 180, d: 200, rod: 270 }); });
  it('the whole motion of every case stays inside the 2D drawing frame (TryShaper VB) with its stroke margins', () => {
    const VB = { left: -190, right: -190 + 720, top: -40 + 450 }, half = 36, pad = 12;
    for (const c of all) {
      const run = runFor(c);
      expect(run.ramMin * 1000 - half - pad, JSON.stringify(c)).toBeGreaterThan(VB.left);
      expect(run.ramMax * 1000 + half + pad, JSON.stringify(c)).toBeLessThan(VB.right);
      for (let deg = 0; deg < 360; deg += 5) {
        const q = cslPose(run, deg * Math.PI / 180), reach = Math.max(q.slotDistance * 1000, c.L) + 22;
        expect(Math.abs(reach * Math.sin(q.slotAngle)), JSON.stringify(c)).toBeLessThan(VB.top);
        expect(reach * Math.cos(q.slotAngle)).toBeGreaterThan(VB.left);
      }
      expect(c.d + c.r, JSON.stringify(c)).toBeLessThan(VB.top);
    }
  });
});

describe('what each choice does in the model (the outcome sentences rest on these)', () => {
  it('stroke = 2 L r / d', () => {
    for (const c of all) expect(runFor(c).stroke * 1000).toBeCloseTo(2 * c.L * c.r / c.d, 6);
  });
  it('lever length: the stroke changes, the time ratio does not', () => {
    const [a, b, c] = values('L').map(v => runFor(withKey('L', v)));
    expect(a!.stroke).toBeLessThan(b!.stroke); expect(b!.stroke).toBeLessThan(c!.stroke);
    expect(timing(a!).ratio).toBeCloseTo(timing(b!).ratio, 9); expect(timing(c!).ratio).toBeCloseTo(timing(b!).ratio, 9);
  });
  it('rod length: stroke and time ratio do not change, the ram position does', () => {
    const [a, b, c] = values('rod').map(v => runFor(withKey('rod', v)));
    for (const run of [a!, c!]) { expect(run.stroke).toBeCloseTo(b!.stroke, 9); expect(timing(run).ratio).toBeCloseTo(timing(b!).ratio, 9); }
    expect(a!.ramMax).not.toBeCloseTo(c!.ramMax, 3);
  });
  it('crank radius: a longer crank gives a larger ratio (a quicker return)', () => {
    const ratios = values('r').map(v => timing(runFor(withKey('r', v))).ratio);
    expect(ratios[0]!).toBeLessThan(ratios[1]!); expect(ratios[1]!).toBeLessThan(ratios[2]!);
  });
  it('pivot distance: further apart, ratio closer to 1', () => {
    const ratios = values('d').map(v => timing(runFor(withKey('d', v))).ratio);
    expect(ratios[0]!).toBeGreaterThan(ratios[1]!); expect(ratios[1]!).toBeGreaterThan(ratios[2]!);
    expect(ratios[2]!).toBeGreaterThan(1);
  });
  it('the start case matches the earlier pilot numbers: ratio 2.0, stroke 180 mm', () => {
    const run = runFor(START_CASE);
    expect(timing(run).ratio).toBeCloseTo(2, 6);
    expect(run.stroke * 1000).toBeCloseTo(180, 6);
  });
});

describe('outcome reasons', () => {
  it('there is a different reason for each part, and the lever reason quotes the stroke of the case', () => {
    const said = (['r', 'L', 'd', 'rod'] as const).map(k => reasonFor(k, withKey(k, values(k)[2]!)));
    expect(new Set(said).size).toBe(4);
    expect(reasonFor('L', withKey('L', 210))).toContain('(now 210 mm)');
    expect(reasonFor('L', { r: 100, L: 150, d: 160, rod: 270 })).toContain('(now 187.5 mm)');
    // The two strokes are equally long, so no reason may call them unequal: the times are.
    for (const s of said) expect(s).not.toMatch(/unequal the two strokes/);
  });
});

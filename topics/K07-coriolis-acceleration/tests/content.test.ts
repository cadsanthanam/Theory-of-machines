import { describe, expect, it } from 'vitest';
import { items, solved } from '../content';
import { markAll } from '../../../src/shared/learning/grade';
import { sentences, words } from '../../../src/shared/learning/authoring';
import type { Problem } from '../../../src/shared/learning/types';
import ref from './reference.json';

const num = (p: Problem, id: string) => { const f = p.fields.find((x) => x.id === id)!; if (f.kind !== 'number') throw new Error('not a number'); return f.expected; };
const ans = (p: Problem, id: string) => (p.fields.find((x) => x.id === id) as unknown as { answer: number }).answer;
const byId = (list: readonly Problem[], id: string) => list.find((p) => p.id === id)!;
/** Words of a sentence for the reading limit (KF3). Numbers, symbols and operators of a printed equation are not counted: the limit is about prose. */
const prose = (s: string) => s.trim().split(/\s+/).filter((w) => /\p{L}{2,}/u.test(w) || /^(a|A|I)$/.test(w)).length;
// Literal right-hand sides are the values printed in the topic SSOT (3.3, 3.4; fixtures K07-F10 to K07-F13). Full-precision checks use reference.json
// (chapters/CH02-kinematics/reference/shaper_fixtures.py), never the production model.
describe('K07 solved problems against the SSOT values', () => {
  it('has the four problems of the SSOT', () => { expect(solved.map((p) => p.id)).toEqual(['K07-W1', 'K07-W2', 'K07-P1', 'K07-P2']); });
  it('W1 (K07-F10): Coriolis 0.369, toward O 0.213, along path +0.277, slide -0.533, α_L +1.05, ram 0.239 cutting', () => {
    const p = byId(solved, 'K07-W1'); expect(num(p, 'cor')).toBeCloseTo(0.369, 3); expect(num(p, 'n')).toBeCloseTo(0.213, 3); expect(num(p, 'path')).toBeCloseTo(0.277, 3); expect(num(p, 'slide')).toBeCloseTo(-0.533, 3);
    expect(num(p, 'alpha')).toBeCloseTo(1.05, 2); expect(num(p, 'ram')).toBeCloseTo(0.239, 3); expect(ans(p, 'ramDir')).toBe(0);
  });
  it('W2 (K07-F11): Coriolis 0.420, toward O 0.321, along path +0.444, slide -1.00, α_L +1.43, ram 0.497 cutting', () => {
    const p = byId(solved, 'K07-W2'); expect(num(p, 'cor')).toBeCloseTo(0.42, 3); expect(num(p, 'n')).toBeCloseTo(0.321, 3); expect(num(p, 'path')).toBeCloseTo(0.444, 3); expect(num(p, 'slide')).toBeCloseTo(-1, 0);
    expect(num(p, 'alpha')).toBeCloseTo(1.43, 2); expect(num(p, 'ram')).toBeCloseTo(0.497, 3); expect(ans(p, 'ramDir')).toBe(0);
  });
  it('P1 (K07-F12): Coriolis 1.12, toward O 0.522, along path -2.53, slide +1.83, α_L -12.3, ram 3.72 returning', () => {
    const p = byId(solved, 'K07-P1'); expect(num(p, 'cor')).toBeCloseTo(1.12, 2); expect(num(p, 'n')).toBeCloseTo(0.522, 3); expect(num(p, 'path')).toBeCloseTo(-2.53, 2); expect(num(p, 'slide')).toBeCloseTo(1.83, 2);
    expect(num(p, 'alpha')).toBeCloseTo(-12.3, 1); expect(num(p, 'ram')).toBeCloseTo(3.72, 2); expect(ans(p, 'ramDir')).toBe(1);
  });
  it('P2 (K07-F13): Coriolis 2.40, toward the pivot 2.25, counter-clockwise side', () => { const p = byId(solved, 'K07-P2'); expect(num(p, 'cor')).toBeCloseTo(2.4, 12); expect(num(p, 'toward')).toBeCloseTo(2.25, 12); expect(ans(p, 'side')).toBe(2); });
  it('the answers printed in the SSOT (3.3 and fixtures K07-F10 to K07-F13) are marked right; a Coriolis part with its sign reversed or 10 percent high is marked wrong', () => {
    // shaper field order: Coriolis, lever point toward O, along its path, slide acceleration (away from the pivot positive), α_L, ram size,
    // ram direction (0 leftward, 1 rightward); the plain arm: Coriolis size, part toward the pivot, side (2 = across the arm, counter-clockwise side)
    const printed: Record<string, string[]> = {
      'K07-W1': ['0.369', '0.213', '0.277', '-0.533', '1.05', '0.239', '0'],
      'K07-W2': ['0.42', '0.321', '0.444', '-1', '1.43', '0.497', '0'],
      'K07-P1': ['1.12', '0.522', '-2.53', '1.83', '-12.3', '3.72', '1'],
      'K07-P2': ['2.40', '2.25', '2']
    };
    for (const p of solved) {
      const v = printed[p.id]!;
      expect(p.fields.map((f) => f.id), p.id).toEqual(p.id === 'K07-P2' ? ['cor', 'toward', 'side'] : ['cor', 'n', 'path', 'slide', 'alpha', 'ram', 'ramDir']);
      expect(markAll(v, p.fields).allRight, p.id).toBe(true);
      const high = [...v]; high[0] = String(Number(v[0]) * 1.1); expect(markAll(high, p.fields).marks[0], p.id).toBe('wrong');
      if (p.id !== 'K07-P2') { const flipped = [...v]; flipped[0] = String(-Number(v[0])); expect(markAll(flipped, p.fields).marks[0], p.id).toBe('wrong'); }
    }
    expect((byId(solved, 'K07-P2').fields[2] as unknown as { options: string[] }).options[2]).toBe('Across the arm, on its anticlockwise side');
  });
  it('W1, W2 and P1 equal the reference cases (K07-F10 to K07-F12) to 1e-9 of r ω²', () => {
    const rows: [string, { dMm: number; rMm: number; LMm: number; rodMm: number }, number, number][] = [
      ['K07-W1', { dMm: 200, rMm: 100, LMm: 180, rodMm: 270 }, 30, Math.PI], ['K07-W2', { dMm: 240, rMm: 90, LMm: 300, rodMm: 400 }, 45, (40 * 2 * Math.PI) / 60], ['K07-P1', { dMm: 300, rMm: 120, LMm: 300, rodMm: 420 }, 240, 4]];
    for (const [id, rig, deg, w] of rows) {
      const e = ref.cases.find((c) => JSON.stringify(c.rig) === JSON.stringify(rig) && c.degrees === deg && Math.abs(c.omega - w) < 1e-12)!.expected, p = byId(solved, id), acc = (rig.rMm / 1000) * w * w;
      const near = (a: number, b: number, natural: number) => expect(Math.abs(a - b), id).toBeLessThanOrEqual(1e-9 * natural);
      near(num(p, 'cor'), e.coriolis, acc); near(num(p, 'n'), e.towardO, acc); near(num(p, 'path'), e.path, acc); near(num(p, 'slide'), e.slide, acc); near(num(p, 'alpha'), e.alphaL, w * w); near(num(p, 'ram'), Math.abs(e.aR), acc);
      expect(ans(p, 'ramDir'), id).toBe(e.aR < 0 ? 0 : 1);
    }
  });
  it('worked examples: two methods for the pin and the rod steps for the ram, one or two sentences a step, each 22 words or fewer', () => {
    for (const p of solved.filter((x) => x.kind === 'worked')) { expect(p.methods!.map((m) => m.name)).toEqual(['By construction', 'By the equations', 'Then the ram, through the rod']); for (const m of p.methods!) for (const s of m.steps) { expect(sentences(s).length, s).toBeLessThanOrEqual(2); for (const x of sentences(s)) expect(prose(x), x).toBeLessThanOrEqual(22); } }
    expect(byId(solved, 'K07-W1').methods![1]!.steps[0]).toBe('Change the speed first: ω = 30 × 2π / 60 = 3.14 rad/s. Keep 3.1416 for the next steps.');
  });
  it('every shaper problem says where C and the ram guide are, where the crank angle starts and which way the crank turns, and names no other problem', () => {
    for (const p of [...solved.filter((x) => x.id !== 'K07-P2'), byId(items, 'K07-T5'), byId(items, 'K07-T6')]) {
      const g = p.given!.join('. '), L = /lever OP (\d+) mm/.exec(g)![1]!;
      expect(g, p.id).toContain('The crank centre C is straight above the lever pivot O'); expect(g, p.id).toContain(`horizontal guide ${L} mm above O (the lever length)`);
      expect(g, p.id).toMatch(/Crank angle \d+°, measured anticlockwise from the horizontal line that runs from C to the right/); expect(g, p.id).toMatch(/Crank turning anticlockwise at/);
    }
    for (const p of [...solved, ...items]) expect(JSON.stringify([p.prompt, p.given, p.hint, p.slip, p.explanation, p.methods]), p.id).not.toMatch(/K0\d|preset|counter-clockwise/);
  });
  it('the lever point is explained where it is first asked for, and the pin has four parts', () => { for (const id of ['K07-W1', 'K07-W2', 'K07-P1']) { const t = byId(solved, id).prompt; expect(t).toContain('The lever point is the point of the lever that lies under B at this instant.'); expect(t).toContain('four parts'); } });
});
describe('K07 assessment items against the SSOT answers', () => {
  it('has the six items: two for each objective', () => { expect(items.map((p) => p.id)).toEqual(['K07-T1', 'K07-T2', 'K07-T3', 'K07-T4', 'K07-T5', 'K07-T6']); for (const lo of ['LO1', 'LO2', 'LO3']) expect(items.filter((p) => p.lo === lo)).toHaveLength(2); });
  it('T1: present in 1 and 5, absent in 2, 3, 4 and 6; T2: unchanged', () => {
    const t1 = byId(items, 'K07-T1'); expect(['s1', 's2', 's3', 's4', 's5', 's6'].map((id) => ans(t1, id))).toEqual([0, 1, 1, 1, 0, 1]); expect(ans(byId(items, 'K07-T2'), 'rev')).toBe(1);
  });
  it('T1 does not state the rule it tests, nor give situations 4 and 6 away', () => { const p = byId(items, 'K07-T1'), shown = [p.prompt, ...p.given!, ...p.fields.map((x) => x.label)].join(' '); expect(shown).not.toMatch(/in line|right angles|not turning|stops|needs|only when|both/i); });
  it('T3: 4.8 m/s2 counter-clockwise side; T4: 4.0 m/s2 counter-clockwise side', () => { const a = byId(items, 'K07-T3'), b = byId(items, 'K07-T4'); expect(num(a, 'cor')).toBeCloseTo(4.8, 12); expect(ans(a, 'side')).toBe(2); expect(num(b, 'cor')).toBeCloseTo(4, 12); expect(ans(b, 'side')).toBe(2); });
  it('T5: Coriolis 0.338, toward O 0.297, along path +0.357, slide -0.923, α_L +1.25, ram 0.289 cutting', () => {
    const p = byId(items, 'K07-T5'); expect(num(p, 'cor')).toBeCloseTo(0.338, 3); expect(num(p, 'n')).toBeCloseTo(0.297, 3); expect(num(p, 'path')).toBeCloseTo(0.357, 3); expect(num(p, 'slide')).toBeCloseTo(-0.923, 3); expect(num(p, 'alpha')).toBeCloseTo(1.25, 2); expect(num(p, 'ram')).toBeCloseTo(0.289, 3); expect(ans(p, 'ramDir')).toBe(0);
  });
  it('T6: Coriolis 0.705, α_L -12', () => { const p = byId(items, 'K07-T6'); expect(num(p, 'cor')).toBeCloseTo(0.705, 3); expect(num(p, 'alpha')).toBeCloseTo(-12, 0); });
  it('T5 and T6 equal the reference cases to 1e-9 of r ω²', () => {
    for (const [id, rig, deg, w] of [['K07-T5', { dMm: 220, rMm: 80, LMm: 200, rodMm: 300 }, 50, (40 * 2 * Math.PI) / 60], ['K07-T6', { dMm: 180, rMm: 90, LMm: 160, rodMm: 240 }, 250, 3]] as const) {
      const e = ref.cases.find((c) => JSON.stringify(c.rig) === JSON.stringify(rig) && c.degrees === deg && Math.abs(c.omega - w) < 1e-12)!.expected, p = byId(items, id), acc = (rig.rMm / 1000) * w * w;
      expect(Math.abs(num(p, 'cor') - e.coriolis), id).toBeLessThanOrEqual(1e-9 * acc); expect(Math.abs(num(p, 'alpha') - e.alphaL), id).toBeLessThanOrEqual(1e-9 * w * w);
    }
  });
  it('each sentence of a prompt and a slip is 40 words or fewer (the limit this topic was built to; no SSOT clause sets one for items)', () => { for (const p of items) for (const x of [...sentences(p.prompt), ...sentences(p.slip)]) expect(words(x), p.id + ': ' + x).toBeLessThanOrEqual(40); });
});

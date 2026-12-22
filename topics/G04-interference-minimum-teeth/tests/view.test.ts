// G04 view: printed numbers against the chapter fixtures; the drawing against geometry; typed values; the sentences of the Experiment.
import { describe, expect, it } from 'vitest';
import type { Vec } from '../../../src/shared/kinematics/arrows';
import ref from './reference.json';
import content from './content-reference.json';
import * as view from '../view';
import type { Choice2, Settings } from '../view';

const { FAILING, START, START2, checkOf, layout, rackLayout } = view;
const at = (patch: Partial<Settings>): Settings => ({ ...START, ...patch }), out = (id: string) => ref.cases.find((c) => c.id === id)!.expected.outputs as unknown as Record<string, number>;
const mm = (x: number) => (1000 * x).toFixed(2) + ' mm', values = (rows: view.Rows) => rows.map((r) => r[1]);
const LIMIT = at({ z1: 14, z2: 35, k2: (ref.cases.find((c) => c.id === 'G04-L1')!.inputs as { addendumCoefficient2: number }).addendumCoefficient2 });
const PINION_ONLY = at({ z1: 13, z2: 14, k1: 1.2, k2: 0.8 }), EQUAL = at({ z1: 12, z2: 12 });

describe('printed figures equal the references, rounded', () => {
  it('the table of a pair (L5, L2)', () => {
    const o = out('G04-L5'), rows = values(view.pairRows(START));
    expect(rows).toEqual([mm(o.largestWheelTipRadius_m! + o.wheelTipExcess_m!), mm(o.largestWheelTipRadius_m!), `${mm(o.largestWheelAddendum_m!)} (1.230 modules)`, mm(o.largestPinionTipRadius_m! + o.pinionTipExcess_m!), mm(o.largestPinionTipRadius_m!), `${mm(o.largestPinionAddendum_m!)} (4.697 modules)`, content.pairs.start.ratio!.toFixed(3)]);
    expect(rows[0]).toBe('94.00 mm'); expect(rows[3]).toBe('40.00 mm'); expect(values(view.pairRows(FAILING)).at(-1)).toBe('Not defined');
  });
  it('the sentences of both tips', () => {
    expect([view.wheelSentence(START), view.pinionSentence(START)]).toEqual(['The wheel’s tip circle clears its limit by 0.92 mm.', 'The pinion’s tip circle clears its limit by 14.79 mm.']);
    expect(view.wheelSentence(FAILING)).toBe('The wheel’s tip circle is too large by 0.72 mm.'); expect(view.pinionSentence(PINION_ONLY)).toBe('The pinion’s tip circle is too large by 0.17 mm.'); expect(view.wheelSentence(LIMIT)).toBe('The wheel’s tip circle passes exactly through the interference point.');
  });
  it('a very small gap never looks like zero', () => { expect(view.wheelSentence(at({ z1: 15 }))).toBe('The wheel’s tip circle clears its limit by 0.005 mm.'); expect(view.gapText(-3e-8)).toBe('0.00003 mm'); expect(view.gapText(0)).toBe('0.00 mm'); });
  it('the verdict for every class', () => {
    const says = (s: Settings) => view.verdict(checkOf(s)); expect(says(START)).toBe('No interference.'); expect(says(LIMIT)).toContain('exactly through'); expect(says(FAILING)).toContain('The wheel’s tips'); expect(says(PINION_ONLY)).toContain('The pinion’s tips'); expect(says(EQUAL)).toContain('Both tips'); expect(says(at({ z1: 60, z2: 12 }))).toContain('The wheel’s tips');
  });
  it('no minus sign on zero, and a contact ratio next to 1 is not printed as 1.000', () => {
    expect(view.fig(-0.004, 2)).toBe('0.00'); expect(view.fig(-0.4, 1)).toBe('−0.4');
    let lo = 0.5, hi = 1; for (let n = 0; n < 60; n++) { const k = (lo + hi) / 2; if ((checkOf(at({ k1: k, k2: k })).contactRatio as number) < 1) lo = k; else hi = k; }
    expect(view.contactText(checkOf(at({ k1: hi, k2: hi })))).toBe('1.000'); expect(view.contactText(checkOf(at({ k1: hi + 1e-5, k2: hi + 1e-5 })))).toMatch(/^1\.0000\d*[1-9]$/);
  });
});

describe('typed values', () => {
  const read = (texts: Partial<view.Texts>) => view.read({ ...view.textsOf(START), ...texts }, START);
  it('accepts the start pair, a larger left gear and an addendum between two slider steps', () => { expect(read({}).settings).toEqual(START); expect(read({ z1: '60', z2: '12', k2: '0.9565' }).settings).toMatchObject({ z1: 60, z2: 12, k2: 0.9565 }); });
  it.each([[{ z1: '20.5' }, { z1: 'A gear has a whole number of teeth.' }], [{ z2: '' }, { z2: 'Enter the number of teeth.' }], [{ z1: '7' }, { z1: 'Use from 8 to 150 teeth.' }], [{ z2: '151' }, { z2: 'Use from 8 to 150 teeth.' }], [{ k1: 'x' }, { k1: 'Enter the addendum as a number.' }], [{ k2: '1.3' }, { k2: 'Use from 0.5 to 1.2 modules.' }], [{ z1: '7', k1: '0' }, { z1: 'Use from 8 to 150 teeth.', k1: 'Use from 0.5 to 1.2 modules.' }]])('%o', (texts, errors) => { expect(read(texts)).toEqual({ settings: null, errors }); });
  it('the pinion of activity 2', () => { expect(view.readPinion('15')).toEqual({ z: 15 }); expect(view.readPinion('15.5')).toEqual({ error: 'A gear has a whole number of teeth.' }); expect(view.readPinion('')).toEqual({ error: 'Enter the number of teeth.' }); for (const x of ['7', '41']) expect(view.readPinion(x)).toEqual({ error: 'Use from 8 to 40 teeth.' }); });
});

describe('activity 2: how few teeth', () => {
  const c = (patch: Partial<Choice2>): Choice2 => ({ ...START2, ...patch });
  it('finds the wheel, or says why there is none and which pair is next', () => {
    expect(view.wheelFor(c({ pinion: 16 }))).toEqual({ z: 40 }); expect(view.wheelFor(c({ pinion: 15 }))).toMatchObject({ needed: 37.5, next: [16, 40], says: '15 teeth cannot make 5:2 with a whole wheel. The next pair that works is 16 and 40.' }); expect(view.wheelFor(c({ pinion: 9 }))).toMatchObject({ next: [16, 40] });
    expect(() => view.wheelFor(c({ ratio: 'Rack' }))).toThrow();
  });
  it('the calculated answer for a wheel and for a rack', () => {
    const w = content.counts.W2, r = content.counts.W3; expect(values(view.fewestRows(START2))).toEqual([w.threshold.toFixed(2), String(w.least), w.pair!.join(' and '), String(r.least)]); expect(values(view.fewestRows(c({ ratio: 'Rack' })))).toEqual([r.threshold.toFixed(2), String(r.least)]);
  });
  it('judges the guess only for the case that it was about', () => {
    expect(view.guessAnswer(START2, '16')).toBe('You guessed 16. That is right.'); expect(view.guessAnswer(START2, '14')).toContain('too small'); expect(view.guessAnswer(START2, '18')).toContain('a smaller one works too');
    for (const x of [c({ ratio: '3' }), c({ phiDeg: 25 }), c({ k: 0.8 })]) expect(view.guessAnswer(x, '16')).toBe(''); expect(view.guessAnswer(START2, null)).toBe('');
  });
  it('the rack and the cutter: 17 and 18 teeth', () => {
    const says = (z: number) => view.rackVerdict(view.rackOf(4, z, 20, 1)); expect(says(17)).toContain('would undercut'); expect(says(18)).toContain('would not undercut'); expect(view.rackSentence(c({ ratio: 'Rack', pinion: 17 }))).toBe(`The tip line of the rack reaches ${content.racks.seventeen.excess.toFixed(2)} mm too far.`); expect(view.rackSentence(c({ ratio: 'Rack', pinion: 18 }))).toBe('The tip line of the rack clears its limit by 0.21 mm.');
    expect(view.cutSentence(4, 17, 20, 1)).toContain('A rack-shaped cutter would undercut a gear with 17 teeth.'); expect(view.cutSentence(4, 18, 20, 1)).toContain('A rack-shaped cutter would not undercut a gear with 18 teeth.'); expect(view.rackVerdict(view.rackOf(4, 18, 20, 9 * Math.sin(Math.PI / 9) ** 2))).toContain('exactly');
  });
});

describe('activity 1 and activity 3', () => {
  it('the guess is answered only when a tip reaches too far', () => { expect(view.firstAnswer(checkOf(START), 'nothing goes wrong')).toBe(''); expect(view.firstAnswer(checkOf(FAILING), null)).toBe(''); expect(view.firstAnswer(checkOf(FAILING), 'nothing goes wrong')).toBe('You guessed: nothing goes wrong.'); });
  const fail = (patch: Partial<Settings>): Settings => ({ ...FAILING, ...patch });
  it('names the three repairs, each with its cost', () => {
    expect([fail({ z1: 16, z2: 40 }), fail({ phiDeg: 25 }), fail({ k1: 0.8, k2: 0.8 }), fail({ k2: 0.8 })].map(view.repairOf)).toEqual(['teeth', 'angle', 'short', 'short']);
    expect(view.repairSentence(fail({ z1: 16, z2: 40 }))).toBe('This pair works. Cost: the gears are larger and the shafts are further apart. The shafts are 112 mm apart. They were 84 mm apart.'); expect(view.repairSentence(fail({ phiDeg: 25 }))).toContain('push the shafts apart harder');
  });
  it('what does not repair the pair', () => {
    for (const s of [FAILING, fail({ moduleMm: 6 }), fail({ k1: 0.8 }), fail({ z1: 18 }), fail({ z1: 18, z2: 45, phiDeg: 25 }), fail({ z1: 16, z2: 40, k1: 0.5, k2: 0.5 })]) expect(view.repairOf(s), JSON.stringify(s)).toBeNull();
    expect(view.repairSentence(FAILING)).toBe('This pair fails: interference.'); expect(view.repairSentence(fail({ moduleMm: 6 }))).toContain('Another module'); expect(view.repairSentence(fail({ z1: 18 }))).toContain('no longer 5:2'); expect(view.repairSentence(fail({ z1: 18, z2: 45, phiDeg: 25 }))).toContain('more than one thing'); expect(view.repairSentence(fail({ z1: 16, z2: 40, k1: 0.5, k2: 0.5 }))).toContain('contact ratio is less than 1');
  });
  it('warns when a tooth would come to a point before the tip circle', () => { expect(view.pointed(START)).toEqual([]); expect(view.pointed(at({ z1: 8, k1: 1.2, phiDeg: 25 }))).toEqual(['pinion']); expect(view.pointed(at({ z1: 45, z2: 8, k2: 1.2, phiDeg: 25 }))).toEqual(['pinion']); expect(view.pointedNote([])).toBe(''); expect(view.pointedNote(['wheel', 'pinion'])).toContain('the wheel and the pinion'); });
});

/** Smallest distance from a point to a closed outline that is turned and moved. */
function gap(p: Vec, outline: readonly Vec[], angle = 0, centre: Vec = [0, 0]): number {
  const c = Math.cos(angle), s = Math.sin(angle), pts = outline.map(([x, y]): Vec => [centre[0] + x * c - y * s, centre[1] + x * s + y * c]);
  return Math.min(...pts.map((a, i) => { const b = pts[(i + 1) % pts.length]!, dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); }));
}
const DRAWN: Settings[] = [START, FAILING, EQUAL, PINION_ONLY, LIMIT, at({ z1: 60, z2: 12 }), at({ z1: 40, z2: 80, phiDeg: 14.5, moduleMm: 2 }), at({ z1: 18, z2: 150, phiDeg: 25, k1: 0.5, k2: 0.5 })];
describe('the drawing', () => {
  it('the chosen tooth tip stands on the line of action, and both gears touch there when there is no interference', () => {
    for (const s of DRAWN) for (const shown of [1, 2] as const) {
      const l = layout(s, shown), tip = l.tips[shown === 2 ? 0 : 1]!, near = 0.006 * s.moduleMm, g1 = gap(tip.atMm, l.gear1.outlineMm, l.angles[0], l.gear1.centreMm), g2 = gap(tip.atMm, l.gear2!.outlineMm, l.angles[1], l.gear2!.centreMm), what = JSON.stringify([s, shown]);
      expect(shown === 1 ? g1 : g2, what).toBeLessThan(near); if (!tip.past) expect(shown === 1 ? g2 : g1, what).toBeLessThan(near);
      const c = shown === 1 ? l.gear1 : l.gear2!; expect(Math.hypot(tip.atMm[0] - c.centreMm[0], tip.atMm[1])).toBeCloseTo(c.tipMm, 8);
    }
  });
  it('the line ends on the base circles, a tip is past its end exactly when the model says so, and the thick part never is', () => {
    for (const s of DRAWN) {
      const l = layout(s, 2), d = checkOf(s); expect(Math.hypot(...l.n1Mm)).toBeCloseTo(l.gear1.baseMm, 8); expect(Math.hypot(l.n2Mm[0] - l.gear2!.centreMm[0], l.n2Mm[1])).toBeCloseTo(l.gear2!.baseMm, 8);
      const past = new Set(l.tips.filter((t) => t.past).map((t) => t.of)); expect(past.has('wheel')).toBe(d.wheelTipExcess_m > 1e-12); expect(past.has('pinion')).toBe(d.pinionTipExcess_m > 1e-12); expect(l.names[d.pinionIsGear - 1]).toBe('pinion');
      const [first, last] = l.tips; expect(first!.past).toBe(first!.atMm[1] < l.n1Mm[1] - 1e-6); expect(last!.past).toBe(last!.atMm[1] > l.n2Mm[1] + 1e-6); expect(l.usedMm[0][1]).toBeGreaterThanOrEqual(l.n1Mm[1] - 1e-9); expect(l.usedMm[1][1]).toBeLessThanOrEqual(l.n2Mm[1] + 1e-9);
    }
  });
  it('the rack: its tip line passes the crossing, its side touches the pinion there when clear, and its sides have the pressure angle', () => {
    for (const [z, phi, k] of [[18, 20, 1], [30, 25, 1], [40, 14.5, 0.8], [14, 20, 1], [17, 20, 1]] as const) {
      const l = rackLayout(4, z, phi, k), t = l.tips[0]!, o = l.rack!.outlineMm; expect(t.atMm[0]).toBeCloseTo(l.rack!.tipXMm, 9); expect(t.atMm[0]).toBeCloseTo((4 * z) / 2 - 4 * k, 9); expect(Math.min(...o.map((p) => Math.hypot(p[0] - t.atMm[0], p[1] - t.atMm[1])))).toBeLessThan(1e-9);
      expect(Math.hypot(...l.n1Mm)).toBeCloseTo(l.gear1.baseMm, 8); expect(t.past).toBe(view.rackOf(4, z, phi, k).classification === 'interference'); if (!t.past) expect(gap(t.atMm, l.gear1.outlineMm, l.angles[0])).toBeLessThan(0.03);
      expect(Math.abs(o[1]![1] - o[0]![1]) / Math.abs(o[1]![0] - o[0]![0])).toBeCloseTo(Math.tan((phi * Math.PI) / 180), 9); expect(o[4]![1] - o[0]![1]).toBeCloseTo(4 * Math.PI, 9); // sides and pitch
      const h = view.boxOf(l, 'whole').height / 2; expect(o[0]![1]).toBeLessThan(-h); expect(o.at(-1)![1]).toBeGreaterThan(h);
    }
  });
  it('the close view holds the tips that reach too far, and the whole view holds both gears', () => {
    for (const s of DRAWN) { const l = layout(s, 2), c = view.boxOf(l, 'close'), w = view.boxOf(l, 'whole'); for (const t of l.tips) if (t.past) { expect(t.atMm[0]).toBeGreaterThan(c.x); expect(Math.abs(t.atMm[1])).toBeLessThan(c.height / 2); } expect(-l.gear1.tipMm).toBeGreaterThan(w.x); expect(l.gear2!.centreMm[0] + l.gear2!.tipMm).toBeLessThan(w.x + w.width); expect(Math.max(l.gear1.tipMm, l.gear2!.tipMm)).toBeLessThan(w.height / 2); }
  });
  it('shows the tip that tells the story', () => { expect(view.telling(START)).toBe(2); expect(view.telling(at({ z1: 60, z2: 12 }))).toBe(1); expect(view.telling(PINION_ONLY)).toBe(1); });
  it('a refused input never reaches the drawing', () => { expect(() => checkOf(at({ z1: 20.5 }))).toThrow('whole number'); });
});

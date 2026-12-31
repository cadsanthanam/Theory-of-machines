// Found by the independent review of 22 December 2026. Wrong methods worked out here from the printed questions, by code that imports no model, must be refused
// by the marker. The other tests guard sentences and pictures that were wrong or missing for some inputs.
import { describe, expect, it } from 'vitest';
import { adviceFor } from '../../../src/shared/gears/lesson';
import { markAll } from '../../../src/shared/learning/grade';
import { solveContact } from '../../G03-contact-path-sliding/model';
import { RACKS, items, solved } from '../content';
import { figures } from '../Figures';
import { lesson } from '../lesson';
import * as view from '../view';
import type { Settings } from '../view';

const byId = (id: string) => [...solved, ...items].find((p) => p.id === 'G04-' + id)!, D = Math.PI / 180;
const reply = (id: string, name: string, value: number) => {
  const p = byId(id), at = p.fields.findIndex((f) => f.id === name), values = p.fields.map((f, i) => (i === at ? String(value) : f.kind === 'choice' ? String(f.answer) : String(f.expected))), res = markAll(values, p.fields);
  expect(res.marks[at], `${id} ${name} ${value}`).toBe('wrong'); return p.kind === 'worked' ? '' : adviceFor(p, values, res);
};
const pair = (m: number, zp: number, zw: number, sin: number, cos: number) => { const rp = (m * zp) / 2, rw = (m * zw) / 2, line = (rp + rw) * sin; return { rp, rw, line, wheel: Math.hypot(rw * cos, line), pinion: Math.hypot(rp * cos, line) }; };
const formula = (g: number, k: number, x: number) => (2 * k) / (Math.sqrt(g * g + (1 + 2 * g) * x) - g);

describe('wrong methods are refused', () => {
  it.each([['P1', 5, 17, 51], ['T3', 5, 14, 42]] as const)('%s: largest tip radius and addendum', (id, m, zp, zw) => {
    const s = Math.sin(20 * D), c = Math.cos(20 * D), ok = pair(m, zp, zw, s, c), rad = pair(m, zp, zw, Math.sin(20), Math.cos(20)), swap = pair(m, zp, zw, c, s), tan = pair(m, zp, zw, Math.tan(20 * D), c);
    expect(reply(id, 'largest', rad.wheel)).toContain('radians'); expect(reply(id, 'largest', ok.pinion)).toContain('pinion');
    for (const x of [swap.wheel, tan.wheel, ok.rw * c + ok.line, Math.hypot(ok.rw, ok.line), ok.rw + m, ok.wheel ** 2]) reply(id, 'largest', x);
    expect(reply(id, 'addendum', ok.rp * s * s)).toContain('rack'); expect(reply(id, 'addendum', ok.pinion - ok.rp)).toContain('pinion');
    for (const x of [ok.wheel, ok.wheel - ok.rw * c, (ok.wheel - ok.rw) / m, ok.rp * s, rad.wheel - ok.rw, m]) reply(id, 'addendum', x);
  });
  it.each([['P2', 7 / 4], ['T5', 9 / 4]] as const)('%s: fewest teeth with a wheel', (id, g) => {
    const s = Math.sin(20 * D), z = formula(g, 1, s * s);
    expect(reply(id, 'threshold', 2 / s ** 2)).toContain('rack'); expect(reply(id, 'threshold', formula(g, 1, Math.sin(20) ** 2))).toContain('radians'); expect(reply(id, 'threshold', formula(g, 1, s))).toContain('not squared');
    for (const x of [formula(1 / g, 1, s * s), formula(1, 1, s * s), z / 2, z * g, 2 / (Math.sqrt(g * g + (1 + 2 * g) * s * s) + g), Math.floor(z), Math.ceil(z)]) reply(id, 'threshold', x);
    expect(reply(id, 'least', Math.floor(z))).toContain('rounded down'); expect(reply(id, 'least', 18)).toContain('rack'); reply(id, 'least', 17); reply(id, 'least', z);
  });
  it.each([['P3', 25, 1], ['T6', 14.5, 0.8]] as const)('%s: fewest teeth for a rack-shaped cutter', (id, deg, k) => {
    const s = Math.sin(deg * D), z = (2 * k) / s ** 2;
    expect(reply(id, 'limit', (2 * k) / Math.sin(deg) ** 2)).toContain('radians'); expect(reply(id, 'limit', (2 * k) / s)).toContain('not squared');
    for (const x of [formula(3, k, s * s), formula(1, k, s * s), z / 2, z / k ** 2 * (k === 1 ? 1.1 : 1), 17.1]) reply(id, 'limit', x);
    expect(reply(id, 'least', Math.floor(z))).toContain('rounded down'); reply(id, 'least', 17); reply(id, 'least', 18);
  });
  it('T1 and T4', () => {
    const t1 = pair(3, 13, 52, Math.sin(20 * D), Math.cos(20 * D)), tip = t1.rw + 3, overrun = Math.sqrt(tip ** 2 - (t1.rw * Math.cos(20 * D)) ** 2) - t1.line;
    expect(reply('T1', 'excess', overrun)).toContain('along the line of action'); for (const x of [t1.wheel - t1.rw, (tip - t1.wheel) / 3, t1.pinion - t1.rp - 3, 3 - t1.rp * Math.sin(20 * D) ** 2, 0]) reply('T1', 'excess', x);
    const t4 = pair(1, 20, 20, Math.sin(14.5 * D), Math.cos(14.5 * D)); for (const x of [10 * Math.sin(14.5 * D) ** 2, 2.5 * (t4.wheel - 10), t4.wheel, t4.wheel - t4.rw * Math.cos(14.5 * D), 11 - t4.wheel, 1]) reply('T4', 'addendum', x);
  });
});

describe('questions and figures', () => {
  it('T7 does not say which pairs have interference, and gives no list that leaves them out', () => {
    const q = byId('T7'), text = [q.prompt, ...q.given!].join(' '); expect(text).not.toMatch(/with interference is not given/); expect(q.given!.filter((g) => g.startsWith('Contact ratio of'))).toHaveLength(1); expect(text).toContain('If one of the other pairs has no interference');
  });
  it('every question about a pair in mesh gives the centre distance, the pressure angle and the addendum', () => { for (const p of [...solved, ...items].filter((x) => x.id !== 'G04-T6')) { const text = [p.prompt, ...p.given!].join(' '); expect(text, p.id).toMatch(/standard centre distance/i); expect(text, p.id).toMatch(/pressure angle/i); expect(text, p.id).toMatch(/addendum/i); } expect(lesson.overview.guess).toMatch(/20° and the addendum is 1 module/); });
  it('worked example 3 stands beside its own pinion', () => { expect(byId('W3').figure).toBe('rackW3'); expect(figures).toHaveProperty('rackW3'); expect(RACKS.W3[1]).toBe(16); });
  it('words are explained where they are first needed', () => {
    const body = (id: string) => lesson.concepts.find((c) => c.id === id)!.body.join(' '); expect(lesson.overview.paragraphs.join(' ')).toContain('This is called undercutting.'); expect(body('addendum')).toContain('are called full-depth teeth'); expect(body('cutter')).toContain('The pitch line of a rack is'); expect(body('cutter')).toContain('17 is often accepted in practice'); expect(lesson.concepts.find((c) => c.id === 'teeth')!.check!.replies[2]).toContain('addendum of 1 module');
  });
});

describe('the Experiment', () => {
  const START = view.START, FAILING = view.FAILING;
  it('never says that this topic’s limit holds while the contact ratio is withheld', () => {
    for (const [z1, z2, side] of [[14, 35, 2], [35, 14, 1], [12, 30, 2]] as const) { // the exact largest addendum, and steps of 10⁻¹⁰ module around it
      const p = pair(1, Math.min(z1, z2), Math.max(z1, z2), Math.sin(20 * D), Math.cos(20 * D)), k = p.wheel - p.rw;
      for (let n = -30; n <= 30; n++) { const s: Settings = { ...START, z1, z2, k1: side === 1 ? k + n * 1e-10 : 0.5, k2: side === 2 ? k + n * 1e-10 : 0.5 }, d = view.checkOf(s), g3 = solveContact({ ...view.inputOf(s), omega1_rad_s: 0 }).data!, past = d.classification === 'interference';
        expect(past, `${z1} ${z2} ${n}`).toBe(g3.classification === 'interference'); expect(typeof d.contactRatio === 'number').toBe(!past); expect(/too large/.test(view.wheelSentence(s))).toBe(past); expect(view.wheelSentence(s)).not.toContain('by 0.00 mm'); expect(view.layout(s, 2).tips.some((t) => t.past)).toBe(past); }
    }
  });
  it('says that the next pair works only when it also keeps contact', () => {
    let short = 0; for (const [ratio] of view.RATIOS) if (ratio !== 'Rack') for (const phiDeg of view.PRESSURE_ANGLES) for (const k of [0.5, 0.6, 0.8, 1]) for (let pinion = 8; pinion <= 40; pinion++) { const r = view.wheelFor({ ...view.START2, ratio, phiDeg, k, pinion }); if (!('says' in r) || !r.next) continue; const c = solveContact({ module_m: 0.004, z1: r.next[0], z2: r.next[1], pressureAngle_rad: phiDeg * D, addendumCoefficient1: k, addendumCoefficient2: k, omega1_rad_s: 0 }).data!; expect(r.says.includes('that works'), r.says).toBe(c.classification === 'continuous'); if (c.classification !== 'continuous') short++; }
    expect(short).toBeGreaterThan(0);
  });
  it('the cutter is judged by the addendum of the wheel, whose tips need the space, and its height is said', () => {
    const s: Settings = { ...START, z1: 16, z2: 40, k1: 0.6, k2: 1 }; expect(view.wheelAddendumOf(s)).toBe(1); expect(view.wheelAddendumOf({ ...s, z1: 40, z2: 16, k1: 1, k2: 0.6 })).toBe(1);
    expect(view.cutSentence(4, 16, 20, view.wheelAddendumOf(s))).toBe('A rack-shaped cutter would undercut a gear with 16 teeth. This is for a cutter whose straight part is 1 module high.');
  });
  it('says what is not drawn when a real pinion would be undercut', () => { expect(view.notDrawn(4, 12, 20, 1)).toContain('real gear with 12 teeth. That is not drawn.'); expect(view.notDrawn(4, 18, 20, 1)).toBe(' No undercut is drawn.'); });
  it('a repair counts whichever gear is on the left, but not with another module or a taller tooth', () => {
    expect(view.repairOf({ ...FAILING, z1: 40, z2: 16 })).toBe('teeth'); expect(view.repairSentence({ ...FAILING, z1: 18 + 27, z2: 18 })).not.toContain('no longer 5:2');
    const small: Settings = { ...FAILING, z1: 16, z2: 40, moduleMm: 2 }; expect(view.repairOf(small)).toBeNull(); expect(view.repairSentence(small)).toContain('more than one thing'); expect(view.repairOf({ ...FAILING, k1: 1.2, k2: 0.8 })).toBeNull();
  });
  it('a guess of 17 teeth is told that the wheel would not be whole', () => { expect(view.guessAnswer(view.START2, '17')).toContain('cannot make 5:2 with a whole wheel'); expect(view.guessAnswer(view.START2, '18')).toContain('a smaller one works too'); });
});

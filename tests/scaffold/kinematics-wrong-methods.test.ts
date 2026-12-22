import { describe, expect, it } from 'vitest';
import { feedback, markAll } from '../../src/shared/learning/grade';
import type { Problem } from '../../src/shared/learning/types';
import * as k1 from '../../topics/K01-relative-velocity-four-bar/content';
import * as k2 from '../../topics/K02-slider-crank-velocity/content';
import * as k3 from '../../topics/K03-compound-linkage-velocity/content';
import * as k4 from '../../topics/K04-instantaneous-centres/content';

// A known wrong method must not land inside the band of the right answer (review of 22 December 2026: averaging two speeds passed K01-T7).
// Every wrong value here comes from the small position solvers below and a numerical derivative, never from a production model.
type V = readonly [number, number];
const D = Math.PI / 180, RPM = (2 * Math.PI) / 60, H = 1e-6;
const len = (v: V) => Math.hypot(v[0], v[1]), mix = (a: V, b: V, u: number): V => [a[0] + u * (b[0] - a[0]), a[1] + u * (b[1] - a[1])], minus = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1]];
/** Rate of change of a position (mm) at crank angle `deg` for crank speed `w`, in m/s. */
const rate = (at: (rad: number) => V, deg: number, w: number): V => { const p = at(deg * D + H), q = at(deg * D - H); return [((p[0] - q[0]) / (2 * H)) * (w / 1000), ((p[1] - q[1]) / (2 * H)) * (w / 1000)]; };
const pin = (r: number) => (rad: number): V => [r * Math.cos(rad), r * Math.sin(rad)];

function fourBar([a, b, c, g]: readonly [number, number, number, number], deg: number, w: number) {
  const A = pin(a), B = (rad: number): V => {
    const p = A(rad), ex = g - p[0], ey = -p[1], L = Math.hypot(ex, ey), along = (b * b - c * c + L * L) / (2 * L), up = Math.sqrt(b * b - along * along);
    return [p[0] + (along * ex - up * ey) / L, p[1] + (along * ey + up * ex) / L];
  };
  const vA = rate(A, deg, w), vB = rate(B, deg, w), pA = A(deg * D), pB = B(deg * D), x = pA[0] - (pA[1] * (pB[0] - pA[0])) / (pB[1] - pA[1]);
  const turn = (r: V, v: V) => ((r[0] * v[1] - r[1] * v[0]) / (r[0] ** 2 + r[1] ** 2)) * 1000;
  return { vA, vB, a: len(vA), b: len(vB), ba: len(minus(vB, vA)), w3: turn(minus(pB, pA), minus(vB, vA)), w4: turn(minus(pB, [g, 0]), vB), x };
}
function engine(r: number, l: number, deg: number, w: number) {
  const A = pin(r), B = (rad: number): V => [r * Math.cos(rad) + Math.sqrt(l * l - (r * Math.sin(rad)) ** 2), 0], vA = rate(A, deg, w), vB = rate(B, deg, w), rel = len(minus(vB, vA));
  return { pin: len(vA), piston: Math.abs(vB[0]), part: Math.abs(vA[0]), w3: (-Math.sign(Math.cos(deg * D)) * rel * 1000) / l, rel, x: B(deg * D)[0] };
}
function shaper(d: number, r: number, L: number, deg: number, w: number) {
  const B = (rad: number): V => [r * Math.cos(rad), d + r * Math.sin(rad)], v = rate(B, deg, w), p = B(deg * D), rho = len(p);
  const across = (p[0] * v[1] - p[1] * v[0]) / rho;
  return { pin: len(v), along: Math.abs((p[0] * v[0] + p[1] * v[1]) / rho), across, wl: (across / rho) * 1000, wrongRadius: (across / L) * 1000, whole: (Math.sign(across) * len(v) * 1000) / rho, top: (Math.abs(across) * L) / rho };
}

/** Problem, field, what the learner did, and the value that gives. */
const rows: [string, string, string, number][] = [];
const add = (id: string, field: string, slip: string, value: number) => { rows.push([id, field, slip, value]); };

for (const [id, rig, deg, w, rpm] of [['K01-P1', [40, 110, 80, 120], 70, 12, 0], ['K01-P2', [60, 150, 90, 160], 300, 90 * RPM, 90], ['K01-T3', [35, 90, 75, 100], 60, 10, 0], ['K01-T4', [45, 110, 85, 120], 200, 6, 0]] as const) {
  const s = fourBar(rig, deg, w);
  add(id, 'vA', 'millimetres left as metres', s.a * 1000); if (rpm) add(id, 'vA', 'rev/min used as rad/s', (rpm * rig[0]) / 1000);
  add(id, 'vB', 'v_B taken equal to v_A', s.a); add(id, 'vBA', 'the two speeds subtracted', Math.abs(s.a - s.b));
  add(id, 'w3', 'divided by the rocker length', (Math.sign(s.w3) * s.ba * 1000) / rig[2]); add(id, 'w3', 'sign reversed', -s.w3);
  add(id, 'w4', 'divided by the coupler length', (Math.sign(s.w4) * s.b * 1000) / rig[1]); add(id, 'w4', 'sign reversed', -s.w4);
}
add('K01-T1', 'v', 'rev/min used as rad/s', 240 * 0.045); add('K01-T1', 'v', 'not divided by 60', 240 * 2 * Math.PI * 0.045);
{
  const s = fourBar([30, 60, 70, 80], 120, 10), q = fourBar([30, 60, 70, 80], 30, 10);
  add('K01-T5', 'vB', 'the given value left unscaled', s.b); add('K01-T5', 'w4', 'the given value left unscaled', s.w4); add('K01-T5', 'w4', 'sign reversed', -1.5 * s.w4);
  add('K01-T7', 'vP', 'the two speeds averaged', 0.75 * q.a + 0.25 * q.b); add('K01-T7', 'vP', 'the fraction measured from b', len(mix(q.vB, q.vA, 0.25))); add('K01-T7', 'vP', 'sizes added', q.a + 0.25 * q.ba);
  add('K01-T8', 'vM', 'the two speeds averaged', (q.a + q.b) / 2); add('K01-T8', 'vM', 'the midpoint of ob taken', q.b / 2);
}
for (const [id, r, l, deg, w, rpm] of [['K02-P1', 50, 200, 120, 40, 0], ['K02-P2', 75, 300, 30, 600 * RPM, 600], ['K02-T1', 50, 200, 35, 80, 0], ['K02-T2', 60, 180, 210, 40, 0], ['K02-T5', 45, 160, 50, 900 * RPM, 900], ['K02-T6', 100, 300, 110, 250 * RPM, 250]] as const) {
  const s = engine(r, l, deg, w);
  add(id, 'pin', 'millimetres left as metres', s.pin * 1000); add(id, 'piston', 'the pin speed given', s.pin); add(id, 'piston', 'the part of v_A along the stroke only', s.part);
  if (rpm) { add(id, 'pin', 'rev/min used as rad/s', (rpm * r) / 1000); add(id, 'piston', 'rev/min used as rad/s', s.piston / RPM); }
  add(id, 'w3', 'divided by the crank length', (Math.sign(s.w3) * s.rel * 1000) / r); add(id, 'w3', 'sign reversed', -s.w3);
}
{
  const s = engine(55, 220, 40, 480 * RPM), q = engine(80, 280, 125, 150 * RPM), w = 480 * RPM;
  add('K02-T3', 'theta', 'the quarter turn', 90); add('K02-T3', 'theta', 'the middle of the stroke', Math.acos(-40 / (2 * 140) * -1) / D);
  add('K02-T7', 'rel', 'the crank speed only', w); add('K02-T7', 'rel', 'the sizes subtracted', w - Math.abs(s.w3)); add('K02-T7', 'rub', 'the crank speed only', w * 0.012); add('K02-T7', 'rub', 'the diameter used', (w - s.w3) * 0.024);
  add('K02-T8', 'rel', 'the crank speed used', 150 * RPM); add('K02-T8', 'rel', 'the crank and rod difference used', 150 * RPM - q.w3); add('K02-T8', 'rub', 'the diameter used', Math.abs(q.w3) * 0.018);
}
for (const [id, d, r, L, deg, w, ram] of [['K03-P1', 260, 110, 280, 230, 4, true], ['K03-P2', 160, 60, 220, 315, 60 * RPM, true], ['K03-T3', 220, 80, 200, 50, 40 * RPM, false], ['K03-T4', 180, 90, 160, 250, 3, false]] as const) {
  const s = shaper(d, r, L, deg, w);
  add(id, 'pin', 'millimetres left as metres', s.pin * 1000); add(id, 'along', 'the whole pin speed', s.pin); add(id, 'across', 'the whole pin speed', s.pin);
  add(id, 'along', 'the two parts exchanged', Math.abs(s.across)); add(id, 'across', 'the two parts exchanged', s.along);
  add(id, 'wl', 'the whole pin speed turns the lever', s.whole); add(id, 'wl', 'divided by the distance to P', s.wrongRadius); add(id, 'wl', 'sign reversed', -s.wl);
  if (ram) { add(id, 'ram', 'the pin speed given', s.pin); add(id, 'ram', 'the speed of the rod pin P given', s.top); }
}
{
  const w = 40 * RPM, lean = Math.asin(100 / 250), top = 30 * RPM * 0.1;
  add('K03-T5', 'cut', 'divided by d', (w * 80) / 240); add('K03-T5', 'cut', 'the two positions exchanged', (w * 80) / 160); add('K03-T5', 'back', 'the two positions exchanged', (w * 80) / 320); add('K03-T5', 'ratio', 'no difference seen', 1); add('K03-T5', 'ratio', 'the ratio turned over', 0.5);
  add('K03-T6', 'cut', 'the pin speed given', top); add('K03-T6', 'back', 'the pin speed given', top); add('K03-T6', 'ratio', 'the ratio of the times', (Math.PI + 2 * lean) / (Math.PI - 2 * lean)); add('K03-T6', 'ratio', 'the ratio turned over', 150 / 350);
}
{
  const p = fourBar([50, 120, 100, 150], 45, 8), a = fourBar([55, 130, 100, 140], 135, 5), b = fourBar([40, 120, 90, 130], 250, 8), e = engine(50, 175, 50, 80), shaft = e.x / Math.cos(50 * D);
  add('K04-P1', 'd12', 'measured from O4', 150 - p.x); add('K04-P1', 'w4', 'the ratio turned over', (8 * (150 - p.x)) / Math.abs(p.x));
  add('K04-P2', 'w', 'multiplied by the radius', 2 * 0.3); add('K04-P2', 'top', 'the hub speed given', 2); add('K04-P2', 'side', 'the hub speed given', 2); add('K04-P2', 'side', 'the top speed given', 4);
  add('K04-P2', 'n4', 'one centre for each link', 4); add('K04-P2', 'n4', 'each pair counted twice', 12); add('K04-P2', 'n6', 'one centre for each link', 6); add('K04-P2', 'n6', 'each pair counted twice', 30);
  add('K04-T1', 'top', 'the hub speed given', 3); add('K04-T1', 'side', 'the hub speed given', 3); add('K04-T1', 'side', 'the top speed given', 6);
  add('K04-T2', 'x', 'the crank pin given', 50 * Math.cos(50 * D)); add('K04-T2', 'y', 'the crank pin given', 50 * Math.sin(50 * D)); add('K04-T2', 'd', 'measured from the shaft', shaft); add('K04-T2', 'w3', 'the distance measured from the shaft', (80 * 50) / shaft); add('K04-T2', 'w3', 'a sign given where the size is asked', e.w3);
  add('K04-T3', 'n5', 'one centre for each link', 5); add('K04-T3', 'n5', 'each pair counted twice', 20); add('K04-T3', 'n6', 'one centre for each link', 6); add('K04-T3', 'n6', 'each pair counted twice', 30);
  add('K04-T5', 'x', 'the distance without its sign', Math.abs(a.x)); add('K04-T5', 'x', 'measured from O4', 140 - a.x); add('K04-T5', 'w4', 'the ratio turned over', (5 * (140 - a.x)) / Math.abs(a.x));
  add('K04-T6', 'x', 'measured from O4', 130 - b.x); add('K04-T6', 'x', 'sign reversed', -b.x); add('K04-T6', 'w4', 'the ratio turned over', (8 * (130 - b.x)) / b.x); add('K04-T6', 'w4', 'one decimal, 4 percent high', 1.15);
  add('K04-T7', 'w4', 'the ratio turned over', (15 * 56) / 24); add('K04-T8', 'v', 'millimetres left as metres', 120 * 38);
}

const all = new Map<string, Problem>([k1, k2, k3, k4].flatMap((t) => [...t.solved, ...t.items]).map((p) => [p.id, p]));
describe('K01 to K04: a known wrong method is refused, and the learner gets the slip of the item, not a general sentence', () => {
  const used = rows.filter(([id, field]) => all.get(id)?.fields.some((f) => f.id === field));
  it.each(used)('%s %s: %s', (id, fieldId, _slip, value) => {
    const p = all.get(id)!, field = p.fields.find((f) => f.id === fieldId)!, typed = [value.toFixed(5)], result = markAll(typed, [field]);
    expect(result.marks, `${value}`).toEqual(['wrong']);
    const said = feedback([field], typed, result, p.slip);
    expect(said.startsWith(`${field.label} · ${field.slip || p.slip}`), said).toBe(true);
  });
  it('covers every number the learner is asked for in the practice problems and items', () => {
    const seen = new Set(used.map(([id, field]) => id + ' ' + field));
    const asked = [...all.values()].filter((p) => p.kind !== 'worked').flatMap((p) => p.fields.filter((f) => f.kind === 'number').map((f) => p.id + ' ' + f.id));
    expect(asked.filter((x) => !seen.has(x))).toEqual([]);
  });
  it('every wrong option of a choice about the mechanism has its own slip, and the right one has none', () => {
    for (const [id, field] of [['K01-T1', 'dir'], ['K01-T2', 'arrow'], ['K01-T6', 'statement'], ['K02-T4', 'reason'], ['K03-T1', 'order'], ['K03-T2', 'next'], ['K04-T4', 'i14'], ['K04-T4', 'left']]) {
      const f = all.get(id!)!.fields.find((x) => x.id === field)!;
      if (f.kind !== 'choice') throw new Error('not a choice');
      expect(f.slips, id).toHaveLength(f.options.length);
      f.slips!.forEach((s, i) => expect(s.length > 10, `${id} option ${i}`).toBe(i !== f.answer));
    }
  });
});

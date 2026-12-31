// Named wrong methods against the marker (independent review, 22 December 2026). Every value is worked out here from the figures printed in the question,
// with plain formulas and without the model, so a tolerance that is too wide or a slip with a wrong value is found.
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { adviceFor } from '../../../src/shared/gears/lesson';
import { markAll, markField } from '../../../src/shared/learning/grade';
import { CASES, items, solved } from '../content';
import { figures } from '../Figures';
import { lesson } from '../lesson';

const all = [...solved, ...items], byId = (id: string) => all.find((p) => p.id === 'G03-' + id)!, D = Math.PI / 180, RPM = Math.PI / 30;
const fieldOf = (id: string, name: string) => byId(id).fields.find((f) => f.id === name)!;
const answers = (id: string) => byId(id).fields.map((f) => (f.kind === 'choice' ? String(f.answer) : f.expected.toFixed(f.decimals)));
const mark = (id: string, name: string, v: number) => markField(String(v), fieldOf(id, name));
const reply = (id: string, name: string, v: number) => { const p = byId(id), values = answers(id).map((x, k) => (p.fields[k]!.id === name ? String(v) : x)); return adviceFor(p, values, markAll(values, p.fields)); };

/** Problem, field, the slip, the value it gives, and words of the reply that name it (null: refused, without a reply of its own). */
const rows: [string, string, string, number, RegExp | null][] = [];
const add = (id: string, field: string, slip: string, value: number, says: RegExp | null) => { rows.push([id, field, slip, value, says]); };
const part = (r: number, m: number, k: number, cos: number, sin: number) => Math.sqrt((r + k * m) ** 2 - (r * cos) ** 2) - r * sin;
for (const [id, m, z1, z2, phi] of [['P1', 6, 21, 56, 20], ['P2', 5, 20, 45, 20], ['T1', 4, 25, 40, 20]] as const) {
  const r1 = (m * z1) / 2, r2 = (m * z2) / 2, c = Math.cos(phi * D), s = Math.sin(phi * D), KP = part(r2, m, 1, c, s), PL = part(r1, m, 1, c, s), g = KP + PL, cr = Math.cos(phi), sr = Math.sin(phi), rad = [part(r2, m, 1, cr, sr), part(r1, m, 1, cr, sr)] as const, has = (f: string) => byId(id).fields.some((x) => x.id === f);
  add(id, 'path', 'only the approach', KP, /only the path of approach/); add(id, 'path', 'only the recess', PL, /only the path of recess/); add(id, 'path', 'the arc for the path', g / c, /this is the arc/); add(id, 'path', 'calculator in radians', rad[0] + rad[1], /radians/);
  add(id, 'path', 'r sin φ not taken away', g + (r1 + r2) * s, /not taken away/); add(id, 'path', 'the parts subtracted', KP - PL, /subtracted/); add(id, 'path', 'two addenda', 2 * m, null); add(id, 'path', 'the base pitch', Math.PI * m * c, null); add(id, 'path', 'the root circle in place of the base circle', Math.sqrt((r2 + m) ** 2 - (r2 - 1.25 * m) ** 2) + Math.sqrt((r1 + m) ** 2 - (r1 - 1.25 * m) ** 2) - (r1 + r2) * s, null);
  if (has('approach')) { add(id, 'approach', 'the other gear', PL, /path of recess/); add(id, 'approach', 'from N2', KP + r2 * s, /distance from N2/); add(id, 'approach', 'the addendum', m, /only the addendum/); add(id, 'approach', 'calculator in radians', rad[0], /radians/); add(id, 'approach', 'cos for sin', Math.abs(Math.sqrt((r2 + m) ** 2 - (r2 * c) ** 2) - r2 * c), null); }
  if (has('recess')) { add(id, 'recess', 'the other gear', KP, /path of approach/); add(id, 'recess', 'from N1', PL + r1 * s, /distance from N1/); add(id, 'recess', 'calculator in radians', rad[1], /radians/); }
  if (has('arc')) { add(id, 'arc', 'the path for the arc', g, /path of contact, along/); add(id, 'arc', 'multiplied by cos φ', g * c, /multiplied/); add(id, 'arc', 'divided by sin φ', g / s, null); add(id, 'arc', 'calculator in radians', g / cr, /radians/); add(id, 'arc', 'the circular pitch', Math.PI * m, null); }
  if (has('turn')) { add(id, 'turn', 'left in radians', g / (r1 * c), /angle in radians/); add(id, 'turn', 'the pitch radius', g / r1 / D, /pitch radius/); add(id, 'turn', 'the driven gear', g / (r2 * c) / D, /driven gear/); }
  if (has('ratio')) { add(id, 'ratio', 'the circular pitch', g / (Math.PI * m), /circular pitch/); add(id, 'ratio', 'upside down', (Math.PI * m * c) / g, /upside down/); add(id, 'ratio', 'the arc over the base pitch', g / c / (Math.PI * m * c), null); add(id, 'percent', 'the other share', 100 * (2 - g / (Math.PI * m * c)), /smaller number/); }
}
{ const g = 6.475 + 6.102, rb = 37.5 * Math.cos(20 * D); add('T2', 'turn', 'left in radians', g / rb, /angle in radians/); add('T2', 'turn', 'the pitch radius', g / 37.5 / D, /pitch radius/); add('T2', 'turn', 'the driven gear', ((g / rb) * 0.6) / D, /driven gear/); }
{ const g = 8.327 + 7.967, pb = 11.809, c = Math.cos(20 * D); add('T3', 'ratio', 'the circular pitch', (g / pb) * c, /circular pitch/); add('T3', 'ratio', 'upside down', pb / g, /upside down/); add('T3', 'ratio', 'only the approach', 8.327 / pb, /only the path of approach/); add('T3', 'percent', 'the other share', 100 * (2 - g / pb), /smaller number/); add('T3', 'percent', 'as a decimal', g / pb - 1, /decimal number/); }
{ const g = 19.524, p = Math.PI * 3, e = g / (p * Math.cos(14.5 * D)); add('T4', 'ratio', 'the circular pitch', g / p, /circular pitch/); add('T4', 'ratio', 'divided by the module', g / 3, /divided by the module/); add('T4', 'percent', 'the other share', 100 * (3 - e), /smaller number/); add('T4', 'percent', 'the whole ratio', 100 * e, /whole contact ratio/); }
for (const [id, field, z1, z2, n, s] of [['P3', 'first', 20, 32, 600, 10.554], ['P3', 'last', 20, 32, 600, 10.038], ['P3', 'point', 20, 32, 600, 8], ['T5', 'speed', 24, 60, 1000, 6], ['T6', 'speed', 26, 39, 900, 7.566]] as const) {
  const w1 = n * RPM, w2 = (w1 * z1) / z2, v = ((w1 + w2) * s) / 1000;
  add(id, field, 'ω1 − ω2', ((w1 - w2) * s) / 1000, /subtracted/); add(id, field, 'ω1 only', (w1 * s) / 1000, /only the speed of the driver/); add(id, field, 'rev/min', v / RPM, /rev\/min/); add(id, field, 'millimetres', v * 1000, /millimetres/); add(id, field, 'ω2 the wrong way up', ((w1 + (w1 * z2) / z1) * s) / 1000, null); add(id, field, 'ω2 only', (w2 * s) / 1000, null); add(id, field, '2π left out', ((n / 60) * (1 + z1 / z2) * s) / 1000, null);
}
add('T6', 'speed', 'the last contact', (900 * RPM * (1 + 26 / 39) * 7.178) / 1000, /last contact/);

describe('a wrong method is refused, and a known one is named', () => {
  it.each(rows)('%s %s: %s', (id, field, _slip, value, says) => { expect(mark(id, field, value)).toBe('wrong'); if (says) expect(reply(id, field, value)).toMatch(says); });
  it('a contact ratio rounded to two decimals is right, and so is the share that follows from it', () => {
    for (const id of ['P2', 'T3', 'T4']) { const f = fieldOf(id, 'ratio'); if (f.kind !== 'number') throw new Error(id); const rounded = Number(f.expected.toFixed(2)); expect(mark(id, 'ratio', rounded), id).toBe('right'); expect(mark(id, 'percent', 100 * (rounded - Math.floor(rounded))), id).toBe('right'); }
  });
  it('the turn of the second question can be told from the turn of the driven gear, because both tooth counts are given', () => { expect(byId('T2').given!.join(' ')).toMatch(/Driven gear: 50 teeth/); });
});

describe('the pictures and the words agree with the case they stand beside', () => {
  it('the contact ratio example shows its own pair, not the chapter pair', () => { const html = renderToStaticMarkup(<>{figures[byId('W2').figure!]}</>), { z1, z2 } = CASES.W2; expect(html).toContain(`${z1} teeth drive ${z2}.`); });
  it('a strip says over which stretch the share of the time is counted', () => { for (const k of ['strip', 'stripShort']) expect(renderToStaticMarkup(<>{figures[k]}</>)).toContain('from one first contact to the next'); expect(lesson.concepts.find((c) => c.id === 'ratio')!.body.join(' ')).toContain('from the first contact of one pair to the first contact of the next pair'); });
  it('each new term is explained in the idea sentence, above the formulas and the check that use it', () => {
    const gist = (id: string) => lesson.concepts.find((c) => c.id === id)!.gist; expect(gist('path')).toMatch(/path of approach.*path of recess/); expect(gist('arc')).toContain('arc of contact is'); expect(gist('ratio')).toContain('contact ratio tells'); expect(gist('slide')).toContain('sliding speed is');
  });
  it('the first quick check is not answered by the captions above it', () => { const html = renderToStaticMarkup(<>{figures.ends}</>).toLowerCase(); for (const o of lesson.concepts[0]!.check!.options) expect(html).not.toContain(o.replace(/\.$/, '').toLowerCase()); });
  it('rules about moving the shafts and about tips carry their condition', () => { const text = JSON.stringify(lesson); expect(text).not.toMatch(/normal pair|line of push/i); expect(text).toMatch(/If no tip reaches past N1 or N2 at the standard distance, moving the shafts apart shortens/); });
});

import { describe, expect, it } from 'vitest';
import * as k1 from '../../topics/K01-relative-velocity-four-bar/content';
import * as k2 from '../../topics/K02-slider-crank-velocity/content';
import * as k3 from '../../topics/K03-compound-linkage-velocity/content';
import * as k4 from '../../topics/K04-instantaneous-centres/content';

// A learner who types a printed sum into a calculator must get the printed result. This test reads the sums out of the learner text itself and works
// them again from the printed figures; it uses no model. K01 to K04 only: the other topics have not been written to this rule.
const NUM = '\\d+(?:\\.\\d+)?';
/** The longest run of numbers, operators, brackets and trigonometric functions that ends the text, with stray brackets at its start removed. */
function lastSum(text: string): string {
  let sum = new RegExp('(?:[\\d.()+−×/√²°π\\s]|(?:sin|cos|tan)(?:⁻¹)?)+$').exec(text)?.[0]?.trim() ?? '';
  for (;;) {
    const open = [...sum].reduce((n, c) => (n < 0 ? n : n + (c === '(' ? 1 : c === ')' ? -1 : 0)), 0);
    if (open < 0) sum = sum.slice(sum.indexOf(')') + 1).trim(); else if (/^[.×/+]/.test(sum)) sum = sum.slice(1).trim(); else return open === 0 ? sum : '';
  }
}
/** Works a printed sum; angles are in degrees. */
export function work(sum: string): number {
  const code = sum.replace(/π/g, '(P)').replace(new RegExp(`(${NUM})\\(P\\)`, 'g'), '$1*(P)')
    .replace(new RegExp(`(${NUM})²`, 'g'), '(($1)**2)').replace(/\(([^()]*)\)²/g, '((($1))**2)')
    .replace(/(sin|cos|tan)⁻¹/g, ' a$1').replace(new RegExp(`(?<!a)(sin|cos|tan) (${NUM})°`, 'g'), '$1($2)').replace(/(?<!a)(sin|cos|tan)\(([^()]*)°\)/g, '$1($2)')
    
    .replace(/°/g, '').replace(/√/g, 'root').replace(/−/g, '-').replace(/×/g, '*').replace(new RegExp(`(${NUM}|\\)) +(?=a?(?:sin|cos|tan)|\\()`, 'g'), '$1*');
  if (!/^(?:[\d.()+*/\s-]|P|root|a?(?:sin|cos|tan))+$/.test(code)) throw new Error('cannot read the sum: ' + sum);
  const D = Math.PI / 180;
  // the text is checked against the short list of tokens above, and it comes from this repository
  return new Function('P', 'root', 'sin', 'cos', 'tan', 'asin', 'acos', 'atan', 'return ' + code)(Math.PI, Math.sqrt, (x: number) => Math.sin(x * D), (x: number) => Math.cos(x * D), (x: number) => Math.tan(x * D),
    (x: number) => Math.asin(x) / D, (x: number) => Math.acos(x) / D, (x: number) => Math.atan(x) / D) as number;
}
const value = (s: string) => Number(s.replace('−', '-'));
/** Every "sum = result" of a text, and every "(sum, sum) = (result, result)". */
function sums(text: string): { sum: string; result: string }[] {
  const out: { sum: string; result: string }[] = [];
  for (const m of text.matchAll(/\(([^(),]+), ([^(),]+)\) = \((−?[\d.]+), (−?[\d.]+)\)/g)) out.push({ sum: m[1]!, result: m[3]! }, { sum: m[2]!, result: m[4]! });
  for (const m of text.matchAll(/=/g)) {
    const before = text.slice(0, m.index).trim();
    const after = new RegExp(`^ (−?${NUM})°?(?=$|[.,;:)]| (?:m|mm|rad|along|and|above|on)\\b|[.] )`).exec(text.slice(m.index + 1)), sum = lastSum(before);
    // an equation still holding an unknown, such as 3.5 + v_BA cos 11° = 0, is not a sum
    if (/[A-Za-z]_[A-Z]+$/.test(before.slice(0, before.length - sum.length).trim())) continue;
    if (after && /[×/+√]|\d −|sin|cos|tan/.test(sum) && /\d/.test(sum)) out.push({ sum, result: after[1]! });
  }
  return out;
}
const holds = ({ sum, result }: { sum: string; result: string }) => Math.abs(work(sum) - value(result)) <= 0.5 * 10 ** -(result.split('.')[1] ?? '').length + 1e-9;

describe('the reader of printed sums', () => {
  it('finds a sum, works it in degrees, and refuses a wrong last digit', () => {
    expect(sums('ω_L = 0.30 / 0.291 = 1.01 rad/s, anticlockwise.')).toEqual([{ sum: '0.30 / 0.291', result: '1.01' }]);
    expect(holds({ sum: '0.30 / 0.291', result: '1.01' })).toBe(false); expect(holds({ sum: '0.30 / 0.291', result: '1.03' })).toBe(true);
    expect(work('−(−0.5 cos 60° + 2 sin 30°) / √(3² + 4²)')).toBeCloseTo(-0.15, 12); expect(work('120 × 2π / 60')).toBeCloseTo(12.566370614, 8);
    expect(work('90 − tan⁻¹(1.00 / (3 − 2))')).toBeCloseTo(45, 12); expect(sums('at (30 cos 60°, 30 sin 30°) = (15.00, 15.00).')).toHaveLength(2);
  });
});
describe('K01 to K04: every printed sum gives the printed result, worked from the printed figures', () => {
  for (const [name, topic, least] of [['K01', k1, 40], ['K02', k2, 28], ['K03', k3, 40], ['K04', k4, 22]] as const) {
    it(`${name}: worked steps and explanations`, () => {
      const texts = [...topic.solved, ...topic.items].flatMap((p) => [...(p.methods ?? []).flatMap((m) => m.steps), p.explanation, p.slip].map((text) => [p.id, text] as const));
      const found = texts.flatMap(([id, text]) => sums(text).map((s) => ({ id, ...s })));
      expect(found.filter((s) => !holds(s)).map((s) => `${s.id}: ${s.sum} = ${work(s.sum)}, printed ${s.result}`)).toEqual([]);
      expect(found.length).toBeGreaterThanOrEqual(least); // a reader that finds nothing proves nothing
    });
    it(`${name}: each method "By the equations" arrives at every marked number of its problem, to the printed digit`, () => {
      const worked = topic.solved.filter((p) => p.kind === 'worked');
      expect(worked).toHaveLength(2);
      for (const p of worked) {
        const reached = [...p.methods!.find((m) => m.name === 'By the equations')!.steps.join(' ').matchAll(new RegExp(NUM, 'g'))].map((m) => Number(m[0]));
        for (const f of p.fields) if (f.kind === 'number') expect(reached.some((x) => Math.abs(x - Math.abs(f.expected)) <= 0.5 * 10 ** -f.decimals), `${p.id} ${f.id} ${f.expected}`).toBe(true);
      }
    });
  }
});

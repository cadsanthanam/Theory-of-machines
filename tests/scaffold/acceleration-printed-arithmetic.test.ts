import { describe, expect, it } from 'vitest';
import * as k5 from '../../topics/K05-four-bar-acceleration/content';
import * as k6 from '../../topics/K06-slider-crank-acceleration/content';
import * as k7 from '../../topics/K07-coriolis-acceleration/content';
import type { Problem } from '../../src/shared/learning/types';

// Every printed sum of the acceleration topics, worked out again from the figures the learner sees. It does not import a model: it reads the text only.
const TOKEN = /\s+|\d+(?:\.\d+)?|π|sin|cos|[()+−×÷/√²°]/y;
/** Pieces of a sentence that are pure arithmetic, as text. */
const js = (s: string): string => {
  let t = s.replace(/−/g, '-').replace(/×/g, '*').replace(/÷/g, '/').replace(/(\d)π/g, '$1*PI');
  t = t.replace(/(\d+(?:\.\d+)?|\([^()]*\))²/g, '($1**2)').replace(/(sin|cos)\s*\(?(-?\d+(?:\.\d+)?)°\)?/g, (_, fn: string, a: string) => `${fn}((${a})*PI/180)`);
  return t.replace(/√\(/g, 'sqrt(').replace(/(\d)°/g, '$1').replace(/- *-/g, '- -');
};
const value = (s: string): number | null => {
  const t = s.trim(); if (!/\d/.test(t)) return null;
  TOKEN.lastIndex = 0; while (TOKEN.lastIndex < t.length) { if (!TOKEN.test(t)) return null; }
  try { return new Function('sin', 'cos', 'sqrt', 'PI', `return (${js(t)});`)(Math.sin, Math.cos, Math.sqrt, Math.PI) as number; } catch { return null; }
};
/** Pairs "expression = printed number" of a text: the longest arithmetic tail before the sign and the number after it. */
function sums(text: string): { shown: string; got: number; printed: string }[] {
  const parts = text.split(' = '), out: { shown: string; got: number; printed: string }[] = [];
  for (let i = 1; i < parts.length; i++) {
    const printed = /^[−]?\d+(?:\.\d+)?/.exec(parts[i]!)?.[0]; if (!printed) continue;
    const rest = parts[i]!.slice(printed.length); if (rest !== '' && !/^(\s*(m\/s|rad|m\b|percent|°)|[.,°]|\s*$)/.test(rest)) continue; // the number is the start of a further expression
    const words = parts[i - 1]!.replace(/°\s*$/, '°').split(' ');
    let best: string | null = null;
    for (let k = words.length - 1; k >= 0; k--) { const tail = words.slice(k).join(' '); if (/[×÷√²+/]|\d −/.test(tail) && value(tail) !== null) best = tail; }
    if (best) out.push({ shown: best, got: value(best)!, printed });
  }
  return out;
}
const texts = (p: Problem) => [...(p.methods ?? []).flatMap((m) => m.steps), p.slip, p.explanation];

describe.each([['K05', [...k5.solved, ...k5.items], 30], ['K06', [...k6.solved, ...k6.items], 30], ['K07', [...k7.solved, ...k7.items], 40]] as const)('%s printed arithmetic', (_, problems, least) => {
  it('reproduces from the figures shown, to the last printed digit', () => {
    let n = 0; const wrong: string[] = [];
    for (const p of problems) for (const t of texts(p)) for (const s of sums(t)) {
      n++; const target = Number(s.printed.replace('−', '-')), d = (s.printed.split('.')[1] ?? '').length;
      if (Math.abs(s.got - target) > 0.5 * 10 ** -d * (1 + 1e-6)) wrong.push(`${p.id}: ${s.shown} = ${s.got}, printed ${s.printed}`);
    }
    expect(wrong).toEqual([]); expect(n).toBeGreaterThanOrEqual(least);
  });
});
it('the reader finds a wrong product', () => {
  const [s] = sums('The Coriolis part is 2 × 0.898 × 0.206 = 0.369 m/s².'); expect(s!.got).toBeCloseTo(0.37, 3); expect(Math.abs(s!.got - 0.369)).toBeGreaterThan(0.0005);
  expect(sums('h = 0.040 × sin 45° = 0.02828 m')[0]!.got).toBeCloseTo(0.0282843, 6); expect(sums('q = √(0.140² − 0.02828²) = 0.13711 m')[0]!.got).toBeCloseTo(0.137114, 5);
});
it('K05: the printed x and y equations hold when the printed angular accelerations are put in', () => {
  let n = 0;
  for (const p of k5.solved.filter((x) => x.kind === 'worked')) {
    const get = (id: string) => { const f = p.fields.find((x) => x.id === id)!; if (f.kind !== 'number') throw new Error(id); return f.expected.toFixed(4).replace('-', '−'); };
    const put = (s: string) => value(s.replace(/ α3/g, ` × (${get('alpha3')})`).replace(/ α4/g, ` × (${get('alpha4')})`))!;
    for (const step of p.methods![1]!.steps) for (const m of step.matchAll(/(?:Along [xy]: |left: |and )([^=:]*α3[^=]*) = ([^=]*?)(?=[,.]\s|\.$)/g)) { n++; expect(Math.abs(put(m[1]!) - put(m[2]!)), `${p.id}: ${m[0]}`).toBeLessThan(0.002); }
  }
  expect(n).toBe(12); // four equations in each of three worked examples
});

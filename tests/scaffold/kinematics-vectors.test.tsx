import { expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { Plate } from '../../src/shared/plant/bench/Plate';
import { bench as k1 } from '../../topics/K01-relative-velocity-four-bar/bench';
import { bench as k2 } from '../../topics/K02-slider-crank-velocity/bench';
import { bench as k3 } from '../../topics/K03-compound-linkage-velocity/bench';
import { bench as k4 } from '../../topics/K04-instantaneous-centres/bench';
import { bench as k5 } from '../../topics/K05-four-bar-acceleration/bench';
import { bench as k6 } from '../../topics/K06-slider-crank-acceleration/bench';
import { bench as k7 } from '../../topics/K07-coriolis-acceleration/bench';
for (const make of [k1, k2, k3, k4, k5, k6, k7]) {
  it(
    make().id + ' applies the declared vector scales to the SVG overlay without reflecting the physical direction',
    () => {
      const scales = new Map<string, number>();
      for (const choice of [0, 1, 2, 3]) {
        const s = make(choice);
        for (const t of [...s.stops, 0.099, 0.35, 0.875]) {
          const f = s.frame(t);
          const markup = renderToStaticMarkup(<Plate s={s} f={f} phase={t < 0.5 ? 1 : 2} paint={false} />);
          const arrows = markup.split('data-arrow-kind="').slice(1);
          if (!arrows.length && t < 0.5) continue;
          expect(arrows.length).toBe(f.arrows?.length ?? 0);
          for (const [i, v] of (f.arrows ?? []).entries()) {
            const group = arrows[i]!;
            const scaleId = v.kind === 'Δv' ? 'v' : v.kind;
            if (scales.has(scaleId)) expect(v.max).toBe(scales.get(scaleId));
            scales.set(scaleId, v.max);
            const [x, y] = v.value;
            const length = Math.hypot(x, y);
            const display = (108 * length) / Number(v.max.toPrecision(3));
            if (length < 1e-10) {
              expect(group).toContain('>0</text>');
              continue;
            }
            if ((108 * length) / v.max < 8) {
              expect(group).toContain('data-small-vector="' + v.kind + '"');
              const reading=scaleId==='v' ? (length<0.005 ? '&lt;0.005 m/s' : speed(length)) : acc(length);
              expect(group).toContain(reading);
              continue;
            }
            const angle = Number(group.match(/rotate\(([-.\d+e]+)\)/i)?.[1]);
            const pixels = Number(group.match(/M0 0 H([-.\d+e]+)/i)?.[1]);
            expect(Math.abs(angle + (Math.atan2(y, x) * 180) / Math.PI)).toBeLessThan(0.5);
            expect(Math.abs(pixels - display)).toBeLessThan(1);
          }
        }
      }
    },
  );
}

import { acc, speed, trace } from '../../src/shared/plant/bench/spec';
import { derivations } from '../../src/shared/plant/bench/Glossary';
for (const make of [k1, k2, k3, k4, k5, k6, k7]) {
  it(make().id + ' uses the model clock, concise outcomes and only kinematic claims', () => {
    for (const choice of [0, 1, 2, 3]) {
      const s = make(choice);
      expect(s.outcome.split(/[.?!] +/)).toHaveLength(1);
      expect(
        s.outcome.match(/\d+(?:\.\d+)?(?:%| times| mm| rad\/s| m\/s²?| s|°)|\b(?:twice|half)\b/gi)?.length ?? 0,
      ).toBeLessThanOrEqual(2);
      for (const text of [
        s.question,
        ...s.guess,
        s.badge,
        s.instruction,
        ...s.captions,
        s.outcome,
        ...s.why,
        ...s.cases,
        ...s.cards,
        s.learned,
        ...s.machine,
        ...s.term,
        ...derivations[s.id]!,
      ]) {
        expect(text).not.toMatch(/\b(force|load|power|stress|wear|comfort|leverage|push|pull|whip)\b/i);
        for (const sentence of text.split(/[.?!] +/))
          expect(sentence.trim().split(/\s+/).length, text).toBeLessThanOrEqual(25);
      }
      const rows = trace(s);
      rows.forEach((row, j) =>
        row.forEach((pos, i) => expect(pos).toEqual(s.frame(Math.min(1, i * s.interval)).traces![j])),
      );
    }
  });
}
it('reports a peak over the path already travelled, independent of frame sampling or scrub order', () => {
  for (const make of [k1, k2])
    for (const choice of [0, 1, 2, 3]) {
      const s = make(choice);
      for (const t of [1, 0.2, 0.65, 0.9]) {
        const speed = Number(s.frame(t).best!.split(' ')[0]);
        const sampled = Math.max(
          ...Array.from({ length: 101 }, (_, i) => Math.hypot(...s.frame((t * i) / 100).arrows!.at(-1)!.value)),
        );
        expect(Math.abs(speed - sampled)).toBeLessThan(0.006);
      }
    }
});

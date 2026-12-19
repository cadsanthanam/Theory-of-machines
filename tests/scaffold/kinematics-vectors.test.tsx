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
            const scaleId = s.id === 'K05' && v.kind === 'v' && t < 0.5 ? 'approach' : v.kind;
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
              expect(group).toContain(length.toPrecision(2));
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

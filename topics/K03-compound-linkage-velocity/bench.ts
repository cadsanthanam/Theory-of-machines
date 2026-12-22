import type { Spec, V } from '../../src/shared/plant/bench/spec';
import { O, rad, wrap, times, bar, pin, block, speed, norm, polar, add, quantity } from '../../src/shared/plant/bench/spec';
import { velocitiesAt, peakRamSpeeds, PRESET, PRESET_OMEGA } from './model';
import { shaperVelocityRun } from './run';
export function bench(choice = 0): Spec {
  const s = choice === 1 ? { ...PRESET, rMm: 60 } : PRESET,
    w = PRESET_OMEGA,
    a = Math.asin(s.rMm / s.dMm) / rad;
  const start = -a,
    cut = (180 + 2 * a) / 360,
    peak = peakRamSpeeds(s, w)!,
    pivot: V = [0, s.dMm];
  const ring = (f: number, t: number) =>
    Array.from({ length: 45 }, (_, i) => add(pivot, polar(s.rMm, (start + 360 * (f + ((t - f) * i) / 44)) * rad)));
  return {
    id: 'K03',
    run: shaperVelocityRun.source({
      centreDistanceM: s.dMm / 1000, crankM: s.rMm / 1000, leverM: s.LMm / 1000, rodM: s.rodMm / 1000, omegaRadS: w,
    }),
    results: [
      quantity('greatest ram speed on the forward stroke', peak.cut.speed, 'm/s'),
      quantity('greatest ram speed on the return stroke', peak.back.speed, 'm/s'),
      quantity('return peak divided by forward peak', peak.back.speed / peak.cut.speed, '1'),
      quantity('return time divided by forward time', (1 - cut) / cut, '1'),
      quantity('crank travel on the forward stroke', cut * 2 * Math.PI, 'rad'),
      quantity('crank travel on the return stroke', (1 - cut) * 2 * Math.PI, 'rad'),
      quantity('distance from the lever pivot to the block, middle of the forward stroke', (s.dMm + s.rMm) / 1000, 'm'),
      quantity('distance from the lever pivot to the block, middle of the return stroke', (s.dMm - s.rMm) / 1000, 'm'),
    ],
    title: choice === 3 ? 'The slotted lever' : 'Two strokes, one turn',
    question: choice===3 ? 'At equal across-slot speed, when does the lever turn faster?' : 'How does peak ram speed on return compare with the cut?',
    guess: choice===3 ? ['Near the pivot','Far from the pivot','No difference'] : choice===1 ? ['About equal','About twice','Over 2.5 times'] : ['About equal','About twice','About three times'],
    instruction:
      choice === 3
        ? 'Run one cycle and follow the distance from the pivot to the block.'
        : 'Run one cycle. Compare the two rows of marks beside the guide.',
    badge: 'Crank · 30 rev/min',
    running: 'Real time · 30 rev/min',
    cards: ['Shorter crank', 'Compare middles', 'Lever alone'],
    cases: [
      'One flash every twelfth of a second.',
      'Less crank radius reduces the difference between strokes.',
      'Compare the distances from the lever pivot at both middles.',
      'Watch the block pass close to the lower pivot.',
    ],
    machine: ['M05', 'A shaper uses a quick return to bring the tool back.'],
    term: choice===3 ? ['Block','The sliding piece that carries the crank pin in the slot.'] : ['Ram', 'The part that slides along the top guide.'],
    centre: [110, 160],
    width: 810,
    start,
    span: 360,
    duration: 2000,
    interval: 1 / 24,
    stops: [cut / 2, cut, 1],
    captions:
      choice === 3
        ? [
            'The block is far from the pivot.',
            'At the turn the block slides along the slot.',
            'Compare the lever speed when the block passes close to the pivot.',
          ]
        : [
            'The block is far from the pivot in the middle of the forward stroke.',
            'Solid ticks show the forward stroke. Compare the angle swept by the crank.',
            'Hollow ticks span the same travel in less time.',
          ],
    outcome:
      choice === 3
        ? 'Closer to the pivot, the same across-slot speed turns the lever faster.'
        : 'The return peak is ' +
          (peak.back.speed / peak.cut.speed).toFixed(2) +
          ' times the forward peak, in ' +
          Math.round((100 * (1 - cut)) / cut) +
          '% of the forward time.',
    why:
      choice === 3
        ? [
            'At the two middles the block is ' +
              (s.dMm + s.rMm) +
              ' mm and ' +
              (s.dMm - s.rMm) +
              ' mm from the pivot.',
          ]
        : [
            'Forward uses ' +
              Math.round(cut * 360) +
              '° of crank travel. Return uses ' +
              Math.round((1 - cut) * 360) +
              '°.',
            'Peak speeds are ' + speed(peak.cut.speed) + ' forward and ' + speed(peak.back.speed) + ' on return.',
            'At the middles the block is ' +
              (s.dMm + s.rMm) +
              ' mm then ' +
              (s.dMm - s.rMm) +
              ' mm from the pivot.',
          ],
    learned: 'A smaller radius gives a larger angular speed for the same across-slot speed.',
    ...(choice === 2 ? { jump: cut / 2 } : {}),
    frame(t) {
      const d = wrap(start + t * 360),
        v = velocitiesAt(s, d * rad, w),
        b = times(v.B!, 1000),
        c = times(v.P!, 1000),
        r = times(v.R!, 1000),
        end = times(v.e!, 340);
      const parts = [
        bar('Slot', O, end, 40, 3, 'slot', [80, 320]),
        bar('Crank', pivot, b, 24, 4),
        { ...block(b, 24, Math.atan2(b[1], b[0]), 3), name: 'Block' },
        pin(O, 25),
        pin(pivot, 22),
        pin(b, 20, 'B'),
      ];
      if (choice !== 3)
        parts.unshift(
          bar('Guide', [135, 180], [405, 180], 60, 0, 'rail'),
          { ...block(r, 46, 0, 1), name: 'Ram' },
          bar('Rod', c, r, 20, 2),
          { ...pin(c, 18, 'P'), plane: 2 },
          pin(r, 20, 'R'),
        );
      const tick = (x: number) => times(velocitiesAt(s, x, w).R!, 1000);
      return {
        parts,
        pivot,
        handle: b,
        cursor: d,
        coordinateSI: d * rad,
        quantities: [
          quantity('distance from the lever pivot to the block', norm(v.B!), 'm'),
          quantity('ram velocity, negative on the forward stroke', v.vR!, 'm/s'),
          quantity('lever speed, counter-clockwise positive', v.omegaL!, 'rad/s'),
        ],
        read:
          'Block radius ' +
          norm(b).toFixed(1) +
          ' mm · ' +
          (choice === 3 ? Math.abs(v.omegaL!).toFixed(2) + ' rad/s' : 'ram ' + speed(v.vR!)),
        traces: choice === 3 ? [b] : [[r[0], t <= cut + 1e-9 ? 222 : 138]],
        guides: [
          { pts: ring(0, Math.min(t, cut)), style: 'line' },
          ...(t > cut ? [{ pts: ring(cut, t), style: 'dash' as const }] : []),
        ],
        flags:
          choice === 3
            ? []
            : [
                [add(tick(peak.cut.theta), [0, 65]), speed(peak.cut.speed)],
                [add(tick(peak.back.theta), [0, -65]), speed(peak.back.speed)],
              ],
      };
    },
  };
}

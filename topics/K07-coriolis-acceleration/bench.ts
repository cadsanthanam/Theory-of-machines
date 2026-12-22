import type { Spec, V } from '../../src/shared/plant/bench/spec';
import { O, rad, polar, add, bar, pin, block, acc, speed, quantity } from '../../src/shared/plant/bench/spec';
import { armAccel } from './model';
import { armRun } from './run';
export function bench(choice = 0): Spec {
  const w = choice === 2 ? 0 : 2,
    s = choice === 1 ? 0 : choice === 3 ? -0.5 : 0.5,
    r = choice === 3 ? 0.3 : 0.05;
  const a = armAccel({ omega: w, s, rho: r });
  return {
    id: 'K07',
    run: armRun.source({ omegaRadS: w, slideMS: s }),
    results: [quantity('size of the Coriolis part', a.size, 'm/s²')],
    title: 'Slide and turn',
    question: 'When does the Coriolis part act across the arm?',
    guess: ['Turning alone', 'Slide and turn', 'Sliding alone'],
    instruction: 'Run the sweep and watch the chalk trace on the fixed plate.',
    badge: 'Arm ' + w + ' rad/s · ' + speed(s) + (s < 0 ? ' inward' : s > 0 ? ' outward' : ' locked'),
    running: 'Slow motion · 1/5',
    cards: ['Lock the block', 'Stop the arm', 'Slide inward'],
    cases: [
      'The chalk records position on the fixed plate.',
      'Only the inward part remains.',
      'A straight path with equal gaps shows steady sliding.',
      'The cross-slot arrow changes side.',
    ],
    machine: ['M05', 'A shaper has a block sliding in a turning lever.'],
    term: ['Coriolis part', 'The extra acceleration across a turning slot when a block slides in it.'],
    centre: [155, 126],
    width: 730,
    start: 0,
    span: (w * 0.5) / rad,
    duration: 2500,
    interval: 0.1,
    stops: [0.3, 0.7, 1],
    captions: [
      'Compare the gaps on the chalk line.',
      'Look across the slot for the extra part.',
      'Compare the across-slot part with the inward part.',
    ],
    outcome: !w
      ? 'With the arm stopped the block slides steadily and has zero acceleration.'
      : !s
        ? 'The locked block follows a circle with no Coriolis acceleration.'
        : 'Turning and sliding together add ' +
          acc(a.size) +
          ' across the slot, ' +
          (s < 0 ? 'clockwise' : 'anticlockwise') +
          ' from the outward direction.',
    why: [
      'Turn the sliding velocity a quarter turn in the sense of rotation.',
      'Twice the turn rate times the sliding speed gives ' + acc(a.size) + '.',
      'The chalk records position. A curved trace alone cannot identify the Coriolis part.',
    ],
    learned:
      'Sliding along a rotating link gives an extra acceleration across it. Either motion alone gives no Coriolis part.',
    frame(t) {
      const theta = w * t * 0.5,
        rho = r + s * t * 0.5,
        b = polar(1000 * rho, theta),
        end = polar(350, theta),
        result = armAccel({ omega: w, s, rho });
      const normal: V = polar(result.coriolis, theta + Math.PI / 2);
      return {
        parts: [
          bar('Slotted arm', O, end, 43, 1, 'slot', [28, 326]),
          block(b, 27, theta, 2),
          pin(O, 27),
          pin(b, 19, 'B'),
        ],
        pivot: O,
        handle: b,
        cursor: theta / rad,
        coordinateSI: rho,
        quantities: [
          quantity('Coriolis part, counter-clockwise side positive', result.coriolis, 'm/s²'),
          quantity('part toward the pivot', result.towardPivot, 'm/s²'),
          quantity('distance of the block from the pivot', rho, 'm'),
        ],
        read:
          'Across ' +
          acc(result.size) +
          ' · inward ' +
          acc(result.towardPivot) +
          ' · ' +
          (1000 * rho).toFixed(0) +
          ' mm from pivot',
        traces: [b],
        arrows: [
          { at: b, value: normal, kind: 'c', max: 2 },
          { at: b, value: polar(-result.towardPivot, theta), kind: 'n', max: 2 },
        ],
        paths: [
          {
            pts: [b, add(b, polar(42, theta)), add(add(b, polar(42, theta)), polar(34, theta + Math.PI / 2))],
            style: 'dash',
          },
        ],
      };
    },
  };
}

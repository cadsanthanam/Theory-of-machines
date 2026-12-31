import type { Spec, V } from '../../src/shared/plant/bench/spec';
import { O, slider, polar, speed, acc, deg, quantity } from '../../src/shared/plant/bench/spec';
import { accelerationsAt, zeroAcceleration } from './model';
import { sliderCrankAccelerationRun } from './run';
import { velocitiesAt } from '../K02-slider-crank-velocity/model';
const max = Math.abs(accelerationsAt(40, 140, 0, 200).aB![0]);
export function bench(choice = 0): Spec {
  const l = choice === 2 ? 280 : 140,
    w = choice === 3 ? 200 : 100;
  const at = (a: number) => accelerationsAt(40, l, a, w),
    v = (a: number) => velocitiesAt(40, l, a, w).vB!;
  const zero = zeroAcceleration(40, l, w)!,
    peak = at(zero).xMm!,
    e = at(0).aB![0],
    f = at(Math.PI).aB![0];
  return {
    id: 'K06',
    run: sliderCrankAccelerationRun.source({ crankM: 40 / 1000, rodM: l / 1000, omegaRadS: w, alphaRadS2: 0 }),
    results: [
      quantity('acceleration at the extended stop, positive away from the crank shaft', e, 'm/s²'),
      quantity('acceleration at the folded stop, positive away from the crank shaft', f, 'm/s²'),
      quantity('crank angle at the greatest speed', zero, 'rad'),
      quantity('slider velocity there, positive away from the crank shaft', v(zero)[0], 'm/s'),
    ],
    title: 'Two stops, two readings',
    question: 'Where is the slider’s acceleration largest, at the fastest point or at a stop?',
    guess: ['At peak speed', 'Both stops equally', 'Extended stop'],
    instruction: 'Run a turn and compare speed with acceleration at each pause.',
    badge: 'Crank · ' + w + ' rad/s',
    running: 'Slow motion · 1/20',
    cards: ['Peak speed', 'Longer rod', 'Double speed'],
    cases: [
      'Watch the bars together.',
      'At peak speed the acceleration changes sign.',
      'The two stop readings are now closer.',
      'Doubling speed quadruples both accelerations.',
    ],
    machine: ['M04', 'An engine piston reverses at both ends of its stroke.'],
    term: ['Folded stop', 'The end of the stroke nearest the shaft.'],
    centre: [l / 2, 0],
    width: Math.max(365, l + 212),
    start: 0,
    span: 360,
    duration: ((2 * Math.PI) / w) * 20000,
    interval: (0.002 * w) / (2 * Math.PI),
    stops: [zero / (2 * Math.PI), 0.5, 1],
    captions: [
      'The speed bar is at its peak. The acceleration is zero here.',
      'At the folded stop the slider reverses with a smaller acceleration.',
      'Back at the extended stop the inward terms add together.',
    ],
    outcome: 'The slider reverses at ' + acc(e) + ' at the extended stop and ' + acc(f) + ' at the folded stop.',
    why: [
      'At ' + deg(zero) + ' the speed reaches ' + speed(v(zero)[0]) + ' and acceleration vanishes.',
      'The rod contribution adds to the crank term at one end and opposes it at the other.',
    ],
    learned: 'On a straight guide, acceleration vanishes at an interior peak of speed.',
    ...(choice === 1 ? { jump: zero / (2 * Math.PI) } : {}),
    frame(t) {
      const a = t * 2 * Math.PI,
        A = polar(40, a),
        m = at(a),
        B: V = [m.xMm!, 0],
        // Snap only prescribed analytical events, leaving nearby small values intact.
        atStop = t === 0 || t === 0.5 || t === 1,
        atPeak = t === zero / (2 * Math.PI) || t === 1 - zero / (2 * Math.PI),
        vb = atStop ? O : v(a),
        ab = atPeak ? O : m.aB!;
      return {
        parts: slider(A, B, l),
        pivot: O,
        handle: A,
        cursor: t * 360,
        coordinateSI: a,
        // The model's own numbers: at a stop the velocity is zero to rounding, and the reading shows it as 0.00.
        quantities: [
          quantity('slider velocity, positive away from the crank shaft', v(a)[0], 'm/s'),
          quantity('slider acceleration, positive away from the crank shaft', m.aB![0], 'm/s²'),
          quantity('slider position from the crank shaft', m.xMm! / 1000, 'm'),
        ],
        read: 'Slider · ' + speed(vb[0]) + ' · ' + acc(ab[0]) + ' · rod ' + l + ' mm',
        arrows: [{ at: B, value: ab, kind: 'a', max }],
        bars: [
          ['Speed', Math.abs(vb[0]), 8.33, 'm/s'],
          ['Acceleration', Math.abs(ab[0]), max, 'm/s²'],
        ],
        flags: [
          [[peak, 24], 'Peak'],
          [[l + 40, -25], 'Extended'],
          [[l - 40, -25], 'Folded'],
        ],
        traces: [[B[0], -24]],
      };
    },
  };
}

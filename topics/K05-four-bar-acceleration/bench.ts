import type { Spec, V } from '../../src/shared/plant/bench/spec';
import { O, rad, four, acc, add, norm, times, speed, quantity } from '../../src/shared/plant/bench/spec';
import { PRESET, poseAt } from './view';
import { accelerationsAt, rockerStopAngles } from './model';
import { fourBarAccelerationRun } from './run';
import { velocitiesAt } from '../K01-relative-velocity-four-bar/model';
const stops = rockerStopAngles(PRESET);
// The largest displayed velocity is B at entry to the double-speed case.
const velocityScale = norm(velocitiesAt(PRESET, stops[0]! - 10 * rad, 20).vB!);
const limit = norm(accelerationsAt(PRESET, stops[0]!, 20).aB!);
export function bench(choice = 0): Spec {
  const w = choice === 2 ? 20 : 10,
    stop = stops[choice === 1 ? 1 : 0]!,
    start = stop / rad - 10;
  const v = (a: number) => velocitiesAt(PRESET, a, w).vB!;
  const left = v(stop - 5 * rad),
    right = v(stop + 5 * rad),
    change = add(right, times(left, -1)),
    dt = (10 * rad) / w;
  const exact = accelerationsAt(PRESET, stop, w);
  const pole: V = [-42, 50],
    s = ((108 / velocityScale) * 305) / 640;
  const p = add(pole, times(left, s));
  const [crank, coupler, rocker, frame] = PRESET;
  return {
    id: 'K05',
    run: fourBarAccelerationRun.source({
      crankM: crank / 1000, couplerM: coupler / 1000, rockerM: rocker / 1000, frameM: frame / 1000,
      branch: 1, omega2RadS: w, alpha2RadS2: 0,
    }),
    results: [
      quantity('crank angle at the stop', stop, 'rad'),
      quantity('acceleration of B at the stop', norm(exact.aB!), 'm/s²'),
      quantity('acceleration of A at the stop', norm(exact.aA!), 'm/s²'),
      quantity('part along the coupler at the stop', norm(exact.aBAn!), 'm/s²'),
      quantity('speed of B just before the stop', norm(left), 'm/s'),
      quantity('speed of B just after the stop', norm(right), 'm/s'),
      quantity('change of velocity of B', norm(change), 'm/s'),
      quantity('time between the two velocities', dt, 's'),
      quantity('change of velocity divided by time', norm(change) / dt, 'm/s²'),
    ],
    title: 'Through a reversal',
    question: 'When the rocker end stops, is its acceleration zero?',
    guess: ['Yes', 'No', 'It depends'],
    instruction: 'Step across the stop and compare the two velocity arrows.',
    badge: 'Crank · ' + w + ' rad/s',
    running: 'Slow motion · 1/5',
    cards: ['Other stop', 'Double speed', 'Follow pin A'],
    cases: [
      'Watch B as it turns back.',
      'The two inward terms now oppose each other.',
      'At twice the drive speed the acceleration is four times as large.',
      'Even with steady speed A accelerates inward.',
    ],
    machine: ['M03', 'A beam engine reverses its rocker twice per cycle.'],
    term: ['Reversal', 'An instant when a moving point stops and starts back.'],
    centre: [34, 19],
    width: 305,
    start,
    span: 20,
    duration: ((20 * rad) / w) * 5000,
    interval: (0.02 * w) / (20 * rad),
    stops: [0.25, 0.5, 1],
    captions: [
      'The velocity at B shrinks as the rocker reaches its limit.',
      'Compare the two velocities just before and after the stop.',
      'At the reversal the inward part vanishes. The tangential part turns B back.',
    ],
    outcome:
      'At the stop B has zero speed and acceleration ' +
      acc(norm(exact.aB!)) +
      ', while A accelerates at ' +
      acc(norm(exact.aA!)) +
      '.',
    why: [
      'Speeds before and after are ' + norm(left).toPrecision(3) + ' and ' + norm(right).toPrecision(3) + ' m/s.',
      'Velocity changes by ' + norm(change).toPrecision(3) + ' m/s in ' + dt.toPrecision(3) + ' s.',
      'Their quotient gives about ' +
        (norm(change) / dt).toPrecision(2) +
        ' m/s². The instantaneous value is ' +
        acc(norm(exact.aB!)) +
        '.',
      'The contribution along the coupler is ' + acc(norm(exact.aBAn!)) + '.',
    ],
    learned: 'A velocity can change while its instantaneous value is zero.',
    ...(choice === 3 ? { jump: 0.5 } : {}),
    frame(t) {
      const d = start + 20 * t,
        { A, B } = poseAt(d)!,
        vb = v(d * rad),
        a = accelerationsAt(PRESET, d * rad, w);
      return {
        parts: four(A, B),
        pivot: O,
        handle: A,
        cursor: d,
        coordinateSI: d * rad,
        quantities: [
          quantity('speed of B', norm(vb), 'm/s'),
          quantity('acceleration of B', norm(a.aB!), 'm/s²'),
        ],
        read: (t === 0.5 ? 'At the stop' : t < 0.5 ? 'Before the stop' : 'After the stop') + ' · B · ' + speed(norm(vb)) + ' · ' + acc(norm(a.aB!)),
        traces: [B],
        arrows:
          t < 0.5
            ? [{ at: B, value: vb, kind: 'v', max: velocityScale }]
            : [
                { at: B, value: a.aB!, kind: 'a', max: limit },
                { at: A, value: a.aA!, kind: 'n', max: limit },
                { at: pole, value: left, kind: 'v', max: velocityScale },
                { at: pole, value: right, kind: 'v', max: velocityScale },
                { at: p, value: change, kind: 'Δv', max: velocityScale },
              ],
        flags: [[poseAt(stop / rad)!.B, 'Stop']],
      };
    },
  };
}

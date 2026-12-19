import type { Spec, V } from '../../src/shared/plant/bench/spec';
import { four, O, rad, wrap, speed, norm, deg, polar, add } from '../../src/shared/plant/bench/spec';
import { PRESET, poseAt } from './view';
import { velocitiesAt, rockerStopAngles, peakRockerEndSpeed } from './model';
const stops = rockerStopAngles(PRESET);
const peak = peakRockerEndSpeed(PRESET, 10)!;
const limit = peak.speed * 2;
const points = (at: number) => poseAt(wrap(at))!;
const ghost = points(peak.theta / rad);
// Look for the two maxima between the two reversals once. No display frame
// participates in the peak measurement. The full sweep uses the model's peak.
const magnitude = (theta: number) => norm(velocitiesAt(PRESET, wrap(theta / rad) * rad, 10).vB!);
const crests = stops.map((a, i) => {
  let lo = a,
    hi = i === 0 ? stops[1]! : stops[0]! + 2 * Math.PI;
  for (let j = 0; j < 60; j++) {
    const left = lo + (hi - lo) / 3,
      right = hi - (hi - lo) / 3;
    if (magnitude(left) < magnitude(right)) lo = left;
    else hi = right;
  }
  return wrap((lo + hi) / 2 / rad);
});
export function bench(choice = 0): Spec {
  const w = choice === 1 ? 20 : choice === 3 ? -10 : 10,
    span = Math.sign(w) * 360;
  const first = stops[0]!,
    atStop = (first / rad + 270) / 360;
  const pinSpeed = norm(velocitiesAt(PRESET, 0, w).vA!);
  const max = (peak.speed * Math.abs(w)) / 10;
  const ring: V[] = Array.from({ length: 65 }, (_, j) => polar(30, (j * Math.PI) / 32));
  const angle = (a: number) => {
    const b = points(a / rad).B;
    return Math.atan2(b[1], b[0] - 80);
  };
  const from = angle(first),
    to = angle(stops[1]!);
  const arc = Array.from({ length: 41 }, (_, i) => add([80, 0], polar(70, from + (i * (to - from)) / 40)));
  return {
    id: 'K01',
    title: 'Two moving pins',
    question: 'The crank turns steadily. Does the rocker end move at that same steady speed?',
    guess: ['The same speed', 'Always slower', 'Stops and sometimes moves faster'],
    instruction: 'Run one turn or drag pin A around the pivot.',
    badge: 'Crank · ' + Math.abs(w) + ' rad/s · ' + (w < 0 ? 'clockwise' : 'anticlockwise'),
    running: 'Slow motion · 1/5',
    cards: ['Double speed', 'Jump to a stop', 'Reverse'],
    cases: [
      'Check the gaps between flashes.',
      'The speeds double at the same angles.',
      'The coupler turns about B for this instant.',
      'The arrows reverse while the speeds keep their sizes.',
    ],
    machine: ['M03', 'A beam engine uses a four-bar linkage.'],
    term: ['Coupler', 'The moving link that connects the crank to the rocker.'],
    centre: [40, 22],
    width: 284,
    start: 90,
    span,
    duration: ((1000 * 2 * Math.PI) / Math.abs(w)) * 5,
    interval: (Math.abs(w) * 0.02) / (2 * Math.PI),
    stops: [0.23, 0.58, 1],
    captions: [
      'Each dot marks one flash. Wide gaps mean fast motion. Close gaps mean slow motion.',
      'Compare the steady arrow at A with the changing arrow at B.',
      'The outline marks the fastest pose. The rings mark both stops.',
    ],
    outcome: 'The crank pin keeps moving at ' + speed(pinSpeed) + ' while the rocker end stops twice each turn.',
    why: [
      'At its fastest B reaches ' + speed(max) + ' at ' + deg(peak.theta) + ' of crank turn.',
      'The crank and coupler line up at ' + stops.map(deg).join(' and ') + '.',
    ],
    learned: 'The ends of one rigid link can move at different speeds.',
    ...(choice === 2 ? { jump: atStop } : {}),
    frame(t) {
      const d = wrap(90 + t * span),
        { A, B } = points(d),
        v = velocitiesAt(PRESET, d * rad, w);
      const seen = [90, d, ...crests.filter((a) => wrap((a - 90) * Math.sign(w)) <= 360 * t)];
      const at =
        t >= 1 ? peak.theta / rad : seen.reduce((a, b) => (magnitude(a * rad) >= magnitude(b * rad) ? a : b));
      return {
        best: speed((magnitude(at * rad) * Math.abs(w)) / 10) + ' at ' + deg(at * rad),
        parts: four(A, B),
        pivot: O,
        handle: A,
        cursor: d,
        read: 'A ' + speed(norm(v.vA!)) + ' · B ' + speed(norm(v.vB!)),
        traces: [A, B],
        arrows: [
          { at: A, value: v.vA!, kind: 'v', max: limit },
          { at: B, value: v.vB!, kind: 'v', max: limit },
        ],
        guides: [
          { pts: ring, style: 'line' },
          { pts: arc, style: 'line' },
        ],
        paths: [{ pts: [O, ghost.A, ghost.B, [80, 0]], style: 'dash' }],
        flags: stops.map((a) => [points(a / rad).B, '0'] as [V, string]),
      };
    },
  };
}

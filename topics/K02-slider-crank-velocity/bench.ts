import type { Spec, V } from '../../src/shared/plant/bench/spec';
import { O, slider, polar, speed, deg, quantity } from '../../src/shared/plant/bench/spec';
import { velocitiesAt, peakPistonSpeed } from './model';
import { sliderCrankVelocityRun } from './run';
const limit = peakPistonSpeed(40, 100, 100)!.speed;
export function bench(choice = 0): Spec {
  const l = [140, 100, 280, 140][choice]!,
    w = 100,
    peak = peakPistonSpeed(40, l, w)!,
    pin = w * 0.04;
  const pos = (t: number) => velocitiesAt(40, l, t, w);
  const xp = pos(peak.theta).xMm!,
    middle = Math.acos(20 / l);
  return {
    id: 'K02',
    run: sliderCrankVelocityRun.source({ crankM: 40 / 1000, rodM: l / 1000, omegaRadS: w }),
    results: [
      quantity('speed of the crank pin', pin, 'm/s'),
      quantity('greatest speed of the slider', peak.speed, 'm/s'),
      quantity('crank angle at the greatest speed', peak.theta, 'rad'),
      quantity('slider travel from the extended stop at the greatest speed', (l + 40 - xp) / 1000, 'm'),
      quantity('crank angle at mid-stroke', middle, 'rad'),
    ],
    title: 'Race the crank pin',
    question: 'Where is the slider fastest? Can it beat the crank pin?',
    guess: ['Middle, slower', 'Middle, same speed', 'Earlier, faster'],
    instruction: 'Run half a turn or drag the crank pin to the folded stop.',
    badge: 'Crank · 100 rad/s · pin ' + speed(pin),
    running: 'Slow motion · 1/20',
    cards: ['Shorter rod', 'Longer rod', 'Snap to 90°'],
    cases: [
      'Compare the widest gap with the middle tick.',
      'A shorter rod increases the peak.',
      'A longer rod makes the speeds more alike.',
      'The rod translates without turning for this instant.',
    ],
    machine: ['M04', 'An engine uses a connecting rod to move its piston.'],
    term: ['Extended stop', 'The end of the stroke farthest from the shaft.'],
    centre: [l / 2, 0],
    width: Math.max(365, l + 212),
    start: 0,
    span: 180,
    duration: (Math.PI / w) * 20000,
    interval: (0.002 * w) / Math.PI,
    stops: [0.26, peak.theta / Math.PI, 1],
    captions: [
      'Evenly timed flashes leave ticks on the guide.',
      'The speed bar crosses the crank-pin notch.',
      'The flag marks top speed, before mid-stroke.',
    ],
    outcome:
      'The slider peaks at ' +
      speed(peak.speed) +
      ' before mid-stroke, faster than the pin at ' +
      speed(pin) +
      '.',
    why: [
      'The peak comes at ' + deg(peak.theta) + ', after ' + (l + 40 - xp).toFixed(1) + ' mm of travel.',
      'Mid-stroke comes at ' + deg(middle) + '. At a quarter turn both pins move at ' + speed(pin) + '.',
    ],
    learned: 'Rod slant shifts the speed peak away from mid-stroke.',
    ...(choice === 3 ? { jump: 0.5 } : {}),
    frame(t) {
      const theta = t * Math.PI,
        a = polar(40, theta),
        v = pos(theta),
        b: V = [v.xMm!, 0],
        fast = pos(Math.min(peak.theta, theta)),
        vel = t === 0 || t === 1 ? 0 : Math.abs(v.vB![0]);
      return {
        parts: slider(a, b, l),
        pivot: O,
        handle: a,
        cursor: 180 * t,
        coordinateSI: theta,
        // The model's own numbers: at the two stops the speed is zero to rounding, and the reading shows it as 0.00.
        quantities: [
          quantity('speed of the slider', Math.abs(v.vB![0]), 'm/s'),
          quantity('slider position from the crank shaft', v.xMm! / 1000, 'm'),
          quantity('slider travel from the extended stop', (l + 40 - v.xMm!) / 1000, 'm'),
        ],
        read: 'Slider ' + speed(vel) + ' · rod ' + l + ' mm · ' + (l + 40 - b[0]).toFixed(1) + ' mm from start',
        traces: [[b[0], -26]],
        arrows: [{ at: b, value: vel === 0 ? O : v.vB!, kind: 'v', max: limit }],
        guides: [
          {
            pts: [
              [l, -36],
              [l, 36],
            ],
            style: 'line',
          },
        ],
        bars: [['Slider', vel, limit, 'm/s']],
        best: speed(fast.vB![0]) + ' at ' + deg(Math.min(theta, peak.theta)),
        flags: [[[fast.xMm!, 24], 'Peak']],
        paths: [{ style: 'ticks', pts: [xp, l, pos(Math.PI / 2).xMm!].map((x) => [x, 26]) }],
      };
    },
  };
}

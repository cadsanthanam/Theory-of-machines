import type { Quantity, Spec, V } from '../../src/shared/plant/bench/spec';
import { bar, O, pin, rad, add, times, polar, slider, four, speed, quantity, notApplicable } from '../../src/shared/plant/bench/spec';
import { wheelAt, wheelVelocity, engineCentres, fourBarCentres } from './model';
import type { EngineCentres, FourBarCentres } from './model';
import { engineCentresRun, fourBarCentresRun, ROD_NOT_TURNING, SAME_SPEED, wheelRun } from './run';
const wheel = wheelAt(0.1, 1)!;
const rotate = (p: V, t: number): V => [
  p[0] * Math.cos(t) - p[1] * Math.sin(t),
  p[0] * Math.sin(t) + p[1] * Math.cos(t),
];
/** Lengths in mm from the model, or the reason there is none: a centre at infinity has no distance. */
const length = (name: string, mm: number | undefined, reason: string): Quantity =>
  mm === undefined ? notApplicable(name, 'm', reason) : quantity(name, mm / 1000, 'm');
export const engineNumbers = (c: EngineCentres): Quantity[] => [
  length('height of the rod centre above the slider', c.I13?.[1], ROD_NOT_TURNING),
  length('distance from the crank pin to the rod centre', c.distA, ROD_NOT_TURNING),
  quantity('turning speed of the rod, size', c.omega3!, 'rad/s'),
  quantity('speed of the slider, size', c.pistonSpeed!, 'm/s'),
];
export const linkNumbers = (c: FourBarCentres): Quantity[] => [
  length('distance from the crossing to the crank pivot', c.d12, SAME_SPEED),
  length('distance from the crossing to the rocker pivot', c.d14, SAME_SPEED),
  quantity('rocker speed over crank speed, size', c.ratio!, '1'),
  quantity('turning speed of the rocker, size', c.omega4!, 'rad/s'),
];
export function bench(choice = 0): Spec {
  const engine = choice === 1,
    link = choice === 2,
    moving = choice === 3,
    amount = moving ? 90 : 5;
  const sc = engineCentres(40, 140, 60 * rad, 100),
    fb = fourBarCentres([30, 60, 70, 80], 300 * rad, 10);
  const target: V = sc.I13!,
    cross: V = [fb.I24!, 0];
  // The scene of a case does not change while it plays, so its numbers are the same in every frame.
  const numbers = engine
    ? engineNumbers(sc)
    : link
      ? linkNumbers(fb)
      : [
          quantity('speed of P, the contact point', wheel.contact.speed, 'm/s'),
          quantity('speed of C, the hub', wheel.centre, 'm/s'),
          quantity('speed of S, the side of the rim', wheel.side.speed, 'm/s'),
          quantity('speed of T, the top of the rim', wheel.top.speed, 'm/s'),
          quantity('turning speed of the wheel, size', wheel.omega, 'rad/s'),
        ];
  return {
    id: 'K04',
    run: engine
      ? engineCentresRun.source({ crankM: 40 / 1000, rodM: 140 / 1000, omegaRadS: 100 })
      : link
        ? fourBarCentresRun.source({ crankM: 30 / 1000, couplerM: 60 / 1000, rockerM: 70 / 1000, frameM: 80 / 1000, omega2RadS: 10 })
        : wheelRun.source({ radiusM: 0.1, centreSpeedMS: 1 }),
    results: numbers,
    title: engine ? 'Locate the rod centre' : link ? 'Compare the turns' : 'Find the instantaneous centre',
    question: engine ? 'Where do the normals to the rod pin velocities meet?' : link ? 'Where does the coupler line meet the frame line?' : 'About which point is the rolling wheel turning at this instant?',
    guess: engine ? ['Above the slider','Below the slider','At the slider'] : link ? ['Between the pivots','Outside the pivots','At infinity'] : ['The hub', 'The contact point', 'No point'],
    instruction:
      engine || link ? 'Step through the construction lines.' : 'Place the brass test pin, then nudge the wheel.',
    badge: engine ? 'Crank · 100 rad/s' : link ? 'Crank · 10 rad/s' : 'Wheel centre · ' + speed(wheel.centre),
    running: engine || link ? 'Construction' : 'Slow nudge',
    tilt: false,
    cards: ['Slider-crank', 'Four-bar ratio', 'Moving centre'],
    cases: [
      'Compare the arcs with the traces.',
      'Extend the normals through the two rod pins.',
      'Here the crossing lies between the two fixed pivots.',
      'Follow P under the hub. Each 30° turn brings a different point of the rim into contact.',
    ],
    machine: engine ? ['M04','The connecting rod moves relative to the engine frame.'] : link ? ['M03','A beam engine links the crank to the rocker.'] : ['M07', 'Rolling without slip makes a wheel’s contact point still for an instant.'],
    term: ['Instantaneous centre', 'The point of zero relative velocity at this instant.'],
    centre: engine ? [70, 115] : link ? [40, -4] : [moving ? 85 : 20, 105],
    width: engine ? 720 : link ? 290 : 630,
    start: 0,
    span: amount,
    duration: 1150,
    interval: 0,
    stops: [1 / 3, 2 / 3, 1],
    captions:
      engine || link
        ? [
            engine ? 'Find the crank pin and the slider pin.' : 'Find the crank and rocker pivots.',
            'Extend both lines to the crossing.',
            'Read the distances from the crossing.',
          ]
        : [
            'Check which arrow has zero length.',
            'The two normals meet at the contact point.',
            'Compare the short traces with arcs about your test pin.',
          ],
    outcome: engine
      ? 'The rod turns about a point ' +
        target[1].toFixed(0) +
        ' mm above the slider at ' +
        Math.abs(sc.omega3!).toFixed(2) +
        ' rad/s.'
      : link
        ? 'The lines cross between the pivots, so the turns are opposite with speed ratio ' +
          Math.abs(fb.ratio!).toFixed(2) + '.'
        : 'For this instant the whole wheel turns about the point that touches the track, and no pin holds it there.',
    why: engine
      ? ['The two lines pass through the pins at right angles to their velocities.']
      : link
        ? ['The distances to the crossing are ' + fb.d12!.toFixed(2) + ' mm and ' + fb.d14!.toFixed(2) + ' mm.']
        : [
            'The top moves at ' + speed(wheel.top.speed) + ' while the hub moves at ' + speed(wheel.centre) + '.',
            'A rolling point immediately leaves the contact, so the pin fits only an instant.',
          ],
    learned:
      'A turn centre may lie outside the moving link. Parallel velocity normals can indicate pure translation.',
    frame(t, pick = 0) {
      if (engine || link) {
        const [A, B] = engine ? [sc.A!, sc.B!] : [fb.A!, fb.B!],
          X = engine ? target : cross;
        return {
          parts: engine ? slider(A!, B!, 140) : four(A!, B!),
          pivot: O,
          handle: A!,
          cursor: engine ? 60 : 300,
          coordinateSI: (engine ? 60 : 300) * rad,
          quantities: numbers,
          read: engine ? 'Rod relative to frame' : 'Rocker relative to crank',
          paths: [
            { pts: engine ? [O, A!, X] : [A!, X, B!], style: 'dash' },
            { pts: engine ? [B!, X] : [O, [80, 0]], style: 'dash' },
          ],
          flags: [[X, engine ? 'I₁₃' : 'I₂₄']],
        };
      }
      const angle = t * amount * rad,
        at: V = [100 * angle, 0],
        hub = add(at, [0, 100]);
      // P, C, T and S name current positions, not material points painted on the rim.
      const targets: [string, V][] = [
        ['P', at],
        ['C', hub],
        ['T', add(at, [0, 200])],
        ['S', add(at, [100, 100])],
      ];
      const chosen = targets[pick]![1];
      // Look back at most one nudge. A fixed centre only approximates the motion locally.
      // Undo the clockwise turn and the hub translation for the actual material traces.
      const lookback = Array.from({ length: 10 }, (_, i) => (Math.min(angle, 5 * rad) * (9 - i)) / 9);
      const paths = targets.slice(1).flatMap(([, p]) => [
        {
          pts: lookback.map((d) => add(chosen, rotate(add(p, times(chosen, -1)), d))),
          style: 'dash' as const,
        },
        {
          pts: lookback.map((d) => add([hub[0] - 100 * d, 100], rotate(add(p, times(hub, -1)), d))),
          style: 'chalk' as const,
        },
      ]);
      return {
        parts: [
          bar('Track', [-195, -8], [320, -8], 16, 0, 'rail'),
          bar('Wheel', hub, add(hub, polar(100, -angle)), 200, 1, 'wheel'),
          pin(hub, 22),
        ],
        targets,
        pivot: at,
        handle: chosen,
        cursor: amount * t,
        quantities: numbers,
        read:
          'P ' +
          speed(wheel.contact.speed) +
          ' · C ' +
          speed(wheel.centre) +
          ' · S ' +
          speed(wheel.side.speed) +
          ' · T ' +
          speed(wheel.top.speed),
        arrows: targets.map(([, p]) => ({
          at: p,
          value: wheelVelocity(0.1, 1, times(add(p, times(at, -1)), 0.001)),
          max: wheel.top.speed,
          kind: 'v' as const,
        })),
        paths: [{ pts: [add(at, [0, 230]), at, add(at, [120, 120])], style: 'dash' }, ...paths],
        flags: moving
          ? Array.from(
              { length: Math.floor(t * 3 + 0.00001) + 1 },
              (_, i) => [[(100 * i * Math.PI) / 6, 0] as V, ''] as [V, string],
            )
          : [],
      };
    },
  };
}

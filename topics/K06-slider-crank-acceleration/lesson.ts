import type { Lesson } from '../../src/shared/kinematics/Reading';
export const lesson: Lesson = {
  id: 'K06',
  question: 'Is nothing happening when the piston stops?',
  intro:
    'At both ends the piston is at rest for an instant only. A finite connecting rod makes its reversal sharper at one end than the other.',
  task: 'Compare the two stop readings, then find the point where the acceleration bar changes direction.',
  prior: [
    ['M04', 'The piston pin can travel only on its guide.'],
    ['K02', 'Use the rod’s angular speed from the velocity triangle.'],
  ],
  concepts: [
    [
      'Draw the relative parts',
      'The piston stays on a straight line. Start with the crank pin’s acceleration. Add the rod’s part toward A (the normal part, n). Then add the part across the rod (the tangential part, t), just long enough to reach the line.',
      'aB = aA + aB/A,n + aB/A,t',
    ],
    [
      'Start with position',
      'For an in-line slider let x increase away from the shaft. Taking two time derivatives gives the exact acceleration in that direction.',
      'x = r cos θ + √(l² − r² sin² θ)   ·   a = d²x/dt²',
    ],
    [
      'Compare the ends',
      'At the extended stop the crank and rod parts point the same way, so the acceleration is greatest there. At the folded stop they oppose each other, so it is smaller, but not zero. If the rod is shorter than about 3.8 cranks, the greatest outward value comes before and after the folded stop, not at it. These are sizes for a steady crank.',
      'extended: rω²(1 + r/l)   ·   folded: rω²(1 − r/l)',
    ],
    [
      'Find the fastest point',
      'The piston is fastest where its velocity stops growing, so its acceleration is zero there. This happens twice in a turn. With a 40 mm crank and a 140 mm rod it is at 75.1° and 284.9°. It holds because the guide is straight. On a curved path a part toward the centre would remain.',
      'a = dv/dt',
    ],
    [
      'Exact and short formula',
      'Differentiating the position twice gives the exact formula. Here n is rod length ÷ crank length. The short formula is easier, but it is approximate. The two differ most at 90° and 270°. Compare the difference with rω², because the acceleration itself passes through zero.',
      'exact: a = −rω²[cos θ + (n² cos 2θ + sin⁴ θ) / (n² − sin² θ)^(3/2)]   ·   short: a ≈ −rω²[cos θ + (cos 2θ) / n]',
    ],
    [
      'When the crank speeds up',
      'The crank pin then has a second part, αr, along its path. In the formula this adds a term with the slope of the position curve, with the angle in radians.',
      'a = ω² d²x/dθ² + α dx/dθ',
    ],
  ],
  trap: 'The piston has zero speed at both ends, but its acceleration is not zero there, and it is larger at the extended end.',
  transfer: [
    'Why is the acceleration zero at top speed here?',
    'The guide is straight, so there is no part toward a centre. The velocity has stopped growing and has not yet begun to fall.',
  ],
  recap: 'The slider reverses most sharply at the extended end. Its acceleration vanishes at peak speed.',
  quiz: 'At the extended stop which arrow fits this piston?',
  options: ['Away from the shaft', 'Toward the shaft, longer than the crank-pin acceleration', 'Upward', 'Zero'],
  key: 1,
  reason: 'The crank pin’s part and the rod’s part both point toward the shaft at this stop.',
};

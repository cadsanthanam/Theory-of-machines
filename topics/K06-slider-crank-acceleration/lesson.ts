import type { Lesson } from '../../src/shared/kinematics/Reading';
export const lesson: Lesson = {
  id: 'K06',
  question: 'Is nothing happening when the piston stops?',
  intro:
    'At both ends the piston is momentarily still. A finite connecting rod makes its reversal sharper at one end than the other.',
  task: 'Compare the two stop readings, then find the point where the acceleration bar changes direction.',
  prior: [
    ['M04', 'The piston pin can travel only on its guide.'],
    ['K02', 'Use the rod’s angular speed from the velocity triangle.'],
  ],
  concepts: [
    [
      'Draw the relative parts',
      'The piston stays on a straight line. From the crank-pin acceleration add the rod part toward A, then a component across the rod to reach that line.',
      'aB = aA + aB/A,n + aB/A,t',
    ],
    [
      'Start with position',
      'For an in-line slider let x increase away from the shaft. Taking two time derivatives gives the exact acceleration in that direction.',
      'x = r cos θ + √(l² − r² sin² θ)   ·   a = d²x/dt²',
    ],
    [
      'Compare the ends',
      'At the extended stop the crank and rod terms point together. At the folded stop they oppose each other. These are magnitudes for steady rotation.',
      'extended: rω²(1 + r/l)   ·   folded: rω²(1 − r/l)',
    ],
    [
      'Find the fastest point',
      'On the straight guide the velocity reaches an extremum when its rate of change passes through zero. On a curved path an inward part can remain.',
      'a = dv/dt',
    ],
    [
      'Check the short form',
      'Keeping only the first rod correction is useful for a long rod. Compare the difference with rω². Dividing by the exact acceleration is misleading near zero.',
      'a ≈ −rω²[cos θ + (r/l) cos(2θ)]',
    ],
    [
      'When the crank speeds up',
      'Include its tangential acceleration. The extra term uses the slope of the displacement curve with respect to angle in radians.',
      'a = ω² d²x/dθ² + α dx/dθ',
    ],
  ],
  trap: 'The two ends have equal speed but unequal acceleration magnitude on this rig.',
  transfer: [
    'Why is the acceleration zero at top speed here?',
    'There is no curved-path component on a straight guide. The signed velocity has reached an extremum.',
  ],
  recap: 'The slider reverses most sharply at the extended end. Its acceleration vanishes at peak speed.',
  quiz: 'At the extended stop which arrow fits this piston?',
  options: ['Away from the shaft', 'Toward the shaft, longer than the crank-pin acceleration', 'Upward', 'Zero'],
  key: 1,
  reason: 'Both normal terms point toward the shaft at this stop.',
};

import type { Lesson } from '../../src/shared/kinematics/Reading';
export const lesson: Lesson = {
  id: 'K05',
  question: 'Its speed is zero for a moment. Is its acceleration zero too?',
  intro:
    'The end of the rocker is at rest for an instant only, and then it moves back. Its direction of travel changes there. Compare the velocity just before and just after that instant.',
  task: 'Step over a stop. Look at the change of the velocity arrow while its length passes through zero.',
  prior: [
    ['M03', 'A four-bar joins a crank and rocker by a rigid coupler.'],
    ['K01', 'Adding relative velocity completes the velocity triangle.'],
  ],
  concepts: [
    [
      'What changes?',
      'Velocity has both size and direction. Move two velocity arrows to a common start. Join their heads from earlier to later to see the change.',
      'mean a = (vlater − vearlier) / Δt',
    ],
    [
      'Turn at steady speed',
      'Even an arrow of constant length changes when it turns. The acceleration points from the moving pin toward the pivot. We call it the part toward the pivot (books also call it the normal or centripetal part).',
      'aₙ = ω²r',
    ],
    [
      'Change speed along a path',
      'A link that speeds up or slows down gives its end a part along the path, at right angles to the link. Books also call it the tangential part. Its sense follows the angular acceleration, α. This is the rate at which the angular speed changes.',
      'aₜ = αr',
    ],
    [
      'Add both parts',
      'The two parts are at right angles. Add their vectors. At a rocker stop the part toward the pivot vanishes, while the part along the path can remain.',
      'a = aₙ + aₜ',
    ],
    [
      'Build the diagram',
      'Start at one point, the pole, with the known crank acceleration. Add the coupler’s part toward A. Go back to the pole and draw the rocker’s part toward its pivot. The two parts across the links have known directions only, so draw a line for each. B is where they cross.',
      'aB = aA + aB/A',
    ],
    [
      'Read angular acceleration',
      'Take the part across each link from the diagram. Divide it by the length of that link. Anticlockwise is positive.',
      'α₃ = aₜ,B/A / AB   ·   α₄ = aₜ,B / O₄B',
    ],
    [
      'Scale the drive',
      'At the same configuration with a steady crank, doubling its speed doubles link rates. The acceleration diagram grows fourfold.',
      'a scales with ω²',
    ],
  ],
  trap: 'A tip that is at rest for an instant can still accelerate along its path. A crank pin moving at a steady speed still accelerates toward its pivot.',
  transfer: [
    'At the rocker stop, which part must be zero?',
    'The part toward its pivot is zero because its angular speed vanishes. The other part reverses the motion.',
  ],
  recap: 'Acceleration describes how velocity changes, including changes of direction.',
  quiz: 'At this reversal which parts of the acceleration does the rocker end have?',
  options: ['Toward the pivot only', 'Neither part', 'Along the path only', 'Both parts'],
  key: 2,
  reason: 'Its angular velocity is zero, so only the part along the path remains.',
};

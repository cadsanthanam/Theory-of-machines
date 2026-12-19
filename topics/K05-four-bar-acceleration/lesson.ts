import type { Lesson } from '../../src/shared/kinematics/Reading';
export const lesson: Lesson = {
  id: 'K05',
  question: 'What makes the rocker come back?',
  intro:
    'The end of the rocker pauses before it reverses. Its direction of travel changes there. Compare the velocity just before and just after the pause.',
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
      'Even an arrow of constant length changes when it turns. The acceleration points from the moving pin toward the pivot.',
      'aₙ = ω²r',
    ],
    [
      'Change speed along a path',
      'A changing angular speed gives a component perpendicular to the link. Its sense follows the angular acceleration.',
      'aₜ = αr',
    ],
    [
      'Add both parts',
      'The two parts are at right angles. Add their vectors. At a rocker stop the inward part vanishes while the tangential part can remain.',
      'a = aₙ + aₜ',
    ],
    [
      'Build the diagram',
      'Start at the acceleration pole with the known crank acceleration. Add the coupler normal. Intersect the two remaining tangential directions after drawing the rocker normal from the pole.',
      'aB = aA + aB/A',
    ],
    [
      'Read angular acceleration',
      'Use the tangential component of each link’s relative acceleration. Divide by the corresponding link length. Check its sense against positive rotation.',
      'α₃ = aₜ,B/A / AB   ·   α₄ = aₜ,B / O₄B',
    ],
    [
      'Scale the drive',
      'At the same configuration with a steady crank, doubling its speed doubles link rates. The acceleration diagram grows fourfold.',
      'a scales with ω²',
    ],
  ],
  trap: 'A stationary tip can have tangential acceleration. A steadily moving crank pin still has inward acceleration.',
  transfer: [
    'At the rocker stop, which part must be zero?',
    'The part toward its pivot is zero because its angular speed vanishes. The other part reverses the motion.',
  ],
  recap: 'Acceleration describes how velocity changes, including changes of direction.',
  quiz: 'At this reversal which pair fits the rocker end?',
  options: ['Inward only', 'Neither component', 'Tangential only', 'Both components'],
  key: 2,
  reason: 'Its angular velocity is zero, so only the tangential component remains.',
};

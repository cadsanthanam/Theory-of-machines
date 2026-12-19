import type { Lesson } from '../../src/shared/kinematics/Reading';
export const lesson: Lesson = {
  id: 'K04',
  question: 'Why can the jaw pause while the handle moves?',
  intro:
    'An instantaneous centre tells us where a moving link is turning right now. Start with the contact point of a wheel rolling without slip.',
  task: 'Place a test pin where you expect no motion. Nudge the wheel and compare the two traces.',
  prior: [
    ['M03', 'A four-bar joins a crank and rocker by a rigid coupler.'],
    ['M04', 'The piston pin can travel only on its guide.'],
  ],
  concepts: [
    [
      'The still point',
      'The bottom point of the wheel has no velocity relative to the ground. The top is twice as far from contact as the hub and travels twice as fast.',
      'speed = angular speed × distance from contact',
    ],
    [
      'Find it from two arrows',
      'Draw a line across each known velocity, through its own point. For a turning body these normals meet at the turn centre.',
      'IA ⟂ vA   ·   IB ⟂ vB',
    ],
    [
      'Watch the centre move',
      'The next contact belongs to another point of the wheel. A rod’s centre may lie outside the rod. During pure translation the normals are parallel and the centre is at infinity.',
      'vA = vB for pure translation',
    ],
    [
      'Count the pairs',
      'Each pair of links has one relative centre for ordinary planar motion. Count every pair once, including pairs with the frame.',
      'centres = n(n − 1)/2',
    ],
    [
      'Find the obvious centres',
      'Start at revolute pins and rolling contacts without slip. For a sliding pair the centre lies at infinity along the normal to the sliding direction.',
      'Iᵢⱼ = Iⱼᵢ',
    ],
    [
      'Line up three centres',
      'For any three links in relative plane motion the three pairwise centres lie on one straight line. Use two such lines to locate a missing centre.',
      'I₁₂, I₂₃, I₁₃ are collinear',
    ],
    [
      'Read the ratio',
      'At the common centre of two links the two velocities coincide. If the centre lies between their fixed pivots the rotations have opposite senses.',
      'abs(ω₄/ω₂) = O₂I₂₄ / O₄I₂₄',
    ],
  ],
  trap: 'The centre of a moving link relative to the frame and the centre between two moving links answer different questions.',
  transfer: [
    'Does a point with zero velocity have to stay still?',
    'No. The contact point leaves the road as the wheel rolls. Its acceleration need not be zero.',
  ],
  recap: 'Find the instantaneous centre, then use distances to compare speeds on a turning link.',
  quiz: 'A wheel rolls right without slipping. Which arrows fit the contact, centre and top?',
  options: [
    'Zero, right, double right',
    'Left, right, zero',
    'Right, right, right equally',
    'Zero, left, double right',
  ],
  key: 0,
  reason: 'At contact the translation and rotation cancel. At the top they reinforce each other.',
};

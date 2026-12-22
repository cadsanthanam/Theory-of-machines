import type { Lesson } from '../../src/shared/kinematics/Reading';
export const lesson: Lesson = {
  id: 'K04',
  question: 'Why can the jaw pause while the handle moves?',
  intro:
    'The jaw of a toggle clamp comes to rest while its handle is still moving. An instantaneous centre, the point about which a moving link is turning right now, explains it. Start with a wheel rolling without slip.',
  task: 'In the Experiment, press Measure from the contact point. Compare the speed of each point with its distance from the contact point.',
  prior: [
    ['M02', 'Count the links of a mechanism, and count the frame as one of them.'],
    ['M03', 'A four-bar joins a crank and rocker by a rigid coupler.'],
    ['M04', 'The piston pin can travel only on its guide.'],
    ['K01', 'A point on a turning link moves at right angles to its radius. Its speed is angular speed times radius.'],
  ],
  concepts: [
    [
      'The instantaneous centre',
      'The bottom point of the wheel has no velocity relative to the ground. The point of a moving link that has no velocity at this instant is its instantaneous centre. A plain name for it is the still point. The top is twice as far from contact as the hub and travels twice as fast.',
      'speed = angular speed × distance from contact',
    ],
    [
      'Find it from two arrows',
      'Draw a line across each known velocity, through its own point. If the two velocities point in different directions, the two lines cross at the instantaneous centre. If the velocities are parallel, as at the hub and the top of a wheel, the two lines can be one and the same. Then use the speeds as well: each is in proportion to the distance from the centre.',
      'IA ⟂ v_A   ·   IB ⟂ v_B',
    ],
    [
      'Watch the centre move',
      'The next contact belongs to another point of the wheel. A rod’s centre may lie outside the rod. During pure translation the normals are parallel and the centre is at infinity.',
      'v_A = v_B for pure translation',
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
      'For any three links in relative plane motion the three pairwise centres lie on one straight line. This is the three-centres rule. Use two such lines to locate a missing centre.',
      'I₁₂, I₂₃, I₁₃ are collinear',
    ],
    [
      'Read the ratio',
      'At the common centre of two links the two velocities coincide. If the centre lies between their fixed pivots the rotations have opposite senses. The two clamp pictures show the link line crossing the line through the pivots. When the handle and the link come into one line, the crossing is at the handle pivot O₂. The distance O₂I₂₄ is zero, so the arm and its jaw stop while the handle still moves.',
      'abs(ω₄/ω₂) = O₂I₂₄ / O₄I₂₄',
    ],
  ],
  trap: 'The centre of a moving link relative to the frame and the centre between two moving links answer different questions.',
  transfer: [
    'Does a point with zero velocity have to stay still?',
    'No. The contact point leaves the road as the wheel rolls. Its acceleration need not be zero.',
  ],
  recap: 'Find the instantaneous centre, then use distances to compare speeds on a turning link. A point at the centre has no speed, and that is why the clamp jaw can pause.',
  quiz: 'A wheel rolls right without slipping. Which arrows fit the contact, centre and top?',
  options: [
    'Zero, right, double right',
    'Left, right, zero',
    'Right, right, right equally',
    'Zero, left, double left',
  ],
  key: 0,
  reason: 'At contact the translation and rotation cancel. At the top they reinforce each other.',
  feedback: [
    '',
    'The wheel does not slip, so the contact point cannot move left. The top is the fastest point, not the slowest.',
    'All points share one velocity only when a body slides without turning. This wheel turns.',
    'The sizes are right, but the wheel rolls to the right, so its centre must move right.',
  ],
};

import type { Lesson } from '../../src/shared/kinematics/Reading';
export const lesson: Lesson = {
  id: 'K01',
  question: 'The crank turns steadily. Does the rocker?',
  intro:
    'Follow the crank pin of a beam engine. Its neighbour on the rocker must follow an arc and also stay one rod length away.',
  task: 'Watch the rocker at a reversal. Compare its arrow with the arrow on the moving crank pin.',
  prior: [['M03', 'A four-bar joins a crank and rocker by a rigid coupler.']],
  concepts: [
    [
      'Speed at a pin',
      'A longer radius sweeps a longer arc in the same time. Multiply radius in metres by angular speed in radians per second.',
      'v = |ω|r   ·   ω = 2πN/60 for N rev/min',
    ],
    [
      'Which way can it move?',
      'For a link turning about a fixed pivot, its moving tip travels perpendicular to the link. With two moving pins this applies to their relative velocity.',
      'v ⟂ radius',
    ],
    [
      'Look from the other pin',
      'Imagine riding with A without turning your axes. You see B turn about A. Add what you see to A’s velocity.',
      'vB = vA + vB/A',
    ],
    [
      'Close the triangle',
      'From the pole o draw oa for A. Through a draw the normal to AB. Through o draw the normal to the rocker. They meet at b.',
      'ob = oa + ab',
    ],
    [
      'Read the rotations',
      'Divide each relative speed by its own radius. Use the arrow direction to decide clockwise or anticlockwise.',
      'ω₃ magnitude = ab / AB   ·   ω₄ magnitude = ob / O₄B',
    ],
    [
      'Find another point',
      'Mark the same fraction along ab as the point lies along AB. From o to that mark is its velocity. At the midpoint average the two vectors.',
      'vP = vA + u(vB − vA)',
    ],
    [
      'Change the drive',
      'Double the input speed at a fixed angle. Every velocity doubles while the triangle keeps its shape. Reverse it and all arrows reverse.',
      'v scales with ω',
    ],
  ],
  trap: 'At the stop, A moves while B is still. The coupler then turns momentarily about B.',
  transfer: [
    'Would a paint mark halfway along the coupler stop too?',
    'No. Its velocity is halfway between the two tip velocities. At this instant one of those velocities is zero.',
  ],
  recap: 'The links fix the directions. The velocity triangle gives the speeds.',
  quiz: 'B is moving around the fixed rocker pivot. Which direction can its velocity have?',
  options: ['Along the rocker', 'Tangent to B’s arc', 'Along the frame at every angle', 'Toward A at every angle'],
  key: 1,
  reason: 'A moving B stays the same distance from its pivot. Its arrow must be perpendicular to the rocker.',
};

import type { Lesson } from '../../src/shared/kinematics/Reading';
export const lesson: Lesson = {
  id: 'K02',
  question: 'Is the piston fastest in the middle?',
  intro:
    'A crank pin goes round while a piston can only slide. Use the connecting rod to explain why their speeds differ.',
  task: 'In the Experiment, turn the crank through the first quarter turn. Find where the piston’s arrow is longest.',
  prior: [
    ['M04', 'The piston pin can travel only on its guide.'],
    ['K01', 'Adding relative velocity completes the velocity triangle.'],
  ],
  concepts: [
    [
      'Three directions',
      'A moves across the crank. B moves along the rail. The velocity of B relative to A, v_BA, is across the rod. Only the length of A’s arrow is known at first.',
      'v_A ⟂ OA   ·   v_B ∥ rail   ·   v_BA ⟂ AB',
    ],
    [
      'Close the triangle',
      'Draw the crank-pin arrow from o. The perpendicular to AB through its head crosses the rail direction through o at b. Read ob to scale.',
      'v_B = v_A + v_BA',
    ],
    [
      'The rod at a quarter turn',
      'When the crank stands upright, both pins have the same horizontal velocity. At that instant the rod translates without turning.',
      'ω₃ = −ωr cos θ / √(l² − r² sin² θ)',
    ],
    [
      'Use the exact motion first',
      'From the crank centre measure x outward along the rail. Differentiate the position for velocity. The short form below keeps the first rod correction. Check it against the exact result for short rods.',
      'x = r cos θ + √(l² − r² sin² θ)   ·   v ≈ −rω[sin θ + r sin(2θ)/(2l)]',
    ],
    [
      'Convert the input',
      'One turn is 2π radians. One minute is sixty seconds. Convert before multiplying by a radius in metres.',
      'ω = 2πN/60',
    ],
    [
      'Rubbing at a pin',
      'At the crank pin use the relative angular speed of crank and rod. At the piston pin the slider has no rotation. Multiply by the local pin radius R.',
      'v at A = Rₐ abs(ω − ω₃)   ·   v at B = Rᵦ abs(ω₃)',
    ],
  ],
  trap: 'Mid-stroke, peak speed and a quarter turn are three distinct events on this rig.',
  transfer: [
    'What changes if you lengthen the rod?',
    'Its slant changes less. Peak speed approaches crank-pin speed and the peak moves toward a quarter turn.',
  ],
  recap: 'The slider stops at both ends. On this rig it is faster than the crank pin from about 61° to 90° of crank angle, and again on the return. It is fastest at about 75°, just before mid-stroke.',
  quiz: 'Which piston arrow is impossible on this horizontal guide?',
  options: ['Left during the inward stroke', 'Right during the return', 'Up at a quarter turn', 'Zero at an end'],
  key: 2,
  reason: 'The guide rules out vertical travel at every instant.',
  feedback: [
    'The inward stroke does carry the piston left, along the guide. This arrow is possible.',
    'The return stroke does carry the piston right, along the guide. This arrow is possible.',
    '',
    'The piston stops for an instant at each end before it turns back. This arrow is possible.',
  ],
};

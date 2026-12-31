import type { Lesson } from '../../src/shared/kinematics/Reading';
export const lesson: Lesson = {
  id: 'K03',
  question: 'How much faster is the return?',
  intro:
    'A shaper carries its tool out and back over the same distance. The crank turns steadily but spends different fractions of a turn on the two strokes.',
  task: 'Compare the time for each stroke first. Then compare the two largest speeds.',
  prior: [
    ['M05', 'A crank pin slides inside the swinging lever.'],
    ['K01', 'Adding relative velocity completes the velocity triangle.'],
    ['K02', 'Use the rod’s angular speed from the velocity triangle.'],
  ],
  concepts: [
    [
      'Trace the chain',
      'Start with the crank pin B. Find the slotted lever’s turn, then the velocity at the rod pin P. Finish at the ram R.',
      'B → P → R',
    ],
    [
      'Split the pin velocity',
      'Resolve the pin arrow along and across the slot. Sliding accounts for the along component. Only the across component turns the lever.',
      'v_B = v_along + v_across',
    ],
    [
      'Use the new radius',
      'The block’s distance ρ changes. The rod pin is fixed on the lever at radius L. Both share the same angular speed at this instant.',
      'ω_L = v_across / ρ   ·   v_P = L ω_L',
    ],
    [
      'Reach the ram',
      'Draw v_RP, the velocity of R relative to P, perpendicular to the rod PR through the tip of the P arrow. Intersect the horizontal through the pole.',
      'v_R = v_P + v_RP',
    ],
    [
      'Compare like quantities',
      'Divide one stroke length by its time for mean speed. For top speed, search for the largest instantaneous speed in that stroke. The ratios need not match.',
      'mean speed = stroke / time',
    ],
  ],
  trap: 'A short return time determines a high mean speed. The shape of the motion determines its peak.',
  transfer: [
    'Why can a steady input produce a fast return?',
    'Near the lever pivot the same across speed turns the lever faster because the radius is smaller.',
  ],
  recap: 'Follow the joints in order. Only the across-slot component carries the lever around.',
  quiz: 'Which pair gives the pin velocity when both motions are present?',
  options: [
    'Two along the slot',
    'Two across the slot',
    'One along the rod and one along the frame, always',
    'One along the slot and one across it',
  ],
  key: 3,
  reason: 'The slot gives two perpendicular directions. Sliding and carriage add as vectors.',
  feedback: [
    'Two arrows on one line can never make an arrow that points off that line. The pin also moves across the slot.',
    'Two arrows across the slot leave out the sliding. The block also moves along the slot.',
    'The rod is not connected to the crank pin, and the pin does not follow the frame. Use the directions of the slot.',
    '',
  ],
};

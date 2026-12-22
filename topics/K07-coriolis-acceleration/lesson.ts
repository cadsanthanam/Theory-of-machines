import type { Lesson } from '../../src/shared/kinematics/Reading';
export const lesson: Lesson = {
  id: 'K07',
  question: 'When is there a Coriolis part?',
  intro:
    'The Coriolis part is an extra acceleration that points across a slot. Follow a block sliding in a rotating slot. Compare it with a block fixed to the arm and with a block sliding while the arm stands still.',
  task: 'Trace the block first. Then look across the slot for the extra part of the acceleration.',
  prior: [
    ['K03', 'Resolve the pin velocity along and across the slot.'],
    ['K05', 'Add the part toward the pivot and the part along the path.'],
  ],
  concepts: [
    [
      'Two movements at once',
      'The block rides around with the arm and slides along it. Let e point along the slot, away from the pivot, and t a quarter turn anticlockwise from e. The sliding speed is s. The point of the arm that lies under the block at this instant is called the coincident point, or here the lever point. It moves only with the arm: ρω across the slot. The block has that motion and its own sliding.',
      'v = s e + ρω t',
    ],
    [
      'Find the extra part',
      'Turn the sliding arrow a quarter turn in the arm’s sense. That is the direction of the Coriolis part. Use the sliding speed s along the slot, not the whole speed of the block.',
      'a꜀ = 2ωs t',
    ],
    [
      'Why twice?',
      'The slide arrow turns with the slot. At the same time the block changes radius, changing its carried speed. Each contributes the same across-slot term.',
      'ωs + ωs = 2ωs',
    ],
    [
      'Make it disappear',
      'Lock the block or stop the arm. Either removes the Coriolis part. Reversing just one motion switches its side. Reversing both keeps its side.',
      'ωs = 0 gives a꜀ = 0',
    ],
    [
      'Add the four parts',
      'The block’s acceleration is the sum of four parts. The lever point gives two: toward the pivot, and along its path. The sliding acceleration ds/dt lies along the slot. The Coriolis part lies across it. This is for a pivot that does not move.',
      'a = −ρω² e + ρα t + (ds/dt) e + 2ωs t',
    ],
    [
      'Close the slotted-lever diagram',
      'The crank pin’s acceleration is known. Take away the lever point’s part toward the pivot and the Coriolis part. Split what is left along and across the lever. Along it is the sliding acceleration. A minus sign there means toward the lever pivot. Across it is ρα.',
      'α = (aB · t − 2ωs)/ρ for a fixed pivot',
    ],
  ],
  trap: 'A curved path alone cannot identify the Coriolis part. Check both the angular speed of the link and the sliding speed along it.',
  transfer: [
    'What if the block moves inward at the same speed?',
    'With the same rotation, the Coriolis part reverses and keeps its size. The part toward the pivot still points to the pivot.',
  ],
  recap:
    'Relative sliding along a turning link adds acceleration across the slot. Remove either motion and that part disappears.',
  quiz: 'The arm points right and turns anticlockwise. The block slides outward. Which way is the extra arrow?',
  options: ['Right', 'Left', 'Down', 'Up'],
  key: 3,
  reason: 'Turn the outward arrow a quarter turn anticlockwise to obtain the upward direction.',
};

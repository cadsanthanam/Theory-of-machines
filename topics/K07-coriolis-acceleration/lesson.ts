import type { Lesson } from '../../src/shared/kinematics/Reading';
export const lesson: Lesson = {
  id: 'K07',
  question: 'Does sliding along a swinging lever add anything?',
  intro:
    'Follow a block sliding in a rotating slot. Compare it with a block fixed to the arm and with a block sliding while the arm stands still.',
  task: 'Trace the block first. Then look across the slot for the extra component of acceleration.',
  prior: [
    ['K03', 'Resolve the pin velocity along and across the slot.'],
    ['K05', 'Add the inward and tangential acceleration components.'],
  ],
  concepts: [
    [
      'Two movements at once',
      'The block rides around with the arm and slides along it. Write e along the slot and t a quarter turn anticlockwise from e.',
      'v = s e + ρω t',
    ],
    [
      'Find the extra part',
      'Turn the sliding arrow a quarter turn in the arm’s sense. That is the direction of the Coriolis component. Use relative sliding speed.',
      'a꜀ = 2ωs t',
    ],
    [
      'Why twice?',
      'The slide arrow turns with the slot. At the same time the block changes radius, changing its carried speed. Each contributes the same across-slot term.',
      'ωs + ωs = 2ωs',
    ],
    [
      'Make it disappear',
      'Lock the block or stop the arm. Either removes the extra component. Reversing just one motion switches its side. Reversing both keeps its side.',
      'ωs = 0 gives a꜀ = 0',
    ],
    [
      'Account for the moving origin',
      'Start with the pivot acceleration. Add inward, tangential, relative sliding and Coriolis parts. For a fixed pivot the first term vanishes.',
      'a = aO − ρω² e + ρα t + (ds/dt) e + 2ωs t',
    ],
    [
      'Close the slotted-lever diagram',
      'Use the known crank-pin acceleration. Subtract the inward and Coriolis arrows. Resolve the remainder along and across the lever to find sliding and angular acceleration.',
      'α = (aB · t − 2ωs)/ρ for a fixed pivot',
    ],
  ],
  trap: 'A curved path alone cannot identify the Coriolis part. Check both the turning rate and the relative sliding speed.',
  transfer: [
    'What if the block moves inward at the same speed?',
    'With the same rotation, the Coriolis component reverses and keeps its size. The inward normal still points to the pivot.',
  ],
  recap:
    'Relative sliding along a turning link adds acceleration across the slot. Remove either motion and that part disappears.',
  quiz: 'The arm points right and turns anticlockwise. The block slides outward. Which way is the extra arrow?',
  options: ['Right', 'Left', 'Down', 'Up'],
  key: 3,
  reason: 'Turn the outward arrow a quarter turn anticlockwise to obtain the upward direction.',
};

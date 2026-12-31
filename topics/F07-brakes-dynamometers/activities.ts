// The words of the three activities, from the lesson manuscript (draft/content.md, the Experiment).
import type { ActivityId } from './labCase';
import { ACTIVITY_TITLES } from './view';

export interface Activity {
  readonly id: ActivityId;
  readonly title: string;
  readonly instruction: string;
  readonly guess: { readonly question: string; readonly options: readonly string[] };
  readonly steps: readonly string[];
  readonly remember: string;
}

export const ACTIVITIES: Readonly<Record<ActivityId, Activity>> = {
  A001: {
    id: 'A001', title: ACTIVITY_TITLES[0], instruction: 'Reverse the drum and watch the friction arrow on the block. Then lower the block’s face below the pivot.',
    guess: { question: 'With the drum reversed, the braking torque will be:', options: ['Larger', 'Smaller', 'The same'] },
    steps: ['Read the torque with the drum counter-clockwise.', 'Press Reverse the drum and read it again.', 'Set the face height to 0 mm and reverse the drum both ways.',
      'With the drum counter-clockwise, set the face height to 200, 400, 600 and then 700 mm below the pivot.'],
    remember: 'First find which way the drum’s surface moves. That tells you whether friction helps the lever or fights it.',
  },
  A002: {
    id: 'A002', title: ACTIVITY_TITLES[1], instruction: 'Reverse the drum and see which end of the band goes tight. Then move the marker round the band.',
    guess: { question: 'The tight end will be:', options: ['The lever end', 'The pin end'] },
    steps: ['Read the torque and the two tensions.', 'Move the marker, by dragging or with the arrow keys (2.25° a press), from the slack end to the tight end and read the tension on the way.',
      'Press Reverse the drum and do the same again.'],
    remember: 'The pull holds only the lever end. Which end that is, tight or slack, depends on the way the drum turns.',
  },
  A003: {
    id: 'A003', title: ACTIVITY_TITLES[2], instruction: 'Hang the weight, read the spring balance, and work out the power.',
    guess: { question: 'With a heavier weight the spring balance will read:', options: ['More', 'Less', 'The same'] },
    steps: ['From the two readings and the speed, work out the torque and the power yourself. Then press More to see them and check yours.',
      'Choose 200 N, then 600 N, and read the spring balance each time.'],
    remember: 'The rope brake gives two forces and a speed. You work out the power.',
  },
};

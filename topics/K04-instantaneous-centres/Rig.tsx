// The four-bar rig of K04 activity 3: the shared rig with this topic's preset lengths. Positions come from the caller (M03 through view.ts).
import { FourBarRig } from '../../src/shared/kinematics/FourBarRig';
import type { FourBarRigProps } from '../../src/shared/kinematics/FourBarRig';
import { FOUR } from './view';

export const Rig = (p: Omit<FourBarRigProps, 'crankMm' | 'frameMm'>) => <FourBarRig {...p} crankMm={FOUR[0]} frameMm={FOUR[3]} />;

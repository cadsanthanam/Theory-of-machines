// The four-bar rig of K05 as drawn in every activity: the shared rig with this topic's preset lengths. Positions come from the caller (M03 through view.ts).
import { FourBarRig } from '../../src/shared/kinematics/FourBarRig';
import type { FourBarLinkId, FourBarRigProps } from '../../src/shared/kinematics/FourBarRig';
import { FRAME_MM, PRESET } from './view';
export type LinkId = FourBarLinkId;

export const Rig = (p: Omit<FourBarRigProps, 'crankMm' | 'frameMm'>) => <FourBarRig {...p} crankMm={PRESET[0]} frameMm={FRAME_MM} />;

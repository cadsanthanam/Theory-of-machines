// The four-bar rig of K01 as drawn in every activity: the shared rig with this topic's preset lengths. Positions come from the caller (M03 through view.ts).
import { FourBarRig } from '../../src/shared/kinematics/FourBarRig';
import type { FourBarLinkId, FourBarRigProps } from '../../src/shared/kinematics/FourBarRig';
import { FRAME_MM, PRESET } from './view';
export { Name, out } from '../../src/shared/kinematics/FourBarRig';
export type LinkId = FourBarLinkId;
export type RigProps = Omit<FourBarRigProps, 'crankMm' | 'frameMm'>;

export const Rig = (p: RigProps) => <FourBarRig {...p} crankMm={PRESET[0]} frameMm={FRAME_MM} />;

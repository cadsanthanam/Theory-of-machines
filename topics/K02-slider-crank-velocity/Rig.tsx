// The slider-crank rig of K02: the shared rig with this topic's preset lengths.
import { SliderRig } from '../../src/shared/kinematics/SliderRig';
import type { SliderLinkId } from '../../src/shared/kinematics/SliderRig';
import type { Vec } from '../../src/shared/kinematics/arrows';
import { L_MM, R_MM } from './view';
export { Name, out } from '../../src/shared/kinematics/SliderRig';
export type LinkId = SliderLinkId;

export const Rig = (p: { pose: { A: Vec; B: Vec }; u: number; highlight?: LinkId | undefined; handle?: boolean }) => <SliderRig {...p} rMm={R_MM} lMm={L_MM} />;

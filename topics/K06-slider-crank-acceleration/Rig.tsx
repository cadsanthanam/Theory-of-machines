// K06 rig: the shared slider-crank rig at the K06 crank (40 mm) and the chosen rod.
import { SliderRig } from '../../src/shared/kinematics/SliderRig';
import type { SliderLinkId } from '../../src/shared/kinematics/SliderRig';
import type { Vec } from '../../src/shared/kinematics/arrows';
import { R_MM } from './view';
export { Name, out } from '../../src/shared/kinematics/SliderRig';
export type LinkId = SliderLinkId;
export const Rig = (p: { pose: { A: Vec; B: Vec }; lMm: number; u: number; highlight?: LinkId | undefined; handle?: boolean }) => <SliderRig {...p} rMm={R_MM} />;

// The shaper drive of K07 activity 3 drawn flat: the shared rig with the shaper's preset sizes (the K03 model owns them). Positions come from this topic's
// model (K03 velocities over M05 positions) in metres; the shared rig takes them in mm. No arrows and no handle target here; the activity adds those.
import { ShaperRig } from '../../src/shared/kinematics/ShaperRig';
import type { Vec } from '../../src/shared/kinematics/arrows';
import { PRESET } from '../K03-compound-linkage-velocity/model';
import type { Accelerations } from './model';
import { RAIL_MM } from './view';

const mm = (p: Vec): Vec => [p[0] * 1000, p[1] * 1000];

export function Rig({ a, u, handle = false }: { a: Accelerations; u: number; handle?: boolean }) {
  if (a.status !== 'valid') return null;
  return <ShaperRig pose={{ B: mm(a.B!), P: mm(a.P!), R: mm(a.R!), e: a.e! }} dMm={PRESET.dMm} rMm={PRESET.rMm} LMm={PRESET.LMm} railMm={RAIL_MM} u={u} handle={handle} />;
}

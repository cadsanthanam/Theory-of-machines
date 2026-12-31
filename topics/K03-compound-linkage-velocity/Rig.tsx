// The shaper drive of K03 drawn flat: the shared rig with this topic's preset sizes. Positions come from the model (M05 through model.ts) in metres;
// the shared rig takes them in mm. No arrows and no handle target here; the activity adds those.
import { ShaperRig } from '../../src/shared/kinematics/ShaperRig';
import type { Vec } from '../../src/shared/kinematics/arrows';
import { PRESET } from './model';
import type { Velocities } from './model';
import { RAIL_MM } from './view';

const mm = (p: Vec): Vec => [p[0] * 1000, p[1] * 1000];

export function Rig({ v, u, handle = false }: { v: Velocities; u: number; handle?: boolean }) {
  if (v.status !== 'valid') return null;
  return <ShaperRig pose={{ B: mm(v.B!), P: mm(v.P!), R: mm(v.R!), e: v.e! }} dMm={PRESET.dMm} rMm={PRESET.rMm} LMm={PRESET.LMm} railMm={RAIL_MM} u={u} handle={handle} />;
}

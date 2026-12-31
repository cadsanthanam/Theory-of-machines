// The drawing angle of a driven gear for a pitch point in any direction. drivenDrawAngleRad() knows only a pitch point on +x; in a train or
// round a sun gear it can lie anywhere. Display only: the speed of the driven gear always comes from a topic's model.
import { drivenDrawAngleRad } from './toothOutline';
import type { Mesh } from './toothOutline';

/**
 * @param pitchDirectionRad direction from the driver's centre to the pitch point, anticlockwise from +x. An external driven gear is
 * centred in that direction; a ring is centred the opposite way.
 */
export const meshedDrawAngleRad = (driverAngleRad: number, z1: number, z2: number, mesh: Mesh, pitchDirectionRad: number): number =>
  drivenDrawAngleRad(driverAngleRad - pitchDirectionRad, z1, z2, mesh) + pitchDirectionRad;

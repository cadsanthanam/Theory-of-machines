// The shared state of the M03 Plant station, read by the page (React) and by the 3D scene (a separate renderer).
import { createStore } from '../../src/shared/plant/store';
import type { Store } from '../../src/shared/plant/store';
import { startSnapshot } from './station';
import type { StationSnapshot } from './station';

export type BeamStore = Store<StationSnapshot>;
export const createBeamStore = (): BeamStore => createStore<StationSnapshot>(startSnapshot);
/** One session for the whole page, above the route-switched views. Module-level because the 3D scene lives in the three.js reconciler. The 2D Experiment of this topic keeps its own case (experimentCase.ts): the station's link opens it on the station's frame, the other cranks are not in it. */
export const beamSession: BeamStore = createBeamStore();
/** Reset station (PV3): the start crank and angle, no guesses, nothing tested, the rule closed. */
export const resetStation = (store: BeamStore): void => store.set({ ...startSnapshot });

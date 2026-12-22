// The shared state of the M07 Plant station, read by the page (React) and by the 3D scene (a separate renderer).
import { createStore } from '../../src/shared/plant/store';
import type { Store } from '../../src/shared/plant/store';
import { startSnapshot } from './station';
import type { StationSnapshot } from './station';

export type ClampStore = Store<StationSnapshot>;
export const createClampStore = (): ClampStore => createStore<StationSnapshot>(startSnapshot);
/** One session for the whole page, above the route-switched views. Module-level because the 3D scene lives in the three.js reconciler. The 2D Experiment of this topic keeps its own state. */
export const clampSession: ClampStore = createClampStore();
/** Reset station (PV3): the handle fully open, the middle window chosen, no guess, nothing tested, toggle position hidden. */
export const resetStation = (store: ClampStore): void => store.set({ ...startSnapshot });

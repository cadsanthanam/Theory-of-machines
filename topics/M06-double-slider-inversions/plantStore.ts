// The shared state of the M06 Plant station, read by the page (React) and by the 3D scene (a separate renderer).
import { createStore } from '../../src/shared/plant/store';
import type { Store } from '../../src/shared/plant/store';
import { startSnapshot } from './station';
import type { StationSnapshot } from './station';

export type DriveStore = Store<StationSnapshot>;
export const createDriveStore = (): DriveStore => createStore<StationSnapshot>(startSnapshot);
/** One session for the whole page, above the route-switched views. Module-level because the 3D scene lives in the three.js reconciler. The 2D Experiment of this topic keeps its own state (it also offers the trammel and the Scotch yoke). */
export const driveSession: DriveStore = createDriveStore();
/** Reset station (PV3): the start offset and angle, no guesses, nothing tested, the circle closed, the parts together. */
export const resetStation = (store: DriveStore): void => store.set({ ...startSnapshot });

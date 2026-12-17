// The shared state of the M01 Plant station, read by the page (React) and by the 3D scene (a separate renderer).
import { createStore } from '../../src/shared/plant/store';
import type { Store } from '../../src/shared/plant/store';
import { startSnapshot } from './station';
import type { StationSnapshot } from './station';

export type JointStore = Store<StationSnapshot>;
export const createJointStore = (): JointStore => createStore<StationSnapshot>(startSnapshot);
/** One session for the whole page, above the route-switched views. Module-level because the 3D scene lives in the three.js reconciler. */
export const jointSession: JointStore = createJointStore();
/** Reset station (PV3): the start joint and angle, no guesses, nothing tested, the joint type closed. */
export const resetStation = (store: JointStore): void => store.set({ ...startSnapshot });

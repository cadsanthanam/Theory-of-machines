// The shared state of the M08 Plant station, read by the page (React) and by the 3D scene (a separate renderer).
import { createStore } from '../../src/shared/plant/store';
import type { Store } from '../../src/shared/plant/store';
import { startSnapshot } from './station';
import type { StationSnapshot } from './station';

export type PivotStore = Store<StationSnapshot>;
export const createPivotStore = (): PivotStore => createStore<StationSnapshot>(startSnapshot);
/** One session for the whole page, above the route-switched views. Module-level because the 3D scene lives in the three.js reconciler. The 2D Experiment of this topic keeps its own state. */
export const pivotSession: PivotStore = createPivotStore();
/** Reset station (PV3): Case 1, the peg at its start, nothing swung, no guess, centre lines hidden. */
export const resetStation = (store: PivotStore): void => store.set({ ...startSnapshot });

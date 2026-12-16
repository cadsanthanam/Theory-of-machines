// Shared state of the shaper Plant station, read by the page (React) and by the 3D scene (a separate renderer).
// A plain store rather than context: the scene lives in the three.js reconciler. No three.js import here, so the poster rung loads no 3D code.
export interface PlantSnapshot {
  readonly r: number; // crank radius, mm (a what-if choice)
  readonly theta: number; // model driver angle, rad in [0, 2 pi); the 3D station turns it clockwise (decreasing)
  readonly xray: boolean; // display only (PV7)
}

type Listener = () => void;
export function createPlantStore(initial: PlantSnapshot) {
  let snapshot = initial;
  const listeners = new Set<Listener>();
  return {
    get: () => snapshot,
    set(patch: Partial<PlantSnapshot>) { snapshot = { ...snapshot, ...patch }; listeners.forEach(l => l()); },
    subscribe(listener: Listener) { listeners.add(listener); return () => { listeners.delete(listener); }; },
  };
}
export type PlantStore = ReturnType<typeof createPlantStore>;
/**
 * One session for the whole M05 page, above the route-switched views (chapter SSOT N6, X3): the 2D Experiment and the Plant station
 * both read and write the case (crank radius) and the angle, so switching views keeps the same case. Playback pauses when a view unmounts.
 * Module-level rather than context because the 3D scene lives in the three.js reconciler.
 */
export const shaperSession: PlantStore = createPlantStore({ r: 100, theta: 0, xray: false });

// Shared state of the shaper Plant station, read by the page (React) and by the 3D scene (a separate renderer).
// A plain store rather than context: the scene lives in the three.js reconciler. No three.js import here, so the poster rung loads no 3D code.
export interface PlantSnapshot {
  readonly r: number; // crank radius, mm (a what-if choice)
  readonly phi: number; // drive progress, rad in [0, 2 pi); the machine turns clockwise
  readonly xray: boolean; // display only (PV7)
}
const TURN = 2 * Math.PI;
/** The station drives the crank clockwise, so the long (cutting) stroke is the forward stroke. Same model, driver angle theta = 2 pi - phi. */
export const thetaOf = (phi: number): number => (phi === 0 ? 0 : TURN - phi);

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
/** One store per mounted station, handed to the scene through this module-level slot (the scene has no React context). */
export const plantStore: { current: PlantStore | null } = { current: null };

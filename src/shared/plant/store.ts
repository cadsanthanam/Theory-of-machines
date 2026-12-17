// A tiny external store for a Plant station's state, read by the page (React) and by the 3D scene (a separate renderer).
// A plain store rather than context because the scene lives in the three.js reconciler. No three.js import, so the poster rung loads no 3D code.
type Listener = () => void;
export function createStore<T extends object>(initial: T) {
  let snapshot = initial;
  const listeners = new Set<Listener>();
  return {
    get: (): T => snapshot,
    set(patch: Partial<T>) { snapshot = { ...snapshot, ...patch }; listeners.forEach(l => l()); },
    subscribe(listener: Listener) { listeners.add(listener); return () => { listeners.delete(listener); }; },
  };
}
export type Store<T extends object> = ReturnType<typeof createStore<T>>;

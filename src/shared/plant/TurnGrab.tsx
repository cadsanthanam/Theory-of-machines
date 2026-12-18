// An invisible handle on a turning part of the machine: the learner takes hold of it with mouse, pen or finger and turns the part about its pivot
// (docs/CH01_AUDIT_AND_MASTER_BUILD_PLAN.md, plan item P2-1). Mount it inside the group that carries the grip (a crank pin, a handle end).
// It reads the pointer's ray, finds the point on the mechanism plane and hands the angle to `onTurn`; it owns no model and no state of the station.
// The slider and the keys stay the equal route (chapter SSOT X9): nothing here is reachable by keyboard, and nothing needs to be.
// While the learner looks around (ViewRig), the same drag moves the camera, so the handle stands down.
import { useEffect, useRef, useSyncExternalStore } from 'react';
import type { RefObject } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import type { ThreeEvent } from '@react-three/fiber';
import { Matrix4, Vector3 } from 'three';
import type { Mesh, Object3D, PerspectiveCamera, Ray } from 'three';
import { angleAbout, dragTo, plantHand, rayOnPlane, startGrab } from './drag';
import type { Grab, Vec2 } from './drag';
import { MIN_TARGET_PX, pixelsPerUnit } from './picking';
import { plantView } from './viewStore';

export interface TurnGrabProps {
  /** The group whose frame the mechanism is flat in: `pivot` and `planeZ` are given in it. */
  frame: RefObject<Object3D | null>;
  /** The pivot the part turns about, in that frame. */
  pivot: Vec2;
  /** The plane the grip moves in, z in that frame. */
  planeZ: number;
  /** Radius of the visible grip, in scene units. The target is never smaller, and is grown to at least 44 px on screen. */
  gripRadius: number;
  /** Closer to the pivot than this the pointer gives no angle. */
  deadRadius: number;
  /** The part's angle now, in degrees. */
  angle: () => number;
  /** Turn the part to this angle (0 to 360). The station decides what that does. */
  onTurn: (degrees: number) => void;
}

const inverse = new Matrix4(), origin = new Vector3(), direction = new Vector3(), centre = new Vector3();

export function TurnGrab({ frame, pivot, planeZ, gripRadius, deadRadius, angle, onTurn }: TurnGrabProps) {
  const { camera, size, gl } = useThree();
  const mesh = useRef<Mesh>(null), grab = useRef<Grab | null>(null);
  const looking = useSyncExternalStore(plantView.subscribe, () => plantView.get().looking);

  /** The pointer's angle about the pivot, on the mechanism plane. */
  const pointerDeg = (ray: Ray): number | null => {
    const f = frame.current;
    if (!f) return null;
    inverse.copy(f.matrixWorld).invert();
    origin.copy(ray.origin).applyMatrix4(inverse); direction.copy(ray.direction).transformDirection(inverse);
    const p = rayOnPlane([origin.x, origin.y, origin.z], [direction.x, direction.y, direction.z], planeZ);
    return p ? angleAbout(pivot, p, deadRadius) : null;
  };
  const release = () => {
    if (!grab.current) return;
    grab.current = null;
    plantHand.set({ dragging: false });
    gl.domElement.style.cursor = '';
    delete gl.domElement.dataset.grab;
  };
  // Leaving the station, or switching Look around on mid-drag, lets go.
  useEffect(() => release, []); // the first render's release is enough: it reads only refs and the canvas
  useEffect(() => { if (looking) release(); }, [looking]);
  // A finger on the grip must turn the part, not scroll the page: the page's own touch handling is held off only while a drag is on.
  useEffect(() => {
    const element = gl.domElement, hold = (event: TouchEvent) => { if (grab.current && event.cancelable) event.preventDefault(); };
    element.addEventListener('touchstart', hold, { passive: false }); element.addEventListener('touchmove', hold, { passive: false });
    return () => { element.removeEventListener('touchstart', hold); element.removeEventListener('touchmove', hold); };
  }, [gl]);
  // The target keeps at least 44 px on screen, whatever the stage size (chapter SSOT X9).
  useFrame(() => {
    const m = mesh.current;
    if (!m) return;
    const distance = m.getWorldPosition(centre).distanceTo(camera.position), perUnit = pixelsPerUnit(size.height, (camera as PerspectiveCamera).fov, distance);
    const radius = perUnit > 0 ? Math.max(gripRadius, MIN_TARGET_PX / 2 / perUnit) : gripRadius;
    m.scale.setScalar(radius);
    gl.domElement.dataset.grabPx = String(Math.round(2 * radius * perUnit)); // read by tests: the target's size on screen
  });

  const down = (event: ThreeEvent<PointerEvent>) => {
    if (looking) return;
    const at = pointerDeg(event.ray);
    if (at === null) return;
    event.stopPropagation();
    (event.target as Element).setPointerCapture(event.pointerId);
    grab.current = startGrab(angle(), at);
    plantHand.set({ dragging: true, used: true });
    gl.domElement.style.cursor = 'grabbing';
    gl.domElement.dataset.grab = 'on'; // read by tests
  };
  const move = (event: ThreeEvent<PointerEvent>) => {
    if (!grab.current) return;
    event.stopPropagation();
    const at = pointerDeg(event.ray);
    if (at !== null) onTurn(dragTo(grab.current, at));
  };
  const up = (event: ThreeEvent<PointerEvent>) => {
    if (!grab.current) return;
    event.stopPropagation();
    (event.target as Element).releasePointerCapture(event.pointerId);
    release();
  };
  return <mesh ref={mesh} userData={{ hit: true, flat: true }}
    onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
    onPointerOver={() => { if (!looking && !grab.current) gl.domElement.style.cursor = 'grab'; }}
    onPointerOut={() => { if (!grab.current) gl.domElement.style.cursor = ''; }}>
    <sphereGeometry args={[1, 12, 8]} />
    <meshBasicMaterial visible={false} />
  </mesh>;
}

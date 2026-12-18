// An invisible handle on a moving part of the machine: the learner takes hold of it with mouse, pen or finger
// (docs/CH01_AUDIT_AND_MASTER_BUILD_PLAN.md, plan items P2-1, P2-2). Mount it inside the group that carries the grip (a crank pin, a handle end, a peg).
// It reads the pointer's ray and reports the point where it meets the mechanism plane; it owns no model and no state of the station.
// TurnGrab (a part that turns about a pivot) and SlideGrab (a part that is placed on the plane) are built on it.
// The sliders and the keys stay the equal route (chapter SSOT X9): nothing here is reachable by keyboard, and nothing needs to be.
// While the learner looks around (ViewRig), the same drag moves the camera, so the handle stands down.
import { useEffect, useRef, useSyncExternalStore } from 'react';
import type { RefObject } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import type { ThreeEvent } from '@react-three/fiber';
import { Matrix4, Vector3 } from 'three';
import type { Mesh, Object3D, PerspectiveCamera, Ray } from 'three';
import { plantHand, rayOnPlane, slideTo, startSlide } from './drag';
import type { Slide, Vec2 } from './drag';
import { MIN_TARGET_PX, pixelsPerUnit } from './picking';
import { plantView } from './viewStore';

export interface PlaneGrabProps {
  /** The group whose frame the mechanism is flat in: the plane and every reported point are given in it. */
  frame: RefObject<Object3D | null>;
  /** The plane the grip moves in, z in that frame. */
  planeZ: number;
  /** Radius of the visible grip, in scene units. The target is never smaller, and is grown to at least 44 px on screen. */
  gripRadius: number;
  /** The pointer came down on the grip, at this point of the plane. Return false to leave the part alone. */
  onGrab: (point: Vec2) => boolean;
  /** The pointer moved to this point of the plane while the part is held. */
  onDrag: (point: Vec2) => void;
}

const inverse = new Matrix4(), origin = new Vector3(), direction = new Vector3(), centre = new Vector3();

export function PlaneGrab({ frame, planeZ, gripRadius, onGrab, onDrag }: PlaneGrabProps) {
  const { camera, size, gl } = useThree();
  const mesh = useRef<Mesh>(null), held = useRef(false);
  const looking = useSyncExternalStore(plantView.subscribe, () => plantView.get().looking);

  /** Where the pointer's ray meets the mechanism plane, in the frame's own coordinates. */
  const pointOn = (ray: Ray): Vec2 | null => {
    const f = frame.current;
    if (!f) return null;
    inverse.copy(f.matrixWorld).invert();
    origin.copy(ray.origin).applyMatrix4(inverse); direction.copy(ray.direction).transformDirection(inverse);
    return rayOnPlane([origin.x, origin.y, origin.z], [direction.x, direction.y, direction.z], planeZ);
  };
  const release = () => {
    if (!held.current) return;
    held.current = false;
    plantHand.set({ dragging: false });
    gl.domElement.style.cursor = '';
    delete gl.domElement.dataset.grab;
  };
  // Leaving the station, or switching Look around on mid-drag, lets go.
  useEffect(() => release, []); // the first render's release is enough: it reads only refs and the canvas
  useEffect(() => { if (looking) release(); }, [looking]);
  // A finger on the grip must move the part, not scroll the page: the page's own touch handling is held off only while a drag is on.
  useEffect(() => {
    const element = gl.domElement, hold = (event: TouchEvent) => { if (held.current && event.cancelable) event.preventDefault(); };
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
    const at = pointOn(event.ray);
    if (at === null || !onGrab(at)) return;
    event.stopPropagation();
    (event.target as Element).setPointerCapture(event.pointerId);
    held.current = true;
    plantHand.set({ dragging: true, used: true });
    gl.domElement.style.cursor = 'grabbing';
    gl.domElement.dataset.grab = 'on'; // read by tests
  };
  const move = (event: ThreeEvent<PointerEvent>) => {
    if (!held.current) return;
    event.stopPropagation();
    const at = pointOn(event.ray);
    if (at !== null) onDrag(at);
  };
  const up = (event: ThreeEvent<PointerEvent>) => {
    if (!held.current) return;
    event.stopPropagation();
    (event.target as Element).releasePointerCapture(event.pointerId);
    release();
  };
  return <mesh ref={mesh} userData={{ hit: true, flat: true }}
    onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
    onPointerOver={() => { if (!looking && !held.current) gl.domElement.style.cursor = 'grab'; }}
    onPointerOut={() => { if (!held.current) gl.domElement.style.cursor = ''; }}>
    <sphereGeometry args={[1, 12, 8]} />
    <meshBasicMaterial visible={false} />
  </mesh>;
}

export interface SlideGrabProps {
  frame: RefObject<Object3D | null>;
  planeZ: number;
  gripRadius: number;
  /** Where the part stands now, in the frame's coordinates. */
  position: () => Vec2;
  /** Move the part to this point of the plane. The station decides what that does (rounding, limits). */
  onSlide: (point: Vec2) => void;
}
/** A part that is placed anywhere on the mechanism plane (a peg on a drawing board). The part keeps its place under the pointer: it does not jump to it. */
export function SlideGrab({ frame, planeZ, gripRadius, position, onSlide }: SlideGrabProps) {
  const slide = useRef<Slide | null>(null);
  return <PlaneGrab frame={frame} planeZ={planeZ} gripRadius={gripRadius}
    onGrab={point => { slide.current = startSlide(position(), point); return true; }}
    onDrag={point => { if (slide.current) onSlide(slideTo(slide.current, point)); }} />;
}

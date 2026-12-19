import { useLayoutEffect, useSyncExternalStore } from 'react';
import { useThree } from '@react-three/fiber';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import type { PerspectiveCamera } from 'three';
import { clampView, controlLimits, homeView, isHome, stepView, verticalFovOf } from './camera';
import type { Home, Vec3, View } from './camera';
import { inspection } from './inspection';
import type { Envelope } from './inspection';
import { InspectionRig } from './InspectionRig';
import { plantView } from './viewStore';

/**
 * The station camera, with the limited look-around (owner request, 17 December 2026; chapter SSOT PV4). It places the station's home camera and keeps its
 * field of view matched to the stage. While the learner has "Look around" on, three.js's own OrbitControls (no new dependency) turns, zooms and moves the
 * camera by mouse, touch and wheel, and the on-screen buttons and keys send steps through the same limits (camera.ts). Switching it off, or Reset view,
 * returns exactly to the home view, which is the only view the rendered backdrop fits. The camera never touches the model or the records.
 */
export function ViewRig({ home, box }: { home: Home; box: Envelope }) {
  const open = useSyncExternalStore(inspection.subscribe, () => inspection.get().open);
  return open ? <InspectionRig box={box} yaw={home.yaw} /> : <LessonRig home={home} />;
}
function LessonRig({ home }: { home: Home }) {
  const { camera, gl, size, invalidate } = useThree();
  const looking = useSyncExternalStore(plantView.subscribe, () => plantView.get().looking);
  const cam = camera as PerspectiveCamera;
  // The home camera, and its field of view follows the stage shape. A view the learner has moved keeps its pose.
  useLayoutEffect(() => {
    cam.aspect = size.width / Math.max(size.height, 1); cam.fov = verticalFovOf(home.halfTan, size.width / Math.max(size.height, 1)); cam.near = 1; cam.far = 220;
    if (plantView.get().eye === null) { cam.position.set(...home.eye); cam.lookAt(...home.target); }
    cam.updateProjectionMatrix();
    invalidate();
  }, [cam, size, home, invalidate]);
  useLayoutEffect(() => {
    if (!looking) return;
    const controls = new OrbitControls(cam, gl.domElement);
    Object.assign(controls, controlLimits(home), { enableDamping: false, screenSpacePanning: true });
    const start = plantView.get();
    controls.target.set(...(start.target ?? home.target)); controls.update();
    gl.domElement.dataset.view = start.eye ? 'moved' : 'home';
    const vec = (v: { x: number; y: number; z: number }): Vec3 => [v.x, v.y, v.z];
    const current = (): View => ({ eye: vec(cam.position), target: vec(controls.target) });
    // Keep whatever the controls did inside the limits (the pan has none of its own), and tell the labels and the backdrop.
    const place = (v: View) => {
      const c = clampView(home, v);
      cam.position.set(...c.eye); controls.target.set(...c.target); cam.lookAt(...c.target);
      plantView.set(isHome(home, c) ? { eye: null, target: null } : { eye: c.eye, target: c.target });
      gl.domElement.dataset.view = isHome(home, c) ? 'home' : 'moved'; // read by tests: whether the camera is away from the station's home view
      invalidate();
    };
    const onChange = () => place(current());
    controls.addEventListener('change', onChange);
    let seen = plantView.get().command?.n ?? 0;
    const unsubscribe = plantView.subscribe(() => {
      const c = plantView.get().command;
      if (!c || c.n === seen) return;
      seen = c.n;
      place(c.action === 'reset' ? homeView(home) : stepView(home, current(), c.action));
    });
    return () => {
      unsubscribe(); controls.removeEventListener('change', onChange); controls.dispose();
      cam.position.set(...home.eye); cam.lookAt(...home.target);
      plantView.set({ eye: null, target: null });
      delete gl.domElement.dataset.view;
      invalidate();
    };
  }, [looking, cam, gl, home, invalidate]);
  return null;
}

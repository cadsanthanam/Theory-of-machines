import { useLayoutEffect, useRef, useSyncExternalStore } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { MOUSE, Spherical, Vector3 } from 'three';
import type { PerspectiveCamera } from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { direction, fitDistance, inspection, pole, rad, slope, stopSpin, viewpoints } from './inspection';
import type { Command, Envelope, Preset } from './inspection';
import { Workshop } from './Workshop';

const up = new Vector3(0, 1, 0);

// Only this rig owns the camera during inspection. R3F keeps the same canvas, scene, materials and mechanism clock.
export function InspectionRig({ box, yaw }: { box: Envelope; yaw: number }) {
  const { gl, camera, invalidate, size, setEvents, events } = useThree();
  const cam = camera as PerspectiveCamera;
  const spin = useRef<((dt: number) => void) | null>(null);
  const resize = useRef<((aspect: number) => void) | null>(null);
  const shop = useSyncExternalStore(inspection.subscribe, () => inspection.get().workshop);
  const enabled = events.enabled;
  const before = useRef(enabled);
  useLayoutEffect(() => {
    // Suppress hidden handles and part picking on the reverse side. OrbitControls listens to the canvas directly.
    setEvents({ enabled: false });
    return () => setEvents({ enabled: before.current });
  }, [setEvents]);
  useLayoutEffect(() => {
    const canvas = gl.domElement, controls = new OrbitControls(cam, canvas);
    const centre = new Vector3(...box.centre).applyAxisAngle(up, yaw);
    const radius = Math.hypot(...box.halfSize);
    const offset = new Vector3(), sphere = new Spherical();
    let aspect = 1, fitting = true;
    const read = () => sphere.setFromVector3(offset.subVectors(cam.position, controls.target));
    controls.target.copy(centre);
    controls.minPolarAngle = pole; controls.maxPolarAngle = Math.PI - pole;
    controls.minDistance = radius * 1.04; controls.maxDistance = radius * 4.4;
    controls.rotateSpeed = 0.78; controls.zoomSpeed = 1.25; controls.screenSpacePanning = true;
    controls.mouseButtons.RIGHT = MOUSE.PAN;
    cam.near = 0.1; cam.far = 320;
    const fit = () => fitDistance(box.halfSize, sphere.theta - yaw, Math.PI / 2 - sphere.phi, aspect);
    const apply = () => {
      sphere.phi = Math.max(pole, Math.min(Math.PI - pole, sphere.phi));
      if (fitting) sphere.radius = fit();
      cam.position.copy(controls.target).add(offset.setFromSpherical(sphere));
      controls.update();
    };
    const changed = () => {
      // Limit panning about the actual machine centre, including after crossing the back of the machine.
      offset.subVectors(controls.target, centre);
      if (offset.length() > radius * 0.55) {
        const correction = offset.clone().setLength(radius * 0.55).sub(offset);
        controls.target.add(correction); cam.position.add(correction);
      }
      read();
      const az = Math.round((sphere.theta - yaw) / rad), el = Math.round(90 - sphere.phi / rad);
      canvas.dataset.orbit = String((az % 360 + 360) % 360);
      canvas.dataset.elevation = String(el);
      canvas.dataset.distance = sphere.radius.toFixed(3);
      const hud = canvas.closest('[data-inspecting]')?.querySelector('[data-orientation]');
      if (hud) hud.textContent = canvas.dataset.orbit + '°  /  ' + (el > 0 ? '+' : '') + el + '°';
      invalidate();
    };
    const command = (a: Command) => {
      read();
      if (a in viewpoints || a === 'fit') {
        if (a !== 'fit') {
          const [az, el] = direction(a as Preset);
          sphere.theta = yaw + az; sphere.phi = Math.PI / 2 - el;
        }
        controls.target.copy(centre); fitting = true;
      } else {
        if (a === 'closer' || a === 'further') {
          fitting = false; sphere.radius *= a === 'closer' ? 0.84 : 1 / 0.84;
        } else if (a.startsWith('pan')) {
          fitting = false;
          const horizontal = a === 'panLeft' || a === 'panRight';
          const sign = a === 'panLeft' || a === 'panDown' ? -1 : 1;
          const delta = new Vector3(horizontal ? 1 : 0, horizontal ? 0 : 1, 0).applyQuaternion(cam.quaternion);
          controls.target.addScaledVector(delta, sign * radius * 0.075);
        } else {
          if (a === 'turnLeft' || a === 'turnRight') sphere.theta += (a === 'turnLeft' ? -1 : 1) * 15 * rad;
          if (a === 'raise' || a === 'lower') sphere.phi += (a === 'raise' ? -1 : 1) * 10 * rad;
        }
      }
      apply(); changed();
    };
    const takeOver = () => { fitting = false; stopSpin(); };
    controls.addEventListener('start', takeOver);
    controls.addEventListener('change', changed);
    resize.current = next => {
      read(); aspect = Math.max(0.1, next);
      cam.aspect = aspect; cam.fov = 2 * Math.atan(slope(aspect)) / rad; cam.updateProjectionMatrix();
      apply(); changed();
    };
    spin.current = dt => {
      read(); sphere.theta += 18 * rad * Math.min(dt, 0.08);
      // A constant camera radius avoids breathing while the machine turns in view.
      apply(); invalidate();
    };
    let last = inspection.get().command;
    const unsubscribe = inspection.subscribe(() => {
      const state = inspection.get();
      if (last !== state.command) { last = state.command; if (last) command(last.action); }
      if (state.spinning) {
        fitting = false;
        read();
        if (sphere.phi < 0.04 || sphere.phi > Math.PI - 0.04) sphere.phi = Math.PI / 2 - 17 * rad;
        // At fixed elevation the projected horizontal radius is bounded by hypot(X, Z).
        const [x, y, z] = box.halfSize, r = Math.hypot(x, z);
        const h = Math.abs(Math.cos(sphere.phi)), v = Math.abs(Math.sin(sphere.phi));
        const safe = r * v + y * h + 1.09 * Math.max(r / aspect, y * v + r * h) / slope(aspect);
        controls.target.copy(centre);
        sphere.radius = Math.max(sphere.radius, safe);
        apply(); invalidate();
      }
    });
    command('iso');
    const hide = () => { if (document.hidden) stopSpin(); };
    document.addEventListener('visibilitychange', hide);
    return () => {
      spin.current = resize.current = null;
      unsubscribe(); document.removeEventListener('visibilitychange', hide);
      controls.removeEventListener('start', takeOver); controls.removeEventListener('change', changed); controls.dispose();
      delete canvas.dataset.orbit; delete canvas.dataset.elevation; delete canvas.dataset.distance;
    };
  }, [cam, gl, yaw, box, invalidate]);
  useLayoutEffect(() => { resize.current?.(size.width / Math.max(1, size.height)); }, [size, box, yaw]);
  useFrame((_, dt) => { if (inspection.get().spinning) spin.current?.(dt); });
  return <Workshop enabled={shop} />;
}

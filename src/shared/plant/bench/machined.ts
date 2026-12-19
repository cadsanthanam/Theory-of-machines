// Renderer only. Local XY units are the same 640 x 360 drawing coordinates as Plate.
// The drawing sets all centres, lengths, rotations and timing. Depth is illustrative.
import * as T from 'three';
import { direction, project } from './Plate';
import type { Spec, Frame, Part } from './spec';

export function mount(canvas: HTMLCanvasElement, s: Spec, initial: Frame, shadows: boolean) {
  const gl = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
  const scene = new T.Scene(),
    front = new T.OrthographicCamera(-320, 320, 180, -180, 1, 3000);
  front.position.z = 900;
  const tilt = new T.PerspectiveCamera(23, 16 / 9, 1, 3000),
    angle = Math.PI / 15;
  tilt.position.set(0, -980 * Math.sin(angle), 980 * Math.cos(angle));
  tilt.lookAt(0, 0, 0);
  gl.setPixelRatio(Math.min(1.6, window.devicePixelRatio || 1));
  gl.setSize(
    Math.min(1088, Math.max(640, canvas.clientWidth)),
    (Math.min(1088, Math.max(640, canvas.clientWidth)) * 9) / 16,
    false,
  );
  gl.shadowMap.enabled = shadows;
  gl.shadowMap.type = T.PCFShadowMap;
  const key = new T.DirectionalLight(0xfff4dc, 2.5);
  key.position.set(-210, 360, 620);
  key.castShadow = shadows;
  Object.assign(key.shadow.camera, { left: -420, right: 420, bottom: -320, top: 320, near: 100, far: 1450 });
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.normalBias = 0.36;
  key.shadow.bias = -0.00025;
  const rim = new T.DirectionalLight(0xb4dcff, 2.1);
  rim.position.set(250, -180, 230);
  scene.add(key, rim, new T.HemisphereLight(0xeef8ff, 0x537083, 1.9));
  const paint = (color: number, metalness = 0.41, roughness = 0.35) =>
    new T.MeshStandardMaterial({ color, roughness, metalness });
  const steel = paint(0xc0d3e1),
    nickel = paint(0xeaf4ff, 0.35, 0.26),
    bronze = paint(0xe89e43, 0.53),
    brass = paint(0xffce78, 0.35),
    blue = paint(0x49819c),
    dark = paint(0x26394b),
    black = paint(0x0f1824, 0.2),
    base = paint(0x102234, 0.12, 0.78);
  const materials = [steel, nickel, bronze, brass, blue, dark, black, base];
  const mesh = (root: T.Object3D, g: T.BufferGeometry, m: T.Material, x = 0, y = 0, z = 0) => {
    const a = new T.Mesh(g, m);
    a.position.set(x, y, z);
    a.receiveShadow = shadows;
    a.castShadow = shadows;
    root.add(a);
    return a;
  };
  const disc = (group: T.Object3D, x: number, r: number, z: number, h: number, m: T.Material) => {
    const a = mesh(group, new T.CylinderGeometry(r * 0.97, r, h, 36), m, x, 0, z);
    a.rotation.x = Math.PI / 2;
    return a;
  };
  const ring = (g: T.Object3D, x: number, r: number, t: number, z: number, m: T.Material) =>
    mesh(g, new T.TorusGeometry(r, t, 10, 48), m, x, 0, z);
  const shape = (l: number, r: number) => {
    const b = new T.Shape();
    b.moveTo(0, -r);
    b.lineTo(l, -r);
    b.absarc(l, 0, r, -Math.PI / 2, Math.PI / 2, false);
    b.lineTo(0, r);
    b.absarc(0, 0, r, Math.PI / 2, 1.5 * Math.PI, false);
    b.closePath();
    return b;
  };
  const mill = (g: T.Object3D, b: T.Shape, depth: number, z: number, m: T.Material, bevel = 0.7) => {
    const geometry = new T.ExtrudeGeometry(b, {
      depth,
      bevelEnabled: true,
      bevelSegments: 3,
      bevelSize: bevel,
      bevelThickness: bevel,
      curveSegments: 14,
    });
    return mesh(g, geometry, m, 0, 0, z);
  };
  const box = (g: T.Object3D, x: number, y: number, z: number, w: number, h: number, d: number, m: T.Material) => {
    const b = new T.Shape(),
      u = w / 2,
      v = h / 2,
      c = Math.min(2, v * 0.4, u * 0.4);
    b.moveTo(-u + c, -v);
    b.lineTo(u - c, -v);
    b.lineTo(u, -v + c);
    b.lineTo(u, v - c);
    b.lineTo(u - c, v);
    b.lineTo(-u + c, v);
    b.lineTo(-u, v - c);
    b.lineTo(-u, -v + c);
    b.closePath();
    const a = mill(g, b, d, z, m, Math.min(0.6, d * 0.25));
    a.position.set(x, y, z);
    return a;
  };
  const k = 640 / s.width;
  const bed = box(scene, 0, 0, -14, 850, 480, 11, base);
  bed.castShadow = false;
  // Recessed layout lines on the plate share the scale of the overlay.
  const grid: number[] = [];
  for (let x = -300; x <= 300; x += 40) grid.push(x, -168, -2.8, x, 168, -2.8);
  for (let y = -160; y <= 160; y += 40) grid.push(-305, y, -2.8, 305, y, -2.8);
  const layout = new T.BufferGeometry();
  layout.setAttribute('position', new T.Float32BufferAttribute(grid, 3));
  const ink = new T.LineBasicMaterial({ color: 0x8cb6d0, transparent: true, opacity: 0.16 });
  scene.add(new T.LineSegments(layout, ink));
  for (const x of [-298, 298])
    for (const y of [-154, 154]) {
      const mount = new T.Group();
      scene.add(mount);
      mount.position.set(x, y, -3);
      disc(mount, 0, 6, 0, 2, dark);
      ring(mount, 0, 5, 0.6, 1, steel);
      box(mount, 0, 0, 1, 6, 1, 0.5, black).rotation.z = 0.6;
    }
  function make(p: Part) {
    const g = new T.Group();
    scene.add(g);
    const l = k * Math.hypot(p.q[0] - p.p[0], p.q[1] - p.p[1]),
      w = p.width * k,
      r = w / 2;
    if (p.kind === 'link' || p.kind === 'slot') {
      const b = shape(l, r * 0.83);
      if (p.cut) {
        const [u, v] = p.cut,
          cut = new T.Path(),
          a = u * k + r * 0.48,
          c = v * k - r * 0.48,
          R = r * 0.5;
        cut.moveTo(a, -R);
        cut.absarc(a, 0, R, -Math.PI / 2, Math.PI / 2, true);
        cut.lineTo(c, R);
        cut.absarc(c, 0, R, Math.PI / 2, -Math.PI / 2, true);
        cut.closePath();
        b.holes.push(cut);
      }
      mill(g, b, 4, 0, p.plane === 1 ? blue : p.plane === 2 ? steel : nickel);
      for (const x of [0, l]) {
        disc(g, x, r * 1.04, 2.2, 5.5, steel);
        ring(g, x, r * 0.88, 0.78, 5, nickel);
        disc(g, x, r * 0.67, 5, 1.4, bronze);
      }
      if (p.kind === 'link' && l > w * 2.5) {
        const inset = mill(g, shape(l - 2.7 * r, r * 0.28), 0.65, 4.8, blue, 0.32);
        inset.position.x = r * 1.35;
      } else if (p.cut) {
        for (let n = p.cut[0]; n <= p.cut[1]; n += 10)
          box(g, n * k, -r * 0.68, 4.1, 0.6, n % 50 ? 2 : 4, 0.28, dark);
      }
    } else if (p.kind === 'pin') {
      disc(g, 0, r * 0.48, -(p.plane * 7 - 2) / 2, p.plane * 7, dark);
      disc(g, 0, r, 0, 3, bronze);
      ring(g, 0, r * 0.87, 0.9, 1.8, brass);
      disc(g, 0, r * 0.64, 2.5, 3, steel);
      ring(g, 0, r * 0.54, 0.72, 4, dark);
      disc(g, 0, r * 0.3, 4, 0.65, black);
      mesh(g, new T.TorusGeometry(r * 0.67, 0.87, 8, 36, Math.PI * 1.72), dark, 0, 0, 3.4);
    } else if (p.kind === 'wheel') {
      ring(g, 0, r * 0.94, r * 0.059, 0, steel);
      ring(g, 0, r * 0.99, 1.2, 1, nickel);
      disc(g, 0, r * 0.16, 1, 10, bronze);
      for (let i = 0; i < 8; i++) {
        const spoke = new T.Group();
        g.add(spoke);
        spoke.rotation.z = (i * Math.PI) / 4;
        box(spoke, r * 0.505, 0, -3, r * 0.83, r * 0.087, 6, steel);
      }
    } else if (p.kind === 'block') {
      box(g, 0, 0, 0, w * 0.75, w * 0.56, 5, bronze);
      box(g, 0, 0, 5, w * 0.61, w * 0.46, 1.5, brass);
      for (const sign of [-1, 1]) box(g, w * 0.265 * sign, 0, 6.5, w * 0.028, w * 0.4, 0.3, bronze);
    } else {
      box(g, l / 2, 0, -2, l, w, 2, dark);
      for (const side of [-1, 1]) {
        box(g, l / 2, side * w * 0.42, 0, l, w * 0.145, 5, steel);
        box(g, l / 2, side * w * 0.4, 5, l - 3, 0.85, 0.3, nickel);
      }
    }
    return g;
  }
  const groups = initial.parts.map(make);
  return {
    draw(f: Frame, side: boolean) {
      f.parts.forEach((p, i) => {
        const [x, y] = project(s, p.p),
          g = groups[i]!;
        g.position.set(x - 320, 180 - y, p.plane * 7);
        g.rotation.z = direction(p);
      });
      gl.render(scene, side ? tilt : front);
    },
    dispose() {
      scene.traverse((m) => {
        if (m instanceof T.Mesh) m.geometry.dispose();
      });
      materials.forEach((m) => m.dispose());
      layout.dispose();
      ink.dispose();
      key.shadow.dispose();
      gl.dispose();
      gl.forceContextLoss();
    },
  };
}

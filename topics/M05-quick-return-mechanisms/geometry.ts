// Part geometry of the generic shaper drive (chapter SSOT PV11, R2, R3). Pure three.js geometry, no React, no renderer:
// the builders run in a unit test, so joint positions are checked against the model without a GPU.
// Units: 1 unit = 100 mm. Each builder returns geometry in its own part frame (documented per builder); the scene only places it.
// Everything here is built in code from profiles (extrusion with bevels, lathe, instancing); no third-party asset, so PV12 needs no licence record.
import { BufferGeometry, CylinderGeometry, ExtrudeGeometry, LatheGeometry, Path, Shape, Vector2 } from 'three';

/** A bevelled extrusion centred on z = 0. The small bevel is what catches light on an edge and reads as a real, machined or cast part. */
export function bevelled(shape: Shape, depth: number, bevel = 0.025): ExtrudeGeometry {
  const g = new ExtrudeGeometry(shape, { depth: Math.max(depth - 2 * bevel, 0.001), bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 20 });
  g.translate(0, 0, -(depth - 2 * bevel) / 2);
  return g;
}

/** Rounded rectangle outline centred on the origin. */
export function roundedRect(width: number, height: number, radius: number): Shape {
  const w = width / 2, h = height / 2, r = Math.min(radius, w, h), s = new Shape();
  s.moveTo(-w + r, -h); s.lineTo(w - r, -h); s.absarc(w - r, -h + r, r, -Math.PI / 2, 0, false);
  s.lineTo(w, h - r); s.absarc(w - r, h - r, r, 0, Math.PI / 2, false);
  s.lineTo(-w + r, h); s.absarc(-w + r, h - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(-w, -h + r); s.absarc(-w + r, -h + r, r, Math.PI, 1.5 * Math.PI, false);
  return s;
}

/** A stadium (slot) path: two end circles of radius `rad` at y0 and y1 on the y axis. */
export function stadiumPath(rad: number, y0: number, y1: number, target: Path = new Path()): Path {
  target.moveTo(rad, y0); target.lineTo(rad, y1); target.absarc(0, y1, rad, 0, Math.PI, false);
  target.lineTo(-rad, y0); target.absarc(0, y0, rad, Math.PI, 2 * Math.PI, false);
  return target;
}
const circlePath = (x: number, y: number, rad: number) => { const p = new Path(); p.absarc(x, y, rad, 0, 2 * Math.PI, true); return p; };

/** Outline of a bar that tapers from a circle (r0 at y0) to a circle (r1 at y1), both on the y axis: the shape of a cast lever. */
export function taperedBar(r0: number, y0: number, r1: number, y1: number): Shape {
  const len = y1 - y0, a = Math.asin((r0 - r1) / len), s = new Shape();
  // Tangent points of the two end circles; the bar is the convex hull of the circles.
  s.moveTo(r0 * Math.cos(a), y0 + r0 * Math.sin(a));
  s.lineTo(r1 * Math.cos(a), y1 + r1 * Math.sin(a));
  s.absarc(0, y1, r1, a, Math.PI - a, false);
  s.lineTo(-r0 * Math.cos(a), y0 + r0 * Math.sin(a));
  s.absarc(0, y0, r0, Math.PI - a, 2 * Math.PI + a, false);
  return s;
}

// ---- Slotted lever (part frame: pivot O at the origin, lever axis along +y, thickness along z) ----
export const LEVER = { pivotRadius: 0.34, tipRadius: 0.26, pivotHole: 0.15, slotHalfWidth: 0.13, thickness: 0.13 } as const;
/** Lever outline with the pivot hole and the slot for the crank block. `d` and `r` in units: the slot covers pivot distance d ± r, plus margin. */
export function leverShape(d: number, r: number): Shape {
  const tip = d + r + 0.5, outline = taperedBar(LEVER.pivotRadius, 0, LEVER.tipRadius, tip);
  outline.holes.push(circlePath(0, 0, LEVER.pivotHole), stadiumPath(LEVER.slotHalfWidth, d - r - 0.05, d + r + 0.05));
  return outline;
}
export const leverGeometry = (d: number, r: number) => bevelled(leverShape(d, r), LEVER.thickness, 0.02);

/** The yoke across the lever at the rod pin P (model: P is a fixed point of the lever). Frame: P at the origin of the lever frame y = L. */
export const yokeGeometry = () => bevelled(roundedRect(0.9, 0.46, 0.08), 0.09, 0.015);

// ---- Bull wheel with the crank pin and its slide (part frame: wheel axis C at the origin, axis along z) ----
export const WHEEL = { radius: 1.45, rim: 0.14, web: 0.08, hub: 0.34, holes: 5, holeRadius: 0.27, holeAt: 0.86 } as const;
/** Web with lightening holes, centred on z = 0 (depth = web). */
export function wheelWebGeometry(): ExtrudeGeometry {
  const s = new Shape(); s.absarc(0, 0, WHEEL.radius - WHEEL.rim / 2, 0, 2 * Math.PI, false);
  for (let i = 0; i < WHEEL.holes; i++) { const a = (i * 2 * Math.PI) / WHEEL.holes + Math.PI / 2; s.holes.push(circlePath(WHEEL.holeAt * Math.cos(a), WHEEL.holeAt * Math.sin(a), WHEEL.holeRadius)); }
  return bevelled(s, WHEEL.web, 0.01);
}
/** A lathe solid about the z axis from a (radius, z) profile. */
export function lathe(profile: ReadonlyArray<readonly [number, number]>, segments = 40): BufferGeometry {
  const g = new LatheGeometry(profile.map(([x, y]) => new Vector2(x, y)), segments);
  g.rotateX(Math.PI / 2); // lathe axis y -> z
  return g;
}
/** Rim ring: a rectangular band with chamfers. */
export const wheelRimGeometry = () => lathe([[WHEEL.radius - WHEEL.rim, -0.09], [WHEEL.radius - 0.02, -0.09], [WHEEL.radius, -0.07], [WHEEL.radius, 0.07], [WHEEL.radius - 0.02, 0.09], [WHEEL.radius - WHEEL.rim, 0.09], [WHEEL.radius - WHEEL.rim, -0.09]], 64);
/** The bull gear's toothed ring (frame: wheel axis at the origin, depth 0.18 on z): trapezoid teeth on a root circle, hollow inside. */
export function gearRimGeometry(teeth = 44, depth = 0.18): ExtrudeGeometry {
  const tip = WHEEL.radius, root = WHEEL.radius - 0.085, inner = WHEEL.radius - WHEEL.rim, step = (2 * Math.PI) / teeth, s = new Shape();
  const at = (r: number, a: number) => [r * Math.cos(a), r * Math.sin(a)] as const;
  for (let i = 0; i < teeth; i++) {
    const a = i * step, pts = [at(root, a), at(tip, a + 0.14 * step), at(tip, a + 0.36 * step), at(root, a + 0.5 * step)];
    pts.forEach(([x, y], k) => (i === 0 && k === 0 ? s.moveTo(x, y) : s.lineTo(x, y)));
  }
  s.closePath(); s.holes.push(circlePath(0, 0, inner));
  return bevelled(s, depth, 0.008);
}
/** Hub boss with a chamfered nose. */
export const hubGeometry = () => lathe([[0, -0.1], [WHEEL.hub - 0.04, -0.1], [WHEEL.hub, -0.06], [WHEEL.hub, 0.14], [WHEEL.hub - 0.05, 0.19], [0, 0.19]], 32);
/** The crank pin: a shouldered pin with a chamfered head, length along z. */
export const pinGeometry = (radius = 0.11, length = 0.3) => lathe([[0, -length / 2], [radius, -length / 2], [radius, length / 2 - 0.04], [radius + 0.03, length / 2 - 0.04], [radius + 0.03, length / 2], [0, length / 2]], 24);
/** The slide block that carries the pin in the lever slot: a rounded block, 0.2 wide including its bevel, so it fits the slot (0.26 wide, 0.22 after the lever's own bevel). Long axis along x. */
export const slideBlockGeometry = () => bevelled(roundedRect(0.5, 0.17, 0.04), 0.12, 0.015);

// ---- Connecting rod (part frame: rod axis along x, eye centres at x = ±length / 2, thickness along z) ----
export const ROD = { eye: 0.22, neck: 0.1, hole: 0.11, thickness: 0.09 } as const;
export function rodShape(length: number): Shape {
  // Two eyes of radius ROD.eye joined by a neck of half-width ROD.neck; each eye has a hole for its pin.
  const h = length / 2, e = ROD.eye, n = ROD.neck, t = Math.asin(n / e), c = e * Math.cos(t), s = new Shape();
  s.moveTo(-h + c, -n); s.lineTo(h - c, -n);
  s.absarc(h, 0, e, Math.PI + t, 3 * Math.PI - t, false);
  s.lineTo(-h + c, n);
  s.absarc(-h, 0, e, t, 2 * Math.PI - t, false);
  s.holes.push(circlePath(-h, 0, ROD.hole), circlePath(h, 0, ROD.hole));
  return s;
}
export const rodGeometry = (length: number) => bevelled(rodShape(length), ROD.thickness, 0.015);

// ---- Ram, guide ways, tool head (ram frame: origin at the rod pin R, ram axis along x, tool at +x) ----
export const RAM = { length: 2, height: 0.56, depth: 0.5 } as const;
export const ramBodyGeometry = () => bevelled(roundedRect(RAM.length, RAM.height, 0.06), RAM.depth, 0.03);
/** Long way bar for the ram guides (frame: along x, centred). */
export const wayGeometry = (length: number) => bevelled(roundedRect(length, 0.16, 0.03), 0.6, 0.03);
/** Tool head at the cutting end: slide, clapper box, tool post and the bit. Returns separate geometries so each can take its own material. */
export function toolHead() {
  const slide = bevelled(roundedRect(0.36, 0.62, 0.04), 0.3, 0.02);
  const clapper = bevelled(roundedRect(0.26, 0.3, 0.04), 0.2, 0.02);
  const post = new CylinderGeometry(0.07, 0.07, 0.32, 16);
  const bit = new Shape(); bit.moveTo(-0.05, 0.16); bit.lineTo(0.05, 0.16); bit.lineTo(0.09, -0.12); bit.lineTo(-0.02, -0.16); bit.closePath();
  return { slide, clapper, post, bit: bevelled(bit, 0.12, 0.008) };
}

// ---- Frame and cover (frame: x right, y up, z toward the viewer) ----
export const plateGeometry = (width: number, height: number, thickness: number, corner = 0.22) => bevelled(roundedRect(width, height, corner), thickness, 0.03);
/** Bearing boss: a flange with a chamfered nose (axis z), used at the lever pivot O and the wheel axis C. */
export const bossGeometry = (radius = 0.5, length = 0.16) => lathe([[0, 0], [radius, 0], [radius, length * 0.55], [radius - 0.06, length * 0.55 + 0.04], [radius - 0.06, length], [0, length]], 40);
/** Cover frame: a thin rim around the guard's edge so the sheet reads as formed metal. */
export function coverRimGeometry(width: number, height: number, inset = 0.14): ExtrudeGeometry {
  const outer = roundedRect(width, height, 0.22); outer.holes.push(roundedRect(width - 2 * inset, height - 2 * inset, 0.12));
  return bevelled(outer, 0.06, 0.012);
}
/** Hex-ish bolt head for instancing (axis z). */
export const boltGeometry = (radius = 0.06, height = 0.05) => { const g = new CylinderGeometry(radius, radius, height, 6); g.rotateX(Math.PI / 2); return g; };

/** Bolt circle: n positions on a circle of radius `at` about (cx, cy). */
export function boltCircle(n: number, at: number, cx = 0, cy = 0, phase = 0): Array<[number, number]> {
  return Array.from({ length: n }, (_, i) => [cx + at * Math.cos(phase + (2 * Math.PI * i) / n), cy + at * Math.sin(phase + (2 * Math.PI * i) / n)]);
}

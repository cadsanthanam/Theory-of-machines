// Part shapes of the drive line's moving parts, built in code (chapter SSOT R3): a hub with a tongue and an index mark (input and output), the middle disc with a groove
// across each face, shafts, and the circle drawn on request. Units: 1 unit = 100 mm in the scene. Parts lie in the xy plane and are thick along z; the scene turns and places them.
import { BoxGeometry, CylinderGeometry, ExtrudeGeometry, RingGeometry, Shape, SphereGeometry, Vector2 } from 'three';
import { DRIVE, GRIP } from './driveView';

function extrude(shape: Shape | Shape[], depth: number): ExtrudeGeometry {
  const b = Math.min(0.03, depth / 6), g = new ExtrudeGeometry(shape, { depth: depth - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 2, curveSegments: 40 });
  g.translate(0, 0, -(depth - 2 * b) / 2 - 0); // centred on z = 0
  return g;
}
const disc = (r: number): Shape => { const s = new Shape(); s.absarc(0, 0, r, 0, Math.PI * 2, false); return s; };
/** A disc layer with a groove of the given width across its whole diameter, along local x or local y: two circular segments. The groove is open at the rim, so a tongue can slide as far as the disc reaches. */
export function grooved(r: number, width: number, along: 'x' | 'y'): Shape[] {
  const w = width / 2, a = Math.asin(w / r);
  // Each circular segment is built as a fresh shape from its outline points (Path.setFromPoints appends to what a shape already holds, so a shape is never reused).
  const outline = (from: number, to: number): Shape => {
    const pts: Vector2[] = [];
    for (let i = 0; i <= 48; i++) { const t = from + ((to - from) * i) / 48, x = r * Math.cos(t), y = r * Math.sin(t); pts.push(along === 'x' ? new Vector2(x, y) : new Vector2(y, -x)); }
    return new Shape(pts); // closed by the extrusion: the last point joins the first along the groove edge
  };
  return [outline(a, Math.PI - a), outline(Math.PI + a, 2 * Math.PI - a)];
}
/** A hub plate: a round flange `thick` deep, centred on z = 0. */
export const hubGeometry = (thick = 0.5): ExtrudeGeometry => extrude(disc(DRIVE.hubR), thick);
/** A tongue along local x, `depth` along z, centred on the origin; it rides in a slot of the middle disc. */
export const tongueGeometry = (depth = 0.85): BoxGeometry => new BoxGeometry(DRIVE.tongueLen, DRIVE.tongue, depth);
/** The middle disc in three layers, all centred on z = 0 and `parts` long in z: the back layer with a groove along local x, the thin core, the front layer with a groove along local y. */
export function discParts() {
  const R = DRIVE.discR, layer = 0.45, core = 0.1;
  const back = extrude(grooved(R, DRIVE.slot, 'x'), layer), front = extrude(grooved(R, DRIVE.slot, 'y'), layer), mid = extrude(disc(R), core);
  back.translate(0, 0, -(core + layer) / 2); front.translate(0, 0, (core + layer) / 2);
  return { back, core: mid, front };
}
/** A shaft along z from z0 to z1 (centred on x = y = 0). */
export function shaftGeometry(z0: number, z1: number, radius: number): CylinderGeometry {
  const g = new CylinderGeometry(radius, radius, Math.max(z1 - z0, 0.01), 40);
  g.rotateX(Math.PI / 2); g.translate(0, 0, (z0 + z1) / 2);
  return g;
}
/** The index mark on a hub's rim: a small block at local +x, the same on both hubs, so the learner can compare their angles by eye. */
export const markGeometry = (): BoxGeometry => new BoxGeometry(0.7, 0.5, 0.3);
/** The turning bar through the input hub: a flat bar with round ends along local y, square to the tongue, centred on z = 0. */
export function gripBarGeometry(): ExtrudeGeometry {
  const w = GRIP.barWidth / 2, s = new Shape();
  s.absarc(0, GRIP.r, w, 0, Math.PI, false); s.absarc(0, -GRIP.r, w, Math.PI, 2 * Math.PI, false); s.closePath();
  return extrude(s, GRIP.barDepth);
}
/** The pin that carries a knob: from the bar forward to the middle of the knob. */
export const gripPinGeometry = (): CylinderGeometry => shaftGeometry(DRIVE.inHubZ, GRIP.z, 0.17);
/** A round knob at the end of the turning bar. */
export const gripKnobGeometry = (): SphereGeometry => new SphereGeometry(GRIP.radius, 28, 20);
/** The path of the disc centre, shown on request: a flat ring of diameter `d` (scene units). */
export const circleGeometry = (d: number): RingGeometry => new RingGeometry(Math.max(d / 2 - 0.06, 0.01), d / 2 + 0.06, 96);
/** The disc centre, shown with the circle. */
export const centreGeometry = (): SphereGeometry => new SphereGeometry(0.22, 24, 16);

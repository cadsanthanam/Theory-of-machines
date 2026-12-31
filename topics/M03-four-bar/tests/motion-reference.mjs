// Test-only reference for the motion past a lined-up pose. Independent of the production model: it imports nothing from the topic.
// Pin B is found by bisection on the direction of the coupler (no cosine rule, no closed-form circle intersection): the distance from B to D grows
// steadily as the coupler is turned away from the line from A to D, so exactly one direction on each side of that line gives the output length.
/** Pins for a fixed link g, input a, coupler b, output c (mm) at input angle t (rad). side +1: B to the left of the line from A to D; -1: to the right. */
export function pinsAt(g, a, b, c, t, side) {
  const A = [a * Math.cos(t), a * Math.sin(t)], base = Math.atan2(-A[1], g - A[0]);
  const at = (e) => [A[0] + b * Math.cos(base + side * e), A[1] + b * Math.sin(base + side * e)];
  let lo = 0, hi = Math.PI;
  for (let i = 0; i < 80; i++) { const mid = (lo + hi) / 2, B = at(mid); if (Math.hypot(B[0] - g, B[1]) < c) lo = mid; else hi = mid; }
  return { A, B: at((lo + hi) / 2), D: [g, 0] };
}
/** Input angles (degrees, 0 to 360) at which the coupler and the output lie in one line: the distance from A to D is their sum or their difference. */
export function inLineAngles(g, a, b, c) {
  const found = new Set();
  for (const d of [b + c, Math.abs(b - c)]) {
    const u = (g * g + a * a - d * d) / (2 * g * a);
    if (Math.abs(u) > 1 + 1e-12) continue;
    const t = Math.acos(Math.max(-1, Math.min(1, u))) * 180 / Math.PI;
    found.add(t); found.add((360 - t) % 360);
  }
  return [...found].sort((x, y) => x - y);
}

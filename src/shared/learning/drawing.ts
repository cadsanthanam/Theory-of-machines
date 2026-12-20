// Unit-space coordinates, x to the right, y up. Never compare screen positions.
import { add, norm, times, rad, O, wrap } from '../plant/bench/spec';
import type { V } from '../plant/bench/spec';
export interface VectorStep {
  name: string;
  value: V;
  hint: string;
  origin?: boolean;
}
export interface Diagram {
  unit: 'm/s' | 'm/s²' | 'mm';
  steps: VectorStep[];
  /** Given velocity triangle, measured from the pole in diagram units. */
  segment?: readonly [V,V];
}
export function diagram(unit: Diagram['unit'], ...steps: [string, V, string, boolean?][]): Diagram {
  const rows = steps.map(([name, value, hint, origin]) => ({ name, value, hint, origin: !!origin }));
  if (!rows.length || rows.some((r) => !Number.isFinite(norm(r.value)))) throw new Error('Invalid diagram');
  return { unit, steps: rows };
}
export function vertices(d: Diagram, answers: readonly V[]) {
  let end: V = O;
  return answers.map((value, i) => {
    const start = d.steps[i]?.origin ? O : end;
    end = add(start, value);
    return { start, end, value };
  });
}
export const direction = (p: V) => wrap(Math.atan2(p[1], p[0]) / rad);
export function limits(d: Diagram) {
  const chain = vertices(
      d,
      d.steps.map((s) => s.value),
    ),
    longest = Math.max(...chain.map((v) => norm(v.value)));
  const extent = Math.max(longest, ...(d.segment ?? []).map(norm), ...chain.map((v) => norm(v.end)));
  return {
    longest,
    radius:
      Math.ceil((extent * 1.2) / 10 ** Math.floor(Math.log10(extent))) * 10 ** Math.floor(Math.log10(extent)),
  };
}
export function gradeVector(a: V, b: V, longest: number) {
  const length = Math.abs(norm(a) - norm(b)),
    angle = norm(b) < 1e-9 ? 0 : Math.abs(wrap(direction(a) - direction(b) + 180) - 180);
  return {
    length,
    angle,
    pass: length <= 0.03 * longest + 1e-10 && angle <= 2 + 1e-9 && (norm(b) < 1e-9 || norm(a) > 0),
  };
}
export const relative = (end: V, start: V) => add(end, times(start, -1));

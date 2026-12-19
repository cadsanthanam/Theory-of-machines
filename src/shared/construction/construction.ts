// Chapter 2 construction kit, pure part (chapter SSOT KC1 to KC4, KF13). Nothing here draws or knows a topic.
// The learner builds a diagram in the plane of the quantity (velocity here, y up) by choosing, never by placing pixels:
// every item is exact, so a wrong result comes from a wrong choice and the comparison shows by how much (KC3).
export type Vec = readonly [number, number];

/** KC2: the two directions a tool can take relative to a chosen link. */
export type Relation = 'parallel' | 'perpendicular';

/** A link of the mechanism as the kit sees it: its name and its direction in the plane of the diagram (any length). */
export interface LinkRef { readonly id: string; readonly name: string; readonly dir: Vec }

export const unit = (v: Vec): Vec => { const n = Math.hypot(v[0], v[1]); if (!(n > 0)) throw new RangeError('zero vector has no direction'); return [v[0] / n, v[1] / n]; };
export const sub = (a: Vec, b: Vec): Vec => [a[0] - b[0], a[1] - b[1]];
export const add = (a: Vec, b: Vec): Vec => [a[0] + b[0], a[1] + b[1]];
export const scaleBy = (a: Vec, k: number): Vec => [a[0] * k, a[1] * k];
export const dist = (a: Vec, b: Vec): number => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const cross = (a: Vec, b: Vec): number => a[0] * b[1] - a[1] * b[0];
export const angleBetweenDeg = (a: Vec, b: Vec): number => Math.abs(Math.atan2(cross(a, b), a[0] * b[0] + a[1] * b[1])) * (180 / Math.PI);

/** Unit direction a tool takes. Parallel: along the link (sense +1) or against it (-1). Perpendicular: the link turned by +90 degrees (+1, counter-clockwise) or -90 (-1). */
export function directionFor(link: LinkRef, relation: Relation, sense: 1 | -1): Vec {
  const d = unit(link.dir);
  return relation === 'parallel' ? [d[0] * sense, d[1] * sense] : [-d[1] * sense, d[0] * sense];
}

/** The 8 compass words of a direction, for the form route (no pixels needed to read the choice). Screen words: up is +y. */
export function describeDirection(d: Vec): string {
  const a = ((Math.atan2(d[1], d[0]) * 180) / Math.PI + 360) % 360, names = ['right', 'up and right', 'up', 'up and left', 'left', 'down and left', 'down', 'down and right'];
  return names[Math.round(a / 45) % 8]!;
}

/** The two senses of a direction choice in a fixed, answer-neutral order: the one pointing more to the left first, then the lower one. */
export function senseOrder(link: LinkRef, relation: Relation): readonly [1 | -1, 1 | -1] {
  const p = directionFor(link, relation, 1), q = directionFor(link, relation, -1);
  const first = p[0] < q[0] - 1e-9 || (Math.abs(p[0] - q[0]) <= 1e-9 && p[1] <= q[1]);
  return first ? [1, -1] : [-1, 1];
}

/** Crossing of two lines, or null when they are parallel within 0.5 degree (they never cross, or the point would be far off the page). */
export function crossing(p: Vec, dp: Vec, q: Vec, dq: Vec): Vec | null {
  const d = cross(dp, dq);
  if (Math.abs(d) < Math.sin(0.5 * (Math.PI / 180))) return null; // directions are unit vectors
  const t = cross(sub(q, p), dq) / d;
  return add(p, scaleBy(dp, t));
}

export interface Box { readonly x0: number; readonly y0: number; readonly x1: number; readonly y1: number }
/** The part of the infinite line through p with direction d that lies inside box (Liang-Barsky), or null if it misses. */
export function clipLine(p: Vec, d: Vec, box: Box): readonly [Vec, Vec] | null {
  let t0 = -Infinity, t1 = Infinity;
  const edge = (pk: number, dk: number, lo: number, hi: number): boolean => {
    if (Math.abs(dk) < 1e-12) return pk >= lo && pk <= hi;
    let a = (lo - pk) / dk, b = (hi - pk) / dk;
    if (a > b) [a, b] = [b, a];
    t0 = Math.max(t0, a); t1 = Math.min(t1, b);
    return t0 <= t1;
  };
  if (!edge(p[0], d[0], box.x0, box.x1) || !edge(p[1], d[1], box.y0, box.y1)) return null;
  return [add(p, scaleBy(d, t0)), add(p, scaleBy(d, t1))];
}

// ---- the construction itself -------------------------------------------------------------------------------------------

export type Item =
  | { readonly kind: 'vector'; readonly from: string; readonly link: string; readonly relation: Relation; readonly sense: 1 | -1; readonly size: number; readonly to: string }
  | { readonly kind: 'line'; readonly through: string; readonly link: string; readonly relation: Relation; readonly sense: 1; readonly id: string }
  | { readonly kind: 'cross'; readonly lines: readonly [string, string]; readonly at: string };

export interface Construction {
  /** Points by name; the given ones (o) are present from the start. */
  readonly points: Readonly<Record<string, Vec>>;
  readonly items: readonly Item[];
}

export interface History { readonly past: readonly Construction[]; readonly present: Construction; readonly future: readonly Construction[] }
export const start = (points: Readonly<Record<string, Vec>>): History => ({ past: [], present: { points, items: [] }, future: [] });
const commit = (h: History, next: Construction): History => ({ past: [...h.past, h.present], present: next, future: [] });
export const undo = (h: History): History => (h.past.length === 0 ? h : { past: h.past.slice(0, -1), present: h.past[h.past.length - 1]!, future: [h.present, ...h.future] });
export const redo = (h: History): History => (h.future.length === 0 ? h : { past: [...h.past, h.present], present: h.future[0]!, future: h.future.slice(1) });

export interface DrawVector { readonly tool: 'vector'; readonly from: string; readonly link: string; readonly relation: Relation; readonly sense: 1 | -1; readonly size: number; readonly name: string }
export interface DrawLine { readonly tool: 'line'; readonly through: string; readonly link: string; readonly relation: Relation; readonly id: string }
export interface MarkCross { readonly tool: 'cross'; readonly lines: readonly [string, string]; readonly name: string }
export type Action = DrawVector | DrawLine | MarkCross;

export type Result = { readonly ok: true; readonly history: History } | { readonly ok: false; readonly reason: 'no-link' | 'no-point' | 'parallel' | 'no-line' | 'name-taken' };

/** Apply one tool. A wrong choice is drawn as chosen (KC3); only an impossible one is refused, with the reason. */
export function apply(h: History, links: readonly LinkRef[], a: Action): Result {
  const c = h.present, link = (id: string) => links.find((l) => l.id === id);
  if (a.tool === 'vector') {
    const l = link(a.link), from = c.points[a.from];
    if (!l) return { ok: false, reason: 'no-link' };
    if (!from) return { ok: false, reason: 'no-point' };
    if (c.points[a.name]) return { ok: false, reason: 'name-taken' };
    const d = directionFor(l, a.relation, a.sense), to = add(from, scaleBy(d, a.size));
    return { ok: true, history: commit(h, { points: { ...c.points, [a.name]: to }, items: [...c.items, { kind: 'vector', from: a.from, link: a.link, relation: a.relation, sense: a.sense, size: a.size, to: a.name }] }) };
  }
  if (a.tool === 'line') {
    const l = link(a.link);
    if (!l) return { ok: false, reason: 'no-link' };
    if (!c.points[a.through]) return { ok: false, reason: 'no-point' };
    if (c.items.some((i) => i.kind === 'line' && i.id === a.id)) return { ok: false, reason: 'name-taken' };
    return { ok: true, history: commit(h, { points: c.points, items: [...c.items, { kind: 'line', through: a.through, link: a.link, relation: a.relation, sense: 1, id: a.id }] }) };
  }
  const [l1, l2] = a.lines.map((id) => c.items.find((i): i is Extract<Item, { kind: 'line' }> => i.kind === 'line' && i.id === id)) as [Extract<Item, { kind: 'line' }> | undefined, Extract<Item, { kind: 'line' }> | undefined];
  if (!l1 || !l2) return { ok: false, reason: 'no-line' };
  if (c.points[a.name]) return { ok: false, reason: 'name-taken' };
  const k1 = link(l1.link), k2 = link(l2.link);
  if (!k1 || !k2) return { ok: false, reason: 'no-link' };
  const x = crossing(c.points[l1.through]!, directionFor(k1, l1.relation, 1), c.points[l2.through]!, directionFor(k2, l2.relation, 1));
  if (!x) return { ok: false, reason: 'parallel' };
  return { ok: true, history: commit(h, { points: { ...c.points, [a.name]: x }, items: [...c.items, { kind: 'cross', lines: a.lines, at: a.name }] }) };
}

/** Geometry of a line item in the plane: through-point and unit direction. */
export function lineGeometry(c: Construction, links: readonly LinkRef[], i: Extract<Item, { kind: 'line' }>): { p: Vec; d: Vec } | null {
  const l = links.find((x) => x.id === i.link), p = c.points[i.through];
  return l && p ? { p, d: directionFor(l, i.relation, 1) } : null;
}

// ---- marking (KC4) -------------------------------------------------------------------------------------------------------

/** KC4: a direction is accepted within 2 degrees, a length within 3 percent of the largest vector, a measured answer within 5 percent, a calculated one within 2 percent. */
export const KC4 = { directionDeg: 2, lengthOfLargest: 0.03, measured: 0.05, calculated: 0.02 } as const;
export const withinDirection = (a: Vec, b: Vec): boolean => angleBetweenDeg(a, b) <= KC4.directionDeg;
/** A point is accepted within 3 percent of the largest vector of the diagram, in the unit of the diagram. */
export const withinPoint = (p: Vec, target: Vec, largest: number): boolean => dist(p, target) <= KC4.lengthOfLargest * largest;
export const withinRelative = (value: number, exact: number, tol: number): boolean => Math.abs(value - exact) <= tol * Math.abs(exact);

/** KF13: a hint ladder of three rungs for one step: the step in plain words, the tool and link to use, the correct line shown faint. */
export interface HintLadder { readonly plain: string; readonly tool: string; readonly shown: string }
export type HintLevel = 0 | 1 | 2 | 3;
export const nextHint = (level: HintLevel): HintLevel => (level >= 3 ? 3 : ((level + 1) as HintLevel));

// ---- checking a construction against the model's answer (KC3, KC4) --------------------------------------------------------

/** What step i of the right construction looks like: a vector ends at a point, a line passes through a named point along a direction, a crossing is a point. */
export type Expect =
  | { readonly kind: 'vector'; readonly point: string; readonly at: Vec }
  | { readonly kind: 'line'; readonly id: string; readonly through: string; readonly dir: Vec }
  | { readonly kind: 'cross'; readonly point: string; readonly at: Vec };

/**
 * The position of the first item that does not match the model's answer, or null if everything drawn so far is right. A line is the
 * same line in either sense (a direction within 2 degrees, KC4, in either way along it); points are accepted within 3 percent of the
 * largest vector of the diagram.
 */
export function firstWrongStep(c: Construction, links: readonly LinkRef[], expect: readonly Expect[], largest: number): number | null {
  for (let i = 0; i < Math.min(c.items.length, expect.length); i++) {
    const item = c.items[i]!, want = expect[i]!;
    if (want.kind === 'vector') {
      const p = item.kind === 'vector' ? c.points[item.to] : undefined;
      if (item.kind !== 'vector' || item.to !== want.point || !p || !withinPoint(p, want.at, largest)) return i;
    } else if (want.kind === 'line') {
      if (item.kind !== 'line' || item.id !== want.id || item.through !== want.through) return i;
      const l = links.find((x) => x.id === item.link);
      if (!l) return i;
      const a = angleBetweenDeg(directionFor(l, item.relation, 1), want.dir);
      if (!(a <= KC4.directionDeg || a >= 180 - KC4.directionDeg)) return i;
    } else {
      const p = item.kind === 'cross' ? c.points[item.at] : undefined;
      if (item.kind !== 'cross' || item.at !== want.point || !p || !withinPoint(p, want.at, largest)) return i;
    }
  }
  return null;
}

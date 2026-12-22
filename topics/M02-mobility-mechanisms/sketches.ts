// M02 lesson drawings. A drawing is built from a case of the counting model (model.ts) and a layout that says only
// where each joint sits: which parts meet at which pin, slide or contact is read from the case, never retyped here,
// so a drawing cannot show a different mechanism from the one that is counted. Pure data and geometry, no rendering.
// Drawing units are arbitrary (not SI), y up. Draft [New] figures drawn in code; no file is copied from any source.
import { caseById } from './model';
import type { MobilityCase } from './model';

export type P2 = readonly [number, number];
export interface Layout {
  /** Where each joint of the case sits, by joint id. */
  readonly at: Readonly<Record<string, P2>>;
  /** Plain name of every moving part, by body number (used in the words under the drawing). */
  readonly names: Readonly<Record<number, string>>;
  /** Free end of a bar that carries a joint at one end only. */
  readonly tips?: Readonly<Record<number, P2>>;
  /** Direction of a guide, of a flat track, or of the tangent at a contact, in degrees from the x axis (0 when omitted). */
  readonly angle?: Readonly<Record<string, number>>;
  /** A round part (disk or cam): centre and radius. */
  readonly disks?: Readonly<Record<number, { readonly c: P2; readonly r: number }>>;
  /** A rounded nose on a block: a small round pad that belongs to the same part, so a contact on it is a curved face on a flat one. */
  readonly pads?: Readonly<Record<number, { readonly c: P2; readonly r: number }>>;
  /** A part drawn with no joint at all. */
  readonly loose?: Readonly<Record<number, readonly [P2, P2]>>;
  /** Fixed guides drawn as rods through the block (two separate guides) instead of a surface under it. */
  readonly rods?: boolean;
  /** Where the letter of a joint is written, as an offset from the joint. */
  readonly label?: Readonly<Record<string, P2>>;
}

const L = (layout: Layout): Layout => layout;
/** Layouts for the cases the lesson draws. Each key is a case id of model.ts. */
export const LAYOUTS: Readonly<Record<string, Layout>> = {
  F01: L({ at: { J1: [0, 0], J2: [0.6, 1.05], J3: [3.2, 2.3], J4: [4, 0] }, names: { 1: 'the crank', 2: 'the coupler', 3: 'the rocker' }, label: { J1: [-0.42, 0.1], J4: [0.2, 0.1] } }),
  F03: L({ at: { J1: [0, 0], J2: [3, 0], J3: [1.6, 1.6] }, tips: { 3: [3.3, 2.5] }, names: { 1: 'the left bar', 2: 'the right bar', 3: 'the third bar' }, label: { J1: [-0.42, 0.1], J2: [0.2, 0.1], J3: [-0.15, 0.32] } }),
  F04: L({ at: { J1: [0, 0], J2: [0.75, 0.95], J3: [3.6, 0], J4: [3.6, 0] }, names: { 1: 'the crank', 2: 'the rod', 3: 'the block' }, label: { J1: [-0.42, 0.1], J3: [-0.1, 0.5], J4: [0.62, -0.12] } }),
  F05: L({ at: { J1: [0, 0], J2: [1.5, 1.5], J3: [3, 0] }, names: { 1: 'the left bar', 2: 'the right bar' }, label: { J1: [-0.42, 0.1], J3: [0.2, 0.1] } }),
  F06: L({ at: { J1: [1.6, 0] }, disks: { 1: { c: [1.6, 0.8], r: 0.8 } }, names: { 1: 'the disk' }, label: { J1: [0.14, -0.36] } }),
  F07: L({ at: { J1: [1.8, 1], J2: [1.8, 0] }, rods: true, names: { 1: 'the block' }, label: { J1: [0.78, 0.1], J2: [0.78, 0.1] } }),
  F08: L({ at: { J1: [0, 0], J2: [1.6, 1.2] }, tips: { 2: [3.4, 0.9] }, names: { 1: 'the first bar', 2: 'the second bar' }, label: { J1: [-0.42, 0.1] } }),
  F09: L({ at: { J1: [0, 0], J2: [0.7, 1.3], J3: [2.3, 2.5], J4: [2.5, 1], J5: [4.1, 2.2], J6: [4.6, 0] }, names: { 1: 'the first bar', 2: 'the upper bar', 3: 'the lower bar', 4: 'the top bar', 5: 'the three-cornered plate' }, label: { J1: [-0.42, 0.1], J2: [-0.42, 0.12], J4: [-0.05, -0.42], J6: [0.2, 0.1] } }),
  F10: L({ at: { J1: [1.6, 0] }, tips: { 1: [0.3, 1.3], 2: [1.6, 1.9], 3: [3, 1.2] }, names: { 1: 'the first bar', 2: 'the second bar', 3: 'the third bar' }, label: { J1: [0.24, -0.02] } }),
  F12: L({ at: { J1: [0, 0] }, tips: { 1: [1.5, 1.4] }, loose: { 2: [[2.5, 0.5], [4, 1.3]] }, names: { 1: 'the pinned bar', 2: 'the loose bar' }, label: { J1: [-0.42, 0.1] } }),
  // The cam is drawn part-way up its lift: the contact is to one side of the cam's pin, so turning the cam moves the follower at this pose.
  F13: L({ at: { J1: [0, 0], J2: [0.3, 2.4], J3: [0.3, 1] }, angle: { J2: 90 }, disks: { 1: { c: [0.3, 0.2], r: 0.8 } }, names: { 1: 'the cam', 2: 'the follower' }, label: { J1: [0.2, -0.08], J2: [0.5, 0], J3: [0.42, 0.05] } }),
  F14: L({ at: { J1: [0, 0], J2: [1.6, 0], J3: [3.2, 0] }, names: { 1: 'the left bar', 2: 'the right bar' }, label: { J1: [-0.42, 0.1], J3: [0.2, 0.1] } }),
  F16: L({ at: { J1: [0, 1.5], J2: [2.3, 0.8], J3: [2.3, 0] }, disks: { 2: { c: [2.3, 0.8], r: 0.8 } }, names: { 1: 'the arm', 2: 'the disk' }, label: { J1: [-0.42, 0.1], J3: [0.14, -0.36] } }),
  F17: L({ at: { J1: [0, 0], J2: [1.4, 1.5], J3: [3, 1.9] }, tips: { 3: [3.6, 0.7] }, names: { 1: 'the boom', 2: 'the stick', 3: 'the bucket' }, label: { J1: [-0.42, 0.1] } }),
  F18: L({ at: { J1: [1.2, 0], J2: [2.6, 1.3] }, tips: { 1: [0.1, 1.4], 3: [4.2, 0.9] }, names: { 1: 'the free bar', 2: 'the middle bar', 3: 'the end bar' }, label: { J1: [0.24, -0.02] } }),
  // The left block carries a rounded nose that touches the flat face of the right block: a curved face on a flat one, one point of contact.
  // The nose is a half circle on the right end of the block and is no taller than the block (BLOCK.h), so it never reaches the guide.
  F19: L({ at: { J1: [0.95, 0.3], J2: [2.2, 0.3], J3: [1.7, 0.3] }, angle: { J3: 90 }, pads: { 1: { c: [1.45, 0.3], r: 0.25 } }, names: { 1: 'the left block', 2: 'the right block' }, label: { J1: [-0.14, 0.42], J2: [-0.14, 0.42], J3: [-0.12, 0.72] } }),
  F21: L({ at: { J1: [0, 0], J2: [1.5, 1], J3: [1.76, 0.6], J4: [3.3, 0.3] }, angle: { J2: 33.69 }, tips: { 1: [2.7, 1.8], 4: [4.3, 1.4] }, names: { 1: 'the arm', 2: 'the sleeve', 3: 'the link', 4: 'the end bar' }, label: { J1: [-0.42, 0.1], J2: [-0.5, 0.4], J3: [0, -0.46], J4: [0.05, -0.46] } }),
  F22: L({ at: { J1: [1.5, 0], J2: [2.9, 1.1] }, tips: { 1: [0.2, 1.2], 2: [1.4, 1.9], 4: [4.2, 0.5] }, names: { 1: 'the first bar', 2: 'the second bar', 3: 'the third bar', 4: 'the end bar' }, label: { J1: [0.24, -0.02] } })
};

export type Shape =
  | { readonly kind: 'bar'; readonly body: number; readonly pts: readonly P2[]; readonly closed: boolean }
  | { readonly kind: 'disk'; readonly body: number; readonly c: P2; readonly r: number }
  | { readonly kind: 'block'; readonly body: number; readonly c: P2; readonly w: number; readonly h: number; readonly deg: number }
  | { readonly kind: 'track'; readonly a: P2; readonly b: P2 }                    // fixed flat surface, hatched below
  | { readonly kind: 'rod'; readonly a: P2; readonly b: P2; readonly body: number } // guide through a block; body 0 is fixed at both ends
  | { readonly kind: 'support'; readonly p: P2 }
  | { readonly kind: 'foot'; readonly p: P2; readonly deg: number; readonly body: number }
  | { readonly kind: 'pin'; readonly p: P2 }
  | { readonly kind: 'touch'; readonly p: P2 }
  | { readonly kind: 'letter'; readonly p: P2; readonly text: string };
export interface Sketch { readonly shapes: readonly Shape[]; readonly box: { readonly x: number; readonly y: number; readonly w: number; readonly h: number }; readonly words: readonly string[] }

export const BLOCK = { w: 1, h: 0.56 } as const;
const HALF_GUIDE = 1.15, TRACK = 1.5;
const dir = (deg: number): P2 => [Math.cos((deg * Math.PI) / 180), Math.sin((deg * Math.PI) / 180)];
const along = (p: P2, d: P2, s: number): P2 => [p[0] + d[0] * s, p[1] + d[1] * s];
const gap = (a: P2, b: P2) => Math.hypot(b[0] - a[0], b[1] - a[1]);
/** Letter of a joint place: J1 is A, J2 is B, and so on (the Experiment's lettering). */
export const letterOf = (id: string): string => (/^J\d+$/.test(id) ? String.fromCharCode(64 + Number(id.slice(1))) : id);
const KIND = { R: 'Pin', P: 'Slide', H: 'Contact' } as const;
const list = (xs: readonly string[]) => (xs.length < 2 ? xs.join('') : xs.slice(0, -1).join(', ') + ' and ' + xs.at(-1));

/** The plain-words list of a drawing: one sentence per joint place, then any part that has no joint. */
export function wordsOf(k: MobilityCase, layout: Layout): string[] {
  const name = (b: number) => (b === 0 ? 'the frame' : layout.names[b] ?? 'a part');
  const joined = new Set(k.joints.flatMap((j) => j.members));
  return [
    ...k.joints.map((j) => `${KIND[j.type]} ${letterOf(j.id)} joins ${list([...j.members].sort((a, b) => a - b).map(name))}.`),
    ...Array.from({ length: k.n }, (_, b) => b).filter((b) => b > 0 && !joined.has(b)).map((b) => `${name(b)[0]!.toUpperCase()}${name(b).slice(1)} has no joint.`)
  ];
}

export function sketchOf(k: MobilityCase, layout: Layout): Sketch {
  const at = (id: string): P2 => { const p = layout.at[id]; if (!p) throw new Error(`M02 sketch: no place for joint ${id} of ${k.id}`); return p; };
  const ang = (id: string) => layout.angle?.[id] ?? 0;
  const under: Shape[] = [], parts: Shape[] = [], over: Shape[] = [];
  // Fixed things first: supports under fixed pins, tracks and guides that belong to the frame.
  for (const j of k.joints) {
    const p = at(j.id), d = dir(ang(j.id)), fixed = j.members.includes(0);
    if (j.type === 'R' && fixed) under.push({ kind: 'support', p });
    if (j.type === 'H' && fixed) under.push({ kind: 'track', a: along(p, d, -TRACK), b: along(p, d, TRACK) });
    if (j.type === 'P') {
      const guide = Math.min(...j.members);
      if (guide !== 0 || layout.rods) under.push({ kind: 'rod', a: along(p, d, -HALF_GUIDE), b: along(p, d, HALF_GUIDE), body: guide });
      else { const n: P2 = [d[1], -d[0]], q = along(p, n, BLOCK.h / 2); under.push({ kind: 'track', a: along(q, d, -HALF_GUIDE), b: along(q, d, HALF_GUIDE) }); }
    }
  }
  for (let b = 1; b < k.n; b++) {
    const mine = k.joints.filter((j) => j.members.includes(b));
    const disk = layout.disks?.[b], loose = layout.loose?.[b];
    if (disk) { parts.push({ kind: 'disk', body: b, c: disk.c, r: disk.r }); continue; }
    if (mine.length === 0) { if (!loose) throw new Error(`M02 sketch: part ${b} of ${k.id} has no joint and no place`); parts.push({ kind: 'bar', body: b, pts: loose, closed: false }); continue; }
    const rides = mine.filter((j) => j.type === 'P' && Math.max(...j.members) === b);
    if (rides.length > 0) {
      // A block that rides on one guide, or one long block on two.
      const ps = rides.map((j) => at(j.id)), c: P2 = [ps.reduce((s, p) => s + p[0], 0) / ps.length, ps.reduce((s, p) => s + p[1], 0) / ps.length];
      const span = ps.length > 1 ? gap(ps[0]!, ps[1]!) : 0, deg = ang(rides[0]!.id);
      const pad = layout.pads?.[b];
      if (pad) parts.push({ kind: 'disk', body: b, c: pad.c, r: pad.r }); // drawn first, so the block covers its inner half
      parts.push({ kind: 'block', body: b, c, w: BLOCK.w, h: BLOCK.h + span, deg });
      const d = dir(deg), h = BLOCK.h + span;
      // A joint that sits on the block needs nothing more; one that sits away from it is reached by a short bar.
      const onBlock = (p: P2) => Math.abs((p[0] - c[0]) * d[0] + (p[1] - c[1]) * d[1]) <= BLOCK.w / 2 + 1e-9 && Math.abs((p[0] - c[0]) * d[1] - (p[1] - c[1]) * d[0]) <= h / 2 + 1e-9;
      for (const j of mine) {
        if (rides.includes(j)) continue;
        const p = at(j.id);
        if (onBlock(p) || (pad && gap(p, pad.c) <= pad.r + 1e-9)) continue;
        parts.push({ kind: 'bar', body: b, pts: [c, p], closed: false });
        if (j.type === 'H') parts.push({ kind: 'foot', p, deg: ang(j.id), body: b });
      }
      continue;
    }
    const pts = [...mine.map((j) => at(j.id)), ...(layout.tips?.[b] ? [layout.tips[b]!] : [])];
    if (pts.length < 2) throw new Error(`M02 sketch: part ${b} of ${k.id} needs a free end`);
    // A bar that is itself a guide is drawn from its pin through the slide to its free end.
    parts.push({ kind: 'bar', body: b, pts, closed: pts.length > 2 && !mine.some((j) => j.type === 'P') });
  }
  for (const j of k.joints) {
    const p = at(j.id), off = layout.label?.[j.id] ?? [0.2, 0.3];
    if (j.type === 'R') over.push({ kind: 'pin', p });
    if (j.type === 'H') over.push({ kind: 'touch', p });
    over.push({ kind: 'letter', p: [p[0] + off[0], p[1] + off[1]], text: letterOf(j.id) });
  }
  const shapes = [...under, ...parts, ...over];
  const xs: number[] = [], ys: number[] = [];
  const see = (p: P2, m = 0) => { xs.push(p[0] - m, p[0] + m); ys.push(p[1] - m, p[1] + m); };
  for (const s of shapes) {
    if (s.kind === 'bar') s.pts.forEach((p) => see(p, 0.15));
    else if (s.kind === 'disk') see(s.c, s.r);
    else if (s.kind === 'block') see(s.c, Math.max(s.w, s.h) / 2 + 0.05);
    else if (s.kind === 'track' || s.kind === 'rod') { see(s.a, 0.3); see(s.b, 0.3); }
    else if (s.kind === 'support') { see(s.p, 0.5); see([s.p[0], s.p[1] - 0.75]); }
    else see(s.p, 0.3);
  }
  const x = Math.min(...xs) - 0.25, y = Math.min(...ys) - 0.25;
  return { shapes, box: { x, y, w: Math.max(...xs) + 0.25 - x, h: Math.max(...ys) + 0.25 - y }, words: wordsOf(k, layout) };
}

/** The drawing of a case of the model table. Throws for a case the lesson has no layout for, so a bad id fails the tests. */
export function sketchFor(caseId: string): Sketch {
  const k = caseById(caseId), layout = LAYOUTS[caseId];
  if (!k || !layout) throw new Error(`M02 sketch: no drawing for ${caseId}`);
  return sketchOf(k, layout);
}

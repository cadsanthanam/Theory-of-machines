// Chapter 2 arrow kit, pure part (chapter SSOT KV1 to KV4, KV7). Nothing here draws; ArrowKit.tsx draws what these functions decide.
// Vectors are plain [x, y] pairs. Stage units are the stage's own user units (the SVG viewBox), so the 30 percent rule of KV2
// holds at every screen size.
export type Vec = readonly [number, number];
export type ArrowKind = 'v' | 'a' | 'an' | 'at' | 'ac';

export interface ArrowStyle {
  readonly kind: ArrowKind;
  readonly name: string;
  /** Number of heads: velocity one, every acceleration kind two (KV1). */
  readonly heads: 1 | 2;
  /** Dash pattern in screen pixels, or null for a solid line. */
  readonly dash: readonly number[] | null;
  /** The Coriolis kind carries a ring at its start. */
  readonly ring: boolean;
  /** CSS custom property that holds the colour (arrows.css). */
  readonly colourVar: string;
}

export const ARROW_STYLES: Readonly<Record<ArrowKind, ArrowStyle>> = {
  v: { kind: 'v', name: 'Velocity', heads: 1, dash: null, ring: false, colourVar: '--arrow-v' },
  a: { kind: 'a', name: 'Acceleration', heads: 2, dash: null, ring: false, colourVar: '--arrow-a' },
  an: { kind: 'an', name: 'Acceleration toward the pivot', heads: 2, dash: [8, 5], ring: false, colourVar: '--arrow-an' },
  at: { kind: 'at', name: 'Acceleration along the path', heads: 2, dash: [2, 4], ring: false, colourVar: '--arrow-at' },
  ac: { kind: 'ac', name: 'Coriolis acceleration', heads: 2, dash: null, ring: true, colourVar: '--arrow-ac' }
};

/** KV1: an arrow shorter than this on the screen is replaced by a chip with its value; the scale is never changed to show it. */
export const MIN_ARROW_PX = 8;
/** KV2: the longest arrow over the full cycle is this fraction of the shorter side of the stage. */
export const LONGEST_FRACTION = 0.3;

export interface Scale {
  /** Stage units per unit of the quantity (for example per m/s). */
  readonly unitsPer: number;
  /** The printed bar: its value in the quantity's unit and its length in stage units. */
  readonly barValue: number;
  readonly barUnits: number;
}

/** The largest 1, 2 or 5 times a power of ten that does not exceed value (for a printed bar such as "0.1 m/s"). */
export function niceBar(value: number): number {
  if (!(value > 0) || !Number.isFinite(value)) return 0;
  const p = Math.pow(10, Math.floor(Math.log10(value)));
  for (const m of [5, 2, 1]) if (m * p <= value * (1 + 1e-12)) return m * p;
  return p;
}

/** KV2: one scale per activity, from the longest value over every case offered there and the stage's shorter side (stage units). */
export function fixedScale(longest: number, shorterSide: number): Scale {
  if (!(longest > 0) || !(shorterSide > 0)) throw new RangeError('longest value and stage side must be positive');
  const unitsPer = (LONGEST_FRACTION * shorterSide) / longest;
  const barValue = niceBar(longest);
  return { unitsPer, barValue, barUnits: barValue * unitsPer };
}

export const lengthOf = (v: Vec): number => Math.hypot(v[0], v[1]);

/** Rounded as KV7 shows speeds: two decimals in m/s. */
export const formatSpeed = (v: number): string => (Math.abs(v) < 0.005 ? '0.00' : Math.abs(v).toFixed(2));

/** KV7: accelerations in m/s² to three significant figures below 1000 and to the whole number from 1000 up; a value that rounds to nothing at this size is 0. */
export const formatAccel = (v: number): string => {
  const a = Math.abs(v);
  if (a < 0.005) return '0';
  return a >= 999.5 ? Math.round(a).toString() : a.toPrecision(3); // 999.5 up would round to 1.00e+3 at three figures
};
/** The text of a vector's value as the kit prints it: speeds for velocity arrows, accelerations for every other kind. */
export const formatFor = (kind: ArrowKind, v: number): string => (kind === 'v' ? formatSpeed(v) : formatAccel(v));

export type ArrowShape = 'arrow' | 'zero' | 'chip';

/** KV3 and KV1: a vector that shows as 0.00 is a ring with a zero; a drawn length under 8 screen pixels is a chip; else an arrow. */
export function shapeOf(value: number, scale: Scale, pxPerUnit: number): ArrowShape {
  if (Math.abs(value) < 0.005) return 'zero';
  return Math.abs(value) * scale.unitsPer * pxPerUnit < MIN_ARROW_PX ? 'chip' : 'arrow';
}

/**
 * KV4: the velocity triangle of a four-bar in the pole diagram. Both velocities measured from the frame start at the pole o;
 * the relative velocity is the side joining the head of v_A to the head of v_B, so o-a, a-b, o-b reads v_B = v_A + v_BA.
 */
export interface Triangle { readonly o: Vec; readonly a: Vec; readonly b: Vec }
export function velocityTriangle(vA: Vec, vB: Vec): Triangle {
  return { o: [0, 0], a: [vA[0], vA[1]], b: [vB[0], vB[1]] };
}
/** The side a to b of the triangle: it must equal v_BA of the model (checked in the tests). */
export const sideAB = (t: Triangle): Vec => [t.b[0] - t.a[0], t.b[1] - t.a[1]];

/** KV4: the 600 ms translation. Easing is a plain smoothstep; t is clamped to 0..1. */
export const COLLECT_MS = 600;
export function collectProgress(elapsedMs: number, reducedMotion: boolean): number {
  if (reducedMotion) return elapsedMs > 0 ? 1 : 0; // a cut, not a move
  const t = Math.min(1, Math.max(0, elapsedMs / COLLECT_MS));
  return t * t * (3 - 2 * t);
}
export const lerp2 = (p: Vec, q: Vec, t: number): Vec => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];

/** WCAG contrast ratio of two #RRGGBB colours (graphics need 3:1, master U6). */
export function contrastRatio(a: string, b: string): number {
  const lum = (h: string) => {
    const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((x) => (x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4)));
    return 0.2126 * c[0]! + 0.7152 * c[1]! + 0.0722 * c[2]!;
  };
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}

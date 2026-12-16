// M06 model: positions of the three double-slider chains, SI units (metres, radians), no time, forces or speeds.
// Closed forms from the draft M06 SSOT (branch harden/m06, section 2): elliptical trammel (ground 1), Scotch yoke
// (ground 2) and Oldham coupling (ground 3). Tested against an independent 50-digit reference (tests/reference.json).
// Preview only. No inversion mapping between the three machines is claimed (chapter SSOT OI-03).
export type Pt = readonly [number, number];
export interface TrammelInput { a: number; b: number }
export interface YokeInput { r: number }
export interface OldhamInput { e: number }
export type Locus = 'ellipse' | 'circle' | 'x-segment' | 'y-segment';
export type Status = 'valid' | 'invalid-input';
export const TWO_PI = 2 * Math.PI;

// Allowed ranges from the SSOT table (metres): a, b 0 to .120 with a + b >= .005; r .005 to .120; e 0 to .040.
const within = (v: number, lo: number, hi: number) => Number.isFinite(v) && v >= lo && v <= hi;
const angleOk = (q: number) => Number.isFinite(q) && q >= 0 && q <= TWO_PI;
export const validTrammel = (x: TrammelInput) => within(x.a, 0, 0.12) && within(x.b, 0, 0.12) && x.a + x.b >= 0.005;
export const validYoke = (x: YokeInput) => within(x.r, 0.005, 0.12);
export const validOldham = (x: OldhamInput) => within(x.e, 0, 0.04);

/** Shape of the path of the tracing point P. */
export function locusOf(x: TrammelInput): Locus | null {
  if (!validTrammel(x)) return null;
  if (x.a === 0) return 'y-segment';   // P stays on the y axis: x = a cos q = 0
  if (x.b === 0) return 'x-segment';
  return x.a === x.b ? 'circle' : 'ellipse';
}

export interface TrammelPose { status: Status; A?: Pt; B?: Pt; P?: Pt }
/** Slider A on the x axis, slider B on the y axis, bar AB of length L = a + b, P on the bar with AP = b and BP = a. */
export function trammelAt(x: TrammelInput, q: number): TrammelPose {
  if (!validTrammel(x) || !angleOk(q)) return { status: 'invalid-input' };
  const L = x.a + x.b;
  return { status: 'valid', A: [L * Math.cos(q), 0], B: [0, L * Math.sin(q)], P: [x.a * Math.cos(q), x.b * Math.sin(q)] };
}

export interface YokePose { status: Status; Q?: Pt; X?: number; h?: number }
/** Crank pin Q at radius r; the slot follows the pin sideways, so the yoke is at X = r cos q, and the pin is h = r sin q up the slot. */
export function yokeAt(x: YokeInput, q: number): YokePose {
  if (!validYoke(x) || !angleOk(q)) return { status: 'invalid-input' };
  return { status: 'valid', Q: [x.r * Math.cos(q), x.r * Math.sin(q)], X: x.r * Math.cos(q), h: x.r * Math.sin(q) };
}
/** Travel of the yoke between its two ends: 2r. */
export const yokeStroke = (x: YokeInput) => 2 * x.r;

export interface OldhamPose { status: Status; A?: Pt; B?: Pt; C?: Pt; s?: number; t?: number }
/** Parallel shafts at A = (0, 0) and B = (e, 0). The disc centre C lies on the input slot line (direction u) and the output slot line (v, 90 degrees on): s = e cos q, t = e sin q. */
export function oldhamAt(x: OldhamInput, q: number): OldhamPose {
  if (!validOldham(x) || !angleOk(q)) return { status: 'invalid-input' };
  const s = x.e * Math.cos(q), t = x.e * Math.sin(q);
  return { status: 'valid', A: [0, 0], B: [x.e, 0], C: [s * Math.cos(q), s * Math.sin(q)], s, t };
}
/** The disc centre circles the midpoint of the shafts on a circle of diameter e, twice per turn of the shafts (SSOT 2.4; none when e = 0). */
export const oldhamOrbit = (x: OldhamInput) => ({ diameter: x.e, radius: x.e / 2, turnsPerShaftTurn: x.e > 0 ? 2 : null });

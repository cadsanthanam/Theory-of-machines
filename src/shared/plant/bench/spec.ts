// The bench accepts millimetre coordinates in the model plane (+y up). Rates remain SI.
import { formatAccel } from '../../kinematics/arrows';
import type { RunSource } from './runAdapter';
export type V = readonly [number, number];
export const O: V = [0, 0],
  rad = Math.PI / 180;
export const wrap = (d: number) => ((d % 360) + 360) % 360;
export const norm = (v: V) => Math.hypot(...v);
export const times = (v: V, k: number): V => [v[0] * k, v[1] * k];
export const add = (a: V, b: V): V => [a[0] + b[0], a[1] + b[1]];
export const polar = (length: number, angle: number): V => [length * Math.cos(angle), length * Math.sin(angle)];
export const mid = (a: V, b: V) => times(add(a, b), 0.5);
export type Kind = 'link' | 'slot' | 'rail' | 'block' | 'wheel' | 'pin';
export type Part = { kind: Kind; p: V; q: V; width: number; plane: number; name: string; cut?: V };
export const bar = (
  name: string,
  p: V,
  q: V,
  width: number,
  plane: number,
  kind: Kind = 'link',
  cut?: V,
): Part => ({ kind, name, p, q, width, plane, ...(cut ? { cut } : {}) });
export const pin = (p: V, w: number, letter = '') => bar(letter, p, p, w, 6, 'pin');
export const block = (p: V, w: number, angle = 0, plane = 2) =>
  bar('Slider', p, add(p, polar(w, angle)), w, plane, 'block');
export const four = (a: V, b: V): Part[] => [
  bar('Rocker', [80, 0], b, 9, 1),
  bar('Coupler', a, b, 9, 2),
  bar('Crank', O, a, 10, 3),
  pin(O, 11),
  pin([80, 0], 11),
  pin(a, 9, 'A'),
  pin(b, 9, 'B'),
];
export const slider = (a: V, b: V, l: number): Part[] => [
  bar('Guide', [l - 66, 0], [l + 66, 0], 34, 0, 'rail'),
  block(b, 28, 0, 1),
  bar('Rod', a, b, 11, 2),
  bar('Crank', O, a, 14, 3),
  pin(O, 15),
  pin(a, 12, 'A'),
  pin(b, 12, 'B'),
];
export type Arrow = { at: V; value: V; kind: 'v' | 'a' | 'n' | 'c' | 'Δv'; max: number };
export type Path = { pts: V[]; style?: 'hollow' | 'line' | 'chalk' | 'ticks' | 'dash' | 'dots' };
/** A full-precision number in SI units behind something the bench shows rounded (master E2). */
export type Quantity =
  | { readonly name: string; readonly valueSI: number; readonly unitSI: string }
  // Correctly has no value here, for example the distance to a centre at infinity. The reason goes into the export in its place.
  | { readonly name: string; readonly valueSI: null; readonly unitSI: string; readonly notApplicable: string };
export const quantity = (name: string, valueSI: number, unitSI: string): Quantity => ({ name, valueSI, unitSI });
export const notApplicable = (name: string, unitSI: string, reason: string): Quantity => ({ name, valueSI: null, unitSI, notApplicable: reason });
export type Frame = {
  // Where this frame sits on the coordinate of the case's run, in SI units. Left out only when the model has no coordinate.
  coordinateSI?: number;
  // Every number in `read` that is not an input of the run. The same names, in the same order, in every frame of a case.
  quantities: Quantity[];
  parts: Part[];
  handle: V;
  pivot: V;
  cursor: number;
  read: string;
  arrows?: Arrow[];
  paths?: Path[];
  flags?: [V, string][];
  best?: string;
  bars?: [string, number, number, string][];
  // A series is sampled at equal time intervals, irrespective of rendering speed.
  traces?: V[];
  targets?: [string, V][];
  guides?: Path[];
};
export type Spec = {
  // The scientific run behind this case and the numbers of its sentences. The export refuses a case without them.
  run: RunSource;
  results: Quantity[];
  id: string;
  title: string;
  question: string;
  guess: string[];
  instruction: string;
  badge: string;
  running: string;
  cards: string[];
  cases: string[];
  machine: [string, string];
  term: [string, string];
  // Width and centre of the orthographic view in mm. Time is normalized between 0 and 1.
  centre: V;
  width: number;
  start: number;
  span: number;
  duration: number;
  interval: number;
  stops: [number, number, number];
  captions: [string, string, string];
  outcome: string;
  why: string[];
  learned: string;
  frame: (t: number, target?: number) => Frame;
  jump?: number;
  tilt?: boolean;
};
export type MakeSpec = (choice: number) => Spec;
export const speed = (n: number) => Math.abs(n).toFixed(2) + ' m/s';
/** Size of an acceleration to three significant figures (KV7), by the rule of the topic pages: 3.00 keeps its zeros, below 0.005 it is 0. */
export const acc = (n: number) => formatAccel(n) + ' m/s²';
export const deg = (a: number) => Math.round(a / rad) + '°';
export const trace = (spec: Spec) => {
  const rows: V[][] = [];
  if (spec.interval > 0)
    for (let i = 0; i * spec.interval <= 1 + 1e-10; i++) {
      const f = spec.frame(Math.min(1, i * spec.interval));
      f.traces?.forEach((p, j) => (rows[j] ??= []).push(p));
    }
  return rows;
};
export function savePose(id: string, cursor: number, choice: number, fraction: number, pick: number) {
  poses.set(id, { cursor, choice, fraction, pick });
}
const poses = new Map<string, { cursor: number; choice: number; fraction: number; pick: number }>();
export const pose = (id: string) => poses.get(id);
export const initialAngle = (id: string, fallback: number) => {
  const last = pose(id);
  if (!last) return fallback;
  if (id === 'K04' && (last.choice !== 0 || last.cursor > 75)) return fallback;
  return wrap(last.cursor);
};

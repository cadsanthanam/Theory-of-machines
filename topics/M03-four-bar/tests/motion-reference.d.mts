export type Pin = readonly [number, number];
export function pinsAt(g: number, a: number, b: number, c: number, t: number, side: 1 | -1): { A: Pin; B: Pin; D: Pin };
export function inLineAngles(g: number, a: number, b: number, c: number): number[];

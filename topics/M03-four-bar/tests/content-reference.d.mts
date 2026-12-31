// Types for the test-only reference (content-reference.mjs), so the TypeScript content test can import it.
export interface Linkage { OD: number; OA: number; AB: number; DB: number }
export function lengthTests(mm: readonly number[]): { longest: number; shorterThree: number; closes: boolean; flat: boolean; shortLong: number; middleTwo: number; turns: boolean; borderline: boolean };
export function kindWithFixed(mm: readonly number[], ground: number): number;
export function completesTurn(fixed: number, swept: number, bridgeA: number, bridgeB: number, steps?: number): boolean;
export function turningBySweep(mm: readonly number[], ground: number): number;
export function anyTurnBySweep(mm: readonly number[]): boolean;
export function poseAt(k: Linkage, deg: number): { AD: number; mu: number };
export function swingOf(k: Linkage): { far: number; near: number; angleFar: number; angleNear: number; swing: number };
export function pointsAt(k: Linkage, deg: number): { A: [number, number]; B: [number, number] };
export const earlierSets: number[][];
export const handValues: [string, () => number, number][];
export function checkHandValues(): number;

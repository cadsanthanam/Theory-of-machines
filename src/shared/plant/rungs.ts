// Fallback ladder for the Plant visit (chapter SSOT PV9). Pure logic, no three.js import,
// so the shell can decide before any 3D code is requested.
export type Rung = 'full' | 'light' | 'poster';
export const rungLabels: Readonly<Record<Rung, string>> = { full: 'Full 3D', light: 'Lighter 3D', poster: 'Still images' };
export const rungOrder: readonly Rung[] = ['full', 'light', 'poster'];

/** True when a WebGL 2 context can be created. The probe context is released at once. */
export function webgl2Available(doc: Pick<Document, 'createElement'> = document): boolean {
  try {
    const gl = doc.createElement('canvas').getContext('webgl2');
    if (!gl) return false;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}

export const startingRung = (webgl2: boolean): Rung => (webgl2 ? 'full' : 'poster');
export const lowerRung = (rung: Rung): Rung => rungOrder[Math.min(rungOrder.indexOf(rung) + 1, rungOrder.length - 1)]!;

export function median(values: readonly number[]): number {
  if (!values.length) return NaN;
  const sorted = [...values].sort((a, b) => a - b), mid = sorted.length >> 1;
  return sorted.length % 2 ? sorted[mid]! : (sorted[mid - 1]! + sorted[mid]!) / 2;
}

/**
 * Measured, not guessed: step down when the median frame interval misses the approved
 * 30 fps target (master U7). The first frames are ignored because they include shader compilation.
 */
export function shouldStepDown(frameIntervalsMs: readonly number[], targetFps = 30, warmup = 10, minimum = 60): boolean {
  const settled = frameIntervalsMs.slice(warmup);
  return settled.length >= minimum && median(settled) > 1000 / targetFps;
}

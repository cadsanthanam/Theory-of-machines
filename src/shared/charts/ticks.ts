// Axis ticks for LinePlot. Pure layout: it places labels on an axis and computes no result.

/** A round step of 1, 2, 2.5 or 5 times a power of ten that gives at most `most` intervals over `span`. */
export function niceStep(span: number, most: number): number {
  if (!(span > 0)) return 1;
  const raw = span / Math.max(1, most), power = 10 ** Math.floor(Math.log10(raw));
  return [1, 2, 2.5, 5, 10].map((k) => k * power).find((step) => step >= raw * (1 - 1e-9))!;
}

/** Multiples of `step` from min to max, both included when they are multiples. */
export function ticksOf(min: number, max: number, step: number): number[] {
  const out: number[] = [];
  if (!(step > 0) || !(max >= min)) return out;
  for (let k = Math.ceil(min / step - 1e-9); k * step <= max + step * 1e-9; k++) out.push(Number((k * step).toPrecision(12)));
  return out;
}

/** The ticks of a logarithmic axis: 1, 2 and 5 times each power of ten from min to max. Both ends must be above zero. */
export function logTicksOf(min: number, max: number): number[] {
  const out: number[] = [];
  if (!(min > 0) || !(max > min)) return out;
  for (let k = Math.floor(Math.log10(min) + 1e-9); 10 ** k <= max * (1 + 1e-9); k++) {
    for (const m of [1, 2, 5]) {
      const v = Number((m * 10 ** k).toPrecision(12));
      if (v >= min * (1 - 1e-9) && v <= max * (1 + 1e-9)) out.push(v);
    }
  }
  return out;
}

/** Digits after the decimal point that write every multiple of `step` exactly (at most 6). */
export function decimalsOf(step: number): number {
  for (let d = 0; d < 6; d++) if (Math.abs(Number(step.toFixed(d)) - step) < step * 1e-9) return d;
  return 6;
}

/** A number as a tick label: a true minus sign, and never "−0". */
export function tickText(value: number, decimals: number): string {
  const s = Math.abs(value).toFixed(decimals);
  return (value < 0 && Number(s) !== 0 ? '−' : '') + s;
}

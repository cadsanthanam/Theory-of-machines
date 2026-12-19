// Marking of learner answers for the written sections of the Chapter 2 topics (solved problems and assessment items). Pure: no React, no storage.
// Rule KC4: a calculated answer is accepted within 2 percent of the model's value (5 percent where the learner may have measured it from a drawing).
// Because the printed answer is rounded, a value that equals the printed answer to its last digit is always accepted, even where 2 percent is finer than that digit.

export type Mark = 'right' | 'wrong' | 'empty' | 'not-a-number';

export interface NumberField {
  readonly kind: 'number';
  readonly id: string;
  readonly label: string;
  readonly unit: string;
  /** The model's value, with its sign (counter-clockwise positive, KV6) where the label says so. */
  readonly expected: number;
  /** Digits after the decimal point of the printed answer. */
  readonly decimals: number;
  /** Relative tolerance; 0.02 when omitted (calculated), 0.05 for a measured answer. */
  readonly tol?: number;
  /** Absolute tolerance, for angles marked on a circle (2 degrees, KC4). Overrides the relative one. */
  readonly abs?: number;
  /** Other values that are also right (an angle that has a second solution in the turn, such as 360 minus the first). Each uses the same tolerance. */
  readonly also?: readonly number[];
}
export interface ChoiceField {
  readonly kind: 'choice';
  readonly id: string;
  readonly label: string;
  readonly options: readonly string[];
  /** Index of the right option. */
  readonly answer: number;
}
export type Field = NumberField | ChoiceField;

/** Reads a typed number: a comma as the decimal mark and the minus sign U+2212 are accepted; anything else that is not a plain number is refused. */
export function parseNumber(text: string): number | null {
  const t = text.trim().replace(/\u2212/g, '-').replace(',', '.');
  if (!/^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(t)) return null;
  const v = Number(t);
  return Number.isFinite(v) ? v : null;
}

export function tolerance(f: NumberField): number {
  if (f.abs !== undefined) return f.abs;
  return Math.max((f.tol ?? 0.02) * Math.abs(f.expected), 0.5 * 10 ** -f.decimals);
}

export function markNumber(text: string, f: NumberField): Mark {
  if (text.trim() === '') return 'empty';
  const v = parseNumber(text);
  if (v === null) return 'not-a-number';
  return [f.expected, ...(f.also ?? [])].some((e) => Math.abs(v - e) <= tolerance({ ...f, expected: e }) + 1e-12) ? 'right' : 'wrong';
}

/** Marks one field. For a choice the value is the option index as text, or '' when nothing is chosen. */
export function markField(value: string, f: Field): Mark {
  if (f.kind === 'number') return markNumber(value, f);
  if (value === '') return 'empty';
  return Number(value) === f.answer ? 'right' : 'wrong';
}

export interface Marks { readonly marks: readonly Mark[]; readonly allRight: boolean; readonly anyEmpty: boolean }
export function markAll(values: readonly string[], fields: readonly Field[]): Marks {
  const marks = fields.map((f, i) => markField(values[i] ?? '', f));
  return { marks, allRight: marks.every((m) => m === 'right'), anyEmpty: marks.some((m) => m === 'empty') };
}

/** The printed answer of a field, as the learner sees it after a right answer. */
export function printAnswer(f: Field): string {
  return f.kind === 'number' ? `${f.expected.toFixed(f.decimals)} ${f.unit}`.trim() : f.options[f.answer]!;
}

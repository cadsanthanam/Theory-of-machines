// Marking of learner answers for the written sections of the Chapter 2 topics (solved problems and assessment items). Pure: no React, no storage.
// Rule KC4: a calculated answer is accepted within 2 percent of the model's value (5 percent where the learner may have measured it from a drawing).
// Because the printed answer is rounded, a value that equals the printed answer to its last digit is always accepted, even where 2 percent is finer than that digit.

export type Mark = 'right' | 'wrong' | 'empty' | 'not-a-number';

export interface NumberField {
  readonly kind: 'number';
  readonly id: string;
  readonly label: string;
  readonly unit: string;
  /** The model's value, with its sign (anticlockwise positive, KV6) where the label says so. */
  readonly expected: number;
  /** Digits after the decimal point of the printed answer. */
  readonly decimals: number;
  /** Relative tolerance; 0.02 when omitted (calculated), 0.05 for a measured answer. */
  readonly tol?: number;
  /** Absolute tolerance, for angles marked on a circle (2 degrees, KC4). Overrides the relative one. */
  readonly abs?: number;
  /** Discrete counts have no measuring tolerance. */
  readonly integer?: boolean;
  /** Other values that are also right (an angle that has a second solution in the turn, such as 360 minus the first). Each uses the same tolerance. */
  readonly also?: readonly number[];
  /** The common slip of this field, shown instead of the item's own slip when this field is the wrong one. */
  readonly slip?: string;
}
export interface ChoiceField {
  readonly kind: 'choice';
  readonly id: string;
  readonly label: string;
  readonly options: readonly string[];
  /** Index of the right option. */
  readonly answer: number;
  /** The common slip of this field, shown instead of the item's own slip when this field is the wrong one. */
  readonly slip?: string;
  /** What each option gets wrong, in the order of the options; the entry of the right option is empty. It comes before every other slip. */
  readonly slips?: readonly string[];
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
  if (f.integer) return 0;
  if (f.abs !== undefined) return f.abs;
  return Math.max((f.tol ?? 0.02) * Math.abs(f.expected), 0.5 * 10 ** -f.decimals);
}

export function markNumber(text: string, f: NumberField): Mark {
  if (text.trim() === '') return 'empty';
  const v = parseNumber(text);
  if (v === null) return 'not-a-number';
  if (f.integer) return Number.isSafeInteger(v) && v === f.expected ? 'right' : 'wrong';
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

const near = (ratio: number, factor: number) => Math.abs(ratio / factor - 1) < 0.025;
/** A mistake that the number itself gives away: a reversed sign, rev/min left as rad/s, or millimetres left as metres. `said` recognises a slip that already says it. */
function diagnosis(v: number, expected: number): { text: string; said: RegExp } | null {
  if (v * expected < 0) return { text: 'Check the sign. Distinguish a signed component from its magnitude.', said: /\bsign\b|positive|negative/i };
  const ratio = Math.abs(v / expected), rpm = 30 / Math.PI;
  if ([rpm, 1 / rpm, rpm ** 2, 1 / rpm ** 2].some((k) => near(ratio, k)))
    return { text: 'Check the conversion from rev/min to rad/s. Multiply by 2π/60 before using the rate.', said: /rev\/min/i };
  if (near(ratio, 1000) || near(ratio, 1 / 1000)) return { text: 'Check metres and millimetres. One metre is 1000 mm.', said: /metre|\bmm\b/i };
  return null;
}
/** Used only where the item has no slip text of its own. */
function generic(field: Field): string {
  if (field.kind === 'choice') return /dir|sense|side/i.test(field.id) ? 'Check the positive direction and which quantity the arrow represents.' : 'Read the question again and compare the options.';
  if (field.integer) return 'Use a whole number. Count each distinct pair of links once.';
  if (field.unit === '°') return 'Measure anticlockwise from the extended stop. Check the position on the circle.';
  return 'Check the magnitude' + (field.unit ? ' in ' + field.unit : '') + '.' +
    (field.unit === 'm/s' ? ' Compare the vector length with the velocity scale.' :
    field.unit === 'm/s²' ? ' Check the normal and tangential components separately.' :
    field.unit === 'rad/s' ? ' Use the relative speed and the corresponding radius.' : '');
}

/**
 * Respond to the first wrong field without disclosing the key. The authored slip comes first: that of the option chosen, else that of the field,
 * else that of the item. A mistake that the number itself gives away is added after it. The generic sentence is only for an item with no slip.
 */
export function feedback(fields: readonly Field[], values: readonly string[], result: Marks, slip: string): string {
  const i = result.marks.findIndex((m) => m !== 'right');
  const field = fields[i];
  if (!field) return '';
  const value = values[i] ?? '', label = field.label + ' · ';
  if (field.kind === 'choice') {
    const own = (value === '' ? '' : field.slips?.[Number(value)]) || field.slip || slip;
    // the four arrows of a picture are the question itself, so their label would only repeat it
    return field.id === 'arrow' && own ? own : label + (own || generic(field));
  }
  const v = parseNumber(value);
  if (v === null) return label + 'Enter the number without a unit.';
  const own = field.slip || slip, seen = field.integer || field.unit === '°' ? null : diagnosis(v, field.expected);
  if (!own) return label + (seen ? seen.text : generic(field));
  return label + own + (seen && !seen.said.test(own) ? ' ' + seen.text : '');
}

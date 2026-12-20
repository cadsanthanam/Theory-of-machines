import type { Diagram } from './drawing';
import type { Field } from './grade';

/** One method of solving a worked example: a short list of steps, each one sentence of at most 20 words (KF3). */
export interface Method { readonly name: string; readonly steps: readonly string[] }

export interface Problem {
  readonly diagram?: Diagram;
  readonly arrowAngles?: readonly number[];
  readonly velocityTrace?: readonly number[];
  /** Stable id of the topic SSOT (K01-W1, K01-P2, K01-T3). */
  readonly id: string;
  readonly kind: 'worked' | 'practice' | 'item';
  /** Objective the item checks (items only). */
  readonly lo?: string;
  readonly prompt: string;
  /** Known values, listed one per line so that nothing is hidden in a paragraph. */
  readonly given?: readonly string[];
  readonly fields: readonly Field[];
  /** Worked examples: the methods, each shown a step at a time. */
  readonly methods?: readonly Method[];
  /** Practice and items: the hint, shown on request. */
  readonly hint?: string;
  /** What to check if the answer is wrong: the common slip of the SSOT. */
  readonly slip: string;
  /** Said after a right answer. */
  readonly explanation: string;
}

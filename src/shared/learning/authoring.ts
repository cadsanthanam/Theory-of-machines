// Small helpers for writing the problems of a topic (content.ts). Pure; shared by K01, K02, K04, K05 and K06 so that rounding and wording rules are in one place.
import type { ChoiceField, NumberField } from './grade';
import type { Problem } from './types';

export const DEG = Math.PI / 180;
/** rev/min to rad/s. */
export const RPM = (2 * Math.PI) / 60;
export const f = (n: number, d: number): string => n.toFixed(d);
export const sense = (w: number): string => (w >= 0 ? 'counter-clockwise' : 'clockwise');
export const SIGNED = ' (counter-clockwise positive)';
export const num = (id: string, label: string, unit: string, expected: number, decimals: number, extra: Partial<NumberField> = {}): NumberField => ({ kind: 'number', id, label, unit, expected, decimals, ...extra });
export const choice = (id: string, label: string, options: readonly string[], answer: number): ChoiceField => ({ kind: 'choice', id, label, options, answer });
export const item = (id: string, lo: string, prompt: string, fields: Problem['fields'], slip: string, explanation: string, extra: { given?: string[]; hint?: string } = {}): Problem =>
  ({ id, kind: 'item', lo, prompt, fields, slip, explanation, ...(extra.given ? { given: extra.given } : {}), ...(extra.hint ? { hint: extra.hint } : {}) });
/** A direction field for a piston or point that moves one of two ways along a line. */
export const toward = (id: string, label: string, towardWhat: string, awayWhat: string, isToward: boolean): ChoiceField => choice(id, label, [towardWhat, awayWhat], isToward ? 0 : 1);
export const words = (s: string): number => s.trim().split(/\s+/).length;
export const sentences = (s: string): string[] => s.split(/(?<=[.?!])\s+/).filter(Boolean);

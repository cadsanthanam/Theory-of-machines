// Reading of ../draft/fixtures.json (written by the independent reference script, never by the model) for the screen tests, and the
// check that every number in a piece of learner text is one of an allowed set.
import { readFileSync } from 'node:fs';

interface Entry { output: string; value?: unknown; unit?: string | null; atPsiRad?: number }
type Inputs = Record<string, unknown>;
interface Case { inputs: Inputs; query: number[] | null; expected: Entry[]; expectedStatus: { status: string; code: string | null } }
interface Fixture extends Case { id: string; variants?: Case[]; entry?: string; properties?: { property: string; value?: number }[] }
const file = JSON.parse(readFileSync(new URL('../draft/fixtures.json', import.meta.url), 'utf8')) as { fixtures: Fixture[]; lesson: { key: string; value: number; unit: string }[] };

export const fixtures = file.fixtures;
export const lessonEntries = file.lesson;
const fixture = (id: string): Fixture => {
  const found = file.fixtures.find((f) => f.id === 'F06-' + id);
  if (!found) throw new Error('No fixture ' + id);
  return found;
};
export const casesOf = (id: string): Case[] => { const f = fixture(id); return [f, ...(f.variants ?? [])]; };
const caseOf = (id: string, variant: number): Case => {
  const found = casesOf(id)[variant];
  if (!found) throw new Error(`No case ${variant} of ${id}`);
  return found;
};
/** Any expected value of a fixture case, in SI units. */
export function expected(id: string, output: string, variant = 0): unknown {
  const found = caseOf(id, variant).expected.find((e) => e.output === output);
  if (!found) throw new Error(`No ${output} in ${id} case ${variant}`);
  return found.value;
}
/** A number of a fixture case, in SI units. */
export function out(id: string, output: string, variant = 0): number {
  const value = expected(id, output, variant);
  if (typeof value !== 'number') throw new Error(`${output} of ${id} case ${variant} is not a number`);
  return value;
}
/** An input of a fixture case. */
export function inputOfCase(id: string, name: string, variant = 0): unknown {
  return caseOf(id, variant).inputs[name];
}
/** A value a fixture names as a property. */
export function property(id: string): number {
  const value = fixture(id).properties?.[0]?.value;
  if (typeof value !== 'number') throw new Error('No property value in ' + id);
  return value;
}
/** A value of the lesson block, in the units it is written in (N, W, m/s or 1). */
export function lessonValue(key: string): number {
  const found = file.lesson.find((e) => e.key === key);
  if (!found) throw new Error('No lesson value ' + key);
  return found.value;
}

/** A value as a page may print it: an angle in degrees or radians; a power in watts or kilowatts. */
const pageUnits = (value: number, unit: string | null | undefined): number[] =>
  unit === 'rad' ? [(value * 180) / Math.PI, value] : unit === 'W' ? [value, value / 1000] : [value];
const unitOfInput = (name: string): string | undefined => (name.endsWith('Rad') ? 'rad' : name.endsWith('W') ? 'W' : undefined);

/** Every number of the named fixtures and of the lesson values whose key starts with a prefix, in page units. Inputs are included. */
export function pool(ids: readonly string[], prefixes: readonly string[] = []): number[] {
  const all: number[] = [];
  const add = (value: unknown, unit?: string | null) => {
    if (Array.isArray(value)) value.forEach((v) => add(v, unit));
    else if (typeof value === 'number' && Number.isFinite(value)) all.push(...pageUnits(value, unit));
  };
  for (const id of ids) {
    for (const c of casesOf(id)) {
      for (const [name, value] of Object.entries(c.inputs)) add(value, unitOfInput(name));
      for (const psi of c.query ?? []) add(psi, 'rad');
      for (const e of c.expected) add(e.value, e.unit);
    }
    for (const p of fixture(id).properties ?? []) add(p.value);
  }
  for (const e of file.lesson) if (prefixes.some((p) => e.key === p || e.key.startsWith(p + '.'))) add(e.value, e.unit);
  return all;
}

/** Every string in a structure. The named keys hold identifiers, not text a learner reads. */
export function strings(value: unknown, skip: readonly string[] = ['id', 'objective', 'to', 'topicId', 'figure', 'kind', 'lo', 'activity', 'problemId']): string[] {
  if (typeof value === 'string') return [value];
  if (Array.isArray(value)) return value.flatMap((v) => strings(v, skip));
  if (value === null || typeof value !== 'object') return [];
  return Object.entries(value).filter(([key]) => !skip.includes(key)).flatMap(([, v]) => strings(v, skip));
}

/**
 * The numbers in the texts that are none of the allowed ones at the digits printed. A number written with a minus sign joined to
 * it must be negative in the allowed set; any other is compared by size.
 */
export function strangers(texts: readonly string[], allowed: readonly number[]): string[] {
  const found: string[] = [];
  for (const text of texts) {
    for (const [token] of text.matchAll(/−?\d+(?:\.\d+)?/g)) {
      const negative = token.startsWith('−'), digits = negative ? token.slice(1) : token, decimals = digits.split('.')[1]?.length ?? 0;
      if (!allowed.some((a) => Math.abs(a).toFixed(decimals) === digits && (!negative || a < 0))) found.push(`${token} in "${text}"`);
    }
  }
  return found;
}

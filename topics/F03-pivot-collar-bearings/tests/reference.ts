// Reading of ../draft/fixtures.json (written by the independent reference script, never by the model) for the screen tests, and the
// check that every number in a piece of learner text is one of an allowed set.
import { readFileSync } from 'node:fs';

interface Entry { output: string; value?: number | string | null; unit?: string | null; atRadiusM?: number }
interface Case { inputs: Record<string, number | string>; query: number[] | null; expected: Entry[]; expectedStatus: { status: string; code: string | null } }
interface Named { property: string; value?: number; unit?: string }
interface Fixture extends Case { id: string; variants?: Case[]; properties?: Named[] }
const file = JSON.parse(readFileSync(new URL('../draft/fixtures.json', import.meta.url), 'utf8')) as { fixtures: Fixture[]; lesson: { key: string; value: number; unit: string }[] };

export const fixtures = file.fixtures;
const fixture = (id: string): Fixture => {
  const found = file.fixtures.find((f) => f.id === 'F03-' + id);
  if (!found) throw new Error('No fixture ' + id);
  return found;
};
export const casesOf = (id: string): Case[] => { const f = fixture(id); return [f, ...(f.variants ?? [])]; };
const caseOf = (id: string, variant: number): Case => {
  const found = casesOf(id)[variant];
  if (!found) throw new Error(`No case ${variant} of ${id}`);
  return found;
};
/** A number of a fixture case, in SI units. */
export function out(id: string, output: string, variant = 0, atRadiusM?: number): number {
  const found = caseOf(id, variant).expected.find((e) => e.output === output && e.atRadiusM === atRadiusM);
  if (!found || typeof found.value !== 'number') throw new Error(`No ${output} in ${id} case ${variant}`);
  return found.value;
}
export const inputOfCase = (id: string, name: string, variant = 0): number => caseOf(id, variant).inputs[name] as number;
export const property = (id: string, name: string): number => {
  const found = fixture(id).properties?.find((p) => p.property === name);
  if (found?.value === undefined) throw new Error(`No property ${name} in ${id}`);
  return found.value;
};
/** A value of the lesson block, in the units of the page (mm, MPa, N, N·m, percent). */
export function lessonValue(key: string): number {
  const found = file.lesson.find((e) => e.key === key);
  if (!found) throw new Error('No lesson value ' + key);
  return found.value;
}

/** A value as a page may print it: degrees, millimetres, MPa, N/mm, mm²; a power or a given load also in thousands. */
const pageUnits = (value: number, unit: string | null | undefined): number[] =>
  unit === 'rad' ? [(value * 180) / Math.PI] : unit === 'm' ? [value * 1000, value] : unit === 'Pa' ? [value / 1e6]
    : unit === 'N/m' || unit === 'N.m/m' ? [value / 1000] : unit === 'm2' ? [value * 1e6] : unit === 'W' || unit === 'N' ? [value, value / 1000] : [value];
const unitOfInput = (name: string): string | undefined =>
  name.endsWith('Rad') ? 'rad' : name.endsWith('M') ? 'm' : name.endsWith('Pa') ? 'Pa' : name === 'loadN' ? 'N' : undefined;

/** Every number of the named fixtures and of the lesson values whose key starts with a prefix, in page units. Inputs are included. */
export function pool(ids: readonly string[], prefixes: readonly string[] = []): number[] {
  const all: number[] = [];
  const add = (value: unknown, unit?: string | null) => { if (typeof value === 'number' && Number.isFinite(value)) all.push(...pageUnits(value, unit)); };
  for (const id of ids) {
    for (const c of casesOf(id)) {
      for (const [name, value] of Object.entries(c.inputs)) add(value, unitOfInput(name));
      for (const e of c.expected) add(e.value, e.unit);
    }
    for (const p of fixture(id).properties ?? []) add(p.value, p.unit);
  }
  for (const e of file.lesson) if (prefixes.some((p) => e.key === p || e.key.startsWith(p + '.'))) add(e.value);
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
 * it must be negative in the allowed set; any other is compared by size. A thousands space ("12 000") joins one number.
 */
export function strangers(texts: readonly string[], allowed: readonly number[]): string[] {
  const found: string[] = [];
  for (const text of texts) {
    for (const [token] of text.replace(/(\d) (?=\d{3}(?!\d))/g, '$1').matchAll(/−?\d+(?:\.\d+)?/g)) {
      const negative = token.startsWith('−'), digits = negative ? token.slice(1) : token, decimals = digits.split('.')[1]?.length ?? 0;
      if (!allowed.some((a) => Math.abs(a).toFixed(decimals) === digits && (!negative || a < 0))) found.push(`${token} in "${text}"`);
    }
  }
  return found;
}

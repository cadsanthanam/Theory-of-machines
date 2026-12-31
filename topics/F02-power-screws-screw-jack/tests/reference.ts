// Reading of ../draft/fixtures.json (written by the independent reference script, never by the model) for the screen tests, and the
// check that every number in a piece of learner text is one of an allowed set.
import { readFileSync } from 'node:fs';

interface Entry { output?: string; value?: number | string; unit?: string; atPsiRad?: number }
interface Case { inputs: Record<string, number | string>; expected: Entry[] }
interface Named { property: string; value?: number; unit?: string }
interface Point { leadAngleRad: number; value: number; unit: string }
interface Fixture extends Case { id: string; variants?: Case[]; properties?: Named[]; sweep?: Point[] }
const file = JSON.parse(readFileSync(new URL('../draft/fixtures.json', import.meta.url), 'utf8')) as { fixtures: Fixture[]; lesson: { key: string; value: number; unit: string }[] };

export const DEGREES = 180 / Math.PI;
const fixture = (id: string): Fixture => {
  const found = file.fixtures.find((f) => f.id === 'F02-' + id);
  if (!found) throw new Error('No fixture ' + id);
  return found;
};
export const casesOf = (id: string): Case[] => { const f = fixture(id); return [f, ...(f.variants ?? [])]; };
const caseOf = (id: string, variant: number): Case => {
  const found = casesOf(id)[variant];
  if (!found) throw new Error(`No case ${variant} of ${id}`);
  return found;
};
const entry = (id: string, output: string, variant: number, atPsiRad?: number): Entry => {
  const found = caseOf(id, variant).expected.find((e) => e.output === output && e.atPsiRad === atPsiRad);
  if (!found || found.value === undefined) throw new Error(`No ${output} in ${id} case ${variant}`);
  return found;
};
/** A number of a fixture case, in SI units. */
export const out = (id: string, output: string, variant = 0, atPsiRad?: number): number => entry(id, output, variant, atPsiRad).value as number;
export const word = (id: string, output: string, variant = 0): string => entry(id, output, variant).value as string;
export const inputOfCase = (id: string, name: string, variant = 0): number => caseOf(id, variant).inputs[name] as number;
export const property = (id: string, name: string): number => {
  const found = fixture(id).properties?.find((p) => p.property === name);
  if (found?.value === undefined) throw new Error(`No property ${name} in ${id}`);
  return found.value;
};
export const sweep = (id: string): readonly Point[] => fixture(id).sweep ?? [];
/** A value of the lesson block, as printed there (degrees where its unit is deg, percent where its unit is percent). */
export function lessonValue(key: string): number {
  const found = file.lesson.find((e) => e.key === key);
  if (!found) throw new Error('No lesson value ' + key);
  return found.value;
}

/** A value as a page may print it: degrees for radians, millimetres for metres, percent for a share. */
const pageUnits = (value: number, unit: string | undefined): number[] =>
  unit === 'rad' ? [value * DEGREES] : unit === 'm' ? [value * 1000] : unit === '1' ? [100 * value] : [value];

/** Every number of the named fixtures and of the lesson values whose key starts with a prefix, in page units. Inputs are included. */
export function pool(ids: readonly string[], prefixes: readonly string[] = []): number[] {
  const all: number[] = [];
  const add = (value: unknown, unit?: string) => { if (typeof value === 'number' && Number.isFinite(value)) all.push(...pageUnits(value, unit)); };
  for (const id of ids) {
    const f = fixture(id);
    for (const c of casesOf(id)) {
      for (const [name, value] of Object.entries(c.inputs)) add(value, name.endsWith('Rad') ? 'rad' : name.endsWith('M') ? 'm' : undefined);
      for (const e of c.expected) add(e.value, e.unit);
    }
    for (const p of f.properties ?? []) add(p.value, p.unit);
    for (const p of f.sweep ?? []) { add(p.leadAngleRad, 'rad'); add(p.value, p.unit); }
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
 * it must be negative in the allowed set; any other is compared by size. A thousands space ("25 000") joins one number.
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

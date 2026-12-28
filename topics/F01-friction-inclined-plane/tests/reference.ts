// Reading of ../draft/fixtures.json (written by the independent reference script, never by the model) for the screen tests, and the
// check that every number in a piece of learner text is one of an allowed set.
import { readFileSync } from 'node:fs';

interface Entry { output?: string; value?: number | string | boolean; unit?: string; atTimeS?: number }
interface Case { inputs: Record<string, number | string>; expected: Entry[] }
interface Named { slip?: string; property?: string; value: number; unit: string }
interface Fixture extends Case { id: string; variants?: Case[]; slips?: Named[]; properties?: Named[] }
const file = JSON.parse(readFileSync(new URL('../draft/fixtures.json', import.meta.url), 'utf8')) as { fixtures: Fixture[]; lesson: { key: string; value: number; unit: string }[] };

export const DEGREES = 180 / Math.PI;
const fixture = (id: string): Fixture => {
  const found = file.fixtures.find((f) => f.id === 'F01-' + id);
  if (!found) throw new Error('No fixture ' + id);
  return found;
};
const caseOf = (id: string, variant: number): Case => {
  const f = fixture(id), found = [f, ...(f.variants ?? [])][variant];
  if (!found) throw new Error(`No case ${variant} of ${id}`);
  return found;
};
const entry = (id: string, output: string, variant: number): Entry => {
  const found = caseOf(id, variant).expected.find((e) => e.output === output && e.atTimeS === undefined);
  if (!found || found.value === undefined) throw new Error(`No ${output} in ${id} case ${variant}`);
  return found;
};
/** A number of a fixture case, in SI units. */
export const out = (id: string, output: string, variant = 0): number => entry(id, output, variant).value as number;
export const word = (id: string, output: string, variant = 0): string => entry(id, output, variant).value as string;
export const inputOfCase = (id: string, name: string, variant = 0): number => caseOf(id, variant).inputs[name] as number;
/** A value of the lesson block, as printed there (degrees where its unit is deg). */
export function lessonValue(key: string): number {
  const found = file.lesson.find((e) => e.key === key);
  if (!found) throw new Error('No lesson value ' + key);
  return found.value;
}
export function fixtureSlip(id: string, slip: string): number {
  const found = fixture(id).slips?.find((s) => s.slip === slip);
  if (!found) throw new Error(`No slip ${slip} in ${id}`);
  return found.value;
}

/** Every number of the named fixtures and of the lesson values whose key starts with a prefix, in page units. Inputs are included. */
export function pool(ids: readonly string[], prefixes: readonly string[] = []): number[] {
  const all: number[] = [];
  const add = (value: unknown, unit?: string) => {
    if (typeof value === 'number' && Number.isFinite(value)) all.push(unit === 'rad' ? value * DEGREES : value);
  };
  for (const id of ids) {
    const f = fixture(id);
    for (const c of [f, ...(f.variants ?? [])]) {
      for (const [name, value] of Object.entries(c.inputs)) add(value, name.endsWith('Rad') ? 'rad' : undefined);
      for (const e of c.expected) { add(e.value, e.unit); add(e.atTimeS); }
    }
    for (const n of [...(f.slips ?? []), ...(f.properties ?? [])]) add(n.value, n.unit);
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

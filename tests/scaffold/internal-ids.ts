// What counts as an internal identifier in text a learner can read (master P3, U2, U8: titles and plain words only).
// Used by no-internal-ids.test.ts (the sources) and e2e/no-internal-ids.spec.ts (the built pages).

const RULES: readonly (readonly [string, RegExp])[] = [
  // OI-09, OW-3, C1-2, P2-2, C-03, A-17, WP-13
  ['open item, decision card, plan or audit item', /\b[A-Z]{1,3}\d?-[A-Z]?\d{1,3}\b/g],
  // M04, K03-F19, G01-L8, M07-P013
  ['topic, problem, activity or fixture', /\b[MKGCFDV]\d{2}(?:-[A-Z]{1,3}\d+)?\b/g],
  // U4, S2, Q3, W2, PV1, LO1, T7. Lettered points and shafts are let through by ALLOWED below.
  ['clause, objective or task', /\b(?![MKGCFDV]\d{2}\b)[A-Z]{1,2}\d{1,3}\b/g],
  // "Section 2 of 6" is the position in the lesson, not a reference.
  ['specification', /\bSSOT\b|§|\b(?:clauses?|sections?) \d+(?! of \d)/gi],
  ['commit or run hash', /\b(?=[0-9a-f]*\d)(?=[0-9a-f]*[a-f])[0-9a-f]{7,64}\b/g],
  ['branch', /\b(?:harden|integration|content|feature|origin|worktree)\/[\w-]+/g],
  ['file or path', /\b(?:src|topics|chapters|docs|scripts|tests)\/\w+|\b[\w-]+\.(?:tsx?|mjs|md|json|py|glb)\b/g],
];

// Names of points in a drawing that have the shape of a clause or task number. Each is let through only in the topics whose drawings show it,
// so "A1" or "P2" anywhere else still fails. `where` is the topic ID, or 'shared' or 'app' for text that belongs to no topic.
const ALLOWED: readonly { readonly name: RegExp; readonly where: RegExp }[] = [
  { name: /^[AB][12]$/, where: /^M08$/ }, // the first and second places of the wiper marks A and B
  { name: /^P[12]$/, where: /^M08$/ }, // the two trial pegs of one problem
  { name: /^C[AB][12]$/, where: /^M08$/ }, // distances from the pivot C to those marks, as in CA1 = CA2
  { name: /^[ON][12]$/, where: /^G02$/ }, // gear centres, and the points where the line of action touches the base circles
  { name: /^PN[12]$/, where: /^G02$/ }, // distances from the pitch point P to those points
  { name: /^O[24]$/, where: /^K0[1-7]$|^shared$/ }, // fixed pivots of links 2 and 4; also in the shared kinematics figures
  { name: /^I(?:12|13|14|23|24|34)$/, where: /^K04$/ }, // instantaneous centre of each pair of links
];

/** Topics other workers are editing on 22 December 2026, so this sweep could not correct them.
 * TODO (22 December 2026): when the branches for these five topics are merged, correct what the tests then report and empty this list. */
export const EXCLUDED_TOPICS: readonly string[] = ['M05', 'G03', 'G05', 'G06', 'G07'];

/** Every internal identifier in the text, as "kind: match". */
export function internalIds(text: string, where = 'app'): string[] {
  const found: string[] = [];
  for (const [kind, pattern] of RULES) for (const [match] of text.matchAll(pattern))
    if (!ALLOWED.some((a) => a.where.test(where) && a.name.test(match))) found.push(`${kind}: ${match}`);
  return found;
}

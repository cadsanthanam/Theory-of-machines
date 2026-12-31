// Learner-facing text carries no internal identifier (master P3, U2, U8). This reads the sources: every piece of JSX text, every string
// and template with a space in it, and every short label, in the application, the shared code and the topics. The built pages are read by
// e2e/no-internal-ids.spec.ts, which also sees sentences put together at run time.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';
import { EXCLUDED_TOPICS, internalIds } from './internal-ids';

const ROOT = join(import.meta.dirname, '../..');
const files = ['src', 'topics'].flatMap((top) => readdirSync(join(ROOT, top), { recursive: true, encoding: 'utf8' }).map((f) => `${top}/${f.replace(/\\/g, '/')}`))
  .filter((f) => /\.tsx?$/.test(f) && !/\.d\.ts$|\/(?:tests|reference|draft|assets)\/|^src\/(?:course-catalogue|topic-registry)\.ts$/.test(f))
  .filter((f) => !EXCLUDED_TOPICS.some((id) => f.startsWith(`topics/${id}-`))).sort();

const whereOf = (file: string) => /^topics\/([A-Z]\d{2})-/.exec(file)?.[1] ?? (file.startsWith('src/shared/') ? 'shared' : 'app');

// An error message is for developers: RouteBoundary shows the learner a fixed sentence instead. These files are the exception, because the
// notebook and the bench print their messages on the page.
const SHOWS_ERRORS = /notebook|evidence\.ts$|Bench\.tsx$/;
// The first argument of these calls names the check that failed, in an error only.
const CHECKS = /^(?:shown|arcLines|rateLines)$/;
const SVG_PATH = /^[MmLlHhVvCcSsQqTtAaZz\d\s.,-]+$/;
const LABEL = /^(?:label|title|name|text|alt|summary|placeholder|aria-label|aria-description)$/;

export function learnerText(file: string, source: string): { line: number; text: string }[] {
  const tree = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, file.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const found: { line: number; text: string }[] = [];
  const add = (node: ts.Node, text: string) => { if (text.trim()) found.push({ line: tree.getLineAndCharacterOfPosition(node.getStart()).line + 1, text: text.replace(/\s+/g, ' ').trim() }); };
  const visit = (node: ts.Node, developer: boolean): void => {
    if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node) || ts.isTypeNode(node)) return;
    if (ts.isJsxAttribute(node) && /^(?:className|d|key|data-.*|id|to|href|style|viewBox|points)$/.test(node.name.getText())) return;
    if (ts.isCallExpression(node) || ts.isNewExpression(node)) {
      const callee = node.expression.getText();
      if ((/Error$/.test(callee) && !SHOWS_ERRORS.test(file)) || CHECKS.test(callee)) developer = true;
    }
    if (ts.isJsxText(node)) add(node, node.text);
    // {topic.id} between tags prints the identifier itself.
    else if (ts.isJsxExpression(node) && (ts.isJsxElement(node.parent) || ts.isJsxFragment(node.parent)) && node.expression && ts.isPropertyAccessExpression(node.expression)
      && /^(?:id|topicId|runId|buildId|commit)$/.test(node.expression.name.text) && !isHidden(node.parent)) add(node, `SSOT identifier printed by {${node.expression.getText()}}`);
    else if (!developer && (ts.isStringLiteralLike(node) || ts.isTemplateHead(node) || ts.isTemplateMiddle(node) || ts.isTemplateTail(node))) {
      const parent = node.parent, named = (ts.isPropertyAssignment(parent) || ts.isJsxAttribute(parent)) && LABEL.test(parent.name.getText());
      if ((/\s/.test(node.text.trim()) || named) && !SVG_PATH.test(node.text)) add(node, node.text);
    }
    ts.forEachChild(node, (child) => visit(child, developer));
  };
  visit(tree, false);
  return found;
}
const isHidden = (parent: ts.JsxElement | ts.JsxFragment) => ts.isJsxElement(parent) && parent.openingElement.attributes.properties.some((p) => ts.isJsxAttribute(p) && p.name.getText() === 'hidden');

describe('learner-facing text carries no internal identifier', () => {
  it('in the application, the shared code and the topics', () => {
    let read = 0;
    const problems = files.flatMap((file) => learnerText(file, readFileSync(join(ROOT, file), 'utf8')).flatMap(({ line, text }) => { read += 1; return internalIds(text, whereOf(file)).map((id) => `${file}:${line} | ${id} | ${text.slice(0, 160)}`); }));
    expect(read).toBeGreaterThan(3000);
    expect(problems.join('\n')).toBe('');
  }, 60_000); // reads every source file: about 3 s alone with 30 more topics, and it shares the machine with the other suites
  it('finds each kind of identifier', () => {
    for (const text of ['(chapter SSOT OI-04)', 'see OW-3', 'card C1-2', 'plan item P2-2', 'audit C-03', 'the M07 model', 'fixture K03-F19', 'G01-L8', 'problem M07-P013', 'activity W2', 'master U4', 'gate Q3',
      'objective LO1', 'section 4.2', '§3', 'built from 12f33e1', 'branch integration/wave1', 'see docs/STATUS.md', 'model.ts']) expect(internalIds(text), text).not.toEqual([]);
  });
  it('lets ordinary engineering text through', () => {
    for (const text of ['ω2/ω1 = −z1/z2', 'v_B = v_A + v_BA', 'the arm O4B turns at 8.01 rad/s', 'an R-R-R-P chain', '360° view, 2D and 3D', 'Section 2 of 6', 'a decade defaced', '1200000 N'])
      expect(internalIds(text), text).toEqual([]);
  });
  it('lets a point name through only in the topic whose drawing shows it', () => {
    for (const [text, where] of [['mark A1 goes to A2', 'M08'], ['from N1 to N2', 'G02'], ['the pivot O4', 'K01'], ['the centre I24', 'K04']] as const) {
      expect(internalIds(text, where), text).toEqual([]);
      expect(internalIds(text, 'M03'), text).not.toEqual([]);
    }
  });
  it('reads JSX text, labels, templates and printed identifiers, and not code, class names or developer errors', () => {
    const texts = learnerText('x.tsx', "const a={label:'OI-09'};if(!a)throw Error('M03 content: no pose');const b=<p className=\"M01 x\" title={`from M04 ${a.label} on`}>the M07 model{t.id}<path d=\"M10 22H310\"/></p>;").map((t) => t.text);
    expect(texts).toEqual(['OI-09', 'from M04', 'the M07 model', 'SSOT identifier printed by {t.id}']);
  });
});

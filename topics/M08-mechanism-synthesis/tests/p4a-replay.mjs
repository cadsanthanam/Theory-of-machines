// Current-source P4A-R1 standalone Node replay for M08 (preserves historical p2r-evidence-probe.mjs intact).
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import ts from 'typescript';

const root = resolve('.');
const stage = mkdtempSync(join(tmpdir(), 'tomm-m08-replay-'));
const files = [
  'src/shared/scientific-run.ts',
  'src/shared/notebook-codec.ts',
  'src/shared/evidence-projection.ts',
  'topics/M08-mechanism-synthesis/model.ts',
  'topics/M08-mechanism-synthesis/geometry.ts',
  'topics/M08-mechanism-synthesis/presets.ts',
  'topics/M08-mechanism-synthesis/construction.ts',
  'topics/M08-mechanism-synthesis/evidence.ts'
];

function compileTree() {
  for (const rel of files) {
    const src = readFileSync(join(root, rel), 'utf8');
    const transpiled = ts.transpileModule(src, {
      fileName: rel,
      compilerOptions: {
        module: ts.ModuleKind.ESNext,
        target: ts.ScriptTarget.ES2022,
        importsNotUsedAsValues: ts.ImportsNotUsedAsValues.Remove,
        verbatimModuleSyntax: false
      }
    }).outputText;
    const rewritten = transpiled
      .replace(/(from\s+['"])(\.[^'"]+?)(['"])/g, (_, p1, spec, p3) => `${p1}${spec.endsWith('.json') || spec.endsWith('.mjs') ? spec : `${spec}.mjs`}${p3}`)
      .replace(/__TOMM_BUILD_INFO__/g, JSON.stringify({ commit: 'a'.repeat(40), buildId: 'b'.repeat(64) }));
    const outPath = join(stage, rel.replace(/\.ts$/, '.mjs'));
    mkdirSync(dirname(outPath), { recursive: true });
    writeFileSync(outPath, rewritten, 'utf8');
  }
}

try {
  compileTree();
  const load = (rel) => import(pathToFileURL(join(stage, rel.replace(/\.ts$/, '.mjs'))).href);
  const { buildDyadRun, dyadSnapshot } = await load('topics/M08-mechanism-synthesis/model.ts');
  const { presets } = await load('topics/M08-mechanism-synthesis/presets.ts');
  const { addChord, beginConstruction, drawCircle, intersectLines, measureConstruction, selectOffsetCenter, setMidpoint, setPerpendicular } = await load('topics/M08-mechanism-synthesis/construction.ts');
  const { activityCases, assessmentCases, captureConstruction, checkClassification, checkPivotAssessment, checkPractice, diagnoseCase, diagnosisOptions, familyOptions, inspectNotebookRecord, staticCsv, validateActivity, validateCapture, CONTENT_VERSION, TOPIC_TITLE } = await load('topics/M08-mechanism-synthesis/evidence.ts');
  const { planarProjection } = await load('src/shared/evidence-projection.ts');

  const counts = { presets: 0, practice: 0, activities: 0, assessment: 0, evidence: 0, negative: 0 };
  const assert = (ok, msg) => { if (!ok) throw Error(msg); };

  async function buildCap(id) {
    const g = presets[id];
    const p = g.parametersSI;
    const run = await buildDyadRun(dyadSnapshot(p, g.modelId));
    let c = beginConstruction(p);
    for (let i = 1; i < p.pointsSI.length; i++) {
      c = addChord(c, p, 0, i);
      c = setMidpoint(c, p, i - 1);
      c = setPerpendicular(c, p, i - 1);
    }
    c = 'offsetSI' in p ? selectOffsetCenter(c, p, p.offsetSI) : intersectLines(c, p);
    c = drawCircle(c, p, 0);
    return captureConstruction(run, c, measureConstruction(c, p));
  }

  for (const [id, g] of Object.entries(presets)) {
    const run = await buildDyadRun(dyadSnapshot(g.parametersSI, g.modelId));
    assert(run.result.status !== 'invalid-input', `Unexpected invalid-input on ${id}`);
    counts.presets++;
  }

  for (const [id, caseId, ans] of [['M08-P001', 'V002', ['30', '40', '50']], ['M08-P002', 'V005', ['30', '40', '50', 'Right']], ['M08-P003', 'V004', ['30', '40', '50']], ['M08-P004', 'V009-three', ['40', '60', '50', '2']]]) {
    const cap = await buildCap(caseId);
    assert(await checkPractice(id, ans, cap), `Practice check failed for ${id}`);
    counts.practice++;
  }

  const a1Caps = await Promise.all(activityCases['M08-A001'].map(buildCap));
  const a1Res = await validateActivity('M08-A001', a1Caps, a1Caps.map(() => 'Both positions remain on the circle; radius may change'), ['Path', 'Function', 'Motion', 'No'], 'Radius changes with offset.', []);
  assert(a1Res.correct, 'M08-A001 failed');
  counts.activities++;

  const a2Obs = await Promise.all(activityCases['M08-A002'].slice(1).map(diagnoseCase));
  assert(a2Obs.map(x => x.status).join(',') === 'infeasible,underdetermined,singular', 'M08-A002 diagnostic status mismatch');
  const capA2 = await validateCapture(await buildCap('V004'), 'V004');
  const csvOut = staticCsv([capA2], a2Obs);
  assert(csvOut.includes('"infeasible"') && csvOut.includes('"underdetermined"') && csvOut.includes('"singular"'), 'Missing diagnostic CSV rows');
  counts.activities++;

  assert(checkClassification('primary', ['Motion', 'Function', 'Path', familyOptions[0]]), 'P009 classification failed');
  const p10Caps = await Promise.all(assessmentCases.primary.slice(0, 2).map(buildCap));
  const p10Resp = ['60', '-20', '50', '60', '-30', '56.56854', '2', ...diagnosisOptions.slice(0, 3)];
  assert(await checkPivotAssessment('primary', p10Resp, p10Caps), 'P010 assessment failed');
  counts.assessment += 2;

  const capV4 = await buildCap('V004');
  const base = { schemaVersion: 2, topicId: 'M08', modelVersion: '0.4-draft', contentVersion: CONTENT_VERSION, appCommit: 'a'.repeat(40), assistance: { hints: 0, revealed: false } };
  const obsView = await inspectNotebookRecord({ id: '66666666-6666-4666-8666-666666666666', topic: TOPIC_TITLE, kind: 'observation', created: '2026-12-07T00:00:00.000Z', note: 'Static replay', data: { ...base, observationKind: 'explore', capture: capV4, explanation: 'Unique center.' } });
  assert(!obsView.historical && obsView.diagrams?.length === 1 && planarProjection(obsView.diagrams[0]).anchors.length === 3, 'Planar diagram projection failed');
  counts.evidence++;

  const histView = await inspectNotebookRecord({ id: '66666666-6666-4666-8666-666666666667', topic: TOPIC_TITLE, kind: 'observation', created: '2026-12-07T00:00:00.000Z', note: 'Historical replay', data: { ...base, contentVersion: '0.3-draft', observationKind: 'explore', capture: capV4, explanation: 'Old record.' } });
  assert(histView.historical === true && histView.diagrams === undefined && histView.correctQuestion === undefined, 'Historical retention failed');
  counts.evidence++;

  let rejectedTamper = false;
  try { await validateCapture({ ...capV4, runId: '0'.repeat(64) }, 'V004'); } catch { rejectedTamper = true; }
  assert(rejectedTamper, 'Tampered capture not rejected');
  counts.negative++;

  console.log(JSON.stringify({ status: 'PASS', topic: 'M08', scope: 'static-dyad-synthesis-only', counts }, null, 2));
} finally {
  rmSync(stage, { recursive: true, force: true });
}

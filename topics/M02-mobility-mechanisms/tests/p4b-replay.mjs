// Current-source P4A-R1 standalone Node replay for M02 (preserves historical isolated-replay.mjs/p2-isolated-capture.mjs intact).
import { mkdtempSync, mkdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import ts from 'typescript';

const root = resolve('.');
const stage = mkdtempSync(join(tmpdir(), 'tomm-m02-replay-'));
const files = [
  'src/shared/scientific-run.ts',
  'src/shared/notebook-codec.ts',
  'src/shared/review-notebook.ts',
  'src/shared/evidence-projection.ts',
  'topics/M02-mobility-mechanisms/catalogue.ts',
  'topics/M02-mobility-mechanisms/model.ts',
  'topics/M02-mobility-mechanisms/run.ts',
  'topics/M02-mobility-mechanisms/lesson.ts',
  'topics/M02-mobility-mechanisms/answers.ts',
  'topics/M02-mobility-mechanisms/artwork.ts',
  'topics/M02-mobility-mechanisms/evidence.ts'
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
    const rewritten = transpiled.replace(/(from\s+['"])(\.[^'"]+?)(['"])/g, (_, p1, spec, p3) => `${p1}${spec.endsWith('.json') || spec.endsWith('.mjs') ? spec : `${spec}.mjs`}${p3}`);
    const outPath = join(stage, rel.replace(/\.ts$/, '.mjs'));
    mkdirSync(dirname(outPath), { recursive: true });
    writeFileSync(outPath, rewritten, 'utf8');
  }
  symlinkSync(join(root, 'topics/M02-mobility-mechanisms/assets'), join(stage, 'topics/M02-mobility-mechanisms/assets'), 'junction');
}

try {
  compileTree();
  const load = (rel) => import(pathToFileURL(join(stage, rel.replace(/\.ts$/, '.mjs'))).href);
  const { cases, findCase } = await load('topics/M02-mobility-mechanisms/catalogue.ts');
  const { mobilityModel, modelVersion, snapshot } = await load('topics/M02-mobility-mechanisms/model.ts');
  const { runCase } = await load('topics/M02-mobility-mechanisms/run.ts');
  const { contentVersion, problems } = await load('topics/M02-mobility-mechanisms/lesson.ts');
  const { checkProblem, expectedField } = await load('topics/M02-mobility-mechanisms/answers.ts');
  const { inspectNotebookRecord, resultCSV } = await load('topics/M02-mobility-mechanisms/evidence.ts');
  const { planarProjection } = await load('src/shared/evidence-projection.ts');

  const counts = { cases: 0, problems: 0, workedRejected: 0, evidence: 0, negative: 0 };
  const assert = (ok, msg) => { if (!ok) throw Error(msg); };
  const fixtures = JSON.parse(readFileSync(join(root, 'topics/M02-mobility-mechanisms/draft/fixtures.json'), 'utf8'));

  for (const c of cases) {
    const ref = fixtures.fixtures.find((f) => f.id === c.id);
    assert(ref, `Missing fixture record for ${c.id}`);
    const out = mobilityModel.solve(snapshot(c.id));
    assert(out.status === ref.expected.status, `Expected ${ref.expected.status} on ${c.id}, got ${out.status}`);
    if (out.data && ref.expected.data) {
      for (const k of ['n', 'movingBodies', 'physicalJoints', 'pinLocations', 'prismaticLocations', 'contactLocations', 'j1', 'j2', 'Cnom', 'freeCoordinates', 'Mnom', 'rank', 'instantaneousDOF', 'finiteDOF', 'actualMobilityApplicability']) {
        if (k in ref.expected.data) {
          assert(out.data[k] === ref.expected.data[k], `${c.id}.${k} mismatch: ${out.data[k]} vs ${ref.expected.data[k]}`);
        }
      }
    }
    counts.cases++;
  }
  assert(counts.cases === fixtures.fixtures.length, `Expected ${fixtures.fixtures.length} fixtures, saw ${counts.cases}`);

  for (const p of problems) {
    const out = mobilityModel.solve(snapshot(p.caseId));
    const data = out.status === 'valid' || out.status === 'unsupported' ? out.data ?? {} : {};
    if (p.kind === 'worked-not-scored') {
      assert(!checkProblem(p, {}), `Worked problem ${p.id} should not grade`);
      counts.workedRejected++;
      continue;
    }
    const ans = Object.fromEntries(p.fields.map((f) => {
      const exp = expectedField(p.caseId, f, data);
      return [f.key, Array.isArray(exp) ? exp : String(exp)];
    }));
    assert(checkProblem(p, ans), `Expected checkProblem pass on ${p.id}`);
    const bad = { ...ans, [p.fields[0].key]: p.fields[0].kind === 'bodies' || p.fields[0].kind === 'joints' ? [] : '__wrong__' };
    assert(!checkProblem(p, bad), `Expected wrong response rejection on ${p.id}`);
    counts.problems++;
  }

  const commit = 'a'.repeat(40);
  const mkRec = (data) => ({ id: '11111111-1111-4111-8111-111111111111', topic: 'Mobility and mechanisms', kind: 'observation', created: '2026-12-07T00:00:00.000Z', note: 'Replay note', data });
  const base = (recordType) => ({ schemaVersion: 2, topicId: 'M02', modelVersion, contentVersion, appCommit: commit, recordType, formative: true });

  const runF05 = await runCase('M02-F05');
  const viewF05 = await inspectNotebookRecord(mkRec({ ...base('explore'), caseId: 'M02-F05', catalogue: findCase('M02-F05'), study: { prediction: 'Triangle', observation: 'Locked frame', conclusion: 'M=0' }, run: runF05 }));
  assert(viewF05.diagrams?.length === 1 && planarProjection(viewF05.diagrams[0]).segments.length === 3 && viewF05.csvText === resultCSV(runF05), 'M02-F05 diagram/CSV failed');
  counts.evidence++;

  const runF01 = await runCase('M02-F01');
  const viewF01 = await inspectNotebookRecord(mkRec({ ...base('explore'), caseId: 'M02-F01', catalogue: findCase('M02-F01'), study: { prediction: '1 DOF', observation: 'Four-bar loop', conclusion: 'M=1' }, run: runF01 }));
  assert(viewF01.diagrams === undefined, 'M02-F01 should not fabricate diagram');
  counts.evidence++;

  const historical={schemaVersion:1,topicId:'M02',modelVersion,contentVersion:'0.4.0-editorial-draft',appCommit:commit,recordType:'explore',run:runF05};
  const hist=await inspectNotebookRecord(mkRec(historical));
  for(const bad of [{...historical,run:{}},{...historical,modelVersion:'0.1.0-draft'}, {...historical,unexpected:true}]){
    let rejected=false;try{await inspectNotebookRecord(mkRec(bad));}catch{rejected=true;}
    assert(rejected,'Incomplete, relabelled or extra-field historical record must reject');counts.negative++;
  }
  assert(hist.historical === true && hist.diagrams === undefined && hist.correctQuestion === undefined, 'M02 historical retention failed');
  counts.evidence++;

  let blockedProtected = false;
  try { resultCSV(await runCase('M02-F08')); } catch { blockedProtected = true; }
  assert(blockedProtected, 'M02-F08 CSV should be blocked');
  counts.negative++;

  let blockedTamper = false;
  try { await inspectNotebookRecord(mkRec({ ...base('explore'), formative: false, caseId: 'M02-F05', catalogue: findCase('M02-F05'), study: { prediction: 'Triangle', observation: 'Locked frame', conclusion: 'M=0' }, run: runF05 })); } catch { blockedTamper = true; }
  assert(blockedTamper, 'formative:false should reject');
  counts.negative++;

  console.log(JSON.stringify({ status: 'PASS', topic: 'M02', counts }, null, 2));
} finally {
  rmSync(stage, { recursive: true, force: true });
}

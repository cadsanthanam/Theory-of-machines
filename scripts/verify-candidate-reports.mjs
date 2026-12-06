import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {readCandidateScope} from './candidate-policy.mjs';
const scope=readCandidateScope();
const report=JSON.parse(readFileSync('candidate-evidence/browser-results.json'));
const expected=new Map([
 ['tests/candidate/e2e/routes.spec.ts',['local candidate all 312 routes /','local candidate all 312 routes /Theory-of-machines/','candidate artifact identity, exact SVG bytes and isolation','candidate cold direct lesson route byte budgets']],
 ['tests/candidate/e2e/learning-history.spec.ts',['learning history serializes cross-tab exposure and attempts','protected callback waits for commit and fails closed on storage error']],
 ...scope.topics.flatMap(t=>t.browserSpecs.map(s=>[s.path,s.titles]))
]);
const projects=['chromium','firefox','webkit'],want=new Set([...expected].flatMap(([p,titles])=>titles.flatMap(t=>projects.map(b=>JSON.stringify([p,t,b])))));
const seen=new Set();
function walk(suites){for(const s of suites){for(const spec of s.specs??[]){
 const file=spec.file.replaceAll('\\','/').replace(/^\.\//,'');
 for(const t of spec.tests){
  const k=JSON.stringify([file,spec.title,t.projectName]);assert.ok(want.has(k),'Unexpected candidate test '+k);assert.ok(!seen.has(k),'Duplicate candidate test '+k);
  assert.equal(t.status,'expected',k);assert.equal(t.results.length,1,k);assert.equal(t.results[0].status,'passed',k);seen.add(k);
 }
}walk(s.suites??[]);}}
walk(report.suites);assert.equal(seen.size,want.size);assert.deepEqual(seen,want);
assert.equal(report.stats.expected,want.size);assert.equal(report.stats.unexpected,0);assert.equal(report.stats.skipped,0);assert.equal(report.stats.flaky,0);
console.log('Candidate exact browser inventory passed: '+seen.size+' test executions; baseline reports separately required.');

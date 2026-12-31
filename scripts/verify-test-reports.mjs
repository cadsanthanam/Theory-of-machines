// Verifies the unit and browser test reports of one build mode before a qualification gate (master Q4:
// CI must fail on skipped mandatory suites or missing results). The command-line entry at the bottom reads
// w1-evidence/unit-results.json, w1-evidence/browser-results.json and dist/build-info.json;
// verifyTestReports() is exported so tests/bootstrap/verify-test-reports.test.mjs can check it on synthetic reports.
//
// LIMIT, AN OWNER QUESTION (22 December 2026): the gate sees only what the report records. About 126 browser tests
// (23 spec files) start with an early return such as "if(mode!=='preview')return;", so in a production run they
// pass without asserting anything, and neither the skip table nor the floors can count or bound them. A review of the
// integrated tree estimated that only about 27 tests assert anything in production Chromium (not re-counted here). The owner decides whether those guards become
// annotated skips (test.skip with a reason, which this gate then counts against ALLOWED_SKIPS) or are accepted as
// they are. This file does not rewrite the specs.
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';

export const MODES=['production','preview'];
// The gate needs the full browser matrix; a single-project local run is not a qualification run.
export const REQUIRED_PROJECTS=['chromium','firefox','webkit'];

// Floors guard against a report that silently lost most of its tests. Raise them when suites grow; lower them
// only with a recorded reason. How each was obtained (22 December 2026, Windows 11, Node 24.23.0):
// - MIN_UNIT_TESTS: 1,215 is the count Vitest ran and passed in each mode on development 339fb2b, before this
//   branch added its own verifier tests (the branch itself has more).
// - MIN_BROWSER_TESTS_PER_PROJECT: 361 is the count "playwright test --list" enumerated per project in each mode
//   on development 339fb2b. It is a listing, not an execution: no browser has run these tests on that machine.
//   At integration it must be set to the per-project count that "playwright test --list" gives for the integrated suite.
// Set at integration (22 December 2026, branch integration/wave1-2026-12-22): Vitest ran 2367 tests in each mode and
// "playwright test --list" enumerated 539 tests per project on the integrated suite.
// Raised on 31 December 2026: Vitest ran and passed 12,084 tests in the preview mode, and "playwright test --list" enumerated 1,031 tests per project.
// The unit floor had stood at 149 to 194 since 22 December 2026: from that evening it was set to the count of test files, not of tests.
export const MIN_UNIT_TESTS=12084;
export const MIN_BROWSER_TESTS_PER_PROJECT=1031;

// Mandatory browser suites: every test whose title starts with the prefix must have run and passed, with
// exactly perProject tests in each required project. A mandatory suite may never be skipped.
export const REQUIRED_SUITES=[
  {prefix:'all 312 canonical section routes',perProject:2},
  {prefix:'responsive shell',perProject:1},
  {prefix:'preview-only exact M03 bytes',perProject:1},
  {prefix:'first topic lesson is isolated',perProject:1},
  {prefix:'modern design measured',perProject:1},
  {prefix:'modern design preserves',perProject:1},
  {prefix:'refined global navigation',perProject:1},
  {prefix:'M01 admitted session',perProject:1},
  {prefix:'M01 notebook backup import',perProject:1}
];

// Coverage the route and reflow suites attach to their results; each passing test must report the full count.
export const COVERAGE_ATTACHMENTS=[
  {name:'route-coverage',suite:'all 312 canonical section routes',checked:312},
  {name:'reflow-coverage',suite:'responsive shell',checked:60}
];

// PROPOSAL AWAITING THE OWNER (22 December 2026). Master Q4 says CI must fail on skipped mandatory suites;
// which suites are mandatory in which browser and build mode is the owner's decision and is not yet recorded.
// Until it is, this table covers the 47 test.skip calls in the specs today: each row names a skip reason, the
// projects and build modes where it may apply, and the spec files that may use it, each with the most tests
// it may skip per project in one run: a number for a skip that covers the whole file (the tests the file holds,
// counted with "playwright test --list" on 22 December 2026), or {titles:[...]} for a skip inside individual
// tests, naming exactly the tests that carry it, so another test of that file cannot take its place.
// A skipped test passes the gate only if it carries at least one skip annotation and every annotation it
// carries matches a row for its file (and title), project and build mode, within that row's count; a fixme
// annotation always fails. Any other skip fails.
// To change the policy, edit this table in a reviewed commit; never widen it to make a failing run pass.
const ALL=REQUIRED_PROJECTS,NON_CHROMIUM=['firefox','webkit'];
const plant=(id,file)=>'topics/'+id+'/tests/e2e/'+file;
const M={M01:'M01-links-joints',M02:'M02-mobility-mechanisms',M03:'M03-four-bar',M04:'M04-single-slider-crank-inversions',M05:'M05-quick-return-mechanisms',M06:'M06-double-slider-inversions',M07:'M07-special-linkages',M08:'M08-mechanism-synthesis'};
// Tests per project in each topic's Plant specs: [plant.spec.ts, plant-drag.spec.ts or 0 when absent], as listed on
// development 339fb2b. Each must equal the listed count of the integrated suite; M03's plant.spec.ts is still changing,
// so its value is set at integration (17 on the integrated suite, 22 December 2026). M05 has 20 since its station loop of 22 December 2026.
const topicPlant={M01:[13,1],M02:[13,5],M03:[17,5],M04:[12,4],M05:[20,0],M06:[14,7],M07:[16,5],M08:[17,5]};
const topicFiles=id=>Object.fromEntries([[plant(M[id],'plant.spec.ts'),topicPlant[id][0]],...(topicPlant[id][1]?[[plant(M[id],'plant-drag.spec.ts'),topicPlant[id][1]]]:[])]);
const sharedPlant={'tests/scaffold/e2e/plant-frames.spec.ts':1,'tests/scaffold/e2e/plant-gz.spec.ts':3,'tests/scaffold/e2e/plant-look-around.spec.ts':24,'tests/scaffold/e2e/plant-parts.spec.ts':10,'tests/scaffold/e2e/plant-engine-exhibit.spec.ts':2};
export const ALLOWED_SKIPS=[
  // WebGL scenes are only exercised on Chromium (software renderer in CI).
  {reason:'WebGL runs on Chromium only',projects:NON_CHROMIUM,modes:MODES,files:{...sharedPlant,...Object.assign({},...Object.keys(M).map(topicFiles))}},
  {reason:'WebGL runs on Chromium only',projects:NON_CHROMIUM,modes:['preview'],files:{'tests/scaffold/e2e/no-internal-ids.spec.ts':8}},
  {reason:'The lesson text is read on Chromium and Firefox',projects:['webkit'],modes:['preview'],files:{'tests/scaffold/e2e/no-internal-ids.spec.ts':52}}, // one test per topic of the review build: 52 since 30 December 2026
  // Only Chromium can be sent a finger drag (a CDP session); the D10 test before it checks the touch rules in all three browsers.
  {reason:'A touch drag can be sent only through a Chromium (CDP) session.',projects:NON_CHROMIUM,modes:MODES,files:{'topics/D10-dynamic-link-forces/tests/e2e/experiment.spec.ts':{titles:['D10 on a touch screen: a finger on the crank pin drags the crank without scrolling the page']}}},
  {reason:'WebGL fixture runs on Chromium only',projects:NON_CHROMIUM,modes:MODES,files:{'tests/plant/e2e/plant-shell.spec.ts':5}},
  {reason:'3D preview on Chromium',projects:NON_CHROMIUM,modes:MODES,files:{'tests/plant/e2e/inspection.spec.ts':3}},
  {reason:'3D preview on Chromium',projects:['chromium'],modes:['production'],files:{'tests/plant/e2e/inspection.spec.ts':3}},
  // Draft lessons, stations and Chapter 2 are compiled into the preview build only.
  {reason:'Preview lesson sections exist only in the preview build',projects:ALL,modes:['production'],files:{'tests/scaffold/e2e/accessibility-sweep.spec.ts':{titles:['desktop','mobile','narrow'].flatMap(w=>['light','dark'].map(t=>'accessibility sweep '+w+' '+t))}}},
  {reason:'Stations exist only in the preview build',projects:ALL,modes:['production'],files:{'tests/scaffold/e2e/accessibility-sweep.spec.ts':{titles:['M01 to M04','M05 to M08','K01 to K07'].map(t=>'accessibility sweep stations '+t)},'tests/scaffold/e2e/plant-visit-entry.spec.ts':{titles:['the plant visit is easy to find and reach','the sidebar and the station link back to the map','the Next link of every station leads to a page that exists']}}},
  {reason:'The Plant stations exist only in the preview build',projects:ALL,modes:['production'],files:sharedPlant},
  ...Object.keys(M).map(id=>({reason:'The '+id+' Plant station exists only in the preview build',projects:ALL,modes:['production'],files:topicFiles(id)})),
  {reason:'Chapter 2 is excluded in production',projects:ALL,modes:['production'],files:{'tests/scaffold/e2e/kinematics-walk.spec.ts':2}},
  {reason:'M05 is a draft',projects:ALL,modes:['production'],files:{[plant(M.M05,'direction.spec.ts')]:1}},
  {reason:'The written sections of M02 exist only in the preview build',projects:ALL,modes:['production'],files:{[plant(M.M02,'written.spec.ts')]:2}},
  // The guard against internal identifiers on learner pages (22 December 2026): its lesson, station and notebook parts need the preview build.
  {reason:'The notebook holds records only in the preview build',projects:ALL,modes:['production'],files:{'tests/scaffold/e2e/no-internal-ids.spec.ts':{titles:['no internal identifier in saved notebook records']}}},
  {reason:'Lessons exist only in the preview build',projects:ALL,modes:['production'],files:{'tests/scaffold/e2e/no-internal-ids.spec.ts':52}},
  {reason:'Stations exist only in the preview build',projects:ALL,modes:['production'],files:{'tests/scaffold/e2e/no-internal-ids.spec.ts':15}},
  // Checks of what the production build must not contain.
  {reason:'Production build only',projects:ALL,modes:['preview'],files:{'tests/scaffold/e2e/plant-visit-entry.spec.ts':{titles:['production offers no plant visit anywhere']}}}
];

// Tests marked test.fail() (expected failures) must be listed here with the defect they record, so a known
// failure is never hidden. Rows: {prefix, projects, modes, why}. None are recorded at present.
export const ALLOWED_EXPECTED_FAILURES=[];

/** Flattens a Playwright JSON report into one record per test and project. */
export function collectBrowserTests(report){
  const tests=[];
  const walk=(suites,parents)=>{for(const suite of suites??[]){
    for(const spec of suite.specs??[])for(const test of spec.tests??[])tests.push({title:spec.title,file:spec.file??suite.file,parents,project:test.projectName,status:test.status,expectedStatus:test.expectedStatus,annotations:[...(test.annotations??[]),...(test.results??[]).flatMap(r=>r.annotations??[])],results:test.results??[]});
    walk(suite.suites,suite.title?[...parents,suite.title]:parents);
  }};
  walk(report.suites,[]);
  return tests;
}

const skipReasons=test=>[...new Set(test.annotations.filter(a=>a.type==='skip').map(a=>a.description??''))];
const fileAllows=(row,file,title)=>Object.hasOwn(row.files,file)&&(typeof row.files[file]==='number'||row.files[file].titles.includes(title));
const skipRow=(reason,file,title,project,mode)=>ALLOWED_SKIPS.find(row=>row.reason===reason&&fileAllows(row,file,title)&&row.projects.includes(project)&&row.modes.includes(mode));
const skipMax=(row,file)=>typeof row.files[file]==='number'?row.files[file]:row.files[file].titles.length;
const name=t=>`${t.project} › ${t.file??'?'} › ${t.title}`;
const attachmentJson=(test,attachmentName)=>{
  for(const result of test.results)for(const a of result.attachments??[])if(a.name===attachmentName&&a.body){
    try{return JSON.parse(Buffer.from(a.body,'base64').toString('utf8'));}catch{return undefined;}
  }
  return undefined;
};

/**
 * Checks one mode's reports. Throws an Error listing every problem; returns computed totals otherwise.
 * envMode is TOMM_BUILD_MODE as the gate ran it (undefined means the build default, production).
 */
export function verifyTestReports({unit,browser,buildInfo,envMode}){
  const problems=[];
  const fail=message=>problems.push(message);
  const mode=envMode??'production';
  if(!MODES.includes(mode))fail(`TOMM_BUILD_MODE is ${JSON.stringify(envMode)}; expected production or preview`);
  if(typeof buildInfo?.buildId!=='string'||!buildInfo.buildId)fail('dist/build-info.json has no build ID');
  if(buildInfo?.mode!==mode)fail(`dist/build-info.json reports mode ${JSON.stringify(buildInfo?.mode)} but TOMM_BUILD_MODE is ${mode}`);

  // Unit and property tests (Vitest JSON).
  if(unit?.success!==true)fail('unit report does not record success');
  if(!(unit?.numTotalTests>=MIN_UNIT_TESTS))fail(`unit report has ${unit?.numTotalTests} tests, under the floor of ${MIN_UNIT_TESTS}`);
  if(unit?.numPassedTests!==unit?.numTotalTests)fail(`unit report: ${unit?.numPassedTests} of ${unit?.numTotalTests} tests passed`);
  if(unit?.numPendingTests!==0)fail(`unit report has ${unit?.numPendingTests} skipped tests`);
  if(unit?.numTodoTests!==0)fail(`unit report has ${unit?.numTodoTests} todo tests`);

  // Browser tests (Playwright JSON).
  const tests=collectBrowserTests(browser??{});
  const stats=browser?.stats??{};
  const byStatus=s=>tests.filter(t=>t.status===s).length;
  if(stats.unexpected!==0)fail(`browser report has ${stats.unexpected} unexpected results`);
  if(stats.flaky!==0)fail(`browser report has ${stats.flaky} flaky results`);
  if(stats.expected+stats.skipped!==tests.length)fail(`browser stats: expected ${stats.expected} + skipped ${stats.skipped} is not the ${tests.length} tests in the report`);
  for(const s of ['expected','skipped','unexpected','flaky'])if(stats[s]!==byStatus(s))fail(`browser stats.${s} is ${stats[s]} but ${byStatus(s)} tests have that status`);
  for(const t of tests)if(!['expected','skipped','unexpected','flaky'].includes(t.status))fail(`unknown status ${JSON.stringify(t.status)}: ${name(t)}`);
  const projects=[...new Set(tests.map(t=>t.project))];
  for(const p of REQUIRED_PROJECTS){
    const n=tests.filter(t=>t.project===p).length;
    if(n<MIN_BROWSER_TESTS_PER_PROJECT)fail(`browser project ${p} has ${n} tests, under the floor of ${MIN_BROWSER_TESTS_PER_PROJECT}`);
  }
  for(const p of projects)if(!REQUIRED_PROJECTS.includes(p))fail(`unexpected browser project ${JSON.stringify(p)}`);

  // A spec file that fails to load drops its tests and is listed only here.
  const reportErrors=Array.isArray(browser?.errors)?browser.errors:[];
  if(!Array.isArray(browser?.errors))fail('browser report has no errors list (Playwright always writes one)');
  if(reportErrors.length)fail(`browser report lists ${reportErrors.length} error${reportErrors.length===1?'':'s'}: ${reportErrors.map(e=>String(e?.message??JSON.stringify(e)).split('\n')[0]).join(' | ')}`);

  // Skips: only reasons the policy table allows for this file, project and mode, within the row's count.
  const skipsByReason={},skipCounts=new Map();
  // test.fixme marks a known-broken test as skipped; it is never an allowed skip, with or without a skip reason beside it.
  const fixme=new Set(tests.filter(t=>t.annotations.some(a=>a.type==='fixme')));
  for(const t of fixme)fail(`fixme annotation: ${name(t)}`);
  for(const t of tests.filter(t=>t.status==='skipped'&&!fixme.has(t))){
    const reasons=skipReasons(t);
    if(!reasons.length){fail(`skipped without a reason: ${name(t)}`);continue;}
    const refused=reasons.filter(r=>!skipRow(r,t.file,t.title,t.project,mode));
    if(refused.length){fail(`skip not allowed in ${t.project} ${mode} (${refused.map(r=>JSON.stringify(r)+' in '+t.file+' › '+t.title).join(', ')}): ${name(t)}`);continue;}
    for(const r of reasons){
      skipsByReason[r]=(skipsByReason[r]??0)+1;
      const key=JSON.stringify([r,t.file,t.project]);skipCounts.set(key,(skipCounts.get(key)??0)+1);
    }
  }
  for(const [key,count] of skipCounts){
    const [reason,file,project]=JSON.parse(key),row=ALLOWED_SKIPS.find(r=>r.reason===reason&&Object.hasOwn(r.files,file)&&r.projects.includes(project)&&r.modes.includes(mode)),max=skipMax(row,file);
    if(count>max)fail(`${count} tests in ${project} skipped as ${JSON.stringify(reason)} in ${file}; at most ${max} allowed`);
  }

  // Expected failures: only those recorded in ALLOWED_EXPECTED_FAILURES.
  const expectedFailures=tests.filter(t=>t.expectedStatus==='failed');
  for(const t of expectedFailures)if(!ALLOWED_EXPECTED_FAILURES.some(row=>t.title.startsWith(row.prefix)&&row.projects.includes(t.project)&&row.modes.includes(mode)))fail(`expected failure not recorded in ALLOWED_EXPECTED_FAILURES: ${name(t)}`);

  // Mandatory suites ran and passed in every required project.
  for(const {prefix,perProject} of REQUIRED_SUITES)for(const p of REQUIRED_PROJECTS){
    const matching=tests.filter(t=>t.project===p&&t.title.startsWith(prefix));
    if(matching.length!==perProject)fail(`mandatory suite "${prefix}" has ${matching.length} tests in ${p}; expected ${perProject}`);
    for(const t of matching)if(t.status!=='expected'||t.expectedStatus!=='passed')fail(`mandatory suite did not pass (${t.status}): ${name(t)}`);
  }

  // Coverage the suites attach, summed from the report rather than assumed.
  const coverage={};
  for(const {name:attachment,suite,checked} of COVERAGE_ATTACHMENTS){
    coverage[attachment]=0;
    for(const t of tests.filter(t=>t.title.startsWith(suite)&&t.status==='expected')){
      const body=attachmentJson(t,attachment);
      if(body?.checked!==checked){fail(`${attachment} attachment reports ${JSON.stringify(body?.checked)} checks; expected ${checked}: ${name(t)}`);continue;}
      if(body.mode!==mode){fail(`${attachment} attachment was recorded in ${body.mode} mode: ${name(t)}`);continue;}
      if(body.buildId!==buildInfo?.buildId){fail(`${attachment} attachment belongs to build ${JSON.stringify(body.buildId)}, not ${buildInfo?.buildId}: ${name(t)}`);continue;}
      coverage[attachment]+=body.checked;
    }
  }

  if(problems.length)throw new Error(`Test report verification failed (${problems.length} problem${problems.length===1?'':'s'}):\n- `+problems.join('\n- '));
  return {mode,buildId:buildInfo.buildId,unitTests:unit.numTotalTests,browserTests:tests.length,projects:REQUIRED_PROJECTS.filter(p=>projects.includes(p)),passed:stats.expected,skipped:stats.skipped,expectedFailures:expectedFailures.length,skipsByReason,routeChecks:coverage['route-coverage'],reflowChecks:coverage['reflow-coverage']};
}

export function formatSummary(s){
  const skips=Object.entries(s.skipsByReason).map(([r,n])=>`  ${n} × ${r}`).join('\n');
  return `Test reports verified for the ${s.mode} build ${s.buildId}:\n`+
    `  unit: ${s.unitTests} of ${s.unitTests} passed\n`+
    `  browser: ${s.browserTests} tests in ${s.projects.join(', ')}; ${s.passed} passed (${s.expectedFailures} of them recorded expected failures), ${s.skipped} skipped for allowed reasons\n`+
    `  coverage: ${s.routeChecks} canonical route checks and ${s.reflowChecks} reflow checks`+(skips?`\nSkips by reason:\n${skips}`:'');
}

if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
  const read=path=>JSON.parse(readFileSync(path,'utf8'));
  try{
    console.log(formatSummary(verifyTestReports({unit:read('w1-evidence/unit-results.json'),browser:read('w1-evidence/browser-results.json'),buildInfo:read('dist/build-info.json'),envMode:process.env.TOMM_BUILD_MODE})));
  }catch(error){console.error(error instanceof Error?error.message:error);process.exit(1);}
}

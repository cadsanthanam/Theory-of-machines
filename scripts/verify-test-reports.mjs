// Verifies the unit and browser test reports of one build mode before a qualification gate (master Q4:
// CI must fail on skipped mandatory suites or missing results). The command-line entry at the bottom reads
// w1-evidence/unit-results.json, w1-evidence/browser-results.json and dist/build-info.json;
// verifyTestReports() is exported so tests/bootstrap/verify-test-reports.test.mjs can check it on synthetic reports.
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';

export const MODES=['production','preview'];
// The gate needs the full browser matrix; a single-project local run is not a qualification run.
export const REQUIRED_PROJECTS=['chromium','firefox','webkit'];

// Floors guard against a report that silently lost most of its tests. Measured on 22 December 2026 at
// development 339fb2b plus this branch: 1,215 unit tests in each mode, and 361 browser tests per project
// in each mode (playwright test --list). Raise them when suites grow; lower them only with a recorded reason.
export const MIN_UNIT_TESTS=1215;
export const MIN_BROWSER_TESTS_PER_PROJECT=361;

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
// Until it is, this table lists the skip reasons that exist in the specs today and where each may apply.
// A skipped test passes the gate only if it carries at least one skip annotation and every skip annotation
// it carries matches a row for its project and the build mode. Any other skip fails the gate.
// To change the policy, edit this table in a reviewed commit; never widen it to make a failing run pass.
const ALL=REQUIRED_PROJECTS,NON_CHROMIUM=['firefox','webkit'];
export const ALLOWED_SKIPS=[
  // WebGL scenes are only exercised on Chromium (software renderer in CI).
  {reason:'WebGL runs on Chromium only',projects:NON_CHROMIUM,modes:MODES},
  {reason:'WebGL fixture runs on Chromium only',projects:NON_CHROMIUM,modes:MODES},
  {reason:'3D preview on Chromium',projects:NON_CHROMIUM,modes:MODES},
  {reason:'3D preview on Chromium',projects:['chromium'],modes:['production']},
  // Draft lessons, stations and Chapter 2 are compiled into the preview build only.
  {reason:'Preview lesson sections exist only in the preview build',projects:ALL,modes:['production']},
  {reason:'Stations exist only in the preview build',projects:ALL,modes:['production']},
  {reason:'The Plant stations exist only in the preview build',projects:ALL,modes:['production']},
  ...['M01','M02','M03','M04','M05','M06','M07','M08'].map(id=>({reason:'The '+id+' Plant station exists only in the preview build',projects:ALL,modes:['production']})),
  {reason:'Chapter 2 is excluded in production',projects:ALL,modes:['production']},
  {reason:'M05 is a draft',projects:ALL,modes:['production']},
  // Checks of what the production build must not contain.
  {reason:'Production build only',projects:ALL,modes:['preview']}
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
const skipAllowed=(reason,project,mode)=>ALLOWED_SKIPS.some(row=>row.reason===reason&&row.projects.includes(project)&&row.modes.includes(mode));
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

  // Skips: only reasons the policy table allows for this project and mode.
  const skipsByReason={};
  for(const t of tests.filter(t=>t.status==='skipped')){
    const reasons=skipReasons(t);
    if(!reasons.length){fail(`skipped without a reason: ${name(t)}`);continue;}
    const refused=reasons.filter(r=>!skipAllowed(r,t.project,mode));
    if(refused.length){fail(`skip not allowed in ${t.project} ${mode} (${refused.map(r=>JSON.stringify(r)).join(', ')}): ${name(t)}`);continue;}
    for(const r of reasons)skipsByReason[r]=(skipsByReason[r]??0)+1;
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
      if(body.mode!==undefined&&body.mode!==mode)fail(`${attachment} attachment was recorded in ${body.mode} mode: ${name(t)}`);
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

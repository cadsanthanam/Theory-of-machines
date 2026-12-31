import {describe,it,expect} from 'vitest';
import {existsSync,readFileSync} from 'node:fs';
import {verifyTestReports,formatSummary,collectBrowserTests,REQUIRED_PROJECTS,REQUIRED_SUITES,ALLOWED_SKIPS,MIN_UNIT_TESTS,MIN_BROWSER_TESTS_PER_PROJECT} from '../../scripts/verify-test-reports.mjs';

// Synthetic reports only: shaped like Vitest and Playwright JSON output, never copied from a real run.
const unitReport=(over={})=>({success:true,numTotalTests:MIN_UNIT_TESTS,numPassedTests:MIN_UNIT_TESTS,numPendingTests:0,numTodoTests:0,...over});
const attach=(name,body)=>({name,contentType:'application/json',body:Buffer.from(JSON.stringify(body)).toString('base64')});
const passed=(project,attachments=[])=>({projectName:project,status:'expected',expectedStatus:'passed',annotations:[],results:[{status:'passed',annotations:[],attachments}]});
const skipped=(project,reason)=>({projectName:project,status:'skipped',expectedStatus:'skipped',annotations:reason===undefined?[]:[{type:'skip',description:reason}],results:[{status:'skipped',annotations:[],attachments:[]}]});
// One spec object per title, holding one test per project (the shape Playwright writes).
function browserReport(mode,{extraSpecs=[],mutate=()=>{}}={}){
  const specs=[];
  for(const {prefix,perProject} of REQUIRED_SUITES)for(let i=0;i<perProject;i++){
    const title=perProject>1?`${prefix} at base ${i}`:`${prefix} check`;
    specs.push({title,file:'synthetic.spec.ts',tests:REQUIRED_PROJECTS.map(p=>passed(p,
      prefix.startsWith('all 312')?[attach('route-coverage',{checked:312,mode,buildId:'synthetic-build'})]:prefix==='responsive shell'?[attach('reflow-coverage',{checked:60,mode,buildId:'synthetic-build'})]:[]))});
  }
  specs.push(...extraSpecs);
  // Fill up to the per-project floor with ordinary passing tests.
  const filler=MIN_BROWSER_TESTS_PER_PROJECT-specs.length;
  for(let i=0;i<filler;i++)specs.push({title:`ordinary test ${i}`,file:'synthetic.spec.ts',tests:REQUIRED_PROJECTS.map(p=>passed(p))});
  const report={config:{},suites:[{title:'synthetic.spec.ts',file:'synthetic.spec.ts',specs:[],suites:[{title:'group',specs}]}],errors:[]};
  mutate(report);
  const tests=collectBrowserTests(report);
  const count=s=>tests.filter(t=>t.status===s).length;
  report.stats={expected:count('expected'),skipped:count('skipped'),unexpected:count('unexpected'),flaky:count('flaky')};
  return report;
}
const run=(mode,options={},over={})=>verifyTestReports({unit:unitReport(over.unit),browser:over.browser??browserReport(mode,options),buildInfo:{mode:over.buildMode??mode,buildId:'buildId' in over?over.buildId:'synthetic-build'},envMode:'envMode' in over?over.envMode:mode});
const chromiumOnly={title:'station drag',file:'topics/M01-links-joints/tests/e2e/plant.spec.ts',tests:[passed('chromium'),skipped('firefox','WebGL runs on Chromium only'),skipped('webkit','WebGL runs on Chromium only')]};
const previewOnly={title:'the plant visit is easy to find and reach',file:'tests/scaffold/e2e/plant-visit-entry.spec.ts',tests:REQUIRED_PROJECTS.map(p=>skipped(p,'Stations exist only in the preview build'))};

describe('verifyTestReports',()=>{
  it('accepts complete reports in both modes and returns computed totals',()=>{
    for(const mode of ['production','preview']){
      const summary=run(mode,{extraSpecs:[chromiumOnly]});
      expect(summary).toMatchObject({mode,unitTests:MIN_UNIT_TESTS,browserTests:3*MIN_BROWSER_TESTS_PER_PROJECT,skipped:2,routeChecks:312*2*3,reflowChecks:60*3,skipsByReason:{'WebGL runs on Chromium only':2}});
      expect(summary.passed).toBe(summary.browserTests-2);
      expect(formatSummary(summary)).toContain('1872 canonical route checks and 180 reflow checks');
    }
  });
  it('sums coverage from the report instead of printing fixed totals',()=>{
    const report=browserReport('preview',{mutate:r=>{
      // Drop the webkit project of one required route test: the gate must notice the missing test, not print 1872.
      const spec=r.suites[0].suites[0].specs.find(s=>s.title.startsWith('all 312'));spec.tests=spec.tests.filter(t=>t.projectName!=='webkit');
    }});
    expect(()=>run('preview',{},{browser:report})).toThrow(/mandatory suite "all 312 canonical section routes" has 1 tests in webkit; expected 2/);
  });
  it('requires TOMM_BUILD_MODE to match dist/build-info.json, with production as the unset default',()=>{
    expect(()=>run('preview',{},{buildMode:'production'})).toThrow(/build-info.json reports mode "production" but TOMM_BUILD_MODE is preview/);
    expect(run('production',{},{envMode:undefined}).mode).toBe('production');
    expect(()=>run('preview',{},{envMode:undefined})).toThrow(/reports mode "preview" but TOMM_BUILD_MODE is production/);
    expect(()=>run('preview',{},{envMode:'staging'})).toThrow(/TOMM_BUILD_MODE is "staging"/);
  });
  it('allows a skip only for its listed project and mode',()=>{
    expect(run('production',{extraSpecs:[previewOnly]}).skipsByReason).toEqual({'Stations exist only in the preview build':3});
    expect(()=>run('preview',{extraSpecs:[previewOnly]})).toThrow(/skip not allowed in chromium preview \("Stations exist only in the preview build" in tests\/scaffold\/e2e\/plant-visit-entry.spec.ts › the plant visit is easy to find and reach\)/);
    const chromiumSkipped={...chromiumOnly,tests:[skipped('chromium','WebGL runs on Chromium only'),...chromiumOnly.tests.slice(1)]};
    expect(()=>run('preview',{extraSpecs:[chromiumSkipped]})).toThrow(/skip not allowed in chromium preview/);
  });
  it('accepts a test skipped for two reasons only when both are allowed',()=>{
    const both=(project)=>({...skipped(project,'WebGL runs on Chromium only'),annotations:[{type:'skip',description:'WebGL runs on Chromium only'},{type:'skip',description:'The M01 Plant station exists only in the preview build'}]});
    const spec={title:'M01 station',file:'topics/M01-links-joints/tests/e2e/plant.spec.ts',tests:[skipped('chromium','The M01 Plant station exists only in the preview build'),both('firefox'),both('webkit')]};
    expect(run('production',{extraSpecs:[spec]}).skipped).toBe(3);
    expect(()=>run('preview',{extraSpecs:[spec]})).toThrow(/skip not allowed in chromium preview/);
  });
  it('rejects a skip with no reason, an unknown reason and a skipped mandatory suite',()=>{
    expect(()=>run('preview',{extraSpecs:[{title:'quiet',file:'a.spec.ts',tests:REQUIRED_PROJECTS.map(p=>skipped(p))}]})).toThrow(/skipped without a reason/);
    expect(()=>run('production',{extraSpecs:[{title:'odd',file:'a.spec.ts',tests:REQUIRED_PROJECTS.map(p=>skipped(p,'Not today'))}]})).toThrow(/skip not allowed in chromium production \("Not today" in a.spec.ts › odd\)/);
    const report=browserReport('production',{mutate:r=>{const spec=r.suites[0].suites[0].specs.find(s=>s.title.startsWith('M01 admitted session'));spec.tests[0]=skipped('chromium','Production build only');}});
    expect(()=>run('production',{},{browser:report})).toThrow(/mandatory suite did not pass \(skipped\): chromium › synthetic.spec.ts › M01 admitted session/);
  });
  it('reads skip annotations recorded on the result as well as on the test',()=>{
    const onResult=p=>({...skipped(p),results:[{status:'skipped',annotations:[{type:'skip',description:'Production build only'}],attachments:[]}]});
    expect(run('preview',{extraSpecs:[{title:'production offers no plant visit anywhere',file:'tests/scaffold/e2e/plant-visit-entry.spec.ts',tests:REQUIRED_PROJECTS.map(onResult)}]}).skipsByReason).toEqual({'Production build only':3});
  });
  it('requires expected plus skipped to equal the tests in the report',()=>{
    const report=browserReport('preview',{extraSpecs:[chromiumOnly]});report.stats.expected+=2;report.stats.skipped-=2;
    expect(()=>run('preview',{},{browser:report})).toThrow(/stats.expected is .* but .* tests have that status/);
    const short=browserReport('preview');short.stats.expected-=1;
    expect(()=>run('preview',{},{browser:short})).toThrow(/expected \d+ \+ skipped 0 is not the \d+ tests in the report/);
  });
  it('rejects unexpected, flaky and unrecorded expected failures',()=>{
    const fail=p=>({...passed(p),status:'unexpected'});
    expect(()=>run('preview',{extraSpecs:[{title:'broken',file:'a.spec.ts',tests:REQUIRED_PROJECTS.map(fail)}]})).toThrow(/3 unexpected results/);
    const flaky=p=>({...passed(p),status:'flaky'});
    expect(()=>run('preview',{extraSpecs:[{title:'wobbly',file:'a.spec.ts',tests:REQUIRED_PROJECTS.map(flaky)}]})).toThrow(/3 flaky results/);
    const known=p=>({...passed(p),expectedStatus:'failed'});
    expect(()=>run('preview',{extraSpecs:[{title:'known defect',file:'a.spec.ts',tests:REQUIRED_PROJECTS.map(known)}]})).toThrow(/expected failure not recorded in ALLOWED_EXPECTED_FAILURES: chromium › a.spec.ts › known defect/);
  });
  it('requires all three projects at the floor and no stray project',()=>{
    const report=browserReport('preview',{mutate:r=>{for(const s of r.suites[0].suites[0].specs)s.tests=s.tests.filter(t=>t.projectName!=='firefox');}});
    expect(()=>run('preview',{},{browser:report})).toThrow(/browser project firefox has 0 tests, under the floor/);
    expect(()=>run('preview',{extraSpecs:[{title:'mobile',file:'a.spec.ts',tests:[passed('mobile-chrome')]}]})).toThrow(/unexpected browser project "mobile-chrome"/);
  });
  it('rejects coverage attachments with the wrong count or mode',()=>{
    const report=browserReport('preview',{mutate:r=>{const spec=r.suites[0].suites[0].specs.find(s=>s.title==='responsive shell check');spec.tests[1]=passed('firefox',[attach('reflow-coverage',{checked:59,mode:'preview',buildId:'synthetic-build'})]);}});
    expect(()=>run('preview',{},{browser:report})).toThrow(/reflow-coverage attachment reports 59 checks; expected 60: firefox/);
    const wrongMode=browserReport('preview',{mutate:r=>{const spec=r.suites[0].suites[0].specs.find(s=>s.title.startsWith('all 312'));spec.tests[0]=passed('chromium',[attach('route-coverage',{checked:312,mode:'production',buildId:'synthetic-build'})]);}});
    expect(()=>run('preview',{},{browser:wrongMode})).toThrow(/route-coverage attachment was recorded in production mode/);
  });
  it('checks the unit report floor, passes, skips and todos',()=>{
    expect(()=>run('preview',{},{unit:{numTotalTests:45,numPassedTests:45}})).toThrow(/unit report has 45 tests, under the floor/);
    expect(()=>run('preview',{},{unit:{numPassedTests:MIN_UNIT_TESTS-1}})).toThrow(/unit report: \d+ of \d+ tests passed/);
    expect(()=>run('preview',{},{unit:{numPendingTests:1}})).toThrow(/1 skipped tests/);
    expect(()=>run('preview',{},{unit:{numTodoTests:2}})).toThrow(/2 todo tests/);
    expect(()=>run('preview',{},{unit:{success:false}})).toThrow(/does not record success/);
  });
  it('rejects a report whose top-level errors list is not empty',()=>{
    const report=browserReport('preview');report.errors=[{message:'Error: spec file threw at import'}];
    expect(()=>run('preview',{},{browser:report})).toThrow(/browser report lists 1 error.*spec file threw at import/s);
  });
  it('rejects mass skipping under an allowed reason outside its files or above its count',()=>{
    // Every ordinary test in firefox and webkit skipped as chromium-only.
    const webgl=browserReport('preview',{mutate:r=>{for(const s of r.suites[0].suites[0].specs)if(s.title.startsWith('ordinary'))s.tests=s.tests.map(t=>t.projectName==='chromium'?t:skipped(t.projectName,'WebGL runs on Chromium only'));}});
    expect(()=>run('preview',{},{browser:webgl})).toThrow(/skip not allowed in firefox preview \("WebGL runs on Chromium only" in synthetic.spec.ts › ordinary test \d+\)/);
    // Every ordinary test skipped as production-only, and as Chapter 2 in production.
    const prodOnly=browserReport('preview',{mutate:r=>{for(const s of r.suites[0].suites[0].specs)if(s.title.startsWith('ordinary'))s.tests=s.tests.map(t=>skipped(t.projectName,'Production build only'));}});
    expect(()=>run('preview',{},{browser:prodOnly})).toThrow(/skip not allowed in chromium preview \("Production build only" in synthetic.spec.ts › ordinary test \d+\)/);
    const chapter=browserReport('production',{mutate:r=>{for(const s of r.suites[0].suites[0].specs)if(s.title.startsWith('ordinary'))s.tests=s.tests.map(t=>skipped(t.projectName,'Chapter 2 is excluded in production'));}});
    expect(()=>run('production',{},{browser:chapter})).toThrow(/skip not allowed/);
    // The right file, but more skipped tests than it holds.
    const frames='tests/scaffold/e2e/plant-frames.spec.ts';
    const extra=[0,1].map(i=>({title:'frames '+i,file:frames,tests:[passed('chromium'),skipped('firefox','WebGL runs on Chromium only'),skipped('webkit','WebGL runs on Chromium only')]}));
    expect(()=>run('preview',{extraSpecs:extra})).toThrow(/2 tests in firefox skipped as "WebGL runs on Chromium only" in tests\/scaffold\/e2e\/plant-frames.spec.ts; at most 1 allowed/);
  });
  it('requires the mode and build ID on every coverage attachment',()=>{
    const noMode=browserReport('preview',{mutate:r=>{const spec=r.suites[0].suites[0].specs.find(s=>s.title.startsWith('all 312'));spec.tests[0]=passed('chromium',[attach('route-coverage',{checked:312,buildId:'synthetic-build'})]);}});
    expect(()=>run('preview',{},{browser:noMode})).toThrow(/route-coverage attachment was recorded in undefined mode/);
    const otherBuild=browserReport('preview',{mutate:r=>{const spec=r.suites[0].suites[0].specs.find(s=>s.title==='responsive shell check');spec.tests[2]=passed('webkit',[attach('reflow-coverage',{checked:60,mode:'preview',buildId:'another-build'})]);}});
    expect(()=>run('preview',{},{browser:otherBuild})).toThrow(/reflow-coverage attachment belongs to build "another-build", not synthetic-build: webkit/);
  });
  it('rejects an errors field that is absent or not a list',()=>{
    const absent=browserReport('preview');delete absent.errors;
    expect(()=>run('preview',{},{browser:absent})).toThrow(/browser report has no errors list/);
    const object=browserReport('preview');object.errors={message:'boom'};
    expect(()=>run('preview',{},{browser:object})).toThrow(/browser report has no errors list/);
  });
  it('rejects a build without an ID even when the attachments have none either',()=>{
    const report=browserReport('preview',{mutate:r=>{for(const s of r.suites[0].suites[0].specs)for(const t of s.tests)for(const res of t.results)for(const a of res.attachments){const body=JSON.parse(Buffer.from(a.body,'base64').toString());delete body.buildId;a.body=Buffer.from(JSON.stringify(body)).toString('base64');}}});
    expect(()=>run('preview',{},{browser:report,buildId:undefined})).toThrow(/dist\/build-info.json has no build ID/);
  });
  it('rejects a fixme annotation, also beside an allowed skip',()=>{
    const file='tests/scaffold/e2e/kinematics-walk.spec.ts';
    const both=p=>({...skipped(p,'Chapter 2 is excluded in production'),annotations:[{type:'skip',description:'Chapter 2 is excluded in production'},{type:'fixme',description:'broken'}]});
    expect(()=>run('production',{extraSpecs:[{title:'Follow the seven benches',file,tests:REQUIRED_PROJECTS.map(both)}]})).toThrow(/fixme annotation: chromium › tests\/scaffold\/e2e\/kinematics-walk.spec.ts/);
  });
  it('binds an in-test skip to the titles that carry it, so a same-count swap fails',()=>{
    const file='tests/scaffold/e2e/plant-visit-entry.spec.ts';
    const real={title:'production offers no plant visit anywhere',file,tests:REQUIRED_PROJECTS.map(p=>skipped(p,'Production build only'))};
    expect(run('preview',{extraSpecs:[real]}).skipsByReason).toEqual({'Production build only':3});
    const swapped={...real,title:'the plant visit is easy to find and reach'};
    expect(()=>run('preview',{extraSpecs:[swapped]})).toThrow(/skip not allowed in chromium preview \("Production build only" in tests\/scaffold\/e2e\/plant-visit-entry.spec.ts › the plant visit is easy to find and reach\)/);
  });
  it('no longer requires the removed M01 comparison suite',()=>{
    expect(REQUIRED_SUITES.map(s=>s.prefix)).not.toContain('M01 comparison requires');
  });
  it('lists every skip reason with known projects and modes',()=>{
    for(const row of ALLOWED_SKIPS){
      expect(row.reason.length).toBeGreaterThan(0);
      expect(row.projects.length).toBeGreaterThan(0);
      for(const p of row.projects)expect(REQUIRED_PROJECTS).toContain(p);
      for(const m of row.modes)expect(['production','preview']).toContain(m);
      expect(Object.keys(row.files).length).toBeGreaterThan(0);
      for(const [file,allowed] of Object.entries(row.files)){
        expect(existsSync(file)).toBe(true);
        if(typeof allowed==='number')expect(Number.isInteger(allowed)&&allowed>0).toBe(true);
        else{expect(allowed.titles.length).toBeGreaterThan(0);for(const title of allowed.titles)expect(readFileSync(file,'utf8')).toContain(title.replace(/ (desktop|mobile|narrow) (light|dark)$/,'').replace(/ stations .*$/,''));}
      }
    }
  });
});

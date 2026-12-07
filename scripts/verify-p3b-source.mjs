// Local source-integrity preflight; not scientific or release qualification.
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const git=(...a)=>execFileSync('git',a,{encoding:'utf8'}).trim();
const inv=JSON.parse(readFileSync('docs/P3B-SOURCE-INVENTORY.json','utf8'));
const allowed=new Set([
  "topics/M02-mobility-mechanisms/topic.ts",
  "topics/M03-four-bar/topic.ts",
  "topics/M03-four-bar/tests/p2-isolated-transform.cjs",
  "topics/M03-four-bar/evidence.ts",
  "topics/M03-four-bar/Lab.tsx",
  "topics/M03-four-bar/tests/candidate-browser/m03.spec.ts",
  "topics/M04-single-slider-crank-inversions/topic.ts",
  "topics/M04-single-slider-crank-inversions/tests/p2-probe-harness.mjs",
  "topics/M05-quick-return-mechanisms/topic.ts",
  "topics/M05-quick-return-mechanisms/tests/p2-isolated-reference.mjs",
  "topics/M06-double-slider-inversions/topic.ts",
  "topics/M07-special-linkages/topic.ts",
  "topics/M07-special-linkages/tests/p2-workflow-transform.cjs",
  "topics/M07-special-linkages/tests/p2-isolated-run.cjs",
  "topics/M08-mechanism-synthesis/topic.ts",
  "topics/M08-mechanism-synthesis/evidence.ts",
  "topics/M08-mechanism-synthesis/tests/p2r-evidence-probe.mjs"
]);
const fail=m=>{throw Error(m)};
const parseTree=(ref,dir)=>new Map(execFileSync('git',['ls-tree','-r','-z',ref,'--',dir],{encoding:'utf8'}).split('\0').filter(Boolean).map(x=>{const i=x.indexOf('\t');const [mode,type,sha]=x.slice(0,i).split(' ');return [x.slice(i+1),{mode,type,sha}]}));
if(git('status','--porcelain'))fail('Clean committed worktree required');
if(git('rev-parse',inv.composition+'^{tree}')!==inv.tree)fail('Original composition tree mismatch');
if(git('rev-parse','HEAD:SSOT.md')!==inv.master)fail('Master SSOT changed');
for(const path of ['package.json','package-lock.json','topics/M01-links-joints',' .github/workflows'.trim()]){
 if(git('rev-parse','HEAD:'+path)!==git('rev-parse',inv.baseline+':'+path))fail('Frozen baseline path changed: '+path);
}
const repaired=[],topics=[];
for(const t of inv.topics){
 const dir='topics/'+t.directory;
 if(git('rev-parse',t.commit+':'+dir)!==t.tree || git('rev-parse',inv.composition+':'+dir)!==t.tree)fail('Original topic identity mismatch '+t.id);
 const actual=parseTree('HEAD',dir);
 if(actual.size!==t.files.length)fail('Unexpected file count '+t.id);
 for(const original of t.files){
  const x=actual.get(original.path);
  if(!x||x.mode!==original.mode||x.type!=='blob')fail('Missing or changed file mode '+original.path);
  if(x.sha!==original.sha){if(!allowed.has(original.path))fail('Unapproved topic change '+original.path);repaired.push({path:original.path,old:original.sha,new:x.sha});}
 }
 topics.push({id:t.id,originalCommit:t.commit,originalTree:t.tree,currentTree:git('rev-parse','HEAD:'+dir),fileCount:actual.size});
}
const lock=createHash('sha256').update(readFileSync('package-lock.json')).digest('hex');
if(lock!=='ecde52d78440d94858032ae904d358f4982f004b95a8d4cf17cf56ea4deff9a3')fail('Lock hash mismatch');
console.log(JSON.stringify({status:'source-integrity-pass',commit:git('rev-parse','HEAD'),tree:git('rev-parse','HEAD^{tree}'),master:inv.master,lock,topics,repaired,assets:inv.totals.assets,scope:JSON.parse(readFileSync('config/local-candidate-scope.json','utf8')).topics.map(t=>t.id)},null,2));

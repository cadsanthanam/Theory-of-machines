// Technical test-only source verification. No scope credentials are created or accepted.
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {verifyPinnedFile,blobId} from './candidate-policy.mjs';
import {TOPIC_IDS} from './p4b-admission-core.mjs';
import {verifyR2Frozen} from './verify-r2-frozen.mjs';
export function readTechnicalProposal(root=process.cwd()){
 const git=(...a)=>execFileSync('git',a,{cwd:root,encoding:'utf8'}).trim();
 const fail=m=>{throw Error(m);};
 if(process.env.GITHUB_ACTIONS==='true'||process.env.TOMM_BUILD_MODE==='candidate'||process.env.P4A_EVAL_PROPOSAL==='1'||process.env.TOMM_DISPOSABLE_EVALUATION==='1')fail('Technical-only tests must not run as candidate or in disposable/CI mode');
 if(git('status','--porcelain'))fail('Clean committed checkout required');
 const base='af6e7acb92492aa6110e42be168d52fe910831b8';
 git('merge-base','--is-ancestor',base,'HEAD');
 for(const p of ['SSOT.md','package.json','package-lock.json','TOPICS.md','preview','.github/workflows','docs/MECHANISMS_B06_DECISIONS.md','topics/M01-links-joints','config/local-candidate-scope.json'])if(git('rev-parse','HEAD:'+p)!==git('rev-parse',base+':'+p))fail('Frozen artifact or empty scope changed: '+p);
 verifyR2Frozen(root);
 const scopeBytes=readFileSync(root+'/config/local-candidate-scope.json');
 if(blobId(scopeBytes)!==git('rev-parse',base+':config/local-candidate-scope.json')||JSON.parse(scopeBytes.toString('utf8')).topics.length!==0)fail('Technical path requires exact empty scope');
 const p=JSON.parse(readFileSync(root+'/docs/P4B-CANDIDATE-SCOPE-PROPOSAL.json','utf8'));
 if(p.schema!=='tomm-p4b-candidate-scope-proposal'||p.version!==1||p.topics.length!==8||!TOPIC_IDS.every(id=>p.topics.some(t=>t.id===id)))fail('Invalid test-only proposal');
 git('merge-base','--is-ancestor',p.pinnedSourceCommit,'HEAD');
 if(git('rev-parse',p.pinnedSourceCommit+'^{tree}')!==p.pinnedSourceTree)fail('Wrong source tree');
 for(const t of p.topics){
  if(t.commit!==p.pinnedSourceCommit||t.rightsDecision.status!=='pending-owner-and-faculty-approval'||t.rightsDecision.approvedBy!==null||t.rightsDecision.record!==null)fail('No rights authorization permitted in technical proposal');
  const dir='topics/'+t.directory;
  if(git('rev-parse','HEAD:'+dir)!==git('rev-parse',t.commit+':'+dir))fail('Topic source differs from proposal: '+t.id);
  const pinned=execFileSync('git',['ls-tree','-r','-z',t.commit,'--',dir],{cwd:root,encoding:'utf8'}).split('\0').filter(Boolean).map(line=>{const [meta,path]=line.split('\t');return [path,meta.split(' ')[2]];});
  const unitPaths=pinned.map(([path])=>path).filter(path=>path.startsWith(dir+'/tests/')&&/\.test\.(?:ts|tsx|mjs)$/.test(path));
  if(unitPaths.length!==t.unitSpecs.length||unitPaths.some(path=>!t.unitSpecs.some(s=>s.path===path)))fail('Incomplete unit file inventory '+t.id);
  const map=new Map(pinned);
  for(const s of [...t.files,...t.unitSpecs,...t.browserSpecs]){if(map.get(s.path)!==s.blob)fail('Proposal blob mismatch '+s.path);verifyPinnedFile(root,s.path,s.blob);}
 }
 return p;
}

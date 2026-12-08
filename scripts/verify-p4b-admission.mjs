// The SHA-256 must come from an independently supplied owner authorization, not a generated test record.
// This verifies binding and completeness, NOT a cryptographic signature or the truth of human decisions.
import {readFileSync,realpathSync} from 'node:fs';
import {relative,isAbsolute} from 'node:path';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {readCandidateScope} from './candidate-policy.mjs';
import {validateFormalAdmission} from './p4b-admission-core.mjs';
import {verifyR2Frozen} from './verify-r2-frozen.mjs';
const git=(...a)=>execFileSync('git',a,{encoding:'utf8'}).trim();
const digest=b=>createHash('sha256').update(b).digest('hex');
const reject=m=>{throw Error(m);};
if(process.env.GITHUB_ACTIONS==='true'||process.env.P4A_EVAL_PROPOSAL==='1'||process.env.TOMM_DISPOSABLE_EVALUATION==='1')reject('Formal qualification cannot run in CI or disposable evaluation');
if(git('status','--porcelain'))reject('Clean committed checkout required');
if(git('rev-parse','--show-toplevel')!==realpathSync(process.cwd()))reject('Run at repository root');
const file=process.env.TOMM_P4B_APPROVAL_FILE,expected=process.env.TOMM_P4B_APPROVAL_SHA256;
if(!file||!expected||!/^[a-f0-9]{64}$/.test(expected))reject('External approval file and independently supplied SHA-256 required');
const loc=realpathSync(file),rel=relative(process.cwd(),loc);
if(!isAbsolute(rel)&&rel!=='..'&&!rel.startsWith('../'))reject('Approval must reside outside the checkout');
const bytes=readFileSync(loc);
if(digest(bytes)!==expected)reject('Approval hash mismatch');
const baseline='af6e7acb92492aa6110e42be168d52fe910831b8';
git('merge-base','--is-ancestor',baseline,'HEAD');
for(const p of ['SSOT.md','package.json','package-lock.json','TOPICS.md','preview','.github/workflows','docs/MECHANISMS_B06_DECISIONS.md'])if(git('rev-parse','HEAD:'+p)!==git('rev-parse',baseline+':'+p))reject('Frozen artifact changed: '+p);
verifyR2Frozen();
const scope=readCandidateScope();
const proposal=JSON.parse(readFileSync('docs/P4B-CANDIDATE-SCOPE-PROPOSAL.json','utf8'));
if(proposal.schema!=='tomm-p4b-candidate-scope-proposal'||proposal.version!==1||proposal.topics.length!==8)reject('Invalid pinned P4B proposal');
git('merge-base','--is-ancestor',proposal.pinnedSourceCommit,'HEAD');
if(git('rev-parse',proposal.pinnedSourceCommit+'^{tree}')!==proposal.pinnedSourceTree)reject('Proposal source tree mismatch');
const normalize=v=>Array.isArray(v)?v.map(normalize):v&&typeof v==='object'?Object.fromEntries(Object.keys(v).sort().map(k=>[k,normalize(v[k])])):v;
const canonical=v=>JSON.stringify(normalize(v));
for(const t of scope.topics){
 const expectedTopic=proposal.topics.find(x=>x.id===t.id);
 if(!expectedTopic||t.commit!==proposal.pinnedSourceCommit)reject('Unpinned candidate topic '+t.id);
 for(const key of ['id','directory','commit','scope','files','browserSpecs','unitSpecs'])if(canonical(t[key])!==canonical(expectedTopic[key]))reject('Candidate composition differs from proposal '+t.id+' '+key);
}
const identity={commit:git('rev-parse','HEAD'),tree:git('rev-parse','HEAD^{tree}'),scopeSha256:digest(readFileSync('config/local-candidate-scope.json')),decisionRegisterBlob:git('rev-parse','HEAD:docs/MECHANISMS_B06_DECISIONS.md')};
const approval=JSON.parse(bytes.toString('utf8'));
const result=validateFormalAdmission(approval,scope,identity);
for(const t of scope.topics){
 git('merge-base','--is-ancestor',t.commit,'HEAD');
 if(git('rev-parse',t.commit+':topics/'+t.directory)!==git('rev-parse','HEAD:topics/'+t.directory))reject('Topic source tree differs from approved source '+t.id);
}
console.log(JSON.stringify({...result,approvalSha256:expected,scopeSha256:identity.scopeSha256,decisionRegisterBlob:identity.decisionRegisterBlob},null,2));

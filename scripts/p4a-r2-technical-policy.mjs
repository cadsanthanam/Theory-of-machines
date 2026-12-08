// Technical test-only source verification. No scope credentials are created or accepted.
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {blobId} from './candidate-policy.mjs';
import {verifyProposal} from './p4b-proposal.mjs';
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
 return verifyProposal(root);
}

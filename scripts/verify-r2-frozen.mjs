// R2 scope-only continuation cannot change any frozen academic/scientific source.
import {execFileSync} from 'node:child_process';
const baseline='af6e7acb92492aa6110e42be168d52fe910831b8';
const dirs=['M02-mobility-mechanisms','M03-four-bar','M04-single-slider-crank-inversions','M05-quick-return-mechanisms','M06-double-slider-inversions','M07-special-linkages','M08-mechanism-synthesis'];
const allowed=new Set(dirs.flatMap(d=>['topics/'+d+'/evidence.ts','topics/'+d+'/tests/p4a-evidence.test.ts']));
// Final WP03 corrects historical import only. Preserve every other M01 blob.
allowed.add('topics/M01-links-joints/evidence.ts');
allowed.add('topics/M01-links-joints/tests/evidence.test.ts');
const added='topics/M02-mobility-mechanisms/tests/p4b-replay.mjs';
export function verifyR2Frozen(root=process.cwd()){
 const git=(...a)=>execFileSync('git',a,{cwd:root,encoding:'utf8'}).trim();
 git('merge-base','--is-ancestor',baseline,'HEAD');
 for(const path of ['SSOT.md','package.json','package-lock.json','TOPICS.md','preview','.github/workflows','docs/MECHANISMS_B06_DECISIONS.md','scripts/verify-p4a-source.mjs','scripts/qualify-p4a.sh','docs/P4A-SOURCE-INVENTORY.json','docs/P4A-CANDIDATE-SCOPE-PROPOSAL.json'])if(git('rev-parse','HEAD:'+path)!==git('rev-parse',baseline+':'+path))throw Error('Frozen artifact changed: '+path);
 const tree=ref=>new Map(execFileSync('git',['ls-tree','-r','-z',ref,'--','topics'],{cwd:root,encoding:'utf8'}).split('\0').filter(Boolean).map(l=>{const [meta,path]=l.split('\t');return [path,meta];}));
 const before=tree(baseline),after=tree('HEAD');
 for(const [path,meta] of before){if(!after.has(path)||(!allowed.has(path)&&after.get(path)!==meta))throw Error('Frozen topic file changed or missing: '+path);}
 for(const path of after.keys())if(!before.has(path)&&path!==added)throw Error('Unexpected topic file: '+path);
 if(!after.has(added))throw Error('Missing versioned R2 replay');
 const svg=[...before.keys()].filter(p=>/^topics\/M0[2-8].*\/assets\/.*\.svg$/.test(p));
 if(svg.length!==188||svg.some(p=>before.get(p)!==after.get(p)))throw Error('Original asset set changed');
 return {baseline,svgCount:svg.length,topicBaselineFiles:before.size};
}

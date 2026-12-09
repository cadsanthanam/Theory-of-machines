import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {checkOriginalSvg,verifyPinnedFile} from './candidate-policy.mjs';
import {TOPIC_IDS} from './p4b-admission-core.mjs';

const proposalPath='docs/P4B-CANDIDATE-SCOPE-PROPOSAL.json';
const inheritedCommit='b3e4d412f5cbfdc3c92954182e4e3794ca956ff5';
export function verifyProposal(root){
  const git=(...args)=>execFileSync('git',args,{cwd:root,encoding:'utf8'}).trim();
  const proposal=JSON.parse(readFileSync(join(root,proposalPath),'utf8'));
  const inherited=JSON.parse(git('show',inheritedCommit+':'+proposalPath));
  assert.equal(proposal.schema,'tomm-p4b-candidate-scope-proposal');
  assert.equal(proposal.version,1);
  assert.deepEqual(proposal.topics.map(t=>t.id),TOPIC_IDS);
  const source=proposal.pinnedSourceCommit;
  assert.match(source,/^[0-9a-f]{40}$/);
  git('merge-base','--is-ancestor',inheritedCommit,source);
  git('merge-base','--is-ancestor',source,'HEAD');
  assert.equal(git('rev-parse',source+'^{tree}'),proposal.pinnedSourceTree);
  git('diff','--exit-code','--quiet',source,'HEAD','--','src','scripts','tests','topics','*.config.*','config/ordinary-test-inventory.json');
  for(const topic of proposal.topics){
    const prior=inherited.topics.find(t=>t.id===topic.id);
    assert.equal(topic.directory,prior.directory);
    assert.equal(topic.scope,prior.scope);
    assert.equal(topic.commit,source);
    assert.equal(topic.topicTree,git('rev-parse',source+':topics/'+topic.directory));
    assert.deepEqual(topic.rightsDecision,prior.rightsDecision);
    const dir='topics/'+topic.directory+'/';
    const listing=new Map(git('ls-tree','-r',source,'--',dir).split('\n').map(line=>{
      const [meta,path]=line.split('\t');
      return [path,meta.split(' ')[2]];
    }));
    const paths=[...listing.keys()];
    const units=paths.filter(p=>p.startsWith(dir+'tests/')&&/\.test\.(?:tsx?|mjs)$/.test(p));
    const browsers=paths.filter(p=>p.startsWith(dir+'tests/')&&!p.startsWith(dir+'tests/e2e/')&&p.endsWith('.spec.ts'));
    const runtime=paths.filter(p=>/\.(?:tsx?|css|svg)$/.test(p)&&!/(?:^|\/)(?:tests|draft|reference|archive)\//.test(p));
    for(const [key,expected] of [['files',runtime],['unitSpecs',units],['browserSpecs',browsers]]){
      assert.deepEqual(topic[key].map(s=>s.path).sort(),expected.sort(),'Incomplete '+key+' for '+topic.id);
      for(const spec of topic[key]){
        assert.equal(spec.blob,listing.get(spec.path));
        const bytes=verifyPinnedFile(root,spec.path,spec.blob);
        if(spec.path.endsWith('.svg'))checkOriginalSvg(bytes);
      }
      if(key!=='files')for(const old of prior[key]){
        const spec=topic[key].find(s=>s.path===old.path);
        assert.ok(spec&&old.titles.every(title=>spec.titles.includes(title)),'Missing inherited titles in '+old.path);
      }
    }
    for(const spec of prior.prerequisiteMandatoryE2eSpecs??[]){
      assert.equal(spec.blob,listing.get(spec.path));
      verifyPinnedFile(root,spec.path,spec.blob);
    }
    assert.deepEqual(topic.prerequisiteMandatoryE2eSpecs,prior.prerequisiteMandatoryE2eSpecs);
  }
  return proposal;
}

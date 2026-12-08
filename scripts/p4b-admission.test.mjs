import {test} from 'node:test';
import assert from 'node:assert/strict';
import {validateFormalAdmission,TOPIC_IDS,DECISION_IDS} from './p4b-admission-core.mjs';
const roles={D1:['owner','curriculum-reviewer'],D2:['owner','rights-reviewer'],D3:['owner','faculty-reviewer','ux-reviewer'],D4:['scientific-owner','independent-faculty'],D5:['owner','independent-faculty'],D6:['coordinator']};
function fixture(){
 const identity={commit:'a'.repeat(40),tree:'b'.repeat(40),scopeSha256:'c'.repeat(64),decisionRegisterBlob:'d'.repeat(40)};
 const topics=TOPIC_IDS.map(id=>({id,commit:'e'.repeat(40),rightsDecision:{status:'cleared-for-local-review',approvedBy:'Example owner',record:id+'-D2-record'}}));
 const approval={schema:'tomm-p4b-approval',version:1,purpose:'local-qualification-only',...identity,topics:topics.map(t=>({id:t.id,sourceCommit:t.commit,decisions:DECISION_IDS.map(id=>({id,status:'accepted-for-local-qualification',date:'2026-12-08',record:t.id+'-'+id+'-record',reviewers:roles[id].map(role=>({role,name:role==='owner'?'Example owner':'Example '+role}))}))})),m01F05Q4:{status:'accepted',record:'M01-F05-Q4-record',approvedBy:'Example coordinator'}};
 return {approval,scope:{topics},identity};
}
test('accepts exact synthetic UNIT TEST fixture only in pure predicate',()=>{const f=fixture();assert.equal(validateFormalAdmission(f.approval,f.scope,f.identity).status,'authorized-local-qualification-only');});
for(const [name,mutate] of [
 ['empty scope',f=>f.scope.topics=[]],['wrong commit',f=>f.identity.commit='f'.repeat(40)],['wrong scope hash',f=>f.identity.scopeSha256='0'.repeat(64)],['wrong tree',f=>f.identity.tree='0'.repeat(40)],['wrong register',f=>f.identity.decisionRegisterBlob='0'.repeat(40)],['missing D5',f=>f.approval.topics[0].decisions.splice(4,1)],['duplicate D2',f=>f.approval.topics[0].decisions[4]=f.approval.topics[0].decisions[1]],['synthetic rights',f=>f.scope.topics[0].rightsDecision.approvedBy='LOCAL-ISOLATED-EVALUATION-HARNESS-ONLY'],['rights record mismatch',f=>f.scope.topics[0].rightsDecision.record='wrong'],['missing role',f=>f.approval.topics[0].decisions[2].reviewers.pop()],['nonindependent reviewer',f=>f.approval.topics[0].decisions[3].reviewers[1].name=f.approval.topics[0].decisions[3].reviewers[0].name],['M01 blocked',f=>f.approval.m01F05Q4.status='pending'],['publication purpose',f=>f.approval.purpose='release'],['wrong source',f=>f.approval.topics[0].sourceCommit='0'.repeat(40)],['duplicate topic',f=>f.approval.topics[1]=f.approval.topics[0]]
])test('rejects '+name,()=>{const f=fixture();mutate(f);assert.throws(()=>validateFormalAdmission(f.approval,f.scope,f.identity));});

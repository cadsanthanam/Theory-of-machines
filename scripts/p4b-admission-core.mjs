// Formal admission is separate from disposable evaluation. No synthetic approval is accepted.
const exact=(v,keys)=>v!==null&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k));
const hash=(v,n)=>typeof v==='string'&&new RegExp('^[a-f0-9]{'+n+'}$').test(v);
const real=v=>typeof v==='string'&&v.trim().length>0&&v.length<=2000&&!/synthetic|disposable|evaluation.harness|placeholder|pending|^test$|^unknown$|^tbd$/i.test(v);
const fail=m=>{throw Error(m);};
const validDate=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v;
const reviewerIdentity=v=>v.trim().replace(/\s+/g,' ').toLowerCase();
export const TOPIC_IDS=['M01','M02','M03','M04','M05','M06','M07','M08'];
export const DECISION_IDS=['D1','D2','D3','D4','D5','D6'];
const roles={
 D1:['owner','curriculum-reviewer'],D2:['owner','rights-reviewer'],
 D3:['owner','faculty-reviewer','ux-reviewer'],D4:['scientific-owner','independent-faculty'],
 D5:['owner','independent-faculty'],D6:['coordinator']
};
const unique=(a)=>new Set(a).size===a.length;
export function validateFormalAdmission(approval,scope,identity){
 if(!exact(approval,['schema','version','purpose','commit','tree','scopeSha256','decisionRegisterBlob','topics','m01F05Q4'])||
 approval.schema!=='tomm-p4b-approval'||approval.version!==1||approval.purpose!=='local-qualification-only'||
 !hash(approval.commit,40)||!hash(approval.tree,40)||!hash(approval.scopeSha256,64)||!hash(approval.decisionRegisterBlob,40)||
 approval.commit!==identity.commit||approval.tree!==identity.tree||approval.scopeSha256!==identity.scopeSha256||approval.decisionRegisterBlob!==identity.decisionRegisterBlob)fail('Approval does not bind exact candidate identity');
 if(!Array.isArray(scope.topics)||scope.topics.length!==8||!TOPIC_IDS.every(id=>scope.topics.some(t=>t.id===id))||!unique(scope.topics.map(t=>t.id)))fail('Exact eight-topic composition required');
 if(!Array.isArray(approval.topics)||approval.topics.length!==8||!unique(approval.topics.map(t=>t.id)))fail('Missing or duplicate topic approvals');
 const checkDecision=(d,id)=>{
  if(!exact(d,['id','status','date','record','reviewers'])||d.id!==id||d.status!=='accepted-for-local-qualification'||!validDate(d.date)||!real(d.record)||!Array.isArray(d.reviewers)||d.reviewers.length!==roles[id].length||!unique(d.reviewers.map(r=>r.role)))fail('Missing or invalid '+id+' decision');
  for(const r of d.reviewers)if(!exact(r,['role','name'])||!roles[id].includes(r.role)||!real(r.name))fail('Invalid reviewer for '+id);
  if((id==='D4'||id==='D5')&&!unique(d.reviewers.map(r=>reviewerIdentity(r.name))))fail('Independent faculty reviewer required for '+id);
 };
 for(const t of scope.topics){
  const p=approval.topics.find(x=>x.id===t.id);
  if(!exact(p,['id','sourceCommit','decisions'])||p.sourceCommit!==t.commit||!Array.isArray(p.decisions)||p.decisions.length!==6||!unique(p.decisions.map(d=>d.id)))fail('Missing exact topic decision set '+t.id);
  for(const id of DECISION_IDS)checkDecision(p.decisions.find(d=>d.id===id),id);
  const d2=p.decisions.find(d=>d.id==='D2');
  if(!t.rightsDecision||t.rightsDecision.status!=='cleared-for-local-review'||!real(t.rightsDecision.approvedBy)||!real(t.rightsDecision.record)||t.rightsDecision.record!==d2.record||!d2.reviewers.some(r=>r.name===t.rightsDecision.approvedBy))fail('Scope rights do not match named D2 record '+t.id);
 }
 const m=approval.m01F05Q4;
 if(!exact(m,['status','record','approvedBy'])||m.status!=='accepted'||!real(m.record)||!real(m.approvedBy))fail('M01 F05/Q4 disposition required');
 return {status:'authorized-local-qualification-only',commit:approval.commit,tree:approval.tree,topics:TOPIC_IDS};
}

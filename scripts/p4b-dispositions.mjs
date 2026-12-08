// A successful exit is not sufficient evidence. Require every mandatory step exactly once.
const common=['env-capture','verify-toolchain','lockfile-hash','npm-ls','npm-audit','locked-install','admission-regression','source-clean',
 ...['production','preview'].flatMap(mode=>['check','vitest-list','vitest','build','verify-dist','playwright-list','e2e','verify-reports','visual-capture'].map(step=>step+'-'+mode)),
 ...['m02','m03','m04','m05','m06','m07','m08'].map(topic=>'numerical-'+topic)];
const technical=['technical-source','technical-unit-discovery','technical-unit','verify-technical-unit','technical-browser-discovery'];
const candidate=['check-candidate','vitest-list-candidate','vitest-candidate','verify-unit-candidate','build-candidate','verify-dist-candidate','playwright-list-candidate','e2e-candidate','verify-reports-candidate','visual-capture-candidate'];
export function expectedSteps(mode,archiveSupplied){
 if(mode!=='all'&&mode!=='technical')throw Error('Unknown qualification mode');
 if(typeof archiveSupplied!=='boolean')throw Error('Missing archive disposition');
 if(mode==='all'&&!archiveSupplied)throw Error('Formal qualification requires original archive');
 const pass=[...common,...(mode==='technical'?technical:['formal-admission','candidate-checkedin-gate',...candidate]),...(archiveSupplied?['r1-evidence-verification']:[])];
 const blocked=mode==='technical'?['formal-admission','candidate-checkedin-gate',...(!archiveSupplied?['r1-evidence-verification']:[])]:[];
 return new Map([...pass.map(id=>[id,'PASS']),...blocked.map(id=>[id,'BLOCKED'])]);
}
export function evaluateLedger(mode,archiveSupplied,rows){
 const expected=expectedSteps(mode,archiveSupplied);
 if(!Array.isArray(rows))throw Error('Missing execution ledger');
 const seen=new Set(),failures=[];
 for(const r of rows){
  if(!r||typeof r!=='object'||!expected.has(r.id)){failures.push('Unexpected step '+String(r?.id));continue;}
  if(seen.has(r.id)){failures.push('Duplicate step '+r.id);continue;}
  seen.add(r.id);
  const status=expected.get(r.id),code=status==='PASS'?0:2;
  if(r.status!==status||r.exitCode!==code)failures.push('Incorrect disposition '+r.id+': '+String(r.status)+' / '+String(r.exitCode));
  if(typeof r.detail!=='string'||!r.detail.trim()||typeof r.timestamp!=='string'||!Number.isFinite(Date.parse(r.timestamp)))failures.push('Incomplete evidence '+r.id);
 }
 for(const id of expected.keys())if(!seen.has(id))failures.push('Missing step '+id);
 return {mode,archiveSupplied,expected:expected.size,recorded:rows.length,status:failures.length?'FAIL':mode==='technical'?'TECHNICAL_PASS_ADMISSION_BLOCKED':'FORMAL_LOCAL_PASS',failures};
}

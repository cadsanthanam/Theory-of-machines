// P3A local-only candidate policy. No eligibility is inferred from draft status.
import {readFileSync,lstatSync,realpathSync} from 'node:fs';
import {resolve,relative,sep} from 'node:path';
import {createHash} from 'node:crypto';
import {TextDecoder} from 'node:util';
import {execFileSync} from 'node:child_process';
export const SCOPE_PATH='config/local-candidate-scope.json';
export const sha256=bytes=>createHash('sha256').update(bytes).digest('hex');
export const blobId=bytes=>createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');
const fail=message=>{throw Error(message);};
const exact=(v,keys)=>v&&Object.getPrototypeOf(v)===Object.prototype&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k));
const hex=v=>typeof v==='string'&&/^[a-f0-9]{40}$/.test(v);
const nonblank=v=>typeof v==='string'&&v.trim().length>0&&v.length<=2000;
const unique=(values,label)=>{if(new Set(values).size!==values.length)fail('Duplicate '+label);};
const cleared=v=>exact(v,['status','approvedBy','record'])&&v.status==='cleared-for-local-review'&&nonblank(v.approvedBy)&&nonblank(v.record);
const safePath=p=>typeof p==='string'&&/^[A-Za-z0-9_.-]+(?:\/[A-Za-z0-9_.-]+)*$/.test(p)&&!p.split('/').some(x=>x==='.'||x==='..');
export function exactOwner(owner,dependency){
  if(dependency.modelId!==undefined)return (owner.ownedModels??[]).some(m=>m.modelId===dependency.modelId&&m.version===dependency.apiVersion);
  return owner.modelApiVersion===dependency.apiVersion;
}
export function assertLocalCandidate(){
  if(process.env.GITHUB_ACTIONS==='true')fail('Candidate build is local only');
  if(process.env.TOMM_PREVIEW_IDS)fail('Preview allowlist is not candidate authority');
}
export function validateScope(raw){
  if(!exact(raw,['schema','version','purpose','topics'])||raw.schema!=='tomm-local-candidate'||raw.version!==2||raw.purpose!=='local-review-only'||!Array.isArray(raw.topics)||raw.topics.length>8)fail('Invalid local candidate scope');
  for(const t of raw.topics){
    const prereqM01=t.id==='M01'&&raw.topics.some(other=>other.id!=='M01');
    if(!exact(t,['id','directory','commit','scope','rightsDecision','files','browserSpecs','unitSpecs'])||!/^M0[1-8]$/.test(t.id)||!safePath(t.directory)||!t.directory.startsWith(t.id+'-')||t.directory.includes('/')||!hex(t.commit)||!nonblank(t.scope)||!cleared(t.rightsDecision)||!Array.isArray(t.files)||!t.files.length||!Array.isArray(t.browserSpecs)||(!prereqM01&&!t.browserSpecs.length)||!Array.isArray(t.unitSpecs)||!t.unitSpecs.length)fail('Invalid or incomplete topic scope');
    const base='topics/'+t.directory+'/';
    for(const f of t.files){
      if(!exact(f,['path','blob'])||!safePath(f.path)||!f.path.startsWith(base)||!hex(f.blob))fail('Invalid scoped file');
      const rel=f.path.slice(base.length);
      if(!/^(?:assets\/[A-Za-z0-9_./-]+\.svg|[A-Za-z0-9_./-]+\.(?:ts|tsx|css))$/.test(rel)||rel.split('/').some(x=>['tests','draft','reference','archive'].includes(x)))fail('Non-runtime scoped file '+f.path);
    }
    unique(t.files.map(f=>f.path),'scoped file');
    if(!t.files.some(f=>f.path===base+'topic.ts'))fail('Manifest not pinned '+t.id);
    for(const spec of t.browserSpecs){
      if(!exact(spec,['path','blob','titles'])||!safePath(spec.path)||!spec.path.startsWith(base+'tests/')||!spec.path.endsWith('.spec.ts')||spec.path.startsWith(base+'tests/e2e/')||!hex(spec.blob)||!Array.isArray(spec.titles)||!spec.titles.length||spec.titles.some(s=>!nonblank(s)))fail('Invalid candidate browser inventory');
      unique(spec.titles,'browser title');
    }
    unique(t.browserSpecs.map(s=>s.path),'browser spec');
    for(const spec of t.unitSpecs){
      if(!exact(spec,['path','blob','titles'])||!safePath(spec.path)||!spec.path.startsWith(base+'tests/')||!/\.test\.(?:ts|tsx|mjs)$/.test(spec.path)||!hex(spec.blob)||!Array.isArray(spec.titles)||!spec.titles.length||spec.titles.some(s=>!nonblank(s)))fail('Invalid candidate unit inventory');
      unique(spec.titles,'unit title');
    }
    unique(t.unitSpecs.map(s=>s.path),'unit spec');
  }
  unique(raw.topics.map(t=>t.id),'candidate topic');
  return raw;
}
export function verifyPinnedFile(root,path,blob){
  if(!safePath(path))fail('Unsafe source path');
  const full=resolve(root,path),base=realpathSync(root);
  if(!full.startsWith(resolve(root)+sep)||!lstatSync(full).isFile()||lstatSync(full).isSymbolicLink()||realpathSync(full)!==resolve(base,path))fail('Unsafe or redirected source '+path);
  const bytes=readFileSync(full);
  if(blobId(bytes)!==blob)fail('Scoped source changed '+path);
  return bytes;
}
// Conservative lexical rejection, in addition to exact byte/rights review.
// Not a general sanitizer. Reject active content and external references;
// source files must be independently reviewed before inclusion.
const ENTITY_RE=/&(amp|lt|gt|quot|apos|#([0-9]{1,7})|#x([0-9a-fA-F]{1,6}));/g;
const M01_MANDATORY_E2E=['topics/M01-links-joints/tests/e2e/learning.spec.ts','topics/M01-links-joints/tests/e2e/notebook.spec.ts','topics/M01-links-joints/tests/e2e/session.spec.ts'];
function checkMarkupContext(s){
  let inTag=false,quote=null;
  for(let i=0;i<s.length;i++){
    const ch=s[i];
    if(quote){
      if(ch===quote)quote=null;
      else if(ch==='<')fail('Unsafe markup in SVG attribute');
      continue;
    }
    if(inTag){
      if(ch==='"'||ch==="'")quote=ch;
      else if(ch==='&')fail('Entity reference forbidden in SVG markup name');
      else if(ch==='>')inTag=false;
    }else if(ch==='<'){
      inTag=true;
    }
  }
  if(inTag||quote)fail('Malformed SVG markup');
}
function decodeSafeEntities(s){
  let out='';
  for(let i=0;i<s.length;i++){
    if(s[i]!=='&'){out+=s[i];continue;}
    ENTITY_RE.lastIndex=i;
    const m=ENTITY_RE.exec(s);
    if(!m||m.index!==i)fail('SVG references, escapes or unreviewed entities forbidden');
    if(m[1]==='amp'||m[1]==='lt'||m[1]==='gt'||m[1]==='quot'||m[1]==='apos'){
      out+=m[0];
    }else{
      const cp=m[2]!==undefined?Number.parseInt(m[2],10):Number.parseInt(m[3],16);
      if(!Number.isInteger(cp)||cp<0x20||(cp>=0x7f&&cp<=0x9f)||(cp>=0xd800&&cp<=0xdfff)||cp===0xfffe||cp===0xffff||cp>0x10ffff||cp===0x22||cp===0x26||cp===0x27||cp===0x3c||cp===0x3e||cp===0x5c){
        fail('Unsafe or disallowed numeric character reference in SVG');
      }
      out+=String.fromCodePoint(cp);
    }
    i=ENTITY_RE.lastIndex-1;
  }
  return out;
}
function checkUnsafeSvgText(s){
  if(!/<svg(?:\s|>)/i.test(s)||!/<\/svg\s*>/i.test(s)||/<!\s*(?:DOCTYPE|ENTITY)|<!\[CDATA\[|<\?(?!xml\s)|<\s*(?:script|foreignObject|iframe|object|embed|image|use|animate\w*|set|audio|video|a)(?:\s|\/?>)|\bon[a-z]+\s*=|@import|javascript\s*:|data\s*:/i.test(s))fail('Unsafe SVG content');
  if(/(?:href|src)\s*=/i.test(s)||/<\s*\/?\s*[A-Za-z0-9_.-]+:/i.test(s)||/\\/.test(s))fail('SVG references, escapes or unreviewed entities forbidden');
  const cssClean=s.replace(/\/\*[\s\S]*?\*\//g,'');
  if(/\bon[a-z]+\s*=|@\s*import|javascript\s*:|data\s*:|(?:href|src)\s*=/i.test(cssClean))fail('Unsafe SVG content');
  for(const text of [s,cssClean]){
    if(/url\s*\(/i.test(text)){
      const stripped=text.replace(/url\s*\(\s*#[A-Za-z0-9_.:-]+\s*\)/gi,'');
      if(/url\s*\(/i.test(stripped))fail('External or unreviewed SVG URL');
    }
  }
}
export function checkOriginalSvg(bytes){
  if(bytes.length>1024*1024)fail('SVG exceeds local asset cap');
  const s=new TextDecoder('utf-8',{fatal:true}).decode(bytes);
  checkMarkupContext(s);
  checkUnsafeSvgText(s);
  const decoded=decodeSafeEntities(s);
  checkUnsafeSvgText(decoded);
  return true;
}
export function readCandidateScope(root=process.cwd()){
  const scope=readPinnedCandidateScope(root);
  execFileSync(process.execPath,['scripts/verify-p4b-admission.mjs'],{cwd:root,stdio:'pipe'});
  return scope;
}
export function readPinnedCandidateScope(root=process.cwd()){
  assertLocalCandidate();
  const raw=validateScope(JSON.parse(readFileSync(resolve(root,SCOPE_PATH),'utf8')));
  if(!raw.topics.length)fail('Local candidate scope is empty; coordinator approval and exact composition required');
  for(const t of raw.topics){
    const listing=execFileSync('git',['ls-tree','-r','-z',t.commit,'--','topics/'+t.directory],{cwd:root,encoding:'utf8'});
    const pinned=new Map(listing.split('\0').filter(Boolean).map(line=>{const [meta,path]=line.split('\t');return [path,meta.split(' ')[2]];}));
    const unitPaths=[...pinned.keys()].filter(p=>p.startsWith('topics/'+t.directory+'/tests/')&&/\.test\.(?:ts|tsx|mjs)$/.test(p));
    if(unitPaths.length!==t.unitSpecs.length||unitPaths.some(p=>!t.unitSpecs.some(s=>s.path===p)))fail('Incomplete candidate unit inventory '+t.id);
    for(const f of [...t.files,...t.browserSpecs,...t.unitSpecs])if(pinned.get(f.path)!==f.blob)fail('Source commit does not own pinned bytes '+f.path);
    for(const f of t.files){const bytes=verifyPinnedFile(root,f.path,f.blob);if(f.path.endsWith('.svg'))checkOriginalSvg(bytes);}
    for(const f of [...t.browserSpecs,...t.unitSpecs])verifyPinnedFile(root,f.path,f.blob);
    if(t.id==='M01'&&!t.browserSpecs.length){
      for(const p of M01_MANDATORY_E2E){const b=pinned.get(p);if(!b)fail('Missing mandatory M01 browser spec '+p);verifyPinnedFile(root,p,b);}
    }
  }
  return raw;
}
export function assertCandidateSelection(scope,manifests){
  validateScope(scope);
  if(!scope.topics.length)fail('Empty candidate scope');
  return scope.topics.map(t=>{
    const found=manifests.find(m=>m.metadata.id===t.id&&m.directory===t.directory);
    if(!found||found.metadata.status!=='draft')fail('Candidate scope requires exact draft manifest '+t.id);
    return found;
  });
}
export function candidateAssetHashes(scope,root=process.cwd()){
  return new Set(scope.topics.flatMap(t=>t.files.filter(f=>f.path.endsWith('.svg')).map(f=>sha256(verifyPinnedFile(root,f.path,f.blob)))));
}
export function assertTopicModule(scope,root,id){
  const file=id.replace(/^\0/,'').split('?')[0];
  const base=resolve(root)+sep;
  if(!file||!file.startsWith(base))return;
  const path=relative(root,file).split(sep).join('/');
  if(!path.startsWith('topics/')){
    if(path==='index.html'||path.startsWith('src/')||path.startsWith('node_modules/'))return;
    fail('Non-runtime repository module in candidate '+path);
  }
  const entry=scope.topics.flatMap(t=>t.files).find(f=>f.path===path);
  if(!entry)fail('Unscoped topic module in candidate '+path);
  verifyPinnedFile(root,path,entry.blob);
}

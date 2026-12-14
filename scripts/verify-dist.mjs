import { readdirSync, readFileSync, mkdirSync, writeFileSync, copyFileSync } from 'node:fs';
import { resolve, relative, sep } from 'node:path';
import { createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import { execFileSync } from 'node:child_process';
import { writeThirdPartyNotices } from './third-party-notices.mjs';
import { readCandidateScope, candidateAssetHashes, SCOPE_PATH } from './candidate-policy.mjs';
const mode=process.env.TOMM_BUILD_MODE??'production';
if(mode!=='candidate'){await import('./verify-baseline-dist.mjs');}else{
const scope=mode==='candidate'?readCandidateScope():null;
const root=resolve(scope?'dist-candidate':'dist'),sha=b=>createHash('sha256').update(b).digest('hex');
const scopeSha256=scope?sha(readFileSync(SCOPE_PATH)):undefined;
const allowedAssets=scope?candidateAssetHashes(scope):null;
const info=JSON.parse(readFileSync(resolve(root,'build-info.json'),'utf8'));
const commit=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
const lockSha256=sha(readFileSync('package-lock.json')),catalogueSha256=sha(readFileSync('TOPICS.md'));
const registry=readFileSync('src/topic-registry.ts','utf8'),registrySha256=sha(registry);
if(!['production','preview','candidate'].includes(mode)||info.mode!==mode||info.commit!==commit||info.lockSha256!==lockSha256||info.catalogueSha256!==catalogueSha256||info.buildId!==sha(JSON.stringify({commit,lockSha256,catalogueSha256,registrySha256,mode,...(scope?{scopeSha256}:{})})))throw new Error('Invalid build identity');
if(scope){
  if(execFileSync('git',['status','--porcelain'],{encoding:'utf8'}).trim())throw Error('Candidate verification requires a clean committed worktree.');
  if(info.scopeSha256!==scopeSha256||JSON.stringify(info.candidateTopics)!==JSON.stringify(scope.topics.map(t=>({id:t.id,scope:t.scope}))))throw Error('Candidate identity mismatch');
  const paths=[...registry.matchAll(/import\("\.\.\/topics\/([^"/]+)\/topic"\)/g)].map(m=>m[1]).sort();
  if(JSON.stringify(paths)!==JSON.stringify(scope.topics.map(t=>t.directory).sort()))throw Error('Candidate registry scope mismatch');
} else if(info.scopeSha256!==undefined||info.candidateTopics!==undefined)throw Error('Candidate metadata in baseline artifact');
if(mode==='production'&&registry.includes('load: () => import('))throw new Error('Production must exclude the draft lesson');
if(mode==='preview'&&!registry.includes('M01-links-joints/topic'))throw new Error('Missing authorized first-topic review');
writeThirdPartyNotices(resolve(root,'third-party-notices.txt'));
writeFileSync(resolve(root,'robots.txt'),'User-agent: *\nDisallow: /\n');
const legacy={'index.html':'fbc65bfb84c42061442aae4863b4b85ed31910f4','style.css':'d82192e5dab4f6fc1549a4c42aeac1f225e81c89','app.js':'a1cb4a76d46499ca4d487d258ef6a71c038772f9'};
if(mode==='preview'){
  const destination=resolve(root,'review/m03');
  mkdirSync(destination,{recursive:true});
  for(const [name,expected] of Object.entries(legacy)){
    const source=resolve('preview',name),bytes=readFileSync(source);
    const blob=createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');
    if(blob!==expected)throw new Error('Frozen M03 preview mismatch '+name);
    copyFileSync(source,resolve(destination,name));
    if(sha(readFileSync(resolve(destination,name)))!==sha(bytes))throw new Error('Legacy copy mismatch '+name);
  }
  writeFileSync(resolve(root,'.nojekyll'),'');
}
const files=[];
function walk(dir){
  for(const e of readdirSync(dir,{withFileTypes:true})){
    const p=resolve(dir,e.name);
    if(e.isSymbolicLink())throw new Error('Symlink in build');
    if(e.isDirectory()){walk(p);continue;}
    const name=relative(root,p).split(sep).join('/');
    const common=/^(?:index\.html|build-info\.json|robots\.txt|third-party-notices\.txt|assets\/[A-Za-z0-9_.-]+\.(?:js|css|woff2))$/.test(name);
    const review=mode==='preview'&&(name==='.nojekyll'||Object.keys(legacy).some(x=>name==='review/m03/'+x));
    const candidate=scope&&(/^(?:assets\/(?:[A-Za-z0-9_.-]+\.svg|KaTeX_[A-Za-z0-9_.-]+\.(?:woff|ttf))|\.vite\/manifest\.json)$/.test(name));
    if(!common&&!review&&!candidate)throw new Error('Unexpected W2 build artifact '+name);
    const bytes=readFileSync(p);
    if(name.endsWith('.svg')&&(!allowedAssets||!allowedAssets.has(sha(bytes))))throw Error('Unapproved emitted SVG '+name);
    files.push({path:name,sha256:sha(bytes),bytes:bytes.length,gzipBytes:gzipSync(bytes).length});
  }
}
walk(root);files.sort((a,b)=>a.path.localeCompare(b.path,'en'));
const html=readFileSync(resolve(root,'index.html'),'utf8');
const refs=[...html.matchAll(/(?:src|href)="([^"]+)"/g)].map(m=>m[1]);
if(!refs.length||refs.some(x=>!x.startsWith('./assets/')||!files.some(f=>f.path===x.slice(2))))throw new Error('Invalid relative build asset references');
// Baseline guard unchanged. Candidate uses the static entry closure, not lazy topic chunks.
let homeFiles=files.filter(f=>f.path.startsWith('assets/')&&/\.(js|css)$/.test(f.path));
if(scope){
  const manifest=JSON.parse(readFileSync(resolve(root,'.vite/manifest.json'),'utf8'));
  const names=new Set(),visited=new Set();
  const visit=key=>{if(visited.has(key))return;visited.add(key);const m=manifest[key];if(!m)throw Error('Missing manifest dependency '+key);for(const name of [m.file,...(m.css??[])]){if(!files.some(f=>f.path===name))throw Error('Missing entry asset '+name);names.add(name);}for(const dep of m.imports??[])visit(dep);};
  const entries=Object.keys(manifest).filter(k=>manifest[k].isEntry);if(entries.length!==1)throw Error('Unexpected candidate entry count');visit(entries[0]);
  homeFiles=files.filter(f=>names.has(f.path)&&/\.(js|css)$/.test(f.path));
}
const gzipJsCss=homeFiles.reduce((n,f)=>n+f.gzipBytes,0);
if(gzipJsCss>250*1024)throw new Error('Home JS/CSS budget exceeded');
const reviewCount=files.filter(f=>f.path.startsWith('review/')).length;
if(reviewCount!==(mode==='preview'?3:0))throw new Error('Preview isolation mismatch');
const evidence=scope?'candidate-evidence':'w1-evidence';
mkdirSync(evidence,{recursive:true});
writeFileSync(evidence+'/dist-manifest.json',JSON.stringify({scope:scope?'Local candidate only; never promote':'Course scaffold and authorized first-topic preview; no production release',info,gzipJsCss,reviewCount,files},null,2)+'\n');
console.log('Build verified',JSON.stringify({commit,buildId:info.buildId,mode,files:files.length,gzipJsCss,reviewCount}));

}

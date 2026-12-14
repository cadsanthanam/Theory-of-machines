import { readdirSync, readFileSync, mkdirSync, writeFileSync, copyFileSync, unlinkSync } from 'node:fs';
import { resolve, relative, sep } from 'node:path';
import { createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import { execFileSync } from 'node:child_process';
import { writeThirdPartyNotices } from './third-party-notices.mjs';
const root=resolve('dist'),sha=b=>createHash('sha256').update(b).digest('hex');
const info=JSON.parse(readFileSync(resolve(root,'build-info.json'),'utf8'));
const commit=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
const lockSha256=sha(readFileSync('package-lock.json')),catalogueSha256=sha(readFileSync('TOPICS.md'));
const registry=readFileSync('src/topic-registry.ts','utf8'),registrySha256=sha(registry);
const mode=process.env.TOMM_BUILD_MODE??'production';
if(!['production','preview'].includes(mode)||info.mode!==mode||info.commit!==commit||info.lockSha256!==lockSha256||info.catalogueSha256!==catalogueSha256||info.buildId!==sha(JSON.stringify({commit,lockSha256,catalogueSha256,registrySha256,mode})))throw new Error('Invalid build identity');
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
// Vite's actual graph is evidence, not a public runtime artifact.
const graphFile=resolve(root,'.vite/manifest.json'),graph=JSON.parse(readFileSync(graphFile,'utf8'));
mkdirSync('w1-evidence',{recursive:true});
writeFileSync('w1-evidence/build-import-graph.json',JSON.stringify(graph,null,2)+'\n');
unlinkSync(graphFile);
const files=[];
function walk(dir){
  for(const e of readdirSync(dir,{withFileTypes:true})){
    const p=resolve(dir,e.name);
    if(e.isSymbolicLink())throw new Error('Symlink in build');
    if(e.isDirectory()){walk(p);continue;}
    const name=relative(root,p).split(sep).join('/');
    const common=/^(?:index\.html|build-info\.json|robots\.txt|third-party-notices\.txt|assets\/[A-Za-z0-9_.-]+\.(?:js|css|woff2))$/.test(name);
    const review=mode==='preview'&&(name==='.nojekyll'||Object.keys(legacy).some(x=>name==='review/m03/'+x));
    if(!common&&!review)throw new Error('Unexpected W2 build artifact '+name);
    const bytes=readFileSync(p);
    files.push({path:name,sha256:sha(bytes),bytes:bytes.length,gzipBytes:gzipSync(bytes).length});
  }
}
walk(root);files.sort((a,b)=>a.path.localeCompare(b.path,'en'));
const html=readFileSync(resolve(root,'index.html'),'utf8');
const refs=[...html.matchAll(/(?:src|href)="([^"]+)"/g)].map(m=>m[1]);
if(!refs.length||refs.some(x=>!x.startsWith('./assets/')||!files.some(f=>f.path===x.slice(2))))throw new Error('Invalid relative build asset references');
const homeKeys=new Set(),coreKeys=new Set(),threeKeys=new Set();
const rootKeys=Object.keys(graph).filter(k=>graph[k].isEntry);
if(rootKeys.length!==1||rootKeys[0]!=='index.html')throw Error('Unexpected Vite entry');
const rendererKeys=Object.keys(graph).filter(k=>k.endsWith('/Joint3D.tsx'));
if(rendererKeys.length!==(mode==='preview'?1:0))throw Error('Draft 3D isolation or lazy entry mismatch');
const rendererKey=rendererKeys[0];
function closure(key,set,dynamic=false,excluded){
 if(key===excluded||set.has(key))return;
 const chunk=graph[key];if(!chunk)throw Error('Missing graph import '+key);
 set.add(key);
 for(const next of chunk.imports??[])closure(next,set,dynamic,excluded);
 if(dynamic)for(const next of chunk.dynamicImports??[])closure(next,set,true,excluded);
}
closure(rootKeys[0],homeKeys);
closure(rootKeys[0],coreKeys,true,rendererKey);
if(rendererKey){
 if(homeKeys.has(rendererKey)||![...coreKeys].some(k=>(graph[k].dynamicImports??[]).includes(rendererKey)))throw Error('3D not exclusively lazy');
 closure(rendererKey,threeKeys);
}
const assetsFor=keys=>new Set([...keys].flatMap(k=>[graph[k].file,...(graph[k].css??[]),...(graph[k].assets??[])]));
const homeAssets=assetsFor(homeKeys),coreAssets=assetsFor(coreKeys),threeAssets=assetsFor(threeKeys);
const emittedAssets=files.filter(f=>f.path.startsWith('assets/'));
for(const asset of [...homeAssets,...coreAssets,...threeAssets])if(!emittedAssets.some(f=>f.path===asset))throw Error('Missing graph asset '+asset);
// Any unclassified asset remains charged to core, never silently excluded.
const exclusive3D=new Set([...threeAssets].filter(x=>!coreAssets.has(x)&&!homeAssets.has(x)));
if(rendererKey&&exclusive3D.size===0)throw Error('Missing separate 3D transfer');
const gzipJsCss=emittedAssets.filter(f=>homeAssets.has(f.path)&&/\.(js|css)$/.test(f.path)).reduce((n,f)=>n+f.gzipBytes,0);
const coreGzip=emittedAssets.filter(f=>!exclusive3D.has(f.path)).reduce((n,f)=>n+f.gzipBytes,0);
const extra3DGzip=emittedAssets.filter(f=>exclusive3D.has(f.path)).reduce((n,f)=>n+f.gzipBytes,0);
if(gzipJsCss>250*1024)throw new Error('Home JS/CSS budget exceeded');
if(coreGzip>1.5*1024*1024)throw Error('Core lesson transfer budget exceeded');
if(extra3DGzip>2*1024*1024)throw Error('Additional 3D transfer budget exceeded');
const reviewCount=files.filter(f=>f.path.startsWith('review/')).length;
if(reviewCount!==(mode==='preview'?3:0))throw new Error('Preview isolation mismatch');
mkdirSync('w1-evidence',{recursive:true});
writeFileSync('w1-evidence/dist-manifest.json',JSON.stringify({scope:'Course scaffold and authorized first-topic preview; no production release',info,gzipJsCss,coreGzip,extra3DGzip,homeAssets:[...homeAssets],exclusive3D:[...exclusive3D],reviewCount,files},null,2)+'\n');
console.log('Build verified',JSON.stringify({commit,buildId:info.buildId,mode,files:files.length,gzipJsCss,coreGzip,extra3DGzip,homeAssets:[...homeAssets],exclusive3D:[...exclusive3D],reviewCount}));

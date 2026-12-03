import { readdirSync, readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { resolve, relative, sep } from 'node:path';
import { createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import { execFileSync } from 'node:child_process';
const root=resolve('dist'),sha=b=>createHash('sha256').update(b).digest('hex');
const files=[];
function walk(dir){
  for(const e of readdirSync(dir,{withFileTypes:true})){
    const p=resolve(dir,e.name);
    if(e.isSymbolicLink())throw new Error('Symlink in build');
    if(e.isDirectory()){walk(p);continue;}
    const name=relative(root,p).split(sep).join('/');
    if(!/^(?:index\.html|build-info\.json|assets\/[A-Za-z0-9_.-]+\.(?:js|css))$/.test(name))throw new Error('Unexpected W1 build artifact '+name);
    const bytes=readFileSync(p);
    files.push({path:name,sha256:sha(bytes),bytes:bytes.length,gzipBytes:gzipSync(bytes).length});
  }
}
walk(root);files.sort((a,b)=>a.path.localeCompare(b.path,'en'));
const info=JSON.parse(readFileSync(resolve(root,'build-info.json'),'utf8'));
const commit=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
if(info.commit!==commit||info.lockSha256!==sha(readFileSync('package-lock.json'))||info.catalogueSha256!==sha(readFileSync('TOPICS.md'))||!/^[a-f0-9]{64}$/.test(info.buildId))throw new Error('Invalid build identity');
const html=readFileSync(resolve(root,'index.html'),'utf8');
const refs=[...html.matchAll(/(?:src|href)="([^"]+)"/g)].map(m=>m[1]);
if(!refs.length||refs.some(x=>!x.startsWith('./assets/')||!files.some(f=>f.path===x.slice(2))))throw new Error('Invalid relative build asset references');
const gzipJsCss=files.filter(f=>/\.(js|css)$/.test(f.path)).reduce((n,f)=>n+f.gzipBytes,0);
if(gzipJsCss>250*1024)throw new Error('W1 home JS/CSS budget exceeded');
mkdirSync('w1-evidence',{recursive:true});
writeFileSync('w1-evidence/dist-manifest.json',JSON.stringify({scope:'W1 bootstrap build, not released',info,gzipJsCss,files},null,2)+'\n');
console.log('Build verified',JSON.stringify({commit,buildId:info.buildId,files:files.length,gzipJsCss}));

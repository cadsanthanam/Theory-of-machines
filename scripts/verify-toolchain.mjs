import { readFileSync,writeFileSync,mkdirSync,mkdtempSync,rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
const sha=b=>createHash('sha256').update(b).digest('hex');
const packageBytes=readFileSync('package.json'),lockBytes=readFileSync('package-lock.json');
const p=JSON.parse(packageBytes),l=JSON.parse(lockBytes);
const npm=execFileSync('npm',['--version'],{encoding:'utf8'}).trim();
if(process.versions.node!==p.engines.node||npm!==p.engines.npm||p.packageManager!=='npm@'+npm||l.lockfileVersion!==3)throw new Error('Toolchain mismatch');
for(const [name,version] of Object.entries({...p.dependencies,...p.devDependencies})){
  if(!/^\d+\.\d+\.\d+$/.test(version)||l.packages['node_modules/'+name]?.version!==version)throw new Error('Unpinned direct dependency '+name);
}
const licences=[];
const parentPath='node_modules/@tailwindcss/oxide-wasm32-wasi';
const parent=l.packages[parentPath];
const prefix=parentPath+'/node_modules/';
const bundled=Object.entries(l.packages).filter(([path,entry])=>path.startsWith(prefix)&&entry.inBundle===true);
if(bundled.length){
  if(!parent?.resolved?.startsWith('https://registry.npmjs.org/')||!parent.integrity?.startsWith('sha512-')||!parent.dev||!parent.optional)throw Error('Unverified optional Tailwind WASM parent');
  const tmp=mkdtempSync(join(tmpdir(),'tomm-bundled-'));
  try{
    const [packed]=JSON.parse(execFileSync('npm',['pack',parent.resolved,'--ignore-scripts','--json','--pack-destination',tmp],{encoding:'utf8'}));
    const archive=join(tmp,packed.filename);
    if('sha512-'+createHash('sha512').update(readFileSync(archive)).digest('base64')!==parent.integrity)throw Error('Bundled parent archive checksum mismatch');
    for(const [path,entry] of bundled){
      const name=path.slice(prefix.length);
      if(!parent.bundleDependencies?.includes(name)||!entry.dev||!entry.optional||entry.resolved||entry.integrity)throw Error('Unexpected bundled dependency '+path);
      const metadata=JSON.parse(execFileSync('tar',['-xOf',archive,'package/node_modules/'+name+'/package.json'],{encoding:'utf8'}));
      if(metadata.name!==name||metadata.version!==entry.version||metadata.license!==entry.license)throw Error('Bundled metadata mismatch '+path);
    }
    console.log('Verified optional Tailwind WASM tarball and '+bundled.length+' bundled package identities');
  }finally{rmSync(tmp,{recursive:true,force:true});}
}
const bundledPaths=new Set(bundled.map(([path])=>path));
for(const [path,entry] of Object.entries(l.packages)){
  if(!path)continue;
  if(!bundledPaths.has(path)&&(!entry.resolved?.startsWith('https://registry.npmjs.org/')||!entry.integrity?.startsWith('sha512-')))throw new Error('Unverified registry origin/integrity '+path);
  licences.push({path,version:entry.version,license:entry.license??null,dev:!!entry.dev,optional:!!entry.optional});
}
mkdirSync('w1-evidence',{recursive:true});
const report={node:process.versions.node,npm,packageSha256:sha(packageBytes),lockSha256:sha(lockBytes),directCount:Object.keys({...p.dependencies,...p.devDependencies}).length,lockEntries:Object.keys(l.packages).length,licences};
writeFileSync('w1-evidence/toolchain.json',JSON.stringify(report,null,2)+'\n');
console.log('Exact toolchain',JSON.stringify({...report,licences:undefined}));

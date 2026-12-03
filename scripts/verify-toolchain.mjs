import { readFileSync,writeFileSync,mkdirSync } from 'node:fs';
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
for(const [path,entry] of Object.entries(l.packages)){
  if(!path)continue;
  if(!entry.resolved?.startsWith('https://registry.npmjs.org/')||!entry.integrity?.startsWith('sha512-'))throw new Error('Unverified registry origin/integrity '+path);
  licences.push({path,version:entry.version,license:entry.license??null,dev:!!entry.dev,optional:!!entry.optional});
}
mkdirSync('w1-evidence',{recursive:true});
const report={node:process.versions.node,npm,packageSha256:sha(packageBytes),lockSha256:sha(lockBytes),directCount:Object.keys({...p.dependencies,...p.devDependencies}).length,lockEntries:Object.keys(l.packages).length,licences};
writeFileSync('w1-evidence/toolchain.json',JSON.stringify(report,null,2)+'\n');
console.log('Exact toolchain',JSON.stringify({...report,licences:undefined}));

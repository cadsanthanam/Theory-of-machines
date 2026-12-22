import { readFileSync,writeFileSync,mkdirSync,mkdtempSync,rmSync,existsSync,realpathSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join,dirname } from 'node:path';
import { createHash } from 'node:crypto';
import { gunzipSync } from 'node:zlib';
import { execFileSync } from 'node:child_process';
// The npm checked is the one a plain "npm ci" would run, asked directly. On Windows that is "npm" typed at a
// command prompt: run it through cmd.exe, so the npm.cmd shim (or a Volta-style shim) makes its own choice, such as
// npm.cmd switching to the npm under the global prefix after "npm i -g npm@x". execFileSync cannot start npm.cmd
// without a shell. On Unix it is the npm on PATH, run directly.
const windows=process.platform==='win32';
const cmdArg=arg=>{
  if(/["%!^\r\n]/.test(arg))throw Error('Argument unsafe to pass through cmd.exe: '+JSON.stringify(arg));
  return '"'+arg+'"';
};
const runNpm=(args,options)=>windows
  ?execFileSync(process.env.ComSpec||'cmd.exe',['/d','/s','/c','"npm '+args.map(cmdArg).join(' ')+'"'],{...options,windowsVerbatimArguments:true})
  :execFileSync('npm',args,options);
// The npm installed beside this Node (Windows layout, then Unix layout), for the report when it is not the one that runs.
const besideCli=[join(dirname(process.execPath),'node_modules','npm','bin','npm-cli.js'),join(dirname(process.execPath),'..','lib','node_modules','npm','bin','npm-cli.js')].find(path=>existsSync(path));
const besideVersion=besideCli?execFileSync(process.execPath,[besideCli,'--version'],{encoding:'utf8'}).trim():undefined;
// Read one file from a gzipped tar archive (npm pack output) without an external tar, whose Windows
// builds differ (Git's GNU tar reads "C:" in a path as a remote host). Handles ustar prefixes and pax paths;
// refuses GNU long-name entries and a path that occurs more than once, as tar -xO would not give one answer.
// Entry names are compared after normalising: package/x, ./package/x and package//x are the same entry.
const tarName=name=>name.replace(/\/{2,}/g,'/').replace(/^(?:\.\/)+/,'');
function readTarEntry(archive,wanted){
  wanted=tarName(wanted);
  const tar=gunzipSync(readFileSync(archive));
  const found=[];
  let paxPath;
  for(let at=0;at+512<=tar.length;){
    const header=tar.subarray(at,at+512);
    if(header.every(b=>b===0))break;
    const text=(from,length)=>header.subarray(from,from+length).toString('utf8').replace(/\0.*$/s,'');
    const size=parseInt(text(124,12).trim()||'0',8),type=text(156,1),body=tar.subarray(at+512,at+512+size);
    if(!Number.isFinite(size)||at+512+size>tar.length)throw Error('Malformed tar header at byte '+at+' in '+archive);
    if(type==='L'||type==='K')throw Error('Unsupported GNU long-name tar entry at byte '+at+' in '+archive);
    if(type==='x'){paxPath=/(?:^|\n)\d+ path=([^\n]*)\n/.exec(body.toString('utf8'))?.[1];}
    else if(type!=='g'){
      const prefix=text(345,155),name=tarName(paxPath??(prefix?prefix+'/':'')+text(0,100));
      paxPath=undefined;
      if(name===wanted){
        if(type!=='0'&&type!=='')throw Error(wanted+' is not a regular file in '+archive);
        found.push(body);
      }
    }
    at+=512+Math.ceil(size/512)*512;
  }
  if(found.length>1)throw Error(wanted+' occurs '+found.length+' times in '+archive);
  if(!found.length)throw Error('Missing '+wanted+' in '+archive);
  return found[0];
}
const sha=b=>createHash('sha256').update(b).digest('hex');
const packageBytes=readFileSync('package.json'),lockBytes=readFileSync('package-lock.json');
const p=JSON.parse(packageBytes),l=JSON.parse(lockBytes);
const npm=runNpm(['--version'],{encoding:'utf8'}).trim();
const npmBesideNode=besideCli&&besideVersion!==npm?{path:realpathSync(besideCli),version:besideVersion}:undefined;
if(npmBesideNode)console.warn('The npm that runs ("npm --version" gives '+npm+') is not the npm beside this Node ('+npmBesideNode.path+', '+npmBesideNode.version+'); checking the one that runs, which npm ci uses');
if(process.versions.node!==p.engines.node||npm!==p.engines.npm||p.packageManager!=='npm@'+npm||l.lockfileVersion!==3)throw new Error('Toolchain mismatch: node '+process.versions.node+', npm '+npm+(npmBesideNode?' (beside Node: '+npmBesideNode.version+')':''));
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
    const [packed]=JSON.parse(runNpm(['pack',parent.resolved,'--ignore-scripts','--json','--pack-destination',tmp],{encoding:'utf8'}));
    const archive=join(tmp,packed.filename);
    if('sha512-'+createHash('sha512').update(readFileSync(archive)).digest('base64')!==parent.integrity)throw Error('Bundled parent archive checksum mismatch');
    for(const [path,entry] of bundled){
      const name=path.slice(prefix.length);
      if(!parent.bundleDependencies?.includes(name)||!entry.dev||!entry.optional||entry.resolved||entry.integrity)throw Error('Unexpected bundled dependency '+path);
      const metadata=JSON.parse(readTarEntry(archive,'package/node_modules/'+name+'/package.json').toString('utf8'));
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
const report={node:process.versions.node,npm,npmRunAs:windows?'cmd.exe npm':'npm on PATH',...(npmBesideNode?{npmBesideNode}:{}),packageSha256:sha(packageBytes),lockSha256:sha(lockBytes),directCount:Object.keys({...p.dependencies,...p.devDependencies}).length,lockEntries:Object.keys(l.packages).length,licences};
writeFileSync('w1-evidence/toolchain.json',JSON.stringify(report,null,2)+'\n');
console.log('Exact toolchain',JSON.stringify({...report,licences:undefined}));

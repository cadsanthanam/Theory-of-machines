import { execFileSync } from 'node:child_process';
import { writeFileSync, readFileSync, existsSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
if (existsSync('package-lock.json') || existsSync('package.json')) throw new Error('Refusing to regenerate an existing lock');
const npm=(args)=>execFileSync('npm',args,{encoding:'utf8',maxBuffer:32*1024*1024}).trim();
const node=readFileSync('.node-version','utf8').trim();
if(process.versions.node!==node) throw new Error('Incorrect Node version');
const npmVersion=npm(['--version']);
const runtime=['react@19','react-dom@19','react-router-dom@7','zod@4','katex@0.16'];
const dev=['typescript@5.9','vite@7','@vitejs/plugin-react@5','vitest@4','@types/node@24','@types/react@19','@types/react-dom@19','@types/katex@0.16','@playwright/test@1','@axe-core/playwright@4','@testing-library/react@16','@testing-library/dom@10','fast-check@4','jsdom@27','eslint@10','@eslint/js@10','typescript-eslint@8','prettier@3'];
mkdirSync('w1-evidence',{recursive:true});
const metadata={};
function resolve(list){
  const result={};
  for(const selector of list){
    const name=selector.slice(0,selector.lastIndexOf('@'));
    const versions=JSON.parse(npm(['view',selector,'version','--json']));
    const version=Array.isArray(versions)?versions.at(-1):versions;
    if(typeof version!=='string'||!/^\d+\.\d+\.\d+$/.test(version))throw new Error('No exact stable version '+selector);
    const raw=JSON.parse(npm(['view',name+'@'+version,'version','engines','peerDependencies','license','deprecated','--json']));
    if(raw.version!==version||!raw.license||raw.deprecated)throw new Error('Invalid metadata '+selector+': '+JSON.stringify(raw));
    metadata[name]=raw;result[name]=version;
    writeFileSync('w1-evidence/direct-metadata.json',JSON.stringify({node,npm:npmVersion,metadata},null,2)+'\n');
  }
  return result;
}
const pkg={name:'tomm-virtual-lab',version:'0.1.0-w1',private:true,type:'module',packageManager:'npm@'+npmVersion,engines:{node,npm:npmVersion},scripts:{dev:'vite',preview:'vite preview',generate:'node scripts/generate-catalogue.mjs',check:'npm run generate && eslint . && tsc --noEmit',test:'vitest run', 'test:e2e':'playwright test',build:'npm run generate && vite build && node scripts/verify-dist.mjs'},dependencies:resolve(runtime),devDependencies:resolve(dev)};
writeFileSync('package.json',JSON.stringify(pkg,null,2)+'\n');
mkdirSync('w1-evidence',{recursive:true});
writeFileSync('w1-evidence/direct-metadata.json',JSON.stringify({node,npm:npmVersion,metadata},null,2)+'\n');
console.log('Resolved direct dependencies',JSON.stringify({...pkg.dependencies,...pkg.devDependencies}));
npm(['install','--package-lock-only','--ignore-scripts','--no-audit','--no-fund']);
const lock=readFileSync('package-lock.json');
console.log('Lock SHA256 '+createHash('sha256').update(lock).digest('hex'));

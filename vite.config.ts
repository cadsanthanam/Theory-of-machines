import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import type { BuildInfo } from './src/app/build-info';
import { readCandidateScope, candidateAssetHashes, assertTopicModule, SCOPE_PATH } from './scripts/candidate-policy.mjs';
const sha=(value:Uint8Array|string)=>createHash('sha256').update(value).digest('hex');
const commit=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
if(!/^[0-9a-f]{40}$/.test(commit)||(process.env.GITHUB_SHA&&process.env.GITHUB_SHA!==commit))throw new Error('Build commit mismatch');
const mode=process.env.TOMM_BUILD_MODE??'production';
if(mode!=='production'&&mode!=='preview'&&mode!=='candidate')throw new Error('Invalid build mode');
const scope=mode==='candidate'?readCandidateScope():null;
if(scope){
  if(execFileSync('git',['status','--porcelain'],{encoding:'utf8'}).trim())throw Error('Candidate build requires a clean committed worktree.');
  const before=readFileSync('src/topic-registry.ts','utf8');
  execFileSync('node',['scripts/generate-catalogue.mjs'],{stdio:'pipe'});
  if(before!==readFileSync('src/topic-registry.ts','utf8'))throw Error('Stale candidate registry; regenerate and rebuild.');
}
const scopeSha256=scope?sha(readFileSync(SCOPE_PATH)):undefined;
const allowedAssets=scope?candidateAssetHashes(scope):null;
const lockSha256=sha(readFileSync('package-lock.json'));
const catalogueSha256=sha(readFileSync('TOPICS.md'));
const registrySha256=sha(readFileSync('src/topic-registry.ts'));
const buildId=sha(JSON.stringify({commit,lockSha256,catalogueSha256,registrySha256,mode,...(scope?{scopeSha256}:{})}));
const info:BuildInfo={commit,buildId,lockSha256,catalogueSha256,mode,...(scope&&scopeSha256?{scopeSha256,candidateTopics:scope.topics.map(t=>({id:t.id,scope:t.scope}))}:{})};
export default defineConfig(({command})=>{
  if(scope&&command!=='build')throw Error('Use the verified local candidate server, not Vite dev/preview.');
  return {
  base:'./',
  ...(scope?{publicDir:false}:{}),
  plugins:[react(),tailwindcss(),{name:'tomm-build-identity',generateBundle(_options,bundle){
    if(scope){
      for(const id of this.getModuleIds())assertTopicModule(scope,process.cwd(),id);
      for(const item of Object.values(bundle))if(item.type==='asset'&&item.fileName.endsWith('.svg')&&!allowedAssets?.has(sha(item.source)))throw Error('Unapproved candidate SVG '+item.fileName);
    }
    this.emitFile({type:'asset',fileName:'build-info.json',source:JSON.stringify(info,null,2)+'\n'});
  }}],
  define:{__TOMM_BUILD_INFO__:JSON.stringify(info)},
  build:{sourcemap:false,emptyOutDir:true,...(scope?{outDir:'dist-candidate',assetsInlineLimit:0,manifest:true}:{})},
  server:{host:'127.0.0.1'},preview:{host:'127.0.0.1'}
  };
});

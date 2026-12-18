import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import type { BuildInfo } from './src/app/build-info';
import { gzAssets } from './vite.gz-assets';
const sha=(value:Buffer|string)=>createHash('sha256').update(value).digest('hex');
const commit=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
if(!/^[0-9a-f]{40}$/.test(commit)||(process.env.GITHUB_SHA&&process.env.GITHUB_SHA!==commit))throw new Error('Build commit mismatch');
const mode=process.env.TOMM_BUILD_MODE??'production';
if(mode!=='production'&&mode!=='preview')throw new Error('Invalid build mode');
const lockSha256=sha(readFileSync('package-lock.json'));
const catalogueSha256=sha(readFileSync('TOPICS.md'));
const registrySha256=sha(readFileSync('src/topic-registry.ts'));
const buildId=sha(JSON.stringify({commit,lockSha256,catalogueSha256,registrySha256,mode}));
const info:BuildInfo={commit,buildId,lockSha256,catalogueSha256,mode};
export default defineConfig({
  base:'./',
  plugins:[gzAssets(),react(),tailwindcss(),{name:'tomm-build-identity',generateBundle(){this.emitFile({type:'asset',fileName:'build-info.json',source:JSON.stringify(info,null,2)+'\n'});}}],
  define:{__TOMM_BUILD_INFO__:JSON.stringify(info)},
  build:{sourcemap:false,emptyOutDir:true}
});

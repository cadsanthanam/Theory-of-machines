import { readFileSync,readdirSync,lstatSync,writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { readApprovedUpstreamNotice } from './r3f-upstream-notice.mjs';
export function writeThirdPartyNotices(target){
  const lock=JSON.parse(readFileSync('package-lock.json','utf8'));
  const sections=['THEORY OF MACHINES VIRTUAL LABORATORY — THIRD-PARTY SOFTWARE NOTICES','Generated from installed, locked runtime dependency packages and any individually approved upstream notices. This is not a grant of license to the project or teaching content.'];
  for(const [path,entry] of Object.entries(lock.packages)){
    if(!path||entry.dev)continue;
    if(!/^node_modules\/(?:[A-Za-z0-9_.@-]+\/)*[A-Za-z0-9_.-]+$/.test(path))throw new Error('Unsafe package path '+path);
    const directory=resolve(path);
    const meta=JSON.parse(readFileSync(resolve(directory,'package.json'),'utf8'));
    if(meta.version!==entry.version||typeof meta.license!=='string'||meta.license!==entry.license)throw new Error('Package license metadata mismatch '+path);
    const licenses=readdirSync(directory).filter(name=>/^(?:licen[cs]e|copying|notice)(?:[._-].+)?$/i.test(name)).sort();
    if(!licenses.length){
      if(path!=='node_modules/@react-three/fiber')throw new Error('License text unavailable '+path);
      const notice=readApprovedUpstreamNotice(path,entry,meta);
      sections.push('='.repeat(70)+'\n'+meta.name+' '+meta.version+' ('+meta.license+')','Verified upstream LICENSE\n'+notice);
      continue;
    }
    sections.push('='.repeat(70)+'\n'+meta.name+' '+meta.version+' ('+meta.license+')');
    for(const name of licenses){
      const file=resolve(directory,name),info=lstatSync(file);
      if(!info.isFile()||info.isSymbolicLink()||info.size>1024*1024)throw new Error('Unsafe notice '+file);
      sections.push(name+'\n'+readFileSync(file,'utf8').trim());
    }
  }
  // Original assets bundled with the application (not third-party software; read relative to this script, so it stays mandatory whatever the working directory): named here so the licences page tells the truth about every bundled asset (chapter SSOT PV12).
  const envProvenance=readFileSync(new URL('../src/shared/plant/assets/PROVENANCE.md',import.meta.url),'utf8').trim();
  const shaperProvenance=readFileSync(new URL('../topics/M05-quick-return-mechanisms/assets/PROVENANCE.md',import.meta.url),'utf8').trim();
  sections.push('='.repeat(70)+'\nORIGINAL ASSETS BUNDLED WITH THE APPLICATION (no third-party material)',envProvenance,shaperProvenance);
  writeFileSync(target,sections.join('\n\n')+'\n');
}

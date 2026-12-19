import { describe,it,expect } from 'vitest';
import fc from 'fast-check';
import { readFileSync,mkdtempSync,mkdirSync,writeFileSync,rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { parseCatalogue,parseManifest,selectRegistry,generate,checkSharedBoundaries,REVIEW_AUTHORIZED } from '../../scripts/generate-catalogue.mjs';
const source=readFileSync('TOPICS.md','utf8'),cat=parseCatalogue(source);
const sample=(id,status='draft',extra={})=>{
  const c=cat.find(x=>x.id===id);
  const metadata={...c,slug:'test-'+id.toLowerCase(),prerequisites:[],objectives:[{id:'LO1',title:'Synthetic fixture only'},{id:'LO2',title:'Second synthetic objective'}],difficulty:'introductory',estimatedMinutes:5,synonyms:[],modelDependencies:[],contentVersion:'1.0.0',status,sections:['intro','concepts','experiment','solve','assessment','summary'],workspaceLayout:'simulation-first',visualizationPolicy:'2d-only',...extra};
  return {directory:id+'-'+metadata.slug,metadata};
};
const manifestSource=m=>'export const metadata = '+JSON.stringify(m.metadata)+' as const;\nexport const load = () => import("./Lab");';
describe('metadata-only catalogue',()=>{
  it('preserves 52 unique IDs, exact counts, order and no candidate content',()=>{
    expect(cat.length).toBe(52);
    expect(Object.fromEntries(['M','K','G','C','F','D','V'].map(k=>[k,cat.filter(x=>x.id.startsWith(k)).length]))).toEqual({M:8,K:7,G:7,C:5,F:8,D:12,V:5});
    expect(cat[0].id).toBe('M01');expect(cat.at(-1).id).toBe('V05');
    for(const x of cat)expect(Object.keys(x).sort()).toEqual(['family','id','title']);
  });
  it('rejects duplicate and unknown rows',()=>{
    const row=source.split('\n').find(x=>x.startsWith('| M01 '));
    expect(()=>parseCatalogue(source.replace(row,row+'\n'+row))).toThrow(/Duplicate/);
    expect(()=>parseCatalogue(source.replace('| M01 ','| X01 '))).toThrow();
    expect(()=>parseCatalogue(source.replace('| M01 ','| M01 | '))).toThrow();
  });
  it('keeps catalogue identity stable regardless of candidate task text',()=>{
    fc.assert(fc.property(fc.stringMatching(/^[a-zA-Z0-9 ]{1,40}$/),task=>{
      const changed=source.replace('Explain why a motion is constrained',task.trim()||'Task');
      expect(parseCatalogue(changed)).toEqual(cat);
    }),{numRuns:100,seed:20261203});
  });
  it('never executes manifest code while reading static metadata',()=>{
    const m=sample('M01');
    expect(parseManifest('throw new Error("never execute");\n'+manifestSource(m))).toEqual(m.metadata);
    expect(()=>parseManifest(manifestSource(m).replace('"estimatedMinutes":5','"estimatedMinutes":Math.random()'))).toThrow();
    expect(()=>parseManifest(manifestSource(m).replace('"slug":','"slug":"duplicate","slug":'))).toThrow();
    expect(()=>parseManifest(manifestSource(m).replace('"./Lab"','"../reference/private"'))).toThrow();
  });
  it('requires a lazy loadPlant exactly when a Plant visit is declared',()=>{
    const plant={visualizationPolicy:'3d-primary'},m=sample('M05','draft',{plantVisit:plant});
    const withLoader=manifestSource(m)+'\nexport const loadPlant = () => import("./Plant");';
    expect(parseManifest(withLoader).plantVisit).toEqual(plant);
    expect(()=>parseManifest(manifestSource(m))).toThrow(/loadPlant/);
    expect(()=>parseManifest(manifestSource(sample('M05'))+'\nexport const loadPlant = () => import("./Plant");')).toThrow(/loadPlant/);
    expect(()=>parseManifest(manifestSource(sample('M05','draft',{plantVisit:{visualizationPolicy:'2d-only'}}))+'\nexport const loadPlant = () => import("./Plant");')).toThrow();
    expect(()=>parseManifest(withLoader.replace('"./Plant"','"../reference/private"'))).toThrow(/loader/i);
  });
  it('rejects draft imports and allows only explicitly ready preview entries',()=>{
    const draft=sample('M01'),ready=sample('M02','ready'),released=sample('M03','release-enabled');
    expect(selectRegistry(cat,[draft,ready,released]).map(x=>x.metadata.id)).toEqual(['M03']);
    expect(selectRegistry(cat,[draft,ready,released],{mode:'preview',previewIds:['M02']}).map(x=>x.metadata.id)).toEqual(['M02','M03']);
    expect(()=>selectRegistry(cat,[draft],{mode:'preview',previewIds:['M01']})).toThrow();
    expect(()=>selectRegistry(cat,[ready],{mode:'production',previewIds:['M02']})).toThrow();
  });
  it('admits only owner-authorised draft topics (M01 to M08 and the Chapter 2 topics K01, K02, K03, K04, K05, K06 and K07) to the preview review build',()=>{
    expect(REVIEW_AUTHORIZED).toEqual(['M01','M02','M03','M04','M05','M06','M07','M08','K01','K02','K03','K04','K05','K06','K07']);
    const m05=sample('M05','draft',{prerequisites:['M02','M04'],refresherPrerequisites:['M02','M04']});
    expect(selectRegistry(cat,[m05],{mode:'preview',reviewIds:['M05']}).map(x=>x.metadata.id)).toEqual(['M05']);
    expect(selectRegistry(cat,[m05]).map(x=>x.metadata.id)).toEqual([]);
    expect(()=>selectRegistry(cat,[sample('G01')],{mode:'preview',reviewIds:['G01']})).toThrow(/owner-authorized/);
    expect(()=>selectRegistry(cat,[m05],{mode:'production',reviewIds:['M05']})).toThrow();
  });
  it('rejects cycles, identity and owner API mismatches and unavailable prerequisites',()=>{
    expect(()=>selectRegistry(cat,[sample('M01','draft',{prerequisites:['M02']}),sample('M02','draft',{prerequisites:['M01']})])).toThrow(/cycle/);
    expect(()=>selectRegistry(cat,[sample('M01','draft',{title:'Wrong'})])).toThrow(/identity/);
    expect(()=>selectRegistry(cat,[sample('M02','release-enabled',{prerequisites:['M01']})])).toThrow(/Unavailable/);
    expect(()=>selectRegistry(cat,[sample('M02','draft',{modelDependencies:[{topicId:'M01',apiVersion:'1.0.0'}]})])).toThrow(/Unresolved/);
  });
  it('generates deterministic output with no import of draft files',()=>{
    const root=mkdtempSync(join(tmpdir(),'tomm-catalogue-'));
    try{
      mkdirSync(join(root,'topics/M01-test-m01'),{recursive:true});
      writeFileSync(join(root,'TOPICS.md'),source);
      writeFileSync(join(root,'topics/M01-test-m01/topic.ts'),manifestSource(sample('M01')));
      expect(generate(root)).toEqual({catalogueCount:52,eligibleCount:0,mode:'production'});
      const first=readFileSync(join(root,'src/course-catalogue.ts'),'utf8');
      expect(readFileSync(join(root,'src/topic-registry.ts'),'utf8')).not.toContain('topics/M01');
      generate(root);expect(readFileSync(join(root,'src/course-catalogue.ts'),'utf8')).toBe(first);
      mkdirSync(join(root,'src/shared'),{recursive:true});
      writeFileSync(join(root,'src/shared/invalid.ts'),'import "../app/App";');
      expect(()=>checkSharedBoundaries(root)).toThrow(/escapes/);
    }finally{rmSync(root,{recursive:true,force:true});}
  });
});

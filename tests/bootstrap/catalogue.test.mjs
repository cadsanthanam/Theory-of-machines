import { describe,it,expect } from 'vitest';
import fc from 'fast-check';
import { readFileSync,mkdtempSync,mkdirSync,writeFileSync,rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { parseCatalogue,parseManifest,selectRegistry,generate,checkSharedBoundaries } from '../../scripts/generate-catalogue.mjs';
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
  it('rejects draft imports and allows only explicitly ready preview entries',()=>{
    const draft=sample('M01'),ready=sample('M02','ready'),released=sample('M03','release-enabled');
    expect(selectRegistry(cat,[draft,ready,released]).map(x=>x.metadata.id)).toEqual(['M03']);
    expect(selectRegistry(cat,[draft,ready,released],{mode:'preview',previewIds:['M02']}).map(x=>x.metadata.id)).toEqual(['M02','M03']);
    expect(()=>selectRegistry(cat,[draft],{mode:'preview',previewIds:['M01']})).toThrow();
    expect(()=>selectRegistry(cat,[ready],{mode:'production',previewIds:['M02']})).toThrow();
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

describe('named model ownership and separate local candidate scope',()=>{
 const lattice={modelId:'M03-planar-four-bar-exact',version:'1.3.0-draft'};
 const continuous={modelId:'M03-planar-four-bar-exact-continuous',version:'0.2.0-draft'};
 const named=(id,apiVersion)=>({topicId:'M03',modelId:id,apiVersion});
 const owner=()=>sample('M03','draft',{modelApiVersion:'1.3.0-draft',ownedModels:[lattice,continuous]});
 const consumer=(deps)=>sample('M07','draft',{modelDependencies:deps});
 const scope=(items)=>({schema:'tomm-local-candidate',version:2,purpose:'local-review-only',topics:items.map(m=>({id:m.metadata.id,directory:m.directory,commit:'a'.repeat(40),scope:'synthetic fixture',rightsDecision:{status:'cleared-for-local-review',approvedBy:'synthetic test',record:'synthetic fixture'},files:[{path:'topics/'+m.directory+'/topic.ts',blob:'b'.repeat(40)}],browserSpecs:[{path:'topics/'+m.directory+'/tests/candidate.spec.ts',blob:'c'.repeat(40),titles:['test fixture']}],unitSpecs:[{path:'topics/'+m.directory+'/tests/model.test.ts',blob:'d'.repeat(40),titles:['model fixture']}]}))});
 it('accepts two exact named owner interfaces and does not alias one to the other',()=>{
  const o=owner(),c=consumer([named(lattice.modelId,lattice.version),named(continuous.modelId,continuous.version)]);
  expect(parseManifest(manifestSource(o))).toEqual(o.metadata);
  expect(parseManifest(manifestSource(c))).toEqual(c.metadata);
  expect(selectRegistry(cat,[o,c],{mode:'candidate',candidateScope:scope([o,c])}).map(x=>x.metadata.id)).toEqual(['M03','M07']);
  expect(()=>selectRegistry(cat,[o,consumer([named(continuous.modelId,lattice.version)])])).toThrow(/Unresolved/);
  expect(()=>selectRegistry(cat,[o,c],{mode:'candidate',candidateScope:scope([c])})).toThrow(/Unavailable/);
 });
 it('accepts exact M08 short model version only as named scientific identity',()=>{
  const d=sample('M08','draft',{ownedModels:[{modelId:'M08-dyad2-exact',version:'0.4-draft'}]});
  expect(parseManifest(manifestSource(d))).toEqual(d.metadata);
  expect(()=>parseManifest(manifestSource(sample('M08','draft',{modelApiVersion:'0.4-draft'})))).toThrow();
  expect(()=>parseManifest(manifestSource(sample('M08','draft',{ownedModels:[{modelId:'M08-dyad2-exact',version:'0.4-draft'},{modelId:'M08-dyad2-exact',version:'0.4.0-draft'}]})))).toThrow(/Duplicate/);
 });
 it('retains exact M08 editorial content identity without a semver alias',()=>{
  const m=sample('M08','draft',{contentVersion:'0.4-b04-revised-draft',ownedModels:[{modelId:'M08-dyad2-exact',version:'0.4-draft'}]});
  expect(parseManifest(manifestSource(m)).contentVersion).toBe('0.4-b04-revised-draft');
  expect(()=>parseManifest(manifestSource(sample('M08','draft',{contentVersion:'draft'})))).toThrow();
 });
 it('keeps candidate scope out of ordinary modes and requires exact draft selection',()=>{
  const o=owner(),s=scope([o]);
  expect(selectRegistry(cat,[o])).toEqual([]);
  expect(()=>selectRegistry(cat,[o],{mode:'production',candidateScope:s})).toThrow();
  expect(()=>selectRegistry(cat,[o],{mode:'preview',candidateScope:s})).toThrow();
  expect(()=>selectRegistry(cat,[o],{mode:'candidate'})).toThrow();
  expect(()=>selectRegistry(cat,[o],{mode:'candidate',candidateScope:s,reviewIds:['M01']})).toThrow();
 });
 it('rejects unsafe evidence loader without executing manifest code',()=>{
  const src=manifestSource(owner());
  expect(()=>parseManifest(src+'\nexport const loadNotebookEvidence=()=>import("../private");')).toThrow();
  expect(parseManifest(src+'\nexport const loadNotebookEvidence=()=>import("./evidence");')).toEqual(owner().metadata);
 });
});

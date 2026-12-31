import { describe,it,expect,vi } from 'vitest';
import fc from 'fast-check';
import { readFileSync,mkdtempSync,mkdirSync,writeFileSync,rmSync,readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join,dirname } from 'node:path';
import { parseCatalogue,parseManifest,selectRegistry,generate,checkSharedBoundaries,REVIEW_AUTHORIZED,readManifests,findBoundaryViolations,parseBoundaryBaseline,checkTopicBoundaries,stationAssets,BOUNDARY_BASELINE } from '../../scripts/generate-catalogue.mjs';
import { EVERY_STATION_ASSET,isShared,sourceName,stationTransfer } from '../../scripts/station-transfer.mjs';
// These tests read the whole repository or load large modules. On a machine busy with other work they have
// overrun the default 5 s limit and passed on a re-run, so the limit here is 30 s. It bounds a hang; it is not a speed check.
vi.setConfig({testTimeout:30_000});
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
  // The 52 topics admitted to the preview review build (15 by the owner's word, the Gears topics by a provisional working decision, C01 to V05 on the owner's word of 30 December 2026), typed by hand on purpose. This list is the independent tripwire for the
  // allowlist in the generator: adding a topic there without changing this line fails the test, so the preview topic set never changes in one place only.
  const AUTHORISED=['M01','M02','M03','M04','M05','M06','M07','M08','K01','K02','K03','K04','K05','K06','K07','G01','G02','G03','G04','G05','G06','G07','C01','C02','C03','C04','C05','F01','F02','F03','F04','F05','F06','F07','F08','D01','D02','D03','D04','D05','D06','D07','D08','D09','D10','D11','D12','V01','V02','V03','V04','V05'];
  it('admits only the listed draft topics to the preview review build (M01 to M08 and K01 to K07 by the owner\'s word; G01, G02, G03, G04, G05, G06, G07 by a provisional working decision under the standing delegation of 22 December 2026; C01 to C05, F01 to F08, D01 to D12 and V01 to V05 on the owner\'s word of 30 December 2026)',()=>{
    expect(REVIEW_AUTHORIZED).toEqual(AUTHORISED);
    const ids=cat.map(x=>x.id);
    expect(AUTHORISED).toEqual(ids.filter(id=>AUTHORISED.includes(id)));
    const m05=sample('M05','draft',{prerequisites:['M02','M04'],refresherPrerequisites:['M02','M04']});
    expect(selectRegistry(cat,[m05],{mode:'preview',reviewIds:['M05']}).map(x=>x.metadata.id)).toEqual(['M05']);
    expect(selectRegistry(cat,[m05]).map(x=>x.metadata.id)).toEqual([]);
    // Since 30 December 2026 every catalogue topic is on the list, so no catalogue topic is left to show the refusal with: an identifier that is not on the list stands in.
    expect(AUTHORISED).toEqual(ids);
    const outside='X01';
    expect(()=>selectRegistry(cat,[sample(outside)],{mode:'preview',reviewIds:[outside]})).toThrow(/owner-authorized/);
    expect(()=>selectRegistry(cat,[m05],{mode:'production',reviewIds:['M05']})).toThrow();
  });
  it('this repository: every authorised topic is a draft, the review build holds them, and no draft reaches the production build',()=>{
    // True on 22 December 2026. Promoting a topic (draft to ready or release-enabled) is the owner's act and must update this test and the list above
    // deliberately. A manifest outside the list is not constrained here, so a new topic's own status does not trip this test.
    const manifests=readManifests('.'),byId=new Map(manifests.map(m=>[m.metadata.id,m.metadata]));
    for(const id of AUTHORISED)expect(byId.get(id)?.status,id).toBe('draft');
    const preview=selectRegistry(cat,manifests,{mode:'preview',reviewIds:AUTHORISED}).map(x=>x.metadata.id);
    expect(preview.filter(id=>AUTHORISED.includes(id))).toEqual(AUTHORISED);
    expect(selectRegistry(cat,manifests).filter(m=>m.metadata.status==='draft')).toEqual([]);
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
      expect(generate(root)).toEqual({catalogueCount:cat.length,eligibleCount:0,mode:'production',boundaryExceptions:0});
      const first=readFileSync(join(root,'src/course-catalogue.ts'),'utf8');
      expect(readFileSync(join(root,'src/topic-registry.ts'),'utf8')).not.toContain('topics/M01');
      generate(root);expect(readFileSync(join(root,'src/course-catalogue.ts'),'utf8')).toBe(first);
      mkdirSync(join(root,'src/shared'),{recursive:true});
      writeFileSync(join(root,'src/shared/invalid.ts'),'import "../app/App";');
      expect(()=>checkSharedBoundaries(root)).toThrow(/escapes/);
    }finally{rmSync(root,{recursive:true,force:true});}
  });
});
// A made-up repository on disk: {path: text}. Topic folders are named as sample() names them, e.g. topics/M01-test-m01.
const repo=files=>{
  const root=mkdtempSync(join(tmpdir(),'tomm-boundary-'));
  for(const [path,text] of Object.entries(files)){mkdirSync(dirname(join(root,path)),{recursive:true});writeFileSync(join(root,path),text);}
  return root;
};
const inRepo=(files,run)=>{const root=repo(files);try{return run(root);}finally{rmSync(root,{recursive:true,force:true});}};
const pairs=list=>list.map(v=>v.importer+' -> '+v.imported);
describe('topic boundaries (master SSOT A3)',()=>{
  const m1=sample('M01','draft',{modelApiVersion:'1.0.0'}),m2=sample('M02','draft',{modelDependencies:[{topicId:'M01',apiVersion:'1.0.0'}]}),m3=sample('M03');
  const A='topics/'+m1.directory,B='topics/'+m2.directory,C='topics/'+m3.directory;
  it('allows a topic its own files, src/shared, packages and the model of a declared owner',()=>{
    inRepo({
      [A+'/model.ts']:'export const a=1;',
      [B+'/model.ts']:'import { a } from "../'+m1.directory+'/model";\nimport type { T } from "../'+m1.directory+'/model.ts";\nexport const b=a;',
      [B+'/Lab.tsx']:'import { b } from "./model";\nimport { x } from "../../src/shared/ui/x";\nimport React from "react";\nconst late=()=>import("../'+m1.directory+'/model");\nexport { b,x,React,late };',
    },root=>expect(findBoundaryViolations(root,[m1,m2])).toEqual([]));
  });
  it('reports another topic\'s model when it is not declared, and any other module of another topic even when its model is declared',()=>{
    inRepo({
      [C+'/Lab.tsx']:'import { a } from "../'+m1.directory+'/model";export { a };',
      [B+'/Lab.tsx']:'import { Rig } from "../'+m1.directory+'/Rig";\nexport * from "../'+m1.directory+'/view";\nimport plate from "../'+m1.directory+'/assets/plate.jpg?url";\nimport "../'+m1.directory+'/lesson.css";\ntype P=import("../'+m1.directory+'/station").P;\nconst late=()=>import("../'+m1.directory+'/Scene");\nexport { Rig,plate,late };export type { P };',
    },root=>{
      const found=findBoundaryViolations(root,[m1,m2,m3]);
      expect(pairs(found)).toEqual([B+'/Lab.tsx -> '+A+'/Rig',B+'/Lab.tsx -> '+A+'/Scene',B+'/Lab.tsx -> '+A+'/assets/plate.jpg',B+'/Lab.tsx -> '+A+'/lesson.css',B+'/Lab.tsx -> '+A+'/station',B+'/Lab.tsx -> '+A+'/view',C+'/Lab.tsx -> '+A+'/model']);
      expect(found.at(-1).reason).toMatch(/M01 is not in the modelDependencies/);
      expect(found[0].reason).toMatch(/only the model/);
    });
  });
  it('reports a topic file that imports src/app, and leaves src/shared and the application alone',()=>{
    inRepo({
      [A+'/Plant.tsx']:'import { Next } from "../../src/app/StationNext";export { Next };',
      'src/app/App.tsx':'import "../../'+A+'/Plant";',
      'src/shared/ui/x.ts':'export const x=1;',
    },root=>{
      const found=findBoundaryViolations(root,[m1]);
      expect(pairs(found)).toEqual([A+'/Plant.tsx -> src/app/StationNext']);
      expect(found[0].reason).toMatch(/src\/app/);
    });
  });
  it('lets a test import another topic\'s model without a declared dependency, and nothing else of it',()=>{
    inRepo({
      [C+'/tests/model.test.ts']:'import { a } from "../../'+m1.directory+'/model";export { a };',
      [C+'/tests/e2e/plant.spec.ts']:'import { v } from "../../../'+m1.directory+'/view";\nimport { App } from "../../../../src/app/App";export { v,App };',
    },root=>expect(pairs(findBoundaryViolations(root,[m1,m3]))).toEqual([C+'/tests/e2e/plant.spec.ts -> src/app/App',C+'/tests/e2e/plant.spec.ts -> '+A+'/view']));
  });
  it('reports a module that is not named by a plain string as a violation line of its own, in shipped code and in tests, without stopping the scan',()=>{
    inRepo({
      [A+'/Lab.tsx']:'const name="../'+m2.directory+'/view";export const late=()=>import(name);\nexport const pic=n=>new URL(n,import.meta.url);\nimport { Next } from "../../src/app/StationNext";export { Next };',
      [A+'/tests/a.test.ts']:'export const load=p=>import(p);',
      [A+'/Own.tsx']:'export const page=n=>import(`./pages/${n}.tsx`);export const art=n=>new URL(`./assets/${n}.jpg`,import.meta.url);',
    },root=>{
      const found=findBoundaryViolations(root,[m1]);
      expect(pairs(found)).toEqual([A+'/Lab.tsx -> (computed:2)',A+'/Lab.tsx -> src/app/StationNext',A+'/tests/a.test.ts -> (computed:1)']);
      expect(found[0].reason).toMatch(/plain string/);
      expect(checkTopicBoundaries(root,[m1],pairs(found).join('\n'))).toBe(3);
      // The line carries the count, so a listed file cannot gain a second computed loader unnoticed.
      writeFileSync(join(root,A+'/tests/a.test.ts'),'export const load=p=>import(p);export const more=p=>import(p);');
      expect(()=>checkTopicBoundaries(root,[m1],pairs(found).join('\n'))).toThrow(/New violation[^]*a\.test\.ts -> \(computed:2\)[^]*match no import any more[^]*a\.test\.ts -> \(computed:1\)/);
    });
  });
  it('baseline: a listed violation passes, an unlisted one fails, and a line that matches no import fails',()=>{
    const listed=B+'/Lab.tsx -> '+A+'/Rig',other=B+'/Lab.tsx -> src/app/StationNext';
    inRepo({[B+'/Lab.tsx']:'import { Rig } from "../'+m1.directory+'/Rig";export { Rig };'},root=>{
      expect(()=>checkTopicBoundaries(root,[m1,m2])).toThrow(/New violation/);
      expect(checkTopicBoundaries(root,[m1,m2],'# a record, not an approval\n\n'+listed+'\n')).toBe(1);
      expect(()=>checkTopicBoundaries(root,[m1,m2],listed+'\n'+other+'\n')).toThrow(/match no import any more[^]*StationNext/);
      writeFileSync(join(root,B+'/Lab.tsx'),'import { Rig } from "../'+m1.directory+'/Rig";\nimport { Next } from "../../src/app/StationNext";export { Rig,Next };');
      expect(()=>checkTopicBoundaries(root,[m1,m2],listed+'\n')).toThrow(/New violation[^]*StationNext/);
      expect(checkTopicBoundaries(root,[m1,m2],listed+'\n'+other+'\n')).toBe(2);
      writeFileSync(join(root,B+'/Lab.tsx'),'export const clean=1;');
      expect(()=>checkTopicBoundaries(root,[m1,m2],listed+'\n')).toThrow(/match no import any more/);
      expect(checkTopicBoundaries(root,[m1,m2])).toBe(0);
    });
  });
  it('baseline: rejects a malformed line and a repeated line',()=>{
    expect(parseBoundaryBaseline('# heading\r\n\r\n a -> b \r\n')).toEqual(['a -> b']);
    expect(()=>parseBoundaryBaseline('a imports b')).toThrow(/Malformed line 1/);
    expect(()=>parseBoundaryBaseline('a -> b\na -> b')).toThrow(/Duplicate/);
  });
  it('npm run generate applies the check with the committed baseline file',()=>{
    const files={'TOPICS.md':source,[A+'/topic.ts']:manifestSource(m1),[B+'/topic.ts']:manifestSource(m2),[B+'/Lab.tsx']:'import { Rig } from "../'+m1.directory+'/Rig";export { Rig };'};
    inRepo(files,root=>{
      expect(()=>generate(root)).toThrow(/Topic boundary check failed[^]*New violation/);
      mkdirSync(join(root,'scripts'));
      writeFileSync(join(root,BOUNDARY_BASELINE),B+'/Lab.tsx -> '+A+'/Rig\n');
      expect(generate(root).boundaryExceptions).toBe(1);
      writeFileSync(join(root,B+'/Lab.tsx'),'export const clean=1;');
      expect(()=>generate(root)).toThrow(/match no import any more/);
    });
  });
  it('this repository: the baseline file lists exactly the violations that exist, and says it is not an approval',()=>{
    const text=readFileSync(BOUNDARY_BASELINE,'utf8');
    expect(text).toMatch(/NOT an approval/);
    expect(checkTopicBoundaries('.',readManifests('.'),text)).toBe(parseBoundaryBaseline(text).length);
  });
});
describe('station assets derived from the topics (no list of stations in the build script)',()=>{
  const plant={plantVisit:{visualizationPolicy:'3d-primary'}};
  const own=sample('M04','draft',plant),borrower=sample('M01','draft',plant),bench=sample('K01','draft',plant),plain=sample('M02');
  const withPlant=m=>manifestSource(m)+'\nexport const loadPlant = () => import("./Plant");';
  const dir=m=>'topics/'+m.directory;
  it('gives a station its own asset files and those its Plant entry reaches in another topic; a topic without a Plant visit is no station',()=>{
    inRepo({
      [dir(own)+'/topic.ts']:withPlant(own),
      [dir(own)+'/Plant.tsx']:'import light from "./assets/engine-house.hdr?gz";\nconst scene=()=>import("./PlantScene");export { light,scene };',
      [dir(own)+'/PlantScene.tsx']:'import casting from "./assets/engine-casting.glb?gz";\nimport { stage } from "../../src/shared/plant/stage";export const Engine=[casting,stage];',
      [dir(own)+'/assets/engine-house.hdr']:'',[dir(own)+'/assets/engine-casting.glb']:'',[dir(own)+'/assets/engine-plate.jpg']:'',
      [dir(own)+'/assets/README.md']:'',[dir(own)+'/assets/anatomy.svg']:'',[dir(own)+'/assets/src/engine.jpg']:'',
      [dir(borrower)+'/topic.ts']:withPlant(borrower),
      [dir(borrower)+'/Plant.tsx']:'import { Engine } from "../'+own.directory+'/PlantScene";\nimport { Next } from "../../src/app/StationNext";export { Engine,Next };',
      [dir(bench)+'/topic.ts']:withPlant(bench),
      [dir(bench)+'/Plant.tsx']:'import { stage } from "../../src/shared/plant/stage";export default stage;',
      [dir(plain)+'/topic.ts']:manifestSource(plain),
      [dir(plain)+'/assets/unused-plate.jpg']:'',
      'src/shared/plant/stage.ts':'import studio from "./studio.hdr?gz";export const stage=studio;',
      'src/shared/plant/studio.hdr':'',
      'src/app/StationNext.tsx':'import plate from "../../'+dir(plain)+'/assets/unused-plate.jpg?url";export const Next=plate;',
    },root=>expect(stationAssets(root,readManifests(root))).toEqual({K01:[],M01:['engine-casting.glb'],M04:['engine-casting.glb','engine-house.hdr','engine-plate.jpg']}));
  });
  it('fails when a declared Plant entry does not exist',()=>{
    inRepo({[dir(own)+'/topic.ts']:withPlant(own)},root=>expect(()=>stationAssets(root,readManifests(root))).toThrow(/Missing Plant entry for M04/));
  });
});
describe('topic boundaries: indirect routes (review of 22 December 2026)',()=>{
  const m1=sample('M01','draft',{modelApiVersion:'1.0.0'}),m2=sample('M02','draft',{modelDependencies:[{topicId:'M01',apiVersion:'1.0.0'}]}),m3=sample('M03');
  const A='topics/'+m1.directory,B='topics/'+m2.directory,C='topics/'+m3.directory;
  it('reports a wildcard pattern that can match outside the topic\'s own folder and src/shared',()=>{
    inRepo({
      [B+'/Lab.tsx']:['import.meta.glob("../*/view.ts")','import.meta.glob("../M0*/Rig.tsx",{eager:true})','import.meta.glob("../{'+m1.directory+',x}/Rig.tsx")','import.meta.glob("../../src/a*/*.tsx")',
        'import.meta.glob(["./parts/*.ts","/topics/**/model.ts"])','import.meta.glob("./*/../../'+m1.directory+'/Rig.tsx")','export const late=n=>import(`../${n}/view`)'].join(';\n'),
      [B+'/Own.tsx']:'import.meta.glob("./assets/*.svg");import.meta.glob("./*.tsx");import.meta.glob("../../src/shared/ui/*.tsx");import.meta.glob(["./parts/**/*.ts","!./parts/skip.ts"]);',
    },root=>expect(pairs(findBoundaryViolations(root,[m1,m2]))).toEqual([B+'/Lab.tsx -> src/a*/*.tsx',B+'/Lab.tsx -> topics/**/model.ts',B+'/Lab.tsx -> topics/*/view',B+'/Lab.tsx -> topics/*/view.ts',
      B+'/Lab.tsx -> '+B+'/*/../../'+m1.directory+'/Rig.tsx',B+'/Lab.tsx -> topics/M0*/Rig.tsx',B+'/Lab.tsx -> topics/{'+m1.directory+',x}/Rig.tsx'].sort()));
  });
  it('does not let shipped code reach the test exemption through its own tests folder',()=>{
    inRepo({
      [A+'/model.ts']:'export const a=1;',
      [C+'/View.tsx']:'export { a } from "./tests/helper";',
      [C+'/Globbed.tsx']:'import.meta.glob("./tests/*.ts");import.meta.glob("./**/*.ts");import.meta.glob("./{tests,parts}/*.ts");import.meta.glob("./parts/*.ts");',
      [C+'/tests/helper.ts']:'export { a } from "../../'+m1.directory+'/model";',
      [C+'/tests/model.test.ts']:'import { a } from "./helper";import fixtures from "./fixtures.json";import.meta.glob("./cases/*.json");export { a,fixtures };',
    },root=>{
      const found=findBoundaryViolations(root,[m1,m3]);
      expect(pairs(found)).toEqual([C+'/Globbed.tsx -> '+C+'/**/*.ts',C+'/Globbed.tsx -> '+C+'/tests/*.ts',C+'/Globbed.tsx -> '+C+'/{tests,parts}/*.ts',C+'/View.tsx -> '+C+'/tests/helper'].sort());
      expect(found.at(-1).reason).toMatch(/own tests folder/);
    });
  });
  it('scans a folder or file under topics/ that is not a topic, and refuses it as a place to import from',()=>{
    inRepo({
      [A+'/model.ts']:'export const a=1;',[A+'/Rig.tsx']:'export const Rig=1;',
      'topics/_common/util.ts':'export { Rig } from "../'+m1.directory+'/Rig";\nexport { a } from "../'+m1.directory+'/model";\nexport { own } from "./own";',
      'topics/loose.ts':'export { Rig } from "./'+m1.directory+'/Rig";',
      [B+'/Lab.tsx']:'import { Rig } from "../_common/util";\nimport { Rig as R } from "../loose";export { Rig,R };',
    },root=>expect(pairs(findBoundaryViolations(root,[m1,m2]))).toEqual([B+'/Lab.tsx -> topics/_common/util',B+'/Lab.tsx -> topics/loose',
      'topics/_common/util.ts -> '+A+'/Rig','topics/_common/util.ts -> '+A+'/model','topics/loose.ts -> '+A+'/Rig'].sort()));
  });
  it('reports any import that leaves the topic for a place other than src/shared or a declared model',()=>{
    inRepo({
      [A+'/Lab.tsx']:['import { topicRegistry } from "../../src/topic-registry"','import "../../src/main"','import { courseCatalogue } from "../../src/course-catalogue"','import pkg from "../../package.json"',
        'import { x } from "../../src/shared/ui/x"','import outside from "../../../elsewhere/x"','export { topicRegistry,courseCatalogue,pkg,x,outside }'].join(';\n'),
      [A+'/tests/a.test.ts']:'import { helper } from "../../../tests/scaffold/helper";export { helper };',
    },root=>{
      const found=findBoundaryViolations(root,[m1]);
      expect(pairs(found)).toEqual([A+'/Lab.tsx -> ../elsewhere/x',A+'/Lab.tsx -> package.json',A+'/Lab.tsx -> src/course-catalogue',A+'/Lab.tsx -> src/main',A+'/Lab.tsx -> src/topic-registry',A+'/tests/a.test.ts -> tests/scaffold/helper']);
      expect(found[1].reason).toMatch(/its own files, src\/shared/);
    });
  });
  it('scans topic stylesheets: @import and url()',()=>{
    inRepo({
      [A+'/lesson.css']:'.x{}',[B+'/own.css']:'.y{}',
      [B+'/lesson.css']:['/* @import "../'+m1.directory+'/ignored.css"; */','@import "../'+m1.directory+'/lesson.css";','@import url("../'+m1.directory+'/extra.css");','@import "tailwindcss";','@import "own.css";',
        '.a{background:url(../'+m1.directory+'/assets/p.jpg)}','.b{background:url(\'./assets/own.jpg\')}','.c{background:url(data:image/png;base64,AAAA)}','.d{background:url(../../src/shared/ui/x.svg)}',
        '.e{background:url("../../src/app/logo.svg")}','.f{fill:url(#gradient)}'].join('\n'),
    },root=>expect(pairs(findBoundaryViolations(root,[m1,m2]))).toEqual([B+'/lesson.css -> src/app/logo.svg',B+'/lesson.css -> '+A+'/assets/p.jpg',B+'/lesson.css -> '+A+'/extra.css',B+'/lesson.css -> '+A+'/lesson.css']));
  });
  it('treats a path whose letter case differs from the real name as an error of its own, on every operating system',()=>{
    inRepo({
      [A+'/Rig.tsx']:'export const Rig=1;',[A+'/model.ts']:'export const a=1;','src/app/StationNext.tsx':'export const Next=1;',[B+'/own.ts']:'export const own=1;',
      [B+'/Lab.tsx']:['import { Rig } from "../'+m1.directory.toLowerCase()+'/Rig"','import { Next } from "../../src/App/StationNext"','import { Rig as R } from "../../Topics/'+m1.directory+'/Rig"',
        'import { own } from "../'+m2.directory.replace('test','Test')+'/own"','import { a } from "../'+m1.directory+'/Model"','import { own as o } from "./own"','import { a as b } from "../'+m1.directory+'/model"',
        'import.meta.glob("../../SRC/shared/*.ts")','export { Rig,Next,R,own,a,o,b }'].join(';\n'),
    },root=>{
      const found=findBoundaryViolations(root,[m1,m2]);
      expect(pairs(found)).toEqual([B+'/Lab.tsx -> SRC/shared/*.ts',B+'/Lab.tsx -> Topics/'+m1.directory+'/Rig',B+'/Lab.tsx -> src/App/StationNext',B+'/Lab.tsx -> '+A+'/Model',
        B+'/Lab.tsx -> topics/'+m2.directory.replace('test','Test')+'/own',B+'/Lab.tsx -> topics/'+m1.directory.toLowerCase()+'/Rig'].sort());
      for(const v of found)expect(v.reason,v.imported).toMatch(/letter case/);
    });
  });
  it('reads the less common ways of naming a module: test mocks, require, reference paths, module declarations and JSDoc import types',()=>{
    inRepo({
      [C+'/tests/x.test.ts']:['/// <reference path="../../'+m1.directory+'/types.d.ts" />','vi.mock("../../'+m1.directory+'/Rig");','const real=await vi.importActual("../../'+m1.directory+'/view");',
        'vi.mock(import("../../'+m1.directory+'/Stage"));','const late=require(name);','const fixed=require("../../'+m1.directory+'/station");','declare module "../../'+m1.directory+'/augmented" {}',
        '/** @type {import("../../'+m1.directory+'/Scene").S} */','export const s=1;','/** @import { T } from "../../'+m1.directory+'/tags" */','export const t=real??late??fixed;'].join('\n'),
      'src/shared/plant/gz.d.ts':'declare module "*?gz" { const url: string; export default url; }',
      [C+'/ambient.d.ts']:'declare module "*?gz" { const url: string; export default url; }',
    },root=>expect(pairs(findBoundaryViolations(root,[m1,m3]))).toEqual(['(computed:1)','Rig','Scene','Stage','augmented','station','tags','types.d','view'].map(x=>C+'/tests/x.test.ts -> '+(x.startsWith('(')?x:A+'/'+x)).sort()));
  });
});
describe('topic boundaries: routes the build really bundles (second review of 22 December 2026)',()=>{
  const m1=sample('M01','draft',{modelApiVersion:'1.0.0'}),m2=sample('M02','draft',{modelDependencies:[{topicId:'M01',apiVersion:'1.0.0'}]});
  const A='topics/'+m1.directory,B='topics/'+m2.directory,up='../'+m1.directory;
  it('reads the base option of a wildcard pattern, and reports options it cannot read',()=>{
    inRepo({
      [B+'/Lab.tsx']:['import.meta.glob("./*.ts",{base:"'+up+'",eager:true})','import.meta.glob("./Rig.tsx",{base:"'+up+'"})','import.meta.glob("./*.tsx",{base:"/'+A+'"})','import.meta.glob("./*.ts",{base:where})',
        'import.meta.glob("./*.ts",options)','import.meta.glob("./*.ts",{...options})','import.meta.glob("./*.ts",{base})'].join(';\n'),
      [B+'/Own.tsx']:'import.meta.glob("./*.svg",{base:"./assets"});import.meta.glob("./*.ts",{base:"./parts",eager,import:"default"});import.meta.glob("./*.tsx",{base:"../../src/shared/ui"});',
    },root=>expect(pairs(findBoundaryViolations(root,[m1,m2]))).toEqual([B+'/Lab.tsx -> (computed:4)',B+'/Lab.tsx -> '+A+'/*.ts',B+'/Lab.tsx -> '+A+'/*.tsx',B+'/Lab.tsx -> '+A+'/Rig']));
  });
  it('scans every stylesheet kind the build accepts, not only .css',()=>{
    const borrow='@import "'+up+'/lesson.css";\n.a{background:url('+up+'/assets/p.jpg)}';
    inRepo({
      [B+'/borrow.pcss']:borrow,[B+'/more.postcss']:borrow,[B+'/x.scss']:'@use "'+up+'/vars";\n@forward "'+up+'/mixins";\n@use "sass:math";',[B+'/x.less']:'@import (reference) "'+up+'/ref.less";',
      [B+'/x.sass']:'@import '+up+'/plain',[B+'/x.styl']:'@import "'+up+'/s.styl"',[B+'/x.stylus']:'@require "'+up+'/t.styl"',[B+'/x.sss']:'@import "'+up+'/u.css"',[B+'/Lab.tsx']:'import "./borrow.pcss";',
    },root=>expect(pairs(findBoundaryViolations(root,[m1,m2]))).toEqual([['borrow.pcss','assets/p.jpg'],['borrow.pcss','lesson.css'],['more.postcss','assets/p.jpg'],['more.postcss','lesson.css'],['x.less','ref.less'],
      ['x.sass','plain'],['x.scss','mixins'],['x.scss','vars'],['x.sss','u.css'],['x.styl','s.styl'],['x.stylus','t.styl']].map(([from,to])=>B+'/'+from+' -> '+A+'/'+to)));
  });
  it('reads image-set() with bare strings, @import with no space, and the other ways a stylesheet pulls in a file',()=>{
    inRepo({
      [B+'/lesson.css']:['@import"'+up+'/lesson.css";','@import\turl('+up+'/tabbed.css);','.a{background:image-set("'+up+'/assets/q.jpg" 1x, "./assets/own.jpg" 2x type("image/jpeg"))}',
        '.b{background:-webkit-image-set(url('+up+'/assets/r.jpg) 1x, url("./assets/own2.jpg") 2x)}','.c{composes: card from "'+up+'/cards.module.css"}','@value brand from "'+up+'/values.css";',
        '.d{background:image-set("data:image/png;base64,AAAA" 1x)}','@important-looking {}'].join('\n'),
    },root=>expect(pairs(findBoundaryViolations(root,[m1,m2]))).toEqual(['assets/q.jpg','assets/r.jpg','cards.module.css','lesson.css','tabbed.css','values.css'].map(to=>B+'/lesson.css -> '+A+'/'+to)));
  });
  it('a new URL() in a test is path arithmetic unless it names a code file; in shipped code the build bundles it, so it is an import',()=>{
    inRepo({
      [A+'/tests/a.test.ts']:['export const rootUrl=new URL("../../..",import.meta.url)','export const doc=new URL("../../../docs/x.md",import.meta.url)','export const any=n=>new URL(n,import.meta.url)',
        'export const fixture=n=>new URL(`./fixtures/${n}.json`,import.meta.url)','export const other=new URL("../../'+m2.directory+'/station.ts",import.meta.url)','export const data=new URL("../../'+m2.directory+'/tests/reference.json",import.meta.url)'].join(';\n'),
      [A+'/Lab.tsx']:'export const rootUrl=new URL("../..",import.meta.url);export const doc=new URL("../../docs/x.md",import.meta.url);import "../../src/app/My File";',
      ['topics/'+m1.directory+'/Odd name.tsx']:'import "../../src/app/Next";',
    },root=>{
      const found=findBoundaryViolations(root,[m1,m2]);
      expect(pairs(found)).toEqual([A+'/Lab.tsx -> .',A+'/Lab.tsx -> docs/x.md',A+'/Lab.tsx -> src/app/My%20File',A+'/Odd%20name.tsx -> src/app/Next',A+'/tests/a.test.ts -> '+B+'/station']);
      // Every line is well formed, so the baseline can hold any of them.
      expect(parseBoundaryBaseline(pairs(found).join('\n'))).toEqual(pairs(found));
      expect(checkTopicBoundaries(root,[m1,m2],pairs(found).join('\n'))).toBe(5);
    });
  });
});
describe('src/shared never imports topics or the application (master SSOT A3), whichever way the module is named',()=>{
  const inside={'src/shared/ui/x.ts':'export const x=1;','src/shared/ui/y.css':'.y{}'};
  const escapes=(files,pattern=/escapes shared boundary/)=>inRepo({...inside,...files},root=>expect(()=>checkSharedBoundaries(root)).toThrow(pattern));
  it('allows files inside src/shared, packages and addresses with a scheme',()=>{
    inRepo({...inside,
      'src/shared/a.ts':['import { x } from "./ui/x"','import { y } from "/src/shared/ui/x"','import React from "react"','import.meta.glob("./ui/*.ts")','import.meta.glob("./*.ts",{base:"./ui"})','export const late=n=>import(`./ui/${n}.ts`)',
        'export const pic=new URL("./ui/p.png",import.meta.url)','export { x,y,React }'].join(';\n'),
      'src/shared/gz.d.ts':'declare module "*?gz" { const url: string; export default url; }',
      'src/shared/design.css':'@import "tailwindcss" source(none);\n@import "./ui/y.css";\n@font-face{src:url("@fontsource-variable/inter/files/inter.woff2")}\n.a{background:url(data:image/png;base64,AAAA);fill:url(#g)}',
    },root=>expect(()=>checkSharedBoundaries(root)).not.toThrow());
  });
  it('refuses every route out: relative and root-absolute paths, wildcard patterns and their base, stylesheets, new URL, require',()=>{
    escapes({'src/shared/a.ts':'import "../app/App";'});
    escapes({'src/shared/a.ts':'export { secret } from "/src/app/Secret";'},/escapes shared boundary: src\/shared\/a\.ts -> src\/app\/Secret/);
    escapes({'src/shared/a.ts':'import.meta.glob("/topics/*/Rig.ts");'},/a\.ts -> topics\/\*\/Rig\.ts/);
    escapes({'src/shared/a.ts':'import.meta.glob("./*.ts",{base:"../../topics/M01-links-joints"});'});
    escapes({'src/shared/a.ts':'import.meta.glob("./*/../../app/*.tsx");'});
    escapes({'src/shared/a.mts':'export const late=n=>import(`../app/${n}.tsx`);'});
    escapes({'src/shared/a.ts':'export const pic=new URL("../app/logo.png",import.meta.url);'});
    escapes({'src/shared/a.ts':'const m=require("../../topics/M01-links-joints/model");export { m };'});
    escapes({'src/shared/a.ts':'export type T=import("../topic-registry").T;'});
    escapes({'src/shared/b.css':'@import"../app/app.css";'});
    escapes({'src/shared/b.css':'.a{background:url(../../topics/M01-links-joints/assets/p.jpg)}'});
    escapes({'src/shared/b.pcss':'.a{background:image-set("../../topics/M01-links-joints/assets/p.jpg" 1x)}'});
  });
  it('refuses a module that is not named by a plain string, and a path in the wrong letter case',()=>{
    escapes({'src/shared/a.ts':'export const late=n=>import(n);'},/Computed import in shared src\/shared\/a\.ts/);
    escapes({'src/shared/a.ts':'import.meta.glob("./*.ts",options);'},/Computed import in shared/);
    escapes({'src/shared/a.ts':'import { x } from "./UI/x";export { x };'},/letter case/);
  });
  it('this repository: src/shared passes',()=>expect(()=>checkSharedBoundaries('.')).not.toThrow());
});
describe('station assets: the borrower is charged whichever way it names the file',()=>{
  const plant={plantVisit:{visualizationPolicy:'3d-primary'}},own=sample('M04','draft',plant),borrower=sample('M01','draft',plant);
  const withPlant=m=>manifestSource(m)+'\nexport const loadPlant = () => import("./Plant");',dir=m=>'topics/'+m.directory;
  const owner={[dir(own)+'/topic.ts']:withPlant(own),[dir(own)+'/Plant.tsx']:'export default 1;',[dir(own)+'/assets/engine-casting.glb']:'',[dir(own)+'/assets/engine-house.hdr']:'',
    [dir(own)+'/assets/engine-plate.jpg']:'',[dir(own)+'/assets/engine-spare.jpg']:'',[dir(borrower)+'/topic.ts']:withPlant(borrower)};
  it('follows a root-absolute path, a wildcard pattern and a stylesheet url() to another topic\'s plant files',()=>{
    inRepo({...owner,
      [dir(borrower)+'/Plant.tsx']:'import plate from "/'+dir(own)+'/assets/engine-plate.jpg?url";\nconst castings=import.meta.glob("../'+own.directory+'/assets/engine-*.glb",{query:"?gz"});\nimport "./plant.css";export { plate,castings };',
      [dir(borrower)+'/plant.css']:'.room{background:url(../'+own.directory+'/assets/engine-house.hdr)}',
    },root=>expect(stationAssets(root,readManifests(root)).M01).toEqual(['engine-casting.glb','engine-house.hdr','engine-plate.jpg']));
  });
  it('follows a wildcard pattern with a base, a .pcss stylesheet and image-set() to another topic\'s plant files',()=>{
    inRepo({...owner,
      [dir(borrower)+'/Plant.tsx']:'const castings=import.meta.glob("./*.glb",{base:"../'+own.directory+'/assets",query:"?gz"});\nimport "./borrow.pcss";\nimport "./plant.css";export { castings };',
      [dir(borrower)+'/borrow.pcss']:'.room{background:url(../'+own.directory+'/assets/engine-house.hdr)}',
      [dir(borrower)+'/plant.css']:'.plate{background:image-set("../'+own.directory+'/assets/engine-plate.jpg" 1x)}',
    },root=>expect(stationAssets(root,readManifests(root)).M01).toEqual(['engine-casting.glb','engine-house.hdr','engine-plate.jpg']));
    inRepo({...owner,[dir(borrower)+'/Plant.tsx']:'export const all=import.meta.glob("./*.glb",options);'},root=>expect(()=>stationAssets(root,readManifests(root))).toThrow(/Cannot follow[^]*M01/));
  });
  it('fails, and does not leave a file out silently, when the Plant visit names a module it cannot follow',()=>{
    inRepo({...owner,[dir(borrower)+'/Plant.tsx']:'export const late=name=>import(name);'},root=>expect(()=>stationAssets(root,readManifests(root))).toThrow(/Cannot follow[^]*M01/));
    inRepo({...owner,[dir(borrower)+'/Plant.tsx']:'export const all=import.meta.glob("/**/*.jpg");'},root=>expect(()=>stationAssets(root,readManifests(root))).toThrow(/Cannot follow[^]*M01/));
  });
});
// A shared exhibit (owner direction of 22 December 2026): the engine of stations 1 and 4 lives in src/shared/plant/engine, so its plant files are no
// topic's own. A station still pays for every plant file it loads, wherever the file lives. The check named "build check" below is the one in
// scripts/verify-dist.mjs ("Plant asset claimed by no station"), written out here with the same two functions it uses, because that script needs a build.
describe('station assets: a shared exhibit is charged to the stations that load it, and to no other',()=>{
  const plant={plantVisit:{visualizationPolicy:'3d-primary'}},first=sample('M01','draft',plant),fourth=sample('M04','draft',plant),other=sample('M02','draft',plant),bench=sample('K01','draft',plant);
  const withPlant=m=>manifestSource(m)+'\nexport const loadPlant = () => import("./Plant");',dir=m=>'topics/'+m.directory,exhibit='src/shared/plant/engine';
  const stations={
    [dir(first)+'/topic.ts']:withPlant(first),
    [dir(first)+'/Plant.tsx']:'import { SETTING } from "../../'+exhibit+'/setting";\nconst scene=()=>import("./PlantScene");export { SETTING,scene };',
    [dir(first)+'/PlantScene.tsx']:'import { Room } from "../../'+exhibit+'/EngineScene";export default Room;',
    [dir(fourth)+'/topic.ts']:withPlant(fourth),
    [dir(fourth)+'/Plant.tsx']:'import { SETTING } from "../../'+exhibit+'/setting";\nimport { Room } from "../../'+exhibit+'/EngineScene";export { SETTING,Room };',
    [dir(fourth)+'/assets/stroke-plate.jpg']:'',
    [dir(other)+'/topic.ts']:withPlant(other),
    [dir(other)+'/Plant.tsx']:'import table from "./assets/fixture-table.glb?gz";\nimport { stage } from "../../src/shared/plant/stage";export { table,stage };',
    [dir(other)+'/assets/fixture-table.glb']:'',
    [dir(bench)+'/topic.ts']:withPlant(bench),
    [dir(bench)+'/Plant.tsx']:'import { stage } from "../../src/shared/plant/stage";export default stage;',
    'src/shared/plant/stage.ts':'import studio from "./assets/'+EVERY_STATION_ASSET+'?gz";export const stage=studio;',
    ['src/shared/plant/assets/'+EVERY_STATION_ASSET]:'',
  };
  const shared={
    [exhibit+'/EngineScene.tsx']:'import casting from "./assets/engine-casting.glb?gz";\nimport plate from "./assets/engine-plate.jpg?url";\nimport { stage } from "../stage";export const Room=[casting,plate,stage];',
    [exhibit+'/setting.ts']:'import light from "./assets/engine-house.hdr?gz";export const SETTING=light;',
    [exhibit+'/assets/engine-casting.glb']:'',[exhibit+'/assets/engine-plate.jpg']:'',[exhibit+'/assets/engine-house.hdr']:'',
    [exhibit+'/assets/PROVENANCE.md']:'',[exhibit+'/assets/src/engine.py']:'',
  };
  const engine=['engine-casting.glb','engine-house.hdr','engine-plate.jpg'];
  // the build's plant files, as verify-dist.mjs sees them: [path, gzip size]
  const built=list=>list.map(([path,gzipBytes])=>({path,bytes:gzipBytes,gzipBytes}));
  const engineBuilt=[['assets/engine-casting.glb-AAAAAAAA.gz',1000],['assets/engine-house.hdr-BBBBBBBB.gz',300],['assets/engine-plate-CCCCCCCC.jpg',70]];
  const allBuilt=built([...engineBuilt,['assets/'+EVERY_STATION_ASSET+'-DDDDDDDD.gz',20],['assets/fixture-table.glb-EEEEEEEE.gz',4000],['assets/stroke-plate-FFFFFFFF.jpg',5]]);
  /** The build check of scripts/verify-dist.mjs: the plant files that the transfer script does not charge to every station and that no station's list names. */
  const unclaimed=(files,lists)=>files.filter(f=>!isShared(f)&&!Object.values(lists).some(names=>names.includes(sourceName(f)))).map(f=>f.path);
  it('two stations that reach the same shared plant files are both charged for them, and the build check finds every file claimed',()=>{
    inRepo({...stations,...shared},root=>{
      const lists=stationAssets(root,readManifests(root));
      expect(lists).toEqual({K01:[],M01:engine,M02:['fixture-table.glb'],M04:[...engine,'stroke-plate.jpg']});
      expect(unclaimed(allBuilt,lists)).toEqual([]);
    });
  });
  it('a station is not charged for a shared plant file that only another station reaches',()=>{
    inRepo({...stations,...shared},root=>{
      const lists=stationAssets(root,readManifests(root)),{gzipStations}=stationTransfer(allBuilt,lists,10000);
      for(const name of engine){expect(lists.M02).not.toContain(name);expect(lists.K01).not.toContain(name);}
      expect(gzipStations.M01).toBe(10000+1000+300+70+20);   // all lazy code, the three engine files once each, the studio map once
      expect(gzipStations.M04).toBe(10000+1000+300+70+5+20); // the same, and its own plate
      expect(gzipStations.M02).toBe(10000+4000+20);
      expect(gzipStations.K01).toBe(10000+20);
    });
  });
  it('the file the transfer script charges to every station is in no station\'s list, so it is counted once',()=>{
    inRepo({...stations,...shared},root=>{
      const lists=stationAssets(root,readManifests(root));
      expect(isShared(allBuilt[3])).toBe(true);
      for(const names of Object.values(lists))expect(names).not.toContain(EVERY_STATION_ASSET);
      // every station reaches the studio map (through the shared stage); and had a list named it, the transfer script would still count it once
      const listed=Object.fromEntries(Object.entries(lists).map(([id,names])=>[id,[...names,EVERY_STATION_ASSET]]));
      expect(stationTransfer(allBuilt,listed,10000).gzipStations).toEqual(stationTransfer(allBuilt,lists,10000).gzipStations);
    });
  });
  it('a shared plant file that no station reaches is in no list, and the build check still stops on it',()=>{
    inRepo({...stations,...shared,[exhibit+'/assets/engine-spare.jpg']:'',[exhibit+'/spare.ts']:'import spare from "./assets/engine-spare.jpg?url";export default spare;'},root=>{
      const lists=stationAssets(root,readManifests(root));
      for(const names of Object.values(lists))expect(names).not.toContain('engine-spare.jpg');
      expect(unclaimed([...allBuilt,...built([['assets/engine-spare-GGGGGGGG.jpg',9]])],lists)).toEqual(['assets/engine-spare-GGGGGGGG.jpg']);
    });
    // and with no station reaching the exhibit at all, every one of its built files is unclaimed
    inRepo({...stations,...shared,[dir(first)+'/Plant.tsx']:'export default 1;',[dir(fourth)+'/Plant.tsx']:'export default 4;'},root=>{
      const lists=stationAssets(root,readManifests(root));
      expect(lists).toEqual({K01:[],M01:[],M02:['fixture-table.glb'],M04:['stroke-plate.jpg']});
      expect(unclaimed(allBuilt,lists)).toEqual(engineBuilt.map(([path])=>path));
    });
  });
  it('follows every route inside src/shared too: a wildcard pattern with a base, a root-absolute path, a stylesheet url() and image-set()',()=>{
    inRepo({...stations,...shared,
      [exhibit+'/EngineScene.tsx']:'const castings=import.meta.glob("./*.glb",{base:"./assets",query:"?gz"});\nimport "./exhibit.css";\nimport "./plate.pcss";export const Room=castings;',
      [exhibit+'/exhibit.css']:'.room{background:url(./assets/engine-house.hdr)}',
      [exhibit+'/plate.pcss']:'.plate{background:image-set("/'+exhibit+'/assets/engine-plate.jpg" 1x)}',
      [exhibit+'/setting.ts']:'export const SETTING=1;',
    },root=>{
      const lists=stationAssets(root,readManifests(root));
      expect(lists.M01).toEqual(engine);expect(lists.M04).toEqual([...engine,'stroke-plate.jpg']);expect(lists.M02).toEqual(['fixture-table.glb']);
    });
    // a topic file may also name a shared plant file itself, by a pattern or a root-absolute path
    inRepo({...stations,...shared,
      [dir(other)+'/Plant.tsx']:'const all=import.meta.glob("../../'+exhibit+'/assets/engine-*.glb",{query:"?gz"});\nimport plate from "/'+exhibit+'/assets/engine-plate.jpg?url";export { all,plate };',
    },root=>expect(stationAssets(root,readManifests(root)).M02).toEqual(['engine-casting.glb','engine-plate.jpg','fixture-table.glb']));
    inRepo({...stations,...shared,[exhibit+'/EngineScene.tsx']:'export const late=name=>import(name);'},root=>expect(()=>stationAssets(root,readManifests(root))).toThrow(/Cannot follow[^]*EngineScene/));
  });
  it('this repository: stations 1 and 4 are charged the same engine files, and every plant file under src/shared is charged to someone',()=>{
    const lists=stationAssets('.',readManifests('.')),files=readdirSync('src/shared',{recursive:true,withFileTypes:true}).filter(e=>e.isFile()&&/\.(?:jpg|glb|hdr)$/.test(e.name)).map(e=>e.name);
    expect(lists.M01).toEqual(['engine-casting-base.jpg','engine-casting-orm.jpg','engine-casting.glb','engine-house-plate.jpg','engine-house.hdr']);
    expect(lists.M04).toEqual(lists.M01);
    expect(files).toContain(EVERY_STATION_ASSET);
    for(const name of files)expect(name===EVERY_STATION_ASSET||Object.values(lists).some(names=>names.includes(name)),name).toBe(true);
    for(const [id,names] of Object.entries(lists))if(id!=='M01'&&id!=='M04')for(const name of lists.M01)expect(names,id).not.toContain(name);
  });
});

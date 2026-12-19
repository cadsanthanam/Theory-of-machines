import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync, lstatSync } from 'node:fs';
import { resolve, relative, sep, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import { catalogueEntrySchema, familyOf, topicMetadataSchema } from '../src/shared/catalogue.ts';

const tableHeader='| ID / title | Source / priority | Interaction and outputs (candidate) | Learner task (candidate) |';
const fail=(message)=>{throw new Error(message)};
const unique=(list,label)=>{if(new Set(list).size!==list.length)fail('Duplicate '+label)};

export function parseCatalogue(markdown){
  const lines=markdown.split(/\r?\n/);
  const start=lines.indexOf(tableHeader);
  if(start<0||lines.lastIndexOf(tableHeader)!==start||lines[start+1]!=='|---|---|---|---|')fail('Invalid catalogue table header');
  const entries=[];
  for(let i=start+2;i<lines.length&&lines[i].startsWith('|');i++){
    const line=lines[i];
    if(!line.endsWith('|'))fail('Malformed catalogue row '+(i+1));
    const cells=line.slice(1,-1).split('|').map(x=>x.trim());
    if(cells.length!==4||cells.some(x=>!x))fail('Malformed catalogue row '+(i+1));
    const match=/^([MKGCFDV][0-9]{2})\s+(.+)$/.exec(cells[0]);
    if(!match)fail('Invalid catalogue ID/title at row '+(i+1));
    const [,id,title]=match;
    entries.push(catalogueEntrySchema.parse({id,title,family:familyOf(id)}));
  }
  if(!entries.length)fail('Empty catalogue');
  unique(entries.map(x=>x.id),'catalogue ID');
  unique(entries.map(x=>x.title.toLowerCase()),'catalogue title');
  const allRows=lines.filter(x=>/^\|\s*[MKGCFDV][0-9]{2}\s/.test(x));
  if(allRows.length!==entries.length)fail('Unexpected topic rows outside catalogue table');
  return entries;
}
function unwrap(node){
  while(ts.isAsExpression(node)||ts.isSatisfiesExpression(node)||ts.isParenthesizedExpression(node))node=node.expression;
  return node;
}
function literal(node){
  node=unwrap(node);
  if(ts.isStringLiteral(node)||ts.isNoSubstitutionTemplateLiteral(node))return node.text;
  if(ts.isNumericLiteral(node)){const value=Number(node.text);if(!Number.isFinite(value))fail('Invalid number');return value;}
  if(node.kind===ts.SyntaxKind.TrueKeyword)return true;
  if(node.kind===ts.SyntaxKind.FalseKeyword)return false;
  if(node.kind===ts.SyntaxKind.NullKeyword)return null;
  if(ts.isArrayLiteralExpression(node))return node.elements.map(literal);
  if(ts.isObjectLiteralExpression(node)){
    const out=Object.create(null);
    for(const p of node.properties){
      if(!ts.isPropertyAssignment(p)||!(ts.isIdentifier(p.name)||ts.isStringLiteral(p.name)))fail('Metadata must be literal data');
      const key=p.name.text;
      if(['__proto__','prototype','constructor'].includes(key)||Object.hasOwn(out,key))fail('Unsafe or duplicate metadata key '+key);
      out[key]=literal(p.initializer);
    }
    return out;
  }
  return fail('Metadata must be literal data, not executable expressions');
}
function parseSource(source,path){
  const tree=ts.createSourceFile(path,source,ts.ScriptTarget.Latest,true,ts.ScriptKind.TS);
  if(tree.parseDiagnostics.length)fail('Invalid manifest syntax '+path);
  return tree;
}
function exportedConsts(tree,name){
  return tree.statements.flatMap(s=>ts.isVariableStatement(s)&&s.modifiers?.some(m=>m.kind===ts.SyntaxKind.ExportKeyword)&&(s.declarationList.flags&ts.NodeFlags.Const)
    ?s.declarationList.declarations.filter(d=>ts.isIdentifier(d.name)&&d.name.text===name):[]);
}
function verifyLoader(tree,name,required){
  const declarations=exportedConsts(tree,name);
  if(!required){if(declarations.length)fail('Unexpected loader '+name);return;}
  if(declarations.length!==1||!declarations[0].initializer)fail('Missing explicit loader '+name);
  const init=unwrap(declarations[0].initializer);
  if(!ts.isArrowFunction(init)||init.parameters.length!==0||!ts.isCallExpression(init.body)||init.body.expression.kind!==ts.SyntaxKind.ImportKeyword||init.body.arguments.length!==1||!ts.isStringLiteral(init.body.arguments[0]))fail('Loader must be a direct lazy import: '+name);
  const target=init.body.arguments[0].text;
  if(!/^\.\/[A-Za-z0-9_-]+(?:\/[A-Za-z0-9_-]+)*(?:\.(?:ts|tsx))?$/.test(target)||target.split('/').some(x=>['reference','tests','assets'].includes(x)))fail('Unsafe loader target '+target);
}
export function parseManifest(source,path='topic.ts'){
  const tree=parseSource(source,path);
  const metadata=exportedConsts(tree,'metadata');
  if(metadata.length!==1||!metadata[0].initializer)fail('Manifest requires one exported const metadata');
  const parsed=topicMetadataSchema.parse(literal(metadata[0].initializer));
  verifyLoader(tree,'load',true);
  verifyLoader(tree,'load3D',parsed.visualizationPolicy!=='2d-only');
  verifyLoader(tree,'loadPlant',Boolean(parsed.plantVisit));
  unique(parsed.prerequisites,'prerequisite');
  unique(parsed.objectives.map(x=>x.id),'objective');
  unique(parsed.modelDependencies.map(x=>x.topicId),'model dependency');
  unique(parsed.refresherPrerequisites??[],'refresher prerequisite');
  if((parsed.refresherPrerequisites??[]).some(x=>!parsed.prerequisites.includes(x)))fail('Refresher must correspond to a prerequisite');
  return parsed;
}
// Draft topics the owner has authorised for the preview-only review build (M05: shaper pilot, chapter SSOT AM-11;
// K01: owner word of 18 December 2026, "yes i approve, proceed and implement chapter 2", so that Chapter 2 can be seen in the review build).
export const REVIEW_AUTHORIZED=['M01','M02','M03','M04','M05','M06','M07','M08','K01','K02','K03','K04','K05','K06','K07'];
export function selectRegistry(catalogue,manifests,{mode='production',previewIds=[],reviewIds=[]}={}){
  if(!['production','preview'].includes(mode))fail('Unknown build mode');
  if(mode==='production'&&(previewIds.length||reviewIds.length))fail('Preview allowlist in production');
  unique(previewIds,'preview allowlist ID');
  unique(reviewIds,'review allowlist ID');
  for(const id of reviewIds)if(!REVIEW_AUTHORIZED.includes(id))fail('No owner-authorized draft review for '+id);
  const cat=new Map(catalogue.map(x=>[x.id,x]));
  const byId=new Map();
  for(const m of manifests){
    const x=m.metadata,c=cat.get(x.id);
    if(!c||c.title!==x.title||c.family!==x.family||m.directory!==x.id+'-'+x.slug||byId.has(x.id))fail('Manifest/catalogue identity mismatch '+x.id);
    byId.set(x.id,m);
    for(const p of x.prerequisites)if(!cat.has(p)||p===x.id)fail('Unknown/self prerequisite '+p);
    for(const d of x.modelDependencies)if(!cat.has(d.topicId)||d.topicId===x.id)fail('Unknown/self model dependency '+d.topicId);
  }
  for(const id of previewIds)if(byId.get(id)?.metadata.status!=='ready')fail('Preview allowlist requires ready manifest '+id);
  for(const id of reviewIds)if(byId.get(id)?.metadata.status!=='draft')fail('Draft review requires an existing draft '+id);
  const eligible=manifests.filter(m=>m.metadata.status==='release-enabled'||(mode==='preview'&&(previewIds.includes(m.metadata.id)||reviewIds.includes(m.metadata.id))));
  const eligibleIds=new Set(eligible.map(m=>m.metadata.id));
  for(const m of manifests){
    for(const d of m.metadata.modelDependencies){
      const owner=byId.get(d.topicId)?.metadata;
      if(!owner||owner.modelApiVersion!==d.apiVersion)fail('Unresolved owner API '+d.topicId);
    }
  }
  for(const m of eligible){
    const x=m.metadata;
    for(const p of x.prerequisites)if(!eligibleIds.has(p)&&!x.refresherPrerequisites?.includes(p))fail('Unavailable prerequisite '+p);
    for(const d of x.modelDependencies)if(!eligibleIds.has(d.topicId))fail('Unavailable model owner '+d.topicId);
  }
  const visiting=new Set(),done=new Set();
  function visit(id){
    if(done.has(id))return;
    if(visiting.has(id))fail('Topic dependency cycle '+id);
    visiting.add(id);
    const x=byId.get(id)?.metadata;
    if(x)for(const p of [...x.prerequisites,...x.modelDependencies.map(d=>d.topicId)])if(byId.has(p))visit(p);
    visiting.delete(id);done.add(id);
  }
  for(const id of byId.keys())visit(id);
  return eligible.sort((a,b)=>catalogue.findIndex(x=>x.id===a.metadata.id)-catalogue.findIndex(x=>x.id===b.metadata.id));
}
function walk(directory){
  if(!existsSync(directory))return [];
  return readdirSync(directory,{withFileTypes:true}).flatMap(e=>{
    const p=resolve(directory,e.name);
    if(e.isSymbolicLink())fail('Symlink forbidden in source '+p);
    if(e.isDirectory())return walk(p);
    return /\.(ts|tsx)$/.test(e.name)?[p]:[];
  });
}
export function checkSharedBoundaries(root){
  const shared=resolve(root,'src/shared');
  for(const file of walk(shared)){
    const tree=ts.createSourceFile(file,readFileSync(file,'utf8'),ts.ScriptTarget.Latest,true);
    function inspect(node){
      let spec;
      if((ts.isImportDeclaration(node)||ts.isExportDeclaration(node))&&node.moduleSpecifier&&ts.isStringLiteral(node.moduleSpecifier))spec=node.moduleSpecifier.text;
      if(ts.isCallExpression(node)&&node.expression.kind===ts.SyntaxKind.ImportKeyword){
        if(node.arguments.length!==1||!ts.isStringLiteral(node.arguments[0]))fail('Computed import in shared '+file);
        spec=node.arguments[0].text;
      }
      if(spec?.startsWith('.')){
        const target=resolve(dirname(file),spec);
        if(target!==shared&&!target.startsWith(shared+sep))fail('Shared import escapes shared boundary: '+relative(root,file));
      }
      ts.forEachChild(node,inspect);
    }
    inspect(tree);
  }
}
export function generate(root,{mode='production',previewIds=[],reviewIds=[]}={}){
  const catalogue=parseCatalogue(readFileSync(resolve(root,'TOPICS.md'),'utf8'));
  const topics=resolve(root,'topics');
  const manifests=[];
  for(const e of readdirSync(topics,{withFileTypes:true})){
    if(e.isSymbolicLink())fail('Symlink forbidden in topics');
    if(!e.isDirectory())continue;
    const p=resolve(topics,e.name,'topic.ts');
    if(!existsSync(p))continue;
    if(!lstatSync(p).isFile()||lstatSync(p).isSymbolicLink())fail('Unsafe manifest '+p);
    manifests.push({directory:e.name,metadata:parseManifest(readFileSync(p,'utf8'),p)});
  }
  const eligible=selectRegistry(catalogue,manifests,{mode,previewIds,reviewIds});
  checkSharedBoundaries(root);
  mkdirSync(resolve(root,'src'),{recursive:true});
  writeFileSync(resolve(root,'src/course-catalogue.ts'),'// Generated from TOPICS.md; do not edit.\nimport type { CatalogueEntry } from "./shared/catalogue";\nexport const courseCatalogue = '+JSON.stringify(catalogue,null,2)+' as const satisfies readonly CatalogueEntry[];\n');
  const rows=eligible.map(m=>'{ metadata: '+JSON.stringify(m.metadata)+', load: () => import("../topics/'+m.directory+'/topic") }');
  // Do not even emit a dynamic import for the review chapter in other builds.
  const hasK=mode==='preview'&&['K01','K02','K03','K04','K05','K06','K07'].every(id=>eligible.some(m=>m.metadata.id===id&&m.metadata.plantVisit));
  const kLoader=hasK?'() => import("./app/ChapterK")':'null';
  writeFileSync(resolve(root,'src/topic-registry.ts'),'// Generated eligible entries only; do not edit.\nimport type { TopicRegistryEntry } from "./shared/catalogue";\nexport const topicRegistry: readonly TopicRegistryEntry[] = [\n'+rows.join(',\n')+'\n];\nexport const loadKinematics: null | (()=>Promise<{default: import("react").ComponentType}>) = '+kLoader+';\n');
  return {catalogueCount:catalogue.length,eligibleCount:eligible.length,mode};
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const root=fileURLToPath(new URL('../',import.meta.url));
  const mode=process.env.TOMM_BUILD_MODE??'production';
  const previewIds=(process.env.TOMM_PREVIEW_IDS??'').split(',').filter(Boolean);
  console.log('Generated catalogue/registry',JSON.stringify(generate(root,{mode,previewIds,reviewIds:mode==='preview'?REVIEW_AUTHORIZED:[]})));
}

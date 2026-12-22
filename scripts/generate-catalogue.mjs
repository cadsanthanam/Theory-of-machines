import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync, lstatSync } from 'node:fs';
import { resolve, relative, sep, dirname, basename } from 'node:path';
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
  if(!required){if(declarations.length)fail('Unexpected loader '+name);return null;}
  if(declarations.length!==1||!declarations[0].initializer)fail('Missing explicit loader '+name);
  const init=unwrap(declarations[0].initializer);
  if(!ts.isArrowFunction(init)||init.parameters.length!==0||!ts.isCallExpression(init.body)||init.body.expression.kind!==ts.SyntaxKind.ImportKeyword||init.body.arguments.length!==1||!ts.isStringLiteral(init.body.arguments[0]))fail('Loader must be a direct lazy import: '+name);
  const target=init.body.arguments[0].text;
  if(!/^\.\/[A-Za-z0-9_-]+(?:\/[A-Za-z0-9_-]+)*(?:\.(?:ts|tsx))?$/.test(target)||target.split('/').some(x=>['reference','tests','assets'].includes(x)))fail('Unsafe loader target '+target);
  return target;
}
/** The module a manifest's lazy loader names, for example "./Plant" for loadPlant. Fails if the loader is missing or is not a direct lazy import. */
export function loaderTarget(source,name,path='topic.ts'){return verifyLoader(parseSource(source,path),name,true);}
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
function walk(directory,pattern=/\.(ts|tsx)$/){
  if(!existsSync(directory))return [];
  return readdirSync(directory,{withFileTypes:true}).flatMap(e=>{
    const p=resolve(directory,e.name);
    if(e.isSymbolicLink())fail('Symlink forbidden in source '+p);
    if(e.isDirectory())return walk(p,pattern);
    return pattern.test(e.name)?[p]:[];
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
// ---- Topic boundaries (master SSOT A3) ------------------------------------------------------------------------------------------------------------
// A3: "Topic-to-topic imports allowed only via declared owner public model APIs", and src/app loads topics, never the other way round.
// What this check enforces for every code file under topics/<A>/:
//   1. It may not import anything under src/app.
//   2. It may import from another topic B only B's public model (topics/<B>/model, or topics/<B>/model/index when the model is a folder),
//      and only if A's manifest names B in modelDependencies.
//   3. Test files (topics/<A>/tests/**) follow the same rules with one difference, which is this tool's rule and not a sentence of A3: a test may
//      import another topic's public model without a declared dependency, because a cross-check in a test ships nothing and adds no runtime edge.
//      A test may still not import any other module of another topic, nor src/app.
// Imports of src/shared, of packages and of the topic's own files are not this check's business.
// Existing violations are listed one per line in the baseline file. The check fails on a violation that is not listed and on a listed line that
// no longer matches an import, so the list can only shrink. The baseline is a record of exceptions awaiting the owner, not an approval.
export const BOUNDARY_BASELINE='scripts/topic-boundary-baseline.txt';
const TOPIC_DIRECTORY=/^([MKGCFDV][0-9]{2})-/;
const CODE=/\.(?:[cm]?[jt]s|[jt]sx)$/;
const slash=p=>p.split(sep).join('/');
const withoutQuery=spec=>spec.replace(/[?#].*$/,'');
/**
 * Every module a source file names: static imports, re-exports, dynamic import(), import types, import x = require(), require("..."),
 * import.meta.glob patterns (cut before the first wildcard) and new URL("...", import.meta.url). A module that is not named by a plain string fails,
 * because its boundary could not be checked.
 */
export function moduleSpecifiers(file,source=readFileSync(file,'utf8')){
  const tree=ts.createSourceFile(file,source,ts.ScriptTarget.Latest,true),out=[];
  const plain=node=>node&&(ts.isStringLiteral(node)||ts.isNoSubstitutionTemplateLiteral(node))?node.text:fail('Computed import in '+file+': name the module with a plain string');
  const importMeta=node=>ts.isMetaProperty(node)&&node.keywordToken===ts.SyntaxKind.ImportKeyword;
  const beforeWildcard=pattern=>{const parts=pattern.replace(/^!/,'').split('/'),stop=parts.findIndex(x=>/[*{[]/.test(x));return (stop<0?parts:parts.slice(0,stop)).join('/');};
  function inspect(node){
    if((ts.isImportDeclaration(node)||ts.isExportDeclaration(node))&&node.moduleSpecifier)out.push(plain(node.moduleSpecifier));
    else if(ts.isImportEqualsDeclaration(node)&&ts.isExternalModuleReference(node.moduleReference))out.push(plain(node.moduleReference.expression));
    else if(ts.isImportTypeNode(node))out.push(plain(ts.isLiteralTypeNode(node.argument)?node.argument.literal:undefined));
    else if(ts.isCallExpression(node)){
      const callee=node.expression,first=node.arguments[0];
      if(callee.kind===ts.SyntaxKind.ImportKeyword)out.push(plain(first));
      else if(ts.isIdentifier(callee)&&callee.text==='require'&&first&&ts.isStringLiteral(first))out.push(first.text);
      else if(ts.isPropertyAccessExpression(callee)&&importMeta(callee.expression)&&/^glob/.test(callee.name.text))
        for(const pattern of first&&ts.isArrayLiteralExpression(first)?first.elements:[first])out.push(beforeWildcard(plain(pattern)));
    }
    else if(ts.isNewExpression(node)&&ts.isIdentifier(node.expression)&&node.expression.text==='URL'&&node.arguments?.length===2
      &&ts.isPropertyAccessExpression(node.arguments[1])&&node.arguments[1].name.text==='url'&&importMeta(node.arguments[1].expression))out.push(plain(node.arguments[0]));
    ts.forEachChild(node,inspect);
  }
  inspect(tree);
  return out;
}
/** Every import under topics/ that breaks the rules above, sorted: {importer, imported, reason}, both paths relative to the repository root. */
export function findBoundaryViolations(root,manifests){
  const topics=resolve(root,'topics'),found=new Map();
  if(!existsSync(topics))return [];
  const declared=new Map(manifests.map(m=>[m.directory,new Set(m.metadata.modelDependencies.map(d=>d.topicId))]));
  for(const e of readdirSync(topics,{withFileTypes:true})){
    if(!e.isDirectory()||!TOPIC_DIRECTORY.test(e.name))continue;
    const home=resolve(topics,e.name);
    for(const file of walk(home,CODE)){
      const importer=slash(relative(root,file)),isTest=slash(relative(home,file)).startsWith('tests/');
      for(const raw of moduleSpecifiers(file)){
        const spec=withoutQuery(raw);
        const target=spec.startsWith('.')?resolve(dirname(file),spec):spec.startsWith('/')?resolve(root,'.'+spec):null;
        if(!target)continue;
        const imported=slash(relative(root,target)).replace(CODE,'');
        let reason=null;
        if(imported==='src/app'||imported.startsWith('src/app/'))reason='a topic may not import the application shell (src/app)';
        else if(imported.startsWith('topics/')){
          const [,other,...rest]=imported.split('/'),id=TOPIC_DIRECTORY.exec(other??'')?.[1],inner=rest.join('/');
          if(!id||other===e.name)continue;
          if(inner!=='model'&&inner!=='model/index')reason='only the model of another topic may be imported';
          else if(!isTest&&!declared.get(e.name)?.has(id))reason=id+' is not in the modelDependencies of '+e.name;
        }
        if(reason)found.set(importer+' -> '+imported,{importer,imported,reason});
      }
    }
  }
  return [...found.keys()].sort().map(k=>found.get(k));
}
/** The baseline's entries, "importer -> imported" one per line; blank lines and lines starting with # are ignored. */
export function parseBoundaryBaseline(text){
  const entries=[];
  text.split(/\r?\n/).forEach((line,i)=>{
    const entry=line.trim();
    if(!entry||entry.startsWith('#'))return;
    if(!/^\S+ -> \S+$/.test(entry))fail('Malformed line '+(i+1)+' in '+BOUNDARY_BASELINE+': expected "importer -> imported"');
    entries.push(entry);
  });
  unique(entries,'topic boundary baseline entry');
  return entries;
}
/** Fails on a violation the baseline does not list and on a baseline line that matches no import any more. Returns the number of listed exceptions. */
export function checkTopicBoundaries(root,manifests,baselineText=''){
  const found=findBoundaryViolations(root,manifests),known=new Set(parseBoundaryBaseline(baselineText)),key=v=>v.importer+' -> '+v.imported;
  const fresh=found.filter(v=>!known.has(key(v))),present=new Set(found.map(key)),stale=[...known].filter(k=>!present.has(k));
  if(fresh.length||stale.length)fail(['Topic boundary check failed (master SSOT A3).',
    ...(fresh.length?['New violation(s). Remove the import; do not add it to '+BOUNDARY_BASELINE+' without the owner\'s word:',...fresh.map(v=>'  '+key(v)+'   ('+v.reason+')')]:[]),
    ...(stale.length?['Baseline line(s) that match no import any more. Delete them from '+BOUNDARY_BASELINE+' (the list only shrinks):',...stale.map(k=>'  '+k)]:[])].join('\n'));
  return found.length;
}
// ---- Station assets --------------------------------------------------------------------------------------------------------------------------------
const PLANT_ASSET=/\.(?:jpg|glb|hdr)$/;
function resolveModule(target){
  for(const candidate of [target,target+'.ts',target+'.tsx',resolve(target,'index.ts'),resolve(target,'index.tsx')])if(existsSync(candidate)&&lstatSync(candidate).isFile())return candidate;
  return null;
}
/**
 * For every topic that declares a Plant visit, the file names of the plant assets (.jpg, .glb, .hdr) its station can load: the files in its own assets/
 * folder, and any topic asset its Plant entry reaches through imports (followed through topics/ and src/shared, never through src/app). The second part
 * is what charges a station that borrows another station's scene with that scene's files. The build check (scripts/verify-dist.mjs) uses this list, so a
 * new station needs no script edit.
 * @returns {Record<string,string[]>} station id to sorted asset file names, in the order of `manifests`
 */
export function stationAssets(root,manifests){
  const topics=resolve(root,'topics'),shared=resolve(root,'src/shared'),inside=(p,directory)=>p.startsWith(directory+sep),out={};
  for(const m of manifests){
    if(!m.metadata.plantVisit)continue;
    const home=resolve(topics,m.directory),own=resolve(home,'assets'),names=new Set();
    if(existsSync(own))for(const e of readdirSync(own,{withFileTypes:true}))if(e.isFile()&&PLANT_ASSET.test(e.name))names.add(e.name);
    const entry=resolveModule(resolve(home,loaderTarget(readFileSync(resolve(home,'topic.ts'),'utf8'),'loadPlant')));
    if(!entry)fail('Missing Plant entry for '+m.metadata.id);
    const queue=[entry],seen=new Set();
    while(queue.length){
      const file=queue.pop();
      if(seen.has(file))continue;
      seen.add(file);
      for(const raw of moduleSpecifiers(file)){
        if(!raw.startsWith('.'))continue;
        const target=resolve(dirname(file),withoutQuery(raw));
        if(PLANT_ASSET.test(target)){if(inside(target,topics)&&slash(relative(topics,target)).split('/')[1]==='assets')names.add(basename(target));continue;}
        const next=resolveModule(target);
        if(next&&CODE.test(next)&&(inside(next,topics)||inside(next,shared)))queue.push(next);
      }
    }
    out[m.metadata.id]=[...names].sort();
  }
  return out;
}
/** Reads and validates every topics/<ID>-<slug>/topic.ts. A topic folder without a manifest is a planned topic and is skipped. */
export function readManifests(root){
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
  return manifests;
}
export function generate(root,{mode='production',previewIds=[],reviewIds=[]}={}){
  const catalogue=parseCatalogue(readFileSync(resolve(root,'TOPICS.md'),'utf8'));
  const manifests=readManifests(root);
  const eligible=selectRegistry(catalogue,manifests,{mode,previewIds,reviewIds});
  checkSharedBoundaries(root);
  const baseline=resolve(root,BOUNDARY_BASELINE);
  const boundaryExceptions=checkTopicBoundaries(root,manifests,existsSync(baseline)?readFileSync(baseline,'utf8'):'');
  mkdirSync(resolve(root,'src'),{recursive:true});
  writeFileSync(resolve(root,'src/course-catalogue.ts'),'// Generated from TOPICS.md; do not edit.\nimport type { CatalogueEntry } from "./shared/catalogue";\nexport const courseCatalogue = '+JSON.stringify(catalogue,null,2)+' as const satisfies readonly CatalogueEntry[];\n');
  const rows=eligible.map(m=>'{ metadata: '+JSON.stringify(m.metadata)+', load: () => import("../topics/'+m.directory+'/topic") }');
  // Do not even emit a dynamic import for the review chapter in other builds.
  const hasK=mode==='preview'&&['K01','K02','K03','K04','K05','K06','K07'].every(id=>eligible.some(m=>m.metadata.id===id&&m.metadata.plantVisit));
  const kLoader=hasK?'() => import("./app/ChapterK")':'null';
  writeFileSync(resolve(root,'src/topic-registry.ts'),'// Generated eligible entries only; do not edit.\nimport type { TopicRegistryEntry } from "./shared/catalogue";\nexport const topicRegistry: readonly TopicRegistryEntry[] = [\n'+rows.join(',\n')+'\n];\nexport const loadKinematics: null | (()=>Promise<{default: import("react").ComponentType}>) = '+kLoader+';\n');
  return {catalogueCount:catalogue.length,eligibleCount:eligible.length,mode,boundaryExceptions};
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const root=fileURLToPath(new URL('../',import.meta.url));
  const mode=process.env.TOMM_BUILD_MODE??'production';
  const previewIds=(process.env.TOMM_PREVIEW_IDS??'').split(',').filter(Boolean);
  console.log('Generated catalogue/registry',JSON.stringify(generate(root,{mode,previewIds,reviewIds:mode==='preview'?REVIEW_AUTHORIZED:[]})));
}

import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync, lstatSync } from 'node:fs';
import { resolve, relative, sep, dirname, basename, posix } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import { catalogueEntrySchema, familyOf, topicMetadataSchema } from '../src/shared/catalogue.ts';
import { EVERY_STATION_ASSET } from './station-transfer.mjs';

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
// K01: owner word of 18 December 2026, "yes i approve, proceed and implement chapter 2", so that Chapter 2 can be seen in the review build;
// G01, G02, G03, G04, G05, G06, G07: working decisions of 22 December 2026 under the owner's standing delegation, provisional until the owner and faculty confirm them;
// C01 to C05, F01 to F08, D01 to D12 and V01 to V05: admitted on 30 December 2026 on the owner's word of that day, "i want everything to be pushed to website for
// actual faculty qualification"; every one stays a draft, none is production-eligible, and the faculty review this serves has not happened yet).
export const REVIEW_AUTHORIZED=['M01','M02','M03','M04','M05','M06','M07','M08','K01','K02','K03','K04','K05','K06','K07','G01','G02','G03','G04','G05','G06','G07','C01','C02','C03','C04','C05','F01','F02','F03','F04','F05','F06','F07','F08','D01','D02','D03','D04','D05','D06','D07','D08','D09','D10','D11','D12','V01','V02','V03','V04','V05'];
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
// ---- Topic boundaries (master SSOT A3) ------------------------------------------------------------------------------------------------------------
// A3: "Topic-to-topic imports allowed only via declared owner public model APIs", and src/app loads topics, never the other way round.
// What this check enforces for every code file and stylesheet under topics/ (each folder there, whatever its name, and any loose file):
//   1. A path that leaves the topic's own folder may lead only to src/shared, or to another topic's public model (topics/<B>/model, or
//      topics/<B>/model/index when the model is a folder) when the importer's manifest names B in modelDependencies. Everything else is a
//      violation: src/app, any other file of another topic, a folder under topics/ that is not a topic, src/main, the generated registry and
//      catalogue, the root tests/ folder, anything else in or outside the repository.
//   2. Test files (topics/<A>/tests/**) follow the same rules with one difference, which is this tool's rule and not a sentence of A3: a test may
//      import another topic's public model without a declared dependency, because a cross-check in a test ships nothing and adds no runtime edge.
//      So that the difference cannot leak into shipped code, a file outside tests/ may not import from its own topic's tests/ folder.
//   3. A wildcard pattern (import.meta.glob, or a template string in import() or new URL(), which the build turns into one) must have its fixed
//      part inside the topic's own folder or src/shared, may not step up a folder after its first wildcard, and from a file outside tests/ may not
//      be able to match the tests/ folder. It is judged by what it can match, not by what it matches today.
//   4. A path whose letter case differs from the real folder or file name is a violation of its own (it works on Windows and breaks elsewhere, and
//      would hide the real target from the rules above).
//   5. A module that is not named by a plain string at all (import(variable), require(variable), new URL(variable, import.meta.url)) is reported as
//      "<file> -> (computed:N)", N being how many there are in the file, so a listed file cannot gain another unnoticed. It is an ordinary
//      violation line, not a hard stop: the scan goes on, every problem is reported in one run, and the baseline could carry the line with the
//      owner's word. A hard stop hid every other finding and left the owner no route at all.
//   6. new URL("...", import.meta.url): in shipped code the build bundles the file it names, whatever its kind, so it is an import like any other.
//      In a test file it is path arithmetic (finding the repository root, reading a document or a data file) and is not an import, unless it names
//      a code file or stylesheet by a plain string.
// Packages and addresses with a scheme (data:, https:) are not this check's business.
// Read as module names: import and export ... from, import(), import types, import x = require(), require(), import.meta.glob with its base option,
// new URL(..., import.meta.url), vi.mock and its relatives, /// <reference path>, declare module "...", JSDoc import("...") types and @import tags.
// In stylesheets of every kind the build accepts (.css, .pcss, .postcss, .scss, .sass, .less, .styl, .stylus, .sss): @import (with or without a
// space, with url() or Less options), @use, @forward, @require, @reference, @plugin, @config, url(), image-set() with bare strings, and the CSS-modules forms
// "composes: a from" and "@value v from".
// Spaces in a path are written %20 and the repository root is written ".", so every line has the form the baseline file can hold.
// Known limits, not read: a loader obtained from createRequire, a path assembled in one place and passed to a loader in another (the loader call
// itself is reported as computed), Tailwind's @source (it scans for class names and imports nothing), and files that are neither code nor
// stylesheets. A baseline line is an importer and module pair, so a listed pair can grow in the symbols it uses without failing.
// Existing violations are listed one per line in the baseline file. The check fails on a violation that is not listed and on a listed line that
// no longer matches an import, so the list can only shrink. The baseline is a record of exceptions awaiting the owner, not an approval.
export const BOUNDARY_BASELINE='scripts/topic-boundary-baseline.txt';
const TOPIC_DIRECTORY=/^([MKGCFDV][0-9]{2})-/;
const CODE=/\.(?:[cm]?[jt]s|[jt]sx)$/;
const STYLE=/\.(?:css|pcss|postcss|scss|sass|less|styl|stylus|sss)$/;
const SCANNED=/\.(?:[cm]?[jt]s|[jt]sx|css|pcss|postcss|scss|sass|less|styl|stylus|sss)$/;
const WILDCARD=/[*?{[]/;
const COMPUTED='(computed)';
const MOCK_CALLS=new Set(['mock','doMock','unmock','doUnmock','importActual','importMock','requireActual','requireMock']);
const slash=p=>p.split(sep).join('/');
const withoutQuery=spec=>spec.replace(/[?#].*$/,'');
const within=(p,directory)=>p===directory||p.startsWith(directory+sep);
function styleReferences(source){
  const text=source.replace(/\/\*[^]*?\*\//g,''),out=[];
  // @import "x", @import"x", @import url(x), Less @import (reference) "x", Sass @use and @forward (quoted or not), Stylus @require, Tailwind @reference, @plugin, @config.
  for(const m of text.matchAll(/@(?:import|require|reference|plugin|config|use|forward)(?![\w-])\s*(?:\([^)]*\)\s*)?(?:url\(\s*)?["']?([^"')\s;]+)/g))out.push({spec:m[1],style:'at'});
  for(const m of text.matchAll(/url\(\s*["']?([^"')]+?)["']?\s*\)/g))out.push({spec:m[1].trim(),style:'url'});
  // image-set("a.jpg" 1x, ...) takes bare strings as well as url(); its type("image/jpeg") is not a file.
  for(const set of text.matchAll(/image-set\(((?:[^()]|\([^()]*\))*)\)/g))for(const m of set[1].replace(/type\([^)]*\)/g,'').matchAll(/["']([^"']+)["']/g))out.push({spec:m[1],style:'url'});
  // CSS modules: "composes: a from 'x.css'" and "@value v from 'x.css'".
  for(const m of text.matchAll(/(?:composes\s*:|@value\s)[^;{}]*?\bfrom\s+["']([^"']+)["']/g))out.push({spec:m[1],style:'url'});
  return out;
}
/**
 * Every module a code file or stylesheet names (the forms are listed above). Each is {spec} for a plain string, {spec, glob:true} for a wildcard
 * pattern, {spec, style} in a stylesheet, or {computed:true} when the module is not named by a string at all. One that comes from
 * new URL(..., import.meta.url) also carries url:true.
 */
export function moduleReferences(file,source=readFileSync(file,'utf8')){
  if(STYLE.test(file))return styleReferences(source);
  const tree=ts.createSourceFile(file,source,ts.ScriptTarget.Latest,true),out=[];
  const importMeta=node=>ts.isMetaProperty(node)&&node.keywordToken===ts.SyntaxKind.ImportKeyword;
  const isImportCall=node=>node&&ts.isCallExpression(node)&&node.expression.kind===ts.SyntaxKind.ImportKeyword;
  const string=node=>node&&(ts.isStringLiteral(node)||ts.isNoSubstitutionTemplateLiteral(node));
  // pattern: an import.meta.glob pattern. base: its base option ('' when none; a pattern is then read from that folder). url: from new URL().
  const named=(node,{pattern=false,base='',url=false}={})=>{
    const tag=url?{url:true}:{};
    if(string(node)){
      if(pattern&&node.text.startsWith('!'))return;
      if(base&&!/^[./]/.test(base))return void out.push({computed:true,...tag});
      const joined=base&&!node.text.startsWith('/')?posix.normalize(base+'/'+node.text):node.text,spec=base&&!/^[./]/.test(joined)?'./'+joined:joined;
      out.push(pattern&&WILDCARD.test(spec)?{spec,glob:true,...tag}:{spec,...tag});
    }
    // The build turns a template string into a wildcard pattern with one * for each ${...}; it is judged as that pattern.
    else if(node&&ts.isTemplateExpression(node))out.push({spec:withoutQuery(node.head.text+node.templateSpans.map(x=>'*'+x.literal.text).join('')),glob:true,...tag});
    else out.push({computed:true,...tag});
  };
  // The base option of import.meta.glob: '' when there is none, null when the options cannot be read (a variable, a spread, base not a plain string).
  const baseOf=options=>{
    if(!options)return '';
    if(!ts.isObjectLiteralExpression(options))return null;
    let base='';
    for(const p of options.properties){
      const key=p.name&&(ts.isIdentifier(p.name)||ts.isStringLiteral(p.name))?p.name.text:null;
      if(key===null)return null;
      if(key==='base'){if(!ts.isPropertyAssignment(p)||!string(p.initializer))return null;base=p.initializer.text;}
    }
    return base;
  };
  for(const reference of tree.referencedFiles)out.push({spec:/^[./]/.test(reference.fileName)?reference.fileName:'./'+reference.fileName});
  function inspect(node){
    for(const doc of node.jsDoc??[])for(const m of doc.getText(tree).matchAll(/\bimport\(\s*["']([^"']+)["']\s*\)|@import\b[^"'\n]*\bfrom\s+["']([^"']+)["']/g))out.push({spec:m[1]??m[2]});
    if((ts.isImportDeclaration(node)||ts.isExportDeclaration(node))&&node.moduleSpecifier)named(node.moduleSpecifier);
    else if(ts.isImportEqualsDeclaration(node)&&ts.isExternalModuleReference(node.moduleReference))named(node.moduleReference.expression);
    else if(ts.isImportTypeNode(node))named(ts.isLiteralTypeNode(node.argument)?node.argument.literal:undefined);
    else if(ts.isModuleDeclaration(node)&&ts.isStringLiteral(node.name))named(node.name);
    else if(ts.isCallExpression(node)){
      const callee=node.expression,first=node.arguments[0];
      if(callee.kind===ts.SyntaxKind.ImportKeyword||(ts.isIdentifier(callee)&&callee.text==='require'))named(first);
      else if(ts.isPropertyAccessExpression(callee)&&importMeta(callee.expression)&&/^glob/.test(callee.name.text)){
        const base=baseOf(node.arguments[1]);
        if(base===null)out.push({computed:true});
        else for(const pattern of first&&ts.isArrayLiteralExpression(first)?first.elements:[first])named(pattern,{pattern:true,base});
      }
      // vi.mock(import("./x")) names its module through the import() inside, which is read on its own.
      else if(ts.isPropertyAccessExpression(callee)&&ts.isIdentifier(callee.expression)&&['vi','vitest','jest'].includes(callee.expression.text)&&MOCK_CALLS.has(callee.name.text)&&!isImportCall(first))named(first);
    }
    else if(ts.isNewExpression(node)&&ts.isIdentifier(node.expression)&&node.expression.text==='URL'&&node.arguments?.length===2
      &&ts.isPropertyAccessExpression(node.arguments[1])&&node.arguments[1].name.text==='url'&&importMeta(node.arguments[1].expression))named(node.arguments[0],{url:true});
    ts.forEachChild(node,inspect);
  }
  inspect(tree);
  return out;
}
/** Where a plain reference leads, as an absolute path; null for a package or an address with a scheme. */
function targetOf(root,file,ref){
  const spec=withoutQuery(ref.spec);
  if(!spec||/^[a-z][a-z0-9+.-]*:/i.test(spec)||spec.startsWith('//'))return null;
  if(spec.startsWith('/'))return resolve(root,'.'+spec);
  if(spec.startsWith('.')||ref.style==='url')return resolve(dirname(file),spec);
  // In a stylesheet, @import "x.css" may be a file beside it or a package.
  if(ref.style==='at'){const beside=resolve(dirname(file),spec);return existsSync(beside)?beside:null;}
  return null;
}
/** A wildcard pattern as its fixed folder (absolute) and the segments from the first wildcard on; null when it does not start with ./, ../ or /. */
function patternParts(root,file,spec){
  const parts=spec.split('/'),stop=parts.findIndex(x=>WILDCARD.test(x)),head=parts.slice(0,stop).join('/');
  if(spec.startsWith('/'))return {fixed:resolve(root,'.'+head),rest:parts.slice(stop)};
  if(spec.startsWith('.'))return {fixed:resolve(dirname(file),head||'.'),rest:parts.slice(stop)};
  return null;
}
/** One segment of a wildcard pattern as regular-expression text; null when it uses a form this reader does not know. */
function segmentPattern(segment){
  let out='';
  for(let i=0;i<segment.length;i++){
    const c=segment[i];
    if(c==='*'){out+='[^/]*';while(segment[i+1]==='*')i++;}
    else if(c==='?')out+='[^/]';
    else if(c==='{'){
      const end=segment.indexOf('}',i),choices=end<0?[null]:segment.slice(i+1,end).split(',').map(segmentPattern);
      if(choices.includes(null))return null;
      out+='(?:'+choices.join('|')+')';i=end;
    }
    else if(c==='['){const end=segment.indexOf(']',i+2);if(end<0)return null;out+='['+segment.slice(i+1,end).replace(/^!/,'^').replace(/\\/g,'\\\\')+']';i=end;}
    else if('()|+@!}]'.includes(c))return null;
    else out+=c.replace(/[.^$\\]/g,'\\$&');
  }
  return out;
}
/** Whether a pattern segment can match a name. A form that cannot be read counts as "can". */
function canMatch(segment,name){
  const pattern=segment.includes('**')?null:segmentPattern(segment);
  return pattern===null||new RegExp('^'+pattern+'$').test(name);
}
/** If a path from the repository root is written in a letter case that differs from the real names, says so; null otherwise (also for a path that does not exist). */
function caseDifference(root,path,listing){
  const parts=path.split('/').filter(Boolean);
  let directory=root;
  for(const [i,part] of parts.entries()){
    if(!listing.has(directory)){let names=[];try{names=readdirSync(directory);}catch{/* not a folder: nothing to compare */}listing.set(directory,names);}
    const last=i===parts.length-1,fits=(name,wanted)=>name===wanted||(last&&name.startsWith(wanted+'.'));
    const names=listing.get(directory);
    if(!names.some(name=>fits(name,part))){
      const real=names.find(name=>fits(name.toLowerCase(),part.toLowerCase()));
      return real?'the letter case of "'+part+'" differs from the real name "'+real+'"':null;
    }
    directory=resolve(directory,part);
  }
  return null;
}
const REASON={
  computed:'the module is not named by a plain string, so it cannot be checked',
  app:'a topic may not import the application shell (src/app)',
  elsewhere:'a topic may import only its own files, src/shared and the model of a declared topic',
  ownTests:'a file outside tests/ may not import from its own tests folder (that would carry the test exemption into shipped code)',
  model:'only the model of another topic may be imported',
  pattern:'a wildcard pattern may reach only the topic\'s own files and src/shared',
  patternUp:'a wildcard pattern may not step up a folder after its first wildcard',
};
/** Judges one reference of one file: null when it is allowed, else {imported, reason}. */
function judge(scope,file,ref){
  const {root,topics,shared,app,home,isTest,declared,listing}=scope,label=p=>slash(relative(root,p)),tests=resolve(home,'tests');
  // In a test, new URL() is path arithmetic unless it names a code file or stylesheet by a plain string (rule 6).
  if(ref.url&&isTest&&(ref.computed||ref.glob||!SCANNED.test(targetOf(root,file,ref)??'')))return null;
  if(ref.computed)return {imported:COMPUTED,reason:REASON.computed};
  if(ref.glob){
    const parts=patternParts(root,file,ref.spec);
    if(!parts)return {imported:COMPUTED,reason:REASON.computed};
    const {fixed,rest}=parts,imported=[label(fixed),...rest].filter(Boolean).join('/'),wrongCase=caseDifference(root,label(fixed),listing);
    if(wrongCase)return {imported,reason:wrongCase};
    if(rest.includes('..'))return {imported,reason:REASON.patternUp};
    if(within(fixed,shared))return null;
    if(!within(fixed,home))return {imported,reason:REASON.pattern};
    const reachesTests=within(fixed,tests)||(fixed===home&&(rest.length>1||rest[0].includes('**'))&&canMatch(rest[0],'tests'));
    return !isTest&&reachesTests?{imported,reason:REASON.ownTests}:null;
  }
  const target=targetOf(root,file,ref);
  if(!target)return null;
  const path=label(target),imported=path.replace(CODE,'');
  if(!within(target,root))return {imported,reason:REASON.elsewhere};
  const wrongCase=caseDifference(root,path,listing);
  if(wrongCase)return {imported,reason:wrongCase};
  if(within(target,app))return {imported,reason:REASON.app};
  if(within(target,shared))return null;
  if(within(target,home))return !isTest&&within(target,tests)?{imported,reason:REASON.ownTests}:null;
  if(!within(target,topics))return {imported,reason:REASON.elsewhere};
  const [,other,...inner]=imported.split('/'),id=TOPIC_DIRECTORY.exec(other??'')?.[1];
  if(!id||!inner.length)return {imported,reason:'topics/'+(other??'')+' is not a topic; code that topics share belongs in src/shared'};
  if(!['model','model/index'].includes(inner.join('/')))return {imported,reason:REASON.model};
  return isTest||declared.has(id)?null:{imported,reason:id+' is not in the modelDependencies of '+scope.name};
}
/**
 * src/shared never imports topics or the application (A3). Every form the topic check reads is read here, in code files and stylesheets alike: a path,
 * relative or root-absolute, must stay inside src/shared; so must the fixed part of a wildcard pattern, which may not step up a folder after its
 * first wildcard; a module that is not named by a plain string, and a path in the wrong letter case, fail too. There is no baseline for src/shared.
 */
export function checkSharedBoundaries(root){
  root=resolve(root);
  const shared=resolve(root,'src/shared'),listing=new Map(),label=p=>slash(relative(root,p));
  for(const file of walk(shared,SCANNED)){
    const name=label(file),escapes=to=>fail('Shared import escapes shared boundary: '+name+' -> '+to),computed=()=>fail('Computed import in shared '+name+': name the module with a plain string');
    const cased=path=>{const wrong=caseDifference(root,path,listing);if(wrong)fail('Shared import in '+name+': '+wrong);};
    for(const ref of moduleReferences(file)){
      if(ref.computed)computed();
      if(ref.glob){
        const parts=patternParts(root,file,ref.spec)??computed();
        if(!within(parts.fixed,shared)||parts.rest.includes('..'))escapes([label(parts.fixed),...parts.rest].filter(Boolean).join('/'));
        cased(label(parts.fixed));
        continue;
      }
      const target=targetOf(root,file,ref);
      if(!target)continue;
      if(!within(target,shared))escapes(label(target).replace(CODE,'')||'.');
      cased(label(target));
    }
  }
}
/**
 * Every import under topics/ that breaks the rules above, sorted: {importer, imported, reason}, both paths relative to the repository root, with
 * spaces written %20 and the root written ".", so that "importer -> imported" is always a line the baseline file can hold.
 */
export function findBoundaryViolations(root,manifests){
  root=resolve(root);
  const topics=resolve(root,'topics'),found=new Map(),listing=new Map();
  if(!existsSync(topics))return [];
  const declared=new Map(manifests.map(m=>[m.directory,new Set(m.metadata.modelDependencies.map(d=>d.topicId))]));
  for(const e of readdirSync(topics,{withFileTypes:true})){
    if(e.isSymbolicLink())fail('Symlink forbidden in topics');
    // A folder is scanned whatever its name; a loose file is its own "home", so nothing beside it counts as its own.
    const home=resolve(topics,e.name),files=e.isDirectory()?walk(home,SCANNED):SCANNED.test(e.name)?[home]:[];
    for(const file of files){
      const scope={root,topics,shared:resolve(root,'src/shared'),app:resolve(root,'src/app'),home,name:e.name,isTest:slash(relative(home,file)).startsWith('tests/'),declared:declared.get(e.name)??new Set(),listing};
      const tidy=text=>text.replace(/\s/g,'%20')||'.',importer=tidy(slash(relative(root,file)));
      const add=verdict=>found.set(importer+' -> '+tidy(verdict.imported),{importer,imported:tidy(verdict.imported),reason:verdict.reason});
      let computed=0;
      for(const ref of moduleReferences(file)){
        const verdict=judge(scope,file,ref);
        if(verdict?.imported===COMPUTED)computed++;
        else if(verdict)add(verdict);
      }
      // One line for the file, carrying the count: a second computed loader in a listed file is a new line, and the old line goes stale.
      if(computed)add({imported:'(computed:'+computed+')',reason:REASON.computed+(computed>1?' ('+computed+' places in this file)':'')});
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
 * folder, and any plant asset its Plant entry reaches in a topic's assets/ folder or anywhere under src/shared (followed through topics/ and src/shared,
 * never through src/app). The second part charges a station that borrows another station's scene with that scene's files, and charges every station that
 * uses a shared exhibit (src/shared/plant/engine: stations 1 and 4) with the exhibit's files: a station pays for what it loads, wherever the file lives.
 * A shared file is charged only to the stations whose own module graph reaches it, never to the others. The one exception is the file the cap already
 * adds to every station (EVERY_STATION_ASSET in scripts/station-transfer.mjs, the studio light map): it is left out here so it is not counted twice.
 * Every form the boundary check reads is followed, in topic files and shared files alike: relative and root-absolute paths, stylesheets and their url(),
 * and wildcard patterns, which are expanded against the files that exist (that is what the build bundles).
 * A module that cannot be followed (not named by a string, or a pattern fixed outside topics/ and src/shared) fails here: leaving a borrowed file out
 * of the borrower's size figure silently would be worse. The build check (scripts/verify-dist.mjs) uses this list, so a new station needs no script edit;
 * a shared plant file that no station reaches is in no list, and that check then stops the build ("Plant asset claimed by no station").
 * @returns {Record<string,string[]>} station id to sorted asset file names, in the order of `manifests`
 */
export function stationAssets(root,manifests){
  root=resolve(root);
  const topics=resolve(root,'topics'),shared=resolve(root,'src/shared'),out={};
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
      const lost=()=>fail('Cannot follow a module named in '+slash(relative(root,file))+', which the Plant visit of '+m.metadata.id+' loads, so its plant files cannot be listed. Name the module with a plain path, or a wildcard pattern fixed inside topics/ or src/shared');
      for(const ref of moduleReferences(file)){
        let targets;
        if(ref.computed)lost();
        if(ref.glob){
          const parts=patternParts(root,file,ref.spec),pattern=parts?.rest.map((segment,i)=>segment==='**'?(i===parts.rest.length-1?'.*':'(?:[^/]+/)*'):(segmentPattern(segment)??lost())+(i===parts.rest.length-1?'':'/')).join('');
          if(!parts||!(within(parts.fixed,topics)||within(parts.fixed,shared)))lost();
          targets=walk(parts.fixed,/./).filter(p=>new RegExp('^'+pattern+'$').test(slash(relative(parts.fixed,p))));
        }
        else targets=[targetOf(root,file,ref)].filter(Boolean);
        for(const target of targets){
          if(PLANT_ASSET.test(target)){if((within(target,topics)&&slash(relative(topics,target)).split('/')[1]==='assets')||(within(target,shared)&&basename(target)!==EVERY_STATION_ASSET))names.add(basename(target));continue;}
          const next=resolveModule(target);
          if(next&&SCANNED.test(next)&&(within(next,topics)||within(next,shared)))queue.push(next);
        }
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

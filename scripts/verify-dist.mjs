import { readdirSync, readFileSync, mkdirSync, writeFileSync, copyFileSync } from 'node:fs';
import { resolve, relative, sep } from 'node:path';
import { createHash } from 'node:crypto';
import { gzipSync, gunzipSync } from 'node:zlib';
import { execFileSync } from 'node:child_process';
import { writeThirdPartyNotices } from './third-party-notices.mjs';
import { entryClosure } from './entry-closure.mjs';
import { closureTransfer, isShared, sourceName, stationClosures, stationTransfer } from './station-transfer.mjs';
import { parseCatalogue, readManifests, stationAssets } from './generate-catalogue.mjs';
const root=resolve('dist'),sha=b=>createHash('sha256').update(b).digest('hex');
const info=JSON.parse(readFileSync(resolve(root,'build-info.json'),'utf8'));
const commit=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
const lockSha256=sha(readFileSync('package-lock.json')),catalogueSha256=sha(readFileSync('TOPICS.md'));
const registry=readFileSync('src/topic-registry.ts','utf8'),registrySha256=sha(registry);
const mode=process.env.TOMM_BUILD_MODE??'production';
if(!['production','preview'].includes(mode)||info.mode!==mode||info.commit!==commit||info.lockSha256!==lockSha256||info.catalogueSha256!==catalogueSha256||info.buildId!==sha(JSON.stringify({commit,lockSha256,catalogueSha256,registrySha256,mode})))throw new Error('Invalid build identity');
if(mode==='production'&&registry.includes('load: () => import('))throw new Error('Production must exclude the draft lesson');
if(mode==='preview'&&!registry.includes('M01-links-joints/topic'))throw new Error('Missing authorized first-topic review');
writeThirdPartyNotices(resolve(root,'third-party-notices.txt'));
writeFileSync(resolve(root,'robots.txt'),'User-agent: *\nDisallow: /\n');
// Review-preview hosting headers (read by Cloudflare static assets; ignored by GitHub Pages). Preview mode only; production mode emits none.
// The security policy is master D2's, report-only: the browser reports what the policy would stop and stops nothing (decision card OW-06). KaTeX draws nothing
// in the app today, so there is no style allowance. Files in assets/ carry a fingerprint in their name, so browsers may keep them for a year (OW-27);
// everything else keeps the host's default, which is to ask again on every visit. scripts/serve-build.mjs sends the lines of this file too.
const contentPolicy="default-src 'self'; script-src 'self'; style-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; connect-src 'self'";
const reviewHeaders='/*\n  X-Robots-Tag: noindex, nofollow\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: no-referrer\n  Permissions-Policy: camera=(), microphone=(), geolocation=()\n  X-Frame-Options: DENY\n  Content-Security-Policy-Report-Only: '+contentPolicy+'\n/assets/*\n  Cache-Control: public, max-age=31556952, immutable\n';
if(mode==='preview')writeFileSync(resolve(root,'_headers'),reviewHeaders);
const legacy={'index.html':'fbc65bfb84c42061442aae4863b4b85ed31910f4','style.css':'d82192e5dab4f6fc1549a4c42aeac1f225e81c89','app.js':'a1cb4a76d46499ca4d487d258ef6a71c038772f9'};
if(mode==='preview'){
  const destination=resolve(root,'review/m03');
  mkdirSync(destination,{recursive:true});
  for(const [name,expected] of Object.entries(legacy)){
    const source=resolve('preview',name),bytes=readFileSync(source);
    const blob=createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');
    if(blob!==expected)throw new Error('Frozen M03 preview mismatch '+name);
    copyFileSync(source,resolve(destination,name));
    if(sha(readFileSync(resolve(destination,name)))!==sha(bytes))throw new Error('Legacy copy mismatch '+name);
  }
  writeFileSync(resolve(root,'.nojekyll'),'');
}
const files=[];
function walk(dir){
  for(const e of readdirSync(dir,{withFileTypes:true})){
    const p=resolve(dir,e.name);
    if(e.isSymbolicLink())throw new Error('Symlink in build');
    if(e.isDirectory()){walk(p);continue;}
    const name=relative(root,p).split(sep).join('/');
    const common=/^(?:index\.html|build-info\.json|robots\.txt|third-party-notices\.txt|assets\/[A-Za-z0-9_.-]+\.(?:js|css|woff2|jpg)|assets\/[A-Za-z0-9_.-]+\.(?:glb|hdr)-[A-Za-z0-9_-]{8}\.gz)$/.test(name);
    const review=mode==='preview'&&(name==='.nojekyll'||name==='_headers'||Object.keys(legacy).some(x=>name==='review/m03/'+x));
    if(!common&&!review)throw new Error('Unexpected W2 build artifact '+name);
    const bytes=readFileSync(p);
    // Castings and light maps are shipped gzipped by the build (vite.gz-assets.ts; plan item P1-1): a plain .glb or .hdr in dist fails above, and each
    // gzipped one must inflate to what its name says, so a wrong file can never reach the stage.
    if(name.endsWith('.gz')){const inner=gunzipSync(bytes),magic=/\.glb-[A-Za-z0-9_-]{8}\.gz$/.test(name)?'glTF':'#?';if(inner.subarray(0,magic.length).toString('latin1')!==magic)throw new Error('Gzipped plant asset is not what its name says '+name);}
    files.push({path:name,sha256:sha(bytes),bytes:bytes.length,gzipBytes:gzipSync(bytes).length});
  }
}
walk(root);files.sort((a,b)=>a.path.localeCompare(b.path,'en'));
const html=readFileSync(resolve(root,'index.html'),'utf8');
const refs=[...html.matchAll(/(?:src|href)="([^"]+)"/g)].map(m=>m[1]);
if(!refs.length||refs.some(x=>!x.startsWith('./assets/')||!files.some(f=>f.path===x.slice(2))))throw new Error('Invalid relative build asset references');
// Home budget = entry closure only (what a first visit downloads). Lazy chunks (topics, the 3D Plant visit) are budgeted separately.
const closure=entryClosure(html,p=>readFileSync(resolve(root,p),'utf8'));
for(const p of closure)if(!files.some(f=>f.path===p))throw new Error('Entry closure names a missing file '+p);
const jsCss=f=>f.path.startsWith('assets/')&&/\.(js|css)$/.test(f.path);
const gzipJsCss=files.filter(f=>jsCss(f)&&closure.has(f.path)).reduce((n,f)=>n+f.gzipBytes,0);
const gzipLazy=files.filter(f=>jsCss(f)&&!closure.has(f.path)).reduce((n,f)=>n+f.gzipBytes,0);
// The Plant visit's 3D assets (environment maps, the rendered backdrop, baked castings and their textures; chapter SSOT R5) are loaded only by the 3D stage,
// never by the entry. Each station loads its own files lazily and separately (PV10), so the cap that applies (U7, AM-10: 2 MiB extra transfer) is what it costs to
// open ONE station: all lazy JS/CSS (an upper bound: shared code is counted in full), the shared studio map, and that station's own files. The cap is unchanged;
// only the way it is measured follows the stations (plant grand plan section 5). A plant asset that no station claims fails the build.
// The stations and their files are not listed here: every topic that declares a Plant visit is a station, and its files are those in its assets/ folder plus any
// topic asset its Plant entry imports (stationAssets in scripts/generate-catalogue.mjs). A new station needs no edit to this script.
// The cap is checked against the gzip size of each file (master SSOT Q2); a JPEG gains nothing from gzip. Q2 also asks for the actual transfer to be recorded:
// servedStations is that record (text at gzip size, binary files at their size on disk, as the review host sends them; scripts/station-transfer.mjs). It is not a gate.
// Since plan item P1-1 the castings and light maps are gzipped by the build, so the two figures differ only by the lazy code counted in full and the studio map.
const manifests=readManifests(resolve('.')),derivedAssets=stationAssets(resolve('.'),manifests);
const catalogueOrder=parseCatalogue(readFileSync('TOPICS.md','utf8')).map(x=>x.id).filter(id=>id in derivedAssets);
const STATION_ASSETS=Object.fromEntries(catalogueOrder.map(id=>[id,derivedAssets[id]]));
const plantAsset=f=>/^assets\/[A-Za-z0-9_.-]+\.(?:jpg|gz)$/.test(f.path)&&!closure.has(f.path);
const sharedAsset=isShared;
const plantFiles=files.filter(plantAsset);
for(const f of plantFiles)if(!sharedAsset(f)&&!Object.values(STATION_ASSETS).some(names=>names.includes(sourceName(f))))throw new Error('Plant asset claimed by no station: '+f.path);
const {gzipStations,servedStations}=stationTransfer(plantFiles,STATION_ASSETS,gzipLazy);
const gzipAssets=Math.max(0,...Object.entries(STATION_ASSETS).map(([id])=>gzipStations[id]-gzipLazy));
// The lazy JS/CSS each built station can really load, and the station figure with that in place of ALL lazy JS/CSS (scripts/station-transfer.mjs, stationReach).
// Since 30 December 2026 this closure figure is what the 2 MiB cap is checked against for a built station. Until then the cap charged every station with all
// lazy code, which now means the lessons of all 52 topics (about 1.9 MiB gzip by themselves), so no station could pass whatever its own size. The owner's word
// of that day, "i want everything to be pushed to website for actual faculty qualification", needs all 52 in the review build; the cap itself (2 MiB, U7, AM-10)
// is unchanged, and only what a station is charged with follows what it can load. Provisional until the owner confirms it (docs/STATUS.md, 30 December 2026).
// The all-lazy-code figure (gzipStations) is still recorded beside it. The record must be honest: stationClosures and closureTransfer stop the build when they
// cannot read it (the five cases are listed at the top of scripts/station-transfer.mjs).
const builtStations=catalogueOrder.filter(id=>registry.includes('import("../topics/'+manifests.find(m=>m.metadata.id===id).directory+'/topic")'));
const reach=stationClosures(files,p=>readFileSync(resolve(root,p),'utf8'),closure,builtStations);
const {gzipLazyClosure,gzipClosureStations}=closureTransfer(gzipStations,gzipLazy,reach);
const lazyClosureFiles=Object.fromEntries(builtStations.map(id=>[id,reach[id].map(f=>f.path)]));
if(gzipJsCss>250*1024)throw new Error('Home JS/CSS budget exceeded');
// A station the build does not hold (the production build holds none) has no closure; its figure is its plant files with all lazy code, as before.
for(const [id,n] of Object.entries(gzipStations))if((gzipClosureStations[id]??n)>2*1024*1024)throw new Error('Lazy JS/CSS and 3D asset budget exceeded for station '+id+' (2 MiB gzip, the code this station can load and its own files)');
if (mode==='production' && (registry.includes('import("./app/ChapterK")') || files.some(f=>/^assets\/(ChapterK|machined|Bench|Plate)-/.test(f.path))))throw new Error('Chapter 2 preview modules in a production build');
const reviewCount=files.filter(f=>f.path.startsWith('review/')).length;
if(reviewCount!==(mode==='preview'?3:0))throw new Error('Preview isolation mismatch');
mkdirSync('w1-evidence',{recursive:true});
writeFileSync('w1-evidence/dist-manifest.json',JSON.stringify({scope:'Course scaffold and authorized first-topic preview; no production release',info,gzipJsCss,gzipLazy,gzipAssets,gzipStations,servedStations,gzipLazyClosure,gzipClosureStations,lazyClosureFiles,reviewCount,files},null,2)+'\n');
console.log('Build verified',JSON.stringify({commit,buildId:info.buildId,mode,files:files.length,gzipJsCss,gzipLazy,gzipAssets,gzipStations,servedStations,gzipLazyClosure,gzipClosureStations,reviewCount}));

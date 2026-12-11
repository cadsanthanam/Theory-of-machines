import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, sep, extname } from 'node:path';
import {readFileSync,realpathSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {readCandidateScope,SCOPE_PATH} from './candidate-policy.mjs';
const candidate=process.env.TOMM_BUILD_MODE==='candidate';
const root=resolve(candidate?'dist-candidate':'dist');
const verified=candidate?JSON.parse(readFileSync('candidate-evidence/dist-manifest.json','utf8')):null;
if(candidate){
 readCandidateScope();
 const info=JSON.parse(readFileSync(resolve(root,'build-info.json'),'utf8'));
 const commit=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
 const sha=b=>createHash('sha256').update(b).digest('hex');
 if(execFileSync('git',['status','--porcelain'],{encoding:'utf8'}).trim()||info.mode!=='candidate'||info.commit!==commit||info.lockSha256!==sha(readFileSync('package-lock.json'))||JSON.stringify(info)!==JSON.stringify(verified.info)||info.scopeSha256!==sha(readFileSync(SCOPE_PATH)))throw Error('Unverified or stale candidate artifact');
}
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.txt':'text/plain; charset=utf-8','.woff2':'font/woff2',...(candidate?{'.svg':'image/svg+xml','.woff':'font/woff','.ttf':'font/ttf'}:{})};
const responseHeaders={
  'Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; worker-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'",
  'X-Content-Type-Options':'nosniff',
  'Referrer-Policy':'no-referrer',
  'Permissions-Policy':'camera=(), microphone=(), geolocation=()',
  'Cache-Control':'no-store'
};
createServer(async(req,res)=>{
  try{
    const path=decodeURIComponent(new URL(req.url??'/','http://127.0.0.1').pathname);
    const prefix='/Theory-of-machines/';
    const relativePath=path.startsWith(prefix)?path.slice(prefix.length):path.slice(1);
    const name=!relativePath||relativePath.endsWith('/')?relativePath+'index.html':relativePath;
    const file=resolve(root,name);
    if(!file.startsWith(root+sep)||!Object.hasOwn(mime,extname(file)))throw new Error('Not found');
    if(candidate&&(name.startsWith('.vite/')||realpathSync(file)!==resolve(realpathSync(root),name)))throw Error('Not found');
    const bytes=await readFile(file);
    if(candidate&&!verified.files.some(f=>f.path===name&&f.sha256===createHash('sha256').update(bytes).digest('hex')))throw Error('Not verified');
    res.writeHead(200,{...responseHeaders,'Content-Type':mime[extname(file)]});
    res.end(bytes);
  }catch{res.writeHead(404,responseHeaders);res.end('Not found');}
}).listen(candidate?4174:4173,'127.0.0.1',()=>console.log(candidate?'Serving verified local candidate at http://127.0.0.1:4174/ (never promote)':'Serving actual dist at http://127.0.0.1:4173/ and /Theory-of-machines/'));

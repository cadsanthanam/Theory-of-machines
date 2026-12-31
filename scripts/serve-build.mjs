import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, sep, extname } from 'node:path';
const root=resolve('dist');
// TOMM_E2E_PORT (default 4173) lets two checkouts serve their builds at once; playwright.config.ts reads the same variable.
const rawPort=process.env.TOMM_E2E_PORT||'4173'; // empty means unset
if(!/^[1-9][0-9]{0,4}$/.test(rawPort)||Number(rawPort)>65535){console.error('TOMM_E2E_PORT must be an integer port from 1 to 65535, got '+JSON.stringify(rawPort));process.exit(1);}
const port=Number(rawPort);
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.txt':'text/plain; charset=utf-8','.woff2':'font/woff2','.gz':'application/gzip','.hdr':'application/octet-stream','.jpg':'image/jpeg','.glb':'model/gltf-binary'};
// The review host reads dist/_headers (written by scripts/verify-dist.mjs, preview mode only) and sends its lines; so does this server, so the browser tests
// see what the host would send. Format: a path pattern at the start of a line (only a trailing * is used), then its headers, indented. No file, no extra lines.
async function hostHeaders(name){
  const text=await readFile(resolve(root,'_headers'),'utf8').catch(error=>{if(error.code==='ENOENT')return '';throw error;}),headers={};
  let applies=false;
  for(const line of text.split('\n').filter(l=>l.trim())){
    if(!/^\s/.test(line)){const pattern=line.trim();applies=pattern.endsWith('*')?('/'+name).startsWith(pattern.slice(0,-1)):'/'+name===pattern;continue;}
    if(applies)headers[line.slice(0,line.indexOf(':')).trim()]=line.slice(line.indexOf(':')+1).trim();
  }
  return headers;
}
createServer(async(req,res)=>{
  try{
    const path=decodeURIComponent(new URL(req.url??'/','http://127.0.0.1').pathname);
    const prefix='/Theory-of-machines/';
    const relativePath=path.startsWith(prefix)?path.slice(prefix.length):path.slice(1);
    const name=!relativePath||relativePath.endsWith('/')?relativePath+'index.html':relativePath;
    const file=resolve(root,name);
    if(!file.startsWith(root+sep)||!Object.hasOwn(mime,extname(file)))throw new Error('Not found');
    const bytes=await readFile(file);
    res.writeHead(200,{'Content-Type':mime[extname(file)],'X-Content-Type-Options':'nosniff','Cache-Control':'no-store',...await hostHeaders(name)});
    res.end(bytes);
  }catch{res.writeHead(404);res.end('Not found');}
}).listen(port,'127.0.0.1',()=>console.log('Serving actual dist at http://127.0.0.1:'+port+'/ and /Theory-of-machines/'));

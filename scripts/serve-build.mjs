import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, sep, extname } from 'node:path';
const root=resolve('dist');
// TOMM_E2E_PORT (default 4173) lets two checkouts serve their builds at once; playwright.config.ts reads the same variable.
const rawPort=process.env.TOMM_E2E_PORT||'4173'; // empty means unset
if(!/^[1-9][0-9]{0,4}$/.test(rawPort)||Number(rawPort)>65535){console.error('TOMM_E2E_PORT must be an integer port from 1 to 65535, got '+JSON.stringify(rawPort));process.exit(1);}
const port=Number(rawPort);
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.txt':'text/plain; charset=utf-8','.woff2':'font/woff2','.gz':'application/gzip','.hdr':'application/octet-stream','.jpg':'image/jpeg','.glb':'model/gltf-binary'};
createServer(async(req,res)=>{
  try{
    const path=decodeURIComponent(new URL(req.url??'/','http://127.0.0.1').pathname);
    const prefix='/Theory-of-machines/';
    const relativePath=path.startsWith(prefix)?path.slice(prefix.length):path.slice(1);
    const name=!relativePath||relativePath.endsWith('/')?relativePath+'index.html':relativePath;
    const file=resolve(root,name);
    if(!file.startsWith(root+sep)||!Object.hasOwn(mime,extname(file)))throw new Error('Not found');
    const bytes=await readFile(file);
    res.writeHead(200,{'Content-Type':mime[extname(file)],'X-Content-Type-Options':'nosniff','Cache-Control':'no-store'});
    res.end(bytes);
  }catch{res.writeHead(404);res.end('Not found');}
}).listen(port,'127.0.0.1',()=>console.log('Serving actual dist at http://127.0.0.1:'+port+'/ and /Theory-of-machines/'));

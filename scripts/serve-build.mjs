import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, sep, extname } from 'node:path';
const root=resolve('dist');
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
}).listen(4173,'127.0.0.1',()=>console.log('Serving actual dist at http://127.0.0.1:4173/ and /Theory-of-machines/'));

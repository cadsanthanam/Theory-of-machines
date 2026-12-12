import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, sep, extname } from 'node:path';
const root=resolve('dist');
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.txt':'text/plain; charset=utf-8','.woff2':'font/woff2'};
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
    const bytes=await readFile(file);
    res.writeHead(200,{...responseHeaders,'Content-Type':mime[extname(file)]});
    res.end(bytes);
  }catch{res.writeHead(404,responseHeaders);res.end('Not found');}
}).listen(4173,'127.0.0.1',()=>console.log('Serving actual dist at http://127.0.0.1:4173/ and /Theory-of-machines/'));

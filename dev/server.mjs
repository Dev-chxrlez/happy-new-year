/* local stand-in for Vercel: static files, the /c/ rewrite, the real function, in-memory storage */
import {registerHooks} from 'node:module';import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import {pathToFileURL} from 'node:url';
const root=path.resolve(import.meta.dirname,'..'),here=import.meta.dirname;
registerHooks({resolve:(s,c,n)=>s=='@vercel/blob'?{url:pathToFileURL(here+'/fake-storage.mjs').href,shortCircuit:true}:n(s,c)});
const api=await import(pathToFileURL(root+'/api/card.js').href),T={'.html':'text/html','.webp':'image/webp','.jpg':'image/jpeg'};
http.createServer(async(q,s)=>{const u=new URL(q.url,'http://localhost:8431');
 if(u.pathname=='/api/card'){const c=[];for await(const b of q)c.push(b);const f=api[q.method];if(!f)return s.writeHead(405).end();const r=await f(new Request(u,{method:q.method,headers:q.headers,body:c.length&&q.method!='GET'?Buffer.concat(c):undefined}));s.writeHead(r.status,Object.fromEntries(r.headers));return s.end(Buffer.from(await r.arrayBuffer()))}
 let p=u.pathname=='/'||/^\/c\//.test(u.pathname)?'/index.html':u.pathname;const f=path.join(root,'public',path.normalize(p));if(!fs.existsSync(f)||fs.statSync(f).isDirectory())return s.writeHead(404).end('no');s.writeHead(200,{'content-type':T[path.extname(f)]||'text/plain'});fs.createReadStream(f).pipe(s)}).listen(8431,'127.0.0.1');

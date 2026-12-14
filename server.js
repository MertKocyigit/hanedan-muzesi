import {createServer} from 'node:http';
import {fileURLToPath} from 'node:url';
import {readFile} from 'node:fs/promises';
import {extname, resolve, sep} from 'node:path';
import {execFile} from 'node:child_process';

const root = fileURLToPath(new URL('./public/',import.meta.url));
const types = {'.webmanifest':'application/manifest+json','.jpg':'image/jpeg','.js':'text/javascript; charset=utf-8','.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2','.txt':'text/plain; charset=utf-8'};
export const server = createServer(async (req,res)=>{
  try {
    let name=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
    if (name==='/') name='/index.html';
    const path=resolve(root,'.'+name), mime=types[extname(path)];
    if (!mime || !path.startsWith(resolve(root)+sep) || !['GET','HEAD'].includes(req.method)) throw Error();
    const data=await readFile(path);
    res.writeHead(200,{'Content-Type':mime,'Content-Length':data.length,'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'});
    res.end(req.method==='HEAD'?undefined:data);
  } catch {res.writeHead(404);res.end('404');}
});

if(process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  function launch(port) {
    server.once('error',function retry(e){
      if(e.code==='EADDRINUSE' && !process.env.PORT)launch(0);
      else throw e;
    });
    server.listen(port,'127.0.0.1',()=>{
      const url='http://127.0.0.1:'+server.address().port;
      console.log('Hanedan  •  '+url+'\nDurdurmak için Ctrl+C');
      if (process.argv.includes('--open') && process.platform==='win32') execFile('rundll32.exe',['url.dll,FileProtocolHandler',url]);
    });
  }
  launch(Number(process.env.PORT||3456));
}

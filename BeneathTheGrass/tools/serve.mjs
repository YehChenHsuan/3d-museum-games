import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawn} from 'node:child_process';
const root=fileURLToPath(new URL('../dist/',import.meta.url)),types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.txt':'text/plain; charset=utf-8'};
export async function serve(port=4186){
  await readFile(resolve(root,'world.js'));
  const server=http.createServer(async(req,res)=>{
    const name=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html';
    if(!['index.html','world.js','style.css','LICENSES.txt','THREE-LICENSE.txt'].includes(name)){res.writeHead(404);res.end();return;}
    try{const data=await readFile(resolve(root,name));res.writeHead(200,{'Content-Type':types[extname(name)],'Cache-Control':'no-store','X-Beneath-Grass':'1'});res.end(data);}catch{res.writeHead(500);res.end();}
  });return new Promise((ok,fail)=>{server.once('error',fail);server.listen(port,'127.0.0.1',()=>ok(server));});
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  let port=Number(process.env.GRASS_PORT||4186);
  try{const s=await serve(port);port=s.address().port;}catch(e){
    if(e.code!=='EADDRINUSE'||!process.argv.includes('--open'))throw e;
    const r=await fetch('http://127.0.0.1:'+port,{redirect:'error',signal:AbortSignal.timeout(1500)});
    if(r.headers.get('X-Beneath-Grass')!=='1')throw e;
  }
  const url='http://127.0.0.1:'+port+'/';console.log('Beneath the Grass  '+url+'   Ctrl+C to close');
  if(process.argv.includes('--open'))spawn('rundll32.exe',['url.dll,FileProtocolHandler',url],{windowsHide:true,stdio:'ignore'}).unref();
}


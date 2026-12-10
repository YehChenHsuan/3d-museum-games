import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../dist/',import.meta.url));
const allowed=new Set(['index.html','style.css','zoo.js','LICENSES.txt']);
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.txt':'text/plain; charset=utf-8'};
export async function serve(port=4173){
  await readFile(resolve(root,'index.html'));
  const server=http.createServer(async(req,res)=>{
    const path=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html';
    if(!allowed.has(path)){res.writeHead(404);res.end();return;}
    try{const data=await readFile(resolve(root,path));res.writeHead(200,{'Content-Type':types[extname(path)],'Cache-Control':'no-store','X-Wildbank-Zoo':'1'});res.end(data);}
    catch{res.writeHead(500);res.end();}
  });
  return new Promise((done,fail)=>{server.once('error',fail);server.listen(port,'127.0.0.1',()=>done(server));});
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  let port=Number(process.env.PORT||4173);
  try{
    const server=await serve(port);port=server.address().port;
    console.log('Wildbank Zoo  http://127.0.0.1:'+port+'  (Ctrl+C to close)');
  }catch(error){
    if(error.code!=='EADDRINUSE'||!process.argv.includes('--open'))throw error;
    const response=await fetch('http://127.0.0.1:'+port,{signal:AbortSignal.timeout(2000),redirect:'error'});
    if(response.headers.get('X-Wildbank-Zoo')!=='1')throw error;
    console.log('The zoo is already running. Opening the visitor entrance.');
  }
  if(process.argv.includes('--open')){
    const {spawn}=await import('node:child_process');
    spawn('rundll32.exe',['url.dll,FileProtocolHandler','http://127.0.0.1:'+port],{windowsHide:true,stdio:'ignore'}).unref();
  }
}


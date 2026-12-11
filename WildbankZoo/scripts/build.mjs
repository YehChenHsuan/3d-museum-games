import {build} from 'esbuild';
import path from 'node:path';
import {mkdir,copyFile} from 'node:fs/promises';
await mkdir('dist',{recursive:true});
await build({entryPoints:['src/main.js'],bundle:true,format:'esm',target:'es2022',outfile:'dist/zoo.js',minify:true,legalComments:'eof',nodePaths:[path.resolve('node_modules')]});
for(const file of ['index.html','style.css','LICENSES.txt','narration.json','voice-lines.json'])await copyFile(file,'dist/'+file);
await copyFile('../shared/shell.css','dist/shell.css');
console.log('Built WildbankZoo: dist/index.html');

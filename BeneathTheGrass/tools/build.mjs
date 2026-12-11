import {build} from 'esbuild';
import path from 'node:path';
import {mkdir,copyFile} from 'node:fs/promises';
await mkdir('dist',{recursive:true});
await build({entryPoints:['src/game.js'],outfile:'dist/world.js',bundle:true,format:'esm',target:'es2022',minify:true,legalComments:'eof',nodePaths:[path.resolve('node_modules')]});
for(const file of ['index.html','style.css','LICENSES.txt','narration.json','voice-lines.json'])await copyFile(file,'dist/'+file);
await copyFile('../shared/shell.css','dist/shell.css');
await copyFile('node_modules/three/LICENSE','dist/THREE-LICENSE.txt');
console.log('已建置草葉之下 → dist');

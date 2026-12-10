import {build} from 'esbuild';
import {mkdir,copyFile} from 'node:fs/promises';
await mkdir('dist',{recursive:true});
await build({entryPoints:['src/game.js'],outfile:'dist/world.js',bundle:true,format:'esm',target:'es2022',minify:true,legalComments:'eof'});
for(const file of ['index.html','style.css','LICENSES.txt'])await copyFile(file,'dist/'+file);
await copyFile('node_modules/three/LICENSE','dist/THREE-LICENSE.txt');
console.log('已建置草葉之下 → dist');


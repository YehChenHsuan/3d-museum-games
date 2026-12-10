import {build} from 'esbuild';
import {mkdir,copyFile} from 'node:fs/promises';
await mkdir('dist',{recursive:true});
await build({entryPoints:['src/main.js'],bundle:true,format:'esm',target:'es2022',outfile:'dist/zoo.js',minify:true,legalComments:'eof'});
for(const file of ['index.html','style.css','LICENSES.txt'])await copyFile(file,'dist/'+file);
console.log('Built local visitor entrance: dist/index.html');


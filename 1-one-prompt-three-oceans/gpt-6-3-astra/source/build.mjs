import {build} from 'esbuild';
import {readFile,writeFile} from 'node:fs/promises';

const result=await build({entryPoints:['src/main.js'],bundle:true,format:'iife',minify:true,write:false,legalComments:'inline',target:'es2022'});
const read=path=>readFile(path,'utf8');
const css=await read('src/style.css');
const html=(await read('src/page.html')).replace('/*STYLE*/',()=>css)
 .replace('/*GAME*/',()=>result.outputFiles[0].text.replaceAll('</script','<\\/script'));
await writeFile('index.html',html);
await writeFile('ThirdParty.txt','Three.js\n'+await read('node_modules/three/LICENSE')+'\n\nBabylon.js\n'+await read('node_modules/@babylonjs/core/license.md'));
console.log('Offline index.html built, '+Buffer.byteLength(html)+' bytes.');


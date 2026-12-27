import fs from 'node:fs';import {build} from 'esbuild';
const r=await build({entryPoints:['src/main.js'],bundle:true,minify:true,format:'iife',target:'es2022',write:false,legalComments:'none',plugins:[{name:'pack',setup(b){b.onResolve({filter:/^virtual:pack$/},()=>({path:'pack',namespace:'p'}));b.onLoad({filter:/.*/,namespace:'p'},()=>({contents:fs.readFileSync('assets/web/pack.json','utf8'),loader:'json'}));b.onResolve({filter:/^three\/addons\//},a=>({path:process.cwd()+'/node_modules/three/examples/jsm/'+a.path.slice(13)}));}}]});
const js=r.outputFiles[0].text.replace(/<\/script/gi,'<\\/script');
const html=`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Tropical Beach Simulator</title>
<!-- Three.js r188, MIT License, Copyright 2010-2026 Three.js Authors. Plant, rock, shell and bird assets generated with Meshy AI for this project. -->
<link rel="icon" href="data:,"></head><body><canvas id="v" tabindex="0" aria-label="Interactive beach"></canvas>
<div id="l" role="status"><p>Preparing the beach</p><i></i><small></small></div>
<script>${js}</script></body></html>`;
fs.writeFileSync('index.html',html);console.log('index.html',(html.length/1e6).toFixed(2),'MB');

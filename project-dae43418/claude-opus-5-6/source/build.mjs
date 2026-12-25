import { build } from 'esbuild'; import { readFileSync, writeFileSync } from 'node:fs';
const r = await build({ entryPoints: ['main.js'], bundle: true, minify: true, format: 'esm', target: 'es2022', write: false, legalComments: 'none', charset: 'utf8' });
const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script').replace(/<!--/g, '<\\!--');
const credit = '/* Includes three.js (MIT, © 2010-2025 three.js authors) and n8ao (CC0, N8python). */\n';
writeFileSync('../index.html', readFileSync('template.html', 'utf8').replace('/*BUNDLE*/', () => credit + js)); console.log('index.html', (js.length / 1024).toFixed(0) + ' KB');

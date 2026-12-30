// Bundles everything into one offline HTML file.
import { build } from 'esbuild'; import fs from 'fs'; import zlib from 'zlib'; import path from 'path'; import { fileURLToPath } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url)), out = process.argv[2] || path.join(here, '..', 'Project_Chimera.html');
const r = await build({ entryPoints: [path.join(here, 'ui/main.js')], bundle: true, format: 'esm', minify: true, write: false, target: 'es2022', legalComments: 'none', external: ['module', 'node:*', 'fs', 'path', 'url', 'worker_threads', 'crypto'], define: { 'import.meta.url': 'document.baseURI' }, logLevel: 'warning' });
const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script').replace(/<!--/g, '<\\!--'); const css = fs.readFileSync(path.join(here, 'ui/ui.css'), 'utf8'); const wasm = fs.readdirSync(path.join(here, 'node_modules/@mujoco/mujoco')).filter((f) => f.endsWith('.wasm')); const w = zlib.gzipSync(fs.readFileSync(path.join(here, 'node_modules/@mujoco/mujoco', wasm.find((f) => !/mt|thread/i.test(f)))), { level: 9 }).toString('base64');
const icon = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" fill="#1b1e21"/><path d="M8 11h16v6H8zM10 17l-3 5 3 5M22 17l3 5-3 5" fill="none" stroke="#e8573a" stroke-width="3"/></svg>');
const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="description" content="Build a mechanical creature, change it while it walks, and watch one controller cope.">
<title>Project Chimera</title>
<link rel="icon" href="${icon}">
<style>${css}</style>
</head>
<body>
<canvas id="gl" tabindex="0" aria-label="Test hall viewport"></canvas>
<header id="top" class="ui"></header>
<section id="left" class="ui panel" aria-label="Library, course and trials"></section>
<nav id="tools" class="ui" aria-label="Viewport tools" style="background:none"></nav>
<section id="right" class="ui panel" aria-label="Inspector"></section>
<section id="draw" class="ui" aria-label="Trial results"></section>
<footer id="bot" class="ui"></footer>
<div id="msg" class="ui" role="status" aria-live="polite"></div>
<div id="tip" class="ui"></div>
<div id="load"><div><b>Project Chimera</b><span id="lt">Unpacking physics</span></div></div>
<script type="application/octet-stream" id="phys">${w}</script>
<script type="module">${js}</script>
</body>
</html>
`; fs.writeFileSync(out, html); console.log(out, (html.length / 1e6).toFixed(2) + ' MB', 'js', (js.length / 1e6).toFixed(2));

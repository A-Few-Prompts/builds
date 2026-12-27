/* Bundles src/ into one self-contained index.html.
   node tools/build.mjs [dev]   build        node tools/build.mjs bake   re-trace the light volumes (after moving walls, lamps or furniture) */
import { rolldown } from 'rolldown'; import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'; import { fileURLToPath, pathToFileURL } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), mode = process.argv[2] || 'prod', bakeFile = path.join(root, 'tools', 'light-volumes.b64');
const bundle = async (file, o) => { const b = await rolldown({ input: path.join(root, 'src', file), logLevel: 'warn' }); return (await b.generate(o)).output[0].code; };
export async function build(dev, noBake) {
  const worker = await bundle('world/tex.worker.js', { format: 'iife', minify: true }); let js = await bundle(dev ? 'dev.js' : 'main.js', { format: 'esm', minify: !dev });
  const baked = !noBake && fs.existsSync(bakeFile) ? fs.readFileSync(bakeFile, 'utf8') : ''; js = (`const __TEXWORKER__=${JSON.stringify(worker)},__BAKED__=${JSON.stringify(baked)};` + js).replace(/<\/script/gi, '<\\/script');
  if (dev) return fs.writeFileSync(path.join(root, 'tools', 'dev.html'), `<!doctype html><meta charset=utf8><style>body{margin:0;overflow:hidden}canvas{width:100vw;height:100vh;display:block}</style><canvas></canvas><script type="module">${js}</script>`);
  const font = (f) => 'data:font/woff2;base64,' + fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.resolve('@fontsource-variable/inter/package.json'))), 'files', f)).toString('base64');
  const css = fs.readFileSync(path.join(root, 'src/ui/style.css'), 'utf8').replace('%FONT%', () => font('inter-latin-opsz-normal.woff2')).replace(/\/\*[\s\S]*?\*\//g, '').replace(/\n\s*/g, '\n'); const html = fs.readFileSync(path.join(root, 'src/index.template.html'), 'utf8').replace('/*CSS*/', () => css).replace('/*JS*/', () => js); fs.writeFileSync(path.join(root, 'index.html'), html); console.log('index.html', (html.length / 1048576).toFixed(2), 'MB');
}
if (mode === 'bake') {
  await build(true, true); const { chromium } = await import('playwright-core'); const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] }); const p = await b.newPage(); await p.goto(pathToFileURL(path.join(root, 'tools/dev.html')).href); await p.waitForFunction('window.ready', { timeout: 60000 });
  const s = await p.evaluate(async () => { const o = []; for (const v of W.vols) { let t = ''; for (let i = 0; i < v.length; i += 32768) t += String.fromCharCode(...v.subarray(i, i + 32768)); o.push(btoa(t)); } return o; }); await b.close(); const raw = Buffer.concat(s.map(x => Buffer.from(x, 'base64'))); fs.writeFileSync(bakeFile, zlib.deflateRawSync(raw, { level: 9 }).toString('base64')); console.log('baked', (fs.statSync(bakeFile).size / 1024 | 0) + ' KB'); await build(true);
} else await build(mode === 'dev');

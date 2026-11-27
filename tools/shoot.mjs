// Takes the game's own screenshots: serves game/, opens each ?shot= pose in Chromium, saves a
// JPEG and a one-line .b64 copy (the repo holds screenshots as text; main.ts decodes them).
// Usage: node tools/shoot.mjs   (needs playwright from the dev tools folder)
import { createServer } from 'node:http';
import { readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, extname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const { chromium } = await import('playwright');
const root = resolve(fileURLToPath(new URL('../game', import.meta.url)));
const outDir = resolve(fileURLToPath(new URL('../screenshots', import.meta.url)));
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };
const server = createServer((req, res) => {
  const p = join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  try { statSync(p); res.writeHead(200, { 'content-type': MIME[extname(p)] ?? 'application/octet-stream' }); res.end(readFileSync(p)); }
  catch { res.writeHead(404); res.end(); }
}).listen(8766);

const shots = [['1-cover.jpg', 'play'], ['2-title.jpg', 'title'], ['3-caught.jpg', 'caught'], ['4-escaped.jpg', 'escaped']];
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
for (const [file, pose] of shots) {
  await page.goto(`http://localhost:8766/index.html?shot=${pose}&seed=7`);
  await page.waitForFunction(() => window.__shotReady === true, null, { timeout: 120000 });
  await page.waitForTimeout(200);
  let q = 88;
  let buf;
  do { buf = await page.screenshot({ type: 'jpeg', quality: q, timeout: 120000 }); q -= 6; } while (buf.length > 250000 && q > 30);
  writeFileSync(join(outDir, file + '.b64'), buf.toString('base64'));
  writeFileSync(join(process.env.SHOTS_RAW || outDir, file), buf);
  console.log(file, buf.length, 'bytes, quality', q + 6);
}
if (errors.length) console.log('page errors:\n' + errors.join('\n'));
await browser.close();
server.close();

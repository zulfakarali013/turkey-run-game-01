// Play test: serves game/, opens it with a wandering pilot that holds keys for a minute, and
// reports whether it stayed alive, reached an outcome, and logged any page errors.
// Usage: node tools/play-test.mjs
import { createServer } from 'node:http';
import { readFileSync, statSync } from 'node:fs';
import { join, extname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const { chromium } = await import('playwright');
const root = resolve(fileURLToPath(new URL('../game', import.meta.url)));
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };
const server = createServer((req, res) => {
  const p = join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  try { statSync(p); res.writeHead(200, { 'content-type': MIME[extname(p)] ?? 'application/octet-stream' }); res.end(readFileSync(p)); }
  catch { res.writeHead(404); res.end(); }
}).listen(8767);

const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
await page.goto('http://localhost:8767/index.html?seed=7');
await page.keyboard.press('Enter');
await page.waitForTimeout(1000);
// Wander for 60 s: hold a key for a stretch, then switch; dash in bursts; flap now and then.
const keys = ['KeyW', 'KeyD', 'KeyS', 'KeyA'];
for (let i = 0; i < 15; i += 1) {
  const key = keys[i % 4];
  await page.keyboard.down(key);
  if (i % 3 === 0) await page.keyboard.down('ShiftLeft');
  if (i % 5 === 2) await page.keyboard.press('Space');
  await page.waitForTimeout(3500);
  await page.keyboard.up(key);
  await page.keyboard.up('ShiftLeft');
}
const state = await page.evaluate(() => {
  const status = document.getElementById('status').textContent;
  return { status, shotReady: !!window.__shotReady };
});
console.log('state:', JSON.stringify(state));
console.log('errors:', errors.length ? errors.join('\n') : 'none');
await browser.close();
server.close();

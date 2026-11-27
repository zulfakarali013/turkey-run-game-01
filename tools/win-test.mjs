// Winnability check: serves game/, runs the screenshot autopilot through a whole run and prints
// the outcome and score. Usage: node tools/win-test.mjs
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
}).listen(8768);

const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
await page.goto('http://localhost:8768/index.html?shot=escaped&seed=7');
await page.waitForFunction(() => window.__shotReady === true, null, { timeout: 120000 });
const state = await page.evaluate(() => document.getElementById('status').textContent);
console.log('escaped shot status:', state);
console.log('errors:', errors.length ? errors.join('\n') : 'none');
await browser.close();
server.close();

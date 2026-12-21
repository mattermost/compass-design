#!/usr/bin/env node
/**
 * Browser smoke test for the built docs site (run `vite build` first).
 *
 * A build only proves the code compiles. Dependency majors (e.g. Vite 8
 * changing CJS default-import interop) can still ship a page that renders
 * nothing or throws at runtime, so load the real build in Chromium and fail on
 * an empty #root or any uncaught error / console error.
 *
 * Env: SMOKE_PORT (default 4399), CHROMIUM_PATH (optional browser binary).
 */
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { chromium } from 'playwright';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const port = Number(process.env.SMOKE_PORT ?? 4399);
const origin = `http://localhost:${port}`;
const MAX_ROUTES = 6;

// Run vite directly (not through `npx`): killing an `npx` wrapper leaves the
// real preview server running as an orphan that holds the port.
const server = spawn(
  process.execPath,
  [
    path.join(root, 'node_modules/vite/bin/vite.js'),
    'preview',
    '--port',
    String(port),
    '--strictPort',
  ],
  { cwd: root, stdio: ['ignore', 'pipe', 'pipe'] },
);

// Accept readiness only from the process we spawned. If something else already
// owns the port, `--strictPort` makes our preview exit, and answering HTTP from
// the stale server would let the crawl pass without checking this build.
async function waitForServer() {
  let output = '';
  let timer;
  await new Promise((resolve, reject) => {
    const onData = (chunk) => {
      output += chunk;
      // CI colors vite's output; strip ANSI codes before matching.
      const plain = output.replace(/\u001b\[[0-9;]*m/g, '');
      if (new RegExp(`Local:\\s+http://localhost:${port}`).test(plain))
        resolve();
    };
    server.stdout.on('data', onData);
    server.stderr.on('data', onData);
    server.once('exit', (code) =>
      reject(
        new Error(
          `vite preview exited (code ${code}) before it was ready on ${origin}; is the port already in use?\n${output.trim()}`,
        ),
      ),
    );
    timer = setTimeout(
      () =>
        reject(
          new Error(
            `vite preview did not start on ${origin}\n${output.trim()}`,
          ),
        ),
      30000,
    );
  }).finally(() => clearTimeout(timer));
}

const failures = [];

async function checkRoute(browser, route) {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(`uncaught: ${e.message}`));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(`console: ${m.text()}`);
  });
  await page.goto(origin + route, { waitUntil: 'networkidle' });
  const rendered = await page.evaluate(
    () => (document.getElementById('root')?.childElementCount ?? 0) > 0,
  );
  if (!rendered) errors.push('#root is empty (nothing rendered)');
  const links = await page.evaluate(() =>
    [...document.querySelectorAll('a[href^="/"]')].map((a) =>
      a.getAttribute('href'),
    ),
  );
  await page.close();
  for (const e of errors) failures.push(`${route}: ${e}`);
  return links;
}

try {
  await waitForServer();
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || undefined,
  });
  const queue = ['/'];
  const seen = new Set();
  while (queue.length && seen.size < MAX_ROUTES) {
    const route = queue.shift();
    if (seen.has(route)) continue;
    seen.add(route);
    const links = await checkRoute(browser, route);
    for (const l of links) {
      const clean = l.split('#')[0];
      if (clean && !seen.has(clean) && !queue.includes(clean))
        queue.push(clean);
    }
  }
  await browser.close();
  console.log(`[smoke-test-docs-site] checked ${[...seen].join(', ')}`);
} catch (err) {
  failures.push(String(err));
} finally {
  server.kill();
}

if (failures.length) {
  console.error('[smoke-test-docs-site] FAILED');
  for (const f of failures) console.error(`  - ${f}`);
  process.exit(1);
}
console.log('[smoke-test-docs-site] OK');

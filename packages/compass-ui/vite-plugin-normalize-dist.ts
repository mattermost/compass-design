import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Plugin } from 'vite';

const packageRoot = path.dirname(fileURLToPath(import.meta.url));

function runNormalizeDist() {
  execSync('node ../../scripts/normalize-compass-ui-dist.mjs', {
    cwd: packageRoot,
    stdio: 'inherit',
  });
}

/**
 * Vite writes preserveModules output as PascalCase (source folder names).
 * Re-run kebab-case normalization after every build, including --watch.
 *
 * closeBundle does not fire per watch rebuild. dts writeBundle is async and
 * can finish after the CJS output, so wait for both lib outputs and dts in
 * full builds. In watch mode dts.afterBuild does not fire reliably on
 * rebuilds, so normalize as soon as both lib outputs are written.
 */
const isWatchMode = process.argv.includes('--watch');

// Formats written so far (a Set, so a stale entry from a failed watch rebuild
// can't be double-counted by the next one).
const writtenFormats = new Set<string>();
let dtsFinished = false;
let normalized = false;

/**
 * Watch mode only: the docs app reloads once when this marker changes, after
 * normalization finishes, instead of on each intermediate dist write.
 */
function writeWatchDoneMarker() {
  if (!isWatchMode) return;
  const dist = path.join(packageRoot, 'dist');
  if (!fs.existsSync(dist)) return;
  fs.writeFileSync(path.join(dist, '.watch-build-done'), `${Date.now()}\n`);
}

function flushNormalize() {
  if (normalized || !(writtenFormats.has('es') && writtenFormats.has('cjs')))
    return;
  if (!isWatchMode && !dtsFinished) return;
  normalized = true;
  try {
    runNormalizeDist();
    writeWatchDoneMarker();
  } finally {
    // Always re-arm in watch mode, even if normalizing threw, so one failure
    // doesn't stop every later rebuild from normalizing.
    if (isWatchMode) {
      writtenFormats.clear();
      normalized = false;
    }
  }
}

export function markCompassUiDtsFinished() {
  dtsFinished = true;
  flushNormalize();
}

export function compassUiNormalizeDist(): Plugin {
  return {
    name: 'compass-ui-normalize-dist',
    apply: 'build',
    enforce: 'post',
    buildStart() {
      // Watch rebuilds run the ES and CJS outputs as two separate builds, each
      // with its own buildStart, so the counter must survive across them.
      // It is reset after normalization instead (see flushNormalize).
      if (isWatchMode) return;
      writtenFormats.clear();
      dtsFinished = false;
      normalized = false;
    },
    writeBundle(options) {
      writtenFormats.add(String(options.format));
      flushNormalize();
    },
  };
}

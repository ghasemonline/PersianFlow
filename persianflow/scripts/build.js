/**
 * PersianFlow Cross-Browser Builder
 * Usage: node scripts/build.js [chrome|firefox|all]
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const srcDir = path.join(rootDir, 'src');
const manifestsDir = path.join(rootDir, 'manifests');
const distDir = path.join(rootDir, 'dist');

const targetArg = (process.argv[2] || 'all').toLowerCase();
const targets = targetArg === 'all' ? ['chrome', 'firefox'] : [targetArg];

function copyRecursive(src, dest, filterFn) {
  if (!fs.existsSync(src)) return;
  const stat = fs.statSync(src);
  if (filterFn && !filterFn(src, stat.isDirectory())) return;
  if (stat.isDirectory()) {
    fs.mkdirSync(dest, { recursive: true });
    for (const entry of fs.readdirSync(src)) {
      copyRecursive(path.join(src, entry), path.join(dest, entry), filterFn);
    }
  } else {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(src, dest);
  }
}

function buildTarget(target) {
  if (!['chrome', 'firefox'].includes(target)) {
    throw new Error(`Unsupported target: ${target}`);
  }
  const outDir = path.join(distDir, target, 'unpacked');
  fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(outDir, { recursive: true });

  // Copy shared core, adapters, content, popup, options, assets
  for (const folder of ['core', 'adapters', 'content', 'popup', 'options', 'assets']) {
    copyRecursive(path.join(srcDir, folder), path.join(outDir, folder));
  }

  // Copy shared browser-api.js and target-specific background.js
  fs.mkdirSync(path.join(outDir, 'browser'), { recursive: true });
  fs.copyFileSync(
    path.join(srcDir, 'browser', 'browser-api.js'),
    path.join(outDir, 'browser', 'browser-api.js')
  );
  fs.copyFileSync(
    path.join(srcDir, 'browser', target, 'background.js'),
    path.join(outDir, 'browser', 'background.js')
  );

  // For Chrome service worker: importScripts path inside background.js resolves from browser/background.js
  if (target === 'chrome') {
    const bgPath = path.join(outDir, 'browser', 'background.js');
    const bgCode = fs.readFileSync(bgPath, 'utf8').replace(
      "importScripts('../browser/browser-api.js', '../core/settings-manager.js');",
      "importScripts('browser-api.js', '../core/settings-manager.js');"
    );
    fs.writeFileSync(bgPath, bgCode, 'utf8');
  }

  // Copy target-specific manifest
  const manifestSrc = path.join(manifestsDir, `${target}.json`);
  const manifestRaw = fs.readFileSync(manifestSrc, 'utf8');
  const manifestObj = JSON.parse(manifestRaw);

  // Remove default_locale when _locales is absent so Chrome loads cleanly without warning
  if (target === 'chrome' && manifestObj.default_locale && !fs.existsSync(path.join(outDir, '_locales'))) {
    delete manifestObj.default_locale;
  }

  fs.writeFileSync(path.join(outDir, 'manifest.json'), JSON.stringify(manifestObj, null, 2), 'utf8');
  console.log(`[build] Built ${target} v${manifestObj.version} -> ${path.relative(rootDir, outDir)}`);
}

for (const target of targets) {
  buildTarget(target);
}

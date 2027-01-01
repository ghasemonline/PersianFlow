/**
 * PersianFlow Packaging Script
 * Produces real installable archives using JSZip:
 *  - dist/chrome/persianflow-chrome.zip
 *  - dist/firefox/persianflow-firefox.zip
 *  - dist/firefox/persianflow-firefox.xpi
 *  - dist/persianflow-source.zip
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import JSZip from 'jszip';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const targetArg = (process.argv[2] || 'all').toLowerCase();

function addDirectoryToZip(zip, dirPath, basePath, excludeFn) {
  const entries = fs.readdirSync(dirPath, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name));
  for (const entry of entries) {
    const full = path.join(dirPath, entry.name);
    const rel = path.posix.join(basePath, entry.name);
    if (excludeFn && excludeFn(rel, entry.isDirectory())) continue;
    if (entry.isDirectory()) {
      addDirectoryToZip(zip, full, rel, excludeFn);
    } else if (entry.isFile()) {
      zip.file(rel, fs.readFileSync(full));
    }
  }
}

async function createZipFromDir(sourceDir, outFile, excludeFn) {
  const zip = new JSZip();
  addDirectoryToZip(zip, sourceDir, '', excludeFn);
  const buffer = await zip.generateAsync({
    type: 'nodebuffer',
    compression: 'DEFLATE',
    compressionOptions: { level: 9 },
  });
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  fs.writeFileSync(outFile, buffer);
  const sha256 = crypto.createHash('sha256').update(buffer).digest('hex');
  return { file: path.relative(rootDir, outFile), bytes: buffer.length, sha256 };
}

const results = {};

if (targetArg === 'all' || targetArg === 'chrome') {
  results.chromeZip = await createZipFromDir(
    path.join(distDir, 'chrome', 'unpacked'),
    path.join(distDir, 'chrome', 'persianflow-chrome.zip')
  );
  console.log(`[package] ${results.chromeZip.file} (${results.chromeZip.bytes} bytes)`);
}

if (targetArg === 'all' || targetArg === 'firefox') {
  const ffUnpacked = path.join(distDir, 'firefox', 'unpacked');
  results.firefoxZip = await createZipFromDir(
    ffUnpacked,
    path.join(distDir, 'firefox', 'persianflow-firefox.zip')
  );
  results.firefoxXpi = await createZipFromDir(
    ffUnpacked,
    path.join(distDir, 'firefox', 'persianflow-firefox.xpi')
  );
  console.log(`[package] ${results.firefoxZip.file} (${results.firefoxZip.bytes} bytes)`);
  console.log(`[package] ${results.firefoxXpi.file} (${results.firefoxXpi.bytes} bytes)`);
}

if (targetArg === 'all') {
  results.sourceZip = await createZipFromDir(
    rootDir,
    path.join(distDir, 'persianflow-source.zip'),
    (rel) => rel.startsWith('dist') || rel.startsWith('node_modules') || rel.includes('.git')
  );
  console.log(`[package] ${results.sourceZip.file} (${results.sourceZip.bytes} bytes)`);
  fs.writeFileSync(
    path.join(distDir, 'artifacts-manifest.json'),
    JSON.stringify({ generatedAt: new Date().toISOString(), version: '1.0.0', artifacts: results }, null, 2),
    'utf8'
  );
}

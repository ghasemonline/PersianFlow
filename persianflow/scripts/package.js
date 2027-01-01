/**
 * PersianFlow Packaging Script (Zero External Dependencies)
 * Generates standard PKZIP/DEFLATE archives using built-in Node.js zlib:
 *  - dist/chrome/persianflow-chrome.zip
 *  - dist/firefox/persianflow-firefox.zip
 *  - dist/firefox/persianflow-firefox.xpi
 *  - dist/persianflow-source.zip
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import zlib from 'node:zlib';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const targetArg = (process.argv[2] || 'all').toLowerCase();

const crcTable = new Uint32Array(256);
for (let i = 0; i < 256; i += 1) {
  let c = i;
  for (let k = 0; k < 8; k += 1) {
    c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  crcTable[i] = c >>> 0;
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i += 1) {
    c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function collectFiles(dirPath, basePath, excludeFn, list = []) {
  const entries = fs
    .readdirSync(dirPath, { withFileTypes: true })
    .sort((a, b) => a.name.localeCompare(b.name));
  for (const entry of entries) {
    const full = path.join(dirPath, entry.name);
    const rel = basePath ? `${basePath}/${entry.name}` : entry.name;
    if (excludeFn && excludeFn(rel, entry.isDirectory())) continue;
    if (entry.isDirectory()) {
      collectFiles(full, rel, excludeFn, list);
    } else if (entry.isFile()) {
      list.push({ full, rel });
    }
  }
  return list;
}

function toDosTimeDate(date) {
  const year = Math.max(1980, date.getFullYear());
  const dosTime =
    ((date.getHours() & 0x1f) << 11) |
    ((date.getMinutes() & 0x3f) << 5) |
    ((Math.floor(date.getSeconds() / 2)) & 0x1f);
  const dosDate =
    (((year - 1980) & 0x7f) << 9) |
    (((date.getMonth() + 1) & 0x0f) << 5) |
    (date.getDate() & 0x1f);
  return { dosTime, dosDate };
}

function buildZipBuffer(files) {
  const localParts = [];
  const centralParts = [];
  let offset = 0;

  for (const file of files) {
    const data = fs.readFileSync(file.full);
    const compressed = zlib.deflateRawSync(data, { level: 9 });
    const crc = crc32(data);
    const nameBuf = Buffer.from(file.rel, 'utf8');
    const stat = fs.statSync(file.full);
    const { dosTime, dosDate } = toDosTimeDate(stat.mtime);

    // Local file header (30 bytes + name)
    const localHeader = Buffer.alloc(30);
    localHeader.writeUInt32LE(0x04034b50, 0); // signature
    localHeader.writeUInt16LE(20, 4); // version needed
    localHeader.writeUInt16LE(0x0800, 6); // UTF-8 filename flag
    localHeader.writeUInt16LE(8, 8); // compression method: DEFLATE
    localHeader.writeUInt16LE(dosTime, 10);
    localHeader.writeUInt16LE(dosDate, 12);
    localHeader.writeUInt32LE(crc, 14);
    localHeader.writeUInt32LE(compressed.length, 18);
    localHeader.writeUInt32LE(data.length, 22);
    localHeader.writeUInt16LE(nameBuf.length, 26);
    localHeader.writeUInt16LE(0, 28); // extra field length

    localParts.push(localHeader, nameBuf, compressed);

    // Central directory header (46 bytes + name)
    const centralHeader = Buffer.alloc(46);
    centralHeader.writeUInt32LE(0x02014b50, 0); // signature
    centralHeader.writeUInt16LE(20, 4); // version made by
    centralHeader.writeUInt16LE(20, 6); // version needed
    centralHeader.writeUInt16LE(0x0800, 8); // UTF-8 filename flag
    centralHeader.writeUInt16LE(8, 10); // DEFLATE
    centralHeader.writeUInt16LE(dosTime, 12);
    centralHeader.writeUInt16LE(dosDate, 14);
    centralHeader.writeUInt32LE(crc, 16);
    centralHeader.writeUInt32LE(compressed.length, 20);
    centralHeader.writeUInt32LE(data.length, 24);
    centralHeader.writeUInt16LE(nameBuf.length, 28);
    centralHeader.writeUInt16LE(0, 30); // extra length
    centralHeader.writeUInt16LE(0, 32); // comment length
    centralHeader.writeUInt16LE(0, 34); // disk number
    centralHeader.writeUInt16LE(0, 36); // internal attrs
    centralHeader.writeUInt32LE(0, 38); // external attrs
    centralHeader.writeUInt32LE(offset, 42); // relative offset of local header

    centralParts.push(centralHeader, nameBuf);
    offset += localHeader.length + nameBuf.length + compressed.length;
  }

  const centralSize = centralParts.reduce((sum, b) => sum + b.length, 0);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0); // end of central dir signature
  eocd.writeUInt16LE(0, 4); // disk number
  eocd.writeUInt16LE(0, 6); // central dir disk
  eocd.writeUInt16LE(files.length, 8); // entries on this disk
  eocd.writeUInt16LE(files.length, 10); // total entries
  eocd.writeUInt32LE(centralSize, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20); // comment length

  return Buffer.concat([...localParts, ...centralParts, eocd]);
}

function createZipFromDir(sourceDir, outFile, excludeFn) {
  if (!fs.existsSync(sourceDir)) {
    throw new Error(`Missing build directory: ${sourceDir}. Run "npm run build:all" first.`);
  }
  const files = collectFiles(sourceDir, '', excludeFn);
  const buffer = buildZipBuffer(files);
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  fs.writeFileSync(outFile, buffer);
  const sha256 = crypto.createHash('sha256').update(buffer).digest('hex');
  return { file: path.relative(rootDir, outFile).replace(/\\/g, '/'), bytes: buffer.length, sha256 };
}

const results = {};

if (targetArg === 'all' || targetArg === 'chrome') {
  results.chromeZip = createZipFromDir(
    path.join(distDir, 'chrome', 'unpacked'),
    path.join(distDir, 'chrome', 'persianflow-chrome.zip')
  );
  console.log(`[package] ${results.chromeZip.file} (${results.chromeZip.bytes} bytes)`);
}

if (targetArg === 'all' || targetArg === 'firefox') {
  const ffUnpacked = path.join(distDir, 'firefox', 'unpacked');
  results.firefoxZip = createZipFromDir(
    ffUnpacked,
    path.join(distDir, 'firefox', 'persianflow-firefox.zip')
  );
  results.firefoxXpi = createZipFromDir(
    ffUnpacked,
    path.join(distDir, 'firefox', 'persianflow-firefox.xpi')
  );
  console.log(`[package] ${results.firefoxZip.file} (${results.firefoxZip.bytes} bytes)`);
  console.log(`[package] ${results.firefoxXpi.file} (${results.firefoxXpi.bytes} bytes)`);
}

if (targetArg === 'all') {
  results.sourceZip = createZipFromDir(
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

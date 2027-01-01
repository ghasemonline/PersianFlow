/**
 * PersianFlow Package Validator
 * Checks Manifest V3 compliance, browser-specific background rules, file integrity,
 * minimal permissions, bundled licensed fonts, and zero remote code execution.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

function fail(msg) {
  console.error(`[validate] FAIL: ${msg}`);
  process.exitCode = 1;
}

function validateTarget(target) {
  const dir = path.join(rootDir, 'dist', target, 'unpacked');
  const manifestPath = path.join(dir, 'manifest.json');
  if (!fs.existsSync(manifestPath)) {
    fail(`${target}: missing manifest.json`);
    return;
  }

  const m = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  if (m.manifest_version !== 3) fail(`${target}: manifest_version must be 3`);
  const allowedPerms = new Set(['storage', 'activeTab']);
  if (
    !Array.isArray(m.permissions) ||
    !m.permissions.includes('storage') ||
    !m.permissions.every((p) => allowedPerms.has(p))
  ) {
    fail(`${target}: permissions must be minimal (subset of "storage", "activeTab")`);
  }

  if (target === 'chrome') {
    if (!m.background || !m.background.service_worker) {
      fail('chrome: background.service_worker is required');
    }
    if (m.background && m.background.scripts) {
      fail('chrome: must not specify background.scripts');
    }
    const bg = path.join(dir, m.background.service_worker);
    if (!fs.existsSync(bg)) fail(`chrome: missing ${m.background.service_worker}`);
  } else {
    if (!m.background || !Array.isArray(m.background.scripts) || m.background.scripts.length === 0) {
      fail('firefox: background.scripts array is required');
    }
    if (m.background && m.background.service_worker) {
      fail('firefox: must not use background.service_worker');
    }
    if (!m.browser_specific_settings || !m.browser_specific_settings.gecko || !m.browser_specific_settings.gecko.id) {
      fail('firefox: browser_specific_settings.gecko.id is required');
    }
    for (const s of m.background.scripts || []) {
      if (!fs.existsSync(path.join(dir, s))) fail(`firefox: missing background script ${s}`);
    }
  }

  // Verify icons
  for (const [size, rel] of Object.entries(m.icons || {})) {
    if (!fs.existsSync(path.join(dir, rel))) fail(`${target}: missing icon ${size} (${rel})`);
  }

  // Verify popup & options
  if (!fs.existsSync(path.join(dir, m.action.default_popup))) {
    fail(`${target}: missing popup ${m.action.default_popup}`);
  }
  if (!fs.existsSync(path.join(dir, m.options_ui.page))) {
    fail(`${target}: missing options page ${m.options_ui.page}`);
  }

  // Verify all content scripts and css exist
  for (const cs of m.content_scripts || []) {
    for (const file of (cs.js || []).concat(cs.css || [])) {
      if (!fs.existsSync(path.join(dir, file))) {
        fail(`${target}: missing content asset ${file}`);
      }
    }
  }

  // Verify bundled fonts + OFL license
  const requiredFonts = [
    'Vazirmatn-Regular.woff2',
    'Vazirmatn-Medium.woff2',
    'Vazirmatn-SemiBold.woff2',
    'Vazirmatn-Bold.woff2',
    'Vazirmatn-FD-Regular.woff2',
    'Vazirmatn-FD-Medium.woff2',
    'Vazirmatn-FD-SemiBold.woff2',
    'Vazirmatn-FD-Bold.woff2',
    'OFL-Vazirmatn.txt',
  ];
  for (const font of requiredFonts) {
    const p = path.join(dir, 'assets', 'fonts', font);
    if (!fs.existsSync(p) || fs.statSync(p).size === 0) {
      fail(`${target}: missing or empty font asset ${font}`);
    }
  }

  // Static privacy/security audit: ensure no fetch/XMLHttpRequest/eval/new Function/document.cookie
  const banned = [/\bfetch\s*\(/, /XMLHttpRequest/, /\beval\s*\(/, /new\s+Function\s*\(/, /document\.cookie/];
  function auditDir(d) {
    for (const entry of fs.readdirSync(d, { withFileTypes: true })) {
      const full = path.join(d, entry.name);
      if (entry.isDirectory()) auditDir(full);
      else if (entry.name.endsWith('.js')) {
        const code = fs.readFileSync(full, 'utf8');
        for (const rx of banned) {
          if (rx.test(code)) {
            fail(`${target}: forbidden pattern ${rx} found in ${path.relative(dir, full)}`);
          }
        }
      }
    }
  }
  auditDir(dir);

  if (!process.exitCode) {
    console.log(`[validate] PASS: ${target} MV3 bundle verified (zero remote code, minimal permissions, bundled Vazirmatn OFL fonts)`);
  }
}

validateTarget('chrome');
validateTarget('firefox');

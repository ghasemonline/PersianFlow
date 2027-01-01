import test from 'node:test';
import assert from 'node:assert/strict';
import '../../src/core/language-detector.js';
import '../../src/core/direction-engine.js';
import '../../src/core/font-engine.js';
import '../../src/core/settings-manager.js';

const { LanguageDetector, DirectionEngine, FontEngine, SettingsManager } = globalThis.PersianFlow;

test('Pure Persian text resolves to RTL', () => {
  const res = DirectionEngine.detectDirection('سلام، چطور می‌تونم امروز کمکتون کنم؟');
  assert.equal(res.dir, 'rtl');
  assert.equal(res.analysis.language, 'persian');
});

test('Pure Arabic text resolves to RTL', () => {
  const res = DirectionEngine.detectDirection('مرحبا، كيف يمكنني مساعدتك اليوم؟');
  assert.equal(res.dir, 'rtl');
  assert.equal(res.analysis.language, 'arabic');
});

test('Pure English text resolves to LTR', () => {
  const res = DirectionEngine.detectDirection('Hello, how can I help you build this project today?');
  assert.equal(res.dir, 'ltr');
  assert.equal(res.analysis.language, 'english');
});

test('Mixed Persian-English sentence with npm install resolves to RTL without mutation', () => {
  const input = 'برای اجرای دستور npm install از ترمینال استفاده کنید.';
  const res = DirectionEngine.detectDirection(input);
  assert.equal(res.dir, 'rtl');
  assert.equal(res.analysis.isMixed, true);
  assert.equal(input, 'برای اجرای دستور npm install از ترمینال استفاده کنید.');
});

test('Mixed sentence predominantly English resolves to LTR', () => {
  const input = 'Use the React useEffect hook to synchronize state with external systems (مثال ساده).';
  const res = DirectionEngine.detectDirection(input);
  assert.equal(res.dir, 'ltr');
});

test('URLs resolve strictly to LTR', () => {
  const res = DirectionEngine.detectDirection('https://aistudio.google.com/prompts/new_chat');
  assert.equal(res.dir, 'ltr');
  assert.equal(res.analysis.contentType, 'url');
});

test('Email addresses resolve strictly to LTR', () => {
  const res = DirectionEngine.detectDirection('support@persianflow.example');
  assert.equal(res.dir, 'ltr');
  assert.equal(res.analysis.contentType, 'email');
});

test('Terminal commands resolve strictly to LTR', () => {
  assert.equal(DirectionEngine.detectDirection('npm run build:all').dir, 'ltr');
  assert.equal(DirectionEngine.detectDirection('git status --short').dir, 'ltr');
});

test('Code snippets resolve strictly to LTR', () => {
  const code = 'const sum = (a, b) => { return a + b; };';
  const res = DirectionEngine.detectDirection(code);
  assert.equal(res.dir, 'ltr');
  assert.equal(res.analysis.contentType, 'code');
});

test('LaTeX math formulas preserve LTR direction', () => {
  assert.equal(DirectionEngine.detectDirection('$$E = mc^2$$').dir, 'ltr');
  assert.equal(DirectionEngine.detectDirection('$\\sum_{i=1}^{n} x_i$').dir, 'ltr');
});

test('Numbers, versions, phone numbers, dates, negative decimals are handled accurately', () => {
  assert.equal(LanguageDetector.isNumericOrIdentifier('v2.4.1'), true);
  assert.equal(LanguageDetector.isNumericOrIdentifier('+98 912 345 6789'), true);
  assert.equal(LanguageDetector.isNumericOrIdentifier('2027/01/15'), true);
  assert.equal(LanguageDetector.isNumericOrIdentifier('-3.14159'), true);
  assert.equal(DirectionEngine.detectDirection('v2.4.1').dir, 'ltr');
  assert.equal(DirectionEngine.detectDirection('۱۴۰۵/۱۰/۱۱').dir, 'rtl');
});

test('Punctuation-only or neutral strings do not crash and return null/fallback dir', () => {
  const res = DirectionEngine.detectDirection('() [] {} «» : ; ! ? ، . - + = / \\');
  assert.equal(res.dir, null);
  assert.equal(res.analysis.language, 'symbols');
});

test('FontEngine builds valid @font-face declarations for bundled Vazirmatn and Vazirmatn FD', () => {
  const css = FontEngine.buildFontFaceCSS((p) => `ext://${p}`);
  assert.match(css, /Vazirmatn-Regular\.woff2/);
  assert.match(css, /Vazirmatn-Medium\.woff2/);
  assert.match(css, /Vazirmatn-SemiBold\.woff2/);
  assert.match(css, /Vazirmatn-Bold\.woff2/);
  assert.match(css, /Vazirmatn-FD-Regular\.woff2/);
});

test('SettingsManager validates, clamps, migrates, and isolates unknown sites', () => {
  const bad = {
    fontSize: 999,
    lineHeight: 0.1,
    directionMode: 'invalid',
    sites: { 'chatgpt.com': { enabled: false } },
  };
  const clean = SettingsManager.migrateAndValidate(bad);
  assert.equal(clean.fontSize, 26);
  assert.equal(clean.lineHeight, 1.2);
  assert.equal(clean.directionMode, 'auto');
  assert.equal(clean.schemaVersion, 1);

  assert.equal(SettingsManager.resolveForSite(clean, 'chatgpt.com').active, false);
  assert.equal(SettingsManager.resolveForSite(clean, 'aistudio.google.com').active, true);
  assert.equal(SettingsManager.resolveForSite(clean, 'unknown-site.example').active, false);

  const exported = SettingsManager.exportSettingsJSON(clean);
  const reimported = SettingsManager.importSettingsJSON(exported);
  assert.deepEqual(reimported, clean);
});

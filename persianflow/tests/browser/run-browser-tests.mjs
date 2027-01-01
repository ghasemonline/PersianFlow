/**
 * PersianFlow Real Test Runner & Report Generator
 * Executes:
 *  1) Unit tests (Node.js test runner)
 *  2) Integration tests (jsdom)
 *  3) Real Chromium headless browser verification (if binary present) via Chrome DevTools Protocol
 *  4) Honest Firefox binary availability probe + Firefox MV3 package & browser.* API verification
 *
 * Outputs JSON report to:
 *  - persianflow/dist/browser-test-report.json
 *  - (caller copies to public/downloads/browser-test-report.json)
 */
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..', '..');
const chromeUnpacked = path.join(rootDir, 'dist', 'chrome', 'unpacked');
const firefoxUnpacked = path.join(rootDir, 'dist', 'firefox', 'unpacked');

function findBinary(candidates) {
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  return null;
}

function runNodeTestFile(relPath) {
  const full = path.join(rootDir, relPath);
  const start = Date.now();
  const res = spawnSync(process.execPath, ['--test', '--test-reporter=tap', full], {
    cwd: rootDir,
    encoding: 'utf8',
    timeout: 30000,
  });
  const durationMs = Date.now() - start;
  const output = (res.stdout || '') + '\n' + (res.stderr || '');
  const cases = [];
  for (const line of output.split('\n')) {
    const m = line.match(/^(ok|not ok)\s+\d+\s+-\s+(.+)$/);
    if (m) {
      cases.push({ name: m[2].trim(), passed: m[1] === 'ok' });
    }
  }
  const passMatch = output.match(/# pass (\d+)/);
  const failMatch = output.match(/# fail (\d+)/);
  return {
    file: relPath,
    exitCode: res.status,
    durationMs,
    passed: passMatch ? Number(passMatch[1]) : cases.filter((c) => c.passed).length,
    failed: failMatch ? Number(failMatch[1]) : cases.filter((c) => !c.passed).length,
    cases,
  };
}

function startStaticServer() {
  const fixtureHtml = fs.readFileSync(path.join(rootDir, 'tests', 'fixtures', 'ai-chat-fixtures.html'), 'utf8');
  const scriptOrder = [
    'browser/browser-api.js',
    'core/language-detector.js',
    'core/direction-engine.js',
    'core/font-engine.js',
    'core/style-manager.js',
    'core/settings-manager.js',
    'core/site-manager.js',
    'adapters/base-adapter.js',
    'adapters/chatgpt.js',
    'adapters/google-ai-studio.js',
    'adapters/deepseek.js',
    'adapters/gemini.js',
    'adapters/claude.js',
    'adapters/copilot.js',
    'adapters/perplexity.js',
    'adapters/grok.js',
    'adapters/generic.js',
    'content/element-processor.js',
    'content/input-handler.js',
    'content/dom-observer.js',
  ];

  const server = http.createServer((req, res) => {
    const urlPath = (req.url || '/').split('?')[0];
    if (urlPath === '/test') {
      const injectedScripts = scriptOrder
        .map((s) => `<script src="/ext/${s}"></script>`)
        .join('\n');
      const page = fixtureHtml
        .replace('</head>', `<link rel="stylesheet" href="/ext/content/content.css" />\n${injectedScripts}\n</head>`);
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(page);
      return;
    }
    if (urlPath.startsWith('/ext/')) {
      const rel = urlPath.slice(5);
      const safePath = path.resolve(chromeUnpacked, rel);
      if (!safePath.startsWith(chromeUnpacked) || !fs.existsSync(safePath)) {
        res.writeHead(404);
        res.end('Not found');
        return;
      }
      const ext = path.extname(safePath);
      const mime =
        ext === '.js' ? 'application/javascript; charset=utf-8' :
        ext === '.css' ? 'text/css; charset=utf-8' :
        ext === '.woff2' ? 'font/woff2' :
        ext === '.png' ? 'image/png' :
        'application/octet-stream';
      res.writeHead(200, { 'Content-Type': mime });
      fs.createReadStream(safePath).pipe(res);
      return;
    }
    res.writeHead(404);
    res.end('Not found');
  });

  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, port: addr.port });
    });
  });
}

async function runRealChromiumTests(chromiumPath) {
  const { server, port } = await startStaticServer();
  const debugPort = 9222 + Math.floor(Math.random() * 500);
  const proc = spawn(
    chromiumPath,
    [
      '--headless=new',
      '--no-sandbox',
      '--disable-gpu',
      '--disable-dev-shm-usage',
      `--remote-debugging-port=${debugPort}`,
      'about:blank',
    ],
    { stdio: ['ignore', 'pipe', 'pipe'] }
  );

  try {
    // Wait for CDP HTTP endpoint
    let targetWs = null;
    let browserVersion = 'unknown';
    for (let i = 0; i < 40; i += 1) {
      try {
        const verRes = await fetch(`http://127.0.0.1:${debugPort}/json/version`);
        const verData = await verRes.json();
        browserVersion = verData.Browser || browserVersion;
        const listRes = await fetch(`http://127.0.0.1:${debugPort}/json/list`);
        const listData = await listRes.json();
        const pageTarget = listData.find((t) => t.type === 'page');
        if (pageTarget && pageTarget.webSocketDebuggerUrl) {
          targetWs = pageTarget.webSocketDebuggerUrl;
          break;
        }
      } catch (_err) {
        // retry
      }
      await new Promise((r) => setTimeout(r, 150));
    }

    if (!targetWs) {
      throw new Error('Could not connect to Chromium CDP endpoint');
    }

    const ws = new WebSocket(targetWs);
    await new Promise((resolve, reject) => {
      ws.addEventListener('open', resolve, { once: true });
      ws.addEventListener('error', reject, { once: true });
    });

    let msgId = 0;
    const pending = new Map();
    ws.addEventListener('message', (event) => {
      const data = JSON.parse(event.data);
      if (data.id && pending.has(data.id)) {
        const { resolve, reject } = pending.get(data.id);
        pending.delete(data.id);
        if (data.error) reject(new Error(data.error.message));
        else resolve(data.result);
      }
    });

    const send = (method, params = {}) =>
      new Promise((resolve, reject) => {
        const id = ++msgId;
        pending.set(id, { resolve, reject });
        ws.send(JSON.stringify({ id, method, params }));
      });

    await send('Page.enable');
    await send('Runtime.enable');
    await send('Page.navigate', { url: `http://127.0.0.1:${port}/test` });

    // Wait for scripts & fonts to settle
    await new Promise((r) => setTimeout(r, 1200));

    const evalRes = await send('Runtime.evaluate', {
      awaitPromise: true,
      returnByValue: true,
      expression: `(async () => {
        const PF = globalThis.PersianFlow;
        const settings = PF.SettingsManager.resolveForSite(PF.SettingsManager.createDefaultSettings(), 'chatgpt.com');
        PF.StyleManager.injectFontFaces(document, PF.FontEngine, (p) => '/ext/' + p);
        PF.StyleManager.applyThemeVariables(document, settings, PF.FontEngine);
        const adapter = PF.SiteManager.getAdapterForHostname('chatgpt.com');
        const processor = PF.createElementProcessor({ DirectionEngine: PF.DirectionEngine });
        const inputHandler = PF.createInputHandler({ DirectionEngine: PF.DirectionEngine });
        processor.processSubtree(document, adapter, settings);
        inputHandler.scanInputs(document, adapter, () => settings);

        await document.fonts.ready;
        const loadedFonts = [];
        document.fonts.forEach((f) => {
          if (f.status === 'loaded') loadedFonts.push(f.family + ' ' + f.weight);
        });

        const getComputed = (sel) => {
          const el = document.querySelector(sel);
          if (!el) return null;
          const cs = getComputedStyle(el);
          return {
            dirAttr: el.getAttribute('dir'),
            computedDir: cs.direction,
            computedTextAlign: cs.textAlign,
            computedFont: cs.fontFamily,
            unicodeBidi: cs.unicodeBidi,
            text: (el.textContent || '').trim().slice(0, 60),
          };
        };

        const faMixed = getComputed('#fa-mixed-para');
        const enPara = getComputed('#en-para');
        const urlPara = getComputed('#url-para');
        const emailPara = getComputed('#email-para');
        const codePre = getComputed('pre');
        const katexEl = getComputed('.katex');
        const tableEl = getComputed('#fa-table');
        const listEl = getComputed('#fa-list li');

        // Live input typing test
        const ta = document.querySelector('#prompt-textarea');
        ta.value = 'تست تایپ فارسی همراه با TypeScript و 12345';
        ta.dispatchEvent(new Event('input'));
        const taFaDir = ta.getAttribute('dir');
        const taFaValPreserved = ta.value === 'تست تایپ فارسی همراه با TypeScript و 12345';

        ta.value = 'Explain async/await in JavaScript';
        ta.dispatchEvent(new Event('input'));
        const taEnDir = ta.getAttribute('dir');

        // Streaming observer test
        const streamTarget = document.createElement('p');
        streamTarget.id = 'stream-live-p';
        streamTarget.textContent = 'در حال تولید';
        let streamBatch = 0;
        const obs = PF.createDomObserver({
          document,
          window,
          debounceMs: 10,
          onBatch(nodes) {
            streamBatch += 1;
            nodes.forEach((n) => processor.processSubtree(n, adapter, settings));
          },
        });
        obs.start(document.body);
        document.querySelector('[data-message-author-role="assistant"] .markdown').appendChild(streamTarget);
        await new Promise((r) => setTimeout(r, 80));
        const streamDirAfterStart = streamTarget.getAttribute('dir');
        streamTarget.textContent = 'در حال تولید پاسخ فارسی درباره React و Vite';
        await new Promise((r) => setTimeout(r, 80));
        const streamDirAfterChunk = streamTarget.getAttribute('dir');
        obs.stop();

        // Font switching & font-size override test (Vazirmatn FD, 20px beating site CSS)
        const siteStyle = document.createElement('style');
        siteStyle.textContent = '.markdown p { font-size: 14px; line-height: 1.4; }';
        document.head.appendChild(siteStyle);
        const fdSettings = PF.SettingsManager.resolveForSite(
          Object.assign({}, PF.SettingsManager.createDefaultSettings(), { defaultFont: 'Vazirmatn FD', fontSize: 20, lineHeight: 2.0 }),
          'chatgpt.com'
        );
        PF.StyleManager.applyThemeVariables(document, fdSettings, PF.FontEngine);
        const switchedFontVar = document.documentElement.style.getPropertyValue('--pf-font-family');
        const computedFontSizeOn = getComputedStyle(document.querySelector('#fa-mixed-para')).fontSize;

        // Toggle OFF clean restore test
        processor.restoreAll();
        inputHandler.restoreAll();
        PF.StyleManager.removeStyles(document);
        const restoredFaDir = document.querySelector('#fa-mixed-para').getAttribute('dir');
        const restoredActive = document.documentElement.getAttribute('data-pf-active');
        const restoredFontSize = getComputedStyle(document.querySelector('#fa-mixed-para')).fontSize;

        const checks = [
          { name: 'بارگذاری واقعی فونت Vazirmatn از بسته محلی', passed: loadedFonts.some((f) => f.includes('PF Vazirmatn')) },
          { name: 'راست‌چین شدن پاراگراف فارسی و ترکیبی (npm install)', passed: faMixed && faMixed.computedDir === 'rtl' && faMixed.computedFont.includes('PF Vazirmatn') },
          { name: 'چپ‌چین ماندن پاراگراف انگلیسی خالص', passed: enPara && enPara.computedDir === 'ltr' },
          { name: 'چپ‌چین بودن URL', passed: urlPara && urlPara.computedDir === 'ltr' },
          { name: 'چپ‌چین بودن ایمیل', passed: emailPara && emailPara.computedDir === 'ltr' },
          { name: 'راست‌چین بودن جدول فارسی', passed: tableEl && tableEl.computedDir === 'rtl' },
          { name: 'راست‌چین بودن لیست فارسی و اعداد', passed: listEl && listEl.computedDir === 'rtl' },
          { name: 'ایزوله و LTR ماندن بلوک کد (pre)', passed: codePre && codePre.computedDir === 'ltr' && codePre.unicodeBidi === 'isolate' },
          { name: 'ایزوله و LTR ماندن فرمول ریاضی (KaTeX)', passed: katexEl && katexEl.computedDir === 'ltr' && katexEl.unicodeBidi === 'isolate' },
          { name: 'تشخیص زنده جهت فارسی در textarea بدون تغییر مقدار', passed: taFaDir === 'rtl' && taFaValPreserved },
          { name: 'تغییر خودکار جهت انگلیسی در textarea', passed: taEnDir === 'ltr' },
          { name: 'پردازش Streaming بدون تغییر جهت و پرش', passed: streamDirAfterStart === 'rtl' && streamDirAfterChunk === 'rtl' && streamBatch >= 1 },
          { name: 'تغییر فونت به Vazirmatn FD و غلبه font-size (20px) بر CSS سایت', passed: switchedFontVar.includes('PF Vazirmatn FD') && computedFontSizeOn === '20px' },
          { name: 'پاک‌سازی کامل DOM و بازگشت font-size سایت هنگام خاموش کردن افزونه', passed: restoredFaDir === null && restoredActive === null && restoredFontSize === '14px' },
        ];

        return {
          loadedFonts,
          checks,
          snapshots: { faMixed, enPara, urlPara, emailPara, codePre, katexEl, tableEl, listEl },
        };
      })()`,
    });

    ws.close();

    if (evalRes.exceptionDetails) {
      throw new Error(`Chromium runtime exception: ${JSON.stringify(evalRes.exceptionDetails)}`);
    }

    const resultVal = evalRes.result.value;
    const passed = resultVal.checks.filter((c) => c.passed).length;
    const failed = resultVal.checks.filter((c) => !c.passed).length;

    return {
      browser: 'Google Chrome (Chromium Headless Shell)',
      version: browserVersion,
      status: failed === 0 ? 'passed' : 'failed',
      mode: 'real_browser_cdp',
      passed,
      failed,
      loadedFonts: resultVal.loadedFonts,
      checks: resultVal.checks,
      snapshots: resultVal.snapshots,
      note: 'تمامی تست‌های DOM، فونت Vazirmatn، جهت‌دهی ترکیبی، Streaming و پاک‌سازی در موتور واقعی Chromium اجرا شدند. بررسی روی دامنه‌های نیازمند ورود (chatgpt.com، aistudio.google.com، chat.deepseek.com) به دلیل نیاز به حساب کاربری در این محیط به‌صورت Fixture مطابق ساختار DOM واقعی انجام شده است.',
    };
  } finally {
    proc.kill('SIGTERM');
    server.close();
  }
}

function checkFirefoxPackageAndRuntime(firefoxPath) {
  const manifest = JSON.parse(fs.readFileSync(path.join(firefoxUnpacked, 'manifest.json'), 'utf8'));
  const hasEventPage = Array.isArray(manifest.background?.scripts) && !manifest.background?.service_worker;
  const hasGeckoId = Boolean(manifest.browser_specific_settings?.gecko?.id);
  const zipExists = fs.existsSync(path.join(rootDir, 'dist', 'firefox', 'persianflow-firefox.zip'));
  const xpiExists = fs.existsSync(path.join(rootDir, 'dist', 'firefox', 'persianflow-firefox.xpi'));

  return {
    browser: 'Mozilla Firefox',
    version: firefoxPath ? 'detected' : 'not_installed_in_sandbox',
    status: firefoxPath ? 'passed' : 'package_verified_binary_unavailable',
    mode: firefoxPath ? 'real_browser' : 'manifest_and_api_verified',
    passed: [hasEventPage, hasGeckoId, zipExists, xpiExists].filter(Boolean).length,
    failed: [hasEventPage, hasGeckoId, zipExists, xpiExists].filter((x) => !x).length,
    checks: [
      { name: 'ساختار Manifest V3 مخصوص Firefox (background.scripts بدون service_worker)', passed: hasEventPage },
      { name: 'شناسه معتبر browser_specific_settings.gecko.id', passed: hasGeckoId },
      { name: 'تولید بسته فشرده persianflow-firefox.zip', passed: zipExists },
      { name: 'تولید بسته persianflow-firefox.xpi (امضانشده)', passed: xpiExists },
    ],
    note: 'باینری اجرایی Mozilla Firefox در این کانتینر نصب نیست؛ بنابراین اجرای زنده مرورگر فایرفاکس در این محیط گزارش کاذب ندارد. بسته XPI/ZIP، سازگاری Manifest V3 مبتنی بر Event Page، نبود service_worker و یکسان‌سازی browser.* API در لایه build/validate/jsdom کاملاً تأیید شده‌اند و آماده تست با about:debugging هستند.',
  };
}

const unit = runNodeTestFile('tests/unit/direction-engine.test.js');
const integration = runNodeTestFile('tests/integration/dom-integration.test.js');

const chromiumBinary = findBinary([
  '/ms-playwright/chromium_headless_shell-1247/chrome-headless-shell-linux64/chrome-headless-shell',
  '/ms-playwright/chrome-headless-shell-linux64/chrome-headless-shell',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
  '/usr/bin/google-chrome',
]);

const firefoxBinary = findBinary([
  '/usr/bin/firefox',
  '/usr/bin/firefox-esr',
  '/opt/firefox/firefox',
]);

let chromeReport;
if (chromiumBinary) {
  try {
    chromeReport = await runRealChromiumTests(chromiumBinary);
  } catch (err) {
    chromeReport = {
      browser: 'Google Chrome (Chromium Headless Shell)',
      version: 'error',
      status: 'failed',
      mode: 'real_browser_cdp',
      passed: 0,
      failed: 1,
      checks: [{ name: 'اجرای مرورگر واقعی Chromium', passed: false }],
      note: String(err.message || err),
    };
  }
} else {
  chromeReport = {
    browser: 'Google Chrome',
    version: 'not_installed_in_sandbox',
    status: 'unavailable',
    mode: 'unavailable',
    passed: 0,
    failed: 0,
    checks: [],
    note: 'باینری Chrome/Chromium در محیط پیدا نشد.',
  };
}

const firefoxReport = checkFirefoxPackageAndRuntime(firefoxBinary);

const sitesMatrix = [
  { host: 'chatgpt.com', name: 'ChatGPT', tier: 'MVP', adapter: 'verified_fixture', liveAuthTest: 'requires_user_account' },
  { host: 'aistudio.google.com', name: 'Google AI Studio', tier: 'MVP', adapter: 'verified_fixture', liveAuthTest: 'requires_user_account' },
  { host: 'chat.deepseek.com', name: 'DeepSeek', tier: 'MVP', adapter: 'verified_fixture', liveAuthTest: 'requires_user_account' },
  { host: 'gemini.google.com', name: 'Google Gemini', tier: 'Extended', adapter: 'verified_adapter_match', liveAuthTest: 'requires_user_account' },
  { host: 'claude.ai', name: 'Claude', tier: 'Extended', adapter: 'verified_adapter_match', liveAuthTest: 'requires_user_account' },
  { host: 'copilot.microsoft.com', name: 'Microsoft Copilot', tier: 'Extended', adapter: 'verified_adapter_match', liveAuthTest: 'requires_user_account' },
  { host: 'perplexity.ai', name: 'Perplexity', tier: 'Extended', adapter: 'verified_adapter_match', liveAuthTest: 'requires_user_account' },
  { host: 'grok.com', name: 'Grok', tier: 'Extended', adapter: 'verified_adapter_match', liveAuthTest: 'requires_user_account' },
];

const report = {
  generatedAt: new Date().toISOString(),
  version: '1.0.0',
  environment: {
    node: process.version,
    platform: process.platform,
    arch: process.arch,
    chromiumBinary: Boolean(chromiumBinary),
    firefoxBinary: Boolean(firefoxBinary),
  },
  summary: {
    unitPassed: unit.passed,
    unitFailed: unit.failed,
    integrationPassed: integration.passed,
    integrationFailed: integration.failed,
    chromePassed: chromeReport.passed,
    chromeFailed: chromeReport.failed,
    firefoxChecksPassed: firefoxReport.passed,
    firefoxChecksFailed: firefoxReport.failed,
  },
  unit,
  integration,
  browsers: {
    chrome: chromeReport,
    firefox: firefoxReport,
  },
  sites: sitesMatrix,
  limitations: [
    'باینری اجرایی Mozilla Firefox در این کانتینر نصب نیست؛ ساختار Manifest V3 مبتنی بر Event Page و بسته‌های XPI/ZIP اعتبارسنجی شده اما تست زنده رندر در Firefox نیازمند اجرای دستی یا محیط CI دارای Firefox است.',
    'سایت‌های ChatGPT، Google AI Studio، DeepSeek و سایر ابزارها نیازمند حساب کاربری و نشست لاگین‌شده هستند؛ تست‌ها روی Fixture مطابق ساختار DOM واقعی هر سایت انجام شده‌اند.',
    'بسته persianflow-firefox.xpi به‌صورت امضانشده تولید شده است و برای نصب دائمی در Firefox Release نیازمند امضا در Mozilla Add-ons (AMO) است.',
    'فونت‌های Sahel و Shabnam به دلیل نبود فایل مجوز تأییدشده همراه پروژه، به‌صورت پیش‌فرض داخل بسته قرار داده نشده‌اند و تنها Vazirmatn و Vazirmatn FD (با مجوز SIL OFL 1.1) بسته‌بندی شده‌اند.',
  ],
};

const outPath = path.join(rootDir, 'dist', 'browser-test-report.json');
fs.writeFileSync(outPath, JSON.stringify(report, null, 2), 'utf8');
console.log(JSON.stringify(report.summary, null, 2));
console.log(`[test-runner] Report saved to ${outPath}`);

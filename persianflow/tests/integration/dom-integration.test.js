import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { JSDOM } from 'jsdom';

import '../../src/core/language-detector.js';
import '../../src/core/direction-engine.js';
import '../../src/core/font-engine.js';
import '../../src/core/style-manager.js';
import '../../src/core/settings-manager.js';
import '../../src/core/site-manager.js';
import '../../src/adapters/base-adapter.js';
import '../../src/adapters/chatgpt.js';
import '../../src/adapters/google-ai-studio.js';
import '../../src/adapters/deepseek.js';
import '../../src/adapters/gemini.js';
import '../../src/adapters/claude.js';
import '../../src/adapters/copilot.js';
import '../../src/adapters/perplexity.js';
import '../../src/adapters/grok.js';
import '../../src/adapters/generic.js';
import '../../src/content/element-processor.js';
import '../../src/content/input-handler.js';
import '../../src/content/dom-observer.js';

const {
  DirectionEngine,
  FontEngine,
  StyleManager,
  SettingsManager,
  SiteManager,
  createElementProcessor,
  createInputHandler,
  createDomObserver,
} = globalThis.PersianFlow;

const fixturePath = path.resolve('persianflow/tests/fixtures/ai-chat-fixtures.html');
const fallbackFixturePath = path.resolve('tests/fixtures/ai-chat-fixtures.html');
const html = fs.readFileSync(fs.existsSync(fixturePath) ? fixturePath : fallbackFixturePath, 'utf8');

test('Site adapters match all 8 supported domains and fallback to generic on unknown domain', () => {
  const expected = {
    'chatgpt.com': 'chatgpt',
    'aistudio.google.com': 'google-ai-studio',
    'chat.deepseek.com': 'deepseek',
    'gemini.google.com': 'gemini',
    'claude.ai': 'claude',
    'copilot.microsoft.com': 'copilot',
    'perplexity.ai': 'perplexity',
    'grok.com': 'grok',
    'example.org': 'generic',
  };
  for (const [host, id] of Object.entries(expected)) {
    const adapter = SiteManager.getAdapterForHostname(host);
    assert.equal(adapter.id, id, `Expected ${host} -> ${id}`);
  }
});

test('Element processor fixes Persian prose, keeps English LTR, protects code & KaTeX math, preserves original text', () => {
  const dom = new JSDOM(html, { url: 'https://chatgpt.com/c/test' });
  const { document } = dom.window;
  const adapter = SiteManager.getAdapterForHostname('chatgpt.com');
  const settings = SettingsManager.resolveForSite(SettingsManager.createDefaultSettings(), 'chatgpt.com');
  const processor = createElementProcessor({ DirectionEngine });

  const originalPreText = document.querySelector('pre code').textContent;
  const originalMathText = document.querySelector('.katex').textContent;

  processor.processSubtree(document, adapter, settings);

  // Persian paragraph is RTL
  const faP = document.querySelector('#fa-mixed-para');
  assert.equal(faP.getAttribute('dir'), 'rtl');
  assert.equal(faP.getAttribute('data-pf-dir'), 'rtl');
  assert.ok(faP.textContent.includes('npm install'));

  // Pure English paragraph is LTR
  const enP = document.querySelector('#en-para');
  assert.equal(enP.getAttribute('dir'), 'ltr');

  // Table and list are RTL
  assert.equal(document.querySelector('#fa-table').getAttribute('dir'), 'rtl');
  assert.equal(document.querySelector('#fa-list li').getAttribute('dir'), 'rtl');

  // Code block & inline code stay LTR & untouched
  assert.equal(document.querySelector('pre').getAttribute('dir'), 'ltr');
  assert.equal(document.querySelector('pre code').textContent, originalPreText);

  // KaTeX math stays LTR & untouched
  assert.equal(document.querySelector('.katex').getAttribute('dir'), 'ltr');
  assert.equal(document.querySelector('.katex').textContent, originalMathText);

  // Turning PersianFlow OFF restores original attributes completely
  processor.restoreAll();
  assert.equal(faP.getAttribute('data-pf-dir'), null);
  assert.equal(faP.getAttribute('dir'), null);
  assert.equal(enP.getAttribute('dir'), null);
});

test('Input handler detects live Persian/English direction in textarea & contenteditable without altering value', () => {
  const dom = new JSDOM(html, { url: 'https://aistudio.google.com/prompts/new_chat' });
  const { document, Event } = dom.window;
  const adapter = SiteManager.getAdapterForHostname('aistudio.google.com');
  const settings = SettingsManager.resolveForSite(SettingsManager.createDefaultSettings(), 'aistudio.google.com');
  const inputHandler = createInputHandler({ DirectionEngine });

  inputHandler.scanInputs(document, adapter, () => settings);

  const textarea = document.querySelector('#prompt-textarea');
  const faValue = 'این یک متن تست فارسی با دستور npm run build است.';
  textarea.value = faValue;
  textarea.dispatchEvent(new Event('input'));
  assert.equal(textarea.getAttribute('dir'), 'rtl');
  assert.equal(textarea.value, faValue); // Exact preservation

  textarea.value = 'Write a TypeScript helper function';
  textarea.dispatchEvent(new Event('input'));
  assert.equal(textarea.getAttribute('dir'), 'ltr');

  textarea.value = '';
  textarea.dispatchEvent(new Event('input'));
  assert.equal(textarea.getAttribute('dir'), null);

  const ce = document.querySelector('#contenteditable-input');
  ce.textContent = 'تست ویرایشگر contenteditable فارسی';
  ce.dispatchEvent(new Event('input'));
  assert.equal(ce.getAttribute('dir'), 'rtl');

  // Dynamically mounted textarea (like DeepSeek/React chat switch) handled by delegated listener
  const dynamicTa = document.createElement('textarea');
  document.body.appendChild(dynamicTa);
  dynamicTa.value = 'تایپ فارسی در کادر ورودی داینامیک DeepSeek';
  dynamicTa.dispatchEvent(new Event('input', { bubbles: true }));
  assert.equal(dynamicTa.getAttribute('dir'), 'rtl');
  assert.equal(dynamicTa.getAttribute('data-pf-input'), '1');

  // Nested paragraph inside contenteditable (like ChatGPT ProseMirror)
  const nestedCe = document.createElement('div');
  nestedCe.setAttribute('contenteditable', 'true');
  const innerP = document.createElement('p');
  innerP.textContent = 'سلام در ویرایشگر چندخطی ChatGPT';
  nestedCe.appendChild(innerP);
  document.body.appendChild(nestedCe);
  innerP.dispatchEvent(new Event('input', { bubbles: true }));
  assert.equal(nestedCe.getAttribute('dir'), 'rtl');
  assert.equal(innerP.getAttribute('dir'), 'rtl');

  // Open Shadow DOM textarea (like Web Component prompt editors in AI Studio / Gemini)
  const host = document.createElement('div');
  const shadow = host.attachShadow({ mode: 'open' });
  const shadowTa = document.createElement('textarea');
  shadowTa.value = 'تست تایپ فارسی درون Shadow DOM';
  shadow.appendChild(shadowTa);
  document.body.appendChild(host);
  inputHandler.scanInputs(document, adapter, () => settings);
  assert.equal(shadowTa.getAttribute('dir'), 'rtl');
  assert.equal(shadowTa.style.direction, 'rtl');
  assert.equal(shadowTa.getAttribute('data-pf-shadow-input'), '1');

  inputHandler.restoreAll();
  assert.equal(textarea.getAttribute('data-pf-input'), null);
  assert.equal(dynamicTa.getAttribute('data-pf-input'), null);
  assert.equal(shadowTa.getAttribute('data-pf-shadow-input'), null);
  assert.equal(shadowTa.style.direction, '');
});

test('MutationObserver handles streaming chunks incrementally without losing direction lock', async () => {
  const dom = new JSDOM(html, { url: 'https://chat.deepseek.com/a/chat/1' });
  const { window } = dom;
  const { document } = window;
  const adapter = SiteManager.getAdapterForHostname('chat.deepseek.com');
  const settings = SettingsManager.resolveForSite(SettingsManager.createDefaultSettings(), 'chat.deepseek.com');
  const processor = createElementProcessor({ DirectionEngine });

  let batchCalls = 0;
  const observer = createDomObserver({
    document,
    window,
    debounceMs: 10,
    onBatch(nodes) {
      batchCalls += 1;
      for (const n of nodes) processor.processSubtree(n, adapter, settings);
    },
  });
  observer.start(document.body);

  const streamP = document.createElement('p');
  streamP.textContent = 'پاسخ در حال';
  document.querySelector('.ds-markdown').appendChild(streamP);
  await new Promise((r) => setTimeout(r, 35));
  assert.equal(streamP.getAttribute('dir'), 'rtl');

  streamP.textContent = 'پاسخ در حال تولید است: React 19 + TypeScript';
  await new Promise((r) => setTimeout(r, 35));
  assert.equal(streamP.getAttribute('dir'), 'rtl');
  assert.ok(batchCalls >= 1);

  observer.stop();
});

test('StyleManager injects and cleanly removes Vazirmatn font faces & theme variables', () => {
  const dom = new JSDOM('<!doctype html><html><head></head><body></body></html>');
  const { document } = dom.window;
  const settings = SettingsManager.resolveForSite(SettingsManager.createDefaultSettings(), 'chatgpt.com');

  StyleManager.injectFontFaces(document, FontEngine, (p) => `chrome-extension://id/${p}`);
  StyleManager.applyThemeVariables(document, settings, FontEngine);

  assert.equal(document.documentElement.getAttribute('data-pf-active'), 'true');
  assert.equal(document.documentElement.getAttribute('data-pf-font'), 'on');
  assert.ok(document.getElementById(StyleManager.FONT_STYLE_ID));

  StyleManager.removeStyles(document);
  assert.equal(document.documentElement.getAttribute('data-pf-active'), null);
});

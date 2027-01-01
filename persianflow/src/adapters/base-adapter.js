/**
 * PersianFlow Base Site Adapter
 * Declares selector contracts without duplicating direction-detection logic.
 */
(function (root) {
  'use strict';

  const PF = (root.PersianFlow = root.PersianFlow || {});
  PF.Adapters = PF.Adapters || {};

  function createAdapter(config) {
    const hosts = Array.isArray(config.hosts) ? config.hosts : [];
    const baseExclude = [
      'pre',
      'code',
      'kbd',
      'samp',
      'svg',
      'math',
      '.katex',
      '.MathJax',
      '.monaco-editor',
      '.CodeMirror',
      '.cm-editor',
      '.shiki',
      'script',
      'style',
      '[data-pf-ignore]',
    ];

    return {
      id: config.id,
      name: config.name,
      tier: config.tier || 'Extended',
      hosts,
      matches(hostname) {
        const clean = String(hostname || '').toLowerCase().replace(/^www\./, '');
        return hosts.some((h) => clean === h || clean.endsWith(`.${h}`));
      },
      selectors: {
        userMessages: config.userMessages || [],
        aiMessages: config.aiMessages || [],
        contentBlocks: config.contentBlocks || [
          'p',
          'h1',
          'h2',
          'h3',
          'h4',
          'h5',
          'h6',
          'li',
          'blockquote',
          'table',
          'th',
          'td',
          'figcaption',
          'summary',
          'dt',
          'dd',
        ],
        inputs: config.inputs || [
          'textarea',
          '[contenteditable="true"]',
          '[contenteditable=""]',
          'input[type="text"]',
        ],
        exclude: baseExclude.concat(config.exclude || []),
        observerRoot: config.observerRoot || 'main, body',
      },
      getCombinedMessageSelector() {
        return this.selectors.userMessages.concat(this.selectors.aiMessages).join(', ');
      },
      getInputSelector() {
        return this.selectors.inputs.join(', ');
      },
      getContentBlockSelector() {
        return this.selectors.contentBlocks.join(', ');
      },
    };
  }

  PF.createAdapter = createAdapter;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { createAdapter };
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);

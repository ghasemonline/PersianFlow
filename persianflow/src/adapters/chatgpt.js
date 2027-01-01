(function (root) {
  'use strict';
  const PF = (root.PersianFlow = root.PersianFlow || {});
  const create = PF.createAdapter || require('./base-adapter.js').createAdapter;

  PF.Adapters.chatgpt = create({
    id: 'chatgpt',
    name: 'ChatGPT',
    tier: 'MVP',
    hosts: ['chatgpt.com'],
    userMessages: [
      '[data-message-author-role="user"] .whitespace-pre-wrap',
      '[data-message-author-role="user"]',
    ],
    aiMessages: [
      '[data-message-author-role="assistant"] .markdown',
      '[data-message-author-role="assistant"]',
      'article .markdown',
    ],
    inputs: [
      '#prompt-textarea',
      'textarea[data-id]',
      'div[contenteditable="true"][id="prompt-textarea"]',
      'form textarea',
    ],
    exclude: [
      '.cm-editor',
      '[data-testid="code-block"]',
      'button',
      'nav',
      '.sr-only',
    ],
    observerRoot: 'main, #__next, body',
  });
})(typeof globalThis !== 'undefined' ? globalThis : window);

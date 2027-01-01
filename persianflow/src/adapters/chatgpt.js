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
      '[data-testid^="conversation-turn"] .whitespace-pre-wrap',
    ],
    aiMessages: [
      '[data-message-author-role="assistant"] .markdown',
      '[data-message-author-role="assistant"]',
      'article .markdown',
      '.markdown',
      '.prose',
      '[data-testid^="conversation-turn"] .markdown',
    ],
    inputs: [
      '#prompt-textarea',
      'div.ProseMirror[contenteditable="true"]',
      'div[contenteditable="true"][id="prompt-textarea"]',
      'textarea[data-id]',
      'form textarea',
      'textarea',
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

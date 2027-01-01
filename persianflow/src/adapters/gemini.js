(function (root) {
  'use strict';
  const PF = (root.PersianFlow = root.PersianFlow || {});
  const create = PF.createAdapter || require('./base-adapter.js').createAdapter;

  PF.Adapters.gemini = create({
    id: 'gemini',
    name: 'Google Gemini',
    tier: 'Extended',
    hosts: ['gemini.google.com'],
    userMessages: [
      'user-query .query-text',
      'user-query',
    ],
    aiMessages: [
      'model-response .markdown',
      'message-content .markdown',
      '.model-response-text',
    ],
    inputs: [
      'rich-textarea .ql-editor',
      '.ql-editor[contenteditable="true"]',
      'textarea',
    ],
    exclude: ['code-block', '.mat-icon', '.material-symbols-outlined'],
    observerRoot: 'main, body',
  });
})(typeof globalThis !== 'undefined' ? globalThis : window);

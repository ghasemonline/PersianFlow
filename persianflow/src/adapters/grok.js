(function (root) {
  'use strict';
  const PF = (root.PersianFlow = root.PersianFlow || {});
  const create = PF.createAdapter || require('./base-adapter.js').createAdapter;

  PF.Adapters.grok = create({
    id: 'grok',
    name: 'Grok',
    tier: 'Extended',
    hosts: ['grok.com'],
    userMessages: ['[data-testid="user-message"]', '.message-bubble.user'],
    aiMessages: ['.message-bubble', '.response-content-markdown', '.prose'],
    inputs: ['textarea', '[contenteditable="true"]'],
    exclude: ['pre', 'code', 'svg'],
    observerRoot: 'main, body',
  });
})(typeof globalThis !== 'undefined' ? globalThis : window);

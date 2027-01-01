(function (root) {
  'use strict';
  const PF = (root.PersianFlow = root.PersianFlow || {});
  const create = PF.createAdapter || require('./base-adapter.js').createAdapter;

  PF.Adapters.generic = create({
    id: 'generic',
    name: 'Generic (محافظه‌کارانه)',
    tier: 'Generic',
    hosts: [],
    userMessages: ['[data-message-author-role="user"]', '.user-message'],
    aiMessages: ['[data-message-author-role="assistant"]', '.markdown', '.prose', 'article'],
    inputs: ['textarea', '[contenteditable="true"]'],
    exclude: ['nav', 'header', 'footer', 'aside', 'button', 'pre', 'code'],
    observerRoot: 'main, body',
  });
})(typeof globalThis !== 'undefined' ? globalThis : window);

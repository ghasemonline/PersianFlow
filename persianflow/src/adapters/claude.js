(function (root) {
  'use strict';
  const PF = (root.PersianFlow = root.PersianFlow || {});
  const create = PF.createAdapter || require('./base-adapter.js').createAdapter;

  PF.Adapters.claude = create({
    id: 'claude',
    name: 'Claude',
    tier: 'Extended',
    hosts: ['claude.ai'],
    userMessages: ['[data-testid="user-message"]'],
    aiMessages: ['.font-claude-message', '.prose', '[data-is-streaming]'],
    inputs: ['div.ProseMirror[contenteditable="true"]', '[contenteditable="true"]', 'textarea'],
    exclude: ['.code-block__code', 'pre', 'code'],
    observerRoot: 'main, body',
  });
})(typeof globalThis !== 'undefined' ? globalThis : window);

(function (root) {
  'use strict';
  const PF = (root.PersianFlow = root.PersianFlow || {});
  const create = PF.createAdapter || require('./base-adapter.js').createAdapter;

  PF.Adapters.copilot = create({
    id: 'copilot',
    name: 'Microsoft Copilot',
    tier: 'Extended',
    hosts: ['copilot.microsoft.com'],
    userMessages: ['[data-content="user-message"]'],
    aiMessages: ['[data-content="ai-message"]', '.prose'],
    inputs: ['#userInput', 'textarea', '[contenteditable="true"]'],
    exclude: ['pre', 'code', 'svg'],
    observerRoot: 'main, body',
  });
})(typeof globalThis !== 'undefined' ? globalThis : window);

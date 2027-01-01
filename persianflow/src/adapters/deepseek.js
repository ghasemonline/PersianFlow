(function (root) {
  'use strict';
  const PF = (root.PersianFlow = root.PersianFlow || {});
  const create = PF.createAdapter || require('./base-adapter.js').createAdapter;

  PF.Adapters.deepseek = create({
    id: 'deepseek',
    name: 'DeepSeek',
    tier: 'MVP',
    hosts: ['chat.deepseek.com'],
    userMessages: [
      '.fbb737a4',
      '[data-role="user"]',
      '.chat-message-user',
    ],
    aiMessages: [
      '.ds-markdown',
      '.ds-markdown--block',
      '[data-role="assistant"]',
      '.chat-message-assistant',
    ],
    inputs: [
      '#chat-input',
      'textarea#chat-input',
      'textarea',
    ],
    exclude: [
      '.md-code-block',
      '.md-code-block-banner',
      '.ds-icon',
      '.katex-display',
      '.katex',
    ],
    observerRoot: '#root, main, body',
  });
})(typeof globalThis !== 'undefined' ? globalThis : window);

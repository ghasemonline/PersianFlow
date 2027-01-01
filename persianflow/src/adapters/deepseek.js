(function (root) {
  'use strict';
  const PF = (root.PersianFlow = root.PersianFlow || {});
  const create = PF.createAdapter || require('./base-adapter.js').createAdapter;

  PF.Adapters.deepseek = create({
    id: 'deepseek',
    name: 'DeepSeek',
    tier: 'MVP',
    hosts: ['chat.deepseek.com', 'deepseek.com'],
    userMessages: [
      '.fbb737a4',
      '[class*="ds-message"]',
      '[data-role="user"]',
      '.chat-message-user',
      '[class*="user-message"]',
    ],
    aiMessages: [
      '.ds-markdown',
      '.ds-markdown--block',
      '[class*="ds-markdown"]',
      '.ds-markdown-paragraph',
      '[data-role="assistant"]',
      '.chat-message-assistant',
      '.markdown-body',
      '.prose',
    ],
    inputs: [
      '#chat-input',
      'textarea#chat-input',
      'textarea[placeholder]',
      'textarea',
      '[contenteditable="true"]',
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

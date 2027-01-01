(function (root) {
  'use strict';
  const PF = (root.PersianFlow = root.PersianFlow || {});
  const create = PF.createAdapter || require('./base-adapter.js').createAdapter;

  PF.Adapters['google-ai-studio'] = create({
    id: 'google-ai-studio',
    name: 'Google AI Studio',
    tier: 'MVP',
    hosts: ['aistudio.google.com'],
    userMessages: [
      'ms-chat-turn .user-prompt-container',
      '[data-turn-role="User"] .turn-content',
      '.chat-turn-container.user .turn-content',
      '.user-message',
    ],
    aiMessages: [
      'ms-chat-turn .model-prompt-container',
      'ms-cmark-node',
      '[data-turn-role="Model"] .turn-content',
      '.chat-turn-container.model .turn-content',
      '.model-response-text',
    ],
    inputs: [
      'ms-prompt-input-wrapper textarea',
      'ms-autosize-textarea textarea',
      'textarea[aria-label]',
      '[contenteditable="true"]',
    ],
    exclude: [
      'ms-code-block',
      '.material-symbols-outlined',
      '.material-icons',
      '.monaco-editor',
      '.cdk-overlay-container button',
      'mat-icon',
    ],
    observerRoot: 'ms-app, main, body',
  });
})(typeof globalThis !== 'undefined' ? globalThis : window);

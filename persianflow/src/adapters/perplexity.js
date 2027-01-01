(function (root) {
  'use strict';
  const PF = (root.PersianFlow = root.PersianFlow || {});
  const create = PF.createAdapter || require('./base-adapter.js').createAdapter;

  PF.Adapters.perplexity = create({
    id: 'perplexity',
    name: 'Perplexity',
    tier: 'Extended',
    hosts: ['perplexity.ai'],
    userMessages: ['h1.group\\/query', '[data-testid="user-message"]'],
    aiMessages: ['.prose', '[dir="auto"].prose'],
    inputs: ['textarea[placeholder]', 'textarea', '[contenteditable="true"]'],
    exclude: ['pre', 'code', '.citation'],
    observerRoot: 'main, body',
  });
})(typeof globalThis !== 'undefined' ? globalThis : window);

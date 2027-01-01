/**
 * PersianFlow Site Manager
 * Registry mapping hostnames to dedicated Site Adapters with conservative Generic fallback.
 */
(function (root) {
  'use strict';

  const PF = (root.PersianFlow = root.PersianFlow || {});
  const SUPPORTED_SITES = [
    { host: 'chatgpt.com', name: 'ChatGPT', tier: 'MVP' },
    { host: 'aistudio.google.com', name: 'Google AI Studio', tier: 'MVP' },
    { host: 'chat.deepseek.com', name: 'DeepSeek', tier: 'MVP' },
    { host: 'gemini.google.com', name: 'Google Gemini', tier: 'Extended' },
    { host: 'claude.ai', name: 'Claude', tier: 'Extended' },
    { host: 'copilot.microsoft.com', name: 'Microsoft Copilot', tier: 'Extended' },
    { host: 'perplexity.ai', name: 'Perplexity', tier: 'Extended' },
    { host: 'grok.com', name: 'Grok', tier: 'Extended' },
  ];

  function normalizeHost(hostname) {
    return String(hostname || '')
      .toLowerCase()
      .replace(/^www\./, '')
      .replace(/:\d+$/, '')
      .trim();
  }

  function getAdapterForHostname(hostname) {
    const clean = normalizeHost(hostname);
    const registry = PF.Adapters || {};
    const list = Object.values(registry);
    for (let i = 0; i < list.length; i += 1) {
      const adapter = list[i];
      if (!adapter || adapter.id === 'generic') continue;
      if (typeof adapter.matches === 'function' && adapter.matches(clean)) {
        return adapter;
      }
    }
    return registry.generic || null;
  }

  function getSiteDisplayInfo(hostname) {
    const clean = normalizeHost(hostname);
    const found = SUPPORTED_SITES.find(
      (site) => clean === site.host || clean.endsWith(`.${site.host}`)
    );
    if (found) return found;
    return {
      host: clean || 'unknown',
      name: clean || 'سایت ناشناس',
      tier: 'Generic',
    };
  }

  PF.SiteManager = {
    SUPPORTED_SITES,
    normalizeHost,
    getAdapterForHostname,
    getSiteDisplayInfo,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = PF.SiteManager;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);

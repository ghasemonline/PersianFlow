/**
 * PersianFlow Settings Manager
 * Schema validation, versioning, migration, import/export, and per-site resolution.
 */
(function (root) {
  'use strict';

  const PF = (root.PersianFlow = root.PersianFlow || {});
  const SCHEMA_VERSION = 1;
  const STORAGE_KEY = 'persianflow_settings';

  const DEFAULT_SITES = {
    'chatgpt.com': { enabled: true },
    'aistudio.google.com': { enabled: true },
    'chat.deepseek.com': { enabled: true },
    'gemini.google.com': { enabled: true },
    'claude.ai': { enabled: true },
    'copilot.microsoft.com': { enabled: true },
    'perplexity.ai': { enabled: true },
    'grok.com': { enabled: true },
  };

  function createDefaultSettings() {
    return {
      schemaVersion: SCHEMA_VERSION,
      enabled: true,
      defaultFont: 'Vazirmatn',
      customFontName: '',
      fontSize: 15,
      fontWeight: 400,
      lineHeight: 1.8,
      letterSpacing: 0,
      directionMode: 'auto', // 'auto' | 'rtl' | 'ltr' | 'site'
      rtlThreshold: 0.25,
      isolateInlineBidi: true,
      darkMode: 'system', // 'system' | 'light' | 'dark'
      features: {
        smartDirection: true,
        fontEnhancement: true,
        inputEnhancement: true,
        responseEnhancement: true,
      },
      customExcludeSelectors: [],
      customDomains: [],
      sites: JSON.parse(JSON.stringify(DEFAULT_SITES)),
    };
  }

  function sanitizeNumber(value, min, max, fallback) {
    const n = Number(value);
    if (!Number.isFinite(n)) return fallback;
    return Math.min(max, Math.max(min, n));
  }

  function normalizeHostname(hostname) {
    return String(hostname || '')
      .toLowerCase()
      .replace(/^www\./, '')
      .replace(/:\d+$/, '')
      .trim();
  }

  function sanitizeSelectors(list) {
    if (!Array.isArray(list)) return [];
    return list
      .map((item) => String(item || '').trim())
      .filter((item) => item.length > 0 && item.length <= 200)
      .slice(0, 100);
  }

  function migrateAndValidate(raw) {
    const defaults = createDefaultSettings();
    if (!raw || typeof raw !== 'object') {
      return defaults;
    }

    // Future version migrations go here using raw.schemaVersion
    const validModes = ['auto', 'rtl', 'ltr', 'site'];
    const validThemes = ['system', 'light', 'dark'];
    const validFonts = [
      'Vazirmatn',
      'Vazirmatn FD',
      'Sahel',
      'Shabnam',
      'Tahoma',
      'Arial',
      'System Default',
      'Custom Local Font',
    ];

    const merged = {
      schemaVersion: SCHEMA_VERSION,
      enabled: typeof raw.enabled === 'boolean' ? raw.enabled : defaults.enabled,
      defaultFont: validFonts.includes(raw.defaultFont) ? raw.defaultFont : defaults.defaultFont,
      customFontName: String(raw.customFontName || '').slice(0, 80),
      fontSize: sanitizeNumber(raw.fontSize, 12, 26, defaults.fontSize),
      fontWeight: [400, 500, 600, 700].includes(Number(raw.fontWeight))
        ? Number(raw.fontWeight)
        : defaults.fontWeight,
      lineHeight: sanitizeNumber(raw.lineHeight, 1.2, 2.6, defaults.lineHeight),
      letterSpacing: sanitizeNumber(raw.letterSpacing, -0.5, 2, defaults.letterSpacing),
      directionMode: validModes.includes(raw.directionMode)
        ? raw.directionMode
        : defaults.directionMode,
      rtlThreshold: sanitizeNumber(raw.rtlThreshold, 0.05, 0.9, defaults.rtlThreshold),
      isolateInlineBidi:
        typeof raw.isolateInlineBidi === 'boolean'
          ? raw.isolateInlineBidi
          : defaults.isolateInlineBidi,
      darkMode: validThemes.includes(raw.darkMode) ? raw.darkMode : defaults.darkMode,
      features: {
        smartDirection:
          raw.features && typeof raw.features.smartDirection === 'boolean'
            ? raw.features.smartDirection
            : defaults.features.smartDirection,
        fontEnhancement:
          raw.features && typeof raw.features.fontEnhancement === 'boolean'
            ? raw.features.fontEnhancement
            : defaults.features.fontEnhancement,
        inputEnhancement:
          raw.features && typeof raw.features.inputEnhancement === 'boolean'
            ? raw.features.inputEnhancement
            : defaults.features.inputEnhancement,
        responseEnhancement:
          raw.features && typeof raw.features.responseEnhancement === 'boolean'
            ? raw.features.responseEnhancement
            : defaults.features.responseEnhancement,
      },
      customExcludeSelectors: sanitizeSelectors(raw.customExcludeSelectors),
      customDomains: Array.isArray(raw.customDomains)
        ? Array.from(new Set(raw.customDomains.map(normalizeHostname).filter(Boolean))).slice(0, 50)
        : [],
      sites: JSON.parse(JSON.stringify(DEFAULT_SITES)),
    };

    if (raw.sites && typeof raw.sites === 'object') {
      Object.keys(raw.sites).forEach((hostKey) => {
        const cleanHost = normalizeHostname(hostKey);
        const siteVal = raw.sites[hostKey];
        if (!cleanHost || !siteVal || typeof siteVal !== 'object') return;
        const nextSite = {};
        if (typeof siteVal.enabled === 'boolean') nextSite.enabled = siteVal.enabled;
        if (validFonts.includes(siteVal.font)) nextSite.font = siteVal.font;
        if (validModes.includes(siteVal.directionMode)) nextSite.directionMode = siteVal.directionMode;
        if (typeof siteVal.responseEnhancement === 'boolean') {
          nextSite.responseEnhancement = siteVal.responseEnhancement;
        }
        if (typeof siteVal.inputEnhancement === 'boolean') {
          nextSite.inputEnhancement = siteVal.inputEnhancement;
        }
        merged.sites[cleanHost] = Object.assign(
          {},
          merged.sites[cleanHost] || { enabled: true },
          nextSite
        );
      });
    }

    return merged;
  }

  function resolveForSite(settings, hostname) {
    const clean = migrateAndValidate(settings);
    const host = normalizeHostname(hostname);
    const siteConfig = clean.sites[host] || null;
    const isKnownSite = Boolean(siteConfig) || clean.customDomains.includes(host);

    // Unknown sites stay inactive by default for conservative behavior
    const siteEnabled = siteConfig
      ? siteConfig.enabled !== false
      : clean.customDomains.includes(host);

    return {
      active: Boolean(clean.enabled && siteEnabled),
      globalEnabled: clean.enabled,
      siteEnabled,
      isKnownSite,
      hostname: host,
      fontFamily: (siteConfig && siteConfig.font) || clean.defaultFont,
      customFontName: clean.customFontName,
      fontSize: clean.fontSize,
      fontWeight: clean.fontWeight,
      lineHeight: clean.lineHeight,
      letterSpacing: clean.letterSpacing,
      directionMode: (siteConfig && siteConfig.directionMode) || clean.directionMode,
      rtlThreshold: clean.rtlThreshold,
      isolateInlineBidi: clean.isolateInlineBidi,
      customExcludeSelectors: clean.customExcludeSelectors,
      features: {
        smartDirection: clean.features.smartDirection,
        fontEnhancement: clean.features.fontEnhancement,
        inputEnhancement:
          siteConfig && typeof siteConfig.inputEnhancement === 'boolean'
            ? siteConfig.inputEnhancement
            : clean.features.inputEnhancement,
        responseEnhancement:
          siteConfig && typeof siteConfig.responseEnhancement === 'boolean'
            ? siteConfig.responseEnhancement
            : clean.features.responseEnhancement,
      },
    };
  }

  function exportSettingsJSON(settings) {
    return JSON.stringify(migrateAndValidate(settings), null, 2);
  }

  function importSettingsJSON(jsonText) {
    const parsed = JSON.parse(jsonText);
    return migrateAndValidate(parsed);
  }

  PF.SettingsManager = {
    SCHEMA_VERSION,
    STORAGE_KEY,
    DEFAULT_SITES,
    createDefaultSettings,
    migrateAndValidate,
    resolveForSite,
    normalizeHostname,
    exportSettingsJSON,
    importSettingsJSON,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = PF.SettingsManager;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);

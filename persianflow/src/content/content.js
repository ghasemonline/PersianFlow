/**
 * PersianFlow Content Script Orchestrator
 * Connects BrowserAPI, SettingsManager, SiteManager, ElementProcessor, InputHandler, and DomObserver.
 */
(function (root) {
  'use strict';

  const PF = (root.PersianFlow = root.PersianFlow || {});
  if (root.__persianFlowInitialized) return;
  root.__persianFlowInitialized = true;

  const {
    BrowserAPI,
    DirectionEngine,
    FontEngine,
    StyleManager,
    SettingsManager,
    SiteManager,
    createElementProcessor,
    createInputHandler,
    createDomObserver,
  } = PF;

  const hostname = SiteManager.normalizeHost(window.location.hostname);
  const adapter = SiteManager.getAdapterForHostname(hostname);
  const processor = createElementProcessor({ DirectionEngine });
  const inputHandler = createInputHandler({ DirectionEngine });

  let currentSettings = SettingsManager.createDefaultSettings();
  let effectiveSettings = SettingsManager.resolveForSite(currentSettings, hostname);

  function applyState() {
    effectiveSettings = SettingsManager.resolveForSite(currentSettings, hostname);

    if (!effectiveSettings.active) {
      observer.stop();
      processor.restoreAll();
      inputHandler.restoreAll();
      StyleManager.removeStyles(document);
      return;
    }

    StyleManager.injectFontFaces(document, FontEngine, (assetPath) => BrowserAPI.getURL(assetPath));
    StyleManager.applyThemeVariables(document, effectiveSettings, FontEngine);

    processor.clearCache();
    processor.processSubtree(document, adapter, effectiveSettings);
    inputHandler.scanInputs(document, adapter, () => effectiveSettings);

    const observerRoot = document.body || document.documentElement;
    observer.start(observerRoot);
  }

  const observer = createDomObserver({
    document,
    window,
    debounceMs: 50,
    onBatch(nodes) {
      if (!effectiveSettings.active) return;
      for (let i = 0; i < nodes.length; i += 1) {
        const node = nodes[i];
        if (!node || !node.isConnected) continue;
        processor.processSubtree(node, adapter, effectiveSettings);
        inputHandler.scanInputs(node, adapter, () => effectiveSettings);
      }
    },
    onRouteChange() {
      if (!effectiveSettings.active) return;
      setTimeout(() => {
        if (!effectiveSettings.active) return;
        processor.processSubtree(document, adapter, effectiveSettings);
        inputHandler.scanInputs(document, adapter, () => effectiveSettings);
      }, 150);
    },
  });

  async function reloadFromStorageAndApply() {
    const data = await BrowserAPI.storageGet(SettingsManager.STORAGE_KEY);
    currentSettings = SettingsManager.migrateAndValidate(data[SettingsManager.STORAGE_KEY]);
    applyState();
  }

  BrowserAPI.onStorageChanged((changes, areaName) => {
    if (areaName !== 'local') return;
    if (changes[SettingsManager.STORAGE_KEY]) {
      currentSettings = SettingsManager.migrateAndValidate(
        changes[SettingsManager.STORAGE_KEY].newValue
      );
      applyState();
    }
  });

  BrowserAPI.onMessage((message, _sender, sendResponse) => {
    if (!message || typeof message !== 'object') return false;
    if (message.type === 'PF_PING') {
      sendResponse({
        ok: true,
        hostname,
        adapterId: adapter ? adapter.id : 'generic',
        adapterName: adapter ? adapter.name : 'Generic',
        active: effectiveSettings.active,
        touchedCount: processor.getTouchedCount(),
      });
      return false;
    }
    if (message.type === 'PF_APPLY_SETTINGS' && message.settings) {
      // Apply immediately from popup message without waiting for async storage event
      currentSettings = SettingsManager.migrateAndValidate(message.settings);
      applyState();
      sendResponse({ ok: true, active: effectiveSettings.active, touchedCount: processor.getTouchedCount() });
      return false;
    }
    if (message.type === 'PF_RESCAN') {
      reloadFromStorageAndApply().then(() => {
        sendResponse({ ok: true, active: effectiveSettings.active, touchedCount: processor.getTouchedCount() });
      });
      return true;
    }
    return false;
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', reloadFromStorageAndApply, { once: true });
  } else {
    reloadFromStorageAndApply();
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);

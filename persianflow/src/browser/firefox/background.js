/**
 * PersianFlow Firefox MV3 Background Event Page
 * Loaded via manifest background.scripts (never service_worker).
 * Zero network requests, zero telemetry, zero remote code.
 */
(function () {
  'use strict';

  const { BrowserAPI, SettingsManager } = globalThis.PersianFlow;

  BrowserAPI.onInstalled(async () => {
    const existing = await BrowserAPI.storageGet(SettingsManager.STORAGE_KEY);
    const current = existing[SettingsManager.STORAGE_KEY];
    const next = SettingsManager.migrateAndValidate(current);
    await BrowserAPI.storageSet({ [SettingsManager.STORAGE_KEY]: next });
  });

  BrowserAPI.onMessage((message, _sender, sendResponse) => {
    if (!message || typeof message !== 'object') return false;

    if (message.type === 'PF_GET_SETTINGS') {
      return BrowserAPI.storageGet(SettingsManager.STORAGE_KEY).then((data) => {
        const settings = SettingsManager.migrateAndValidate(data[SettingsManager.STORAGE_KEY]);
        const response = { ok: true, settings };
        if (typeof sendResponse === 'function') sendResponse(response);
        return response;
      });
    }

    if (message.type === 'PF_RESET_SETTINGS') {
      const defaults = SettingsManager.createDefaultSettings();
      return BrowserAPI.storageSet({ [SettingsManager.STORAGE_KEY]: defaults }).then(() => {
        const response = { ok: true, settings: defaults };
        if (typeof sendResponse === 'function') sendResponse(response);
        return response;
      });
    }

    return false;
  });
})();

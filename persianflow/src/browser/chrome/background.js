/**
 * PersianFlow Chrome MV3 Service Worker Background
 * Strictly minimal: seeds default settings on install and handles settings requests.
 * Zero network requests, zero telemetry, zero remote code.
 */
importScripts('../browser/browser-api.js', '../core/settings-manager.js');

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
    BrowserAPI.storageGet(SettingsManager.STORAGE_KEY).then((data) => {
      const settings = SettingsManager.migrateAndValidate(data[SettingsManager.STORAGE_KEY]);
      sendResponse({ ok: true, settings });
    });
    return true;
  }

  if (message.type === 'PF_RESET_SETTINGS') {
    const defaults = SettingsManager.createDefaultSettings();
    BrowserAPI.storageSet({ [SettingsManager.STORAGE_KEY]: defaults }).then(() => {
      sendResponse({ ok: true, settings: defaults });
    });
    return true;
  }

  return false;
});

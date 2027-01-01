/**
 * PersianFlow Cross-Browser API Wrapper
 * Normalizes chrome.* (callback/Promise) and browser.* (Promise) WebExtensions APIs.
 */
(function (root) {
  'use strict';

  const PF = (root.PersianFlow = root.PersianFlow || {});
  const isFirefox =
    typeof root.browser !== 'undefined' &&
    Boolean(root.browser.runtime) &&
    Boolean(root.browser.runtime.id);
  const rawApi = isFirefox
    ? root.browser
    : typeof root.chrome !== 'undefined'
    ? root.chrome
    : null;

  function storageGet(keys) {
    if (!rawApi || !rawApi.storage || !rawApi.storage.local) {
      return Promise.resolve({});
    }
    return new Promise((resolve) => {
      try {
        const result = rawApi.storage.local.get(keys, (data) => {
          resolve(data || {});
        });
        if (result && typeof result.then === 'function') {
          result.then((data) => resolve(data || {})).catch(() => resolve({}));
        }
      } catch (_err) {
        resolve({});
      }
    });
  }

  function storageSet(obj) {
    if (!rawApi || !rawApi.storage || !rawApi.storage.local) {
      return Promise.resolve();
    }
    return new Promise((resolve) => {
      try {
        const result = rawApi.storage.local.set(obj, () => resolve());
        if (result && typeof result.then === 'function') {
          result.then(() => resolve()).catch(() => resolve());
        }
      } catch (_err) {
        resolve();
      }
    });
  }

  function onStorageChanged(callback) {
    if (!rawApi || !rawApi.storage || !rawApi.storage.onChanged) return;
    rawApi.storage.onChanged.addListener(callback);
  }

  function getURL(path) {
    if (rawApi && rawApi.runtime && typeof rawApi.runtime.getURL === 'function') {
      return rawApi.runtime.getURL(path);
    }
    return path;
  }

  function getManifestVersion() {
    if (rawApi && rawApi.runtime && typeof rawApi.runtime.getManifest === 'function') {
      const m = rawApi.runtime.getManifest();
      return m && m.version ? m.version : '1.0.0';
    }
    return '1.0.0';
  }

  function queryActiveTab() {
    if (!rawApi || !rawApi.tabs || !rawApi.tabs.query) {
      return Promise.resolve(null);
    }
    return new Promise((resolve) => {
      try {
        const res = rawApi.tabs.query({ active: true, currentWindow: true }, (tabs) => {
          resolve(tabs && tabs[0] ? tabs[0] : null);
        });
        if (res && typeof res.then === 'function') {
          res.then((tabs) => resolve(tabs && tabs[0] ? tabs[0] : null)).catch(() => resolve(null));
        }
      } catch (_err) {
        resolve(null);
      }
    });
  }

  function sendMessageToTab(tabId, message) {
    if (!rawApi || !rawApi.tabs || !rawApi.tabs.sendMessage || typeof tabId !== 'number') {
      return Promise.resolve(null);
    }
    return new Promise((resolve) => {
      try {
        const res = rawApi.tabs.sendMessage(tabId, message, (resp) => {
          if (rawApi.runtime && rawApi.runtime.lastError) {
            resolve(null);
            return;
          }
          resolve(resp || null);
        });
        if (res && typeof res.then === 'function') {
          res.then((resp) => resolve(resp || null)).catch(() => resolve(null));
        }
      } catch (_err) {
        resolve(null);
      }
    });
  }

  function openOptionsPage() {
    if (rawApi && rawApi.runtime && typeof rawApi.runtime.openOptionsPage === 'function') {
      rawApi.runtime.openOptionsPage();
    }
  }

  function onMessage(handler) {
    if (!rawApi || !rawApi.runtime || !rawApi.runtime.onMessage) return;
    rawApi.runtime.onMessage.addListener(handler);
  }

  function onInstalled(handler) {
    if (!rawApi || !rawApi.runtime || !rawApi.runtime.onInstalled) return;
    rawApi.runtime.onInstalled.addListener(handler);
  }

  PF.BrowserAPI = {
    isFirefox,
    browserName: isFirefox ? 'firefox' : 'chrome',
    raw: rawApi,
    storageGet,
    storageSet,
    onStorageChanged,
    getURL,
    getManifestVersion,
    queryActiveTab,
    sendMessageToTab,
    openOptionsPage,
    onMessage,
    onInstalled,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = PF.BrowserAPI;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);

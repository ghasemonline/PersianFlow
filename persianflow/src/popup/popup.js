(function () {
  'use strict';

  const { BrowserAPI, SettingsManager, SiteManager } = globalThis.PersianFlow;

  const els = {
    globalEnabled: document.getElementById('globalEnabled'),
    siteName: document.getElementById('siteName'),
    siteHost: document.getElementById('siteHost'),
    siteToggleBtn: document.getElementById('siteToggleBtn'),
    smartDirection: document.getElementById('smartDirection'),
    fontEnhancement: document.getElementById('fontEnhancement'),
    inputEnhancement: document.getElementById('inputEnhancement'),
    fontSelect: document.getElementById('fontSelect'),
    directionSegment: document.getElementById('directionSegment'),
    fontSize: document.getElementById('fontSize'),
    fontSizeValue: document.getElementById('fontSizeValue'),
    lineHeight: document.getElementById('lineHeight'),
    lineHeightValue: document.getElementById('lineHeightValue'),
    saveStatus: document.getElementById('saveStatus'),
    openOptionsBtn: document.getElementById('openOptionsBtn'),
  };

  let settings = SettingsManager.createDefaultSettings();
  let currentHost = '';
  let activeTabId = null;

  function showSaved(label) {
    els.saveStatus.textContent = label || 'تنظیمات ذخیره شد';
  }

  function render() {
    els.globalEnabled.checked = settings.enabled;
    els.smartDirection.checked = settings.features.smartDirection;
    els.fontEnhancement.checked = settings.features.fontEnhancement;
    els.inputEnhancement.checked = settings.features.inputEnhancement;
    els.fontSelect.value = settings.defaultFont;
    els.fontSize.value = String(settings.fontSize);
    els.fontSizeValue.textContent = `${settings.fontSize}px`;
    els.lineHeight.value = String(settings.lineHeight);
    els.lineHeightValue.textContent = Number(settings.lineHeight).toFixed(1);

    const buttons = els.directionSegment.querySelectorAll('button');
    buttons.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.mode === settings.directionMode);
    });

    const info = SiteManager.getSiteDisplayInfo(currentHost);
    els.siteName.textContent = info.name;
    els.siteHost.textContent = currentHost || 'صفحه مرورگر';

    if (currentHost) {
      const effective = SettingsManager.resolveForSite(settings, currentHost);
      const isEnabled = effective.siteEnabled;
      els.siteToggleBtn.classList.toggle('active', isEnabled && settings.enabled);
      els.siteToggleBtn.textContent = isEnabled ? 'فعال در این سایت' : 'غیرفعال در این سایت';
      els.siteToggleBtn.disabled = false;
    } else {
      els.siteToggleBtn.classList.remove('active');
      els.siteToggleBtn.textContent = 'خارج از دامنه وب';
      els.siteToggleBtn.disabled = true;
    }
  }

  async function persist() {
    settings = SettingsManager.migrateAndValidate(settings);
    await BrowserAPI.storageSet({ [SettingsManager.STORAGE_KEY]: settings });
    if (typeof activeTabId === 'number') {
      await BrowserAPI.sendMessageToTab(activeTabId, {
        type: 'PF_APPLY_SETTINGS',
        settings,
      });
    }
    showSaved('تنظیمات ذخیره شد');
  }

  async function init() {
    const data = await BrowserAPI.storageGet(SettingsManager.STORAGE_KEY);
    settings = SettingsManager.migrateAndValidate(data[SettingsManager.STORAGE_KEY]);

    const tab = await BrowserAPI.queryActiveTab();
    if (tab) {
      activeTabId = tab.id;
      if (tab.url) {
        try {
          const parsed = new URL(tab.url);
          if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
            currentHost = SiteManager.normalizeHost(parsed.hostname);
          }
        } catch (_err) {
          currentHost = '';
        }
      }
      if (!currentHost && typeof activeTabId === 'number') {
        const ping = await BrowserAPI.sendMessageToTab(activeTabId, { type: 'PF_PING' });
        if (ping && ping.hostname) {
          currentHost = SiteManager.normalizeHost(ping.hostname);
        }
      }
    }

    render();
  }

  els.globalEnabled.addEventListener('change', () => {
    settings.enabled = els.globalEnabled.checked;
    render();
    persist();
  });

  els.siteToggleBtn.addEventListener('click', () => {
    if (!currentHost) return;
    const effective = SettingsManager.resolveForSite(settings, currentHost);
    const nextEnabled = !effective.siteEnabled;
    settings.sites[currentHost] = Object.assign({}, settings.sites[currentHost] || {}, {
      enabled: nextEnabled,
    });
    if (nextEnabled && !effective.isKnownSite && !settings.customDomains.includes(currentHost)) {
      settings.customDomains.push(currentHost);
    }
    render();
    persist();
  });

  els.smartDirection.addEventListener('change', () => {
    settings.features.smartDirection = els.smartDirection.checked;
    persist();
  });

  els.fontEnhancement.addEventListener('change', () => {
    settings.features.fontEnhancement = els.fontEnhancement.checked;
    persist();
  });

  els.inputEnhancement.addEventListener('change', () => {
    settings.features.inputEnhancement = els.inputEnhancement.checked;
    persist();
  });

  els.fontSelect.addEventListener('change', () => {
    settings.defaultFont = els.fontSelect.value;
    persist();
  });

  els.directionSegment.querySelectorAll('button').forEach((btn) => {
    btn.addEventListener('click', () => {
      settings.directionMode = btn.dataset.mode;
      render();
      persist();
    });
  });

  let previewTimer = null;
  function sendLivePreview() {
    if (previewTimer !== null || typeof activeTabId !== 'number') return;
    previewTimer = setTimeout(() => {
      previewTimer = null;
      BrowserAPI.sendMessageToTab(activeTabId, {
        type: 'PF_APPLY_SETTINGS',
        settings: SettingsManager.migrateAndValidate(settings),
      });
    }, 40);
  }

  els.fontSize.addEventListener('input', () => {
    settings.fontSize = Number(els.fontSize.value);
    els.fontSizeValue.textContent = `${settings.fontSize}px`;
    sendLivePreview();
  });
  els.fontSize.addEventListener('change', persist);

  els.lineHeight.addEventListener('input', () => {
    settings.lineHeight = Number(els.lineHeight.value);
    els.lineHeightValue.textContent = settings.lineHeight.toFixed(1);
    sendLivePreview();
  });
  els.lineHeight.addEventListener('change', persist);

  els.openOptionsBtn.addEventListener('click', () => {
    BrowserAPI.openOptionsPage();
  });

  init();
})();

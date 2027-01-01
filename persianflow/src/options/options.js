(function () {
  'use strict';

  const { BrowserAPI, SettingsManager, SiteManager } = globalThis.PersianFlow;
  let settings = SettingsManager.createDefaultSettings();

  const statusEl = document.getElementById('statusMessage');
  const titleEl = document.getElementById('pageTitle');
  const sitesTbody = document.getElementById('sitesTbody');
  const backupJson = document.getElementById('backupJson');

  const tabTitles = {
    general: 'تنظیمات عمومی',
    typography: 'فونت و تایپوگرافی',
    direction: 'موتور RTL / LTR',
    websites: 'مدیریت سایت‌ها',
    exceptions: 'استثناها و CSS',
    'custom-fonts': 'فونت‌های محلی',
    backup: 'پشتیبان‌گیری و بازیابی',
    about: 'درباره و مجوزها',
  };

  function setStatus(text) {
    statusEl.textContent = text;
  }

  async function save() {
    settings = SettingsManager.migrateAndValidate(settings);
    await BrowserAPI.storageSet({ [SettingsManager.STORAGE_KEY]: settings });
    setStatus('ذخیره شد');
  }

  function renderSites() {
    sitesTbody.innerHTML = '';
    SiteManager.SUPPORTED_SITES.forEach((site) => {
      const conf = settings.sites[site.host] || { enabled: true };
      const tr = document.createElement('tr');

      const tdName = document.createElement('td');
      tdName.textContent = `${site.name} (${site.host})`;

      const tdToggle = document.createElement('td');
      const chk = document.createElement('input');
      chk.type = 'checkbox';
      chk.checked = conf.enabled !== false;
      chk.addEventListener('change', () => {
        settings.sites[site.host] = Object.assign({}, settings.sites[site.host] || {}, {
          enabled: chk.checked,
        });
        save();
      });
      tdToggle.appendChild(chk);

      const tdFont = document.createElement('td');
      const selFont = document.createElement('select');
      ['', 'Vazirmatn', 'Vazirmatn FD', 'Sahel', 'Shabnam', 'Tahoma', 'Arial'].forEach((f) => {
        const opt = document.createElement('option');
        opt.value = f;
        opt.textContent = f || 'پیش‌فرض سراسری';
        if ((conf.font || '') === f) opt.selected = true;
        selFont.appendChild(opt);
      });
      selFont.addEventListener('change', () => {
        const next = Object.assign({}, settings.sites[site.host] || { enabled: true });
        if (selFont.value) next.font = selFont.value;
        else delete next.font;
        settings.sites[site.host] = next;
        save();
      });
      tdFont.appendChild(selFont);

      const tdDir = document.createElement('td');
      const selDir = document.createElement('select');
      [
        ['', 'پیش‌فرض سراسری'],
        ['auto', 'Auto'],
        ['rtl', 'RTL'],
        ['ltr', 'LTR'],
        ['site', 'Site'],
      ].forEach(([val, label]) => {
        const opt = document.createElement('option');
        opt.value = val;
        opt.textContent = label;
        if ((conf.directionMode || '') === val) opt.selected = true;
        selDir.appendChild(opt);
      });
      selDir.addEventListener('change', () => {
        const next = Object.assign({}, settings.sites[site.host] || { enabled: true });
        if (selDir.value) next.directionMode = selDir.value;
        else delete next.directionMode;
        settings.sites[site.host] = next;
        save();
      });
      tdDir.appendChild(selDir);

      const tdReset = document.createElement('td');
      const btnReset = document.createElement('button');
      btnReset.type = 'button';
      btnReset.className = 'opt-btn';
      btnReset.textContent = 'بازنشانی';
      btnReset.addEventListener('click', () => {
        settings.sites[site.host] = { enabled: true };
        renderSites();
        save();
      });
      tdReset.appendChild(btnReset);

      tr.append(tdName, tdToggle, tdFont, tdDir, tdReset);
      sitesTbody.appendChild(tr);
    });
  }

  function renderFields() {
    document.getElementById('optEnabled').checked = settings.enabled;
    document.getElementById('optResponseEnhancement').checked = settings.features.responseEnhancement;
    document.getElementById('optInputEnhancement').checked = settings.features.inputEnhancement;
    document.getElementById('optDefaultFont').value = settings.defaultFont;
    document.getElementById('optFontWeight').value = String(settings.fontWeight);
    document.getElementById('optFontSize').value = String(settings.fontSize);
    document.getElementById('optLineHeight').value = String(settings.lineHeight);
    document.getElementById('optLetterSpacing').value = String(settings.letterSpacing);
    document.getElementById('optSmartDirection').checked = settings.features.smartDirection;
    document.getElementById('optDirectionMode').value = settings.directionMode;
    document.getElementById('optRtlThreshold').value = String(settings.rtlThreshold);
    document.getElementById('optExcludeSelectors').value = settings.customExcludeSelectors.join('\n');
    document.getElementById('optCustomFontName').value = settings.customFontName;
    backupJson.value = SettingsManager.exportSettingsJSON(settings);
    renderSites();
  }

  document.querySelectorAll('#navMenu button').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tab = btn.dataset.tab;
      document.querySelectorAll('#navMenu button').forEach((b) => b.classList.toggle('active', b === btn));
      document.querySelectorAll('.opt-panel').forEach((p) => p.classList.toggle('active', p.dataset.panel === tab));
      titleEl.textContent = tabTitles[tab] || 'تنظیمات';
    });
  });

  document.getElementById('optEnabled').addEventListener('change', (e) => { settings.enabled = e.target.checked; save(); });
  document.getElementById('optResponseEnhancement').addEventListener('change', (e) => { settings.features.responseEnhancement = e.target.checked; save(); });
  document.getElementById('optInputEnhancement').addEventListener('change', (e) => { settings.features.inputEnhancement = e.target.checked; save(); });
  document.getElementById('optDefaultFont').addEventListener('change', (e) => { settings.defaultFont = e.target.value; save(); });
  document.getElementById('optFontWeight').addEventListener('change', (e) => { settings.fontWeight = Number(e.target.value); save(); });
  document.getElementById('optFontSize').addEventListener('change', (e) => { settings.fontSize = Number(e.target.value); save(); });
  document.getElementById('optLineHeight').addEventListener('change', (e) => { settings.lineHeight = Number(e.target.value); save(); });
  document.getElementById('optLetterSpacing').addEventListener('change', (e) => { settings.letterSpacing = Number(e.target.value); save(); });
  document.getElementById('optSmartDirection').addEventListener('change', (e) => { settings.features.smartDirection = e.target.checked; save(); });
  document.getElementById('optDirectionMode').addEventListener('change', (e) => { settings.directionMode = e.target.value; save(); });
  document.getElementById('optRtlThreshold').addEventListener('change', (e) => { settings.rtlThreshold = Number(e.target.value); save(); });
  document.getElementById('optExcludeSelectors').addEventListener('change', (e) => {
    settings.customExcludeSelectors = e.target.value.split('\n').map((s) => s.trim()).filter(Boolean);
    save();
  });
  document.getElementById('optCustomFontName').addEventListener('change', (e) => { settings.customFontName = e.target.value.trim(); save(); });

  document.getElementById('exportBtn').addEventListener('click', () => {
    backupJson.value = SettingsManager.exportSettingsJSON(settings);
    setStatus('فایل JSON آماده کپی است');
  });

  document.getElementById('importBtn').addEventListener('click', () => {
    try {
      settings = SettingsManager.importSettingsJSON(backupJson.value);
      renderFields();
      save();
      setStatus('تنظیمات بازیابی شد');
    } catch (_err) {
      setStatus('ساختار JSON نامعتبر است');
    }
  });

  document.getElementById('resetBtn').addEventListener('click', () => {
    settings = SettingsManager.createDefaultSettings();
    renderFields();
    save();
    setStatus('تنظیمات به پیش‌فرض بازنشانی شد');
  });

  BrowserAPI.storageGet(SettingsManager.STORAGE_KEY).then((data) => {
    settings = SettingsManager.migrateAndValidate(data[SettingsManager.STORAGE_KEY]);
    renderFields();
  });
})();

/**
 * PersianFlow Font Management Engine
 * Generates @font-face declarations for bundled licensed fonts (Vazirmatn & Vazirmatn FD)
 * and resolves safe font-family stacks without touching code or icon fonts.
 */
(function (root) {
  'use strict';

  const PF = (root.PersianFlow = root.PersianFlow || {});

  const FONT_CATALOG = {
    Vazirmatn: {
      id: 'Vazirmatn',
      label: 'Vazirmatn (پیش‌فرض · دارای مجوز OFL)',
      bundled: true,
      stack: '"PF Vazirmatn", "Vazirmatn", Tahoma, Arial, sans-serif',
      files: {
        400: 'assets/fonts/Vazirmatn-Regular.woff2',
        500: 'assets/fonts/Vazirmatn-Medium.woff2',
        600: 'assets/fonts/Vazirmatn-SemiBold.woff2',
        700: 'assets/fonts/Vazirmatn-Bold.woff2',
      },
      familyAlias: 'PF Vazirmatn',
      license: 'SIL Open Font License 1.1',
    },
    'Vazirmatn FD': {
      id: 'Vazirmatn FD',
      label: 'Vazirmatn FD (ارقام فارسی · دارای مجوز OFL)',
      bundled: true,
      stack: '"PF Vazirmatn FD", "Vazirmatn FD", "PF Vazirmatn", Tahoma, Arial, sans-serif',
      files: {
        400: 'assets/fonts/Vazirmatn-FD-Regular.woff2',
        500: 'assets/fonts/Vazirmatn-FD-Medium.woff2',
        600: 'assets/fonts/Vazirmatn-FD-SemiBold.woff2',
        700: 'assets/fonts/Vazirmatn-FD-Bold.woff2',
      },
      familyAlias: 'PF Vazirmatn FD',
      license: 'SIL Open Font License 1.1',
    },
    Sahel: {
      id: 'Sahel',
      label: 'Sahel (در صورت نصب روی سیستم)',
      bundled: false,
      stack: '"Sahel", "PF Vazirmatn", Tahoma, Arial, sans-serif',
      license: 'نیازمند نصب محلی',
    },
    Shabnam: {
      id: 'Shabnam',
      label: 'Shabnam (در صورت نصب روی سیستم)',
      bundled: false,
      stack: '"Shabnam", "PF Vazirmatn", Tahoma, Arial, sans-serif',
      license: 'نیازمند نصب محلی',
    },
    Tahoma: {
      id: 'Tahoma',
      label: 'Tahoma (فونت سیستم)',
      bundled: false,
      stack: 'Tahoma, "Segoe UI", Arial, sans-serif',
      license: 'سیستمی',
    },
    Arial: {
      id: 'Arial',
      label: 'Arial (فونت سیستم)',
      bundled: false,
      stack: 'Arial, Helvetica, sans-serif',
      license: 'سیستمی',
    },
    'System Default': {
      id: 'System Default',
      label: 'پیش‌فرض سیستم (System Default)',
      bundled: false,
      stack: 'system-ui, -apple-system, "Segoe UI", Tahoma, sans-serif',
      license: 'سیستمی',
    },
    'Custom Local Font': {
      id: 'Custom Local Font',
      label: 'فونت محلی سفارشی',
      bundled: false,
      stack: 'inherit',
      license: 'انتخاب کاربر',
    },
  };

  function resolveFontStack(fontName, customFontName) {
    if (fontName === 'Custom Local Font') {
      const cleaned = String(customFontName || '').replace(/["';{}<>]/g, '').trim();
      if (cleaned) {
        return `"${cleaned}", "PF Vazirmatn", Tahoma, Arial, sans-serif`;
      }
      return FONT_CATALOG.Vazirmatn.stack;
    }
    const entry = FONT_CATALOG[fontName];
    return entry ? entry.stack : FONT_CATALOG.Vazirmatn.stack;
  }

  function buildFontFaceCSS(getAssetUrl) {
    const resolver = typeof getAssetUrl === 'function' ? getAssetUrl : (p) => p;
    const rules = [];
    ['Vazirmatn', 'Vazirmatn FD'].forEach((key) => {
      const def = FONT_CATALOG[key];
      Object.keys(def.files).forEach((weight) => {
        const url = resolver(def.files[weight]);
        rules.push(
          `@font-face { font-family: "${def.familyAlias}"; src: url("${url}") format("woff2"); font-weight: ${weight}; font-style: normal; font-display: swap; }`
        );
      });
    });
    return rules.join('\n');
  }

  PF.FontEngine = {
    FONT_CATALOG,
    resolveFontStack,
    buildFontFaceCSS,
    getFontOptions: () => Object.values(FONT_CATALOG),
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = PF.FontEngine;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);

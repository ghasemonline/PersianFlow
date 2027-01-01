/**
 * PersianFlow Style Manager
 * Manages dynamic CSS custom properties and @font-face style tag cleanly without mutating site stylesheets.
 */
(function (root) {
  'use strict';

  const PF = (root.PersianFlow = root.PersianFlow || {});
  const STYLE_ELEMENT_ID = 'persianflow-dynamic-styles';
  const FONT_STYLE_ID = 'persianflow-font-faces';

  function injectFontFaces(doc, fontEngine, getAssetUrl) {
    if (!doc || !fontEngine) return;
    if (doc.getElementById(FONT_STYLE_ID)) return;
    const style = doc.createElement('style');
    style.id = FONT_STYLE_ID;
    style.textContent = fontEngine.buildFontFaceCSS(getAssetUrl);
    (doc.head || doc.documentElement).appendChild(style);
  }

  function applyThemeVariables(doc, effectiveSettings, fontEngine) {
    if (!doc || !doc.documentElement) return;
    const rootEl = doc.documentElement;
    const fontStack = fontEngine.resolveFontStack(
      effectiveSettings.fontFamily,
      effectiveSettings.customFontName
    );
    const fontSize = Math.min(26, Math.max(12, Number(effectiveSettings.fontSize) || 15));
    const fontWeight = [400, 500, 600, 700].includes(Number(effectiveSettings.fontWeight))
      ? Number(effectiveSettings.fontWeight)
      : 400;
    const lineHeight = Math.min(2.6, Math.max(1.2, Number(effectiveSettings.lineHeight) || 1.8));
    const letterSpacing = Math.min(2, Math.max(-0.5, Number(effectiveSettings.letterSpacing) || 0));

    rootEl.style.setProperty('--pf-font-family', fontStack);
    rootEl.style.setProperty('--pf-font-size', `${fontSize}px`);
    rootEl.style.setProperty('--pf-font-weight', String(fontWeight));
    rootEl.style.setProperty('--pf-line-height', String(lineHeight));
    rootEl.style.setProperty('--pf-letter-spacing', `${letterSpacing}px`);

    if (effectiveSettings.features && effectiveSettings.features.fontEnhancement) {
      rootEl.setAttribute('data-pf-font', 'on');
    } else {
      rootEl.setAttribute('data-pf-font', 'off');
    }

    if (effectiveSettings.features && effectiveSettings.features.smartDirection) {
      rootEl.setAttribute('data-pf-rtl', 'on');
    } else {
      rootEl.setAttribute('data-pf-rtl', 'off');
    }

    rootEl.setAttribute('data-pf-active', 'true');
  }

  function removeStyles(doc) {
    if (!doc) return;
    const rootEl = doc.documentElement;
    if (rootEl) {
      rootEl.removeAttribute('data-pf-active');
      rootEl.removeAttribute('data-pf-font');
      rootEl.removeAttribute('data-pf-rtl');
      rootEl.style.removeProperty('--pf-font-family');
      rootEl.style.removeProperty('--pf-font-size');
      rootEl.style.removeProperty('--pf-font-weight');
      rootEl.style.removeProperty('--pf-line-height');
      rootEl.style.removeProperty('--pf-letter-spacing');
    }
    const dynamicEl = doc.getElementById(STYLE_ELEMENT_ID);
    if (dynamicEl && dynamicEl.parentNode) dynamicEl.parentNode.removeChild(dynamicEl);
  }

  function injectCustomRules(doc, customCss) {
    if (!doc) return;
    let el = doc.getElementById(STYLE_ELEMENT_ID);
    if (!customCss) {
      if (el && el.parentNode) el.parentNode.removeChild(el);
      return;
    }
    if (!el) {
      el = doc.createElement('style');
      el.id = STYLE_ELEMENT_ID;
      (doc.head || doc.documentElement).appendChild(el);
    }
    el.textContent = customCss;
  }

  PF.StyleManager = {
    STYLE_ELEMENT_ID,
    FONT_STYLE_ID,
    injectFontFaces,
    applyThemeVariables,
    removeStyles,
    injectCustomRules,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = PF.StyleManager;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);

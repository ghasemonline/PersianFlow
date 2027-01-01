/**
 * PersianFlow Input Handler
 * Uses both direct scanning and delegated document-level listeners so dynamically
 * mounted/replaced React, Angular, ProseMirror, Quill, and DeepSeek/ChatGPT/AI Studio
 * prompt inputs ALWAYS get live RTL/LTR direction and Vazirmatn font without altering
 * value, text content, Caret position, Selection, or Undo/Redo stack.
 */
(function (root) {
  'use strict';

  const PF = (root.PersianFlow = root.PersianFlow || {});
  const CODE_EDITOR_SELECTOR =
    '.monaco-editor, .CodeMirror, .cm-editor, .cm-content, pre, code, [data-pf-ignore]';

  function createInputHandler(deps) {
    const DirectionEngine = deps.DirectionEngine;
    const attached = new WeakSet();
    const trackedInputs = new Set();
    const listenerCleanup = [];
    let delegatedBound = false;
    let delegatedCleanup = null;
    let currentSettingsGetter = null;

    function resolveEditableElement(target) {
      if (!target || target.nodeType !== 1) {
        if (target && target.parentElement) target = target.parentElement;
        else return null;
      }

      if (typeof target.closest === 'function' && target.closest(CODE_EDITOR_SELECTOR)) {
        return null;
      }

      if (target.tagName === 'TEXTAREA') {
        return target;
      }

      if (target.tagName === 'INPUT') {
        const type = (target.getAttribute('type') || 'text').toLowerCase();
        return ['text', 'search'].includes(type) ? target : null;
      }

      if (typeof target.closest === 'function') {
        const ce = target.closest(
          '[contenteditable="true"], [contenteditable=""], [contenteditable="plaintext-only"], [role="textbox"]'
        );
        if (ce && !ce.closest(CODE_EDITOR_SELECTOR)) {
          return ce;
        }
      }

      return null;
    }

    function readInputText(el) {
      if (!el) return '';
      if (el.tagName === 'TEXTAREA' || el.tagName === 'INPUT') {
        return el.value || '';
      }
      return el.innerText || el.textContent || '';
    }

    function snapshotInputOriginal(el) {
      if (!el.hasAttribute('data-pf-input-touched')) {
        el.setAttribute(
          'data-pf-input-orig-dir',
          el.hasAttribute('dir') ? el.getAttribute('dir') || '' : '__none__'
        );
        el.setAttribute('data-pf-input-touched', '1');
        trackedInputs.add(el);
      }
    }

    function syncContentEditableChildren(el, dir) {
      if (el.tagName === 'TEXTAREA' || el.tagName === 'INPUT') return;
      const blocks = el.querySelectorAll('p, div');
      for (let i = 0; i < blocks.length; i += 1) {
        const b = blocks[i];
        const text = (b.textContent || '').trim();
        if (!text) {
          if (dir) b.setAttribute('dir', dir);
          continue;
        }
        const decision = DirectionEngine.detectDirection(text, { mode: 'auto' });
        const bDir = decision.dir || dir;
        if (bDir && b.getAttribute('dir') !== bDir) {
          b.setAttribute('dir', bDir);
        }
      }
    }

    function applyShadowStyleIfNeeded(el, dir, fontOn, effectiveSettings) {
      const rootNode = typeof el.getRootNode === 'function' ? el.getRootNode() : null;
      const inShadow = Boolean(rootNode && rootNode.nodeType === 11);
      if (!inShadow) return;

      if (!el.hasAttribute('data-pf-shadow-input')) {
        el.setAttribute('data-pf-shadow-input', '1');
      }
      if (dir) {
        el.style.setProperty('direction', dir, 'important');
        el.style.setProperty('text-align', dir === 'rtl' ? 'right' : 'left', 'important');
        el.style.setProperty('unicode-bidi', 'plaintext', 'important');
      } else {
        el.style.removeProperty('direction');
        el.style.removeProperty('text-align');
        el.style.removeProperty('unicode-bidi');
      }
      if (fontOn && PF.FontEngine) {
        const stack = PF.FontEngine.resolveFontStack(
          effectiveSettings.fontFamily,
          effectiveSettings.customFontName
        );
        el.style.setProperty('font-family', stack, 'important');
      } else {
        el.style.removeProperty('font-family');
      }
    }

    function clearShadowStyle(el) {
      if (el && el.hasAttribute && el.hasAttribute('data-pf-shadow-input')) {
        el.style.removeProperty('direction');
        el.style.removeProperty('text-align');
        el.style.removeProperty('unicode-bidi');
        el.style.removeProperty('font-family');
        el.removeAttribute('data-pf-shadow-input');
      }
    }

    function updateInputDirection(el, effectiveSettings) {
      if (!el || !effectiveSettings || !effectiveSettings.active) return;
      if (effectiveSettings.features && effectiveSettings.features.inputEnhancement === false) {
        return;
      }

      snapshotInputOriginal(el);
      const fontOn = Boolean(effectiveSettings.features && effectiveSettings.features.fontEnhancement);
      const rtlOn = Boolean(effectiveSettings.features && effectiveSettings.features.smartDirection);
      el.setAttribute('data-pf-input', fontOn ? '1' : '0');

      if (!rtlOn || effectiveSettings.directionMode === 'site') {
        const orig = el.getAttribute('data-pf-input-orig-dir');
        if (orig === '__none__') el.removeAttribute('dir');
        else if (orig !== null) el.setAttribute('dir', orig);
        el.removeAttribute('data-pf-input-dir');
        clearShadowStyle(el);
        return;
      }

      const text = readInputText(el);
      if (!text.trim()) {
        const orig = el.getAttribute('data-pf-input-orig-dir');
        if (orig === '__none__') {
          el.removeAttribute('dir');
        } else if (orig !== null) {
          el.setAttribute('dir', orig);
        }
        el.removeAttribute('data-pf-input-dir');
        applyShadowStyleIfNeeded(el, null, fontOn, effectiveSettings);
        return;
      }

      const decision = DirectionEngine.detectDirection(text, {
        mode: effectiveSettings.directionMode || 'auto',
        rtlThreshold: effectiveSettings.rtlThreshold,
      });

      if (decision.dir && el.getAttribute('dir') !== decision.dir) {
        // Only updates dir attribute; caret and undo history remain intact
        el.setAttribute('dir', decision.dir);
      }
      if (decision.dir) {
        el.setAttribute('data-pf-input-dir', decision.dir);
        syncContentEditableChildren(el, decision.dir);
      }
      applyShadowStyleIfNeeded(el, decision.dir, fontOn, effectiveSettings);
    }

    function ensureDelegatedListeners(doc) {
      if (delegatedBound || !doc || typeof doc.addEventListener !== 'function') return;
      delegatedBound = true;

      const getEventTarget = (event) => {
        if (event && typeof event.composedPath === 'function') {
          const path = event.composedPath();
          if (path && path.length > 0) return path[0];
        }
        return event ? event.target : null;
      };

      const onInputLike = (event) => {
        if (!currentSettingsGetter) return;
        const settings = currentSettingsGetter();
        if (!settings || !settings.active) return;
        const el = resolveEditableElement(getEventTarget(event));
        if (el) updateInputDirection(el, settings);
      };

      const onPaste = (event) => {
        const target = getEventTarget(event);
        setTimeout(() => {
          if (!currentSettingsGetter) return;
          const settings = currentSettingsGetter();
          if (!settings || !settings.active) return;
          const el = resolveEditableElement(target);
          if (el) updateInputDirection(el, settings);
        }, 0);
      };

      doc.addEventListener('beforeinput', onInputLike, true);
      doc.addEventListener('input', onInputLike, true);
      doc.addEventListener('keyup', onInputLike, true);
      doc.addEventListener('compositionend', onInputLike, true);
      doc.addEventListener('focusin', onInputLike, true);
      doc.addEventListener('paste', onPaste, true);

      delegatedCleanup = () => {
        doc.removeEventListener('beforeinput', onInputLike, true);
        doc.removeEventListener('input', onInputLike, true);
        doc.removeEventListener('keyup', onInputLike, true);
        doc.removeEventListener('compositionend', onInputLike, true);
        doc.removeEventListener('focusin', onInputLike, true);
        doc.removeEventListener('paste', onPaste, true);
        delegatedBound = false;
        delegatedCleanup = null;
      };
    }

    function attachToElement(el, getSettings) {
      const resolved = resolveEditableElement(el);
      if (!resolved || attached.has(resolved)) return;
      attached.add(resolved);

      const handleEvent = () => {
        const settings = getSettings();
        if (!settings || !settings.active) return;
        updateInputDirection(resolved, settings);
      };

      const handlePaste = () => {
        setTimeout(handleEvent, 0);
      };

      resolved.addEventListener('input', handleEvent, { passive: true });
      resolved.addEventListener('keyup', handleEvent, { passive: true });
      resolved.addEventListener('compositionend', handleEvent, { passive: true });
      resolved.addEventListener('paste', handlePaste, { passive: true });
      resolved.addEventListener('focus', handleEvent, { passive: true });

      listenerCleanup.push(() => {
        resolved.removeEventListener('input', handleEvent);
        resolved.removeEventListener('keyup', handleEvent);
        resolved.removeEventListener('compositionend', handleEvent);
        resolved.removeEventListener('paste', handlePaste);
        resolved.removeEventListener('focus', handleEvent);
      });

      handleEvent();
    }

    function scanInputs(rootNode, adapter, getSettings) {
      if (!rootNode) return;
      currentSettingsGetter = getSettings;
      const doc = rootNode.nodeType === 9 ? rootNode : rootNode.ownerDocument;
      ensureDelegatedListeners(doc);

      const settings = getSettings();
      if (!settings || !settings.active) return;
      if (settings.features && settings.features.inputEnhancement === false) return;

      const baseGeneric =
        'textarea, input[type="text"], input[type="search"], [contenteditable="true"], [contenteditable=""], [contenteditable="plaintext-only"], [role="textbox"]';
      const adapterSel = adapter && typeof adapter.getInputSelector === 'function' ? adapter.getInputSelector() : '';
      const selector = adapterSel ? `${adapterSel}, ${baseGeneric}` : baseGeneric;

      const scope = rootNode.nodeType === 9 ? rootNode.documentElement : rootNode;
      if (!scope || typeof scope.querySelectorAll !== 'function') return;

      const scanScope = (node) => {
        if (!node || typeof node.querySelectorAll !== 'function') return;
        if (typeof node.matches === 'function') {
          try {
            if (node.matches(selector)) attachToElement(node, getSettings);
          } catch (_err) {
            // Ignore invalid selector edge case
          }
        }
        try {
          const nodes = node.querySelectorAll(selector);
          for (let i = 0; i < nodes.length; i += 1) {
            attachToElement(nodes[i], getSettings);
          }
        } catch (_err) {
          const nodes = node.querySelectorAll(baseGeneric);
          for (let i = 0; i < nodes.length; i += 1) {
            attachToElement(nodes[i], getSettings);
          }
        }
        // Pierce open shadow roots (e.g. Web Component AI chat editors)
        const allEls = node.querySelectorAll('*');
        for (let i = 0; i < allEls.length; i += 1) {
          if (allEls[i].shadowRoot) {
            scanScope(allEls[i].shadowRoot);
          }
        }
      };

      scanScope(scope);
    }

    function restoreAll() {
      if (delegatedCleanup) delegatedCleanup();
      while (listenerCleanup.length > 0) {
        const fn = listenerCleanup.pop();
        try {
          fn();
        } catch (_err) {
          // Ignore detached element cleanup errors
        }
      }
      trackedInputs.forEach((el) => {
        const orig = el.getAttribute('data-pf-input-orig-dir');
        if (orig === '__none__') el.removeAttribute('dir');
        else if (orig !== null) el.setAttribute('dir', orig);
        el.removeAttribute('data-pf-input-orig-dir');
        el.removeAttribute('data-pf-input-touched');
        el.removeAttribute('data-pf-input-dir');
        el.removeAttribute('data-pf-input');
        clearShadowStyle(el);
      });
      trackedInputs.clear();
      currentSettingsGetter = null;
    }

    return {
      updateInputDirection,
      attachToElement,
      scanInputs,
      restoreAll,
    };
  }

  PF.createInputHandler = createInputHandler;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { createInputHandler };
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);

/**
 * PersianFlow Input Handler
 * Enhances textarea, input, and contenteditable direction dynamically during typing/pasting.
 * Never mutates input.value, innerHTML, Caret position, Selection, or Undo/Redo stack.
 */
(function (root) {
  'use strict';

  const PF = (root.PersianFlow = root.PersianFlow || {});

  function createInputHandler(deps) {
    const DirectionEngine = deps.DirectionEngine;
    const attached = new WeakSet();
    const trackedInputs = new Set();
    const listenerCleanup = [];

    function readInputText(el) {
      if (!el) return '';
      if (el.tagName === 'TEXTAREA' || el.tagName === 'INPUT') {
        return el.value || '';
      }
      return el.textContent || '';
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
        return;
      }

      const text = readInputText(el);
      if (!text.trim()) {
        // Restore site default when empty
        const orig = el.getAttribute('data-pf-input-orig-dir');
        if (orig === '__none__') {
          el.removeAttribute('dir');
        } else if (orig !== null) {
          el.setAttribute('dir', orig);
        }
        el.removeAttribute('data-pf-input-dir');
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
      }
    }

    function attachToElement(el, getSettings) {
      if (!el || el.nodeType !== 1 || attached.has(el)) return;
      if (el.tagName === 'INPUT') {
        const type = (el.getAttribute('type') || 'text').toLowerCase();
        if (!['text', 'search'].includes(type)) return;
      }

      attached.add(el);

      const handleEvent = () => {
        const settings = getSettings();
        if (!settings || !settings.active) return;
        updateInputDirection(el, settings);
      };

      const handlePaste = () => {
        // Wait for browser to commit pasted text natively without intercepting clipboard
        setTimeout(handleEvent, 0);
      };

      el.addEventListener('input', handleEvent, { passive: true });
      el.addEventListener('paste', handlePaste, { passive: true });
      el.addEventListener('focus', handleEvent, { passive: true });

      listenerCleanup.push(() => {
        el.removeEventListener('input', handleEvent);
        el.removeEventListener('paste', handlePaste);
        el.removeEventListener('focus', handleEvent);
      });

      handleEvent();
    }

    function scanInputs(rootNode, adapter, getSettings) {
      if (!rootNode || !adapter) return;
      const settings = getSettings();
      if (!settings || !settings.active) return;
      if (settings.features && settings.features.inputEnhancement === false) return;

      const selector = adapter.getInputSelector();
      if (!selector) return;

      const scope = rootNode.nodeType === 9 ? rootNode.documentElement : rootNode;
      if (!scope || typeof scope.querySelectorAll !== 'function') return;

      if (typeof scope.matches === 'function' && scope.matches(selector)) {
        attachToElement(scope, getSettings);
      }

      const nodes = scope.querySelectorAll(selector);
      for (let i = 0; i < nodes.length; i += 1) {
        attachToElement(nodes[i], getSettings);
      }
    }

    function restoreAll() {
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
      });
      trackedInputs.clear();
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

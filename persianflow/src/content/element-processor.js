/**
 * PersianFlow Element Processor
 * Applies display-only direction and typography attributes while strictly protecting
 * code blocks, inline code, math formulas, SVGs, icons, and original text content.
 */
(function (root) {
  'use strict';

  const PF = (root.PersianFlow = root.PersianFlow || {});

  function createElementProcessor(deps) {
    const DirectionEngine = deps.DirectionEngine;
    const processedCache = new WeakMap(); // element -> { sig, dir }
    const touchedElements = new Set();
    const touchedCodeNodes = new Set();

    function isExcludedByAdapter(el, adapter, extraSelectors) {
      if (!el || el.nodeType !== 1) return true;
      if (DirectionEngine.isProtectedElement(el, extraSelectors)) return true;

      if (adapter && adapter.selectors && Array.isArray(adapter.selectors.exclude)) {
        for (let i = 0; i < adapter.selectors.exclude.length; i += 1) {
          const sel = adapter.selectors.exclude[i];
          if (!sel) continue;
          try {
            if (el.matches(sel) || (typeof el.closest === 'function' && el.closest(sel))) {
              return true;
            }
          } catch (_err) {
            // Skip invalid selector
          }
        }
      }
      return false;
    }

    function snapshotOriginal(el) {
      if (!el.hasAttribute('data-pf-touched')) {
        if (el.hasAttribute('dir')) {
          el.setAttribute('data-pf-orig-dir', el.getAttribute('dir') || '');
        } else {
          el.setAttribute('data-pf-orig-dir', '__none__');
        }
        el.setAttribute('data-pf-touched', '1');
        touchedElements.add(el);
      }
    }

    function restoreElement(el) {
      if (!el || !el.hasAttribute) return;
      const origDir = el.getAttribute('data-pf-orig-dir');
      if (origDir === '__none__') {
        el.removeAttribute('dir');
      } else if (origDir !== null) {
        el.setAttribute('dir', origDir);
      }
      el.removeAttribute('data-pf-dir');
      el.removeAttribute('data-pf-lang');
      el.removeAttribute('data-pf-block');
      el.removeAttribute('data-pf-msg');
      el.removeAttribute('data-pf-orig-dir');
      el.removeAttribute('data-pf-touched');
      el.removeAttribute('data-pf-input-dir');
      processedCache.delete(el);
    }

    function restoreAll() {
      touchedElements.forEach((el) => {
        restoreElement(el);
      });
      touchedElements.clear();
      touchedCodeNodes.forEach((cn) => {
        cn.removeAttribute('dir');
        cn.removeAttribute('data-pf-code-ltr');
      });
      touchedCodeNodes.clear();
    }

    function computeSignature(text, mode, fontOn, rtlOn) {
      const len = text.length;
      const head = text.slice(0, 64);
      const tail = len > 64 ? text.slice(len - 32) : '';
      return `${len}|${mode}|${fontOn ? 1 : 0}|${rtlOn ? 1 : 0}|${head}|${tail}`;
    }

    function processBlock(el, adapter, effectiveSettings, role) {
      if (!el || el.nodeType !== 1) return false;
      if (isExcludedByAdapter(el, adapter, effectiveSettings.customExcludeSelectors)) {
        return false;
      }

      const fontOn = Boolean(effectiveSettings.features && effectiveSettings.features.fontEnhancement);
      const rtlOn = Boolean(effectiveSettings.features && effectiveSettings.features.smartDirection);
      const mode = effectiveSettings.directionMode || 'auto';

      const text = DirectionEngine.extractProseText(el);
      const sig = computeSignature(text, mode, fontOn, rtlOn);
      const cached = processedCache.get(el);
      if (cached && cached.sig === sig) {
        return false;
      }

      snapshotOriginal(el);

      if (role === 'message') {
        el.setAttribute('data-pf-msg', '1');
      } else {
        el.setAttribute('data-pf-block', '1');
      }

      if (!rtlOn || mode === 'site') {
        const origDir = el.getAttribute('data-pf-orig-dir');
        if (origDir === '__none__') {
          el.removeAttribute('dir');
        } else if (origDir !== null) {
          el.setAttribute('dir', origDir);
        }
        el.removeAttribute('data-pf-dir');
        processedCache.set(el, { sig, dir: null });
        return true;
      }

      const decision = DirectionEngine.detectDirection(text, {
        mode,
        rtlThreshold: effectiveSettings.rtlThreshold,
      });

      // Prevent flicker during streaming: if direction already locked as rtl/ltr and new text is purely neutral, keep it
      const finalDir = decision.dir || (cached && cached.dir) || null;
      if (finalDir && finalDir !== el.getAttribute('dir')) {
        el.setAttribute('dir', finalDir);
      }
      if (finalDir) {
        el.setAttribute('data-pf-dir', finalDir);
      }
      el.setAttribute('data-pf-lang', decision.analysis.language || 'neutral');
      processedCache.set(el, { sig, dir: finalDir });
      return true;
    }

    function processSubtree(rootNode, adapter, effectiveSettings) {
      if (!rootNode || !adapter) return 0;
      if (
        !effectiveSettings.active ||
        (effectiveSettings.features && effectiveSettings.features.responseEnhancement === false)
      ) {
        return 0;
      }

      let changed = 0;
      const msgSelector = adapter.getCombinedMessageSelector();
      const blockSelector = adapter.getContentBlockSelector();
      const scope = rootNode.nodeType === 9 ? rootNode.documentElement : rootNode;
      if (!scope || typeof scope.querySelectorAll !== 'function') return 0;

      // 1. Identify message containers inside scope (or scope itself / ancestor)
      const containers = new Set();
      if (msgSelector && typeof scope.matches === 'function' && scope.matches(msgSelector)) {
        containers.add(scope);
      }
      if (msgSelector && typeof scope.closest === 'function') {
        const ancestorMsg = scope.closest(msgSelector);
        if (ancestorMsg) containers.add(ancestorMsg);
      }
      if (msgSelector) {
        const found = scope.querySelectorAll(msgSelector);
        for (let i = 0; i < found.length; i += 1) {
          containers.add(found[i]);
        }
      }

      // 2. Process message containers and their inner prose blocks
      containers.forEach((msgEl) => {
        if (isExcludedByAdapter(msgEl, adapter, effectiveSettings.customExcludeSelectors)) return;
        const innerBlocks = msgEl.querySelectorAll(blockSelector);
        if (innerBlocks.length > 0) {
          // Mark container for typography scope without forcing global RTL if inner blocks vary
          snapshotOriginal(msgEl);
          msgEl.setAttribute('data-pf-msg', '1');
          for (let i = 0; i < innerBlocks.length; i += 1) {
            if (processBlock(innerBlocks[i], adapter, effectiveSettings, 'block')) {
              changed += 1;
            }
          }
          // If message container has direct text nodes (e.g. plain text user prompt)
          let hasDirectText = false;
          for (let i = 0; i < msgEl.childNodes.length; i += 1) {
            const cn = msgEl.childNodes[i];
            if (cn.nodeType === 3 && cn.nodeValue && cn.nodeValue.trim().length > 0) {
              hasDirectText = true;
              break;
            }
          }
          if (hasDirectText) {
            if (processBlock(msgEl, adapter, effectiveSettings, 'message')) {
              changed += 1;
            }
          }
        } else {
          if (processBlock(msgEl, adapter, effectiveSettings, 'message')) {
            changed += 1;
          }
        }
      });

      // Ensure protected code/math descendants inside touched messages always preserve LTR isolation
      containers.forEach((msgEl) => {
        const codeNodes = msgEl.querySelectorAll('pre, code, kbd, samp, .katex, .MathJax, math');
        for (let i = 0; i < codeNodes.length; i += 1) {
          const cn = codeNodes[i];
          if (cn.tagName === 'CODE' && cn.parentElement && cn.parentElement.tagName === 'PRE') continue;
          if (!cn.hasAttribute('dir')) {
            cn.setAttribute('dir', 'ltr');
            cn.setAttribute('data-pf-code-ltr', '1');
            touchedCodeNodes.add(cn);
          }
        }
      });

      return changed;
    }

    function clearCache() {
      // WeakMap has no clear(); re-process by removing touched signatures only on restore
      touchedElements.forEach((el) => processedCache.delete(el));
    }

    return {
      processBlock,
      processSubtree,
      restoreElement,
      restoreAll,
      clearCache,
      getTouchedCount: () => touchedElements.size,
    };
  }

  PF.createElementProcessor = createElementProcessor;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { createElementProcessor };
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);

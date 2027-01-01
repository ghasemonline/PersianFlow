/**
 * PersianFlow DOM Observer
 * Batched MutationObserver with anti-loop protection, streaming throttling, and SPA route tracking.
 */
(function (root) {
  'use strict';

  const PF = (root.PersianFlow = root.PersianFlow || {});

  function createDomObserver(options) {
    const doc = options.document;
    const win = options.window;
    const onBatch = options.onBatch;
    const onRouteChange = options.onRouteChange;
    const debounceMs = typeof options.debounceMs === 'number' ? options.debounceMs : 50;

    let observer = null;
    let timerId = null;
    let rafId = null;
    const pendingNodes = new Set();
    let lastUrl = win && win.location ? win.location.href : '';

    function flush() {
      timerId = null;
      rafId = null;
      if (pendingNodes.size === 0) return;

      const batch = Array.from(pendingNodes);
      pendingNodes.clear();

      if (win && win.location && win.location.href !== lastUrl) {
        lastUrl = win.location.href;
        if (typeof onRouteChange === 'function') onRouteChange(lastUrl);
      }

      if (typeof onBatch === 'function') {
        onBatch(batch);
      }
    }

    function scheduleFlush() {
      if (timerId !== null || rafId !== null) return;
      timerId = setTimeout(() => {
        timerId = null;
        if (win && typeof win.requestAnimationFrame === 'function') {
          rafId = win.requestAnimationFrame(flush);
        } else {
          flush();
        }
      }, debounceMs);
    }

    function enqueueNode(node) {
      if (!node) return;
      if (node.nodeType === 3) {
        if (node.parentElement) pendingNodes.add(node.parentElement);
        return;
      }
      if (node.nodeType === 1) {
        pendingNodes.add(node);
      }
    }

    function handleMutations(mutations) {
      for (let i = 0; i < mutations.length; i += 1) {
        const m = mutations[i];
        if (m.type === 'childList') {
          if (m.addedNodes && m.addedNodes.length > 0) {
            for (let j = 0; j < m.addedNodes.length; j += 1) {
              enqueueNode(m.addedNodes[j]);
            }
            if (m.target) enqueueNode(m.target);
          }
        } else if (m.type === 'characterData') {
          enqueueNode(m.target);
        }
      }
      if (pendingNodes.size > 0) {
        scheduleFlush();
      }
    }

    function handleRouteEvent() {
      if (win && win.location && win.location.href !== lastUrl) {
        lastUrl = win.location.href;
        if (typeof onRouteChange === 'function') onRouteChange(lastUrl);
      }
    }

    function start(rootEl) {
      stop();
      const ObserverCtor = (win && win.MutationObserver) || root.MutationObserver;
      if (!ObserverCtor || !rootEl) return;
      observer = new ObserverCtor(handleMutations);
      observer.observe(rootEl, {
        childList: true,
        subtree: true,
        characterData: true,
      });
      if (win && typeof win.addEventListener === 'function') {
        win.addEventListener('popstate', handleRouteEvent);
        win.addEventListener('hashchange', handleRouteEvent);
      }
    }

    function stop() {
      if (observer) {
        observer.disconnect();
        observer = null;
      }
      if (timerId !== null) {
        clearTimeout(timerId);
        timerId = null;
      }
      if (rafId !== null && win && typeof win.cancelAnimationFrame === 'function') {
        win.cancelAnimationFrame(rafId);
        rafId = null;
      }
      pendingNodes.clear();
      if (win && typeof win.removeEventListener === 'function') {
        win.removeEventListener('popstate', handleRouteEvent);
        win.removeEventListener('hashchange', handleRouteEvent);
      }
    }

    return {
      start,
      stop,
      flushNow: flush,
      getPendingCount: () => pendingNodes.size,
    };
  }

  PF.createDomObserver = createDomObserver;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { createDomObserver };
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);

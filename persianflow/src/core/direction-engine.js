/**
 * PersianFlow Direction Detection Engine
 * Resolves optimal display direction (rtl / ltr / auto / preserve) without modifying original text.
 */
(function (root) {
  'use strict';

  const PF = (root.PersianFlow = root.PersianFlow || {});
  const Detector =
    PF.LanguageDetector ||
    (typeof require !== 'undefined' ? require('./language-detector.js') : null);

  const LTR_PROTECTED_TAGS = new Set([
    'PRE',
    'CODE',
    'KBD',
    'SAMP',
    'VAR',
    'SCRIPT',
    'STYLE',
    'SVG',
    'PATH',
    'MATH',
    'CANVAS',
    'IFRAME',
    'NOSCRIPT',
  ]);

  const PROTECTED_CLASS_KEYWORDS = [
    'katex',
    'MathJax',
    'mjx-',
    'math-display',
    'math-inline',
    'hljs',
    'language-',
    'prism',
    'token',
    'monaco-editor',
    'CodeMirror',
    'cm-editor',
    'cm-content',
    'code-block',
    'shiki',
    'material-symbols',
    'material-icons',
    'fa-',
    'lucide',
  ];

  function hasProtectedClass(className) {
    if (!className || typeof className !== 'string') return false;
    for (let i = 0; i < PROTECTED_CLASS_KEYWORDS.length; i += 1) {
      if (className.includes(PROTECTED_CLASS_KEYWORDS[i])) return true;
    }
    return false;
  }

  /**
   * Decide direction for a text string according to mode and optional threshold.
   * Modes: 'auto' | 'rtl' | 'ltr' | 'site'
   * Returns: { dir: 'rtl'|'ltr'|'auto'|null, reason: string, analysis: object }
   */
  function detectDirection(text, options) {
    const opts = options || {};
    const mode = opts.mode || 'auto';
    const rtlThreshold = typeof opts.rtlThreshold === 'number' ? opts.rtlThreshold : 0.25;
    const analysis = Detector.analyzeText(text);

    if (mode === 'site') {
      return { dir: null, reason: 'site-default', analysis };
    }

    if (analysis.contentType === 'math') {
      return { dir: 'ltr', reason: 'math-preserve', analysis };
    }

    if (
      analysis.contentType === 'code' ||
      analysis.contentType === 'url' ||
      analysis.contentType === 'email' ||
      analysis.contentType === 'terminal'
    ) {
      return { dir: 'ltr', reason: analysis.contentType, analysis };
    }

    if (mode === 'rtl') {
      return { dir: 'rtl', reason: 'forced-rtl', analysis };
    }

    if (mode === 'ltr') {
      return { dir: 'ltr', reason: 'forced-ltr', analysis };
    }

    // Auto mode: intelligent content-based decision
    if (analysis.contentType === 'empty') {
      return { dir: opts.emptyDir || null, reason: 'empty', analysis };
    }

    if (!analysis.hasLetters) {
      // Numbers, dates, phones, versions, punctuation-only strings keep parent/LTR safety
      if (analysis.contentType === 'numeric') {
        return {
          dir: analysis.persianDigits > 0 && analysis.latinDigits === 0 ? opts.fallbackDir || 'rtl' : 'ltr',
          reason: 'numeric',
          analysis,
        };
      }
      return { dir: opts.fallbackDir || null, reason: 'neutral-symbols', analysis };
    }

    const totalLetters = analysis.rtlCount + analysis.ltrCount;
    const rtlRatio = totalLetters > 0 ? analysis.rtlCount / totalLetters : 0;

    if (!analysis.isMixed) {
      return {
        dir: analysis.rtlCount > 0 ? 'rtl' : 'ltr',
        reason: analysis.language,
        analysis,
      };
    }

    // Mixed text: respect dominant language, with gentle boost for Persian-starting mixed sentences
    if (rtlRatio >= rtlThreshold && analysis.firstStrong === 'rtl') {
      return { dir: 'rtl', reason: 'mixed-rtl-lead', analysis };
    }
    if (rtlRatio >= 0.45) {
      return { dir: 'rtl', reason: 'mixed-rtl-dominant', analysis };
    }
    if (analysis.firstStrong === 'ltr' && rtlRatio < 0.35) {
      return { dir: 'ltr', reason: 'mixed-ltr-dominant', analysis };
    }

    return {
      dir: analysis.firstStrong || (rtlRatio >= 0.5 ? 'rtl' : 'ltr'),
      reason: 'mixed-first-strong',
      analysis,
    };
  }

  function isProtectedElement(element, extraExcludeSelectors) {
    if (!element || element.nodeType !== 1) return true;
    if (LTR_PROTECTED_TAGS.has(element.tagName)) return true;

    const classStr =
      typeof element.className === 'string'
        ? element.className
        : element.getAttribute && element.getAttribute('class')
        ? element.getAttribute('class')
        : '';

    if (hasProtectedClass(classStr)) return true;

    if (element.hasAttribute && (element.hasAttribute('data-pf-ignore') || element.hasAttribute('data-math'))) {
      return true;
    }

    if (typeof element.closest === 'function') {
      if (
        element.closest(
          'pre, code, kbd, samp, svg, math, .katex, .MathJax, .monaco-editor, .CodeMirror, .cm-editor, .shiki, [data-pf-ignore]'
        )
      ) {
        return true;
      }
      if (Array.isArray(extraExcludeSelectors)) {
        for (let i = 0; i < extraExcludeSelectors.length; i += 1) {
          const sel = extraExcludeSelectors[i];
          if (!sel) continue;
          try {
            if (element.matches(sel) || element.closest(sel)) return true;
          } catch (_err) {
            // Ignore malformed custom user selector
          }
        }
      }
    }

    return false;
  }

  /**
   * Extract readable text from an element while skipping code blocks and math formulas
   * so inline code / English snippets do not skew Persian paragraph direction.
   */
  function extractProseText(element) {
    if (!element) return '';
    if (element.tagName === 'TEXTAREA' || element.tagName === 'INPUT') {
      return element.value || '';
    }

    const parts = [];
    const walker = (node) => {
      if (!node) return;
      if (node.nodeType === 3) {
        parts.push(node.nodeValue || '');
        return;
      }
      if (node.nodeType !== 1) return;
      if (LTR_PROTECTED_TAGS.has(node.tagName)) return;
      const cls = typeof node.className === 'string' ? node.className : '';
      if (hasProtectedClass(cls)) return;
      if (node.tagName === 'BR') {
        parts.push('\n');
        return;
      }
      for (let i = 0; i < node.childNodes.length; i += 1) {
        walker(node.childNodes[i]);
      }
    };

    walker(element);
    return parts.join('');
  }

  PF.DirectionEngine = {
    detectDirection,
    isProtectedElement,
    extractProseText,
    hasProtectedClass,
    LTR_PROTECTED_TAGS,
    PROTECTED_CLASS_KEYWORDS,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = PF.DirectionEngine;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);

/**
 * PersianFlow Language Detector
 * Pure local script/character classification with zero mutation of text content.
 */
(function (root) {
  'use strict';

  const PF = (root.PersianFlow = root.PersianFlow || {});

  // Persian-specific letters + shared Arabic-script letters
  const PERSIAN_SPECIFIC_RE = /[\u067E\u0686\u0698\u06AF\u06A9\u06CC\u06C0\u200C]/g;
  const ARABIC_SPECIFIC_RE = /[\u0629\u0643\u0649\u064A\u0623\u0625\u0622\u0624\u0626\u064B-\u0652]/g;
  const ARABIC_SCRIPT_RE = /[\u0621-\u063A\u0641-\u064A\u066E-\u066F\u0671-\u06D3\u06D5\u06EE-\u06EF\u06FA-\u06FC\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/g;
  const LATIN_RE = /[A-Za-z\u00C0-\u024F]/g;
  const PERSIAN_DIGITS_RE = /[\u06F0-\u06F9]/g;
  const ARABIC_DIGITS_RE = /[\u0660-\u0669]/g;
  const LATIN_DIGITS_RE = /[0-9]/g;

  const URL_ONLY_RE = /^(?:https?:\/\/|www\.)\S+$/i;
  const EMAIL_ONLY_RE = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
  const PATH_OR_CLI_RE = /^(?:\/[\w./-]+|~\/[\w./-]+|[A-Za-z]:\\[\w.\\/-]+|(?:npm|pnpm|yarn|npx|git|docker|pip|python3?|node|curl|wget|cd|ls|mkdir|rm|cp|mv|cat|grep|sudo|apt|brew|go|cargo|dotnet)\s+.+)$/;
  const CODE_SIGNATURE_RE = /(?:^\s*(?:import|export|const|let|var|function|class|def|return|async|await|public|private|SELECT|INSERT|UPDATE|DELETE|CREATE|FROM|WHERE|<!DOCTYPE|<html|<div|<\?xml|#include|package)\b|=>|===|!==|\{\s*$|\}\s*$|;\s*$)/m;
  const VERSION_RE = /^v?\d+(?:\.\d+)+(?:-[\w.]+)?$/i;
  const PHONE_RE = /^\+?[\d\u06F0-\u06F9][\d\u06F0-\u06F9\s()-]{5,}$/;
  const NUMERIC_OR_DATE_RE = /^[-+]?[\d\u06F0-\u06F9\u0660-\u0669]+(?:[.,/: -][\d\u06F0-\u06F9\u0660-\u0669]+)*%?$/;
  const FORMULA_RE = /^(?:\$\$[\s\S]*\$\$|\$[^$\n]+\$|\\\([\s\S]*\\\)|\\\[[\s\S]*\\\])$/;

  // Ranges for strong BiDi characters (first-strong check)
  const STRONG_RTL_CHAR_RE = /[\u0590-\u05FF\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;
  const STRONG_LTR_CHAR_RE = /[A-Za-z\u00C0-\u024F]/;

  function countMatches(text, regex) {
    regex.lastIndex = 0;
    const matches = text.match(regex);
    return matches ? matches.length : 0;
  }

  function stripNonProseTokens(text) {
    // Strip URLs, emails, and inline backtick code spans before computing dominant prose language
    return text
      .replace(/```[\s\S]*?```/g, ' ')
      .replace(/`[^`\n]+`/g, ' ')
      .replace(/https?:\/\/\S+/gi, ' ')
      .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, ' ');
  }

  function findFirstStrong(text) {
    const cleaned = stripNonProseTokens(text);
    for (let i = 0; i < cleaned.length; i += 1) {
      const ch = cleaned[i];
      if (STRONG_RTL_CHAR_RE.test(ch)) return 'rtl';
      if (STRONG_LTR_CHAR_RE.test(ch)) return 'ltr';
    }
    return null;
  }

  function analyzeText(rawText) {
    const text = typeof rawText === 'string' ? rawText : '';
    const trimmed = text.trim();

    if (!trimmed) {
      return {
        language: 'empty',
        contentType: 'empty',
        rtlCount: 0,
        ltrCount: 0,
        persianSpecific: 0,
        arabicSpecific: 0,
        persianDigits: 0,
        arabicDigits: 0,
        latinDigits: 0,
        firstStrong: null,
        hasLetters: false,
        hasDigits: false,
        isMixed: false,
      };
    }

    const persianDigits = countMatches(trimmed, PERSIAN_DIGITS_RE);
    const arabicDigits = countMatches(trimmed, ARABIC_DIGITS_RE);
    const latinDigits = countMatches(trimmed, LATIN_DIGITS_RE);
    const hasDigits = persianDigits + arabicDigits + latinDigits > 0;

    // Special exact-type classifications
    let contentType = 'prose';
    if (FORMULA_RE.test(trimmed)) {
      contentType = 'math';
    } else if (URL_ONLY_RE.test(trimmed)) {
      contentType = 'url';
    } else if (EMAIL_ONLY_RE.test(trimmed)) {
      contentType = 'email';
    } else if (VERSION_RE.test(trimmed) || PHONE_RE.test(trimmed) || NUMERIC_OR_DATE_RE.test(trimmed)) {
      contentType = 'numeric';
    } else if (PATH_OR_CLI_RE.test(trimmed)) {
      contentType = 'terminal';
    }

    // Count letters in prose (excluding embedded URLs/emails/inline code for accurate ratio)
    const proseOnly = stripNonProseTokens(trimmed);
    const rtlRaw = countMatches(proseOnly, ARABIC_SCRIPT_RE);
    // Exclude Persian/Arabic digits from letter count
    const rtlLetters = Math.max(0, rtlRaw - countMatches(proseOnly, PERSIAN_DIGITS_RE) - countMatches(proseOnly, ARABIC_DIGITS_RE));
    const ltrLetters = countMatches(proseOnly, LATIN_RE);
    const persianSpecific = countMatches(proseOnly, PERSIAN_SPECIFIC_RE);
    const arabicSpecific = countMatches(proseOnly, ARABIC_SPECIFIC_RE);
    const hasLetters = rtlLetters + ltrLetters > 0;
    const isMixed = rtlLetters > 0 && ltrLetters > 0;
    const firstStrong = findFirstStrong(trimmed);

    // Heuristic for code-like plain text blocks (only when predominantly Latin/symbols)
    if (
      contentType === 'prose' &&
      ltrLetters > rtlLetters * 3 &&
      trimmed.split('\n').length >= 1 &&
      CODE_SIGNATURE_RE.test(trimmed)
    ) {
      contentType = 'code';
    }

    let language = 'neutral';
    if (contentType === 'url' || contentType === 'email' || contentType === 'terminal' || contentType === 'code') {
      language = 'technical';
    } else if (contentType === 'math') {
      language = 'math';
    } else if (!hasLetters) {
      language = hasDigits ? 'numeric' : 'symbols';
    } else if (isMixed) {
      language = 'mixed';
    } else if (rtlLetters > 0 && ltrLetters === 0) {
      // Distinguish Persian vs Arabic conservatively
      if (arabicSpecific > persianSpecific && persianSpecific === 0) {
        language = 'arabic';
      } else {
        language = 'persian';
      }
    } else if (ltrLetters > 0 && rtlLetters === 0) {
      language = 'english';
    }

    return {
      language,
      contentType,
      rtlCount: rtlLetters,
      ltrCount: ltrLetters,
      persianSpecific,
      arabicSpecific,
      persianDigits,
      arabicDigits,
      latinDigits,
      firstStrong,
      hasLetters,
      hasDigits,
      isMixed,
    };
  }

  PF.LanguageDetector = {
    analyzeText,
    findFirstStrong,
    stripNonProseTokens,
    isUrl: (text) => URL_ONLY_RE.test((text || '').trim()),
    isEmail: (text) => EMAIL_ONLY_RE.test((text || '').trim()),
    isTerminalOrPath: (text) => PATH_OR_CLI_RE.test((text || '').trim()),
    isFormula: (text) => FORMULA_RE.test((text || '').trim()),
    isNumericOrIdentifier: (text) => {
      const t = (text || '').trim();
      return Boolean(t) && (VERSION_RE.test(t) || PHONE_RE.test(t) || NUMERIC_OR_DATE_RE.test(t));
    },
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = PF.LanguageDetector;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);

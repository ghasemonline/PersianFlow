/**
 * TypeScript mirror of PersianFlow core LanguageDetector & DirectionEngine
 * so the live sandbox executes the exact same rules shipped inside the extension.
 */

export type DirectionMode = 'auto' | 'rtl' | 'ltr' | 'site';
export type FontChoice = 'Vazirmatn' | 'Vazirmatn FD' | 'Tahoma' | 'Arial' | 'System Default';

export interface DirectionResult {
  dir: 'rtl' | 'ltr' | null;
  language: string;
  contentType: string;
  rtlCount: number;
  ltrCount: number;
  isMixed: boolean;
}

const PERSIAN_SPECIFIC_RE = /[\u067E\u0686\u0698\u06AF\u06A9\u06CC\u06C0\u200C]/g;
const ARABIC_SPECIFIC_RE = /[\u0629\u0643\u0649\u064A\u0623\u0625\u0622\u0624\u0626\u064B-\u0652]/g;
const ARABIC_LETTER_RE = /[\u0621-\u063A\u0641-\u064A\u066E-\u066F\u0671-\u06D3\u06D5\u06EE-\u06EF\u06FA-\u06FC\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/g;
const LATIN_RE = /[A-Za-z\u00C0-\u024F]/g;
const PERSIAN_DIGITS_RE = /[\u06F0-\u06F9]/g;
const LATIN_DIGITS_RE = /[0-9]/g;
const URL_ONLY_RE = /^(?:https?:\/\/|www\.)\S+$/i;
const EMAIL_ONLY_RE = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
const VERSION_RE = /^v?\d+(?:\.\d+)+(?:-[\w.]+)?$/i;
const PHONE_RE = /^\+?[\d\u06F0-\u06F9][\d\u06F0-\u06F9\s()-]{5,}$/;
const NUMERIC_OR_DATE_RE = /^[-+]?[\d\u06F0-\u06F9\u0660-\u0669]+(?:[.,/: -][\d\u06F0-\u06F9\u0660-\u0669]+)*%?$/;
const PATH_OR_CLI_RE = /^(?:\/[\w./-]+|~\/[\w./-]+|(?:npm|pnpm|yarn|npx|git|docker|pip|python3?|node|curl|cd|ls|mkdir|rm|cp|mv|cat|grep|sudo|go|cargo)\s+.+)$/;
const FORMULA_RE = /^(?:\$\$[\s\S]*\$\$|\$[^$\n]+\$|\\\([\s\S]*\\\)|\\\[[\s\S]*\\\])$/;
const STRONG_RTL = /[\u0590-\u05FF\u0621-\u063A\u0641-\u064A\u0671-\u06D3\u06D5\u06FA-\u06FC\u06FF]/;
const STRONG_LTR = /[A-Za-z\u00C0-\u024F]/;

function countMatches(text: string, rx: RegExp): number {
  rx.lastIndex = 0;
  const m = text.match(rx);
  return m ? m.length : 0;
}

function stripNonProse(text: string): string {
  return text
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`\n]+`/g, ' ')
    .replace(/https?:\/\/\S+/gi, ' ')
    .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, ' ');
}

function firstStrong(text: string): 'rtl' | 'ltr' | null {
  const cleaned = stripNonProse(text);
  for (let i = 0; i < cleaned.length; i += 1) {
    if (STRONG_RTL.test(cleaned[i])) return 'rtl';
    if (STRONG_LTR.test(cleaned[i])) return 'ltr';
  }
  return null;
}

export function detectTextDirection(rawText: string, mode: DirectionMode = 'auto'): DirectionResult {
  const trimmed = (rawText || '').trim();
  if (!trimmed) {
    return { dir: null, language: 'empty', contentType: 'empty', rtlCount: 0, ltrCount: 0, isMixed: false };
  }

  if (mode === 'site') {
    return { dir: null, language: 'site-default', contentType: 'prose', rtlCount: 0, ltrCount: 0, isMixed: false };
  }

  if (FORMULA_RE.test(trimmed)) {
    return { dir: 'ltr', language: 'math', contentType: 'math', rtlCount: 0, ltrCount: 0, isMixed: false };
  }
  if (URL_ONLY_RE.test(trimmed)) {
    return { dir: 'ltr', language: 'technical', contentType: 'url', rtlCount: 0, ltrCount: 0, isMixed: false };
  }
  if (EMAIL_ONLY_RE.test(trimmed)) {
    return { dir: 'ltr', language: 'technical', contentType: 'email', rtlCount: 0, ltrCount: 0, isMixed: false };
  }
  if (PATH_OR_CLI_RE.test(trimmed)) {
    return { dir: 'ltr', language: 'technical', contentType: 'terminal', rtlCount: 0, ltrCount: 0, isMixed: false };
  }

  const pDigits = countMatches(trimmed, PERSIAN_DIGITS_RE);
  const lDigits = countMatches(trimmed, LATIN_DIGITS_RE);
  const prose = stripNonProse(trimmed);
  const rtlCount = countMatches(prose, ARABIC_LETTER_RE);
  const ltrCount = countMatches(prose, LATIN_RE);
  const pSpec = countMatches(prose, PERSIAN_SPECIFIC_RE);
  const aSpec = countMatches(prose, ARABIC_SPECIFIC_RE);
  const isMixed = rtlCount > 0 && ltrCount > 0;

  if (mode === 'rtl') {
    return { dir: 'rtl', language: isMixed ? 'mixed' : 'forced-rtl', contentType: 'prose', rtlCount, ltrCount, isMixed };
  }
  if (mode === 'ltr') {
    return { dir: 'ltr', language: isMixed ? 'mixed' : 'forced-ltr', contentType: 'prose', rtlCount, ltrCount, isMixed };
  }

  if (rtlCount + ltrCount === 0) {
    if (VERSION_RE.test(trimmed) || PHONE_RE.test(trimmed) || NUMERIC_OR_DATE_RE.test(trimmed)) {
      return {
        dir: pDigits > 0 && lDigits === 0 ? 'rtl' : 'ltr',
        language: 'numeric',
        contentType: 'numeric',
        rtlCount: 0,
        ltrCount: 0,
        isMixed: false,
      };
    }
    return { dir: null, language: 'symbols', contentType: 'prose', rtlCount: 0, ltrCount: 0, isMixed: false };
  }

  if (!isMixed) {
    const lang = rtlCount > 0 ? (aSpec > pSpec && pSpec === 0 ? 'arabic' : 'persian') : 'english';
    return { dir: rtlCount > 0 ? 'rtl' : 'ltr', language: lang, contentType: 'prose', rtlCount, ltrCount, isMixed: false };
  }

  const ratio = rtlCount / (rtlCount + ltrCount);
  const lead = firstStrong(trimmed);
  if (ratio >= 0.25 && lead === 'rtl') {
    return { dir: 'rtl', language: 'mixed', contentType: 'prose', rtlCount, ltrCount, isMixed: true };
  }
  if (ratio >= 0.45) {
    return { dir: 'rtl', language: 'mixed', contentType: 'prose', rtlCount, ltrCount, isMixed: true };
  }
  return { dir: lead || 'ltr', language: 'mixed', contentType: 'prose', rtlCount, ltrCount, isMixed: true };
}

export function fontFamilyFor(font: FontChoice): string {
  switch (font) {
    case 'Vazirmatn FD':
      return '"Vazirmatn FD", "Vazirmatn", Tahoma, Arial, sans-serif';
    case 'Tahoma':
      return 'Tahoma, Arial, sans-serif';
    case 'Arial':
      return 'Arial, Helvetica, sans-serif';
    case 'System Default':
      return 'system-ui, -apple-system, "Segoe UI", Tahoma, sans-serif';
    default:
      return '"Vazirmatn", Tahoma, Arial, sans-serif';
  }
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  return `${kb.toFixed(1)} KB`;
}

import { Play, RotateCcw } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  detectTextDirection,
  fontFamilyFor,
  type DirectionMode,
  type FontChoice,
} from '../lib/persianflow-engine';

interface SiteOption {
  id: 'aistudio' | 'chatgpt' | 'deepseek';
  name: string;
  host: string;
}

const SITES: SiteOption[] = [
  { id: 'aistudio', name: 'Google AI Studio', host: 'aistudio.google.com' },
  { id: 'chatgpt', name: 'ChatGPT', host: 'chatgpt.com' },
  { id: 'deepseek', name: 'DeepSeek', host: 'chat.deepseek.com' },
];

const STREAM_CHUNKS = [
  'در پاسخ به سؤال شما، ',
  'بهترین روش پیاده‌سازی معماری ماژولار ',
  'در افزونه‌های Manifest V3 ',
  'جداسازی لایه Core از Browser Adapters است. ',
  'برای نصب وابستگی‌ها دستور `npm install` را اجرا کنید ',
  'و نسخه نهایی را با v1.0.0 ثبت نمایید.',
];

export function SandboxView() {
  const [site, setSite] = useState<SiteOption['id']>('aistudio');
  const [enabled, setEnabled] = useState(true);
  const [smartRtl, setSmartRtl] = useState(true);
  const [fontEnhancement, setFontEnhancement] = useState(true);
  const [fontFamily, setFontFamily] = useState<FontChoice>('Vazirmatn');
  const [fontSize, setFontSize] = useState(15);
  const [lineHeight, setLineHeight] = useState(1.8);
  const [mode, setMode] = useState<DirectionMode>('auto');
  const [inputText, setInputText] = useState(
    'چطور می‌توانم دستور npm run build:all را با Node.js 22 اجرا کنم (نسخه v1.0.0)؟'
  );
  const [streamText, setStreamText] = useState('');
  const [streaming, setStreaming] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearInterval(timerRef.current);
    };
  }, []);

  const inputDecision = useMemo(
    () => (enabled && smartRtl ? detectTextDirection(inputText, mode) : null),
    [enabled, smartRtl, inputText, mode]
  );

  const effectiveFontStyle = useMemo(() => {
    if (!enabled || !fontEnhancement) return {};
    return {
      fontFamily: fontFamilyFor(fontFamily),
      fontSize: `${fontSize}px`,
      lineHeight: String(lineHeight),
    };
  }, [enabled, fontEnhancement, fontFamily, fontSize, lineHeight]);

  const activeSite = SITES.find((s) => s.id === site) || SITES[0];

  const startStreaming = () => {
    if (timerRef.current !== null) window.clearInterval(timerRef.current);
    setStreamText('');
    setStreaming(true);
    let idx = 0;
    timerRef.current = window.setInterval(() => {
      idx += 1;
      setStreamText(STREAM_CHUNKS.slice(0, idx).join(''));
      if (idx >= STREAM_CHUNKS.length) {
        if (timerRef.current !== null) window.clearInterval(timerRef.current);
        timerRef.current = null;
        setStreaming(false);
      }
    }, 320);
  };

  const resetAll = () => {
    if (timerRef.current !== null) window.clearInterval(timerRef.current);
    setStreaming(false);
    setStreamText('');
    setEnabled(true);
    setSmartRtl(true);
    setFontEnhancement(true);
    setFontFamily('Vazirmatn');
    setFontSize(15);
    setLineHeight(1.8);
    setMode('auto');
  };

  const resolveDir = (text: string): 'rtl' | 'ltr' => {
    if (!enabled || !smartRtl || mode === 'site') return 'ltr';
    return detectTextDirection(text, mode).dir || 'ltr';
  };

  const mixedLine = 'برای اجرای دستور npm install از ترمینال استفاده کنید (نسخه v2.4.1، تاریخ ۱۴۰۵/۱۰/۱۱).';
  const englishLine = 'Pure English paragraphs stay left-aligned even when PersianFlow is active.';
  const urlLine = 'https://aistudio.google.com/prompts/new_chat';
  const emailLine = 'support@persianflow.local';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-50">
            محیط تست زنده PersianFlow
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            خروجی خام سایت را با حالت اصلاح‌شده PersianFlow مقایسه کنید و رفتار کادر ورودی و Streaming را بسنجید.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-slate-800">
          {SITES.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSite(s.id)}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                site === s.id
                  ? 'bg-white dark:bg-slate-900 text-teal-700 dark:text-teal-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {s.name}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Live Popup Control Replica */}
        <aside className="lg:col-span-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
            <div>
              <div className="text-sm font-bold text-slate-900 dark:text-slate-50">
                کنترل‌های Popup افزونه
              </div>
              <div className="text-xs font-mono text-slate-500 dark:text-slate-400 mt-0.5" dir="ltr">
                {activeSite.host}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setEnabled((v) => !v)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                enabled
                  ? 'bg-teal-700 dark:bg-teal-500 text-white dark:text-slate-950'
                  : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              {enabled ? 'فعال' : 'خاموش'}
            </button>
          </div>

          <div className="space-y-3 text-sm">
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-slate-700 dark:text-slate-200">راست‌به‌چپ هوشمند (RTL)</span>
              <input
                type="checkbox"
                checked={smartRtl}
                onChange={(e) => setSmartRtl(e.target.checked)}
                className="accent-teal-700 w-4 h-4"
              />
            </label>
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-slate-700 dark:text-slate-200">اعمال فونت فارسی</span>
              <input
                type="checkbox"
                checked={fontEnhancement}
                onChange={(e) => setFontEnhancement(e.target.checked)}
                className="accent-teal-700 w-4 h-4"
              />
            </label>
          </div>

          <div className="space-y-2">
            <label htmlFor="sb-font" className="text-xs font-medium text-slate-500 dark:text-slate-400">
              فونت نمایش
            </label>
            <select
              id="sb-font"
              value={fontFamily}
              onChange={(e) => setFontFamily(e.target.value as FontChoice)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
            >
              <option value="Vazirmatn">Vazirmatn (پیش‌فرض)</option>
              <option value="Vazirmatn FD">Vazirmatn FD (ارقام فارسی)</option>
              <option value="Tahoma">Tahoma</option>
              <option value="Arial">Arial</option>
              <option value="System Default">پیش‌فرض سیستم</option>
            </select>
          </div>

          <div className="space-y-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">جهت متن</span>
            <div className="grid grid-cols-4 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800">
              {(['auto', 'rtl', 'ltr', 'site'] as DirectionMode[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMode(m)}
                  className={`py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                    mode === m
                      ? 'bg-white dark:bg-slate-900 text-teal-700 dark:text-teal-400'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {m === 'auto' ? 'هوشمند' : m === 'site' ? 'سایت' : m.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-slate-500 dark:text-slate-400">اندازه فونت</span>
              <span className="font-mono tabular-nums text-slate-900 dark:text-slate-100">{fontSize}px</span>
            </div>
            <input
              type="range"
              min={12}
              max={22}
              step={1}
              value={fontSize}
              onChange={(e) => setFontSize(Number(e.target.value))}
              className="w-full accent-teal-700"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-slate-500 dark:text-slate-400">فاصله خطوط</span>
              <span className="font-mono tabular-nums text-slate-900 dark:text-slate-100">{lineHeight.toFixed(1)}</span>
            </div>
            <input
              type="range"
              min={1.3}
              max={2.4}
              step={0.1}
              value={lineHeight}
              onChange={(e) => setLineHeight(Number(e.target.value))}
              className="w-full accent-teal-700"
            />
          </div>

          <div className="flex items-center gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={startStreaming}
              disabled={streaming}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 dark:bg-teal-500 dark:hover:bg-teal-400 disabled:opacity-60 text-white dark:text-slate-950 text-xs font-semibold transition-colors whitespace-nowrap"
            >
              <Play className="w-3.5 h-3.5" />
              {streaming ? 'در حال تولید…' : 'تست پاسخ Streaming'}
            </button>
            <button
              type="button"
              onClick={resetAll}
              className="inline-flex items-center justify-center p-2 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition-colors"
              title="بازنشانی"
              aria-label="بازنشانی تنظیمات"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </aside>

        {/* Simulated Chat Canvas */}
        <section className="lg:col-span-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
          <div className="px-5 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>
              شبیه‌سازی گفتگوی {activeSite.name}
              <span className="mx-1.5" aria-hidden="true">·</span>
              {enabled ? 'حالت اصلاح‌شده PersianFlow' : 'حالت خام سایت (LTR پیش‌فرض)'}
            </span>
            <span className="font-mono" dir="ltr">
              {enabled ? `font: ${fontFamily}` : 'extension: off'}
            </span>
          </div>

          <div className="p-6 space-y-6">
            {/* User bubble */}
            <div
              dir={resolveDir('لطفاً دستور نصب و مثال TypeScript را با فرمول ریاضی توضیح بده.')}
              style={effectiveFontStyle}
              className="rounded-lg bg-slate-100 dark:bg-slate-800/80 px-4 py-3 text-slate-900 dark:text-slate-100"
            >
              لطفاً دستور نصب و مثال TypeScript را با فرمول ریاضی توضیح بده.
            </div>

            {/* AI Response */}
            <div className="space-y-4 text-slate-800 dark:text-slate-200" style={effectiveFontStyle}>
              <p dir={resolveDir(mixedLine)} style={{ unicodeBidi: 'plaintext', textAlign: 'start' }}>
                برای اجرای دستور{' '}
                <code className="pf-inline-code px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-teal-800 dark:text-teal-300 text-[0.9em]">
                  npm install
                </code>{' '}
                از ترمینال استفاده کنید (نسخه v2.4.1، تاریخ ۱۴۰۵/۱۰/۱۱).
              </p>

              <p dir={resolveDir(englishLine)} style={{ unicodeBidi: 'plaintext', textAlign: 'start' }}>
                {englishLine}
              </p>

              <ul
                dir={resolveDir('لیست فارسی')}
                className="list-disc space-y-1.5"
                style={{ paddingInlineStart: '1.5rem', textAlign: 'start' }}
              >
                <li>لینک مستندات: <a href="#sandbox" dir="ltr" className="text-teal-700 dark:text-teal-400 underline">{urlLine}</a></li>
                <li>ایمیل نمونه: <span dir="ltr" className="font-mono text-[0.92em]">{emailLine}</span></li>
                <li>علائم و اعداد: قیمت «۱٬۲۵۰٬۰۰۰» ریال، کد +98 912 345 6789 و مقدار -3.14</li>
              </ul>

              <div className="overflow-x-auto">
                <table
                  dir={resolveDir('ویژگی وضعیت')}
                  className="w-full text-sm border-collapse border border-slate-200 dark:border-slate-700"
                >
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-800/70">
                      <th className="border border-slate-200 dark:border-slate-700 px-3 py-2 text-start font-semibold">بخش</th>
                      <th className="border border-slate-200 dark:border-slate-700 px-3 py-2 text-start font-semibold">رفتار</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="border border-slate-200 dark:border-slate-700 px-3 py-2">بلوک کد و Inline Code</td>
                      <td className="border border-slate-200 dark:border-slate-700 px-3 py-2 font-mono text-xs">LTR isolated</td>
                    </tr>
                    <tr>
                      <td className="border border-slate-200 dark:border-slate-700 px-3 py-2">فرمول‌های LaTeX / KaTeX</td>
                      <td className="border border-slate-200 dark:border-slate-700 px-3 py-2">بدون دستکاری DOM</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <pre className="pf-preview-code rounded-lg bg-slate-950 text-slate-100 p-4 text-[13px] leading-6 overflow-x-auto">
                <code>{`export function detectDirection(text: string): 'rtl' | 'ltr' {\n  const persian = /[\\u0621-\\u06FF]/;\n  return persian.test(text) ? 'rtl' : 'ltr';\n}`}</code>
              </pre>

              <div className="pf-math rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 px-4 py-3 text-center text-base">
                E = mc² &nbsp;·&nbsp; ∑(i=1 → n) xᵢ = μ · n
              </div>

              {streamText && (
                <div
                  dir={resolveDir(streamText)}
                  style={{ unicodeBidi: 'plaintext', textAlign: 'start' }}
                  className="rounded-lg border border-teal-200 dark:border-teal-900/70 bg-teal-50/50 dark:bg-teal-950/25 px-4 py-3 text-slate-900 dark:text-slate-100"
                >
                  {streamText}
                </div>
              )}
            </div>

            {/* Live Smart Input */}
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <label htmlFor="live-smart-input">کادر ورودی هوشمند (فارسی یا انگلیسی تایپ کنید)</label>
                <span className="font-mono tabular-nums" dir="ltr">
                  {inputDecision ? `dir=${inputDecision.dir || 'auto'} · ${inputDecision.language}` : 'dir=site'}
                </span>
              </div>
              <textarea
                id="live-smart-input"
                rows={2}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                dir={inputDecision?.dir || 'ltr'}
                style={{
                  ...effectiveFontStyle,
                  textAlign: inputDecision?.dir === 'rtl' ? 'right' : 'left',
                  unicodeBidi: 'plaintext',
                }}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-600/40"
              />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

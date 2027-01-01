import { Download } from 'lucide-react';

export function InstallView() {
  return (
    <div className="space-y-8">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-50">
          راهنمای نصب در Chrome و Firefox
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          مراحل دقیق بارگذاری بسته‌های تولیدشده در مرورگرهای Chromium و Mozilla Firefox.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50">
              Google Chrome، Edge و Brave
            </h2>
            <a
              href="/downloads/persianflow-chrome.zip"
              download="persianflow-chrome.zip"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              persianflow-chrome.zip
            </a>
          </div>

          <ol className="list-decimal space-y-3 text-sm leading-7 text-slate-700 dark:text-slate-300" style={{ paddingInlineStart: '1.25rem' }}>
            <li>فایل <code className="font-mono text-xs bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">persianflow-chrome.zip</code> را در یک پوشه دائمی استخراج (Extract) کنید.</li>
            <li>صفحه افزونه‌ها را باز کنید: <code className="font-mono text-xs bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded" dir="ltr">chrome://extensions</code> (در Edge: <code className="font-mono text-xs" dir="ltr">edge://extensions</code> و در Brave: <code className="font-mono text-xs" dir="ltr">brave://extensions</code>).</li>
            <li>گزینه <strong>Developer mode</strong> را در گوشه صفحه فعال کنید.</li>
            <li>روی دکمه <strong>Load unpacked</strong> کلیک کنید و پوشه استخراج‌شده (همان پوشه‌ای که فایل <code className="font-mono text-xs">manifest.json</code> در آن قرار دارد) را انتخاب کنید.</li>
            <li>سایت‌های ChatGPT، Google AI Studio یا DeepSeek را باز کرده و با آیکون PersianFlow فونت و جهت متن را شخصی‌سازی کنید.</li>
          </ol>
        </section>

        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50">
              Mozilla Firefox
            </h2>
            <a
              href="/downloads/persianflow-firefox.xpi"
              download="persianflow-firefox.xpi"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              persianflow-firefox.xpi
            </a>
          </div>

          <div className="rounded-lg border border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/25 p-3.5 text-xs leading-6 text-amber-900 dark:text-amber-200">
            تولید فایل XPI به‌تنهایی برای نصب دائمی در Firefox Release کافی نیست؛ زیرا فایرفاکس
            بسته‌های امضانشده را فقط به‌صورت موقت یا پس از امضا در Mozilla Add-ons (AMO) می‌پذیرد.
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">روش اول: نصب موقت (تست سریع)</h3>
            <ol className="list-decimal space-y-2.5 text-sm leading-7 text-slate-700 dark:text-slate-300" style={{ paddingInlineStart: '1.25rem' }}>
              <li>آدرس <code className="font-mono text-xs bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded" dir="ltr">about:debugging#/runtime/this-firefox</code> را باز کنید.</li>
              <li>روی <strong>Load Temporary Add-on…</strong> کلیک کنید.</li>
              <li>فایل <code className="font-mono text-xs">persianflow-firefox.zip</code> یا <code className="font-mono text-xs">persianflow-firefox.xpi</code> را انتخاب کنید.</li>
            </ol>
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">روش دوم: امضای AMO برای نصب دائمی</h3>
            <pre className="pf-preview-code rounded-lg bg-slate-950 text-slate-100 p-3.5 text-xs overflow-x-auto">
              <code>npx web-ext sign --source-dir dist/firefox/unpacked --channel=unlisted</code>
            </pre>
          </div>
        </section>
      </div>
    </div>
  );
}

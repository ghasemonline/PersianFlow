import { Check, Copy, Download, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { formatBytes } from '../lib/persianflow-engine';
import type { ArtifactsManifest, BrowserTestReport } from '../types/report';

interface DownloadsViewProps {
  manifest: ArtifactsManifest | null;
  report: BrowserTestReport | null;
  onNavigateTab: (tab: 'sandbox' | 'report' | 'install' | 'architecture') => void;
}

export function DownloadsView({ manifest, report, onNavigateTab }: DownloadsViewProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleCopy = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1600);
    } catch {
      // Ignore clipboard permission restrictions
    }
  };

  const packages = [
    {
      key: 'chromeZip',
      title: 'بسته Google Chrome',
      subtitle: 'سازگار با Chrome، Microsoft Edge و Brave',
      filename: 'persianflow-chrome.zip',
      href: '/downloads/persianflow-chrome.zip',
      meta: 'Manifest V3 · Service Worker · مجوز storage و activeTab',
      entry: manifest?.artifacts.chromeZip,
      primary: true,
    },
    {
      key: 'firefoxXpi',
      title: 'بسته Mozilla Firefox (XPI)',
      subtitle: 'مناسب بارگذاری موقت در about:debugging یا امضا در AMO',
      filename: 'persianflow-firefox.xpi',
      href: '/downloads/persianflow-firefox.xpi',
      meta: 'Manifest V3 · Event Page · فاقد service_worker',
      entry: manifest?.artifacts.firefoxXpi,
      primary: false,
    },
    {
      key: 'firefoxZip',
      title: 'بسته Mozilla Firefox (ZIP)',
      subtitle: 'ساختار فشرده آماده آپلود و امضا در Mozilla Add-ons',
      filename: 'persianflow-firefox.zip',
      href: '/downloads/persianflow-firefox.zip',
      meta: 'Manifest V3 · Gecko ID persianflow@persianflow.local',
      entry: manifest?.artifacts.firefoxZip,
      primary: false,
    },
    {
      key: 'sourceZip',
      title: 'سورس کامل پروژه',
      subtitle: 'شامل Core، Adapters، اسکریپت‌های Build، تست‌ها و مستندات',
      filename: 'persianflow-source.zip',
      href: '/downloads/persianflow-source.zip',
      meta: 'MIT · فونت‌های Vazirmatn و Vazirmatn FD (OFL 1.1)',
      entry: manifest?.artifacts.sourceZip,
      primary: false,
    },
  ];

  const totalPassed = report
    ? report.summary.unitPassed +
      report.summary.integrationPassed +
      report.summary.chromePassed +
      report.summary.firefoxChecksPassed
    : 0;
  const totalFailed = report
    ? report.summary.unitFailed +
      report.summary.integrationFailed +
      report.summary.chromeFailed +
      report.summary.firefoxChecksFailed
    : 0;

  return (
    <div className="space-y-10">
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-between gap-6 py-2">
          <div className="space-y-4">
            <p className="text-xs font-medium text-teal-700 dark:text-teal-400">
              نسخه 1.0.0 · Manifest V3 · پردازش ۱۰۰٪ محلی
            </p>
            <h1
              className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-50 leading-tight"
              style={{ textWrap: 'balance' }}
            >
              نمایش استاندارد فارسی در ابزارهای هوش مصنوعی، بدون دستکاری کد و فرمول
            </h1>
            <p className="text-[15.5px] leading-8 text-slate-600 dark:text-slate-300 max-w-2xl">
              افزونه PersianFlow جهت‌دهی هوشمند راست‌به‌چپ، فونت‌های بسته‌بندی‌شده Vazirmatn و
              Vazirmatn FD، مدیریت بدون وقفه کادر ورودی و حفاظت کامل از بلوک‌های کد و ریاضی را روی
              Google AI Studio، ChatGPT، DeepSeek و ۵ سرویس دیگر اعمال می‌کند.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <a
              href="/downloads/persianflow-chrome.zip"
              download="persianflow-chrome.zip"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-teal-700 hover:bg-teal-800 dark:bg-teal-500 dark:hover:bg-teal-400 text-white dark:text-slate-950 text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-4 h-4" />
              دانلود بسته Chrome
            </a>
            <a
              href="/downloads/persianflow-firefox.xpi"
              download="persianflow-firefox.xpi"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-4 h-4" />
              دانلود بسته Firefox (XPI)
            </a>
            <button
              type="button"
              onClick={() => onNavigateTab('sandbox')}
              className="inline-flex items-center px-4 py-2.5 rounded-lg text-sm font-semibold text-teal-700 dark:text-teal-400 hover:bg-teal-50 dark:hover:bg-teal-950/50 transition-colors whitespace-nowrap shrink-0"
            >
              امتحان در محیط تست زنده
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between gap-5">
          <div>
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3 mb-4">
              <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                خلاصه راستی‌آزمایی این نسخه
              </span>
              <ShieldCheck className="w-4 h-4 text-teal-700 dark:text-teal-400" />
            </div>
            <div className="grid grid-cols-2 gap-y-4 gap-x-6 text-sm">
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">تست‌های موفق</div>
                <div className="text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-50 mt-0.5">
                  {totalPassed}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">تست‌های ناموفق</div>
                <div className="text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-50 mt-0.5">
                  {totalFailed}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">مجوزهای مرورگر</div>
                <div className="text-sm font-semibold font-mono text-slate-900 dark:text-slate-100 mt-1" dir="ltr">
                  storage, activeTab
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">فونت‌های محلی</div>
                <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-1">
                  ۸ فایل WOFF2 (OFL)
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-200 dark:border-slate-800 pt-4 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
            <span>
              Chromium واقعی: {report ? `${report.summary.chromePassed} از ${report.summary.chromePassed + report.summary.chromeFailed}` : '—'}
              <span className="mx-1.5" aria-hidden="true">·</span>
              Firefox: بررسی Manifest/XPI
            </span>
            <button
              type="button"
              onClick={() => onNavigateTab('report')}
              className="font-semibold text-teal-700 dark:text-teal-400 hover:underline whitespace-nowrap"
            >
              مشاهده گزارش
            </button>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-50">
            بسته‌های قابل نصب و سورس‌کد
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            بدون ارسال داده به سرور خارجی · اعتبارسنجی‌شده با Manifest V3
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {packages.map((pkg) => (
            <article
              key={pkg.key}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-base font-semibold text-slate-900 dark:text-slate-50">
                      {pkg.title}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      {pkg.subtitle}
                    </p>
                  </div>
                  <span className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300 whitespace-nowrap">
                    {pkg.entry ? formatBytes(pkg.entry.bytes) : '—'}
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400">{pkg.meta}</p>
              </div>

              <div className="flex flex-col gap-3 pt-3 border-t border-slate-100 dark:border-slate-800/80">
                {pkg.entry && (
                  <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                    <span className="font-mono truncate" dir="ltr" title={pkg.entry.sha256}>
                      SHA-256: {pkg.entry.sha256.slice(0, 22)}…
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopy(pkg.key, pkg.entry!.sha256)}
                      className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300 hover:text-teal-700 dark:hover:text-teal-400 whitespace-nowrap shrink-0"
                    >
                      {copiedKey === pkg.key ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          کپی شد
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          کپی هش
                        </>
                      )}
                    </button>
                  </div>
                )}
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs font-mono text-slate-500 dark:text-slate-400 truncate" dir="ltr">
                    {pkg.filename}
                  </span>
                  <a
                    href={pkg.href}
                    download={pkg.filename}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      pkg.primary
                        ? 'bg-teal-700 hover:bg-teal-800 dark:bg-teal-500 dark:hover:bg-teal-400 text-white dark:text-slate-950'
                        : 'border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-900 dark:text-slate-100'
                    }`}
                  >
                    <Download className="w-3.5 h-3.5" />
                    دانلود
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

import { AlertCircle, CheckCircle2, Info } from 'lucide-react';
import type { BrowserTestReport } from '../types/report';

interface TestReportViewProps {
  report: BrowserTestReport | null;
  error: string | null;
}

export function TestReportView({ report, error }: TestReportViewProps) {
  if (error) {
    return (
      <div className="rounded-xl border border-red-200 dark:border-red-900 bg-white dark:bg-slate-900 p-6 text-sm text-red-700 dark:text-red-400">
        خطا در بارگذاری گزارش تست: {error}
      </div>
    );
  }

  if (!report) {
    return (
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 text-sm text-slate-500">
        در حال بارگذاری گزارش واقعی تست مرورگرها…
      </div>
    );
  }

  const metricRows = [
    { label: 'Unit Tests (Node)', pass: report.summary.unitPassed, fail: report.summary.unitFailed },
    { label: 'Integration (jsdom)', pass: report.summary.integrationPassed, fail: report.summary.integrationFailed },
    { label: 'Chromium واقعی (CDP)', pass: report.summary.chromePassed, fail: report.summary.chromeFailed },
    { label: 'Firefox MV3 / XPI', pass: report.summary.firefoxChecksPassed, fail: report.summary.firefoxChecksFailed },
  ];

  const chrome = report.browsers.chrome;
  const firefox = report.browsers.firefox;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-50">
            گزارش واقعی تست مرورگرها و موتور
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-mono" dir="ltr">
            Generated: {new Date(report.generatedAt).toLocaleString()} · Node {report.environment.node} · {report.environment.platform}/{report.environment.arch}
          </p>
        </div>
        <a
          href="/downloads/browser-test-report.json"
          download="browser-test-report.json"
          className="text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline"
        >
          دانلود فایل JSON گزارش
        </a>
      </div>

      {/* Summary Grid */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {metricRows.map((m) => (
          <div
            key={m.label}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4"
          >
            <div className="text-xs text-slate-500 dark:text-slate-400">{m.label}</div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-50">
                {m.pass}
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                موفق · {m.fail} ناموفق
              </span>
            </div>
          </div>
        ))}
      </section>

      {/* Chrome & Firefox Side by Side */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <article className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          <div className="flex items-start justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-3">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-50">{chrome.browser}</h2>
              <p className="text-xs font-mono text-slate-500 dark:text-slate-400 mt-0.5" dir="ltr">
                {chrome.version}
              </p>
            </div>
            <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
              {chrome.passed}/{chrome.passed + chrome.failed} موفق
            </span>
          </div>

          <ul className="divide-y divide-slate-100 dark:divide-slate-800/80 text-sm">
            {chrome.checks.map((c) => (
              <li key={c.name} className="py-2 flex items-center justify-between gap-3">
                <span className="text-slate-700 dark:text-slate-200">{c.name}</span>
                {c.passed ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" />
                )}
              </li>
            ))}
          </ul>

          {chrome.loadedFonts && chrome.loadedFonts.length > 0 && (
            <div className="pt-2 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
              فونت‌های بارگذاری‌شده در موتور Chromium:{' '}
              <span className="font-mono text-slate-700 dark:text-slate-300" dir="ltr">
                {chrome.loadedFonts.join(', ')}
              </span>
            </div>
          )}
          <p className="text-xs leading-6 text-slate-600 dark:text-slate-400">{chrome.note}</p>
        </article>

        <article className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          <div className="flex items-start justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-3">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-50">{firefox.browser}</h2>
              <p className="text-xs font-mono text-slate-500 dark:text-slate-400 mt-0.5" dir="ltr">
                binary: {firefox.version}
              </p>
            </div>
            <span className="text-xs font-semibold text-amber-700 dark:text-amber-400 whitespace-nowrap">
              بسته تأییدشد · بدون باینری
            </span>
          </div>

          <ul className="divide-y divide-slate-100 dark:divide-slate-800/80 text-sm">
            {firefox.checks.map((c) => (
              <li key={c.name} className="py-2 flex items-center justify-between gap-3">
                <span className="text-slate-700 dark:text-slate-200">{c.name}</span>
                {c.passed ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" />
                )}
              </li>
            ))}
          </ul>

          <div className="rounded-lg border border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/25 p-3.5 text-xs leading-6 text-amber-900 dark:text-amber-200 flex gap-2">
            <Info className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{firefox.note}</span>
          </div>
        </article>
      </section>

      {/* Supported Sites Matrix */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-50">
            وضعیت تست آداپتورهای وب‌سایت‌ها
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 text-xs">
                <th className="px-5 py-3 text-start font-semibold">وب‌سایت</th>
                <th className="px-5 py-3 text-start font-semibold">دامنه</th>
                <th className="px-5 py-3 text-start font-semibold">اولویت</th>
                <th className="px-5 py-3 text-start font-semibold">تست ساختار / Fixture</th>
                <th className="px-5 py-3 text-start font-semibold">سایت زنده با اکانت</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {report.sites.map((site) => (
                <tr key={site.host} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                  <td className="px-5 py-2.5 font-medium text-slate-900 dark:text-slate-100">{site.name}</td>
                  <td className="px-5 py-2.5 font-mono text-xs text-slate-500 dark:text-slate-400" dir="ltr">{site.host}</td>
                  <td className="px-5 py-2.5 text-xs text-slate-600 dark:text-slate-300">{site.tier}</td>
                  <td className="px-5 py-2.5 text-xs text-emerald-700 dark:text-emerald-400">
                    {site.adapter === 'verified_fixture' ? 'تأییدشده روی Fixture' : 'تأیید تطبیق Adapter'}
                  </td>
                  <td className="px-5 py-2.5 text-xs text-slate-500 dark:text-slate-400">
                    نیازمند ورود کاربر
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Honest Limitations */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
        <h2 className="text-base font-bold text-slate-900 dark:text-slate-50">
          محدودیت‌های شفاف و موارد نیازمند تأیید دستی
        </h2>
        <ul className="list-disc space-y-2 text-sm leading-7 text-slate-600 dark:text-slate-300" style={{ paddingInlineStart: '1.25rem' }}>
          {report.limitations.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}

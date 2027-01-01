import { Moon, Sun } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ArchitectureView } from './components/ArchitectureView';
import { DownloadsView } from './components/DownloadsView';
import { InstallView } from './components/InstallView';
import { SandboxView } from './components/SandboxView';
import { TestReportView } from './components/TestReportView';
import type { ArtifactsManifest, BrowserTestReport } from './types/report';

type TabId = 'downloads' | 'sandbox' | 'report' | 'install' | 'architecture';

const NAV_ITEMS: Array<{ id: TabId; label: string }> = [
  { id: 'downloads', label: 'دانلود بسته‌ها' },
  { id: 'sandbox', label: 'تست زنده' },
  { id: 'report', label: 'گزارش تست' },
  { id: 'install', label: 'راهنمای نصب' },
  { id: 'architecture', label: 'معماری' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('downloads');
  const [dark, setDark] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const saved = window.localStorage.getItem('pf-theme');
    if (saved) return saved === 'dark';
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  const [manifest, setManifest] = useState<ArtifactsManifest | null>(null);
  const [report, setReport] = useState<BrowserTestReport | null>(null);
  const [reportError, setReportError] = useState<string | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (dark) root.classList.add('dark');
    else root.classList.remove('dark');
    window.localStorage.setItem('pf-theme', dark ? 'dark' : 'light');
  }, [dark]);

  useEffect(() => {
    fetch('/downloads/artifacts-manifest.json')
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(`HTTP ${res.status}`))))
      .then((data: ArtifactsManifest) => setManifest(data))
      .catch(() => setManifest(null));

    fetch('/downloads/browser-test-report.json')
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(`HTTP ${res.status}`))))
      .then((data: BrowserTestReport) => setReport(data))
      .catch((err: Error) => setReportError(err.message));
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-[#0B1120] dark:text-slate-100">
      {/* Strict 3-zone Top Bar Contract */}
      <header className="sticky top-0 z-30 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#0B1120]/95 backdrop-blur-xs">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand wordmark only */}
          <button
            type="button"
            onClick={() => setActiveTab('downloads')}
            className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            PersianFlow
          </button>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer border-b-2 ${
                  activeTab === item.id
                    ? 'border-teal-700 dark:border-teal-400 text-slate-900 dark:text-slate-50 font-semibold'
                    : 'border-transparent hover:text-slate-900 dark:hover:text-slate-50'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Zone 3: Single primary action */}
          <div className="shrink-0">
            <a
              href="/downloads/persianflow-chrome.zip"
              download="persianflow-chrome.zip"
              className="inline-flex items-center px-4 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 dark:bg-teal-500 dark:hover:bg-teal-400 text-white dark:text-slate-950 text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              دانلود Chrome ZIP
            </a>
          </div>
        </div>
      </header>

      {/* Mobile navigation */}
      <div className="md:hidden border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 flex items-center gap-1 overflow-x-auto">
        {NAV_ITEMS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setActiveTab(item.id)}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 ${
              activeTab === item.id
                ? 'bg-teal-700 text-white dark:bg-teal-500 dark:text-slate-950'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10">
        {activeTab === 'downloads' && (
          <DownloadsView
            manifest={manifest}
            report={report}
            onNavigateTab={(tab) => setActiveTab(tab)}
          />
        )}
        {activeTab === 'sandbox' && <SandboxView />}
        {activeTab === 'report' && <TestReportView report={report} error={reportError} />}
        {activeTab === 'install' && <InstallView />}
        {activeTab === 'architecture' && <ArchitectureView />}
      </main>

      {/* Quiet footer with theme switch */}
      <footer className="border-t border-slate-200 dark:border-slate-800 py-5 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <span>
            PersianFlow v1.0.0
            <span className="mx-1.5" aria-hidden="true">·</span>
            مجوز MIT · فونت Vazirmatn تحت SIL OFL 1.1
          </span>
          <button
            type="button"
            onClick={() => setDark((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {dark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            {dark ? 'حالت روشن' : 'حالت تیره'}
          </button>
        </div>
      </footer>
    </div>
  );
}

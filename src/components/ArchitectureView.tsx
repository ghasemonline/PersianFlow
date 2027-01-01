export function ArchitectureView() {
  const chromeManifestSnippet = `{
  "manifest_version": 3,
  "version": "1.0.0",
  "background": {
    "service_worker": "browser/background.js"
  },
  "permissions": ["storage", "activeTab"],
  "host_permissions": [ ... ],
  "content_scripts": [ ... ]
}`;

  const firefoxManifestSnippet = `{
  "manifest_version": 3,
  "version": "1.0.0",
  "browser_specific_settings": {
    "gecko": {
      "id": "persianflow@persianflow.local",
      "strict_min_version": "140.0",
      "data_collection_permissions": {
        "required": ["none"]
      }
    },
    "gecko_android": {
      "strict_min_version": "142.0"
    }
  },
  "background": {
    "scripts": [
      "browser/browser-api.js",
      "core/settings-manager.js",
      "browser/background.js"
    ]
  },
  "permissions": ["storage", "activeTab"]
}`;

  const layers = [
    {
      num: '01',
      title: 'Shared Core',
      desc: 'ماژول‌های مشترک تشخیص زبان و محتوا (فارسی، عربی، انگلیسی، ترکیبی، URL، ایمیل، ترمینال، اعداد و فرمول)، موتور RTL/LTR، مدیریت فونت Vazirmatn/Vazirmatn FD، و Settings Manager دارای schemaVersion و Import/Export.',
    },
    {
      num: '02',
      title: 'Browser Adapters',
      desc: 'لایه browser-api.js تفاوت‌های chrome.* و browser.* را یکسان می‌کند. برای Chrome از Service Worker و برای Firefox از Event Page مبتنی بر background.scripts استفاده می‌شود.',
    },
    {
      num: '03',
      title: 'Site Adapters',
      desc: 'آداپتورهای سبک و جداگانه برای ChatGPT، Google AI Studio، DeepSeek، Gemini، Claude، Copilot، Perplexity، Grok و fallback محافظه‌کارانه Generic بدون تکرار منطق تشخیص متن.',
    },
    {
      num: '04',
      title: 'DOM & Input Pipeline',
      desc: 'پردازش دسته‌ای با MutationObserver و WeakMap برای حذف Flicker هنگام Streaming، همراه با شنود غیرمخرب روی textarea، input و contenteditable و بازگردانی کامل هنگام خاموش شدن.',
    },
  ];

  return (
    <div className="space-y-8">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-50">
          معماری سه‌لایه و تفاوت Manifest V3
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          یک سورس‌کد مشترک با خروجی اختصاصی برای Google Chrome و Mozilla Firefox.
        </p>
      </div>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {layers.map((layer) => (
          <article
            key={layer.num}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-2"
          >
            <div className="text-xs font-mono tabular-nums text-teal-700 dark:text-teal-400">{layer.num}</div>
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-50">{layer.title}</h2>
            <p className="text-sm leading-7 text-slate-600 dark:text-slate-300">{layer.desc}</p>
          </article>
        ))}
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
          <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 text-xs font-mono text-slate-500 dark:text-slate-400" dir="ltr">
            manifests/chrome.json (Service Worker)
          </div>
          <pre className="pf-preview-code p-4 bg-slate-950 text-slate-100 text-xs leading-6 overflow-x-auto">
            <code>{chromeManifestSnippet}</code>
          </pre>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
          <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 text-xs font-mono text-slate-500 dark:text-slate-400" dir="ltr">
            manifests/firefox.json (Event Page)
          </div>
          <pre className="pf-preview-code p-4 bg-slate-950 text-slate-100 text-xs leading-6 overflow-x-auto">
            <code>{firefoxManifestSnippet}</code>
          </pre>
        </div>
      </section>
    </div>
  );
}

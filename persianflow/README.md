<div dir="rtl" align="right">

# PersianFlow — بهبوددهنده نمایش فارسی در ابزارهای هوش مصنوعی

**نسخه:** `1.0.0` · **استاندارد:** WebExtensions / Manifest V3 · **مرورگرهای هدف:** Google Chrome، Microsoft Edge، Brave و Mozilla Firefox · **مجوز:** MIT (فونت‌های بسته‌بندی‌شده: SIL Open Font License 1.1)

**PersianFlow** یک افزونه چندمرورگری، سبک، ماژولار و کاملاً محلی است که تجربه خواندن و نوشتن زبان فارسی را در محیط ابزارهای هوش مصنوعی اصلاح می‌کند — بدون تغییر متن اصلی کاربر، بدون ارسال هیچ داده‌ای به سرور خارجی، و بدون آسیب زدن به بلوک‌های کد، فرمول‌های ریاضی، SVG یا آیکون‌ها.

---

## فهرست مطالب

- [قابلیت‌های کلیدی](#قابلیت‌های-کلیدی)
- [وب‌سایت‌های تحت پشتیبانی](#وب‌سایت‌های-تحت-پشتیبانی)
- [خروجی‌های آماده نصب](#خروجی‌های-آماده-نصب)
- [راهنمای نصب در Google Chrome و مرورگرهای Chromium](#راهنمای-نصب-در-google-chrome-و-مرورگرهای-chromium)
- [راهنمای نصب و امضا در Mozilla Firefox](#راهنمای-نصب-و-امضا-در-mozilla-firefox)
- [تنظیمات Popup و Options](#تنظیمات-popup-و-options)
- [معماری پروژه و تفاوت Manifest V3](#معماری-پروژه-و-تفاوت-manifest-v3)
- [ساختار پوشه‌ها](#ساختار-پوشه‌ها)
- [ساخت، اعتبارسنجی و بسته‌بندی از سورس](#ساخت-اعتبارسنجی-و-بسته‌بندی-از-سورس)
- [گزارش تست و راستی‌آزمایی](#گزارش-تست-و-راستی‌آزمایی)
- [امنیت و حریم خصوصی](#امنیت-و-حریم-خصوصی)
- [مجوز فونت‌ها](#مجوز-فونت‌ها)
- [افزودن Site Adapter جدید](#افزودن-site-adapter-جدید)
- [عیب‌یابی و نکات مهم](#عیب‌یابی-و-نکات-مهم)
- [مستندات تکمیلی](#مستندات-تکمیلی)

---

## قابلیت‌های کلیدی

- **موتور هوشمند RTL / LTR (Direction Detection Engine):**
  - تشخیص زبان بر اساس محتوای واقعی متن (فارسی، عربی، انگلیسی، متن ترکیبی، اعداد فارسی/انگلیسی، علائم نگارشی و متون خنثی).
  - حفظ خودکار جهت **LTR** برای URLها، ایمیل‌ها، دستورات ترمینال، نسخه‌های نرم‌افزار (`v2.4.1`)، اعداد اعشاری/منفی و تاریخ‌های لاتین.
  - مدیریت صحیح علائم نگارشی (`()`، `[]`، `{}`، `«»`، `:`، `؛`، `،`، `؟`، `.`) بر پایه استاندارد Unicode BiDi و `unicode-bidi: plaintext`.
  - عدم تغییر متن اصلی، فاصله‌ها، اعداد یا HTML محتوای سایت.
- **مدیریت حرفه‌ای فونت و تایپوگرافی:**
  - بسته‌بندی محلی و دارای مجوز **Vazirmatn** و **Vazirmatn FD** (ارقام فارسی) در چهار وزن `400`، `500`، `600` و `700`.
  - پشتیبانی از `Sahel` و `Shabnam` (در صورت نصب روی سیستم کاربر)، `Tahoma`، `Arial`، `System Default` و **فونت محلی سفارشی**.
  - تنظیم زنده اندازه فونت (`12px` تا `26px`)، وزن فونت، فاصله خطوط (`1.2` تا `2.6`) و فاصله حروف با اعمال فوری (`!important` روی متن‌های پروسه و کادر تایپ برای غلبه بر استایل‌های Tailwind/Prose در ChatGPT و DeepSeek).
  - مقیاس‌دهی متناسب تیترها (`h1` تا `h4`) بدون به‌هم ریختن سلسله‌مراتب بصری پاسخ AI.
- **پشتیبانی کامل از کادر ورودی (Input Enhancement):**
  - سازگار با `textarea`، `input[type="text" | "search"]`، `contenteditable` (مثل ProseMirror در ChatGPT و Quill در Gemini)، `[role="textbox"]` و ورودی‌های **open Shadow DOM** (مثل Web Componentها در Google AI Studio).
  - استفاده از شنودگرهای delegated در سطح `document` (`beforeinput`، `input`، `keyup`، `compositionend` برای کیبورد فارسی، `focusin` و `paste`) تا کادرهای داینامیک React/Angular که بعد از تغییر چت یا مسیر ساخته می‌شوند فوراً شناسایی شوند.
  - حفظ کامل موقعیت Caret، Selection و Undo/Redo بدون جایگزین کردن ویرایشگر سایت.
- **حفاظت کامل از کد و فرمول‌های ریاضی:**
  - ایزوله‌سازی اجباری (`direction: ltr !important; unicode-bidi: isolate !important;`) برای `pre`، `code`، `kbd`، `samp`، `math`، `.katex`، `.MathJax`، `mjx-container`، `.monaco-editor`، `.CodeMirror`، `.cm-editor` و `.shiki`.
  - عدم اعمال فونت فارسی روی SVG، آیکون‌ها (`.material-symbols-outlined`، `.material-icons`، `.lucide`) و کدها.
- **بهینه‌سازی Streaming و جلوگیری از Flicker:**
  - استفاده از `MutationObserver` با صف دسته‌ای (`Set`)، debounce، کش `WeakMap` و قفل جهت در زمان تولید تدریجی پاسخ AI.
  - مشاهده پایدار `document.body || document.documentElement` برای دوام در جابه‌جایی‌های SPA (تغییر گفتگو/مسیر).
- **خاموش‌سازی فوری و بدون اثر جانبی:**
  - ارسال مستقیم پیام `PF_APPLY_SETTINGS` از Popup به تب فعال (در کنار `storage.local` و `storage.onChanged`).
  - بازگردانی کامل جهت‌های قبلی (`data-pf-orig-dir`)، پاک‌سازی تمام صفت‌های `data-pf-*`، `data-pf-code-ltr` و استایل‌های inline ایجادشده در Shadow DOM بدون نیاز به رفرش صفحه.

---

## وب‌سایت‌های تحت پشتیبانی

| وب‌سایت | دامنه | اولویت | فایل Adapter |
|---|---|---|---|
| **ChatGPT** | `chatgpt.com` | MVP | `src/adapters/chatgpt.js` |
| **Google AI Studio** | `aistudio.google.com` | MVP | `src/adapters/google-ai-studio.js` |
| **DeepSeek** | `chat.deepseek.com` / `deepseek.com` | MVP | `src/adapters/deepseek.js` |
| **Google Gemini** | `gemini.google.com` | گسترش‌یافته | `src/adapters/gemini.js` |
| **Claude** | `claude.ai` | گسترش‌یافته | `src/adapters/claude.js` |
| **Microsoft Copilot** | `copilot.microsoft.com` | گسترش‌یافته | `src/adapters/copilot.js` |
| **Perplexity** | `perplexity.ai` | گسترش‌یافته | `src/adapters/perplexity.js` |
| **Grok** | `grok.com` | گسترش‌یافته | `src/adapters/grok.js` |
| **سایر سایت‌ها** | حالت محافظه‌کارانه | عمومی | `src/adapters/generic.js` |

> **رفتار پیش‌فرض روی سایت‌های ناشناس:** به‌دلایل امنیتی و جلوگیری از تداخل، PersianFlow روی سایت‌های خارج از لیست بالا به‌صورت پیش‌فرض غیرفعال است. کاربر می‌تواند هر دامنه جدیدی را به‌صورت مستقل از Popup یا بخش Options فعال کند.

---

## خروجی‌های آماده نصب (لینک دانلود مستقیم در GitHub)

> برای جلوگیری از خطای روتر داخلی گیت‌هاب روی فایل‌های باینری، لینک‌های زیر مستقیماً به آدرس `raw.githubusercontent.com` اشاره می‌کنند تا با یک کلیک دانلود شوند.

| فایل خروجی | مرورگر / کاربرد | حجم | لینک دانلود مستقیم | هش `SHA-256` |
|---|---|---:|---|---|
| `persianflow-chrome.zip` | Chrome · Edge · Brave (`service_worker`) | 437.4 KB | [دانلود Chrome ZIP](https://raw.githubusercontent.com/ghasemonline/PersianFlow/main/public/downloads/persianflow-chrome.zip) | `0fb528c09387…024d1` |
| `persianflow-firefox.xpi` | Mozilla Firefox (`background.scripts` · امضانشده) | 437.5 KB | [دانلود Firefox XPI](https://raw.githubusercontent.com/ghasemonline/PersianFlow/main/public/downloads/persianflow-firefox.xpi) | `853afc83d726…bde4e` |
| `persianflow-firefox.zip` | Mozilla Firefox (آپلود و امضا در AMO) | 437.5 KB | [دانلود Firefox ZIP](https://raw.githubusercontent.com/ghasemonline/PersianFlow/main/public/downloads/persianflow-firefox.zip) | `853afc83d726…bde4e` |
| `persianflow-source.zip` | سورس‌کد کامل، تست‌ها و مستندات | 472.4 KB | [دانلود سورس کامل](https://raw.githubusercontent.com/ghasemonline/PersianFlow/main/public/downloads/persianflow-source.zip) | `f1d2a264fe82…e8e45` |
| `artifacts-manifest.json` | هش و حجم دقیق همه بسته‌ها | — | [مشاهده مانیفست](https://raw.githubusercontent.com/ghasemonline/PersianFlow/main/public/downloads/artifacts-manifest.json) | — |
| `browser-test-report.json` | گزارش JSON تست‌های واحد، jsdom و Chromium | — | [دانلود گزارش تست](https://raw.githubusercontent.com/ghasemonline/PersianFlow/main/public/downloads/browser-test-report.json) | — |

> **نکته:** تمام بسته‌ها توسط اسکریپت `scripts/package.js` با ماژول داخلی `zlib` خود Node.js ساخته می‌شوند و برای بسته‌بندی نیازی به `jszip` یا ابزار خارجی ندارند.

---

## راهنمای نصب در Google Chrome و مرورگرهای Chromium

1. فایل `persianflow-chrome.zip` را در یک پوشه دائمی (مثلاً `C:\Extensions\PersianFlow`) استخراج (Extract) کنید.
2. در نوار آدرس مرورگر وارد صفحه مدیریت افزونه‌ها شوید:
   - Chrome: `chrome://extensions`
   - Edge: `edge://extensions`
   - Brave: `brave://extensions`
3. کلید **Developer mode** (حالت برنامه‌نویس) را فعال کنید.
4. روی **Load unpacked** کلیک کنید و پوشه‌ای را انتخاب کنید که فایل `manifest.json` مستقیماً داخل آن قرار دارد.
5. تب‌های باز سایت‌های AI (مثل `chat.deepseek.com`، `chatgpt.com` یا `aistudio.google.com`) را یک‌بار رفرش کنید.

> **به‌روزرسانی نسخه جدید:** پس از جایگزینی فایل‌های پوشه استخراج‌شده، در صفحه `chrome://extensions` دکمه **Reload** افزونه PersianFlow را بزنید و تب‌های AI را رفرش کنید.

---

## راهنمای نصب و امضا در Mozilla Firefox

> **نکته مهم درباره XPI امضانشده:** نسخه‌های عادی (**Firefox Release**) افزونه‌های `.xpi` امضانشده را به‌صورت دائمی نصب نمی‌کنند و پس از بستن مرورگر، افزونه‌های موقت حذف می‌شوند. برای نصب دائمی، بسته باید از طریق **Mozilla Add-ons (AMO)** امضا شود.

### روش ۱: نصب موقت (برای تست سریع)
1. آدرس `about:debugging#/runtime/this-firefox` را باز کنید.
2. روی **Load Temporary Add-on...** کلیک کنید.
3. فایل `persianflow-firefox.zip` یا `persianflow-firefox.xpi` (یا `manifest.json` از پوشه `dist/firefox/unpacked`) را انتخاب کنید.

### روش ۲: امضای رسمی در AMO برای نصب دائمی
```bash
npx web-ext sign --source-dir dist/firefox/unpacked --channel=unlisted
```
*(نیازمند API Key و API Secret از حساب توسعه‌دهنده در `addons.mozilla.org`)*

---

## تنظیمات Popup و Options

### پنل سریع (Popup)
- کلید فعال/غیرفعال‌سازی کلی افزونه.
- نمایش نام و دامنه سایت فعال (بر پایه مجوز `activeTab` و پشتیبان `PF_PING`).
- دکمه فعال/غیرفعال‌سازی مستقل برای سایت جاری.
- کلیدهای سریع: **راست‌به‌چپ هوشمند (RTL)**، **اعمال فونت فارسی** و **اصلاح کادر ورودی**.
- انتخاب فونت (`Vazirmatn`، `Vazirmatn FD`، `Sahel`، `Shabnam`، `Tahoma`، `Arial`، `System Default`، `Custom Local Font`).
- انتخاب حالت جهت‌دهی (`هوشمند Auto`، `RTL`، `LTR`، `پیش‌فرض سایت`).
- اسلایدر زنده **اندازه فونت** (`12px` تا `22px`) و **فاصله خطوط** (`1.3` تا `2.4`) با پیش‌نمایش لحظه‌ای روی تب فعال.
- دکمه ورود به صفحه **تنظیمات پیشرفته (Options)**.

### صفحه تنظیمات پیشرفته (`options/options.html`)
شامل ۸ بخش مستقل:
1. **General:** کلیدهای سراسری افزونه، اصلاح پاسخ‌ها و اصلاح کادر ورودی.
2. **Typography:** فونت پیش‌فرض، وزن، اندازه، فاصله خطوط و فاصله حروف.
3. **Direction:** حالت جهت‌دهی و آستانه نسبت حروف فارسی (`rtlThreshold`).
4. **Websites:** مدیریت مستقل هر سایت (فعال/غیرفعال، فونت اختصاصی، جهت اختصاصی و بازنشانی همان سایت).
5. **Exceptions:** تعریف سلکتورهای CSS سفارشی برای مستثنا کردن بخش‌های دلخواه.
6. **Custom Fonts:** ثبت نام فونت محلی نصب‌شده روی سیستم‌عامل کاربر.
7. **Backup & Restore:** خروجی JSON، بازیابی JSON و بازنشانی کامل به پیش‌فرض.
8. **About:** نسخه افزونه، بیانیه حریم خصوصی و اطلاعات مجوز فونت‌ها.

---

## معماری پروژه و تفاوت Manifest V3

PersianFlow از معماری سه‌لایه **Shared Core + Browser Adapters + Site Adapters** استفاده می‌کند:

1. **Shared Core (`src/core/`):** یک سورس‌کد مشترک و مستقل از مرورگر برای تشخیص زبان و جهت، مدیریت فونت، استایل، اعتبارسنجی/Migration تنظیمات (`schemaVersion: 1`) و نگاشت سایت‌ها.
2. **Browser Adapters (`src/browser/`):**
   - `browser-api.js`: یکسان‌سازی کامل `chrome.*` (Callback/Promise) و `browser.*` (Promise).
   - **Chrome (`manifests/chrome.json`):** استفاده از `background.service_worker` و مجوزهای حداقلی `["storage", "activeTab"]` همراه با `host_permissions` هدفمند فقط روی دامنه‌های AI پشتیبانی‌شده.
   - **Firefox (`manifests/firefox.json`):** استفاده از Event Page (`background.scripts` بدون `service_worker`) و تنظیم `browser_specific_settings.gecko` با شناسه `persianflow@persianflow.local` و `data_collection_permissions.required: ["none"]`.
3. **Site Adapters (`src/adapters/`):** هر سایت تنها سلکتورهای DOM اختصاصی خود را تعریف می‌کند و منطق اصلی تشخیص زبان در آن تکرار نمی‌شود.
4. **Content Pipeline (`src/content/`):** هماهنگی `content.js`، `element-processor.js`، `input-handler.js`، `dom-observer.js` و `content.css`.

---

## ساختار پوشه‌ها

```text
persianflow/
├── manifests/
│   ├── chrome.json                # Manifest V3 اختصاصی Chrome (Service Worker)
│   └── firefox.json               # Manifest V3 اختصاصی Firefox (Event Page)
├── src/
│   ├── core/
│   │   ├── language-detector.js   # تشخیص فارسی/عربی/انگلیسی/ترکیبی/اعداد/URL/ایمیل/کد/فرمول
│   │   ├── direction-engine.js    # موتور تصمیم‌گیری جهت و حفاظت از کد/ریاضی
│   │   ├── font-engine.js         # تولید @font-face و نگاشت font-family
│   │   ├── style-manager.js       # مدیریت متغیرهای CSS و پاک‌سازی کامل
│   │   ├── settings-manager.js    # اعتبارسنجی، Migration، Import/Export و تنظیمات هر سایت
│   │   └── site-manager.js        # رجیستری دامنه‌ها و انتخاب Adapter
│   ├── browser/
│   │   ├── browser-api.js         # لایه مشترک chrome.* / browser.*
│   │   ├── chrome/background.js   # Service Worker کروم
│   │   └── firefox/background.js  # Event Page فایرفاکس
│   ├── adapters/
│   │   ├── base-adapter.js
│   │   ├── chatgpt.js
│   │   ├── google-ai-studio.js
│   │   ├── deepseek.js
│   │   ├── gemini.js
│   │   ├── claude.js
│   │   ├── copilot.js
│   │   ├── perplexity.js
│   │   ├── grok.js
│   │   └── generic.js
│   ├── content/
│   │   ├── content.js             # هماهنگ‌کننده اصلی و مدیریت PF_APPLY_SETTINGS / PF_RESCAN / PF_PING
│   │   ├── element-processor.js   # کش WeakMap، قفل Streaming و بازگردانی کامل DOM
│   │   ├── input-handler.js       # شنودگر delegated، IME، Shadow DOM و حفظ Caret/Undo
│   │   ├── dom-observer.js        # MutationObserver دسته‌ای با ردیابی تغییر Route در SPA
│   │   └── content.css            # استایل‌های منطقی RTL/LTR و حفاظت از کد/ریاضی/آیکون
│   ├── popup/                     # رابط کاربری Popup (HTML/CSS/JS)
│   ├── options/                   # صفحه تنظیمات پیشرفته (HTML/CSS/JS)
│   └── assets/
│       ├── icons/                 # آیکون‌های PNG (16/32/48/128) و SVG
│       └── fonts/                 # فایل‌های WOFF2 فونت Vazirmatn و Vazirmatn FD + OFL-Vazirmatn.txt
├── scripts/
│   ├── generate-icons.js          # تولید آیکون‌های PNG با zlib خالص
│   ├── build.js                   # ساخت dist/chrome/unpacked و dist/firefox/unpacked
│   ├── validate.js                # بررسی Manifest V3، مجوزها، فونت‌ها و ممیزی امنیتی
│   └── package.js                 # تولید ZIP/XPI بدون وابستگی خارجی (Node.js zlib)
├── tests/
│   ├── unit/direction-engine.test.js
│   ├── integration/dom-integration.test.js
│   ├── browser/run-browser-tests.mjs
│   └── fixtures/ai-chat-fixtures.html
├── docs/
│   ├── architecture.md
│   ├── installation.md
│   ├── development.md
│   └── troubleshooting.md
├── dist/                          # خروجی‌های نهایی Build و بسته‌ها
├── package.json
├── LICENSE
└── README.md
```

---

## ساخت، اعتبارسنجی و بسته‌بندی از سورس

### پیش‌نیازها
- **Node.js نسخه 18 یا بالاتر** (آزمایش‌شده روی Node.js 22 و سازگار با Node.js 24).
- برای `build`، `validate`، `package`، `icons` و `test:unit` **هیچ وابستگی خارجی لازم نیست** (حتی بدون `npm install`).
- تنها برای اجرای `npm run test:integration` (مبتنی بر `jsdom`) یک‌بار `npm install` را داخل پوشه `persianflow` اجرا کنید.

### دستورات

```bash
cd persianflow

# تولید آیکون‌های PNG
npm run icons

# ساخت خروجی بازشده (Unpacked)
npm run build:chrome
npm run build:firefox
npm run build:all

# اعتبارسنجی Manifest V3، فونت‌ها و قوانین امنیتی (بدون eval/fetch/cookie)
npm run validate

# تولید بسته‌های فشرده (بدون نیاز به jszip یا npm install)
npm run package:chrome
npm run package:firefox
npm run package:all

# اجرای تست‌ها
npm run test:unit
npm install && npm run test:integration
npm run test:browser
```

---

## گزارش تست و راستی‌آزمایی

آخرین خروجی اجراشده از `scripts/validate.js` و `tests/browser/run-browser-tests.mjs` روی نسخه `1.0.0`:

| مجموعه تست | محیط اجرا | موفق | ناموفق |
|---|---|---:|---:|
| **Unit Tests** (`tests/unit/direction-engine.test.js`) | Node.js Test Runner | 14 | 0 |
| **Integration Tests** (`tests/integration/dom-integration.test.js`) | jsdom (شامل Dynamic Input، Nested ProseMirror و Open Shadow DOM) | 5 | 0 |
| **Chromium واقعی** (CDP Headless Shell) | `HeadlessChrome/155.0.8059.12` | 14 | 0 |
| **Firefox MV3 & Package** | بررسی ساختار Manifest V3، نبود `service_worker`، شناسه gecko و بسته‌های ZIP/XPI | 4 | 0 |

### موارد تأییدشده در Chromium واقعی
- بارگذاری واقعی فایل‌های محلی **Vazirmatn** در `document.fonts`.
- راست‌چین شدن متن فارسی خالص و ترکیبی (مثلاً جمله دارای `npm install` و شماره نسخه `v2.4.1`).
- چپ‌چین ماندن پاراگراف‌های انگلیسی خالص، URLها و ایمیل‌ها.
- راست‌چین شدن جداول و لیست‌های فارسی و حفظ ترتیب اعداد فارسی و انگلیسی.
- ایزوله و LTR ماندن بلوک‌های کد (`pre`/`code`) و فرمول‌های ریاضی (`.katex`).
- تشخیص زنده جهت فارسی و انگلیسی در کادر ورودی بدون تغییر مقدار واقعی.
- پایداری جهت در زمان تولید تدریجی پاسخ (**Streaming**).
- تغییر فونت به `Vazirmatn FD` و غلبه اندازه فونت انتخابی (`20px`) بر استایل سایت (`14px`).
- پاک‌سازی کامل صفت‌های `data-pf-*` و بازگشت دقیق اندازه فونت و جهت سایت هنگام خاموش کردن افزونه.

### محدودیت‌های شفاف
- باینری اجرایی **Mozilla Firefox** در کانتینر تولید گزارش نصب نبود؛ بنابراین تست زنده رندر در فایرفاکس ادعا نشده و فقط ساختار Manifest V3، نبود `service_worker` و اعتبار بسته‌های ZIP/XPI تأیید شده‌اند.
- سایت‌های `chatgpt.com`، `aistudio.google.com` و `chat.deepseek.com` نیازمند حساب کاربری لاگین‌شده هستند؛ تست‌های خودکار روی Fixture مطابق ساختار DOM واقعی انجام شده‌اند.
- فایل `persianflow-firefox.xpi` امضانشده است و برای نصب دائمی در Firefox Release نیازمند امضا در AMO است.

---

## امنیت و حریم خصوصی

- **پردازش ۱۰۰٪ محلی:** تمام تشخیص‌های زبان، جهت‌دهی و تایپوگرافی داخل مرورگر کاربر انجام می‌شوند.
- **صفر درخواست شبکه:** اسکریپت `validate.js` وجود `fetch(`، `XMLHttpRequest`، `eval(`، `new Function(` و `document.cookie` را در کل خروجی build ممنوع می‌کند.
- **مجوزهای حداقلی:** تنها `storage` (برای ذخیره تنظیمات محلی)، `activeTab` (برای خواندن نام دامنه تب فعال در Popup) و `host_permissions` محدود به دامنه‌های AI تحت پشتیبانی درخواست می‌شوند.
- **بدون Telemetry و Remote Code:** هیچ کد خارجی، آنالیتیکس یا فونت اینترنتی در افزونه وجود ندارد.

---

## مجوز فونت‌ها

فونت‌های **Vazirmatn** و **Vazirmatn FD** بسته‌بندی‌شده در `src/assets/fonts/` تحت مجوز **SIL Open Font License, Version 1.1** عرضه شده‌اند (متن کامل مجوز در فایل `src/assets/fonts/OFL-Vazirmatn.txt` قرار دارد). فونت‌های `Sahel` و `Shabnam` به دلیل همراه نبودن فایل و مجوز اختصاصی در بسته قرار داده نشده‌اند و در صورت نصب روی سیستم کاربر قابل انتخاب هستند.

---

## افزودن Site Adapter جدید

1. یک فایل در `src/adapters/<site>.js` بسازید و از `PF.createAdapter({ id, name, tier, hosts, userMessages, aiMessages, inputs, exclude })` استفاده کنید.
2. فایل جدید را به آرایه `content_scripts[0].js` و دامنه را به `matches`، `host_permissions` و `web_accessible_resources` در هر دو فایل `manifests/chrome.json` و `manifests/firefox.json` اضافه کنید.
3. دامنه را به `DEFAULT_SITES` در `src/core/settings-manager.js` و `SUPPORTED_SITES` در `src/core/site-manager.js` اضافه کنید.
4. دستورات `npm run build:all && npm run validate && npm run package:all && npm run test` را اجرا کنید.

---

## عیب‌یابی و نکات مهم

- **Popup می‌نویسد «خارج از دامنه وب»:** مطمئن شوید نسخه جدید حاوی مجوز `activeTab` بارگذاری شده، در `chrome://extensions` دکمه Reload زده شده و صفحه سایت (مثل `chat.deepseek.com`) رفرش شده است. صفحات داخلی مرورگر (`chrome://`، `about:`، Chrome Web Store) اجازه اجرای افزونه نمی‌دهند.
- **اندازه فونت یا دکمه غیرفعال کردن بلافاصله عمل نمی‌کند:** اگر تب سایت قبل از Reload کردن افزونه باز بوده، ارتباط `content script` قطع شده است؛ یک‌بار تب را رفرش کنید.
- **افزونه روی یک سایت ناشناس فعال نیست:** به‌صورت عمدی و محافظه‌کارانه، سایت‌های خارج از لیست پیش‌فرض خاموش هستند. از Popup دکمه «فعال در این سایت» را بزنید.
- **در Firefox بعد از بستن مرورگر افزونه حذف می‌شود:** این رفتار پیش‌فرض Firefox Release برای افزونه‌های امضانشده با `Load Temporary Add-on` است؛ برای نصب دائمی از `web-ext sign` و AMO استفاده کنید.

---

## مستندات تکمیلی

- [معماری پروژه (`docs/architecture.md`)](docs/architecture.md)
- [راهنمای نصب و امضای AMO (`docs/installation.md`)](docs/installation.md)
- [راهنمای توسعه Adapter جدید (`docs/development.md`)](docs/development.md)
- [راهنمای عیب‌یابی (`docs/troubleshooting.md`)](docs/troubleshooting.md)

</div>

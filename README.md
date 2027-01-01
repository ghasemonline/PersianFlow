<div dir="rtl" align="right">

# PersianFlow — بهبوددهنده نمایش فارسی در ابزارهای هوش مصنوعی

**نسخه:** `1.0.0` · **استاندارد:** WebExtensions / Manifest V3 · **مرورگرها:** Google Chrome (Edge / Brave) و Mozilla Firefox

افزونه **PersianFlow** مشکلات راست‌به‌چپ (RTL/BiDi)، فونت **Vazirmatn** و **Vazirmatn FD**، کادر تایپ و نمایش صحیح متن‌های ترکیبی فارسی/انگلیسی را در **ChatGPT**، **Google AI Studio**، **DeepSeek**، **Gemini**، **Claude**، **Copilot**، **Perplexity** و **Grok** به‌صورت کاملاً محلی برطرف می‌کند — بدون دستکاری بلوک‌های کد و فرمول‌های ریاضی.

---

## دانلود مستقیم (GitHub)

> روی لینک‌های زیر کلیک کنید تا فایل بدون خطای صفحه‌خوان گیت‌هاب مستقیماً دانلود شود (از مسیر `raw.githubusercontent.com`).

| بسته | مرورگر / کاربرد | حجم | لینک دانلود مستقیم | هش `SHA-256` |
|---|---|---:|---|---|
| `persianflow-chrome.zip` | **Google Chrome · Edge · Brave** (MV3 Service Worker) | 437.4 KB | [دانلود مستقیم Chrome ZIP](https://raw.githubusercontent.com/ghasemonline/PersianFlow/main/public/downloads/persianflow-chrome.zip) | `0fb528c09387…024d1` |
| `persianflow-firefox.xpi` | **Mozilla Firefox** (MV3 Event Page · امضانشده) | 437.5 KB | [دانلود مستقیم Firefox XPI](https://raw.githubusercontent.com/ghasemonline/PersianFlow/main/public/downloads/persianflow-firefox.xpi) | `853afc83d726…bde4e` |
| `persianflow-firefox.zip` | **Mozilla Firefox** (مناسب آپلود و امضا در AMO) | 437.5 KB | [دانلود مستقیم Firefox ZIP](https://raw.githubusercontent.com/ghasemonline/PersianFlow/main/public/downloads/persianflow-firefox.zip) | `853afc83d726…bde4e` |
| `persianflow-source.zip` | **سورس کامل پروژه افزونه** | 472.4 KB | [دانلود مستقیم سورس کامل](https://raw.githubusercontent.com/ghasemonline/PersianFlow/main/public/downloads/persianflow-source.zip) | `f1d2a264fe82…e8e45` |
| `browser-test-report.json` | **گزارش JSON تست‌های واقعی** | — | [دانلود گزارش تست](https://raw.githubusercontent.com/ghasemonline/PersianFlow/main/public/downloads/browser-test-report.json) | — |

---

## راهنمای نصب مختصر

### Google Chrome (و Microsoft Edge / Brave)
1. فایل **[persianflow-chrome.zip](https://raw.githubusercontent.com/ghasemonline/PersianFlow/main/public/downloads/persianflow-chrome.zip)** را دانلود و در یک پوشه دائمی استخراج (Extract) کنید.
2. وارد `chrome://extensions` شوید (در Edge: `edge://extensions` و در Brave: `brave://extensions`).
3. گزینه **Developer mode** را فعال کنید.
4. روی **Load unpacked** کلیک کرده و پوشه‌ای را که فایل `manifest.json` مستقیماً داخل آن قرار دارد انتخاب کنید.
5. تب سایت‌های AI (مثل `chat.deepseek.com`، `chatgpt.com` یا `aistudio.google.com`) را رفرش کنید.

### Mozilla Firefox
1. فایل **[persianflow-firefox.xpi](https://raw.githubusercontent.com/ghasemonline/PersianFlow/main/public/downloads/persianflow-firefox.xpi)** یا **[persianflow-firefox.zip](https://raw.githubusercontent.com/ghasemonline/PersianFlow/main/public/downloads/persianflow-firefox.zip)** را دانلود کنید.
2. آدرس `about:debugging#/runtime/this-firefox` را باز کرده و روی **Load Temporary Add-on…** کلیک کنید.
3. فایل دانلودشده را انتخاب کنید.

> **نکته مهم:** Firefox Release فایل‌های `.xpi` امضانشده را فقط به‌صورت موقت بارگذاری می‌کند (پس از بستن مرورگر حذف می‌شوند). برای نصب دائمی باید بسته از طریق **Mozilla Add-ons (AMO)** امضا شود:
> ```bash
> npx web-ext sign --source-dir persianflow/dist/firefox/unpacked --channel=unlisted
> ```

---

## ویژگی‌های اصلی
- راست‌به‌چپ هوشمند بر اساس زبان واقعی هر پاراگراف (فارسی، عربی، انگلیسی، ترکیبی).
- فونت‌های بسته‌بندی‌شده و دارای مجوز **Vazirmatn** و **Vazirmatn FD** (SIL OFL 1.1) با تنظیم زنده اندازه فونت، وزن و فاصله خطوط.
- فعال در کادرهای تایپ داینامیک (`textarea`، `contenteditable`، ProseMirror و **open Shadow DOM** در AI Studio).
- حفاظت کامل (`LTR isolated`) از بلوک‌های کد، Inline Code، URL، ایمیل و فرمول‌های KaTeX/MathJax/LaTeX.
- پردازش ۱۰۰٪ محلی و بدون ارسال هیچ داده‌ای به سرور خارجی (فقط مجوز `storage` و `activeTab`).

---

## ساختار مخزن و مستندات کامل
- **[persianflow/README.md](./persianflow/README.md)** — مستندات کامل معماری، تنظیمات Popup/Options، ساخت و بسته‌بندی، افزودن Adapter و عیب‌یابی.
- `persianflow/` — سورس‌کد مشترک افزونه (Core، Browser Adapters، Site Adapters، Popup، Options، Fonts، Tests).
- `public/downloads/` — فایل‌های آماده دانلود و گزارش تست برای گیت‌هاب و پنل وب.
- `src/` — پنل وب تعاملی React + Vite + Tailwind CSS برای تست زنده (Sandbox) و مشاهده گزارش تست.

## دستورات ساخت از سورس (بدون نیاز به `jszip`)
```bash
cd persianflow
npm run build:all
npm run validate
npm run package:all     # خروجی با ماژول داخلی zlib خود Node.js
npm run test:unit
```
*(برای اجرای تست‌های یکپارچگی `jsdom`، یک‌بار `npm install` را داخل `persianflow` اجرا کنید.)*

## خلاصه آخرین تست‌های اجراشده
- **Unit Tests (Node.js):** ۱۴ موفق / ۰ ناموفق
- **Integration Tests (jsdom + Shadow DOM):** ۵ موفق / ۰ ناموفق
- **Chromium واقعی (CDP Headless):** ۱۴ موفق / ۰ ناموفق
- **Firefox MV3 & Package:** ۴ موفق / ۰ ناموفق *(باینری Firefox در محیط تولید گزارش نصب نبود و صرفاً ساختار Manifest V3 و بسته‌های ZIP/XPI اعتبارسنجی شده‌اند).*

</div>

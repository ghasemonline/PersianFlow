<div dir="rtl" align="right">

# PersianFlow — بهبوددهنده نمایش فارسی در ابزارهای هوش مصنوعی

این مخزن شامل **افزونه واقعی و قابل نصب PersianFlow (نسخه 1.0.0)** برای مرورگرهای **Google Chrome** (و Edge/Brave) و **Mozilla Firefox** (استاندارد Manifest V3) به همراه **پنل تحت وب** جهت دانلود بسته‌ها، تست زنده تعاملی و مشاهده گزارش واقعی تست مرورگرها است.

## مسیرهای مهم پروژه

- `persianflow/` — سورس‌کد کامل افزونه، مانیفست‌های اختصاصی Chrome و Firefox، فونت‌های محلی Vazirmatn/Vazirmatn FD (مجوز OFL 1.1)، تست‌ها، اسکریپت‌های Build و مستندات ([مشاهده README کامل افزونه](persianflow/README.md)).
- `public/downloads/` — بسته‌های آماده دانلود:
  - `persianflow-chrome.zip` (بسته قابل نصب برای Chrome / Edge / Brave)
  - `persianflow-firefox.zip` (بسته فشرده مناسب آپلود و امضا در AMO)
  - `persianflow-firefox.xpi` (بسته XPI امضانشده برای تست موقت در Firefox یا امضا در AMO)
  - `persianflow-source.zip` (سورس کامل پروژه افزونه)
  - `artifacts-manifest.json` (اندازه بایت‌ها و هش SHA-256 بسته‌ها)
  - `browser-test-report.json` (گزارش JSON تست‌های واقعی واحد، jsdom و Chromium Headless)
- `src/` — اپلیکیشن React + Vite + Tailwind CSS برای دانلود بسته‌ها، محیط تست زنده (Sandbox)، نمایش گزارش تست و راهنمای نصب.

## دستورات سریع ساخت و بسته‌بندی افزونه

```bash
cd persianflow
npm run build:all
npm run validate
npm run package:all     # بدون نیاز به jszip یا وابستگی خارجی
npm run test:unit
```

*(برای اجرای تست‌های یکپارچگی مبتنی بر `jsdom`، یک‌بار `npm install` را در پوشه `persianflow` اجرا کنید.)*

## نصب سریع
- **Chrome / Edge / Brave:** فایل `persianflow-chrome.zip` را استخراج کرده و از `chrome://extensions` با فعال کردن Developer mode و **Load unpacked** بارگذاری کنید.
- **Firefox:** از `about:debugging#/runtime/this-firefox` با **Load Temporary Add-on...** فایل `persianflow-firefox.xpi` یا `persianflow-firefox.zip` را انتخاب کنید. برای نصب دائمی در Firefox Release امضای AMO لازم است (`npx web-ext sign --source-dir dist/firefox/unpacked --channel=unlisted`).

## خلاصه آخرین تست‌های اجراشده
- **Unit Tests (Node.js):** ۱۴ موفق / ۰ ناموفق
- **Integration Tests (jsdom + Shadow DOM):** ۵ موفق / ۰ ناموفق
- **Chromium واقعی (CDP Headless):** ۱۴ موفق / ۰ ناموفق
- **Firefox MV3 & Package:** ۴ موفق / ۰ ناموفق (باینری Firefox در محیط تولید گزارش نصب نبود و صرفاً Manifest V3 و بسته‌های ZIP/XPI اعتبارسنجی شده‌اند).

</div>

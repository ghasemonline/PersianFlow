# راهنمای نصب PersianFlow

## نصب در Google Chrome (و Edge / Brave)
1. فایل `persianflow-chrome.zip` را استخراج (Extract) کنید.
2. آدرس `chrome://extensions` را در مرورگر باز کنید (در Edge: `edge://extensions` و در Brave: `brave://extensions`).
3. گزینه **Developer mode** در گوشه بالا را فعال کنید.
4. روی **Load unpacked** کلیک کرده و پوشه استخراج‌شده (حاوی `manifest.json`) را انتخاب کنید.

## نصب در Mozilla Firefox
> **نکته مهم درباره XPI امضانشده:** نسخه‌های عادی (Release) فایرفاکس افزونه‌های `.xpi` امضانشده را به‌صورت دائمی نصب نمی‌کنند. برای استفاده دائمی در Firefox Release باید بسته از طریق **Mozilla Add-ons (AMO)** امضا شود.

### روش اول: نصب موقت (برای تست در همه نسخه‌های Firefox)
1. آدرس `about:debugging#/runtime/this-firefox` را باز کنید.
2. روی **Load Temporary Add-on...** کلیک کنید.
3. فایل `persianflow-firefox.zip` یا `persianflow-firefox.xpi` (یا `manifest.json` از پوشه استخراج‌شده) را انتخاب کنید.

### روش دوم: امضای بسته در AMO برای نصب دائمی
```bash
npx web-ext sign --source-dir dist/firefox/unpacked --channel=unlisted
```
(نیازمند کلید API حساب توسعه‌دهنده AMO)

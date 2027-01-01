# PersianFlow v1.0.0

افزونه چندمرورگری (Google Chrome و Mozilla Firefox — Manifest V3) برای اصلاح هوشمند راست‌به‌چپ (RTL/BiDi)، اعمال فونت استاندارد Vazirmatn، بهبود کادر ورودی و حفظ کامل بلوک‌های کد و فرمول‌های ریاضی در محیط ابزارهای هوش مصنوعی.

## وب‌سایت‌های تحت پشتیبانی
- **MVP:** `chatgpt.com` · `aistudio.google.com` · `chat.deepseek.com`
- **گسترش‌یافته:** `gemini.google.com` · `claude.ai` · `copilot.microsoft.com` · `perplexity.ai` · `grok.com`
- **عمومی (محافظه‌کارانه):** برای سایت‌های ناشناس به‌صورت پیش‌فرض غیرفعال است و کاربر می‌تواند با یک کلیک از داخل Popup یا بخش Options فعالش کند.

## دستورات اجرا
```bash
npm run build:chrome
npm run build:firefox
npm run build:all
npm run validate
npm run package:chrome
npm run package:firefox
npm run package:all
npm run test
```

## خروجی‌های تولیدشده
- `dist/chrome/persianflow-chrome.zip` — بسته قابل نصب برای Chrome / Edge / Brave
- `dist/firefox/persianflow-firefox.zip` — بسته فشرده مناسب آپلود در AMO
- `dist/firefox/persianflow-firefox.xpi` — بسته XPI امضانشده برای تست موقت در Firefox یا امضا با AMO

## حریم خصوصی
تمام پردازش‌های متنی به‌صورت کامل روی دستگاه کاربر انجام می‌شوند. هیچ درخواستی به سرور خارجی ارسال نمی‌شود و تنها مجوز `storage` درخواست شده است.

## مستندات تکمیلی
- [معماری پروژه](docs/architecture.md)
- [راهنمای نصب در Chrome و Firefox](docs/installation.md)
- [راهنمای توسعه Adapter جدید](docs/development.md)
- [عیب‌یابی](docs/troubleshooting.md)

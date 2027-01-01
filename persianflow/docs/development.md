# راهنمای توسعه و افزودن Site Adapter جدید

برای پشتیبانی از یک وب‌سایت AI جدید:

1. یک فایل در `src/adapters/<site>.js` بسازید و از `PF.createAdapter({...})` استفاده کنید.
2. تنها سلکتورهای `userMessages`، `aiMessages`، `inputs` و `exclude` را مشخص کنید.
3. نام فایل را به آرایه `content_scripts[0].js` در `manifests/chrome.json` و `manifests/firefox.json` و دامنه را به `matches` و `web_accessible_resources` اضافه کنید.
4. سایت را به `DEFAULT_SITES` در `src/core/settings-manager.js` و `SUPPORTED_SITES` در `src/core/site-manager.js` بیفزایید.
5. دستورات `npm run build:all && npm run validate && npm run test` را اجرا کنید.

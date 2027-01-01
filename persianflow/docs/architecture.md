# معماری PersianFlow

PersianFlow از معماری سه‌لایه **Shared Core + Browser Adapters + Site Adapters** استفاده می‌کند.

## 1. Shared Core (`src/core/`)
- `language-detector.js`: شمارش محلی حروف فارسی/عربی/لاتین، اعداد فارسی/انگلیسی، URL، ایمیل، دستور ترمینال، نسخه نرم‌افزار و فرمول بدون تغییر متن.
- `direction-engine.js`: تصمیم‌گیری هوشمند جهت (`rtl` / `ltr` / `auto`) با حفاظت کامل از `pre`، `code`، `kbd`، `samp`، `svg`، `math`، `.katex`، `.MathJax` و ویرایشگرهای کد.
- `font-engine.js`: تولید `@font-face` برای فونت‌های دارای مجوز OFL بسته‌بندی‌شده (`Vazirmatn` و `Vazirmatn FD`) در ۴ وزن ۴۰۰ تا ۷۰۰.
- `style-manager.js`: تزریق امن متغیرهای CSS و پاک‌سازی کامل هنگام خاموش شدن افزونه.
- `settings-manager.js`: اعتبارسنجی، Migration با `schemaVersion`، تنظیمات مستقل هر سایت و Import/Export JSON.
- `site-manager.js`: نگاشت دامنه به Adapter اختصاصی با fallback محافظه‌کارانه `generic`.

## 2. Browser Adapters (`src/browser/`)
- `browser-api.js`: یکسان‌سازی `chrome.*` و `browser.*` در ذخیره‌سازی، پیام‌رسانی و Tab API.
- `chrome/background.js`: Service Worker اختصاصی Manifest V3 کروم.
- `firefox/background.js`: Event Page اختصاصی Manifest V3 فایرفاکس (`background.scripts` بدون `service_worker`).

## 3. Site Adapters (`src/adapters/`)
هر Adapter تنها سلکتورهای پیام کاربر، پاسخ AI، کادر ورودی و عناصر مستثنای همان سایت را تعریف می‌کند و منطق تشخیص متن را تکرار نمی‌کند.

## 4. Content Pipeline (`src/content/`)
- `element-processor.js`: ذخیره وضعیت قبلی در `data-pf-orig-dir`، کش WeakMap برای جلوگیری از Flicker در Streaming و بازیابی کامل هنگام خاموش کردن افزونه.
- `input-handler.js`: شنود غیرمخرب `input`، `paste` و `focus` روی `textarea`، `input` و `contenteditable` بدون تغییر مقدار واقعی، Caret یا Undo/Redo.
- `dom-observer.js`: MutationObserver بهینه‌سازی‌شده با صف دسته‌ای (`Set`)، debounce و تشخیص تغییر Route در SPA.

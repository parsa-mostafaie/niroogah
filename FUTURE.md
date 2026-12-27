# کارهای آینده | Future work

این فایل تصمیم‌ها و پیشنهادهای باقی‌مانده را برای آینده ثبت می‌کند. انتشار سبک انجام شد؛ بقیه موارد به‌ترتیب اولویت آمده‌اند.

## وضعیت فعلی انتشار

- آدرس سایت: https://parsa-mostafaie.github.io/niroogah/
- انتشار با GitHub Actions انجام می‌شود: `.github/workflows/pages.yml` فقط فایل‌های اجرایی سایت را در `_site` می‌گذارد:
  `index.html`، `style.css`، `font.woff2`، `OFL.txt`، پنج اسکریپت (`physics.js`، `scene.js`، `builder.js`، `swing.js`، `app.js`) و `film/Jargheh-v2.mp4`.
- `Niroogah.html` (نسخهٔ مستقل ۲۷٫۸ مگابایتی با ویدیوی base64)، `film/Jargheh-v1.mp4`، `film/takes/`، `film/gemini/`، `film/voices*.json` و اسکریپت‌های پایتون روی سایت منتشر نمی‌شوند و فقط در مخزن Git هستند.
- اگر فایل اجرایی جدیدی به `index.html` اضافه شد، همان را به مرحلهٔ `Assemble runtime-only site` در ورک‌فلو هم اضافه کنید.
- برای تست محلی همچنان `index.html` را مستقیم باز کنید یا `python build.py` و سپس تست‌ها را اجرا کنید (`AGENTS.md`).

## PhET (بررسی‌شده در دسامبر ۲۰۲۶)

- قرقره: در PhET سیمولاتور قرقره وجود ندارد (فهرست ۲۲۷ پروژه‌ای متادیتا: https://phet.colorado.edu/services/metadata/1.3/simulations?locale=en). نزدیک‌ترین‌ها `Forces and Motion: Basics` و `The Ramp` قدیمی‌اند.
- اهرم: `Balancing Act` (HTML5) وجود دارد: https://phet.colorado.edu/en/simulations/balancing-act

## پیشنهادهای بهبود (اولویت‌دار)

1. **اصطکاک ایستایی/جنبشی جدا**: در `physics.js` الان ضریب ایستایی و جنبشی برابرند (`drive <= drag`). جدا کردنشان و افزودن گزینهٔ جرم طناب در حالت آزاد.
2. **اعتبارسنجی فیزیکی عددی**: تست ماشین اتوود `a = (m2 - m1)g / (m1 + m2 + M)` و پایستاری انرژی در حالت‌های شیب‌دار؛ الان تست‌ها فقط پایستاری و مأموریت‌ها را می‌سنجند.
3. **نمودار زنده**: نمودار سرعت/شتاب و میلهٔ انرژی کنار صحنه + دکمهٔ گام‌به‌گام و کندنمایی برای کلاس.
4. **تب اهرم (اختیاری)**: اگر برای پایهٔ نهم لازم شد، حالت اهرم با گشتاور و تعادل، مشابه Balancing Act.
5. **دسترسی‌پذیری و موبایل**: جابه‌جایی با کیبورد، اهداف لمسی بزرگ‌تر، جلوگیری از اسکرول صفحه هنگام درگ، برچسب‌های ARIA.
6. **اشتراک‌گذاری و خروجی**: ذخیره/بازخوانی چیدمان آزاد در URL hash و خروجی CSV یا تصویر از نتایج.
7. **کاهش حجم مخزن**: حذف یا انتقال به LFS برای `film/Jargheh-v1.mp4` (۱۳٫۷ مگابایت)، `film/takes/`، `film/gemini/` و `voices*.json` (~۲۱ مگابایت). `Niroogah.html` ۲۷٫۸ مگابایت است چون ویدیو را base64 در خود دارد؛ برای سبک‌تر شدن مخزن می‌توان نسخهٔ آفلاین را جدا از ویدیو یا با ویدیوی فشرده‌تر ساخت.
8. **CI تست‌ها**: ورک‌فلوی GitHub Actions برای `test.py`، `tests/checkmeter.py`، `tests/swingtest.py`، `tests/filmtest.py` روی هر push (نیازمند نصب Playwright و Chrome در runner).
9. **PWA**: manifest + service worker برای نصب و کار آفلاین روی گوشی.

## یادداشت‌های فنی

- `Niroogah.html` با `python build.py` از `index.html`، `style.css`، اسکریپت‌ها، `font.woff2`، `OFL.txt` و `film/Jargheh-v2.mp4` ساخته می‌شود و باید بعد از تغییر سورس‌ها بازسازی و کامیت شود.
- تست‌های مرورگری با Playwright و Chrome اجرا می‌شوند و اسکرین‌شات‌ها را در `review/` (نادیده‌گرفته‌شده در Git) می‌نویسند.
- اسکریپت‌های موقت آپلود (`review/_ghpush.py`، `review/_probe.py`، `review/_phet.py` و ...) در پوشهٔ `review/` باقی مانده‌اند؛ چون `review/` در `.gitignore` است وارد Git نمی‌شوند و قابل حذف‌اند.

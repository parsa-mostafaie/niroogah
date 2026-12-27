# کارهای آینده | Future work

این فایل تصمیم‌ها، پیشنهادها و نقشهٔ راه را برای ادامهٔ کار در آینده ثبت می‌کند.

## وضعیت فعلی انتشار

- آدرس سایت: https://parsa-mostafaie.github.io/niroogah/
- انتشار با GitHub Actions انجام می‌شود: `.github/workflows/pages.yml` فقط فایل‌های اجرایی سایت را در `_site` می‌گذارد:
  `index.html`، `style.css`، `font.woff2`، `OFL.txt`، پنج اسکریپت (`physics.js`، `scene.js`، `builder.js`، `swing.js`، `app.js`) و `film/Jargheh-v2.mp4`.
- `Niroogah.html` (نسخهٔ مستقل ۲۷٫۸ مگابایتی با ویدیوی base64)، `film/Jargheh-v1.mp4`، `film/takes/`، `film/gemini/`، `film/voices*.json` و اسکریپت‌های پایتون روی سایت منتشر نمی‌شوند و فقط در مخزن Git هستند.
- اگر فایل اجرایی جدیدی به صفحه‌ها اضافه شد، همان را به مرحلهٔ `Assemble runtime-only site` در ورک‌فلو هم اضافه کنید.
- برای تست محلی همچنان `index.html` را مستقیم باز کنید یا `python build.py` و سپس تست‌ها را اجرا کنید (`AGENTS.md`).

## PhET (بررسی‌شده در دسامبر ۲۰۲۶)

- قرقره: در PhET سیمولاتور قرقره وجود ندارد (فهرست ۲۲۷ پروژه‌ای متادیتا: https://phet.colorado.edu/services/metadata/1.3/simulations?locale=en). نزدیک‌ترین‌ها `Forces and Motion: Basics` و `The Ramp` قدیمی‌اند.
- اهرم: `Balancing Act` (HTML5) وجود دارد: https://phet.colorado.edu/en/simulations/balancing-act

## پیشنهادهای بهبود صفحهٔ قرقره (اولویت‌دار)

1. **اصطکاک ایستایی/جنبشی جدا**: در `physics.js` الان ضریب ایستایی و جنبشی برابرند (`drive <= drag`). جدا کردنشان و افزودن گزینهٔ جرم طناب در حالت آزاد.
2. **اعتبارسنجی فیزیکی عددی**: تست ماشین اتوود `a = (m2 - m1)g / (m1 + m2 + M)` و پایستاری انرژی در حالت‌های شیب‌دار؛ الان تست‌ها فقط پایستاری و مأموریت‌ها را می‌سنجند.
3. **نمودار زنده**: نمودار سرعت/شتاب و میلهٔ انرژی کنار صحنه + دکمهٔ گام‌به‌گام و کندنمایی برای کلاس.
4. **دسترسی‌پذیری و موبایل**: جابه‌جایی با کیبورد، اهداف لمسی بزرگ‌تر، جلوگیری از اسکرول صفحه هنگام درگ، برچسب‌های ARIA.
5. **اشتراک‌گذاری و خروجی**: ذخیره/بازخوانی چیدمان آزاد در URL hash و خروجی CSV یا تصویر از نتایج.
6. **کاهش حجم مخزن**: حذف یا انتقال به LFS برای `film/Jargheh-v1.mp4` (۱۳٫۷ مگابایت)، `film/takes/`، `film/gemini/` و `voices*.json` (~۲۱ مگابایت). `Niroogah.html` ۲۷٫۸ مگابایت است چون ویدیو را base64 در خود دارد؛ برای سبک‌تر شدن مخزن می‌توان نسخهٔ آفلاین را جدا از ویدیو یا با ویدیوی فشرده‌تر ساخت.
7. **CI تست‌ها**: ورک‌فلوی GitHub Actions برای `test.py`، `tests/checkmeter.py`، `tests/swingtest.py`، `tests/filmtest.py` و تست‌های جدید اهرم روی هر push (نیازمند نصب Playwright و Chrome در runner).
8. **PWA**: manifest + service worker برای نصب و کار آفلاین روی گوشی.

## صفحهٔ اهرم‌ها (طراحی پیشنهادی)

هدف: یک صفحهٔ مستقل `lever.html` با همان ساختار و زبان بصری `index.html` (RTL، فونت Vazirmatn، اعداد فارسی، بدون سرور/نصب) که فیزیک واقعی‌تر و قابلیت‌های بیشتری از `Balancing Act` در PhET داشته باشد.

### چرا بهتر و متفاوت از PhET

- **دینامیک واقعی، نه فقط تعادل ایستا**: میله جرم و اینرسی چرخشی دارد؛ `I = m_b(L²/12 + (L/2 − x_f)²) + Σ m_i(x_i − x_f)²` و `Iα = Στ − τ_friction`. میله می‌تواند بچرخد، نوسان کند، با اصطکاک محور میرایی بگیرد و در زاویهٔ حد (زمین/قائم) با اتلاف انرژی متوقف شود.
- **سه کلاس اهرم با مثال واقعی**: کلاس ۱ (الاکلنگ/دیلم)، کلاس ۲ (فرغون/فندق‌شکن)، کلاس ۳ (موچین/انبر/ماهیگیری) با جابه‌جایی آزاد تکیه‌گاه و بار.
- **اصطکاک ایستایی/جنبشی محور و بازده**: ناحیهٔ نگه‌داشت (`|τ_net| ≤ τ_s`) و لغزش (`τ_k`)، محاسبهٔ کار ورودی/خروجی و بازده `η = W_out / W_in`، نمایش انرژی میله.
- **واحدهای واقعی SI و ابزار اندازه‌گیری**: نیوتن‌سنج دیجیتال (نیروی دست)، خط‌کش متری، نقاله (زاویه)، نمایش بردارها و گشتاور هر طرف (`Στ_left`، `Στ_right`)، مزیت مکانیکی `MA = d_effort / d_load`.
- **حالت‌های هدایت‌شده + ساخت آزاد + مأموریت**: مثل صفحهٔ قرقره: حالت آزمایشگاهی با پیش‌تنظیم‌ها، آزمایشگاه ساخت آزاد (کشیدن تکیه‌گاه، بار، نیرو، برگشت/ذخیره/بازیابی) و سه مأموریت:
  1. تعادل میله با جرم مجهول (پیدا کردن جرم با شرط `m₁d₁ = m₂d₂`).
  2. بلند کردن بار با نیروی محدود (انتخاب بازوی محرک و محاسبهٔ `F_effort = F_load · d_load / d_effort`).
  3. بازده و اصطکاک: نیروی لازم واقعی با اصطکاک محور و محاسبهٔ کار و بازده.
- **گزارش آزمایش، تثبیت اعداد، حالت ایده‌آل، کندنمایی و فیلم فارسی**: همان الگوهای `checkmeter`، `freeze`، `ideal` و دیالوگ فیلم قرقره، به‌علاوهٔ داستان فیلم اهرم (پایین‌تر) که در PhET وجود ندارد.
- **آفلاین و مستقل**: نسخهٔ تک‌فایلی `Niroogah-lever.html` با `build.py`، سازگار با موبایل و لمس.

### مدل فیزیکی پیشنهادی (`lever.js`)

- حالت: `θ` (زاویهٔ میله، رادیان؛ صفر = افقی)، `ω`، میله با طول `L` و جرم `m_b`، تکیه‌گاه در `x_f`، بارها `[{m, x}]`، نیروی محرک `F` در `x_e` (عمودی یا با دست/وزنه/موتور)، `g = 9.8`.
- گشتاور حول تکیه‌گاه: `τ = Σ m_i g (x_i − x_f) cosθ + F (x_e − x_f) cosθ` (وزن خود میله در `L/2`).
- اینرسی حول تکیه‌گاه: `I = m_b (L²/12 + (L/2 − x_f)²) + Σ m_i (x_i − x_f)²`.
- معادلهٔ حرکت: `I α = τ − τ_friction · sign(ω)`؛ اگر `ω = 0` و `|τ| ≤ τ_s` ساکن بماند، وگرنه با `τ_k` بلغزد. گام ثابت `1/240 s` (مثل `swing.js`) با انتگرال‌گیر پایدار و توقف در برخورد با حدها همراه با اتلاف انرژی.
- ورودی دست: همان الگوی سروو محدود `swing.js` تا میله در برابر دست مقاومت کند.
- خروجی‌ها: `τ_left`، `τ_right`، `τ_net`، `MA`، `F_effort`، `η`، کار و انرژی؛ همه با اعداد فارسی و واحدهای `N`، `N·m`، `J`، `m`، `°`.
- اعتبارسنجی عددی: تعادل `m₁d₁ = m₂d₂`، مزیت مکانیکی، آستانهٔ اصطکاک ایستایی/لغزش، پایستاری و کار، برخورد با حدها، و صحت هر سه مأموریت.

### ساختار فایل‌ها و اتصال‌ها

- فایل‌های جدید: `lever.html`، `lever.js` (مدل)، `lever-scene.js` (رسم SVG)، تست `tests/levertest.py`، استایل‌های مکمل در `style.css`.
- لینک دوطرفه بین `index.html` (قرقره‌ها) و `lever.html` (اهرم‌ها) در ناوبری.
- `build.py` باید نسخهٔ مستقل `Niroogah-lever.html` را بسازد (همان الگوی جای‌گذاری CSS/JS/فونت/فیلم).
- ورک‌فلوی `.github/workflows/pages.yml` باید فایل‌های اجرایی جدید اهرم را به `_site` اضافه کند.
- دیالوگ فیلم در `lever.html`: `<dialog id="cinema">` با `<video id="lesson" ... src="film/Jargheh-lever.mp4">`؛ تا وقتی فیلم ساخته نشده، دکمهٔ فیلم حالت «به‌زودی» یا دیالوگ آمادهٔ خالی نشان دهد و `build.py` در صورت نبود فایل، خطا ندهد.

## فیلم داستانی اهرم‌ها (فقط داستان؛ ساخت ویدیو فعلاً لازم نیست)

- **عنوان پیشنهادی**: «جرقه و دروازهٔ باغ» (ادامهٔ دنیای «جرقه و خاموشی شهر»؛ همان دو صدا: `r` = جرقه، `n` = راوی).
- **لاگ‌لاین**: باغ شهر برای جشن باز شده، اما دروازهٔ سنگی‌اش (۳۰۰ نیوتن) از جا تکان نمی‌خورد؛ جرقه با یک تخته و یک سنگ تکیه‌گاه، اهرم می‌سازد و یاد می‌گیرد جای تکیه‌گاه، زور لازم را عوض می‌کند.
- **ساختار سه‌پرده‌ای (~۳۴ دیالوگ، ~۱۱۰–۱۳۰ ثانیه، کپشن‌ها ۱–۳ کلمه)**:
  1. **پردهٔ اول — مشکل**: جشن باغ و دروازهٔ سنگین؛ تلاش مستقیم جرقه بی‌نتیجه؛ راوی وزن ۳۰۰ نیوتن را می‌گوید.
  2. **پردهٔ دوم — کشف اهرم**: تخته + سنگ = اهرم؛ آزمایش تکیه‌گاه نزدیک در (بازوی محرک ۱ متر، بازوی بار ۰٫۲۵ متر → مزیت مکانیکی ۴ → نیروی ۷۵ نیوتن)؛ لحظهٔ اشتباه‌فهمی: «باید بیشتر زور بزنم؟» و پاسخ: «نه، بیشتر راه برو!»؛ کار برابر: `75 × 0.4 = 30 J` همان `300 × 0.1`؛ اصطکاک سنگ و واقعی‌تر شدن نیرو.
  3. **پردهٔ سوم — گشایش و سؤال مخاطب**: دروازه باز می‌شود، باغ روشن و جشن شروع می‌شود؛ سؤال پایانی جرقه: «اگه سنگ رو وسط بذاریم، چند نیوتن لازمه؟».
- **نمونهٔ لحن (فارسی محاوره‌ای تهران)**:
  - `r`: «دروازهٔ باغ قفل شده!»
  - `n`: «این در سیصد نیوتنه. با زور تو تکون نمی‌خوره.»
  - `r`: «یه تخته و یه سنگ چی؟»
  - `n`: «تخته اهرمه، سنگ تکیه‌گاه. حالا کجاش بذاریم؟»
  - `r`: «هرچی سنگ نزدیک‌تر به در، من راحت‌تر!»
  - `n`: «آفرین! بازوی تو چهار برابر شد؛ مزیت مکانیکی چهار!»
  - `r`: «ولی باید چهار برابر راه برم!»
  - `n`: «زور کمتر، راه بیشتر؛ همون کار!»
- **آماده‌سازی فنی برای ساخت بعدی**: نوشتن `film/lever-story.md` با متن کامل دیالوگ‌ها در همان قالب `film/gemini.py` (لیست `(speaker, pause, caption)`)، جهت صحنه‌ها و نکات انیمیشن؛ در مرحلهٔ ساخت: `film/gemini-lever.py` (WAVها در `film/gemini-lever/`)، بازاستفاده از `score.py`/`align.py`/`render.py` با خط زمان جداگانه، خروجی `film/Jargheh-lever.mp4` + `cover`، افزودن به `build.py`، `pages.yml` و `tests/filmtest.py`. فعلاً فقط داستان نوشته شود؛ صدا/ویدیو تولید نشود.

---

## Handoff prompt (English) — paste to the next agent

```text
You are continuing work on the Niroogah repo (offline Persian pulley simulator for grade-9 physics) at:
D:\1- BTJam\teachers\سلیمانی\vid\vid1\workspace

FIRST read AGENTS.md, FUTURE.md, README.md, index.html, style.css, physics.js, scene.js, builder.js, swing.js, app.js, build.py, test.py and tests/*.py before changing anything. The live site is https://parsa-mostafaie.github.io/niroogah/ deployed by .github/workflows/pages.yml (runtime-only files copied to _site). Git remote is https://github.com/parsa-mostafaie/niroogah.git (public, branch main).

GOAL
Build a new lever page for the same app, following the existing structure and look, with a real physics model that is better and different from PhET's Balancing Act, plus prepare the lever story film assets (story only; do NOT produce audio or video yet). Summarize progress by checking off items in FUTURE.md.

HARD CONSTRAINTS
- Offline, no server, no npm, no new dependencies. Plain HTML/CSS/JS with shared globals loaded in order, like index.html.
- Keep the student UI Persian, RTL, with Persian digits; use SI units (N, m, N·m, J, kg, °) and g = 9.8. Preserve Vazirmatn font + OFL.txt together.
- Do not break the existing pulley page, its film, or its tests (test.py, tests/checkmeter.py, tests/swingtest.py, tests/filmtest.py must still pass).
- Rebuild standalone HTML with python build.py after source changes; build.py matches literal tag strings, so update it if tags/scripts change.
- If new runtime files are added, add them to the "Assemble runtime-only site" step in .github/workflows/pages.yml.
- Git pushes over this connection reset on large packs: commit in small logical commits and push with `git -c http.version=HTTP/1.1 push origin main` (retry on failure; never force-push).

DELIVERABLES
1) Lever page: lever.html + lever.js (model) + lever-scene.js (SVG drawing) + any additions to style.css, linked both ways with index.html navigation.
   - Guided mode: presets for class 1, 2 and 3 levers (seesaw, wheelbarrow, tweezers/fishing rod), adjustable beam mass, load mass, fulcrum position, effort force/hanging mass/hand drag, axle friction (separate static and kinetic thresholds), ideal toggle, force/torque vectors, ruler/protractor, digital spring scale.
   - Physics: rigid beam with angle θ and angular velocity ω about the fulcrum; gravity torques τ = Σ m_i g (x_i − x_f) cosθ + F (x_e − x_f) cosθ; moment of inertia I = m_b(L²/12 + (L/2 − x_f)²) + Σ m_i (x_i − x_f)²; Iα = τ_net − friction torque, with static hold when |τ_net| ≤ τ_s and kinetic friction otherwise; fixed 1/240 s step; inelastic stops at angle limits with energy loss; work, energy and efficiency readouts; mouse/touch drag as a bounded velocity servo like swing.js.
   - Free-build mode (drag fulcrum/beam/loads/effort, undo, reset, save/restore plan) and three missions: (a) balance beam with unknown mass using m1·d1 = m2·d2, (b) lift a load with limited effort by choosing arm lengths, (c) friction and efficiency: find real effort, work and efficiency.
   - Report dialog, freeze-readings control, slow motion, play/pause/reset, meter panel (time, angle, net torque, mechanical advantage, effort force), consistent with the pulley page.
   - Film button + dialog wired to <video id="lesson" ... src="film/Jargheh-lever.mp4">, with a graceful "coming soon" state while the file does not exist.
2) Build + deploy: build.py produces Niroogah-lever.html (standalone, same embedding approach as Niroogah.html; do not fail when film/Jargheh-lever.mp4 is absent yet); update .github/workflows/pages.yml for the new runtime files; update AGENTS.md and README.md.
3) Tests: add tests/levertest.py with numeric checks (torque balance m1·d1 = m2·d2, mechanical advantage, static hold vs slip threshold, work/energy and efficiency, angle-limit stops, all three missions), run with Python 3 + Google Chrome + Playwright. Verify existing tests still pass.
4) Lever film story (story only): create film/lever-story.md containing the complete Persian colloquial script "جرقه و دروازهٔ باغ" (~34 lines, speakers r = Jargheh and n = narrator, 1–3 word captions) formatted as the (speaker, pause, caption) list used by film/gemini.py, plus scene/animation directions, physics numbers (300 N gate, load arm 0.25 m, effort arm 1 m, MA 4, effort 75 N, gate lifts 0.1 m in 30 J, effort travels 0.4 m, friction at the stone), and notes for the future pipeline (gemini-lever.py, separate timeline, film/Jargheh-lever.mp4, filmtest extension). Do not run TTS or render video.
5) Update FUTURE.md (checkboxes/status), commit in small commits, push, wait for the GitHub Actions deploy run to succeed, and verify the live URLs (index + lever page, video still works, heavy files like Niroogah.html remain unpublished).

VERIFY BEFORE REPORTING DONE
- python build.py
- python test.py (expect OK and missions OK)
- python tests/checkmeter.py
- python tests/swingtest.py (expect swing passed)
- python tests/filmtest.py
- python tests/levertest.py (new, must pass)
- Inspect review screenshots and try the new page at desktop and phone widths in the standalone file.
Report what passed, what failed, what remains, and the live URLs.
```

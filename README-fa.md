<div dir="rtl" align="center">

# Alan Wake 2: Mind Place — کاخ حافظه سه‌بعدی و موتور مدیریت دانش

**ساخته‌شده توسط [پویا اسکویی (Pouya Oskueai)](https://github.com/msi5808122-gif)**

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Launch%203D%20Mind%20Place-d84545?style=for-the-badge&logo=githubpages&logoColor=white)](https://msi5808122-gif.github.io/alan-wake-2-mind-place/)
[![Inspired by Alan Wake 2](https://img.shields.io/badge/Inspired%20by-Alan%20Wake%202-b82b2b?style=for-the-badge)](./README-fa.md)
[![Three.js WebGL](https://img.shields.io/badge/3D%20Engine-Three.js-e89e43?style=for-the-badge&logo=threedotjs&logoColor=white)](./src/scene/MindPlaceEngine.ts)
[![React 19 + TypeScript](https://img.shields.io/badge/Frontend-React%2019%20%2B%20TypeScript-3178c6?style=for-the-badge&logo=typescript&logoColor=white)](./package.json)
[![Google Gemini AI](https://img.shields.io/badge/AI%20Engine-Google%20Gemini-8e75b2?style=for-the-badge&logo=googlegemini&logoColor=white)](./server/geminiService.ts)
[![License: MIT](https://img.shields.io/badge/License-MIT-2f855a?style=for-the-badge)](./LICENSE)

> **یک اتاق کارآگاهی سه‌بعدی، کمد پرونده‌های طبقه‌بندی‌شده و کاخ حافظه هوشمند الهام‌گرفته از فضای *Mind Place* در بازی *Alan Wake 2*** — طراحی‌شده برای مهندسان شبکه، سیستم و دانشجویان فناوری اطلاعات.

[🚀 اجرای آنلاین دمو (Live Demo)](https://msi5808122-gif.github.io/alan-wake-2-mind-place/) · [🇬🇧 English Documentation (README.md)](./README.md) · [⚡ راهنمای نصب سریع](#-راهنمای-نصب-و-اجرا-ویندوز-مک-و-لینوکس) · [🗂️ کمد پرونده‌ها](#-کمد-پرونده‌های-طبقه‌بندی‌شده-۴-کشویی-filing-cabinet) · [🤝 مشارکت در پروژه](#-دعوت-به-همکاری-و-مشارکت-در-توسعه-پروژه)

</div>

![نمای کلی اتاق سه‌بعدی Alan Wake 2: Mind Place](docs/screenshots/01-mindplace-room.png)

---

<div dir="rtl">

## هدف پروژه چیست؟

هنگام یادگیری دوره‌های تخصصی مانند **Cisco CCNA**، **MikroTik MTCNA**، **Microsoft MCSA** و **CompTIA Linux+**، یادداشت‌ها و مفاهیم معمولاً در فایل‌های متنی پراکنده گم می‌شوند. پروژه **Alan Wake 2: Mind Place** (ساخته‌شده توسط **Pouya Oskueai**) یادداشت‌های شما را به یک اتاق کارآگاهی سه‌بعدی تبدیل می‌کند:
- هر دوره به‌صورت یک **کتاب جلدچرمی با عنوان واضح و طلاکوب** در طبقات دسته‌بندی‌شده کتابخانه (`Networking & Routing`، `Systems & Identity`، `Linux & Security`) قرار می‌گیرد.
- مفاهیم کلیدی به‌شکل **عکس پولاروید، کارت شاخص و یادداشت** روی **تابلوی شواهد (Case Board)** پین شده و با **نخ‌های قرمز سه‌بعدی** به مفاهیم مشترک در سایر دوره‌ها متصل می‌شوند.
- اطلاعات حساس، کلیدهای SSH، جداول IP/VLAN، اسکریپت‌ها و گزارش‌های محرمانه در **کمد پرونده‌های ۴ کشویی (Filing Cabinet)** با قابلیت مخفی‌سازی محرمانه و دسته‌بندی با هوش مصنوعی ذخیره می‌شوند.

---

## تصاویر محیط برنامه

### ۱. تابلوی شواهد سه‌بعدی و گراف نخ‌های قرمز (Case Board)
کارت‌ها را مستقیماً روی تابلو بکشید و جابه‌جا کنید، سبک کارت (`Polaroid`، `Index Card`، `Sticky Note`) را تغییر دهید و مفاهیم مشترک بین دوره‌های مختلف را با نخ قرمز به هم وصل کنید.

</div>

![تابلوی شواهد سه‌بعدی](docs/screenshots/02-case-board.png)

<div dir="rtl">

### ۲. کتابخانه دسته‌بندی‌شده سه‌بعدی با عناوین خوانا (Course Library)
هر طبقه کتابخانه دارای پلاک برنجی دسته‌بندی موضوعی (**Networking & Routing**، **Systems & Identity**، **Linux & Security**) و کتاب‌هایی با عطف چرمی و عنوان خوانای باکیفیت است. با حرکت ماوس روی کتاب‌ها بیرون می‌آیند و با کلیک باز می‌شوند.

</div>

![قفسه کتابخانه دوره‌ها](docs/screenshots/03-course-library.png)

<div dir="rtl">

### ۳. کمد پرونده‌های طبقه‌بندی‌شده ۴ کشویی (Filing Cabinet)
با کلیک روی کمد فلزی در فضای سه‌بعدی یا زدن دکمه **5 Cabinet / Filing Cabinet** می‌توانید اطلاعات خاص خود را در ۴ کشوی تخصصی ذخیره و مدیریت کنید:
- **کشوی ۱ · Credentials & Keys**: کلیدهای SSH، توکن‌ها و رمزهای تونل VPN
- **کشوی ۲ · Topologies & Subnets**: جداول ساب‌نت، ماتریس VLAN و نقشه‌های شبکه
- **کشوی ۳ · Config & Script Vault**: کانفیگ‌های Cisco IOS، MikroTik RouterOS، Bash و PowerShell
- **کشوی ۴ · Classified Investigation**: تحلیل رخدادها و یادداشت‌های ویژه با قابلیت **ماسک محرمانه (Redacted Confidential Record)** و دسته‌بندی هوشمند با **AI Classify Record**

</div>

![کمد پرونده‌های طبقه‌بندی‌شده](docs/screenshots/06-filing-cabinet.png)

<div dir="rtl">

### ۴. فهرست کتابخانه و مدیریت دسته‌بندی‌ها (Library & Categories Catalog)
تمام دوره‌ها را بر اساس دسته‌بندی فیلتر کنید، دسته‌بندی یا رنگ جلد دوره‌ها را ویرایش کنید و جلد جدید به کتابخانه اضافه کنید.

</div>

![کاتالوگ کتابخانه و دسته‌بندی‌ها](docs/screenshots/07-library-catalog.png)

<div dir="rtl">

### ۵. محیط مطالعه دوزبانه و آزمایشگاه شبیه‌ساز CLI
یادداشت‌های خود را به **فارسی و انگلیسی** (با پشتیبانی کامل از Markdown و راست‌به‌چپ/چپ‌به‌راست خودکار) بنویسید و بخوانید، مستقیماً به فصل‌های مرتبط در دوره‌های دیگر بپرید و دستورات **Cisco IOS**، **MikroTik RouterOS**، **PowerShell** و **Linux Bash** را در ترمینال آزمایشگاهی تست کنید.

</div>

![مطالعه یادداشت و ترمینال شبیه‌ساز](docs/screenshots/04-reader-cli-lab.png)

<div dir="rtl">

### ۶. جستجوی هوشمند، دسته‌بندی و پیونددهی با هوش مصنوعی
با جستجوی هر مفهوم (حتی با نام‌های مترادف مثل `mtcan`) کارت‌ها و نخ‌های مرتبط در فضای سه‌بعدی روشن می‌شوند. همچنین می‌توانید از قابلیت‌های **AI Synthesize**، **AI Deep Bridge** و **Auto-Link Courses on Board** استفاده کنید.

</div>

![جستجو و گراف دانش](docs/screenshots/05-search-knowledge-graph.png)

<div dir="rtl">

### ۷. میز کار کارآگاهی با جزئیات کامل
با رفع محدودیت زوم و اضافه شدن کنترل کامل دوربین، می‌توانید روی میز کار و پرونده‌های فعال، ذره‌بین برنجی، دستگاه ضبط صدا، چراغ مطالعه سبز و پلاک **Pouya Oskueai** زوم کنید.

</div>

![نمای نزدیک میز کارآگاهی](docs/screenshots/08-detective-desk.png)

<div dir="rtl">

---

## امکانات کلیدی و کنترل‌های حرکت در اتاق

- **موتور گرافیکی بازسازی‌شده با Three.js**: جزئیات فراوان شامل تابلوی چوب‌پنبه‌ای با بافت واقعی، پلاک‌های برنجی طبقات کتابخانه، کمد بایگانی ۴ کشویی متحرک، ذره‌بین، ضبط‌صوت کارآگاهی، پلاک رومیزی **Pouya Oskueai**، چراغ مطالعه سبز، پنکه سقفی و ذرات غبار معلق.
- **رفع کامل مشکل زوم و دسترسی به تمام نقاط اتاق**:
  - زوم آزاد و نرم تا فاصله نزدیک **`0.25m`** با **اسکرول ماوس**، کلیدهای **`Q` / `E`** یا دکمه‌های **Zoom In / Zoom Out**
  - حرکت آزاد در تمام فضای اتاق با کلیدهای **`W` `A` `S` `D`** یا **کلیدهای جهت‌نما (Arrow Keys)**
  - **دوبار کلیک (Double-Click)** روی هر نقطه از اتاق یا کتابخانه برای حرکت نرم دوربین به همان نقطه
  - نمای آماده برای نقاط کلیدی: **1 Room**، **2 Case Board**، **3 Library**، **4 Desk** و **5 Cabinet**
- **پشتیبانی کامل از فارسی و انگلیسی + ذخیره‌سازی محلی**: ذخیره خودکار در `localStorage` (همراه با حفظ داده‌های نسخه‌های قبلی)، خروجی گرفتن به‌صورت فایل JSON و بازگردانی به حالت پایه.

---

## اجرای آنلاین در گیت‌هاب (Live Demo روی GitHub Pages)

نسخه آنلاین و سه‌بعدی برنامه بدون نیاز به هیچ‌گونه نصب روی مرورگر اجرا می‌شود:

**[باز کردن Live Demo → `https://msi5808122-gif.github.io/alan-wake-2-mind-place/`](https://msi5808122-gif.github.io/alan-wake-2-mind-place/)**

> در نسخه دمو گیت‌هاب، تمام فضای سه‌بعدی، تابلوی شواهد، قفل رمز کمد پرونده‌ها، کتابخانه، تسک‌های روی بورد، آزمایشگاه CLI و موتور تحلیل محلی گراف دانش به‌صورت کامل درون مرورگر کار می‌کنند.

### فعال‌سازی خودکار Live Demo روی مخزن گیت‌هاب شما
فایل ورک‌فلو `.github/workflows/deploy-pages.yml` آماده در پروژه قرار دارد:
1. کدهای پروژه را روی شاخه `main` گیت‌هاب (`msi5808122-gif/alan-wake-2-mind-place`) Push کنید.
2. در مخزن گیت‌هاب خود به مسیر **Settings ← Pages ← Build and deployment ← Source** بروید و گزینه **GitHub Actions** را انتخاب کنید.
3. گیت‌هاب به‌صورت خودکار تست‌ها و بیلد نسخه استاتیک را اجرا کرده و آدرس Live Demo را منتشر می‌کند!

---

## راهنمای نصب و اجرا (ویندوز، مک و لینوکس)

### پیش‌نیازها
1. **Node.js نسخه 22 یا بالاتر** ([دانلود از nodejs.org](https://nodejs.org/))
2. **Git** ([دانلود از git-scm.com](https://git-scm.com/))
3. *(اختیاری برای قابلیت‌های هوش مصنوعی)* کلید **Google Gemini API Key** از [Google AI Studio](https://aistudio.google.com/)
   > توجه: فضای سه‌بعدی، ذخیره یادداشت‌ها، کتابخانه، کمد پرونده‌ها، آزمایشگاه CLI، جستجوی محلی و پیونددهی خودکار مفاهیم **بدون نیاز به API Key و به‌صورت آفلاین** نیز کار می‌کنند.

### اجرا در ویندوز (PowerShell یا CMD)

```powershell
# ۱. دریافت سورس پروژه
git clone https://github.com/msi5808122-gif/alan-wake-2-mind-place.git
cd alan-wake-2-mind-place

# ۲. نصب وابستگی‌ها
npm install

# ۳. ایجاد فایل تنظیمات محیطی
Copy-Item .env.example .env
```

سپس فایل `.env` را باز کرده و در صورت تمایل مقدار `GEMINI_API_KEY` را وارد کنید:

```env
GEMINI_API_KEY="کلید_جیمینی_شما"
APP_URL="http://localhost:3000"
```

اجرای برنامه در حالت توسعه:

```powershell
npm run dev
```

یا ساخت نسخه نهایی و اجرای سرور تولید:

```powershell
npm run build
$env:NODE_ENV="production"
npm start
```

سپس در مرورگر آدرس **[http://localhost:3000](http://localhost:3000)** را باز کنید.

### اجرا در لینوکس و مک (Bash / Zsh)

```bash
git clone https://github.com/msi5808122-gif/alan-wake-2-mind-place.git
cd alan-wake-2-mind-place
npm install
cp .env.example .env
# در صورت تمایل مقدار GEMINI_API_KEY را در .env قرار دهید
npm run dev
```

---

## تست و بررسی پروژه

```bash
# اجرای تست‌های واحد گراف دانش، کمد پرونده‌ها و پیوند بین دوره‌ها
npx tsx --test src/engine/knowledgeGraph.test.ts

# بررسی خطاهای TypeScript
npm run lint
```

---

## دعوت به همکاری و مشارکت در توسعه پروژه

**بسیار خوشحال می‌شویم که در بهبود و کامل‌تر کردن پروژه Alan Wake 2: Mind Place به ما کمک کنید!** اگر به طراحی سه‌بعدی، توسعه وب، هوش مصنوعی یا آموزش شبکه و امنیت علاقه‌مند هستید، مشارکت شما باعث رشد و محبوبیت بیشتر این پروژه متن‌باز خواهد شد.

### زمینه‌های پیشنهادی برای مشارکت:
- افزودن دوره‌های جدید مانند **CompTIA Security+**، **MikroTik MTCRE**، **Cisco CCNP**، **AWS/Azure**، **Kubernetes** یا **Python**
- ارتقای جزئیات سه‌بعدی اتاق، انیمیشن باز شدن کشوهای کمد، پخش صدای نوار ضبط‌صوت روی میز و شیدرهای نورپردازی
- اضافه کردن همگام‌سازی ابری یا دیتابیس (SQLite، PostgreSQL یا اتصال به فایل‌های Obsidian)
- گسترش دستورات شبیه‌ساز ترمینال برای سناریوهای عملی شبکه

### روش مشارکت در گیت‌هاب:
1. پروژه را **Fork** کنید و اگر برایتان مفید بود یک **ستاره (Star)** بدهید!
2. یک شاخه جدید بسازید (`git checkout -b feature/my-improvement`).
3. تغییرات خود را اعمال و تست کنید (`npm run lint`، `npm run build` و تست‌های واحد).
4. تغییرات را Commit و Push کرده و یک **Pull Request** ارسال کنید.

---

## سازنده و لایسنس

- **طراحی و توسعه توسط**: **پویا اسکویی (Pouya Oskueai)**
- **لایسنس**: [MIT License](./LICENSE)

</div>

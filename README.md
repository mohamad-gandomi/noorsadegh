# نورصادق (Noor Sadegh) — فرانت‌اند Next.js متصل به PCC

فروشگاه B2B/B2C تولید و پخش لوازم ریز آشپزخانه نورصادق، متصل به هسته **`persian-commerce-core` (PCC)** با طراحی مجزای **دسکتاپ** (منطبق با طرح `Noorsadegh`) و **موبایل** (منطبق با الگوی اپ‌محور `Mini Bottle` با همان پالت رنگ `#0047AB` و فونت `Modam`).

## پیش‌نیاز و اجرا

```bash
cd frontend
cp .env.example .env.local
pnpm install
pnpm dev
```

فرانت روی `http://localhost:3002` اجرا می‌شود و به صورت پیش‌فرض به PCC روی `http://localhost:4000/api/v1` وصل است.

## اتصال مخزن Git و ساب‌ماژول PCC (پس از ساخت مخزن در GitHub)

```bash
cd C:\Users\Gandomi\Desktop\Development\noorsadegh
git init
git branch -M main
git remote add origin https://github.com/<USERNAME>/<REPO>.git
# در صورت نیاز به همراه داشتن PCC داخل همین مخزن:
# git submodule add https://github.com/mohamad-gandomi/persian-commerce-core.git pcc
git add .
git commit -m "feat: initial Noor Sadegh Next.js frontend wired to PCC"
git push -u origin main
```

## متغیرهای محیطی (`frontend/.env.local`)

- `NEXT_PUBLIC_PCC_API_URL`: نشانی عمومی API بک‌اند PCC (مثال: `https://api.noorsadegh.ir/api/v1`)
- `PCC_INTERNAL_API_URL`: نشانی داخلی سرور-به-سرور برای ریدایرکت QR (مثال: `http://127.0.0.1:4000/api/v1`)
- `NEXT_PUBLIC_SITE_URL`: نشانی اصلی سایت (مثال: `https://noorsadegh.ir`)
- `NEXT_PUBLIC_ENABLE_PREVIEW_DATA`: فقط برای مشاهده ظاهر در لوکال وقتی PCC خاموش است (`true`/`false`؛ پیش‌فرض در پروداکشن باید `false` باشد)

## نکات و مشکلات قبلی PCC که از روز اول پیشگیری شده‌اند

1. **مبلغ اعشاری در ارزهای IRT/IRR:** همواره محاسبه نهایی از `POST /wholesale/quote` خوانده می‌شود و مبالغ نمایشی با `Math.round` عدد صحیح هستند.
2. **ثبت سفارش تکراری:** هر درخواست `POST /orders` یک `Idempotency-Key` یکتا (بر اساس امضای payload) ارسال می‌کند.
3. **روش‌های ارسال و پرداخت هاردکد نشده‌اند:** مستقیماً از `GET /shipping/methods` و `GET /payments/gateways` خوانده می‌شوند.
4. **نمایش اسلاگ به‌جای نام فارسی تنوع‌ها:** نگاشت تنوع‌ها در `src/lib/pcc/mappers.ts` هر سه ساختار PCC را پوشش می‌دهد.
5. **تنظیم داینامیک `images.remotePatterns`:** در `next.config.mjs` مستقیماً از `NEXT_PUBLIC_PCC_API_URL` استخراج می‌شود.
6. **تبدیل ارقام فارسی/عربی به لاتین:** قبل از هر درخواست OTP، آدرس، کد ملی و کد پستی نرمال‌سازی انجام می‌شود.
7. **مشکل کیبورد موبایل iOS/Android:** با `interactiveWidget: "resizes-content"`, `dvh`, `scroll-margin-bottom` و `MobileKeyboardHandler` رفع شده است.
8. **QR محصول و افزودن خودکار تنوع پیش‌فرض:** مسیر `/p/[code]` کد/SKU/اسلاگ/شناسه کوتاه را پیدا کرده و به `/products/[slug]?autoAdd=1` می‌برد؛ تنوع پیش‌فرض دقیقاً یک‌بار (بدون تکرار در رفرش) به سبد اضافه می‌شود.
9. **ایزوله‌سازی کلیدهای `localStorage`:** کلیدها با پیشوند `noorsadegh_` ذخیره می‌شوند.
10. **جلوگیری از Hydration Mismatch:** تمام خواندن‌های `localStorage` داخل `useEffect` انجام می‌شوند.
11. **اتصال تمام صفحات طرح ورسل به PCC:**
    - فروشگاه (`/products`) با سایدبار فیلتر کامل (دسته، قیمت، برند، نوع فروش، موجودی، چیپ فیلترهای فعال، مرتب‌سازی)
    - جزئیات محصول (`/products/[id]`) با گالری، مشخصات، لینک QR، محصولات مرتبط و دیدگاه‌های زنده (`/comments`)
    - سبد خرید (`/cart`) و تسویه‌حساب (`/checkout`) با `wholesale/quote`، ارسال و پرداخت داینامیک
    - درخواست همکاری و تماس (`/contact#partner-inquiry`) متصل به تیکتینگ PCC (`POST /support/tickets` برای کاربر واردشده و `POST /support/tickets/inquiry` برای کاربر مهمان)
    - ورود همکاران (`/auth/login`) با دو تب رمز عبور (`POST /auth/login`) و کد پیامکی (`OTP`)
    - مجله نورصادق (`/blog` و `/blog/[slug]`) با نوار پیشرفت مطالعه، فهرست مطالب، مطالب مرتبط و دیدگاه خوانندگان متصل به `/blog/posts` و `/comments`
    - حساب کاربری (`/account`) با نمایش سفارش‌های واقعی (`/orders/my-orders`) و مدیریت نشانی‌ها

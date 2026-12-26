import type { CategoryNode, Product } from "@/types/store"

/**
 * داده پیش‌نمایش محلی — فقط وقتی NEXT_PUBLIC_ENABLE_PREVIEW_DATA=true باشد نمایش داده می‌شود.
 * در پروداکشن همیشه غیرفعال است و کاتالوگ مستقیماً از PCC خوانده می‌شود.
 */
export const PREVIEW_CATEGORIES: CategoryNode[] = [
  { id: "c1", slug: "storage", name: "ظروف نگهداری", description: "نگهداری تازه‌تر مواد غذایی", image: "/images/product-storage.jpg", displayOrder: 1, children: [{ id: "c1a", slug: "freezer-box", name: "ظروف فریزری" }, { id: "c1b", slug: "organizer", name: "باکس و نظم‌دهنده" }] },
  { id: "c2", slug: "cookware", name: "ظروف پخت‌وپز", description: "کاربردی برای آشپزی هر روز", image: "/images/product-cookware.jpg", displayOrder: 2, children: [{ id: "c2a", slug: "pots", name: "سرویس قابلمه" }] },
  { id: "c3", slug: "tableware", name: "سرو و پذیرایی", description: "زیبا و مقاوم برای میز", image: "/images/product-bowls.jpg", displayOrder: 3, children: [] },
  { id: "c4", slug: "utility", name: "سطل و لگن", description: "اندازه‌های متنوع خانه و کار", image: "/images/product-bucket.jpg", displayOrder: 4, children: [] },
  { id: "c5", slug: "drinkware", name: "بطری و قمقمه", description: "سبک و خوش‌دست", image: "/images/product-bottle.jpg", displayOrder: 5, children: [] },
  { id: "c6", slug: "lunchbox", name: "ظرف غذا و همراه", description: "درب‌قفل‌دار و کاربردی", image: "/images/product-lunchbox.jpg", displayOrder: 6, children: [] },
]

export const PREVIEW_PRODUCTS: Product[] = [
  {
    id: "NP-104", slug: "np-104-bottle", sku: "NP-104", productType: "SIMPLE",
    title: "بطری پلاستیکی درب‌دار یک لیتری", subtitle: "مناسب آبمیوه، شربت و نگهداری مایعات",
    description: "بطری شفاف مقاوم با درب آب‌بندی‌شده مناسب فروش عمده و مصارف خانگی.",
    categorySlug: "drinkware", categoryLabel: "بطری و قمقمه", packLabel: "جین ۶ عددی",
    basePrice: 24500, inStock: true, stockQuantity: 120,
    image: "/images/product-bottle.jpg", gallery: ["/images/product-bottle.jpg"],
    specs: [{ label: "حجم", value: "۱ لیتر" }, { label: "بسته‌بندی", value: "جین ۶ عددی" }],
    variants: [], badge: "پرفروش", isFeatured: true,
  },
  {
    id: "NP-210", slug: "np-210-freezer-box", sku: "NP-210", productType: "VARIABLE",
    title: "ظرف فریزری درب‌دار چندخانه", subtitle: "چیدمان راحت و درب محکم برای نگهداری",
    description: "مناسب فریزر و نظم‌دهی یخچال، موجود در چند رنگ و سایز.",
    categorySlug: "storage", categoryLabel: "ظروف نگهداری", packLabel: "کارتن ۲۴ عددی",
    basePrice: 44000, salePrice: 38000, discountPercent: 14, inStock: true, stockQuantity: 90,
    image: "/images/product-storage.jpg", gallery: ["/images/product-storage.jpg"],
    specs: [{ label: "جنس", value: "پلاستیک گرید غذایی" }, { label: "بسته‌بندی", value: "کارتن ۲۴ عددی" }],
    variants: [
      { id: "v-np210-white", sku: "NP-210-W", name: "شفاف / درب سفید", price: 38000, stockQuantity: 50 },
      { id: "v-np210-blue", sku: "NP-210-B", name: "شفاف / درب سرمه‌ای", price: 41000, stockQuantity: 40 },
    ],
    badge: "۱۴٪ تخفیف", isFeatured: true,
  },
  {
    id: "NP-318", slug: "np-318-pedal-bin", sku: "NP-318", productType: "SIMPLE",
    title: "سطل پدالی ۱۰ لیتری", subtitle: "بدنه مقاوم، مناسب خانه و محیط کار",
    description: "سطل پدالی با مکانیزم نرم و مخزن داخلی قابل شست‌وشو.",
    categorySlug: "utility", categoryLabel: "سطل و لگن", packLabel: "جین ۶ عددی",
    basePrice: 118000, inStock: true, stockQuantity: 60,
    image: "/images/product-bucket.jpg", gallery: ["/images/product-bucket.jpg"],
    specs: [{ label: "ظرفیت", value: "۱۰ لیتر" }],
    variants: [], badge: "قیمت ویژه",
  },
  {
    id: "NP-426", slug: "np-426-storage-set", sku: "NP-426", productType: "SIMPLE",
    title: "ست ظروف نگهداری چهار تکه", subtitle: "در چند اندازه برای نظم بیشتر آشپزخانه",
    description: "مجموعه چهارعددی ظروف درب‌دار با طراحی تو در تو.",
    categorySlug: "storage", categoryLabel: "ظروف نگهداری", packLabel: "کارتن ۲۴ عددی",
    basePrice: 175000, salePrice: 156000, discountPercent: 11, inStock: true, stockQuantity: 45,
    image: "/images/product-storage.jpg", gallery: ["/images/product-storage.jpg"],
    specs: [{ label: "تعداد در ست", value: "۴ تکه" }],
    variants: [], badge: "۱۱٪ تخفیف",
  },
  {
    id: "NP-532", slug: "np-532-cookware-set", sku: "NP-532", productType: "SIMPLE",
    title: "سرویس قابلمه سه پارچه", subtitle: "طراحی سبک با دسته‌های خوش‌دست",
    description: "انتخابی به‌صرفه و بادوام برای فروشندگان لوازم خانگی.",
    categorySlug: "cookware", categoryLabel: "ظروف پخت‌وپز", packLabel: "جین ۶ عددی",
    basePrice: 485000, inStock: true, stockQuantity: 30,
    image: "/images/product-cookware.jpg", gallery: ["/images/product-cookware.jpg"],
    specs: [], variants: [], badge: "پیشنهاد ویژه",
  },
  {
    id: "NP-608", slug: "np-608-bowl", sku: "NP-608", productType: "SIMPLE",
    title: "کاسه گرد درب‌دار", subtitle: "انتخابی ساده برای سرو و نگهداری",
    description: "کاسه چندمنظوره با درب کیپ مناسب نگهداری در یخچال.",
    categorySlug: "tableware", categoryLabel: "سرو و پذیرایی", packLabel: "کارتن ۲۴ عددی",
    basePrice: 52000, inStock: true, stockQuantity: 100,
    image: "/images/product-bowls.jpg", gallery: ["/images/product-bowls.jpg"],
    specs: [], variants: [],
  },
  {
    id: "NP-714", slug: "np-714-pot", sku: "NP-714", productType: "SIMPLE",
    title: "قابلمه دسته‌دار سایز متوسط", subtitle: "مناسب استفاده روزمره و شست‌وشوی آسان",
    description: "قابلمه کاربردی با پوشش بادوام برای آشپزی روزمره.",
    categorySlug: "cookware", categoryLabel: "ظروف پخت‌وپز", packLabel: "جین ۶ عددی",
    basePrice: 245000, salePrice: 219000, discountPercent: 11, inStock: true, stockQuantity: 42,
    image: "/images/product-cookware.jpg", gallery: ["/images/product-cookware.jpg"],
    specs: [], variants: [], badge: "۱۱٪ تخفیف",
  },
  {
    id: "NP-827", slug: "np-827-lunchbox", sku: "NP-827", productType: "SIMPLE",
    title: "ظرف غذا درب‌دار با قفل", subtitle: "سبک، محکم و مناسب همراه داشتن غذا",
    description: "لانچ‌باکس چهارقفله مناسب محل کار، مدرسه و سفر.",
    categorySlug: "lunchbox", categoryLabel: "ظرف غذا و همراه", packLabel: "کارتن ۲۴ عددی",
    basePrice: 86000, inStock: true, stockQuantity: 75,
    image: "/images/product-lunchbox.jpg", gallery: ["/images/product-lunchbox.jpg"],
    specs: [], variants: [], badge: "جدید",
  },
]

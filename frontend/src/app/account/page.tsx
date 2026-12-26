"use client"

import React, { Suspense, useEffect, useMemo, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { useRouter, useSearchParams } from "next/navigation"
import {
  Archive,
  Bell,
  Clock,
  CreditCard,
  Download,
  FileText,
  LogOut,
  MessageSquare,
  Mic,
  Paperclip,
  Plus,
  Send,
  Trash2,
  Upload,
} from "lucide-react"
import { toast } from "sonner"
import type { PaymentGateway } from "@/types/store"
import { useAuth } from "@/context/AuthContext"
import { useCart } from "@/context/CartContext"
import { useCatalog } from "@/context/CatalogContext"
import { Breadcrumb } from "@/components/common/Breadcrumb"
import { ReceiptUploadBox } from "@/components/checkout/ReceiptUploadBox"
import {
  ArrowLeftIcon,
  ChevronIcon,
  HeadsetIcon,
  HeartIcon,
  LocationIcon,
  UserIcon,
} from "@/components/common/BrandIcons"
import { pccRequest } from "@/lib/pcc/client"
import {
  fetchMyOrders,
  getOrderStatusLabel,
  getPaymentStatusLabel,
  initiateOrderPayment,
  switchOrderPaymentMethod,
  type CustomerOrderSummary,
} from "@/lib/pcc/orders"
import { isBankTransferMethod, uploadPaymentReceipt } from "@/lib/pcc/receipts"
import { resolveMediaUrl } from "@/lib/pcc/banners"
import {
  createSupportTicket,
  fetchMyTickets,
  fetchTicketDetail,
  formatFileSize,
  getTicketDepartmentLabel,
  getTicketStatusLabel,
  replySupportTicket,
  type SupportTicketSummary,
  type TicketDepartment,
} from "@/lib/pcc/tickets"
import { formatPrice } from "@/lib/utils"

type AccountTab =
  | "profile"
  | "addresses"
  | "orders"
  | "tickets"
  | "favorites"
  | "notifications"
  | "terms"

const TAB_ITEMS: Array<{
  id: AccountTab
  label: string
  sub: string
  group: "حساب کاربری" | "تنظیمات" | "پشتیبانی"
}> = [
  { id: "profile", label: "اطلاعات شخصی", sub: "نام، تاریخ تولد و کد ملی", group: "حساب کاربری" },
  { id: "addresses", label: "آدرس‌ها", sub: "مدیریت نشانی تحویل کالا", group: "حساب کاربری" },
  { id: "orders", label: "سفارش‌ها", sub: "پیگیری و آپلود فیش واریزی", group: "حساب کاربری" },
  { id: "favorites", label: "علاقه‌مندی‌ها", sub: "محصولات نشان‌شده شما", group: "حساب کاربری" },
  { id: "notifications", label: "اعلان‌ها", sub: "وضعیت سفارش و پیام‌ها", group: "تنظیمات" },
  { id: "terms", label: "قوانین و حریم خصوصی", sub: "شرایط سفارش و ارسال", group: "تنظیمات" },
  { id: "tickets", label: "تیکت‌ها و پشتیبانی", sub: "ثبت و پیگیری درخواست", group: "پشتیبانی" },
]

function TabIcon({ id }: { id: AccountTab }) {
  switch (id) {
    case "profile":
      return <UserIcon className="w-[18px] h-[18px]" />
    case "addresses":
      return <LocationIcon className="w-[18px] h-[18px]" />
    case "orders":
      return <Archive className="w-[17px] h-[17px]" />
    case "favorites":
      return <HeartIcon className="w-[17px] h-[17px]" />
    case "notifications":
      return <Bell className="w-[17px] h-[17px]" />
    case "terms":
      return <FileText className="w-[17px] h-[17px]" />
    case "tickets":
      return <HeadsetIcon className="w-[18px] h-[18px]" />
  }
}

function AccountContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const rawTab = searchParams.get("tab") as AccountTab | null
  const validTab = TAB_ITEMS.some((t) => t.id === rawTab) ? (rawTab as AccountTab) : "profile"
  const [activeTab, setActiveTab] = useState<AccountTab>(validTab)

  const {
    isLoggedIn,
    isReady,
    token,
    user,
    addresses,
    selectedAddress,
    selectAddress,
    addAddress,
    deleteAddress,
    updateProfile,
    logout,
  } = useAuth()
  const { favorites, toggleFavorite, addItem } = useCart()
  const { products } = useCatalog()

  useEffect(() => {
    setActiveTab(validTab)
  }, [validTab])

  const changeTab = (next: AccountTab) => {
    setActiveTab(next)
    router.replace(`/account?tab=${next}`, { scroll: false })
  }

  // اطلاعات شخصی
  const [firstName, setFirstName] = useState("")
  const [lastName, setLastName] = useState("")
  const [nationalId, setNationalId] = useState("")
  const [birthDate, setBirthDate] = useState("")
  const [profileBusy, setProfileBusy] = useState(false)

  useEffect(() => {
    if (!user) return
    setFirstName(user.firstName || "")
    setLastName(user.lastName || "")
    setNationalId(user.nationalId || "")
    setBirthDate(user.birthDate ? user.birthDate.slice(0, 10) : "")
  }, [user])

  // سفارش‌ها و پرداخت (کارت‌به‌کارت + درگاه بانکی)
  const [orders, setOrders] = useState<CustomerOrderSummary[]>([])
  const [ordersLoading, setOrdersLoading] = useState(false)
  const [gateways, setGateways] = useState<PaymentGateway[]>([])
  const [bankGateway, setBankGateway] = useState<PaymentGateway | null>(null)
  const [payOpenOrderId, setPayOpenOrderId] = useState<string | null>(null)
  const [payMode, setPayMode] = useState<"card" | "online">("card")
  const [receiptFile, setReceiptFile] = useState<File | null>(null)
  const [receiptTracking, setReceiptTracking] = useState("")
  const [receiptBusy, setReceiptBusy] = useState(false)
  const [receiptError, setReceiptError] = useState("")
  const [onlineBusyGateway, setOnlineBusyGateway] = useState<string | null>(null)

  // آدرس جدید
  const [showAddrForm, setShowAddrForm] = useState(false)
  const [addrTitle, setAddrTitle] = useState("")
  const [addrProvince, setAddrProvince] = useState("")
  const [addrCity, setAddrCity] = useState("")
  const [addrStreet, setAddrStreet] = useState("")
  const [addrPostal, setAddrPostal] = useState("")

  // تیکت‌ها و پشتیبانی
  const [tickets, setTickets] = useState<SupportTicketSummary[]>([])
  const [ticketsLoading, setTicketsLoading] = useState(false)
  const [showNewTicket, setShowNewTicket] = useState(false)
  const [ticketSubject, setTicketSubject] = useState("")
  const [ticketDept, setTicketDept] = useState<TicketDepartment>("SALES")
  const [ticketMessage, setTicketMessage] = useState("")
  const [ticketBusy, setTicketBusy] = useState(false)
  const [selectedTicket, setSelectedTicket] = useState<SupportTicketSummary | null>(null)
  const [replyText, setReplyText] = useState("")
  const [replyBusy, setReplyBusy] = useState(false)

  const loadTickets = (authToken: string) => {
    setTicketsLoading(true)
    fetchMyTickets(authToken)
      .then((list) => setTickets(list))
      .catch(() => setTickets([]))
      .finally(() => setTicketsLoading(false))
  }

  useEffect(() => {
    if (!token) return
    setOrdersLoading(true)
    fetchMyOrders(token)
      .then((list) => setOrders(list))
      .catch(() => setOrders([]))
      .finally(() => setOrdersLoading(false))

    pccRequest<PaymentGateway[]>("/payments/gateways")
      .then((list) => {
        setGateways(Array.isArray(list) ? list : [])
        setBankGateway(list.find((g) => isBankTransferMethod(g.id)) || null)
      })
      .catch(() => {
        setGateways([])
        setBankGateway(null)
      })

    loadTickets(token)
  }, [token])

  const favoriteProducts = useMemo(
    () =>
      products.filter(
        (p) =>
          favorites.includes(p.id) ||
          (p.pccId && favorites.includes(p.pccId)) ||
          favorites.includes(p.slug)
      ),
    [products, favorites]
  )

  if (!isReady) {
    return (
      <div className="p-10 text-center text-xs text-brand-muted">در حال بارگذاری...</div>
    )
  }

  if (!isLoggedIn || !user) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-brand-soft text-brand-primary grid place-items-center mx-auto">
          <UserIcon className="w-8 h-8" />
        </div>
        <h1 className="text-xl font-black text-brand-ink">حساب کاربری همکاران</h1>
        <p className="text-xs text-brand-muted leading-7">
          برای ویرایش اطلاعات شخصی، مدیریت آدرس‌ها، پیگیری سفارش‌ها و ثبت تیکت پشتیبانی، وارد حساب کاربری خود شوید.
        </p>
        <Link
          href="/auth/login?redirect=/account"
          className="inline-flex h-11 px-6 items-center gap-2 rounded-xl bg-brand-primary hover:bg-brand-primary-hover text-white text-xs font-extrabold shadow-brand-btn"
        >
          <span>ورود به حساب همکاران</span>
          <ArrowLeftIcon className="w-4 h-4" />
        </Link>
      </div>
    )
  }

  const displayName =
    user.firstName || user.lastName
      ? `${user.firstName} ${user.lastName}`.trim()
      : "کاربر گرامی"
  const initialLetter = (user.firstName || "ن").trim().charAt(0)
  const needsProfileCompletion = !user.nationalId || !user.birthDate

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    setProfileBusy(true)
    try {
      await updateProfile({
        firstName,
        lastName,
        ...(nationalId.trim() ? { nationalId: nationalId.trim() } : {}),
        ...(birthDate.includes("/") ? { birthDate: birthDate.trim() } : {}),
      })
      toast.success("اطلاعات شخصی با موفقیت ذخیره شد")
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "ذخیره اطلاعات ناموفق بود")
    } finally {
      setProfileBusy(false)
    }
  }

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await addAddress({
        title: addrTitle || "نشانی جدید",
        province: addrProvince,
        city: addrCity,
        street: addrStreet,
        postalCode: addrPostal,
        recipientName: displayName,
        recipientPhone: user.phone,
        isDefault: addresses.length === 0,
      })
      setShowAddrForm(false)
      setAddrTitle("")
      setAddrProvince("")
      setAddrCity("")
      setAddrStreet("")
      setAddrPostal("")
      toast.success("نشانی جدید ثبت شد")
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "ثبت نشانی ناموفق بود")
    }
  }

  const handleReceiptSubmit = async (order: CustomerOrderSummary) => {
    if (!receiptFile || !token) {
      setReceiptError("ابتدا فایل فیش را انتخاب کنید.")
      return
    }
    setReceiptBusy(true)
    setReceiptError("")
    try {
      // اگر سفارش قبلاً روش پرداخت غیر کارت‌به‌کارت داشته (مثل پرداخت در محل)، ابتدا به کارت‌به‌کارت تغییر می‌دهیم
      if (order.paymentMethod === "CASH_ON_DELIVERY") {
        await switchOrderPaymentMethod(token, order.id, "BANK_TRANSFER")
      }
      await uploadPaymentReceipt({
        orderId: order.id,
        file: receiptFile,
        trackingNumber: receiptTracking,
        token,
      })
      toast.success("فیش واریزی بارگذاری شد و در انتظار تأیید مدیریت است.")
      setPayOpenOrderId(null)
      setReceiptFile(null)
      setReceiptTracking("")
      fetchMyOrders(token).then(setOrders).catch(() => undefined)
    } catch (err) {
      setReceiptError(err instanceof Error ? err.message : "بارگذاری فیش انجام نشد.")
    } finally {
      setReceiptBusy(false)
    }
  }

  const handleOnlinePay = async (orderId: string, gatewayId: string) => {
    if (!token) return
    setOnlineBusyGateway(`${orderId}:${gatewayId}`)
    try {
      const res = await initiateOrderPayment(token, orderId, gatewayId)
      if (!res.success || !res.paymentUrl) {
        throw new Error(res.errorMessage || "اتصال به درگاه بانکی انجام نشد.")
      }
      window.location.href = res.paymentUrl
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "شروع پرداخت ناموفق بود")
      setOnlineBusyGateway(null)
    }
  }

  const onlineGateways = gateways.filter(
    (g) => g.type !== "OFFLINE" && !isBankTransferMethod(g.id) && g.id !== "CASH_ON_DELIVERY" && g.id !== "PAY_ON_PICKUP"
  )

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!token) return
    if (ticketSubject.trim().length < 3 || ticketMessage.trim().length < 5) {
      toast.error("موضوع و متن تیکت را کامل وارد کنید.")
      return
    }
    setTicketBusy(true)
    try {
      const created = await createSupportTicket(token, {
        subject: ticketSubject,
        department: ticketDept,
        message: ticketMessage,
      })
      toast.success(`تیکت #${created.ticketNumber} ثبت شد`)
      setTicketSubject("")
      setTicketMessage("")
      setShowNewTicket(false)
      loadTickets(token)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "ثبت تیکت ناموفق بود")
    } finally {
      setTicketBusy(false)
    }
  }

  const handleOpenTicket = async (ticketId: string) => {
    if (!token) return
    try {
      const detail = await fetchTicketDetail(token, ticketId)
      setSelectedTicket(detail)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "دریافت جزئیات تیکت ناموفق بود")
    }
  }

  const handleReplyTicket = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!token || !selectedTicket || !replyText.trim()) return
    setReplyBusy(true)
    try {
      await replySupportTicket(token, selectedTicket.id, replyText)
      setReplyText("")
      const refreshed = await fetchTicketDetail(token, selectedTicket.id)
      setSelectedTicket(refreshed)
      toast.success("پاسخ شما ثبت شد")
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "ارسال پاسخ ناموفق بود")
    } finally {
      setReplyBusy(false)
    }
  }

  const groups: Array<"حساب کاربری" | "تنظیمات" | "پشتیبانی"> = [
    "حساب کاربری",
    "تنظیمات",
    "پشتیبانی",
  ]

  return (
    <div className="w-[min(100%-32px,1240px)] mx-auto pt-5 lg:pt-7 pb-24 lg:pb-14">
      <div className="hidden lg:block">
        <Breadcrumb items={[{ label: "خانه", href: "/" }, { label: "حساب کاربری" }]} />
      </div>

      {/* هدر خلاصه حساب */}
      <div className="mb-5 p-4 lg:p-5 rounded-[18px] border border-[#DFE9F8] bg-gradient-to-l from-[#F4F8FF] via-[#EAF2FF] to-white flex items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-12 h-12 lg:w-14 lg:h-14 rounded-2xl bg-brand-primary text-white text-xl font-black grid place-items-center shrink-0 shadow-brand-btn">
            {initialLetter}
          </div>
          <div className="min-w-0">
            <h1 className="text-[16px] lg:text-[20px] font-black text-brand-ink truncate">
              {displayName}
            </h1>
            <p dir="ltr" className="text-xs font-mono text-[#6D7E96] text-right mt-0.5">
              {user.phone || user.email}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={logout}
          className="h-9 lg:h-10 px-3.5 rounded-xl border border-rose-200 bg-white hover:bg-rose-50 text-rose-600 text-xs font-extrabold inline-flex items-center gap-1.5 shrink-0 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span>خروج از حساب</span>
        </button>
      </div>

      {/* اعلان تکمیل پروفایل مشابه فاطیما */}
      {needsProfileCompletion && (
        <div className="mb-5 p-3.5 rounded-[14px] border border-[#EBD59F] bg-[#FFF9E9] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-full bg-white text-[#A87512] grid place-items-center border border-[#EBD59F] shrink-0">
              <Clock className="w-4 h-4" />
            </span>
            <div>
              <strong className="text-xs font-extrabold text-brand-ink block">
                پروفایل‌تان را کامل کنید
              </strong>
              <span className="text-[11px] text-[#7A6B4A]">
                کد ملی یا تاریخ تولد هنوز ثبت نشده‌اند.
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => changeTab("profile")}
            className="text-xs font-extrabold text-[#A87512] hover:underline shrink-0"
          >
            تکمیل
          </button>
        </div>
      )}

      {/* چیدمان دو ستونه دسکتاپ + ستونی موبایل */}
      <div className="grid grid-cols-1 lg:grid-cols-[280px_minmax(0,1fr)] items-start gap-5">
        {/* سایدبار منو (هم‌الگوی فاطیما با رنگ نورصادق) */}
        <aside className="space-y-3 lg:sticky lg:top-[152px]">
          {groups.map((groupName) => {
            const list = TAB_ITEMS.filter((t) => t.group === groupName)
            return (
              <div key={groupName} className="space-y-1.5">
                <span className="block px-1 text-[10.5px] font-bold text-[#8A97A9]">
                  {groupName}
                </span>
                <div className="rounded-[16px] border border-brand-line bg-white overflow-hidden divide-y divide-[#F1F4F9] shadow-[0_8px_24px_rgba(15,42,82,0.035)]">
                  {list.map((tab) => {
                    const isActive = activeTab === tab.id
                    const countBadge =
                      tab.id === "orders"
                        ? orders.length
                        : tab.id === "addresses"
                          ? addresses.length
                          : tab.id === "tickets"
                            ? tickets.length
                            : tab.id === "favorites"
                              ? favoriteProducts.length
                              : 0
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => changeTab(tab.id)}
                        className={`w-full p-3 flex items-center justify-between gap-2.5 text-right transition-colors ${
                          isActive
                            ? "bg-[#F0F5FD] text-brand-primary"
                            : "text-brand-ink hover:bg-[#FAFBFD]"
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className={`w-8 h-8 rounded-[10px] grid place-items-center shrink-0 ${
                              isActive
                                ? "bg-brand-primary text-white"
                                : "bg-[#F2F6FC] text-[#5D6E85]"
                            }`}
                          >
                            <TabIcon id={tab.id} />
                          </span>
                          <div className="min-w-0">
                            <strong
                              className={`block text-[12px] leading-snug ${
                                isActive ? "font-black text-brand-primary" : "font-extrabold"
                              }`}
                            >
                              {tab.label}
                            </strong>
                            <span className="block text-[9.5px] text-[#8A97A9] truncate">
                              {tab.sub}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          {countBadge > 0 && (
                            <span className="min-w-[20px] h-[20px] px-1 rounded-full bg-[#EAF2FF] text-brand-primary text-[9.5px] font-black grid place-items-center tabular-nums">
                              {countBadge.toLocaleString("fa-IR")}
                            </span>
                          )}
                          <ChevronIcon className="w-3.5 h-3.5 text-[#9AA7B8] rotate-90" />
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </aside>

        {/* محتوای تب فعال */}
        <section className="p-5 lg:p-6 rounded-[18px] border border-brand-line bg-white shadow-[0_10px_28px_rgba(15,42,82,0.04)] min-h-[380px]">
          {activeTab === "profile" && (
            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div>
                <h2 className="text-[18px] font-black text-brand-ink">اطلاعات شخصی</h2>
                <p className="text-xs text-[#7D8BA0] mt-0.5">
                  نام، نام خانوادگی و مشخصات تکمیلی خود را جهت صدور دقیق‌تر فاکتور ویرایش کنید.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <label className="space-y-1 text-[11px] font-extrabold text-[#5F6F86]">
                  <span>نام</span>
                  <input
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="w-full h-11 px-3 rounded-[10px] border border-[#E1E7F0] text-xs outline-none focus:border-brand-primary"
                  />
                </label>
                <label className="space-y-1 text-[11px] font-extrabold text-[#5F6F86]">
                  <span>نام خانوادگی</span>
                  <input
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="w-full h-11 px-3 rounded-[10px] border border-[#E1E7F0] text-xs outline-none focus:border-brand-primary"
                  />
                </label>
                <label className="space-y-1 text-[11px] font-extrabold text-[#5F6F86]">
                  <span>شماره موبایل</span>
                  <input
                    dir="ltr"
                    disabled
                    value={user.phone || ""}
                    className="w-full h-11 px-3 rounded-[10px] border border-[#E1E7F0] bg-[#F7F9FC] text-[#7D8BA0] text-xs text-left font-mono"
                  />
                </label>
                <label className="space-y-1 text-[11px] font-extrabold text-[#5F6F86]">
                  <span>کد ملی (اختیاری)</span>
                  <input
                    dir="ltr"
                    inputMode="numeric"
                    maxLength={10}
                    value={nationalId}
                    onChange={(e) => setNationalId(e.target.value)}
                    placeholder="۱۰ رقم بدون خط تیره"
                    className="w-full h-11 px-3 rounded-[10px] border border-[#E1E7F0] text-xs text-left font-mono outline-none focus:border-brand-primary"
                  />
                </label>
                <label className="space-y-1 text-[11px] font-extrabold text-[#5F6F86]">
                  <span>تاریخ تولد شمسی (اختیاری)</span>
                  <input
                    dir="ltr"
                    value={birthDate}
                    onChange={(e) => setBirthDate(e.target.value)}
                    placeholder="1374/05/12"
                    className="w-full h-11 px-3 rounded-[10px] border border-[#E1E7F0] text-xs text-left font-mono outline-none focus:border-brand-primary"
                  />
                </label>
              </div>
              <button
                type="submit"
                disabled={profileBusy}
                className="h-11 px-6 rounded-xl bg-brand-primary hover:bg-brand-primary-hover text-white text-xs font-extrabold shadow-brand-btn disabled:opacity-50"
              >
                {profileBusy ? "در حال ذخیره..." : "ذخیره تغییرات"}
              </button>
            </form>
          )}

          {activeTab === "addresses" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-[18px] font-black text-brand-ink">آدرس‌های من</h2>
                  <p className="text-xs text-[#7D8BA0]">نشانی پیش‌فرض برای تحویل سفارش‌ها</p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddrForm((s) => !s)}
                  className="h-9 px-3.5 rounded-xl bg-brand-primary text-white text-xs font-extrabold inline-flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{showAddrForm ? "بستن" : "آدرس جدید"}</span>
                </button>
              </div>

              {showAddrForm && (
                <form
                  onSubmit={handleAddAddress}
                  className="p-4 rounded-2xl border border-[#DCE8F8] bg-[#F4F8FF] grid grid-cols-1 sm:grid-cols-2 gap-3"
                >
                  <input
                    required
                    value={addrTitle}
                    onChange={(e) => setAddrTitle(e.target.value)}
                    placeholder="عنوان (مثلاً فروشگاه / انبار) *"
                    className="h-10 px-3 rounded-xl border border-brand-line bg-white text-xs outline-none"
                  />
                  <input
                    required
                    value={addrProvince}
                    onChange={(e) => setAddrProvince(e.target.value)}
                    placeholder="استان *"
                    className="h-10 px-3 rounded-xl border border-brand-line bg-white text-xs outline-none"
                  />
                  <input
                    required
                    value={addrCity}
                    onChange={(e) => setAddrCity(e.target.value)}
                    placeholder="شهر *"
                    className="h-10 px-3 rounded-xl border border-brand-line bg-white text-xs outline-none"
                  />
                  <input
                    dir="ltr"
                    value={addrPostal}
                    onChange={(e) => setAddrPostal(e.target.value)}
                    placeholder="کد پستی"
                    className="h-10 px-3 rounded-xl border border-brand-line bg-white text-xs text-left outline-none"
                  />
                  <input
                    required
                    value={addrStreet}
                    onChange={(e) => setAddrStreet(e.target.value)}
                    placeholder="نشانی کامل *"
                    className="sm:col-span-2 h-10 px-3 rounded-xl border border-brand-line bg-white text-xs outline-none"
                  />
                  <button
                    type="submit"
                    className="sm:col-span-2 h-10 rounded-xl bg-brand-primary text-white text-xs font-extrabold"
                  >
                    ذخیره نشانی
                  </button>
                </form>
              )}

              {addresses.length === 0 ? (
                <p className="p-8 rounded-2xl border border-dashed border-brand-line bg-brand-pale text-center text-xs text-brand-muted">
                  هنوز نشانی ثبت نکرده‌اید.
                </p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {addresses.map((addr) => {
                    const active = selectedAddress?.id === addr.id
                    return (
                      <div
                        key={addr.id}
                        onClick={() => selectAddress(addr.id)}
                        className={`p-4 rounded-2xl border cursor-pointer flex items-start justify-between gap-2 transition-colors ${
                          active
                            ? "border-brand-primary bg-[#F0F5FD]"
                            : "border-brand-line bg-white hover:border-[#BFD5F5]"
                        }`}
                      >
                        <div className="space-y-1 text-xs">
                          <div className="flex items-center gap-2">
                            <strong className="text-brand-ink font-black">{addr.title}</strong>
                            {active && (
                              <span className="px-2 py-0.5 rounded-full bg-brand-primary text-white text-[9.5px] font-bold">
                                پیش‌فرض
                              </span>
                            )}
                          </div>
                          <p className="text-[#6D7E96]">
                            {addr.province}، {addr.city}، {addr.street}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            void deleteAddress(addr.id)
                          }}
                          className="text-[#8A97A9] hover:text-rose-600 p-1"
                          aria-label="حذف نشانی"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )}

          {activeTab === "orders" && (
            <div className="space-y-4">
              <div>
                <h2 className="text-[18px] font-black text-brand-ink">سفارش‌های من</h2>
                <p className="text-xs text-[#7D8BA0]">وضعیت سفارش‌ها و آپلود فیش واریزی</p>
              </div>

              {ordersLoading ? (
                <p className="p-8 text-center text-xs text-brand-muted">
                  در حال دریافت سفارش‌ها...
                </p>
              ) : orders.length === 0 ? (
                <div className="p-10 rounded-2xl border border-dashed border-brand-line bg-brand-pale text-center space-y-2.5">
                  <p className="text-xs text-brand-muted">هنوز سفارشی ثبت نشده است.</p>
                  <Link
                    href="/products"
                    className="inline-flex h-9 px-4 items-center rounded-xl bg-brand-primary text-white text-xs font-extrabold"
                  >
                    مشاهده فروشگاه
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {orders.map((order) => {
                    const isPaid = String(order.paymentStatus || "").toUpperCase() === "PAID"
                    const canPay =
                      !isPaid &&
                      !["CANCELLED", "REFUNDED"].includes(String(order.status || "").toUpperCase())
                    const isOpen = payOpenOrderId === order.id

                    return (
                      <div
                        key={order.id}
                        className="p-4 rounded-2xl border border-brand-line bg-[#FCFDFE] space-y-3 text-xs"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="space-y-1">
                            <strong className="text-brand-ink text-sm font-black block">
                              سفارش #{order.orderNumber}
                            </strong>
                            <span className="text-[#7D8BA0] block">
                              {new Date(order.createdAt).toLocaleDateString("fa-IR")}
                            </span>
                          </div>
                          <div className="text-left space-y-1">
                            <div className="flex items-center justify-end gap-1.5 flex-wrap">
                              <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#EAF2FF] text-brand-primary text-[10px] font-extrabold">
                                {getOrderStatusLabel(order.status)}
                              </span>
                              <span
                                className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                                  isPaid
                                    ? "bg-emerald-50 text-emerald-700"
                                    : "bg-amber-50 text-amber-800"
                                }`}
                              >
                                {getPaymentStatusLabel(order.paymentStatus)}
                              </span>
                            </div>
                            <strong className="block text-sm font-black text-brand-ink tabular-nums">
                              {formatPrice(Number(order.totalAmount) || 0)} تومان
                            </strong>
                          </div>
                        </div>

                        {canPay && (
                          <div className="pt-2.5 border-t border-[#EDF1F6] space-y-3">
                            <button
                              type="button"
                              onClick={() => {
                                setPayOpenOrderId(isOpen ? null : order.id)
                                setPayMode(isBankTransferMethod(order.paymentMethod) ? "card" : onlineGateways.length > 0 ? "online" : "card")
                                setReceiptFile(null)
                                setReceiptTracking("")
                                setReceiptError("")
                              }}
                              className="h-9 px-3.5 rounded-xl bg-brand-primary hover:bg-brand-primary-hover text-white text-[11px] font-extrabold inline-flex items-center gap-1.5 transition-colors"
                            >
                              <CreditCard className="w-3.5 h-3.5" />
                              <span>{isOpen ? "بستن بخش پرداخت" : "پرداخت سفارش"}</span>
                            </button>

                            {isOpen && (
                              <div className="space-y-3">
                                <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#F2F6FC] border border-[#E1E8F2]">
                                  {bankGateway && (
                                    <button
                                      type="button"
                                      onClick={() => setPayMode("card")}
                                      className={`h-8 rounded-lg text-[11px] font-extrabold inline-flex items-center justify-center gap-1 transition-all ${
                                        payMode === "card"
                                          ? "bg-white text-brand-primary shadow-sm"
                                          : "text-[#6D7E96]"
                                      }`}
                                    >
                                      <Upload className="w-3.5 h-3.5" />
                                      <span>کارت‌به‌کارت</span>
                                    </button>
                                  )}
                                  {onlineGateways.length > 0 && (
                                    <button
                                      type="button"
                                      onClick={() => setPayMode("online")}
                                      className={`h-8 rounded-lg text-[11px] font-extrabold inline-flex items-center justify-center gap-1 transition-all ${
                                        payMode === "online"
                                          ? "bg-white text-brand-primary shadow-sm"
                                          : "text-[#6D7E96]"
                                      }`}
                                    >
                                      <CreditCard className="w-3.5 h-3.5" />
                                      <span>درگاه بانکی</span>
                                    </button>
                                  )}
                                </div>

                                {payMode === "card" && bankGateway ? (
                                  <div className="space-y-2">
                                    <ReceiptUploadBox
                                      compact
                                      gateway={bankGateway}
                                      file={receiptFile}
                                      trackingNumber={receiptTracking}
                                      onFileChange={setReceiptFile}
                                      onTrackingChange={setReceiptTracking}
                                      error={receiptError}
                                    />
                                    <button
                                      type="button"
                                      disabled={receiptBusy || !receiptFile}
                                      onClick={() => void handleReceiptSubmit(order)}
                                      className="w-full sm:w-auto h-9 px-5 rounded-xl bg-brand-primary text-white text-xs font-extrabold disabled:opacity-50"
                                    >
                                      {receiptBusy ? "در حال ارسال..." : "ارسال فیش واریزی"}
                                    </button>
                                  </div>
                                ) : (
                                  <div className="space-y-2">
                                    {onlineGateways.length === 0 ? (
                                      <p className="text-[11px] text-[#7D8BA0]">
                                        در حال حاضر درگاه بانکی آنلاین فعالی ثبت نشده است.
                                      </p>
                                    ) : (
                                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                        {onlineGateways.map((gw) => {
                                          const busy = onlineBusyGateway === `${order.id}:${gw.id}`
                                          return (
                                            <button
                                              key={gw.id}
                                              type="button"
                                              disabled={Boolean(onlineBusyGateway)}
                                              onClick={() => void handleOnlinePay(order.id, gw.id)}
                                              className="h-10 px-4 rounded-xl border border-brand-primary bg-[#F4F8FF] hover:bg-brand-primary hover:text-white text-brand-primary text-xs font-extrabold flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
                                            >
                                              <CreditCard className="w-4 h-4" />
                                              <span>
                                                {busy ? "در حال انتقال..." : `پرداخت با ${gw.name}`}
                                              </span>
                                            </button>
                                          )
                                        })}
                                      </div>
                                    )}
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )}

          {activeTab === "tickets" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-[18px] font-black text-brand-ink">تیکت‌های پشتیبانی</h2>
                  <p className="text-xs text-[#7D8BA0]">
                    ثبت پیام برای واحد فروش، پیگیری سفارش و امور مالی
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setShowNewTicket((v) => !v)
                    setSelectedTicket(null)
                  }}
                  className="h-9 px-3.5 rounded-xl bg-brand-primary text-white text-xs font-extrabold inline-flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{showNewTicket ? "بستن فرم" : "تیکت جدید"}</span>
                </button>
              </div>

              {showNewTicket && (
                <form
                  onSubmit={handleCreateTicket}
                  className="p-4 rounded-2xl border border-[#DCE8F8] bg-[#F4F8FF] space-y-3"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      required
                      value={ticketSubject}
                      onChange={(e) => setTicketSubject(e.target.value)}
                      placeholder="موضوع تیکت *"
                      className="h-10 px-3 rounded-xl border border-brand-line bg-white text-xs outline-none"
                    />
                    <select
                      value={ticketDept}
                      onChange={(e) => setTicketDept(e.target.value as TicketDepartment)}
                      className="h-10 px-3 rounded-xl border border-brand-line bg-white text-xs outline-none"
                    >
                      <option value="SALES">فروش و همکاری</option>
                      <option value="SUPPORT">پشتیبانی سفارش</option>
                      <option value="BILLING">مالی و فاکتور</option>
                      <option value="TECHNICAL">فنی</option>
                    </select>
                  </div>
                  <textarea
                    required
                    rows={4}
                    value={ticketMessage}
                    onChange={(e) => setTicketMessage(e.target.value)}
                    placeholder="پیام یا پرسش خود را بنویسید..."
                    className="w-full p-3 rounded-xl border border-brand-line bg-white text-xs outline-none"
                  />
                  <button
                    type="submit"
                    disabled={ticketBusy}
                    className="h-10 px-5 rounded-xl bg-brand-primary text-white text-xs font-extrabold disabled:opacity-50"
                  >
                    {ticketBusy ? "در حال ثبت..." : "ثبت تیکت"}
                  </button>
                </form>
              )}

              {selectedTicket ? (
                <div className="space-y-3 p-4 rounded-2xl border border-brand-line bg-[#FCFDFE]">
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#EDF1F6]">
                    <div>
                      <strong className="text-sm font-black text-brand-ink block">
                        #{selectedTicket.ticketNumber} — {selectedTicket.subject}
                      </strong>
                      <span className="text-[10.5px] text-[#7D8BA0]">
                        {getTicketDepartmentLabel(selectedTicket.department)} ·{" "}
                        {getTicketStatusLabel(selectedTicket.status)}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedTicket(null)}
                      className="text-xs font-bold text-brand-primary hover:underline"
                    >
                      بازگشت به لیست
                    </button>
                  </div>

                  <div className="space-y-2.5 max-h-[420px] overflow-y-auto pl-1">
                    {(selectedTicket.messages || []).map((msg) => {
                      const isAdmin = msg.senderRole === "ADMIN"
                      const atts = Array.isArray(msg.attachments) ? msg.attachments : []
                      return (
                        <div
                          key={msg.id}
                          className={`p-3.5 rounded-xl text-xs leading-6 space-y-2 ${
                            isAdmin
                              ? "bg-[#EAF2FF] text-brand-ink mr-6"
                              : "bg-white border border-brand-line text-brand-ink ml-6"
                          }`}
                        >
                          <div className="flex items-center justify-between text-[10px] text-[#7D8BA0]">
                            <strong className={isAdmin ? "text-brand-primary" : ""}>
                              {isAdmin ? "پشتیبانی نورصادق" : "شما"}
                            </strong>
                            <span dir="ltr">{new Date(msg.createdAt).toLocaleString("fa-IR")}</span>
                          </div>

                          {msg.message && (
                            <p className="whitespace-pre-wrap">{msg.message}</p>
                          )}

                          {atts.length > 0 && (
                            <div className="space-y-2 pt-1">
                              {atts.map((att, idx) => {
                                const url = resolveMediaUrl(att.url, "")
                                if (!url) return null
                                const mime = (att.mimeType || "").toLowerCase()
                                const isAudio =
                                  mime.startsWith("audio/") ||
                                  /\.(webm|mp3|wav|ogg|m4a|aac)(\?|$)/i.test(url)
                                const isImage =
                                  mime.startsWith("image/") ||
                                  /\.(webp|jpg|jpeg|png|gif)(\?|$)/i.test(url)

                                if (isAudio) {
                                  return (
                                    <div
                                      key={att.id || `${msg.id}-audio-${idx}`}
                                      className="p-2.5 rounded-xl bg-white border border-[#C7DBF6] space-y-1.5"
                                    >
                                      <div className="flex items-center justify-between gap-2 text-[10.5px] text-[#526780]">
                                        <span className="inline-flex items-center gap-1.5 font-extrabold text-brand-primary">
                                          <Mic className="w-3.5 h-3.5" />
                                          <span>{att.name || "پیام صوتی"}</span>
                                        </span>
                                        <span className="tabular-nums">
                                          {att.duration
                                            ? `${Math.round(att.duration).toLocaleString("fa-IR")} ثانیه`
                                            : formatFileSize(att.size)}
                                        </span>
                                      </div>
                                      <audio
                                        controls
                                        preload="metadata"
                                        src={url}
                                        className="w-full h-9"
                                      />
                                    </div>
                                  )
                                }

                                if (isImage) {
                                  return (
                                    <a
                                      key={att.id || `${msg.id}-img-${idx}`}
                                      href={url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="block w-full max-w-[260px] rounded-xl overflow-hidden border border-[#C7DBF6] bg-white hover:opacity-95 transition-opacity"
                                    >
                                      {/* eslint-disable-next-line @next/next/no-img-element */}
                                      <img
                                        src={url}
                                        alt={att.name || "فایل تصویر ضمیمه"}
                                        className="w-full max-h-[200px] object-cover"
                                      />
                                      <div className="px-2.5 py-1.5 flex items-center justify-between gap-2 text-[10px] text-[#526780]">
                                        <span className="truncate">{att.name || "تصویر ضمیمه"}</span>
                                        <span className="shrink-0">{formatFileSize(att.size)}</span>
                                      </div>
                                    </a>
                                  )
                                }

                                return (
                                  <a
                                    key={att.id || `${msg.id}-file-${idx}`}
                                    href={url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    download={att.name || undefined}
                                    className="p-2.5 rounded-xl bg-white border border-[#C7DBF6] hover:border-brand-primary flex items-center justify-between gap-2.5 transition-colors"
                                  >
                                    <span className="inline-flex items-center gap-2 min-w-0">
                                      <span className="w-8 h-8 rounded-lg bg-[#EEF4FF] text-brand-primary grid place-items-center shrink-0">
                                        <Paperclip className="w-4 h-4" />
                                      </span>
                                      <span className="min-w-0">
                                        <strong className="block text-[11px] font-bold text-brand-ink truncate">
                                          {att.name || "فایل ضمیمه"}
                                        </strong>
                                        {att.size ? (
                                          <small className="text-[9.5px] text-[#7D8BA0]">
                                            {formatFileSize(att.size)}
                                          </small>
                                        ) : null}
                                      </span>
                                    </span>
                                    <Download className="w-4 h-4 text-brand-primary shrink-0" />
                                  </a>
                                )
                              })}
                            </div>
                          )}
                        </div>
                      )
                    })}
                  </div>

                  <form onSubmit={handleReplyTicket} className="flex gap-2 pt-2">
                    <input
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder="پاسخ خود را بنویسید..."
                      className="flex-1 h-10 px-3 rounded-xl border border-brand-line bg-white text-xs outline-none focus:border-brand-primary"
                    />
                    <button
                      type="submit"
                      disabled={replyBusy || !replyText.trim()}
                      className="h-10 px-4 rounded-xl bg-brand-primary text-white text-xs font-extrabold inline-flex items-center gap-1.5 disabled:opacity-50"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>ارسال</span>
                    </button>
                  </form>
                </div>
              ) : ticketsLoading ? (
                <p className="p-8 text-center text-xs text-brand-muted">
                  در حال دریافت تیکت‌ها...
                </p>
              ) : tickets.length === 0 ? (
                <div className="p-10 rounded-2xl border border-dashed border-brand-line bg-brand-pale text-center space-y-2">
                  <MessageSquare className="w-8 h-8 text-[#7FA6DC] mx-auto" />
                  <p className="text-xs text-brand-muted">هنوز تیکتی ثبت نکرده‌اید.</p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {tickets.map((tk) => (
                    <button
                      key={tk.id}
                      type="button"
                      onClick={() => void handleOpenTicket(tk.id)}
                      className="w-full p-4 rounded-2xl border border-brand-line bg-white hover:border-[#BFD5F5] flex items-center justify-between gap-3 text-right transition-colors"
                    >
                      <div className="space-y-1 min-w-0">
                        <strong className="text-xs font-black text-brand-ink block truncate">
                          {tk.subject}
                        </strong>
                        <span className="text-[10.5px] text-[#7D8BA0] block">
                          #{tk.ticketNumber} · {getTicketDepartmentLabel(tk.department)} ·{" "}
                          {new Date(tk.createdAt).toLocaleDateString("fa-IR")}
                        </span>
                      </div>
                      <span className="px-2.5 py-1 rounded-full bg-[#EAF2FF] text-brand-primary text-[10px] font-extrabold shrink-0">
                        {getTicketStatusLabel(tk.status)}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === "favorites" && (
            <div className="space-y-4">
              <div>
                <h2 className="text-[18px] font-black text-brand-ink">لیست علاقه‌مندی‌ها</h2>
                <p className="text-xs text-[#7D8BA0]">محصولاتی که نشان کرده‌اید</p>
              </div>
              {favoriteProducts.length === 0 ? (
                <div className="p-10 rounded-2xl border border-dashed border-brand-line bg-brand-pale text-center space-y-2">
                  <HeartIcon className="w-8 h-8 text-[#9BB7DE] mx-auto" />
                  <p className="text-xs text-brand-muted">لیست علاقه‌مندی‌های شما خالی است.</p>
                  <Link
                    href="/products"
                    className="inline-flex h-9 px-4 items-center rounded-xl bg-brand-primary text-white text-xs font-extrabold"
                  >
                    مشاهده فروشگاه
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {favoriteProducts.map((p) => (
                    <div
                      key={p.id}
                      className="p-3 rounded-2xl border border-brand-line bg-white flex items-center gap-3"
                    >
                      <Link
                        href={`/products/${encodeURIComponent(p.slug)}`}
                        className="relative w-16 h-16 rounded-xl overflow-hidden bg-brand-pale shrink-0"
                      >
                        <Image src={p.image} alt={p.title} fill sizes="64px" className="object-cover" />
                      </Link>
                      <div className="flex-1 min-w-0 space-y-1">
                        <Link
                          href={`/products/${encodeURIComponent(p.slug)}`}
                          className="text-xs font-extrabold text-brand-ink line-clamp-1 hover:text-brand-primary"
                        >
                          {p.title}
                        </Link>
                        <p className="text-[11px] font-black text-brand-primary tabular-nums">
                          {formatPrice(p.salePrice ?? p.basePrice)} تومان
                        </p>
                      </div>
                      <div className="flex flex-col gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => addItem(p, 1, p.variants[0])}
                          className="h-7 px-2.5 rounded-lg bg-brand-primary text-white text-[10px] font-extrabold"
                        >
                          افزودن
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleFavorite(p.id)}
                          className="h-7 px-2.5 rounded-lg bg-rose-50 text-rose-600 text-[10px] font-bold"
                        >
                          حذف
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === "notifications" && (
            <div className="space-y-4">
              <div>
                <h2 className="text-[18px] font-black text-brand-ink">اعلان‌ها</h2>
                <p className="text-xs text-[#7D8BA0]">اطلاع‌رسانی وضعیت سفارش‌ها و پاسخ تیکت‌ها</p>
              </div>
              <div className="p-4 rounded-2xl border border-[#DCE8F8] bg-[#F4F8FF] text-xs text-[#526780] leading-7 space-y-1">
                <strong className="text-brand-ink block font-black">وضعیت اطلاع‌رسانی</strong>
                <p>
                  تعداد سفارش‌های ثبت‌شده:{" "}
                  <strong>{orders.length.toLocaleString("fa-IR")}</strong> · تعداد تیکت‌ها:{" "}
                  <strong>{tickets.length.toLocaleString("fa-IR")}</strong>
                </p>
                <p>هر زمان وضعیت سفارش یا پاسخ تیکت تغییر کند، از طریق همین پنل قابل پیگیری است.</p>
              </div>
            </div>
          )}

          {activeTab === "terms" && (
            <div className="space-y-3 text-xs leading-8 text-[#526780]">
              <h2 className="text-[18px] font-black text-brand-ink">قوانین و حریم خصوصی</h2>
              <p>
                ثبت سفارش در فروشگاه نورصادق به منزله استعلام موجودی و نهایی‌سازی شرایط بسته‌بندی و ارسال است. برای سفارش‌های عمده، قیمت همکاری و زمان تحویل پس از بررسی توسط واحد فروش تأیید می‌شود.
              </p>
              <p>
                اطلاعات تماس، نشانی و سوابق سفارش شما صرفاً جهت پردازش سفارش، صدور فاکتور و پشتیبانی مشتریان استفاده می‌شود و در اختیار اشخاص ثالث قرار نمی‌گیرد.
              </p>
              <p>
                برای هماهنگی بیشتر می‌توانید از بخش{" "}
                <button
                  type="button"
                  onClick={() => changeTab("tickets")}
                  className="text-brand-primary font-extrabold hover:underline"
                >
                  تیکت‌ها و پشتیبانی
                </button>{" "}
                پیام ارسال کنید.
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

export default function AccountPage() {
  return (
    <Suspense
      fallback={<div className="p-10 text-center text-xs text-brand-muted">در حال بارگذاری...</div>}
    >
      <AccountContent />
    </Suspense>
  )
}

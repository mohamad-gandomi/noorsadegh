import type { Metadata, Viewport } from "next"
import { Toaster } from "sonner"
import "./globals.css"
import { CatalogProvider } from "@/context/CatalogContext"
import { AuthProvider } from "@/context/AuthContext"
import { CartProvider } from "@/context/CartContext"
import { MobileKeyboardHandler } from "@/components/layout/MobileKeyboardHandler"
import { AppShell } from "@/components/layout/AppShell"

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  interactiveWidget: "resizes-content",
  themeColor: "#0047AB",
}

export const metadata: Metadata = {
  title: {
    default: "نورصادق | تولید و پخش لوازم ریز آشپزخانه",
    template: "%s | نورصادق",
  },
  description:
    "تولید و پخش لوازم ریز آشپزخانه نورصادق؛ خرید عمده و تکی مطمئن، قیمت همکاری و ارسال به سراسر ایران.",
  icons: {
    icon: "/images/logo22.png",
    apple: "/images/logo22.png",
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="fa" dir="rtl">
      <head>
        <link rel="preload" href="/fonts/Modam-Regular.ttf" as="font" type="font/ttf" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/Modam-Bold.ttf" as="font" type="font/ttf" crossOrigin="anonymous" />
      </head>
      <body className="min-h-dvh bg-white text-brand-ink font-sans">
        <CatalogProvider>
          <AuthProvider>
            <CartProvider>
              <MobileKeyboardHandler />
              <AppShell>{children}</AppShell>
              <Toaster position="top-center" richColors dir="rtl" />
            </CartProvider>
          </AuthProvider>
        </CatalogProvider>
      </body>
    </html>
  )
}

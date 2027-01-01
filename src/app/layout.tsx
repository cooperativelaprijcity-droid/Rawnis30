import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans_Arabic } from "next/font/google";
import { CartProvider } from "@/modules/cart/cart-context";
import { LocaleProvider } from "@/modules/i18n/locale-context";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { MobileNav } from "@/components/MobileNav";
import "./globals.css";

const ibmArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-ibm-arabic",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Rawnis30 — سوق التعاونيات والصناعة التقليدية المغربية",
    template: "%s | Rawnis30",
  },
  description:
    "منصة رقمية مغربية تربط التعاونيات والحرفيين والمنتجين المحليين بالعملاء داخل المغرب وخارجه — النسخة التجريبية الأولى.",
};

export const viewport: Viewport = {
  themeColor: "#FFFFFF",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl" className={ibmArabic.variable}>
      <body className="flex min-h-screen flex-col font-sans">
        <LocaleProvider>
          <CartProvider>
            <Header />
            <main className="flex-1 pb-20 md:pb-0">{children}</main>
            <Footer />
            <MobileNav />
          </CartProvider>
        </LocaleProvider>
      </body>
    </html>
  );
}

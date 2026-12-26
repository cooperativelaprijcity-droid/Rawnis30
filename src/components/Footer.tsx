import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-sand-200 bg-sand-100/70">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div className="max-w-sm space-y-2.5">
            <p className="text-lg font-bold tracking-tight text-ink" dir="ltr">
              Rawnis30
            </p>
            <p className="text-sm leading-relaxed text-ink-muted">
              منصة رقمية مغربية مستقلة لربط التعاونيات والحرفيين والمنتجين المحليين
              بالعملاء داخل المغرب وخارجه.
            </p>
            <p className="inline-block rounded-lg border border-sand-200 bg-sand-50 px-3 py-1.5 text-xs text-ink-soft">
              نسخة أولية (المرحلة 1): المنتجات والأسعار المعروضة هي نماذج تجريبية
              للعرض فقط.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 text-sm sm:gap-12">
            <div className="space-y-3">
              <h3 className="font-semibold text-ink">تصفح</h3>
              <ul className="space-y-2 text-ink-muted">
                <li>
                  <Link href="/#catalog" className="hover:text-ink">
                    المنتجات
                  </Link>
                </li>
                <li>
                  <Link href="/#cooperatives" className="hover:text-ink">
                    التعاونيات
                  </Link>
                </li>
                <li>
                  <Link href="/cart" className="hover:text-ink">
                    سلة المشتريات
                  </Link>
                </li>
                <li>
                  <Link href="/orders" className="hover:text-ink">
                    متابعة طلباتي
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <h3 className="font-semibold text-ink">للبائعين</h3>
              <ul className="space-y-2 text-ink-muted">
                <li>
                  <Link href="/vendor" className="hover:text-ink">
                    تسجيل تعاونية أو حرفي
                  </Link>
                </li>
                <li>
                  <Link href="/vendor/dashboard" className="hover:text-ink">
                    لوحة البائع
                  </Link>
                </li>
                <li>
                  <Link href="/admin" className="hover:text-ink">
                    لوحة الإدارة
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-3 border-t border-sand-200/80 pt-6 text-xs text-ink-soft sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Rawnis30 — مشروع في مرحلة التأسيس.</p>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/privacy" className="hover:text-ink hover:underline">
              سياسة الخصوصية (مسودة)
            </Link>
            <Link href="/terms" className="hover:text-ink hover:underline">
              شروط الاستخدام (مسودة)
            </Link>
            <span>Mobile-First · العربية (RTL)</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

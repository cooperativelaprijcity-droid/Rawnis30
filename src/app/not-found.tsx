import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-md px-4 py-20 text-center">
      <p className="text-sm font-semibold text-clay">404</p>
      <h1 className="mt-2 text-2xl font-bold text-ink">الصفحة غير موجودة</h1>
      <p className="mt-2 text-sm text-ink-muted">
        الرابط الذي تحاول فتحه غير متوفر حالياً.
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex min-h-[44px] items-center rounded-full bg-ink px-6 text-sm font-semibold text-sand-50 hover:bg-clay"
      >
        العودة إلى الرئيسية
      </Link>
    </div>
  );
}

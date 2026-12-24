import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";
import { LoginForm } from "@/components/LoginForm";

export const metadata: Metadata = {
  title: "تسجيل الدخول",
  description: "تسجيل الدخول أو إنشاء حساب على منصة Rawnis30.",
};

export default function LoginPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-10 sm:px-6 sm:py-16">
      <div className="mb-6 text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-olive/30 bg-olive-light px-3 py-1 text-xs font-semibold text-olive">
          <ShieldCheck className="h-3.5 w-3.5" />
          <span>جلسة محمية (HttpOnly Cookie + scrypt)</span>
        </span>
        <h1 className="mt-4 text-2xl font-bold text-ink sm:text-3xl">
          حساب Rawnis30
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-muted">
          سجّل دخولك لإرسال طلب انضمام بائع أو متابعة طلباتك. تفعيل الصلاحيات
          يتم دائماً في الخادم (<span dir="ltr">RBAC</span>).
        </p>
      </div>

      <LoginForm />
    </div>
  );
}

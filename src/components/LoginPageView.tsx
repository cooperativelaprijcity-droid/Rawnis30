"use client";

import { ShieldCheck } from "lucide-react";
import { LoginForm } from "@/components/LoginForm";
import { useLocale } from "@/modules/i18n/locale-context";

export function LoginPageView() {
  const { t } = useLocale();
  return (
    <div className="mx-auto max-w-md px-4 py-10 sm:px-6 sm:py-16">
      <div className="mb-6 text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-olive/30 bg-olive-light px-3 py-1 text-xs font-semibold text-olive">
          <ShieldCheck className="h-3.5 w-3.5" />
          <span>{t.login.badge}</span>
        </span>
        <h1 className="mt-4 text-2xl font-bold text-ink sm:text-3xl">
          {t.login.title}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-muted">
          {t.login.subtitlePrefix}
          <span dir="ltr">RBAC</span>
          {t.login.subtitleSuffix}
        </p>
      </div>

      <LoginForm />
    </div>
  );
}

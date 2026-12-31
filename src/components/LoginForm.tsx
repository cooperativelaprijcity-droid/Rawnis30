"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, Lock, UserPlus } from "lucide-react";
import { useLocale } from "@/modules/i18n/locale-context";

type AuthMode = "login" | "register";

interface ApiErrorPayload {
  error?: {
    code?: string;
    message?: string;
    details?: Record<string, string[]>;
  };
}

export function LoginForm() {
  const router = useRouter();
  const { locale, t } = useLocale();
  const [mode, setMode] = useState<AuthMode>("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const ltrAlignClass = locale === "ar" ? "text-right" : "text-left";

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
    const payload =
      mode === "login"
        ? { email, password }
        : { name, email, password, phone: phone.trim() || undefined };

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const body = (await response.json().catch(() => ({}))) as ApiErrorPayload & {
        data?: { user?: { name?: string; role?: string } };
      };

      if (!response.ok) {
        const firstDetail = body.error?.details
          ? Object.values(body.error.details).flat()[0]
          : undefined;
        setErrorMessage(
          firstDetail ?? body.error?.message ?? t.login.genericError
        );
        return;
      }

      const role = body.data?.user?.role;
      setSuccessMessage(
        mode === "login" ? t.login.successLogin : t.login.successRegister
      );
      window.dispatchEvent(new Event("rawnis30:auth-changed"));
      router.refresh();
      if (role === "ADMIN" || role === "SUPER_ADMIN") {
        router.push("/admin");
      } else if (role === "VENDOR") {
        router.push("/vendor/dashboard");
      } else {
        router.push("/vendor");
      }
    } catch {
      setErrorMessage(t.login.networkError);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="rounded-3xl border border-sand-200 bg-white p-5 shadow-soft sm:p-8">
      <div className="mb-6 grid grid-cols-2 gap-2 rounded-2xl bg-sand-100 p-1">
        <button
          type="button"
          onClick={() => {
            setMode("login");
            setErrorMessage(null);
            setSuccessMessage(null);
          }}
          className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl text-sm font-semibold transition-colors ${
            mode === "login"
              ? "bg-white text-ink shadow-sm"
              : "text-ink-muted hover:text-ink"
          }`}
        >
          <Lock className="h-4 w-4" />
          <span>{t.login.tabLogin}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setMode("register");
            setErrorMessage(null);
            setSuccessMessage(null);
          }}
          className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl text-sm font-semibold transition-colors ${
            mode === "register"
              ? "bg-white text-ink shadow-sm"
              : "text-ink-muted hover:text-ink"
          }`}
        >
          <UserPlus className="h-4 w-4" />
          <span>{t.login.tabRegister}</span>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {mode === "register" && (
          <div>
            <label
              htmlFor="auth-name"
              className="mb-1.5 block text-sm font-semibold text-ink"
            >
              {t.login.nameLabel}
            </label>
            <input
              id="auth-name"
              type="text"
              required
              minLength={2}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t.login.namePlaceholder}
              className="min-h-[46px] w-full rounded-xl border border-sand-300 bg-sand-50/50 px-3.5 text-sm text-ink placeholder:text-ink-soft focus:border-clay focus:bg-white focus:outline-none focus:ring-2 focus:ring-clay/15"
            />
          </div>
        )}

        <div>
          <label
            htmlFor="auth-email"
            className="mb-1.5 block text-sm font-semibold text-ink"
          >
            {t.login.emailLabel}
          </label>
          <input
            id="auth-email"
            type="email"
            dir="ltr"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@example.com"
            className={`min-h-[46px] w-full rounded-xl border border-sand-300 bg-sand-50/50 px-3.5 text-sm text-ink placeholder:text-ink-soft focus:border-clay focus:bg-white focus:outline-none focus:ring-2 focus:ring-clay/15 ${ltrAlignClass}`}
          />
        </div>

        {mode === "register" && (
          <div>
            <label
              htmlFor="auth-phone"
              className="mb-1.5 block text-sm font-semibold text-ink"
            >
              {t.login.phoneLabel}
            </label>
            <input
              id="auth-phone"
              type="tel"
              dir="ltr"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="06 00 00 00 00"
              className={`min-h-[46px] w-full rounded-xl border border-sand-300 bg-sand-50/50 px-3.5 text-sm text-ink placeholder:text-ink-soft focus:border-clay focus:bg-white focus:outline-none focus:ring-2 focus:ring-clay/15 ${ltrAlignClass}`}
            />
          </div>
        )}

        <div>
          <label
            htmlFor="auth-password"
            className="mb-1.5 block text-sm font-semibold text-ink"
          >
            {t.login.passwordLabel}
          </label>
          <input
            id="auth-password"
            type="password"
            dir="ltr"
            required
            minLength={mode === "register" ? 8 : 1}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={
              mode === "register"
                ? t.login.passwordPlaceholderRegister
                : t.login.passwordPlaceholderLogin
            }
            className={`min-h-[46px] w-full rounded-xl border border-sand-300 bg-sand-50/50 px-3.5 text-sm text-ink placeholder:text-ink-soft focus:border-clay focus:bg-white focus:outline-none focus:ring-2 focus:ring-clay/15 ${ltrAlignClass}`}
          />
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-medium leading-relaxed text-red-800"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {successMessage && (
          <div
            role="status"
            className="flex items-start gap-2 rounded-xl border border-olive/30 bg-olive-light p-3 text-xs font-medium leading-relaxed text-olive"
          >
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{successMessage}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex min-h-[48px] w-full items-center justify-center rounded-full bg-ink px-6 text-sm font-semibold text-sand-50 transition-colors hover:bg-clay disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting
            ? t.login.submitting
            : mode === "login"
              ? t.login.submitLogin
              : t.login.submitRegister}
        </button>
      </form>

      <p className="mt-5 text-center text-xs leading-relaxed text-ink-soft">
        {t.login.demoFallbackPrefix} <span dir="ltr">DATABASE_URL</span>{" "}
        {t.login.orWord} <span dir="ltr">AUTH_SECRET</span>{" "}
        {t.login.demoFallbackMiddle}{" "}
        <Link href="/vendor" className="font-semibold text-clay underline">
          {t.login.vendorFormLink}
        </Link>{" "}
        {t.login.orWord}{" "}
        <Link href="/admin" className="font-semibold text-clay underline">
          {t.login.adminPreviewLink}
        </Link>
        .
      </p>
    </div>
  );
}

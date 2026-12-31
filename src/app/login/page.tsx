import type { Metadata } from "next";
import { LoginPageView } from "@/components/LoginPageView";

export const metadata: Metadata = {
  title: "تسجيل الدخول",
  description: "تسجيل الدخول أو إنشاء حساب على منصة Rawnis30.",
};

export default function LoginPage() {
  return <LoginPageView />;
}

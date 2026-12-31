import { AdminPageView } from "@/components/AdminPageView";

export const metadata = {
  title: "لوحة الإدارة (نسخة أولى تجريبية)",
  description:
    "نسخة أولى تجريبية لمراجعة طلبات انضمام التعاونيات والحرفيين وقائمة التحقق الميدانية في Rawnis30.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminPage() {
  return <AdminPageView />;
}

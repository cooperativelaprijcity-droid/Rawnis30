import { VendorDashboardPageView } from "@/components/VendorDashboardPageView";

export const metadata = {
  title: "لوحة البائع",
  description:
    "إدارة متجر التعاونية أو الحرفي، المنتجات، المخزون، وطلبات الدفع عند الاستلام (COD) من الهاتف.",
};

export default function VendorDashboardPage() {
  return <VendorDashboardPageView />;
}

import { OrdersPageView } from "@/components/OrdersPageView";

export const metadata = {
  title: "طلباتي",
  description: "متابعة حالة طلبات الدفع عند الاستلام (COD) على منصة Rawnis30.",
};

export default function OrdersPage() {
  return <OrdersPageView />;
}

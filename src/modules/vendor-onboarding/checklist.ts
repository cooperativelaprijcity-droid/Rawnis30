import type { FieldChecklistItem } from "./types";

/**
 * قائمة التحقق الميدانية الرسمية لقبول أول 5 إلى 10 تعاونيات أو حرفيين.
 * مبنية على وثيقة company-brain/partnerships/README.md.
 */
export const FIELD_VERIFICATION_CHECKLIST: FieldChecklistItem[] = [
  {
    id: "real-available-product",
    label: "المنتج حقيقي ومتوفر فعلياً",
    description:
      "تم التأكد من أن المنتجات جاهزة للتسليم وليست مجرد صور من الإنترنت أو طلبات غير مؤكدة.",
    requiredForApproval: true,
  },
  {
    id: "clear-final-price",
    label: "السعر النهائي والوحدة واضحان",
    description:
      "تحديد السعر بالدرهم المغربي مع الوحدة (مثلاً 100 مل، 500 غ، مقاس القطعة) وتأكيد شمول التغليف الأساسي أو لا.",
    requiredForApproval: true,
  },
  {
    id: "real-clear-photos",
    label: "صور حقيقية وواضحة للمنتج",
    description:
      "وجود صورتين أو أكثر ملتقطة بهاتف في ضوء طبيعي، بدون علامات مائية أو صور مقلدة.",
    requiredForApproval: true,
  },
  {
    id: "whatsapp-24h-response",
    label: "رقم واتساب متاح للرد خلال 24 ساعة",
    description:
      "تمت تجربة التواصل مع البائع والتأكد من التزامه بتأكيد توفر الطلب وتحديث المخزون يومياً.",
    requiredForApproval: true,
  },
  {
    id: "quality-cert-verified",
    label: "التحقق من ادعاءات الجودة أو الشهادات (إن وُجدت)",
    description:
      "إذا ذكر البائع عبارة «بيو/عضوي» أو شهادة ONSSA أو تعاونية مسجلة، يجب الاطلاع على الدليل قبل نشر أي وسم.",
    requiredForApproval: false,
    phaseNote: "إلزامي فقط إذا ذُكرت شهادة",
  },
  {
    id: "shipping-commission-agreement",
    label: "توثيق اتفاق مبدئي حول الشحن والعمولة والإرجاع",
    description:
      "اتفاق مكتوب وواضح (ولو عبر رسالة واتساب موثقة) يحدد من يتحمل التوصيل، سياسة الإرجاع، وتسوية مستحقات COD.",
    requiredForApproval: true,
  },
  {
    id: "packaging-and-storage",
    label: "جاهزية التغليف وحفظ المنتج",
    description:
      "التأكد من سلامة العبوات (خصوصاً الزجاجية والغذائية) لتجنب التلف أثناء النقل بين المدن.",
    requiredForApproval: false,
    phaseNote: "مستحسن للمنتجات الغذائية والهشة",
  },
];

export function createEmptyChecklist(): Record<string, boolean> {
  return FIELD_VERIFICATION_CHECKLIST.reduce<Record<string, boolean>>(
    (acc, item) => {
      acc[item.id] = false;
      return acc;
    },
    {}
  );
}

export function getChecklistProgress(checklist: Record<string, boolean>) {
  const total = FIELD_VERIFICATION_CHECKLIST.length;
  const completed = FIELD_VERIFICATION_CHECKLIST.filter(
    (item) => checklist[item.id]
  ).length;
  const requiredItems = FIELD_VERIFICATION_CHECKLIST.filter(
    (item) => item.requiredForApproval
  );
  const requiredCompleted = requiredItems.filter(
    (item) => checklist[item.id]
  ).length;
  const allRequiredDone = requiredCompleted === requiredItems.length;

  return {
    total,
    completed,
    requiredTotal: requiredItems.length,
    requiredCompleted,
    allRequiredDone,
  };
}

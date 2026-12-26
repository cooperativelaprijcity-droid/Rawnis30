import Link from "next/link";
import { ArrowLeft, MapPin, MessageCircle, ShieldCheck, Truck } from "lucide-react";
import { CatalogBrowser } from "@/components/CatalogBrowser";
import { getCategories, getProducts, getStores } from "@/modules/catalog/queries";

export const revalidate = 60;

export default async function HomePage() {
  const [categories, products, stores] = await Promise.all([
    getCategories(),
    getProducts(),
    getStores(),
  ]);

  return (
    <>
      {/* الواجهة الرئيسية (Hero) */}
      <section className="relative overflow-hidden border-b border-sand-200 bg-sand-100">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-10 sm:px-6 md:grid-cols-12 md:py-16">
          <div className="order-2 space-y-5 md:order-1 md:col-span-6">
            <p className="text-xs font-semibold tracking-wide text-clay">
              منصة التعاونيات والصناعة التقليدية المغربية
            </p>

            <h1 className="text-3xl font-bold leading-[1.22] tracking-tight text-ink sm:text-4xl lg:text-5xl">
              منتجات مغربية أصيلة، مباشرة من صُنّاعها إلى بيتك.
            </h1>

            <p className="max-w-lg text-base leading-relaxed text-ink-muted">
              تجمع <span className="font-semibold text-ink" dir="ltr">Rawnis30</span>{" "}
              التعاونيات والحرفيين والمنتجين المحليين في مساحة رقمية واحدة واضحة
              وسهلة من الهاتف — بقصة كل منتج ومصدره الحقيقي.
            </p>

            <div className="flex flex-col gap-3 pt-2 sm:flex-row">
              <a
                href="#catalog"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-ink px-6 text-sm font-semibold text-sand-50 transition-colors hover:bg-clay"
              >
                <span>تصفح النماذج</span>
                <ArrowLeft className="h-4 w-4" />
              </a>
              <Link
                href="/vendor"
                className="inline-flex min-h-[48px] items-center justify-center rounded-full border border-sand-300 bg-white/80 px-6 text-sm font-semibold text-ink transition-colors hover:bg-white"
              >
                انضم كتعاونية أو حرفي
              </Link>
            </div>

            <p className="text-xs text-ink-soft">
              المرحلة 1 (نسخة تجريبية للعرض): الطلبات والدفع عبر الاستلام (COD) بعد
              إطلاق أول تعاونيات فعلية.
            </p>
          </div>

          <div className="order-1 md:order-2 md:col-span-6">
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-sand-200/80 bg-white shadow-soft md:aspect-[5/4]">
              <img
                src="/images/hero-craft.jpg"
                alt="طاولة ورشة مغربية تقليدية مضاءة بالشمس تضم فخاراً وزيـت أركان ومنسوجاً صوفياً طبيعياً"
                className="h-full w-full object-cover object-left"
              />
            </div>
          </div>
        </div>
      </section>

      {/* تصفح المنتجات والبحث */}
      <CatalogBrowser
        categories={categories}
        products={products}
        stores={stores}
      />

      {/* قسم التعاونيات والحرفيين */}
      <section
        id="cooperatives"
        className="border-y border-sand-200 bg-sand-100/60 py-12 sm:py-16"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                التعاونيات والحرفيون
              </h2>
              <p className="mt-1.5 text-sm text-ink-muted">
                كل بائع يملك صفحة تعريفية تحكي قصة الإنتاج والمنطقة الجغرافية.
              </p>
            </div>
            <Link
              href="/vendor"
              className="text-sm font-semibold text-clay hover:underline"
            >
              قدّم ملف تعاونيتك ←
            </Link>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {stores.map((store) => (
              <Link
                key={store.slug}
                href={`/stores/${store.slug}`}
                className="group flex flex-col rounded-2xl border border-sand-200 bg-white p-5 transition-all hover:border-sand-300 hover:shadow-soft"
              >
                <span className="w-fit rounded-full bg-olive-light px-2.5 py-0.5 text-[11px] font-medium text-olive">
                  {store.kind === "COOPERATIVE" ? "تعاونية" : "حرفي / ورشة"}
                </span>
                <h3 className="mt-3 text-base font-bold text-ink transition-colors group-hover:text-clay">
                  {store.name}
                </h3>
                <p className="mt-1 flex items-center gap-1 text-xs text-ink-soft">
                  <MapPin className="h-3.5 w-3.5 shrink-0" />
                  <span>
                    {store.city} · {store.region}
                  </span>
                </p>
                <p className="mt-3 line-clamp-3 text-xs leading-relaxed text-ink-muted">
                  {store.story}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* كيف يعمل الطلب في النسخة الأولى */}
      <section
        id="how-it-works"
        className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16"
      >
        <div className="max-w-xl">
          <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            كيف يعمل الطلب في النسخة الأولى؟
          </h2>
          <p className="mt-1.5 text-sm text-ink-muted">
            بساطة ووضوح كاملان في البداية قبل إضافة الدفع الإلكتروني والشحن الآلي.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="space-y-3 border-t border-sand-300 pt-5">
            <MessageCircle className="h-6 w-6 text-clay" />
            <h3 className="text-lg font-bold text-ink">1. اختر المنتج وتأكد منه</h3>
            <p className="text-sm leading-relaxed text-ink-muted">
              أضف ما يعجبك إلى السلة أو شارك الرابط عبر واتساب، مع عرض السعر
              والمنطقة وطريقة الصنع بوضوح.
            </p>
          </div>

          <div className="space-y-3 border-t border-sand-300 pt-5">
            <ShieldCheck className="h-6 w-6 text-olive" />
            <h3 className="text-lg font-bold text-ink">2. تأكيد مباشر مع البائع</h3>
            <p className="text-sm leading-relaxed text-ink-muted">
              يُراجع الطلب يدوياً للتأكد من توفر الكمية وتكلفة التوصيل لمدينتك قبل
              الشحن.
            </p>
          </div>

          <div className="space-y-3 border-t border-sand-300 pt-5">
            <Truck className="h-6 w-6 text-ink" />
            <h3 className="text-lg font-bold text-ink">3. الدفع عند الاستلام</h3>
            <p className="text-sm leading-relaxed text-ink-muted">
              في المرحلة الأولى نعتمد الدفع عند الاستلام (COD) لبناء الثقة بين
              العميل والتعاونية.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}

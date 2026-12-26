import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Rawnis30 — سوق التعاونيات والصناعة التقليدية المغربية",
    short_name: "Rawnis30",
    description:
      "منصة رقمية مغربية تربط التعاونيات والحرفيين والمنتجين المحليين بالعملاء.",
    start_url: "/",
    display: "standalone",
    dir: "rtl",
    lang: "ar",
    background_color: "#FAF7F2",
    theme_color: "#FAF7F2",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}

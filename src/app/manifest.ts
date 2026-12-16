import type { MetadataRoute } from "next";
import palette from "@openboa/yogurt/palette";
import { pages } from "@/lib/site-pages";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: pages["/"].title,
    short_name: "OpenBoa",
    description: pages["/"].description,
    start_url: "/",
    display: "standalone",
    background_color: palette.color.neutral[100],
    theme_color: palette.color.neutral[100],
    icons: [
      {
        src: "/icon-192.png?v=2",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icon-512.png?v=2",
        sizes: "512x512",
        type: "image/png",
      },
      {
        src: "/maskable-icon-192.png?v=2",
        sizes: "192x192",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/maskable-icon-512.png?v=2",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}

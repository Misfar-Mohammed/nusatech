import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "NusaTech — Phones & Accessories Indonesia",
    short_name: "NusaTech",
    description:
      "Shop phones, earbuds, smartwatches, and chargers in Indonesia with live order tracking.",
    start_url: "/",
    display: "standalone",
    background_color: "#FFFFFF",
    theme_color: "#F26A10",
    icons: [
      {
        src: "/nusatech-orange-icon.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}

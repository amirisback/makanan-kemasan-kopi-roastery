import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Sangrai Nusantara Roastery",
    short_name: "SangraiNusantara",
    description:
      "Toko online kopi sangrai segar & makanan kemasan artisan Indonesia. Pilih berat, gilingan, langganan bulanan, dan checkout cepat.",
    start_url: "/",
    display: "standalone",
    background_color: "#faf6f0",
    theme_color: "#7c2d12",
    lang: "id",
    categories: ["food", "shopping"],
    icons: [
      {
        src: "/icon-192x192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/icon-192x192.svg",
        sizes: "192x192",
        type: "image/svg+xml",
      },
      {
        src: "/icon-512x512.svg",
        sizes: "512x512",
        type: "image/svg+xml",
      },
    ],
  };
}

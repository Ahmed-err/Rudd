import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Rudd — WhatsApp AI Booking Assistant",
    short_name: "Rudd",
    description: "AI receptionist that answers WhatsApp customers and books appointments.",
    start_url: "/dashboard",
    display: "standalone",
    background_color: "#f7faf9",
    theme_color: "#00704b",
    icons: [
      { src: "/brand/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/brand/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/brand/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}

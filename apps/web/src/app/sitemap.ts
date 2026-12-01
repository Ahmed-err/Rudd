import type { MetadataRoute } from "next";
import { LEGAL } from "@/lib/legal";

const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? "https://rudd.sarmadax.com";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: baseUrl, changeFrequency: "monthly", priority: 1 },
    { url: `${baseUrl}/terms`, lastModified: new Date(LEGAL.termsUpdated), changeFrequency: "yearly", priority: 0.3 },
    { url: `${baseUrl}/privacy`, lastModified: new Date(LEGAL.privacyUpdated), changeFrequency: "yearly", priority: 0.3 },
  ];
}

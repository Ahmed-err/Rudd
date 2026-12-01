import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { Geist, Noto_Sans_Arabic } from "next/font/google";
import { cn } from "@/lib/utils";
import { getLocale } from "@/lib/i18n/server";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist" });
const notoArabic = Noto_Sans_Arabic({ subsets: ["arabic"], variable: "--font-noto-arabic" });

const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "https://rudd.sarmadax.com";

const description =
  "Rudd is an AI receptionist for WhatsApp. It replies to customers in Arabic and English, offers real free times from your Google Calendar, books, reschedules and sends reminders.";

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: { default: "Rudd — WhatsApp AI Booking Assistant", template: "%s — Rudd" },
  description,
  applicationName: "Rudd",
  keywords: [
    "WhatsApp booking",
    "WhatsApp appointment bot",
    "AI receptionist",
    "appointment booking",
    "WhatsApp Business API",
    "حجز مواعيد واتساب",
    "مساعد حجز بالذكاء الاصطناعي",
  ],
  authors: [{ name: "Sarmadax" }],
  creator: "Sarmadax",
  openGraph: {
    type: "website",
    siteName: "Rudd",
    title: "Rudd — WhatsApp AI Booking Assistant",
    description,
    url: appUrl,
    locale: "en_US",
    alternateLocale: ["ar_EG"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Rudd — WhatsApp AI Booking Assistant",
    description,
  },
  robots: { index: true, follow: true },
  verification: {
    google: "0VD6NXatzINZ1sTog_Cj8ZlTYQwUcPeRHzPSWAy56gI",
  },
};

export const viewport: Viewport = {
  themeColor: "#00704b",
};


const RootLayout = async ({ children }: { children: ReactNode }) => {
  const locale = await getLocale();
  const dir = locale === "ar" ? "rtl" : "ltr";
  const htmlClass = cn("font-sans", geist.variable, notoArabic.variable);

  if (process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) {
    const { ClerkProvider } = await import("@clerk/nextjs");
    return (
      <ClerkProvider
        appearance={{
          variables: { colorPrimary: "#00704b", borderRadius: "0.75rem" },
          // Our pages show the Rudd logo above Clerk's forms, so Clerk shouldn't add a second one.
          layout: { logoPlacement: "none" },
        }}
      >
        <html lang={locale} dir={dir} className={htmlClass}>
          <body>{children}</body>
        </html>
      </ClerkProvider>
    );
  }

  return (
    <html lang={locale} dir={dir} className={htmlClass}>
      <body>{children}</body>
    </html>
  );
};

export default RootLayout;

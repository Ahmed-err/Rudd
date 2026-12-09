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


// Clerk forms sit inside our own layouts (AuthShell, onboarding), so they drop their card chrome
// and pick up the app's font and colours. cssLayerName lets Tailwind utilities override Clerk's CSS.
const clerkAppearance = {
  cssLayerName: "clerk",
  variables: {
    colorPrimary: "#00704b",
    colorText: "#14201d",
    colorTextSecondary: "#5b6b67",
    colorBackground: "#ffffff",
    colorInputBackground: "#ffffff",
    colorInputText: "#14201d",
    borderRadius: "0.625rem",
    fontFamily: "inherit",
    fontSize: "0.9375rem",
  },
  layout: {
    // Our layouts already show the Rudd logo.
    logoPlacement: "none" as const,
    socialButtonsVariant: "blockButton" as const,
  },
  elements: {
    rootBox: "w-full",
    cardBox: "w-full max-w-none rounded-none border-0 bg-transparent shadow-none",
    card: "gap-7 rounded-none border-0 bg-transparent px-0 pt-0 pb-2 shadow-none",
    header: "items-start text-start",
    headerTitle: "text-start text-2xl font-semibold tracking-tight",
    headerSubtitle: "text-start text-sm text-muted-foreground",
    socialButtonsBlockButton: "h-11 border border-solid border-input bg-card shadow-none hover:bg-accent",
    dividerLine: "bg-border",
    formFieldLabel: "font-medium",
    formFieldInput: "h-11 border border-solid border-input bg-card shadow-none focus:border-ring focus:ring-2 focus:ring-ring/30",
    formButtonPrimary: "h-11 bg-primary bg-none text-sm font-medium shadow-none hover:bg-primary/90",
    footer: "bg-transparent bg-none",
    footerAction: "justify-center",
    footerActionLink: "font-medium text-primary hover:text-primary/80",
  },
};

const RootLayout = async ({ children }: { children: ReactNode }) => {
  const locale = await getLocale();
  const dir = locale === "ar" ? "rtl" : "ltr";
  const htmlClass = cn("font-sans", geist.variable, notoArabic.variable);

  if (process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) {
    const { ClerkProvider } = await import("@clerk/nextjs");
    const { clerkArabic } = await import("@/lib/clerk-localization");
    return (
      <ClerkProvider
        {...(locale === "ar" ? { localization: clerkArabic } : {})}
        appearance={clerkAppearance}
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

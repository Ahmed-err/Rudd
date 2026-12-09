import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AuthShell } from "@/components/auth-shell";
import { getLocale, getT } from "@/lib/i18n/server";

export const metadata: Metadata = { title: "Get started", robots: { index: false, follow: false } };

const OnboardingLayout = async ({ children }: { children: ReactNode }) => {
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  return (
    <AuthShell t={t} locale={locale}>
      {children}
    </AuthShell>
  );
};

export default OnboardingLayout;

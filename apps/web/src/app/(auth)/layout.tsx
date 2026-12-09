import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AuthShell } from "@/components/auth-shell";
import { getLocale, getT } from "@/lib/i18n/server";

export const metadata: Metadata = { robots: { index: false, follow: true } };

const AuthLayout = async ({ children }: { children: ReactNode }) => {
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  return (
    <AuthShell t={t} locale={locale}>
      {children}
    </AuthShell>
  );
};

export default AuthLayout;

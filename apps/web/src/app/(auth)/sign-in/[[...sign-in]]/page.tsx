import type { Metadata } from "next";
import { SignIn } from "@clerk/nextjs";
import { getT } from "@/lib/i18n/server";

export const metadata: Metadata = { title: "Sign in" };

export default async function SignInPage() {
  if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) {
    const t = await getT();
    return <p className="text-center text-sm text-muted-foreground">{t.auth.notConfigured}</p>;
  }
  return <SignIn forceRedirectUrl="/dashboard" />;
}

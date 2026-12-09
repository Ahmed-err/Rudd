import type { Metadata } from "next";
import Link from "next/link";
import { SignUp } from "@clerk/nextjs";
import { getT } from "@/lib/i18n/server";

export const metadata: Metadata = { title: "Create account" };

export default async function SignUpPage() {
  const t = await getT();
  const a = t.auth;
  return (
    <div className="space-y-6">
      {process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ? (
        <SignUp forceRedirectUrl="/onboarding" />
      ) : (
        <p className="text-center text-sm text-muted-foreground">{a.notConfigured}</p>
      )}
      <p className="text-center text-xs leading-relaxed text-muted-foreground text-balance">
        {a.agreePrefix}{" "}
        <Link href="/terms" className="font-medium text-foreground underline-offset-4 hover:underline">
          {a.terms}
        </Link>
        {a.and}
        <Link href="/privacy" className="font-medium text-foreground underline-offset-4 hover:underline">
          {a.privacy}
        </Link>
        .
      </p>
    </div>
  );
}

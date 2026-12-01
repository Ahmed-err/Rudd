import type { Metadata } from "next";
import Link from "next/link";
import { SignIn } from "@clerk/nextjs";
import { BrandLogo } from "@/components/brand-logo";

export const metadata: Metadata = { title: "Sign in" };

export default function SignInPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-8 bg-background p-4">
      <Link href="/" aria-label="Rudd home">
        <BrandLogo name="Rudd" />
      </Link>
      <SignIn forceRedirectUrl="/dashboard" />
    </div>
  );
}

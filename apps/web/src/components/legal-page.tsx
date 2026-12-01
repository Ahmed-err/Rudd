import Link from "next/link";
import type { ReactElement, ReactNode } from "react";
import { BrandLogo } from "@/components/brand-logo";

type Props = { title: string; updated: string; children: ReactNode };

export const LegalPage = ({ title, updated, children }: Props): ReactElement => (
  <div className="min-h-screen bg-background">
    <header className="border-b bg-card">
      <div className="mx-auto flex h-16 max-w-3xl items-center justify-between px-6">
        <Link href="/" aria-label="Rudd home">
          <BrandLogo name="Rudd" />
        </Link>
        <nav className="flex gap-4 text-sm text-muted-foreground">
          <Link href="/terms" className="hover:text-foreground">Terms</Link>
          <Link href="/privacy" className="hover:text-foreground">Privacy</Link>
        </nav>
      </div>
    </header>
    <main className="mx-auto max-w-3xl px-6 py-12" dir="ltr" lang="en">
      <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
      <p className="mt-2 text-sm text-muted-foreground">Last updated: {updated}</p>
      <div className="mt-10 space-y-10">{children}</div>
    </main>
    <footer className="border-t">
      <div className="mx-auto flex max-w-3xl flex-wrap justify-between gap-3 px-6 py-6 text-sm text-muted-foreground">
        <span>© {new Date().getFullYear()} Sarmadax</span>
        <span className="flex gap-4">
          <Link href="/terms" className="hover:text-foreground">Terms of Service</Link>
          <Link href="/privacy" className="hover:text-foreground">Privacy Policy</Link>
        </span>
      </div>
    </footer>
  </div>
);

export const LegalSection = ({ id, title, children }: { id?: string; title: string; children: ReactNode }): ReactElement => (
  <section id={id} className="scroll-mt-20">
    <h2 className="text-lg font-semibold">{title}</h2>
    <div className="mt-3 space-y-3 text-[15px] leading-relaxed text-foreground/85 [&_a]:text-primary [&_a]:underline [&_li]:ps-1 [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:ps-5">
      {children}
    </div>
  </section>
);

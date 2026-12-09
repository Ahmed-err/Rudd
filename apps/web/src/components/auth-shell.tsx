import Link from "next/link";
import type { ReactElement, ReactNode } from "react";
import { ArrowLeft, Check } from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import { LanguageSwitcher } from "@/components/language-switcher";
import type { Locale, T } from "@/lib/i18n/translations";

type Props = { t: T; locale: Locale; children: ReactNode };

// Split layout for sign-in, sign-up and onboarding: brand story on the left, the form on the right.
export const AuthShell = ({ t, locale, children }: Props): ReactElement => {
  const a = t.auth;
  return (
    <div className="grid min-h-dvh bg-background lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <aside className="relative hidden overflow-hidden bg-primary p-12 text-primary-foreground lg:flex lg:flex-col lg:justify-between">
        <div className="pointer-events-none absolute -end-32 -top-32 size-96 rounded-full bg-white/5" aria-hidden />
        <div className="pointer-events-none absolute -bottom-40 -start-24 size-[28rem] rounded-full bg-white/5" aria-hidden />

        <Link href="/" aria-label={t.nav.brand} className="relative w-fit">
          <BrandLogo name={t.nav.brand} tone="light" />
        </Link>

        <div className="relative max-w-md space-y-6">
          <h2 className="text-3xl font-semibold leading-tight tracking-tight text-balance">{a.panelTitle}</h2>
          <p className="text-primary-foreground/80 text-pretty">{a.panelSubtitle}</p>
          <ul className="space-y-3">
            {a.points.map((point) => (
              <li key={point} className="flex items-center gap-3 text-sm">
                <span className="grid size-5 shrink-0 place-items-center rounded-full bg-white/15" aria-hidden>
                  <Check className="size-3.5" />
                </span>
                {point}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative max-w-sm space-y-2 text-sm" aria-hidden>
          <p className="ms-auto w-fit max-w-[85%] rounded-2xl rounded-se-sm bg-[oklch(0.92_0.06_150)] px-3 py-2 text-foreground">
            {a.chatCustomer}
          </p>
          <p className="w-fit max-w-[85%] rounded-2xl rounded-ss-sm bg-white px-3 py-2 text-foreground">{a.chatBot}</p>
        </div>
      </aside>

      <div className="flex min-h-dvh flex-col">
        <header className="flex h-16 items-center justify-between px-6 sm:px-10">
          <Link href="/" className="lg:hidden" aria-label={t.nav.brand}>
            <BrandLogo name={t.nav.brand} />
          </Link>
          <Link
            href="/"
            className="hidden items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground lg:inline-flex"
          >
            <ArrowLeft className="size-4 rtl:rotate-180" aria-hidden />
            {a.backHome}
          </Link>
          <LanguageSwitcher current={locale} className="w-auto" />
        </header>

        <main className="flex flex-1 items-center justify-center px-6 py-10 sm:px-10">
          <div className="w-full max-w-[25rem]">{children}</div>
        </main>

        <footer className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 px-6 pb-6 text-xs text-muted-foreground">
          <span>© {new Date().getFullYear()} Sarmadax</span>
          <Link href="/terms" className="hover:text-foreground">
            {a.terms}
          </Link>
          <Link href="/privacy" className="hover:text-foreground">
            {a.privacy}
          </Link>
        </footer>
      </div>
    </div>
  );
};

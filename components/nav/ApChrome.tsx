import Link from "next/link";
import { LogIn, LogOut, UserRound } from "lucide-react";
import { auth } from "@/auth";
import { signOutAction } from "@/app/actions/sign-out";
import { Logo } from "@/components/brand/Logo";
import { CookiePreferencesLink } from "@/components/consent/CookieBanner";
import { AP_CATALOG, AP_HOME, AP_PRACTICE_LABEL } from "@/lib/ap";

/** The AP track is English only: on AP pages the site header and footer switch to these. */
const AP_LINKS = [
  { href: AP_HOME, label: "My AP mocks" },
  { href: AP_CATALOG, label: "AP subjects" },
  { href: "/planlar", label: "Plans" },
];

const LEGAL = [
  { doc: "kullanim-kosullari", name: "Terms of Use" },
  { doc: "uyelik-sozlesmesi", name: "Membership Agreement" },
  { doc: "gizlilik-sozlesmesi", name: "Privacy Policy" },
  { doc: "cerez-politikasi", name: "Cookie Policy" },
  { doc: "iade-politikasi", name: "Refund Policy" },
];

export async function ApNavbar() {
  const session = await auth();
  return (
    <header lang="en" className="sticky top-0 z-50 border-b border-[color:var(--border)] bg-white/90 backdrop-blur-xl">
      <div className="mx-auto flex min-h-[64px] w-full max-w-[1440px] flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-2 sm:px-6 lg:px-8">
        <Link href={AP_HOME} className="flex shrink-0 items-center" aria-label="Netfener AP home">
          <Logo size={36} />
        </Link>
        <nav aria-label="AP" className="order-3 flex w-full gap-4 overflow-x-auto sm:order-none sm:w-auto sm:gap-6">
          {AP_LINKS.map((link) => (
            <Link key={link.href} href={link.href} className="whitespace-nowrap text-sm font-medium text-[color:var(--muted)] transition hover:text-[color:var(--brand)]">
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-1.5">
          {session?.user ? (
            <>
              <Link href={AP_HOME} className="ghost-button !min-h-8 !px-2" aria-label="My account" title="My account">
                <UserRound size={17} aria-hidden="true" />
              </Link>
              <form action={signOutAction}>
                <button type="submit" className="secondary-button !min-h-8 whitespace-nowrap !px-4 !py-1">
                  <LogOut size={15} aria-hidden="true" /> Sign out
                </button>
              </form>
            </>
          ) : (
            <Link href="/sign-in" className="primary-button !min-h-8 whitespace-nowrap !px-4 !py-1">
              <LogIn size={15} aria-hidden="true" /> Sign in
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}

export function ApFooter() {
  return (
    <footer lang="en" className="border-t border-[color:var(--border)] bg-[color:var(--brand-strong)] text-white/80">
      <div className="mx-auto grid w-full max-w-[1320px] gap-8 px-4 py-12 sm:grid-cols-3 sm:px-6 lg:px-8">
        <div>
          <Logo size={34} tone="dark" />
          <p className="mt-3 max-w-xs text-sm leading-6 text-white/55">Timed AP practice mocks, marked by Netfener teachers.</p>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[.16em] text-white/35">AP practice</p>
          <ul className="mt-4 space-y-2 text-sm text-white/70">
            {AP_LINKS.map((link) => (
              <li key={link.href}><Link href={link.href} className="transition hover:text-white">{link.label}</Link></li>
            ))}
            <li><Link href="/yardim" className="transition hover:text-white">Help</Link></li>
          </ul>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[.16em] text-white/35">Legal</p>
          <ul className="mt-4 space-y-2 text-sm text-white/70">
            {LEGAL.map((l) => (
              <li key={l.doc}><Link href={`/legal/${l.doc}`} className="transition hover:text-white">{l.name}</Link></li>
            ))}
            <li><CookiePreferencesLink className="text-left transition hover:text-white" label="Cookie preferences" /></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 px-4 py-5 text-center text-xs text-white/35 sm:px-6 lg:px-8">
        <p>{AP_PRACTICE_LABEL}</p>
        <p className="mt-1">© {new Date().getFullYear()} Netfener. All rights reserved.</p>
      </div>
    </footer>
  );
}

import Link from "next/link";
import { after } from "next/server";
import { auth } from "@/auth";
import { cartItemCount } from "@/server/services/cart.service";
import { favoriteProductIds } from "@/server/services/favorites.service";
import { recordVisit } from "@/server/services/visits.service";
import { MobileNavToggle } from "@/components/nav/MobileNavToggle";
import { signOutAction } from "@/app/actions/sign-out";
import { ChevronDown, Heart, LogIn, LogOut, Search, ShoppingCart, UserRound } from "lucide-react";
import { PLATFORM_EXAMS } from "@/lib/platform";
import { LEVELS } from "@/content/cambridge-tests/registry";
import { Logo } from "@/components/brand/Logo";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { PaletteSwitcher } from "@/components/theme/PaletteSwitcher";
import { getAuthContext } from "@/server/auth/context";
import { examCountdownBar } from "@/server/services/exam-interests.service";
import { ExamCountdownBar } from "@/components/exam-interests/ExamCountdownBar";

const CAMBRIDGE_HREF = "/cambridge/testler";
/** Every Cambridge exam, for the Cambridge submenu. */
const CAMBRIDGE_LINKS = LEVELS.map((level) => ({ href: `${CAMBRIDGE_HREF}#${level.id}`, label: level.name, note: level.age }));

const NAV_LINKS = [
  { href: "/exams", label: "Sınavlar" },
  { href: CAMBRIDGE_HREF, label: "Cambridge" },
  { href: "/denemeler", label: "Denemeler" },
  { href: "/kaynaklar/e-kitaplar", label: "E-kitaplar" },
  { href: "/group-lessons", label: "Grup Dersleri" },
  { href: "/planlar", label: "Planlar" },
  { href: "/kocluk", label: "Koçluk" },
];

const YOKDIL_LINKS = [
  { href: "/exams/yokdil-sosyal-bilimler", label: "Sosyal Bilimler" },
  { href: "/exams/yokdil-saglik-bilimleri", label: "Sağlık Bilimleri" },
  { href: "/exams/yokdil-fen-bilimleri", label: "Fen Bilimleri" },
] as const;

export async function Navbar() {
  const session = await auth();
  const userId = session?.user?.id;
  const cartCount = await cartItemCount(userId).catch(() => 0);
  const favoriteCount = (await favoriteProductIds(userId).catch(() => new Set<string>())).size;
  // Every signed-in page view counts toward İlerleme Raporu → Site Ziyaret Sıklığı.
  if (userId) after(() => recordVisit(userId));
  // Learners who picked their exams see a countdown to each one on every page.
  const viewer = userId ? await getAuthContext() : null;
  const bar = viewer?.role === "STUDENT" ? await examCountdownBar(viewer.id).catch(() => null) : null;
  return (
    <header className="sticky top-0 z-50 border-b border-[color:var(--border)] bg-white/90 backdrop-blur-xl">
      <div className="mx-auto flex h-[76px] w-full max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex shrink-0 items-center" aria-label="Netfener ana sayfa">
          <Logo size={40} />
        </Link>
        <nav className="hidden items-center gap-4 xl:flex xl:gap-[18px] 2xl:gap-6">
          <div className="group relative">
            <Link href="/exams" className="flex items-center gap-1 whitespace-nowrap py-6 text-sm font-medium text-[color:var(--muted)] transition hover:text-[color:var(--brand)]">Sınavlar <ChevronDown size={15} /></Link>
            <div className="invisible absolute -left-4 top-full w-[620px] translate-y-2 rounded-2xl border border-[color:var(--border)] bg-white p-2 opacity-0 shadow-xl transition group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100">
              <div className="grid grid-cols-5 gap-2 p-2">
                {PLATFORM_EXAMS.map((exam) => <Link key={exam.slug} href={`/exams/${exam.slug}`} className="rounded-2xl p-3 text-base font-semibold transition hover:brightness-95" style={{ background: exam.soft, color: exam.color }}>{exam.name}</Link>)}
              </div>
            </div>
          </div>
          <div className="group relative">
            <Link href={CAMBRIDGE_HREF} className="flex items-center gap-1 whitespace-nowrap py-6 text-sm font-medium text-[color:var(--muted)] transition hover:text-[color:var(--brand)]">Cambridge <ChevronDown size={15} /></Link>
            <div className="invisible absolute -left-4 top-full w-72 translate-y-2 rounded-2xl border border-[color:var(--border)] bg-white p-2 opacity-0 shadow-xl transition group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100">
              {CAMBRIDGE_LINKS.map((link) => (
                <Link key={link.href} href={link.href} className="flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-amber-50">
                  <span>{link.label}</span>
                  <span className="text-xs font-medium text-[color:var(--muted)]">{link.note}</span>
                </Link>
              ))}
              <Link href={CAMBRIDGE_HREF} className="mt-1 flex items-center justify-between rounded-xl bg-amber-50 px-3 py-2.5 text-sm font-bold text-amber-700 hover:bg-amber-100">Tüm Cambridge testleri <span aria-hidden="true">→</span></Link>
            </div>
          </div>
          {NAV_LINKS.filter((link) => link.href !== "/exams" && link.href !== CAMBRIDGE_HREF).map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="whitespace-nowrap text-sm font-medium text-[color:var(--muted)] transition hover:text-[color:var(--brand)]"
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="hidden shrink-0 flex-col items-end gap-0.5 xl:flex">
          {/* One account button: "Giriş Yap" for visitors (the sign-in page offers sign-up), "Çıkış Yap" once signed in. */}
          {session?.user ? (
            <form action={signOutAction}>
              <button type="submit" className="secondary-button !min-h-8 whitespace-nowrap !px-4 !py-1">
                <LogOut size={15} aria-hidden="true" /> Çıkış Yap
              </button>
            </form>
          ) : (
            <Link href="/sign-in" className="primary-button !min-h-8 whitespace-nowrap !px-4 !py-1">
              <LogIn size={15} aria-hidden="true" /> Giriş Yap
            </Link>
          )}
          <div className="flex items-center gap-0.5 [&_.ghost-button]:!min-h-8 [&_.ghost-button]:!py-1 [&_.ghost-button]:!px-2 [&_button.h-10]:!h-8 [&_button.h-10]:!w-8">
            <PaletteSwitcher />
            <ThemeToggle />
            <Link href="/ara" className="ghost-button" aria-label="Sitede ara">
              <Search size={17} aria-hidden="true" />
            </Link>
            {session?.user ? (
              <Link href="/dashboard" className="ghost-button" aria-label="Hesabım" title="Hesabım">
                <UserRound size={17} aria-hidden="true" />
              </Link>
            ) : null}
            <Link
              href="/dashboard/favoriler"
              className="ghost-button relative"
              aria-label={favoriteCount ? `Favorilerim (${favoriteCount} ürün)` : "Favorilerim"}
            >
              <Heart size={17} aria-hidden="true" />
              {favoriteCount ? (
                <span className="absolute -right-1 -top-1 grid min-w-4 place-items-center rounded-full bg-[color:var(--accent)] px-1 text-[10px] font-semibold leading-4 text-white">
                  {favoriteCount}
                </span>
              ) : null}
            </Link>
            <Link
              href="/cart"
              className="ghost-button relative gap-1.5 whitespace-nowrap"
              aria-label={cartCount ? `Sepet (${cartCount} ürün)` : "Sepet"}
            >
              <ShoppingCart size={17} aria-hidden="true" />
              Sepet
              {cartCount ? (
                <span className="absolute -right-1 -top-1 grid min-w-4 place-items-center rounded-full bg-[color:var(--accent)] px-1 text-[10px] font-semibold leading-4 text-white">
                  {cartCount}
                </span>
              ) : null}
            </Link>
          </div>
        </div>
        <div className="flex items-center gap-1 xl:hidden">
          <Link href="/ara" className="ghost-button px-2" aria-label="Sitede ara">
            <Search size={18} aria-hidden="true" />
          </Link>
          <PaletteSwitcher />
          <ThemeToggle />
          <MobileNavToggle
            links={NAV_LINKS}
            isSignedIn={Boolean(session?.user)}
            cartCount={cartCount}
            favoriteCount={favoriteCount}
            examLinks={PLATFORM_EXAMS.map((exam) => ({ href: `/exams/${exam.slug}`, label: exam.name }))}
            cambridgeLinks={[...CAMBRIDGE_LINKS, { href: CAMBRIDGE_HREF, label: "Tüm Cambridge testleri", note: "" }]}
            yokdilLinks={YOKDIL_LINKS}
          />
        </div>
      </div>
      {bar?.items.length ? <ExamCountdownBar items={bar.items} initialDays={bar.initialDays} /> : null}
    </header>
  );
}

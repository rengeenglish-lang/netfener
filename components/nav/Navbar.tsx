import Link from "next/link";
import { after } from "next/server";
import { auth } from "@/auth";
import { cartItemCount } from "@/server/services/cart.service";
import { favoriteProductIds } from "@/server/services/favorites.service";
import { recordVisit } from "@/server/services/visits.service";
import { MobileNavToggle } from "@/components/nav/MobileNavToggle";
import { signOutAction } from "@/app/actions/sign-out";
import { Heart, LogIn, LogOut, MessageCircle, Search, ShoppingCart, UserRound } from "lucide-react";
import { FamilyProfileBar } from "@/components/family/FamilyProfileBar";
import { db } from "@/server/db";
import { Logo } from "@/components/brand/Logo";
import { getAuthContext } from "@/server/auth/context";
import { countUnreadForStaff, countUnreadForStudent } from "@/server/services/chat.service";
import { examCountdownBar } from "@/server/services/exam-interests.service";
import { ExamCountdownBar } from "@/components/exam-interests/ExamCountdownBar";
import { LanguageSwitch } from "@/components/i18n/LanguageSwitch";
import { getLocale } from "@/lib/i18n-server";
import { t, type Locale } from "@/lib/i18n";


// Sınavlar opens the exam cards (/exams), each with an Ekle button; no dropdown.
const navLinks = (locale: Locale) => [
  { href: "/exams", label: t(locale, "Sınavlar", "Exams") },
  // Free and open to everyone, no account needed.
  { href: "/seviye-testi", label: t(locale, "Seviye Testi", "Level Test") },
  { href: "/kaynaklar/e-kitaplar", label: t(locale, "E-kitaplar", "E-books") },
  { href: "/group-lessons", label: t(locale, "Grup Dersleri", "Group Lessons") },
  { href: "/planlar", label: t(locale, "Planlar", "Plans") },
  { href: "/kocluk", label: t(locale, "Koçluk", "Coaching") },
];

export async function Navbar() {
  const locale = await getLocale();
  const NAV_LINKS = navLinks(locale);
  const session = await auth();
  const userId = session?.user?.id;
  const cartCount = await cartItemCount(userId).catch(() => 0);
  const favoriteCount = (await favoriteProductIds(userId).catch(() => new Set<string>())).size;
  // Every signed-in page view counts toward İlerleme Raporu → Site Ziyaret Sıklığı.
  if (userId) after(() => recordVisit(userId));
  // Learners who picked their exams see a countdown to each one on every page.
  const viewer = userId ? await getAuthContext() : null;
  const bar = viewer?.role === "STUDENT" ? await examCountdownBar(viewer.id).catch(() => null) : null;
  // Inside a family member's profile (Gold): say whose dashboard this is, with a way back.
  // Messages: staff open the team inbox, everyone else their chat with Netfener; the badge counts unread messages.
  const isStaff = viewer ? ["TEACHER", "ADMIN", "SUPER_ADMIN"].includes(viewer.role) : false;
  const messagesHref = isStaff ? "/admin/mesajlar" : "/dashboard/mesajlar";
  const unreadMessages = viewer ? await (isStaff ? countUnreadForStaff() : countUnreadForStudent(viewer.id)).catch(() => 0) : 0;
  const messagesLabel = unreadMessages ? t(locale, `Mesajlar (${unreadMessages} okunmamış)`, `Messages (${unreadMessages} unread)`) : t(locale, "Mesajlar", "Messages");
  const messagesLink = (className: string, size: number) => viewer ? (
    <Link href={messagesHref} className={`${className} relative`} aria-label={messagesLabel} title={messagesLabel}>
      <MessageCircle size={size} aria-hidden="true" />
      {unreadMessages ? (
        <span className="absolute -right-1 -top-1 grid min-w-4 place-items-center rounded-full bg-[color:var(--danger,#dc2626)] px-1 text-[10px] font-semibold leading-4 text-white">
          {unreadMessages > 99 ? "99+" : unreadMessages}
        </span>
      ) : null}
    </Link>
  ) : null;
  const familyOwner = viewer?.familyOwnerId ? await db.user.findUnique({ where: { id: viewer.familyOwnerId }, select: { id: true, name: true } }) : null;
  return (
    <header className="site-navigation sticky top-0 z-50 border-b border-[color:var(--border)] bg-white/90 backdrop-blur-xl">
      <div className="mx-auto flex h-[76px] w-full max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex shrink-0 items-center" aria-label={t(locale, "Netfener ana sayfa", "Netfener home")}>
          <Logo size={40} />
        </Link>
        <nav className="hidden items-center gap-4 xl:flex xl:gap-[18px] 2xl:gap-6">
          {NAV_LINKS.map((link) => (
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
          {/* Visitors: "Giriş Yap" and "Ücretsiz üye ol" (everyone starts on the free plan); "Çıkış Yap" once signed in. */}
          {session?.user ? (
            <form action={signOutAction}>
              <button type="submit" className="secondary-button !min-h-8 whitespace-nowrap !px-4 !py-1">
                <LogOut size={15} aria-hidden="true" /> {t(locale, "Çıkış Yap", "Sign out")}
              </button>
            </form>
          ) : (
            <div className="flex items-center gap-2">
              <Link href="/sign-in" className="secondary-button !min-h-8 whitespace-nowrap !px-4 !py-1">
                <LogIn size={15} aria-hidden="true" /> {t(locale, "Giriş Yap", "Sign in")}
              </Link>
              <Link href="/register" className="primary-button !min-h-8 whitespace-nowrap !px-4 !py-1">
                {t(locale, "Ücretsiz üye ol", "Sign up free")}
              </Link>
            </div>
          )}
          <div className="flex items-center gap-0.5 [&_.ghost-button]:!min-h-8 [&_.ghost-button]:!py-1 [&_.ghost-button]:!px-2 [&_button.h-10]:!h-8 [&_button.h-10]:!w-8">
            <LanguageSwitch className="mr-1" />
            <Link href="/ara" className="ghost-button" aria-label={t(locale, "Sitede ara", "Search the site")}>
              <Search size={17} aria-hidden="true" />
            </Link>
            {session?.user ? (
              <Link href="/dashboard" className="ghost-button" aria-label={t(locale, "Hesabım", "My account")} title={t(locale, "Hesabım", "My account")}>
                <UserRound size={17} aria-hidden="true" />
              </Link>
            ) : null}
            <Link
              href="/dashboard/favoriler"
              className="ghost-button relative"
              aria-label={favoriteCount ? t(locale, `Favorilerim (${favoriteCount} ürün)`, `My favourites (${favoriteCount} items)`) : t(locale, "Favorilerim", "My favourites")}
            >
              <Heart size={17} aria-hidden="true" />
              {favoriteCount ? (
                <span className="absolute -right-1 -top-1 grid min-w-4 place-items-center rounded-full bg-[color:var(--accent)] px-1 text-[10px] font-semibold leading-4 text-white">
                  {favoriteCount}
                </span>
              ) : null}
            </Link>
            {messagesLink("ghost-button", 17)}
            <Link
              href="/cart"
              className="ghost-button relative gap-1.5 whitespace-nowrap"
              aria-label={cartCount ? t(locale, `Sepet (${cartCount} ürün)`, `Cart (${cartCount} items)`) : t(locale, "Sepet", "Cart")}
            >
              <ShoppingCart size={17} aria-hidden="true" />
              {t(locale, "Sepet", "Cart")}
              {cartCount ? (
                <span className="absolute -right-1 -top-1 grid min-w-4 place-items-center rounded-full bg-[color:var(--accent)] px-1 text-[10px] font-semibold leading-4 text-white">
                  {cartCount}
                </span>
              ) : null}
            </Link>
          </div>
        </div>
        <div className="flex items-center gap-1 xl:hidden">
          <Link href="/ara" className="ghost-button px-2" aria-label={t(locale, "Sitede ara", "Search the site")}>
            <Search size={18} aria-hidden="true" />
          </Link>
          {messagesLink("ghost-button px-2", 18)}
          <MobileNavToggle
            links={NAV_LINKS}
            isSignedIn={Boolean(session?.user)}
            cartCount={cartCount}
            favoriteCount={favoriteCount}
          />
        </div>
      </div>
      {viewer && familyOwner ? <FamilyProfileBar memberName={viewer.name} ownerId={familyOwner.id} ownerName={familyOwner.name} /> : null}
      {bar?.items.length ? <ExamCountdownBar items={bar.items} initialDays={bar.initialDays} /> : null}
    </header>
  );
}

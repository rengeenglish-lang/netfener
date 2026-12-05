import { NavigationLink } from "@/components/nav/NavigationLink";
import { InterfaceSwitcher } from "@/components/theme/InterfaceSwitcher";
import { CambridgeAccountNav } from "@/components/cambridge/CambridgeAccountNav";
import { StudentTour, TourStartButton } from "@/components/dashboard/StudentTour";
import { db } from "@/server/db";
import Link from "next/link";
import { after } from "next/server";
import { auth } from "@/auth";
import { cartItemCount } from "@/server/services/cart.service";
import { favoriteProductIds } from "@/server/services/favorites.service";
import { recordVisit } from "@/server/services/visits.service";
import { MobileNavToggle } from "@/components/nav/MobileNavToggle";
import { Search, ShoppingCart } from "lucide-react";
import { PLATFORM_EXAMS } from "@/lib/platform";
import { Logo } from "@/components/brand/Logo";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { PaletteSwitcher } from "@/components/theme/PaletteSwitcher";
import { getAuthContext } from "@/server/auth/context";
import { examCountdownBar } from "@/server/services/exam-interests.service";
import { ExamCountdownBar } from "@/components/exam-interests/ExamCountdownBar";
import { ResourcesMenu } from "@/components/nav/ResourcesMenu";

const NAV_LINKS = [
  { href: "/konu-anlatim", label: "Ücretsiz Öğren" },
  { href: "/exams", label: "Sınavlar" },
  { href: "/denemeler", label: "Denemeler" },
  { href: "/group-lessons", label: "Grup Dersleri" },
  { href: "/planlar", label: "Planlar" },

];

const RESOURCE_LINKS = [
  { href: "/kocluk", label: "Çalışma planı ve koçluk" },
  { href: "/yardim", label: "Yardım ve destek" },
  { href: "/kaynaklar", label: "Tüm kaynaklar" },
  { href: "/kaynaklar/e-kitaplar", label: "E-kitaplar" },
  { href: "/sozluk", label: "Sözlük" },
  { href: "/thesaurus", label: "Thesaurus" },
  { href: "/tools/free-resources", label: "Ücretsiz kaynaklar" },
  { href: "/blog", label: "Blog" },
];

const YOKDIL_LINKS = [
  { href: "/exams/yokdil-sosyal-bilimler", label: "Sosyal Bilimler" },
  { href: "/exams/yokdil-saglik-bilimleri", label: "Sağlık Bilimleri" },
  { href: "/exams/yokdil-fen-bilimleri", label: "Fen Bilimleri" },
] as const;

export async function Navbar() {
  const session = await auth();
  const userId = session?.user?.id;
  const viewer = userId ? await getAuthContext(true) : null;
  if (viewer?.examAccessScope === "CAMBRIDGE_ONLY") return <CambridgeAccountNav />;
  const cartCount = await cartItemCount(userId).catch(() => 0);
  const favoriteCount = (await favoriteProductIds(userId).catch(() => new Set<string>())).size;
  // Every signed-in page view counts toward İlerleme Raporu → Site Ziyaret Sıklığı.
  if (userId) after(() => recordVisit(userId));
  // Learners who picked their exams see a countdown to each one on every page.
  const bar = viewer?.role === "STUDENT" ? await examCountdownBar(viewer.id).catch(() => null) : null;
  const tourGoal = viewer?.role === "STUDENT" ? await db.examGoal.findFirst({ where: { userId: viewer.id, isActive: true }, orderBy: { createdAt: "desc" }, select: { examType: { select: { slug: true, name: true } } } }) : null;
  return (
    <><header className="site-navigation sticky top-0 z-50 border-b border-[color:var(--border)] bg-white/90 backdrop-blur-xl">
      <div className="mx-auto flex h-[76px] w-full max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex shrink-0 items-center" aria-label="Netfener ana sayfa">
          <Logo size={40} />
        </Link>
        <nav aria-label="Ana gezinme" className="hidden items-center gap-1 xl:flex xl:gap-2">
          <ResourcesMenu label="Sınavını seç" links={[...PLATFORM_EXAMS.map(exam => ({ href: `/exams/${exam.slug}`, label: exam.name })), { href: "/cambridge/testler", label: "Cambridge · Starters–B1" }, { href: "/exams", label: "Tüm sınavları karşılaştır" }]} />
          {NAV_LINKS.filter((link) => link.href !== "/exams").map((link) => (
            <NavigationLink key={link.href} href={link.href}>{link.label}</NavigationLink>
          ))}
          <ResourcesMenu links={RESOURCE_LINKS} />
        </nav>
        <div className="hidden shrink-0 items-center gap-2 xl:flex">
          <Link href="/ara" className="ghost-button px-2.5" aria-label="Sitede ara">
            <Search size={18} aria-hidden="true" />
          </Link>
          <Link
            href="/cart"
            className="ghost-button relative gap-2 whitespace-nowrap"
            aria-label={cartCount ? `Sepet (${cartCount} ürün)` : "Sepet"}
          >
            <ShoppingCart size={18} aria-hidden="true" />
            Sepet
            {cartCount ? (
              <span className="absolute -right-1.5 -top-1.5 grid min-w-5 place-items-center rounded-full bg-[color:var(--accent)] px-1 text-[10px] font-semibold leading-5 text-white">
                {cartCount}
              </span>
            ) : null}
          </Link>
          {session?.user ? (
            <>
              <Link
                href="/dashboard"
                className="secondary-button whitespace-nowrap"
              >
                Öğrenci Panelim
              </Link>
            </>
          ) : (
            <>
              <Link href="/sign-in" className="ghost-button whitespace-nowrap">
                Üye Girişi
              </Link>
              <Link
                href="/register"
                className="primary-button whitespace-nowrap"
              >
                Üye Ol
              </Link>
            </>
          )}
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
            examLinks={[...PLATFORM_EXAMS.map((exam) => ({ href: `/exams/${exam.slug}`, label: exam.name })), { href: "/cambridge/testler", label: "Cambridge (YLE, KET, PET)" }]}
            yokdilLinks={YOKDIL_LINKS}
            resourceLinks={RESOURCE_LINKS}
          />
        </div>
      </div>
      <div className="interface-toolbar">
        <div className="mr-auto flex items-center gap-3">
          <Link href="/yardim" className="rounded-lg px-2 py-2 font-semibold focus-ring">Yardım</Link>
          {viewer?.role === "STUDENT" ? <TourStartButton className="rounded-lg px-2 py-2 font-semibold focus-ring" /> : null}
          {session?.user ? <Link href="/dashboard/hesabim" className="hidden rounded-lg px-2 py-2 font-semibold focus-ring sm:block">Hesap ve ayarlar</Link> : null}
        </div>
        <div className="hidden items-center gap-1 xl:flex"><PaletteSwitcher /><ThemeToggle /></div>
        <span className="hidden sm:inline">Görünüm</span><InterfaceSwitcher />
      </div>
      {bar?.items.length ? <ExamCountdownBar items={bar.items} initialDays={bar.initialDays} /> : null}
    </header>{viewer?.role === "STUDENT" ? <StudentTour userId={viewer.id} activeExam={tourGoal?.examType ?? null} /> : null}</>
  );
}

import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { BarChart3, BookOpen, Gamepad2, Heart, Play, Shield, Sparkles, Star, Trophy } from "lucide-react";
import { getAuthContext } from "@/server/auth/context";
import { kidsOverview } from "@/server/services/kids.service";
import { LEVELS } from "@/content/cambridge-tests/registry";
import { KIDS_ART, levelArt } from "@/lib/kids";
import { kidAvatarDataUrl } from "@/server/services/kid-avatar.service";
import { KidAvatarPicker } from "@/components/kids/KidAvatarPicker";
import { UpgradeButton } from "@/components/plans/UpgradeButton";
import { DashboardSwitcher } from "@/components/kids/DashboardSwitcher";
import { isKidsOnlyAccount } from "@/server/services/kids-account.service";

export const metadata: Metadata = { title: "Çocuk Alanı" };

/** Chart colours for the three young learners' levels: validated for colour-blind separation; every bar is also labelled. */
const LEVEL_COLOUR: Record<string, string> = { starters: "#E8453C", movers: "#2E4FB0", flyers: "#E9867D" };

function Shields({ n, size = 16 }: { n: number; size?: number }) {
  return (
    <span className="inline-flex gap-0.5" role="img" aria-label={`5 kalkandan ${n}`}>
      {Array.from({ length: 5 }, (_, k) => <Shield key={k} size={size} aria-hidden="true" fill={k < n ? "#f2994a" : "none"} color="#f2994a" />)}
    </span>
  );
}

/** The journey badge: a hexagon with the level number, like a game medal. */
function LevelBadge({ level }: { level: number }) {
  return (
    <svg viewBox="0 0 120 130" className="h-28 w-28 drop-shadow-lg" aria-hidden="true">
      <defs>
        <linearGradient id="kb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffc36b" /><stop offset="1" stopColor="#f2784a" /></linearGradient>
        <linearGradient id="kb2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff1d6" /><stop offset="1" stopColor="#ffb86b" /></linearGradient>
      </defs>
      <polygon points="60,4 112,32 112,92 60,120 8,92 8,32" fill="url(#kb)" />
      <polygon points="60,20 98,40 98,84 60,104 22,84 22,40" fill="url(#kb2)" />
      <text x="60" y="76" textAnchor="middle" fontSize="40" fontWeight="900" fill="#c2552b">{level}</text>
    </svg>
  );
}

function StatTile({ icon, value, label, note }: { icon: React.ReactNode; value: string | number; label: string; note?: string }) {
  return (
    <div className="k-tile relative flex flex-col gap-2 p-4">
      <span aria-hidden="true">{icon}</span>
      {note ? <span className="absolute right-3 top-3 rounded-full bg-white px-2 py-0.5 text-[0.7rem] font-black text-[color:var(--k-muted)]">{note}</span> : null}
      <p className="text-3xl font-black leading-none">{value}</p>
      <p className="text-xs font-bold text-[color:var(--k-muted)]">{label}</p>
    </div>
  );
}

export default async function KidsHomePage() {
  const user = await getAuthContext();
  if (!user) return null;
  const [kid, avatar, kidsOnly] = await Promise.all([kidsOverview(user.id), kidAvatarDataUrl(user.id), isKidsOnlyAccount(user)]);
  const first = user.name?.split(" ")[0] ?? "Kahraman";
  const levelsShown = LEVELS.filter((l) => kid.papers.some((p) => p.level === l.id));

  return (
    <main className="min-h-screen px-3 py-6 sm:px-6 sm:py-10">
      <div className="k-card mx-auto max-w-6xl p-4 sm:p-7">
        {/* Top bar: brand, tabs, shields and the child. */}
        <header className="flex flex-wrap items-center justify-between gap-4">
          <Link href="/cocuk" className="flex items-center gap-2 text-xl font-black" aria-label="Netfener Çocuk Alanı">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#f2994a] text-2xl" aria-hidden="true">🦊</span>
            <span>Netfener <span className="text-[#5b49d6]">Kids</span></span>
          </Link>
          <nav aria-label="Çocuk Alanı" className="order-3 flex w-full flex-wrap gap-1 sm:order-none sm:w-auto">
            <Link href="/cocuk" aria-current="page" className="k-tab inline-flex items-center gap-1.5"><Gamepad2 size={16} aria-hidden="true" /> Oyun Alanı</Link>
            <a href="#testlerim" className="k-tab inline-flex items-center gap-1.5"><BookOpen size={16} aria-hidden="true" /> Testlerim</a>
            <a href="#karnem" className="k-tab inline-flex items-center gap-1.5"><BarChart3 size={16} aria-hidden="true" /> Karnem</a>
            <Link href="/esol" className="k-tab inline-flex items-center gap-1.5"><Star size={16} aria-hidden="true" /> Yeni Test</Link>
          </nav>
          <div className="flex items-center gap-3">
            {/* A kids account has no main dashboard to switch to. */}
            {kidsOnly ? null : <DashboardSwitcher current="/cocuk" />}
            <UpgradeButton user={user} className="!px-3 !py-1.5 !text-xs" />
            <span className="text-right">
              <span className="block text-[0.7rem] font-bold text-[color:var(--k-muted)]">{kid.totalShields} kalkan</span>
              <span className="block text-sm font-black uppercase">{first}</span>
            </span>
            <KidAvatarPicker src={avatar} fallback={KIDS_ART.hero} custom={Boolean(avatar)} />
          </div>
        </header>

        {/* Journey hero, mascot, and the score tiles. */}
        <section className="mt-6 grid gap-5 lg:grid-cols-[1fr_0.8fr_1fr]" aria-label="Yolculuğun">
          <div className="k-hero flex flex-col gap-4 p-6 text-white">
            <LevelBadge level={kid.journey.level} />
            <div>
              <p className="text-xs font-black uppercase tracking-widest text-white/90">Yolculuğun</p>
              <p className="text-5xl font-black tracking-wide drop-shadow">SEVİYE {kid.journey.level}</p>
              <div className="k-bar-track mt-3 h-3 w-full max-w-xs" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(kid.journey.progress * 100)} aria-label="Sonraki seviyeye ilerleme">
                <div className="k-bar-fill h-3" style={{ width: `${Math.max(4, kid.journey.progress * 100)}%` }} />
              </div>
              <p className="mt-2 text-xs font-black uppercase tracking-wide text-white/90">Sonraki seviyeye {kid.journey.toNext} kalkan</p>
            </div>
            <div>
              <p className="text-xs font-black uppercase tracking-widest text-white/90">Toplam kalkan</p>
              <p className="text-3xl font-black">{kid.totalShields}</p>
            </div>
            {kid.lastAchievement ? (
              <div className="mt-auto flex items-center gap-3 rounded-2xl bg-white/90 p-3 text-[color:var(--k-ink)]">
                <Image src={KIDS_ART.achievement} alt="" width={112} height={62} className="h-14 w-24 shrink-0 rounded-xl object-cover" />
                <span>
                  <span className="block text-[0.7rem] font-bold text-[color:var(--k-muted)]">Son başarın</span>
                  <span className="block text-sm font-black" lang="en">{kid.lastAchievement.title.replace("Practice Test", "Test")} · {kid.lastAchievement.paper}</span>
                  <Shields n={kid.lastAchievement.shields} size={14} />
                </span>
              </div>
            ) : (
              <p className="mt-auto rounded-2xl bg-white/90 p-3 text-sm font-bold text-[color:var(--k-ink)]">İlk testini bitir, ilk kalkanlarını kazan!</p>
            )}
          </div>

          <div className="relative flex min-h-72 items-end justify-center overflow-hidden rounded-[1.75rem] bg-[#e3d9f6]" aria-hidden="true">
            <Image src={KIDS_ART.hero} alt="" fill priority sizes="(min-width: 1024px) 320px, 100vw" className="object-cover object-top" />
            <Sparkles className="absolute left-5 top-6 text-[#f2994a]" size={26} />
            <Sparkles className="absolute right-6 top-16 text-[#8b7ddf]" size={20} />
          </div>

          <div className="flex flex-col gap-3">
            <div className="grid grid-cols-2 gap-3">
              <StatTile icon={<Trophy size={30} color="#f2b233" fill="#ffd36b" />} value={kid.highest} label="En yüksek kalkan" />
              <StatTile icon={<Shield size={30} color="#f2994a" fill="#ffd9b0" />} value={kid.lastShields} label="Son sonuç" />
              <StatTile icon={<Play size={30} color="#8b7ddf" fill="#d9d1ff" />} value={kid.sessions} label="Bitirilen test" />
              <StatTile icon={<Star size={30} color="#e8453c" fill="#ffc9c4" />} value={kid.average} label="Ortalama kalkan" />
            </div>
            {kid.strongest ? (
              <div className="k-tile flex items-center justify-between gap-3 p-3">
                <span className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-xl" aria-hidden="true">🦁</span>
                  <span><span className="block text-[0.7rem] font-bold text-[color:var(--k-muted)]">En güçlü bölümün</span><span className="block text-sm font-black" lang="en">{kid.strongest.name}</span></span>
                </span>
                <span className="text-lg font-black text-[#e8453c]">%{kid.strongest.pct}</span>
              </div>
            ) : null}
            {kid.weakest ? (
              <div className="k-tile flex items-center justify-between gap-3 p-3">
                <span className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-xl" aria-hidden="true">🌱</span>
                  <span><span className="block text-[0.7rem] font-bold text-[color:var(--k-muted)]">Biraz daha çalış</span><span className="block text-sm font-black" lang="en">{kid.weakest.name}</span></span>
                </span>
                <span className="text-lg font-black text-[#2e4fb0]">%{kid.weakest.pct}</span>
              </div>
            ) : null}
            <Link href={kid.continueTo.href} className="k-go mt-auto flex items-center justify-center gap-2 px-5 py-4 text-sm">
              <Heart size={18} aria-hidden="true" fill="#fff" /> Yolculuğa devam et
            </Link>
            <p className="text-center text-xs font-bold text-[color:var(--k-muted)]" lang="en">{kid.continueTo.title}</p>
          </div>
        </section>

        {/* Added tests. */}
        <section id="testlerim" className="mt-10 scroll-mt-6" aria-labelledby="k-tests">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="k-tests" className="text-2xl font-black">Testlerim</h2>
            <Link href="/esol" className="text-sm font-black text-[#5b49d6] underline">+ Set ekle</Link>
          </div>
          {kid.sets.length ? (
            <div className="mt-4 space-y-5">
              {kid.sets.map((set) => (
                <div key={set.level} className="k-tile p-4 sm:p-5">
                  <div className="flex flex-wrap items-center gap-4">
                    <Image src={levelArt(set.level)} alt="" width={72} height={72} className="h-16 w-16 rounded-2xl bg-white object-contain p-1" />
                    <div className="min-w-48 flex-1">
                      <p className="text-lg font-black" lang="en">{set.name}</p>
                      <div className="mt-1.5 h-2.5 w-full max-w-sm overflow-hidden rounded-full bg-white" role="progressbar" aria-valuemin={0} aria-valuemax={set.tests.length} aria-valuenow={set.done} aria-label={`${set.name}: ${set.tests.length} testten ${set.done} tanesi bitti`}>
                        <div className="h-full rounded-full" style={{ width: `${Math.max(2, (set.done / set.tests.length) * 100)}%`, background: set.colour }} />
                      </div>
                      <p className="mt-1 text-xs font-bold text-[color:var(--k-muted)]">{set.done} / {set.tests.length} test bitti</p>
                    </div>
                  </div>
                  <ul className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-8">
                    {set.tests.map((t) => (
                      <li key={t.testId}>
                        <Link href={t.href} className="flex h-full flex-col items-center gap-1 rounded-2xl bg-white px-2 py-3 text-center transition hover:-translate-y-0.5 hover:shadow-md" aria-label={`${t.title}${t.bestShields !== null ? `, en iyi ${t.bestShields} kalkan` : t.bestScore !== null ? `, en iyi ${t.bestScore} puan` : ", başlanmadı"}`}>
                          <span className="text-sm font-black" lang="en">Test {t.no}</span>
                          {t.bestShields !== null ? <Shields n={t.bestShields} size={11} /> : t.bestScore !== null ? <span className="text-xs font-black text-[#5b49d6]">{t.bestScore} puan</span> : <span className="rounded-full px-2 py-0.5 text-[0.65rem] font-black text-white" style={{ background: set.colour }}>Başla</span>}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          ) : (
            <p className="k-tile mt-4 p-5 text-sm font-bold">Henüz bir set eklemedin. <Link href="/esol" className="text-[#5b49d6] underline">Cambridge testlerine</Link> git ve bir seviyenin (Starters, Movers, Flyers, Key ya da Preliminary) yanındaki <b>Ekle</b> düğmesine bas.</p>
          )}
        </section>

        {/* Scorecard: latest shields per level and paper, plus recent results. */}
        <section id="karnem" className="mt-10 scroll-mt-6" aria-labelledby="k-card">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="k-card" className="text-2xl font-black">Karnem</h2>
            <Link href="/dashboard/cambridge-raporlarim" className="text-sm font-black text-[#5b49d6] underline">Ayrıntılı rapor →</Link>
          </div>
          {kid.papers.length ? (
            <div className="mt-4 grid gap-5 lg:grid-cols-[1.3fr_1fr]">
              <figure className="k-tile p-5">
                <figcaption className="text-sm font-black">Son kalkanların <span className="font-bold text-[color:var(--k-muted)]">(her kâğıdın son sonucu)</span></figcaption>
                <ul className="mt-2 flex flex-wrap gap-3 text-xs font-bold" aria-label="Seviyeler">
                  {levelsShown.map((l) => (
                    <li key={l.id} className="inline-flex items-center gap-1.5"><span className="h-3 w-3 rounded-sm" style={{ background: LEVEL_COLOUR[l.id] }} aria-hidden="true" /> <span lang="en">{l.name}</span></li>
                  ))}
                </ul>
                <div className="mt-4 flex h-48 items-end gap-3 border-b-2 border-[color:var(--k-line)] pb-0" role="img" aria-label={kid.papers.map((p) => `${p.paper}: ${p.shields} kalkan`).join(", ")}>
                  {kid.papers.map((p) => (
                    <div key={`${p.level}-${p.paper}`} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
                      <span className="text-sm font-black">{p.shields}</span>
                      <span className="w-full max-w-14 rounded-t-lg" style={{ height: `${(p.shields / 5) * 85}%`, background: LEVEL_COLOUR[p.level], border: "2px solid #fff" }} />
                    </div>
                  ))}
                </div>
                <div className="mt-2 flex gap-3">
                  {kid.papers.map((p) => (
                    <span key={`l-${p.level}-${p.paper}`} className="flex-1 text-center text-[0.7rem] font-bold leading-tight text-[color:var(--k-muted)]" lang="en">{p.paper}</span>
                  ))}
                </div>
              </figure>
              <div className="k-tile p-5">
                <p className="text-sm font-black">Son testlerin</p>
                <ul className="mt-3 space-y-2">
                  {kid.recent.map((r) => (
                    <li key={r.id} className="flex items-center justify-between gap-3 rounded-2xl bg-white p-3">
                      <span>
                        <span className="block text-sm font-black" lang="en">{r.title.replace("Practice Test", "Test")}</span>
                        <span className="block text-xs font-bold text-[color:var(--k-muted)]">{r.correct}/{r.total} doğru</span>
                      </span>
                      <Shields n={r.shields} size={14} />
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ) : (
            <p className="k-tile mt-4 p-5 text-sm font-bold">Bir testi bitirdiğinde kalkanların burada görünecek.</p>
          )}
        </section>

        {kidsOnly ? null : (
          <p className="mt-10 text-center text-xs font-bold text-[color:var(--k-muted)]">
            <Link href="/dashboard" className="underline">Ana panele dön</Link>
          </p>
        )}
      </div>
    </main>
  );
}

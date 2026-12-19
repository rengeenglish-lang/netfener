import Link from "next/link";
import { getConversionReport } from "@/server/services/seo/conversions.service";
import { VALUE_WEIGHTS, WINDOWS } from "@/lib/seo/attribution";
import { intlLocale, t, type Locale } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";
const VALUE_LABELS_EN: Record<string, [string, string]> = {
  traffic: ["Traffic (views)", "2,000 views (logarithmic)"],
  ranking: ["Search rank", "position 1 = full, 20 = zero (if Search Console data exists)"],
  rate: ["Sign-up rate", "5%"],
  registrations: ["Sign-ups", "20 sign-ups"],
  practice: ["Practice starts", "20"],
  purchases: ["Paying customers", "3"],
  revenue: ["Revenue (TRY)", "5,000 TRY"],
};
const formatters = (locale: Locale) => {
  const n = (v: number) => new Intl.NumberFormat(intlLocale(locale)).format(v);
  return {
    n,
    pct: (v: number | null) => (v === null ? "—" : locale === "en" ? `${(v * 100).toFixed(1)}%` : `%${(v * 100).toFixed(1)}`),
    money: (r: Record<string, number>) => Object.entries(r).map(([c, v]) => `${n(Math.round(v))} ${c}`).join(" + ") || "—",
    day: (d: Date) => new Intl.DateTimeFormat(intlLocale(locale), { dateStyle: "medium", timeZone: "UTC" }).format(d),
  };
};

export async function SeoConversionsPage({ actorId, days }: { actorId: string; days?: string }) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const { n, pct, money, day } = formatters(locale);
  const r = await getConversionReport(actorId, days);
  return (
    <section className="space-y-5">
      <h2 className="text-2xl font-bold">{L("Dönüşümler", "Conversions")}</h2>
      <p>
        {L("Hangi blog yazısı kayıt, çalışma ve ödeme getiriyor? Ölçüm çerezsizdir: yazı başına günlük toplam görüntüleme ve yalnızca yazıdaki “Ücretsiz üye ol” bağlantısıyla gelen kayıtlar sayılır. Bağlantıyı kullanmadan sonradan kayıt olanlar sayılmaz; gerçek rakamlar bundan yüksek olabilir.", "Which blog posts bring sign-ups, practice and payments? Tracking is cookieless: daily total views per post, and only sign-ups that came through the post’s “Sign up free” link are counted. People who sign up later without the link aren’t counted, so the real figures may be higher.")}
      </p>
      <nav aria-label={L("Dönem", "Period")} className="flex gap-2">
        {WINDOWS.map((w) => (
          <Link key={w} href={`/admin/seo/conversions?days=${w}`} aria-current={w === r.days ? "page" : undefined} className={w === r.days ? "primary-button" : "ghost-button"}>
            {L(`Son ${w} gün`, `Last ${w} days`)}
          </Link>
        ))}
      </nav>
      <p className="text-sm">
        {r.trackingSince ? L(`Görüntüleme ölçümü ${day(r.trackingSince)} tarihinde başladı; öncesi için veri yoktur.`, `View tracking started on ${day(r.trackingSince)}; there is no data before that.`) : L("Henüz görüntüleme ölçülmedi. Yayındaki yazılar açıldıkça burada görünür.", "No views tracked yet. They appear here as published posts are opened.")}
        {r.attributionCapReached ? L(" Not: çok sayıda ilişkilendirme olduğundan yalnızca en yeni 5.000 kayıt değerlendirildi.", " Note: there are many attributions, so only the newest 5,000 were counted.") : ""}
      </p>
      <dl className="grid gap-3 sm:grid-cols-5">
        {[
          [L("Görüntüleme", "Views"), r.totals.views],
          [L("Aramadan gelen", "From search"), r.totals.organicViews],
          [L("Kayıt", "Sign-ups"), r.totals.registrations],
          [L("Çalışma başlangıcı", "Practice starts"), r.totals.practiceStarts],
          [L("Ödeme yapan", "Paying"), r.totals.purchasers],
        ].map(([label, value]) => (
          <div key={label} className="dashboard-panel p-4">
            <dt className="text-sm text-[color:var(--muted)]">{label}</dt>
            <dd className="text-2xl font-bold">{n(Number(value))}</dd>
          </div>
        ))}
      </dl>
      {r.items.length ? (
        <ol className="space-y-3" aria-label={L("Yazılar", "Posts")}>
          {r.items.map((i) => (
            <li key={i.postId} className="dashboard-panel space-y-2 p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="break-all font-bold">{i.title}</p>
                <p className="font-bold">{i.score === null ? L("Değer puanı: yetersiz veri", "Value score: not enough data") : L(`Değer puanı: ${i.score}/100`, `Value score: ${i.score}/100`)}</p>
              </div>
              <p className="break-all text-sm text-[color:var(--muted)]">/blog/{i.slug}</p>
              <p className="text-sm">
                {L(`${n(i.views)} görüntüleme (${n(i.organicViews)} aramadan) · ${n(i.registrations)} kayıt (${pct(i.registrationRate)}) · ${n(i.practiceStarts)} çalışma başlangıcı · ${n(i.purchasers)} ödeme yapan · gelir ${money(i.revenue)}`, `${n(i.views)} views (${n(i.organicViews)} from search) · ${n(i.registrations)} sign-ups (${pct(i.registrationRate)}) · ${n(i.practiceStarts)} practice starts · ${n(i.purchasers)} paying · revenue ${money(i.revenue)}`)}
                {i.position !== null ? L(` · ortalama konum ${i.position.toFixed(1)}`, ` · average position ${i.position.toFixed(1)}`) : ""}
              </p>
              {i.draftId ? <Link className="underline" href={`/admin/seo/studio/${i.draftId}`}>{L("Makale stüdyosunda aç", "Open in the article studio")}</Link> : null}
            </li>
          ))}
        </ol>
      ) : (
        <p className="dashboard-panel p-5">{L("Bu dönemde ölçülen yazı yok.", "No posts tracked in this period.")}</p>
      )}
      <details className="dashboard-panel p-5">
        <summary className="cursor-pointer font-bold">{L("Değer puanı nasıl hesaplanır?", "How is the value score worked out?")}</summary>
        <div className="mt-3 space-y-2 text-sm">
          <p>{L("Trafiğe değil iş değerine bakar: 500 görüntülemeyle 30 kayıt, 10.000 görüntülemeyle 0 kayıttan daha yüksek puan alır. Her bileşen aşağıdaki referans hedefte tam puan verir; bunlar sabit editoryal varsayımlardır, ölçülmüş sektör verisi değildir.", "It looks at business value, not traffic: 30 sign-ups from 500 views scores higher than 0 sign-ups from 10,000 views. Each part gives full points at the reference target below; these are fixed editorial assumptions, not measured industry data.")}</p>
          <ul className="list-disc pl-5">
            {Object.entries(VALUE_WEIGHTS).map(([key, w]) => (
              <li key={w.label}>{locale === "en" ? VALUE_LABELS_EN[key]?.[0] ?? w.label : w.label}: {L("ağırlık", "weight")} {w.weight} · {L("hedef", "target")} {locale === "en" ? VALUE_LABELS_EN[key]?.[1] ?? w.target : w.target}</li>
            ))}
          </ul>
          <p>{L("Arama sırası, yalnızca içe aktarılmış Search Console verisinde yazı için 100+ gösterim varsa hesaba katılır; yoksa ağırlıklar yeniden ölçeklenir. 20’den az görüntüleme ve hiç kayıt/ödeme yoksa puan verilmez. Gelir yalnızca TRY için puana girer; diğer para birimleri ayrı gösterilir, çevrilmez.", "Search rank counts only if the imported Search Console data has 100+ impressions for the post; otherwise the weights are rescaled. No score is given below 20 views with no sign-ups or payments. Only TRY revenue counts towards the score; other currencies are shown separately and not converted.")}</p>
          <p>{L("Gizlilik: görüntüleme sayımında kimlik, çerez veya IP saklanmaz; tarayıcı “Do Not Track/GPC” gönderiyorsa sayılmaz. Kayıt ilişkilendirmesi hesapla bir yazı arasındaki tek bir bağdır ve hesap silinince silinir. Gizlilik metninizde bu ölçümü belirtmeniz önerilir.", "Privacy: view counting stores no identity, cookie or IP; it doesn’t count when the browser sends “Do Not Track/GPC”. A sign-up attribution is one link between an account and a post and is deleted with the account. Mentioning this tracking in your privacy notice is recommended.")}</p>
        </div>
      </details>
    </section>
  );
}

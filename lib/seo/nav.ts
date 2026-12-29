/** Single source of truth for SEO admin navigation, grouped by the order people actually work in. */
export type NavItem = { slug: string; href: string; label: string; hint: string; soon?: string };
export type NavGroup = { id: string; title: string; items: NavItem[] };

const item = (slug: string, label: string, hint: string, href = `/admin/seo/${slug}`): NavItem => ({ slug, href, label, hint });

export const NAV_HOME: NavItem = item("overview", "Başlangıç", "Durum özeti ve sıradaki işler");
export const NAV_GROUPS: NavGroup[] = [
  {
    id: "plan",
    title: "1 · Planla",
    items: [
      item("opportunities", "Fırsatlar", "Hangi konulara yazılmalı"),
      item("keywords", "Anahtar kelimeler", "Anahtar kelime listesi ve amaçları"),
      item("clusters", "Konu kümeleri", "Ana sayfa ve destekleyen sayfalar"),
      item("topics", "Konu haritası", "Kelimelerin sınav ve dil dağılımı"),
    ],
  },
  {
    id: "write",
    title: "2 · Yaz",
    items: [
      item("studio", "Makale stüdyosu", "Brief, yazı, inceleme, onay ve yayın"),
      item("links", "İç bağlantılar", "Taslaklar için bağlantı önerileri"),
      item("inventory", "Mevcut içerik", "Sitedeki sayfaların envanteri"),
    ],
  },
  {
    id: "publish",
    title: "3 · Yayınla",
    items: [item("calendar", "İçerik takvimi", "Onaylı, zamanlanan ve yayındaki yazılar")],
  },
  {
    id: "measure",
    title: "4 · Ölç ve geliştir",
    items: [
      item("performance", "Performans", "Search Console verisi ve düşen sayfalar"),
      item("quick-wins", "Hızlı kazanımlar", "Küçük değişikliklerle kazanılacak tıklamalar"),
      item("refresh", "İçerik yenileme", "Hangi sayfa güncellenmeli"),
      item("conversions", "Dönüşümler", "Hangi yazı kayıt ve satış getiriyor"),
    ],
  },
  {
    id: "system",
    title: "Sistem",
    items: [
      item("automation", "Otomasyon", "Arka plan işleri, acil durdurma, AI bütçesi"),
      item("settings", "Ayarlar", "Sınavlar, limitler, güvenlik eşikleri"),
      item("activity", "İşlem geçmişi", "Kim ne zaman ne yaptı"),
      item("competitors", "Rakipler", "Rakip konuları, içerik boşlukları, SERP kayıtları"),
    ],
  },
];
export const ALL_NAV_ITEMS = [NAV_HOME, ...NAV_GROUPS.flatMap((g) => g.items)];
export function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(href + "/");
}
export function currentLabel(pathname: string) {
  return ALL_NAV_ITEMS.find((i) => isActive(pathname, i.href))?.label ?? "SEO Autopilot";
}

/** English labels and hints, by slug; the group titles by id. */
const NAV_EN: Record<string, [string, string]> = {
  overview: ["Start", "Status summary and what’s next"],
  opportunities: ["Opportunities", "Which topics to write about"],
  keywords: ["Keywords", "Keyword list and their intent"],
  clusters: ["Topic clusters", "Pillar page and supporting pages"],
  topics: ["Topic map", "How keywords spread across exams and languages"],
  studio: ["Article studio", "Brief, writing, review, approval and publishing"],
  links: ["Internal links", "Link suggestions for drafts"],
  inventory: ["Current content", "Inventory of the site’s pages"],
  calendar: ["Content calendar", "Approved, scheduled and published posts"],
  performance: ["Performance", "Search Console data and falling pages"],
  "quick-wins": ["Quick wins", "Clicks to gain from small changes"],
  refresh: ["Content refresh", "Which pages need updating"],
  conversions: ["Conversions", "Which posts bring sign-ups and sales"],
  automation: ["Automation", "Background jobs, emergency stop, AI budget"],
  settings: ["Settings", "Exams, limits, safety thresholds"],
  activity: ["Activity log", "Who did what, when"],
  competitors: ["Competitors", "Competitor topics, content gaps, SERP records"],
};
const GROUP_EN: Record<string, string> = { plan: "1 · Plan", write: "2 · Write", publish: "3 · Publish", measure: "4 · Measure and improve", system: "System" };

export function navItemIn(item: NavItem, locale: "tr" | "en"): NavItem {
  const en = locale === "en" ? NAV_EN[item.slug] : undefined;
  return en ? { ...item, label: en[0], hint: en[1] } : item;
}
export function navGroupsIn(locale: "tr" | "en"): NavGroup[] {
  return NAV_GROUPS.map((g) => ({ ...g, title: locale === "en" ? GROUP_EN[g.id] ?? g.title : g.title, items: g.items.map((i) => navItemIn(i, locale)) }));
}
export function currentLabelIn(pathname: string, locale: "tr" | "en") {
  const found = ALL_NAV_ITEMS.find((i) => isActive(pathname, i.href));
  return found ? navItemIn(found, locale).label : "SEO Autopilot";
}

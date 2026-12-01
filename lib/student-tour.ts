export type TourExam = { slug: string; name: string };
export type TourStep = { title: string; body: string; href: string; label: string };
export const TOUR_EXAMS: TourExam[] = [
  { slug: "ielts", name: "IELTS" }, { slug: "toefl", name: "TOEFL" }, { slug: "yds", name: "YDS" }, { slug: "pte", name: "PTE" },
  { slug: "yokdil", name: "YÖKDİL" }, { slug: "yokdil-sosyal-bilimler", name: "YÖKDİL Sosyal" },
  { slug: "yokdil-saglik-bilimleri", name: "YÖKDİL Sağlık" }, { slug: "yokdil-fen-bilimleri", name: "YÖKDİL Fen" },
];
export function tourExam(path: string, active: TourExam | null) {
  const slug = path.match(/^\/exams\/([^/]+)/)?.[1];
  return slug ? TOUR_EXAMS.find(e => e.slug === slug) ?? null : active;
}
export function tourSteps(exam: TourExam | null, examOnly = false): TourStep[] {
  const base = exam ? `/exams/${exam.slug}` : null;
  const academic = exam && ["ielts", "toefl", "pte"].includes(exam.slug);
  const overview = exam ? `${exam.name}: ${academic ? "Reading, Listening, Writing ve Speaking çalışmalarını" : "kelime, dil bilgisi, çeviri ve okuma çalışmalarını"} burada bulabilirsin.` : "Hazırlandığın sınavı seç. Konular, pratik ve denemeler seçtiğin sınava göre düzenlenir.";
  const examSteps = [
    { title: exam ? `${exam.name} çalışma alanın` : "Sınavını seç", body: overview, href: base ?? "/dashboard/sinavlarim", label: exam ? `${exam.name} ana sayfası` : "Sınavlarım" },
    { title: exam ? `${exam.name} konu anlatımları` : "Önce konuyu öğren", body: exam?.slug === "yokdil" ? "Önce Fen, Sağlık veya Sosyal alanını seç; ardından o alana ait konulara geç." : "Bir konu seç, açıklamaları ve örnekleri incele. Çalışma sırasında aktif süren otomatik kaydedilir.", href: base ? `${base}/konular` : "/dashboard/konu-anlatimi", label: "Konu anlatımları" },
    { title: exam ? `${exam.name} pratiği ve denemeleri` : "Öğrendiklerini dene", body: "Kısa pratiklerle başla, ardından sınav formatındaki denemeleri keşfet. Kayıtlı sonuçlarına ilerleme bölümünden ulaşabilirsin.", href: base ? `${base}/denemeler` : "/dashboard/soru-coz", label: "Pratik ve denemeler" },
    { title: exam ? `${exam.name} için öğretmen desteği` : "Birlikte hazırlan", body: "Canlı grupları, ders günlerini ve açık kontenjanları incele. Sana uygun grubu seçmeden önce program ayrıntılarını kontrol et.", href: base ? `${base}/canli-dersler` : "/group-lessons", label: "Canlı gruplar" },
  ];
  if (examOnly) return examSteps;
  return [
    { title: "Netfener’e hoş geldin!", body: "Öğrenci Panelim, derslerine ve sonuçlarına döneceğin ana merkez. Sınav ana sayfasından farklıdır; yan menüden her zaman ulaşabilirsin.", href: "/dashboard", label: "Öğrenci Panelim" },
    ...examSteps.slice(0, 2),
    { title: "Kelime Motoru", body: "Seviyeni ve bir kelime setini seç. Kartlarla tekrar yap, ardından testlerle kendini kontrol et.", href: "/dashboard/kelime-motoru", label: "Kelime Motoru" },
    examSteps[2],
    { title: "Emeğini takip et", body: "Çalışma Sürem’de günlük sürelerini ve her çalışma oturumunu görebilirsin. Aktif süreler iki yıl saklanır; boşta kalan sekmeler süreye eklenmez.", href: "/dashboard/calisma-suresi", label: "Çalışma Sürem" },
    examSteps[3],
  ];
}
export function tourStorageKey(userId: string, context: string) { return `netfener:student-tour:v1:${userId}:${context}`; }

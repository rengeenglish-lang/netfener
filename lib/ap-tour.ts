/**
 * The AP dashboard tour opens by itself on a user's first three visits, then only when they ask.
 * A "visit" is a dashboard load at least VISIT_GAP_MS after the last automatic opening, so a
 * refresh or moving between pages does not use one up. Pure, so it is unit-tested.
 */
import type { Locale } from "@/lib/i18n";

export const AP_TOUR_AUTO_VISITS = 3;
export const AP_TOUR_VISIT_GAP_MS = 30 * 60 * 1000;

export function shouldAutoStartTour(state: { apTourAutoCount: number; apTourAutoAt: Date | null }, now = new Date()) {
  if (state.apTourAutoCount >= AP_TOUR_AUTO_VISITS) return false;
  return !state.apTourAutoAt || now.getTime() - state.apTourAutoAt.getTime() >= AP_TOUR_VISIT_GAP_MS;
}

export type TourStep = {
  /** The `data-tour` value of the element to highlight; none, or not on the page, centres the card. */
  target?: string;
  title: string;
  body: string;
};

/** Steps whose element is missing (an empty report, a hidden sidebar on a phone) are skipped; untargeted steps stay. */
export function visibleSteps(steps: TourStep[], present: (target: string) => boolean) {
  return steps.filter((s) => !s.target || present(s.target));
}

type Bilingual = { target?: string; tr: [string, string]; en: [string, string] };
const pick = (steps: Bilingual[], locale: Locale): TourStep[] => steps.map((s) => ({ target: s.target, title: s[locale === "en" ? "en" : "tr"][0], body: s[locale === "en" ? "en" : "tr"][1] }));

const STUDENT: Bilingual[] = [
  { tr: ["AP panelinize hoş geldiniz", "Bu kısa tur her şeyin yerini gösterir: dersleriniz, denemeleriniz, sonuçlarınız ve pratik araçları. Yaklaşık bir dakika sürer."], en: ["Welcome to your AP dashboard", "This short tour shows where everything is: your subjects, your mocks, your results and the tools to practise with. It takes about a minute."] },
  { target: "ap-subjects", tr: ["AP sınavlarınız", "Hesabınızdaki AP dersleri bunlardır. Bir dersin yayımlanan her denemesi burada kendiliğinden görünür. Başka bir ders eklemek için “AP sınavı ekle”yi, kaldırmak için × işaretini kullanın."], en: ["Your AP exams", "These are the AP subjects on your account. Every published mock for a subject appears here automatically. Use Add AP exams to add another subject, or × to remove one."] },
  { target: "ap-practice", tr: ["Önce hazırlanın", "“Cihazınızı test edin” tarayıcınızı, ekranınızı ve bağlantınızı dener. “Test önizlemesini deneyin”, bütün sınav araçlarıyla kısa bir örnek denemedir; önizlemede yaptıklarınız kaydedilmez."], en: ["Get ready first", "Test your device checks your screen, sound and connection. Try the test preview is a short sample mock with every exam tool. Nothing you do in the preview is saved."] },
  { target: "ap-mocks", tr: ["Denemeleriniz", "Her kart, derslerinizden biri için süreli bir denemedir. Bölümlerini ve kurallarını görmek için “Denemeyi aç”a tıklayın; tek oturumda bitirebileceğiniz bir zamanda “Başla”ya basın."], en: ["Your mocks", "Each card is a timed mock for one of your subjects. Click Open mock to read its sections and rules, then press Start when you can do it in one sitting."] },
  { target: "ap-report", tr: ["Raporunuz", "Öğretmeniniz bir denemeyi puanladığında her ders için ortalamanız, en iyi puanınız ve gidişatınız burada görünür."], en: ["Your report", "Once your teacher has marked a mock, your average, best score and trend for each subject show here."] },
  { target: "ap-results", tr: ["Sonuçlarınız", "Başladığınız veya gönderdiğiniz her deneme burada listelenir. Yarım kalanı sürdürün; puanlananın puanlarını ve cevaplarını görmek için “Gör”e tıklayın."], en: ["Your results", "Every mock you have started or submitted is listed here. Continue an unfinished one, or click View to see your marks and answers once it is marked."] },
  { target: "ap-links", tr: ["Materyaller ve bildirimler", "Derslerinizin çalışma materyalleri “Materyaller”de. “Bildirimler” yeni bir deneme hazır olduğunda ve sonucunuz çıktığında size haber verir; ayrıca e-posta da göndeririz."], en: ["Materials and notifications", "Study materials for your subjects are under Materials. Notifications tells you when a new mock is ready and when your result is out; we email you too."] },
  { target: "ap-tour", tr: ["İstediğiniz zaman tekrar izleyin", "Tur bu kadar. Tekrar görmek istediğinizde Turu başlat’a tıklayın."], en: ["Watch this again any time", "That’s the tour. Click Take the tour whenever you want to see it again."] },
];

const TEACHER: Bilingual[] = [
  { tr: ["AP öğretmen panelinize hoş geldiniz", "Bu tur deneme hazırlamayı, öğrencilerinizi eklemeyi, çalışmalarını puanlamayı ve sonuçları okumayı gösterir. Yaklaşık bir dakika sürer."], en: ["Welcome to your AP teacher panel", "This tour shows how to build mocks, bring in your students, mark their work and read the results. It takes about a minute."] },
  { target: "t-new", tr: ["Deneme oluşturun", "“Yeni deneme” deneme hazırlama sayfasını açar. Formu doldurun ya da bir CSV dosyası bırakarak bütün denemeyi, her bölüm ve sorusuyla, tek seferde oluşturun."], en: ["Create a mock", "New mock opens the mock builder. Fill in the form, or drop a CSV file to create the whole mock, with every section and question, in one go."] },
  { target: "t-students", tr: ["Öğrencilerinizi ekleyin", "“Öğrenci ekle”, yapıştırılan bir listeden veya CSV’den bütün sınıfınızın hesaplarını oluşturur. Her öğrenci başlamadan önce e-postasını doğrulamalıdır; yeni denemeler ve sonuçlar o adrese gönderilir."], en: ["Add your students", "Add students creates accounts for your whole class from a pasted list or a CSV. Each student must verify their email before they can start, because that is where new mocks and results are sent."] },
  { target: "t-marking", tr: ["Puanlayın ve sonuçları görün", "“Değerlendirme sırası”, puanlanacak yazılı cevabı olan gönderilmiş girişleri listeler. “Sonuçlar”, her öğrencinin son puanını filtreler ve CSV indirme ile gösterir."], en: ["Mark and see results", "The Marking queue lists submitted attempts with written answers to mark. Results shows every student’s final score, with filters and a CSV download."] },
  { target: "t-exams", tr: ["AP sınavlarınız", "Öğrettiğiniz her ders için bir satır: yayımlanan denemeler, öğrenciler, puanlanmayı bekleyen ve puanlanan girişler, ortalama puan. “AP sınavı ekle” başka bir ders ekler."], en: ["Your AP exams", "One row per subject you teach: published mocks, students, attempts waiting to be marked, marked attempts and the average score. Add AP exams adds another subject."] },
  { target: "t-mocks", tr: ["Denemeleriniz", "Yazdığınız her deneme; durumu, soru ve giriş sayısıyla. Soru eklemek, sınav aracında denemek, onaya göndermek ve çoktan seçmeli cevapları puanlamak için birini açın."], en: ["Your mocks", "Every mock you have written, with its status, questions and attempts. Open one to add questions, try it in the exam tool, send it for approval and mark its multiple-choice answers."] },
  { target: "t-guide", tr: ["Adım adım yardım", "Yardım merkezindeki “Öğretmen rehberi” her adımı ayrıntılı anlatır."], en: ["Step-by-step help", "The Teacher guide in the Help centre explains every step in detail."] },
  { target: "ap-tour", tr: ["İstediğiniz zaman tekrar izleyin", "Tur bu kadar. Tekrar görmek istediğinizde Turu başlat’a tıklayın."], en: ["Watch this again any time", "That’s the tour. Click Take the tour whenever you want to see it again."] },
];

export const studentTour = (locale: Locale) => pick(STUDENT, locale);
export const teacherTour = (locale: Locale) => pick(TEACHER, locale);

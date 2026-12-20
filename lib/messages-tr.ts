/**
 * Turkish for the server messages that are written in English (the AP area). `localizeMessage`
 * uses this when the site is in Turkish. Exact sentences are replaced first (longest first, so a
 * list of several errors joined together is translated sentence by sentence), then the patterns
 * that carry numbers or names.
 */
export const MESSAGES_TR: Record<string, string> = {
  "Something went wrong. Please try again.": "Bir sorun oluştu. Lütfen tekrar deneyin.",
  "Your session has ended; please sign in again.": "Oturumunuz sona erdi; lütfen yeniden giriş yapın.",
  "Could not start.": "Başlatılamadı.",
  "Could not save.": "Kaydedilemedi.",
  "Mock created. Now add the questions.": "Deneme oluşturuldu. Şimdi soruları ekleyin.",
  "Choose a CSV file.": "Bir CSV dosyası seçin.",
  "The file is larger than 1 MB.": "Dosya 1 MB’tan büyük.",
  "Moved back to draft.": "Taslağa geri alındı.",
  "Sent back to the teacher.": "Öğretmene geri gönderildi.",
  "Sent for approval.": "Onaya gönderildi.",
  "Published.": "Yayınlandı.",
  "Archived.": "Arşivlendi.",
  "Question added.": "Soru eklendi.",
  "Question saved.": "Soru kaydedildi.",
  "Question deleted.": "Soru silindi.",
  "Image uploaded.": "Görsel yüklendi.",
  "Image deleted.": "Görsel silindi.",
  "There are no submitted attempts to mark.": "Değerlendirilecek gönderilmiş deneme yok.",
  "All questions marked; the student has been notified.": "Tüm sorular değerlendirildi; öğrenciye bildirildi.",
  "Saved.": "Kaydedildi.",
  "Material added.": "Materyal eklendi.",
  "Only teachers can add student accounts.": "Öğrenci hesaplarını yalnızca öğretmenler ekleyebilir.",
  "One of the chosen AP subjects was not found.": "Seçilen AP derslerinden biri bulunamadı.",
  "Only teachers can do this.": "Bunu yalnızca öğretmenler yapabilir.",
  "Student not found.": "Öğrenci bulunamadı.",
  "You do not have permission to do this.": "Bunu yapma yetkiniz yok.",
  "Subject not found.": "Ders bulunamadı.",
  "Section not found.": "Bölüm bulunamadı.",
  "Mock not found.": "Deneme bulunamadı.",
  "Verify your email address first: open the link we sent you, then try again.": "Önce e-posta adresinizi doğrulayın: gönderdiğimiz bağlantıyı açın, sonra tekrar deneyin.",
  "You do not have access to this mock.": "Bu denemeye erişiminiz yok.",
  "This mock is not ready yet.": "Bu deneme henüz hazır değil.",
  "The mock could not be started. Please try again.": "Deneme başlatılamadı. Lütfen tekrar deneyin.",
  "This section is closed; answers can no longer be changed.": "Bu bölüm kapandı; cevaplar artık değiştirilemez.",
  "At least one section (with a name and time) is required.": "En az bir bölüm (adı ve süresiyle) gerekli.",
  "Choose a subject.": "Bir ders seçin.",
  "Every section needs at least one question.": "Her bölümde en az bir soru olmalı.",
  "Publishing needs admin approval; send the mock for approval.": "Yayınlamak için yönetici onayı gerekir; denemeyi onaya gönderin.",
  "Question text is required.": "Soru metni gerekli.",
  "Choose a valid section.": "Geçerli bir bölüm seçin.",
  "Marks must be from 1 to 100.": "Puan 1 ile 100 arasında olmalı.",
  "The correct answer must be one of the choices.": "Doğru cevap seçeneklerden biri olmalı.",
  "The word limit must be positive.": "Kelime sınırı pozitif olmalı.",
  "Choose images uploaded to this mock.": "Bu denemeye yüklenmiş görselleri seçin.",
  "Questions cannot be added once students have started.": "Öğrenciler başladıktan sonra soru eklenemez.",
  "Question not found.": "Soru bulunamadı.",
  "Once students have started, only the question text, the correct answer and the rubric can change.": "Öğrenciler başladıktan sonra yalnızca soru metni, doğru cevap ve puanlama ölçütü değişebilir.",
  "Questions cannot be deleted once students have started.": "Öğrenciler başladıktan sonra sorular silinemez.",
  "The file has no questions.": "Dosyada soru yok.",
  "This attempt is not open for marking.": "Bu deneme değerlendirmeye açık değil.",
  'Multiple-choice questions are marked against the answer key with the "Mark" button.': "Çoktan seçmeli sorular “Değerlendir” düğmesiyle cevap anahtarına göre değerlendirilir.",
  "Choose an image up to 3.5 MB.": "En fazla 3,5 MB’lık bir görsel seçin.",
  "That file is not an image we can read (use PNG, JPG, GIF or WebP).": "Bu dosya okuyabildiğimiz bir görsel değil (PNG, JPG, GIF veya WebP kullanın).",
  "Image not found.": "Görsel bulunamadı.",
  "This image is used in the mock; remove it from the questions first.": "Bu görsel denemede kullanılıyor; önce sorulardan kaldırın.",
  "No student account with that email.": "Bu e-postayla bir öğrenci hesabı yok.",
  "Extra time must be 0%, 50% or 100%.": "Ek süre %0, %50 veya %100 olmalı.",
  "The list has no students.": "Listede öğrenci yok.",
  'The header row has no "name" column.': "Başlık satırında “name” sütunu yok.",
};

const PATTERNS_TR: [RegExp, string][] = [
  [/Mock created with (\d+) question\(s\)\. Check the section names and times under “Mock details and sections”, then try it and send it for approval\./g, "Deneme $1 soruyla oluşturuldu. “Deneme bilgileri ve bölümler” altında bölüm adlarını ve sürelerini kontrol edin, sonra deneyip onaya gönderin."],
  [/Multiple-choice answers marked on (\d+) attempt\(s\)\. (\d+) fully marked; written answers are waiting in the marking queue\./g, "Çoktan seçmeli cevaplar $1 denemede değerlendirildi. $2 tanesi tamamen değerlendirildi; yazılı cevaplar değerlendirme sırasında bekliyor."],
  [/Finish the mock you have in progress first: (.+?)\.$/g, "Önce devam eden denemenizi bitirin: $1."],
  [/Once students have started, the number of sections and their times [^.]*\./g, "Öğrenciler başladıktan sonra bölüm sayısı ve süreleri değiştirilemez."],
  [/The score must be from 0 to (\d+)\./g, "Puan 0 ile $1 arasında olmalı."],
  [/Line (\d+): the name is empty\./g, "Satır $1: ad boş."],
  [/Line (\d+): the name is too long\./g, "Satır $1: ad çok uzun."],
  [/Line (\d+): "([^"]*)" is not a valid email address\./g, "Satır $1: “$2” geçerli bir e-posta adresi değil."],
  [/Line (\d+): (\S+) is already on line (\d+)\./g, "Satır $1: $2 zaten $3. satırda var."],
  [/Line (\d+): no password; add one in the file or fill in "Password for rows without one"\./g, "Satır $1: şifre yok; dosyaya ekleyin ya da “Şifresi olmayan satırlar için şifre” alanını doldurun."],
  [/Line (\d+): the password must be (\d+)–(\d+) characters\./g, "Satır $1: şifre $2–$3 karakter olmalı."],
  [/Add at most (\d+) students at a time \(this list has (\d+)\)\./g, "Bir seferde en fazla $1 öğrenci ekleyin (bu listede $2 var)."],
  [/The header row has no "(\w+)" column\./g, "Başlık satırında “$1” sütunu yok."],
  [/Line (\d+): section must be between 1 and (\d+)\./g, "Satır $1: bölüm 1 ile $2 arasında olmalı."],
  [/Line (\d+): type must be MCQ or FRQ\./g, "Satır $1: tür MCQ veya FRQ olmalı."],
  [/Line (\d+): the question text is empty\./g, "Satır $1: soru metni boş."],
  [/Line (\d+): marks must be a whole number from 1 to 100\./g, "Satır $1: puan 1 ile 100 arasında bir tam sayı olmalı."],
  [/Line (\d+): the word limit must be a positive whole number\./g, "Satır $1: kelime sınırı pozitif bir tam sayı olmalı."],
  [/Line (\d+): a multiple-choice question needs at least two choices\./g, "Satır $1: çoktan seçmeli bir soruda en az iki seçenek olmalı."],
  [/Line (\d+): the answer must be one of ([A-F, ]+)\./g, "Satır $1: cevap şunlardan biri olmalı: $2."],
  [/Line (\d+): section must be a whole number from 1 to (\d+)\./g, "Satır $1: bölüm 1 ile $2 arasında bir tam sayı olmalı."],
  [/Line (\d+): sectionMinutes must be a whole number from 1 to 600\./g, "Satır $1: sectionMinutes 1 ile 600 arasında bir tam sayı olmalı."],
  [/Section (\d+) has no questions; number the sections 1, 2, 3… without gaps\./g, "Bölüm $1’de soru yok; bölümleri boşluksuz 1, 2, 3… diye numaralandırın."],
];

const EXACT = Object.entries(MESSAGES_TR).sort((a, b) => b[0].length - a[0].length);

export function toTurkish(message: string): string {
  if (MESSAGES_TR[message]) return MESSAGES_TR[message];
  let out = message;
  for (const [re, tr] of PATTERNS_TR) out = out.replace(re, tr);
  for (const [en, tr] of EXACT) if (out.includes(en)) out = out.split(en).join(tr);
  return out;
}

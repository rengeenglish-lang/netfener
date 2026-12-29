/**
 * Yardım Masası SSS. Every answer describes how the site actually behaves today (plans in
 * lib/plans.ts, monthly group billing in lib/billing.ts, PayPal + havale checkout, 14-day refund
 * window, the AP teacher flow in server/services/ap.service.ts) — update it together with those rules.
 * Answers are plain text; a line break starts a new line (steps).
 */
export type FaqCategory = { key: string; title: string; items: { q: string; a: string }[] };

export const HELP_FAQ: FaqCategory[] = [
  {
    key: "hesap",
    title: "Hesap ve Üyelik",
    items: [
      {
        q: "Nasıl üye olurum?",
        a: "Sağ üstteki “Üye Ol” butonuna tıklayın; adınızı, e-posta adresinizi ve bir şifre belirleyerek hesabınızı birkaç saniyede oluşturabilirsiniz. Üyelik ücretsizdir.",
      },
      {
        q: "Hesap bilgilerimi ve şifremi nasıl değiştiririm?",
        a: "Giriş yaptıktan sonra Çalışma Alanım → Hesap bilgilerim sayfasından ad, telefon ve eğitim bilgilerinizi güncelleyebilir, şifrenizi değiştirebilirsiniz.",
      },
      {
        q: "Şifremi unuttum, ne yapmalıyım?",
        a: "Giriş sayfasındaki “Şifremi unuttum” bağlantısına tıklayın ve kayıtlı e-posta adresinizi yazın. Size bir şifre yenileme bağlantısı gönderiyoruz; bağlantı 1 saat geçerlidir. E-posta gelmezse spam klasörünü kontrol edin ya da canlı destekten bize yazın.",
      },
      {
        q: "Neden oturumum kapandı?",
        a: "Güvenliğiniz için oturumlar 8 saat sonra otomatik olarak kapanır. Tekrar giriş yaptığınızda kaldığınız yerden devam edebilirsiniz; yarım kalan sınavlarınız kaybolmaz.",
      },
      {
        q: "Hesabımı silebilir miyim?",
        a: "Evet. Yardım Masası'na hesap silme talebinizi iletmeniz yeterlidir. Kişisel verileriniz KVKK kapsamında, yasal saklama yükümlülükleri dışında kalan kısmıyla silinir.",
      },
    ],
  },
  {
    key: "planlar",
    title: "Planlar",
    items: [
      {
        q: "Hangi planlar var, aralarındaki fark nedir?",
        a: "Ücretsiz plan (ömür boyu): seçtiğin sınavın ilk konusu, her sınavın ilk denemesi, 1 canlı ders ve 1 Speaking Club oturumu, Sözlük, Thesaurus ve Kelime Motoru. Pro (aylık): tüm konu anlatımları, pratik sorular ve denemeler; ayda 2 canlı ders, 2 Speaking Club oturumu, 2 yazma ve 2 konuşma kontrolü. Premium (aylık): ayda 4 canlı ders ve 4 Speaking Club oturumu, sınırsız yazma ve konuşma kontrolü, ayda 2 e-kitap online. Gold (aylık, kişi başı): Premium'un tüm özellikleri, ailedeki her kişi için.",
      },
      {
        q: "Planım ne zaman başlar ve ne zaman biter?",
        a: "Planınız ödemeniz onaylandığı anda başlar. Süre takvim ayı olarak hesaplanır (örneğin 15 Mart'ta başlayan 1 aylık plan 15 Nisan'da biter). Bitiş tarihinizi Deneme Sınavı ve İlerleme Raporu sayfalarında görebilirsiniz.",
      },
      {
        q: "Planım otomatik olarak yenilenir mi?",
        a: "Hayır. Planlar tek seferlik ödemedir; kartınızdan otomatik çekim yapılmaz. Süre bitmeden aynı planı tekrar satın alırsanız yeni süre mevcut sürenizin sonuna eklenir.",
      },
      {
        q: "Planımı yükseltebilir miyim?",
        a: "Evet. Deneme Sınavı sayfasındaki plan kartlarından üst planı satın aldığınız anda yeni planın tüm özellikleri açılır. Kalan süreniz için kısmi iade veya mahsup yapılmaz; üst plan kendi süresiyle başlar.",
      },
      {
        q: "Başlangıç planındaki 10 deneme nasıl sayılır?",
        a: "Her yeni deneme başlatışınız bir hak kullanır; aynı denemeyi tekrar çözmek de yeni bir başlangıç sayılır. Yarım bıraktığınız bir denemeye devam etmek hak düşürmez. Kalan hakkınızı Deneme Sınavı sayfasında görebilirsiniz.",
      },
      {
        q: "Premium plandaki ücretsiz canlı ders haklarını nasıl kullanırım?",
        a: "Grup dersleri takviminden bir ders saati seçin; ders sayfasında “Premium planınla ücretsiz katıl” butonunu göreceksiniz. Konuşma kulübü, sistematik canlı ders ve istediğiniz canlı ders haklarının her biri bir kez ve bir aylık dönem için kullanılır. Ücretsiz ayın sonunda gruba devam etmek isterseniz aylık ödemeyle devam edebilirsiniz.",
      },
      {
        q: "Konu anlatımları ücretli mi?",
        a: "Her sınavın ilk konusunu ücretsiz önizleme olarak inceleyebilirsiniz. Tüm konu anlatımlarına erişim Pro ve Premium planlarının hepsine dahildir.",
      },
    ],
  },
  {
    key: "odemeler",
    title: "Ödemeler",
    items: [
      {
        q: "Hangi ödeme yöntemlerini kullanabilirim?",
        a: "Kredi/banka kartı ve banka havalesi ile ödeme yapabilirsiniz. Kart ödemeleri güvenli ödeme altyapımız üzerinden işlenir; kart bilgileriniz bizim sistemlerimizde saklanmaz. Fiyatlar Türk lirası olarak ve KDV dahil gösterilir. Kart ödemelerinde tutar, gösterilen TL fiyatın güncel kur üzerinden ABD doları karşılığı olarak tahsil edilir; bankanız ayrıca kur farkı veya işlem ücreti yansıtabilir.",
      },
      {
        q: "Banka havalesiyle ödeme nasıl işliyor?",
        a: "Ödeme adımında “Banka Havalesi”ni seçtiğinizde siparişiniz “ödeme bekleniyor” durumunda oluşturulur ve ekibimiz havale bilgileri için sizinle iletişime geçer. Ödemeniz hesabımıza ulaşıp onaylandığında erişiminiz açılır ve size bildirim gönderilir.",
      },
      {
        q: "Canlı grup derslerinin ödemesi nasıl yapılır?",
        a: "Grup dersleri aylık ücretlidir. İlk ödemeniz “Gruba Katıl” butonuyla yapılır. Her ödeme bir takvim ayını kapsar (ayın uzunluğuna göre 30 veya 31 gün). Ay dolduğunda size bildirim gönderilir; bildirimden sonraki 1 gün içinde ödeme yapılmazsa canlı derse katılım butonu devre dışı kalır ve yerine “Devam etmek için öde” butonu çıkar. Ödemenizi yaptığınız anda erişiminiz yeniden açılır.",
      },
      {
        q: "Kupon kodumu nereye yazacağım?",
        a: "Ödeme sayfasındaki “Kupon Kodu” alanına kodu yazarak siparişi tamamlayın; indirim toplam tutardan düşülür. Güncel kampanyaları İndirimlerim sayfasında görebilirsiniz.",
      },
      {
        q: "Faturamı veya makbuzumu nereden alırım?",
        a: "Siparişlerim sayfasından ilgili siparişin makbuzunu görüntüleyip yazdırabilirsiniz. Kurumsal fatura ihtiyacınız varsa Yardım Masası'na yazın.",
      },
      {
        q: "Plan veya grup dersi almak için üye olmam gerekiyor mu?",
        a: "Evet. Planlar ve canlı grup dersleri hesabınıza tanımlandığı için ödeme öncesinde giriş yapmanız gerekir. Kitap gibi ürünleri üye olmadan da satın alabilirsiniz.",
      },
    ],
  },
  {
    key: "iadeler",
    title: "İadeler",
    items: [
      {
        q: "İade hakkım var mı?",
        a: "Başlangıç planı ve ayrı satın alınan konu anlatımları için 7 gün; Pro ve Premium planları için 14 gün içinde iade talep edebilirsiniz. Süre ödemenin onaylandığı tarihten itibaren hesaplanır. Plan kapsamında erişilen tüm içeriklerde yalnızca planın iade koşulları geçerlidir. Ayrı satın alınan kaynaklar ve kitaplarda isteğe bağlı iade yoktur; yasal haklar saklıdır. Ayrıntılar İade Politikası sayfamızdadır.",
      },
      {
        q: "İade talebini nasıl oluştururum?",
        a: "Yardım Masası'ndaki canlı destekten ya da e-postayla sipariş numaranızı ve iade gerekçenizi iletin. Sipariş numaranızı Siparişlerim sayfasında bulabilirsiniz.",
      },
      {
        q: "Param ne zaman ve nasıl iade edilir?",
        a: "İade koşullarını karşılayan tüm başvurularda iadeler, talebin bize ulaştığı tarihten itibaren en geç 7 takvim günü içinde, ödemeyi yaptığınız yöntemle yapılır: kart ödemeleri ödemeyi yaptığınız karta, havale ödemeleri bildirdiğiniz IBAN'a gönderilir. İnceleme ve onay bu süreyi yeniden başlatmaz. Tam iadede ilgili plan, ders veya ürüne erişiminiz kapatılır; yalnızca gerçekleştirilmeyen canlı derslere ilişkin kısmi iadede kalan derslere erişiminiz devam eder.",
      },
      {
        q: "Canlı grup dersi ödemem iade edilir mi?",
        a: "Ayrı satın alınan canlı grup derslerinde ilk planlanan ders tarihinden itibaren 7 takvim günü öğretmeni tanıma ve deneme süresidir; bu sürede derslere katılmış olsanız da tam iade alabilirsiniz. Sonraki aylık ödemeler deneme süresini yeniden başlatmaz. Bu süreden sonra genel tam iade yapılmaz; eğitmenin herhangi bir nedenle gerçekleştiremediği derslerin bedeli iade edilir. Öğrencinin devamsızlığı iade hakkı doğurmaz; birden fazla dersi kaçıran öğrenciler ek ders için Yardım Masası’na başvurabilir. Plan kapsamındaki derslerde yalnızca planın iade koşulları geçerlidir. Kanuni haklar saklıdır.",
      },
    ],
  },
  {
    key: "canli-dersler",
    title: "Canlı Dersler",
    items: [
      {
        q: "Bir gruba nasıl katılırım?",
        a: "Grup Dersleri takviminden size uygun ders saatini seçin ve “Gruba Katıl” butonuna tıklayın. Ödemeniz onaylandığında seçtiğiniz ders ve grubun sonraki haftalık dersleri Canlı Derslerim sayfanıza otomatik olarak eklenir.",
      },
      {
        q: "Derse nasıl bağlanırım?",
        a: "Canlı Derslerim sayfasında her dersin yanında “Derse Katıl” butonu bulunur. Buton, ders başlamadan 30 dakika önce aktif olur ve sizi eğitmenin paylaştığı çevrim içi ders odasına götürür.",
      },
      {
        q: "Öğretmenime nasıl ulaşırım?",
        a: "Canlı Derslerim sayfasındaki “Öğretmenine mesaj gönder” butonuyla sorunuzu doğrudan grubunuzun öğretmenine iletebilirsiniz. Yanıt geldiğinde bildirim alırsınız; tüm mesajlarınızı Mesajlarım sayfasında görebilirsiniz.",
      },
      {
        q: "Grup dolarsa ne olur?",
        a: "Her grubun sınırlı bir kontenjanı vardır. Dolu bir gruba kayıt alınmaz; ders sayfasında size en yakın uygun saatler önerilir. Ödeme ile onay arasında kontenjan dolarsa ödemeniz geçerli kalır ve başka bir saat seçmeniz için bilgilendirilirsiniz.",
      },
      {
        q: "Kaçırdığım dersin kaydını izleyebilir miyim?",
        a: "Ders kayıtlarının paylaşılıp paylaşılmadığı grubun kapsamına bağlıdır ve grup sayfasında belirtilir. Kaydı paylaşılan dersler grup sayfanızda yer alır.",
      },
    ],
  },
  {
    key: "seviye-tespit",
    title: "Seviye Tespit Sınavları",
    items: [
      {
        q: "Seviye tespit sınavı ücretli mi?",
        a: "Hayır, seviye tespit sınavları tüm üyelerimiz için ücretsizdir.",
      },
      {
        q: "Hangi seviye testleri var?",
        a: "Seviye Tespit → Yeni Test bölümünde iki seçenek bulunur: IELTS / TOEFL / PTE seviye testi (sonuç CEFR seviyesi olarak, A1–C2 aralığında gösterilir) ve YDS & YÖKDİL seviye testi (kelime, dil bilgisi, çeviri ve okuma konularındaki eksiklerinizi gösterir).",
      },
      {
        q: "Sonucum resmî bir sınav puanı mı?",
        a: "Hayır. Seviye tespit sonucu, eksiklerinizi belirlemek ve size doğru çalışma planını önermek için hesaplanan tahmini bir göstergedir; resmî bir sınav sonucu veya sertifika yerine geçmez.",
      },
      {
        q: "Aynı testi tekrar çözebilir miyim?",
        a: "Evet. Seviye Tespit → Tekrar Çöz bölümünden daha önce çözdüğünüz bir testi aynı sorularla yeniden çözebilir, gelişiminizi Sonuçlar ve Analiz sayfasında karşılaştırabilirsiniz.",
      },
      {
        q: "Sınavın ortasında çıkarsam ne olur?",
        a: "Her cevabınız anında kaydedilir. Seviye Tespit sayfasına döndüğünüzde “Kaldığın Yerden Devam Et” ile devam edebilirsiniz.",
      },
    ],
  },
  {
    key: "ap-ogretmen",
    title: "AP Öğretmenleri",
    items: [
      {
        q: "Netfener'de nasıl AP öğretmeni olurum?",
        a: "Öğretmen hesapları yönetici onayıyla açılır, çünkü öğretmenler öğrenci bilgilerini görür.\n1. Sağ üstteki “Üye Ol” butonuna tıklayın ve “Hesap türü” olarak “Öğretmen”i seçin.\n2. Okulunuzu veya kurumunuzu yazın ve “Öğrettiğin dersler veya sınavlar” listesinden öğrettiğiniz AP derslerini seçin (örneğin AP Computer Science Principles). Listede olmayan bir ders için “Diğer” alanını kullanın.\n3. “Öğretmen olarak kaydol” butonuna tıklayın.\n4. Başvurunuz incelenirken hesabınızı öğrenci hesabı olarak kullanabilirsiniz. Onaylandığında bildirim alırsınız; seçtiğiniz AP dersleri hesabınıza eklenir ve giriş yaptığınızda doğrudan AP öğretmen paneline (“AP mocks”) yönlendirilirsiniz.",
      },
      {
        q: "Zaten üyeyim, hesabımı öğretmen hesabına nasıl çeviririm?",
        a: "1. Giriş yapın ve netfener.com/dashboard/ogretmen-basvurusu adresindeki Öğretmen başvurusu sayfasını açın.\n2. Kurumunuzu yazın ve öğrettiğiniz en az bir ders veya sınavı seçin.\n3. “Başvur” butonuna tıklayın.\nOnaylandığında bildirim alırsınız. Başvurunuz onaylanmazsa bilgilerinizi güncelleyip yeniden başvurabilirsiniz.",
      },
      {
        q: "Öğrettiğim AP derslerini panelime nasıl eklerim?",
        a: "1. AP öğretmen panelinde (“AP mocks”) “My AP exams” bölümündeki “Add AP exams” bağlantısına tıklayın; College Board AP Exams sayfası açılır.\n2. Öğrettiğiniz dersin kartındaki “Add” butonuna tıklayın.\nEklediğiniz her ders için panelde bir rapor satırı görürsünüz: yayındaki denemeler, öğrenci sayısı, değerlendirilmeyi bekleyenler, değerlendirilenler ve ortalama puan. Yeni deneme oluştururken de bu dersler listenin başında çıkar.",
      },
      {
        q: "Öğrencilerimin hesaplarını toplu olarak nasıl eklerim?",
        a: "1. “AP mocks” sayfasında “Add students” butonuna tıklayın (menüde “AP students” olarak da var).\n2. Sınıf listenizi her satıra bir öğrenci gelecek şekilde ad, e-posta, şifre olarak yapıştırın ya da bir CSV dosyası bırakın (Excel’de CSV olarak kaydedin). Başlık satırı isteğe bağlıdır; virgül, noktalı virgül ve sekme ile ayrılmış listeler çalışır. Bir satırda şifreyi boş bırakırsanız “Password for rows without one” alanındaki şifre kullanılır. Bir seferde en fazla 200 öğrenci eklenebilir.\n3. Eklenecekleri AP derslerini işaretleyip “Create accounts” butonuna tıklayın.\nHer öğrencinin gerçek e-posta adresini kullanın: alan adı e-posta alamayan adresler reddedilir, zaten Netfener hesabı olan adresler değiştirilmez. Her yeni öğrenciye doğrulama bağlantısı içeren bir e-posta gider; öğrenci adresini doğrulayana kadar AP denemelerini ve panelini açamaz, çünkü yeni denemeler ve sonuçlar bu adrese bildirilir. Şifreleri öğrencilere kendiniz iletin; şifreler e-postayla gönderilmez. Aynı sayfadaki liste kimin doğruladığını gösterir; doğrulamayanlar için “Send again” ile bağlantıyı yeniden gönderebilirsiniz.",
      },
      {
        q: "Yeni bir AP denemesi (mock) nasıl oluştururum?",
        a: "1. “AP mocks” sayfasında “New mock” butonuna tıklayın.\n2. Dersi (Subject) seçin, “Mock title” alanına bir başlık yazın; isterseniz kısa bir açıklama (Description) ekleyin.\n3. Bölümleri girin: her bölümün adı, süresi (dakika) ve yönergesi olur. Yeni bölüm için “Add section”a tıklayın (örneğin Section I: Multiple choice, Section II: Free response).\n4. “Break between sections” alanına bölümler arası mola süresini yazın.\n5. Gerekirse sınav sırasında ekranda görünecek bir formül/başvuru sayfası (Reference sheet) yazın. Matematik derslerinde hesap makinesini (Calculator) açabilir, karalama notlarına (Scratch notes) izin verebilirsiniz.\n6. “Create” butonuna tıklayın. Deneme taslak (Draft) olarak oluşur; sıradaki adım sorularını eklemektir.\nYalnızca kendi yazdığınız özgün soruları kullanın; resmî sınav sorularını, adlarını veya logolarını kullanmayın.",
      },
      {
        q: "Bütün bir denemeyi tek bir CSV dosyasından oluşturabilir miyim?",
        a: "Evet. “AP mocks” sayfasında “New mock” butonuna tıklayın ve en üstteki “Quick start: drop a CSV file” bölümünü kullanın:\n1. Dersi (Subject) seçin. Başlık isteğe bağlıdır; yazmazsanız dosyanın adı kullanılır.\n2. CSV dosyasını kutunun üzerine sürükleyip bırakın (veya kutuya tıklayıp dosyayı seçin). Dosyayı bıraktığınız anda deneme, bütün sorularıyla birlikte taslak (Draft) olarak oluşturulur.\nDosyada her soru bir satırdır; sütunlar soru yüklemeyle aynıdır (section, type, prompt, choiceA–choiceE, answer, marks, wordLimit, rubric, stimulus), ayrıca her bölümün adı ve süresi için isteğe bağlı iki sütun vardır: sectionTitle ve sectionMinutes. Dosyadaki her bölüm numarası (1, 2, 3… boşluksuz) bir bölüm olur. sectionMinutes yoksa süre, çoktan seçmeli soru başına 1,5 dakika ve yazılı soru başına 15 dakika olarak hesaplanır; bunu “Mock details and sections” bölümünden değiştirebilirsiniz. Aynı sayfadaki “Download a sample file” hazır bir örnek dosya indirir. Excel’de dosyayı “CSV UTF-8” olarak kaydedin. Herhangi bir satırda sorun varsa hiçbir şey oluşturulmaz ve her sorun satır numarasıyla gösterilir.",
      },
      {
        q: "Denemeye soruları nasıl eklerim?",
        a: "Denemenin sayfasında iki yol vardır:\n• Tek tek: “Add a question” bölümünde bölümü ve türü seçin: “Multiple choice” (çoktan seçmeli) veya “Free response” (yazılı cevap). Soruyu ve puanını (Marks) yazın. Çoktan seçmelide şıkları girip doğru cevabı seçin (ya da “Enter later” deyip sonra girin). Yazılı cevapta kelime sınırı ve yalnızca sizin göreceğiniz bir değerlendirme ölçütü (Rubric) ekleyin. Okuma parçası veya kaynak metin “Passage or source” alanına yazılır ve öğrenciye sorunun yanında, bölünmüş ekranda gösterilir. Sonra “Add question”a tıklayın.\n• Toplu: “Upload questions from CSV” altındaki kutuya bir CSV dosyası bırakın; sorular hemen eklenir. İlk satır başlık olmalıdır: section, type, prompt, choiceA, choiceB, choiceC, choiceD, choiceE, answer, marks, wordLimit, rubric, stimulus. Bölümler 1'den başlar, type MCQ veya FRQ'dur, answer A–E'dir (sonra girmek için boş bırakılabilir). Bir satırda hata varsa hiçbir soru eklenmez.\nGrafik, tablo veya şekil için “Images” bölümünden görsel yükleyin (PNG, JPG, GIF veya WebP, en fazla 3,5 MB) ve soruda seçin.",
      },
      {
        q: "Denemeyi öğrencilere nasıl açarım?",
        a: "1. Önce “Try in the exam tool” ile denemeyi öğrencinin göreceği sınav ekranında baştan sona deneyin.\n2. Hazır olunca “Send for approval” butonuna tıklayın. Deneme bir yönetici tarafından incelenir ve “Approve and publish” ile yayına alınır.\n3. Yayındaki deneme, o AP dersini kendi hesabına eklemiş öğrencilerin AP sayfasında görünür. Öğrencilerinizden College Board AP Exams sayfasında dersin kartındaki “Add” butonuna tıklamalarını isteyin; bunun için Netfener planı gerekmez.\nÖğrenciler denemeye başladıktan sonra soru eklenip silinemez ve bölüm süreleri değişmez; soru metni, doğru cevap ve ölçüt ise hâlâ düzeltilebilir.",
      },
      {
        q: "Çoktan seçmeli cevapları nasıl değerlendiririm?",
        a: "1. Denemenin sayfasında bütün çoktan seçmeli soruların doğru cevaplarının girili olduğundan emin olun. Eksik varsa değerlendirme başlamaz ve kaç sorunun eksik olduğu gösterilir.\n2. Sayfadaki “Mark” butonuna tıklayın. Teslim edilmiş bütün denemelerin çoktan seçmeli cevapları tek seferde cevap anahtarına göre puanlanır.\n3. Sonradan teslim edilen denemeler için “Mark”a yeniden tıklamanız yeterlidir.",
      },
      {
        q: "Yazılı (free response) cevapları nasıl değerlendiririm?",
        a: "1. “AP mocks” sayfasında “Marking queue”ya (değerlendirme sırası) tıklayın. Burada teslim edilen denemeleri, değerlendirilecek soru sayısını ve sınav sırasında sekme değiştirme sayısını görürsünüz; denemeye ve tarihe göre süzebilirsiniz.\n2. Bir öğrencinin satırındaki “Mark” bağlantısını açın. Her cevap sorusunun, cevap anahtarının ve ölçütünüzün (Rubric) yanında görünür.\n3. Her yazılı cevaba 0 ile o sorunun puanı arasında bir puan (yarım puan olabilir) ve isterseniz bir yorum yazıp “Save”e tıklayın.\nBir denemedeki bütün sorular puanlanınca deneme “Marked” olur ve kilitlenir. Öğrenci bir bildirim ve sonucuna bağlantı içeren bir e-posta alır; puan e-postada yazmaz, sonucu sitede görür.",
      },
      {
        q: "Öğrencilerimin sonuçlarını nerede görürüm?",
        a: "“AP mocks” sayfasında “Results” butonuna tıklayın (menüde “AP results” olarak da var): denemelerinizde tamamen puanlanmış her girişi öğrenci, deneme, ders, gönderim tarihi ve puanla (puan ve %) en yeniden eskiye görürsünüz. Ders, deneme ve tarihe göre süzebilirsiniz; özet, giriş sayısını ve ortalama, en yüksek ve en düşük puanı, her deneme için de ayrı bir satırı gösterir. “View answers” öğrencinin puanlanmış cevaplarını açar, “Download CSV” aynı listeyi tablo olarak indirir. “AP mocks” sayfasındaki “My AP exams” tablosunda her dersiniz için yayındaki deneme sayısını, öğrenci sayısını, değerlendirilmeyi bekleyen ve değerlendirilen denemeleri ve ortalama puanı görürsünüz. Tek tek denemeler ve cevaplar için “Marking queue”yu kullanın. Ek süre veya sesli okuma gibi sınav düzenlemesi gereken öğrenciler için Netfener yöneticisine yazın; bu ayarı yöneticiler yapar.",
      },
    ],
  },
  {
    key: "teknik",
    title: "Teknik Sorunlar",
    items: [
      {
        q: "Hangi tarayıcıları kullanabilirim?",
        a: "Chrome, Edge, Safari ve Firefox'un güncel sürümlerini öneriyoruz. Konuşma pratiği için mikrofon erişimine izin vermeniz ve Chrome ya da Edge kullanmanız en iyi sonucu verir.",
      },
      {
        q: "Deneme sınavı sırasında internetim koptu, ne olur?",
        a: "Verdiğiniz cevaplar her soruda kaydedilir. Bağlantınız geldiğinde sınava kaldığınız yerden devam edebilirsiniz. Deneme sınavlarında süre gerçek sınavdaki gibi işlemeye devam eder; süre dolduğunda sınav o ana kadarki cevaplarınızla otomatik olarak tamamlanır.",
      },
      {
        q: "Video açılmıyor veya sayfa düzgün yüklenmiyor.",
        a: "Sayfayı yenileyin, tarayıcı önbelleğini temizleyin veya farklı bir tarayıcı deneyin. Reklam engelleyici eklentiler bazı içerikleri engelleyebilir. Sorun devam ederse kullandığınız cihaz ve tarayıcı bilgisiyle birlikte bize yazın.",
      },
      {
        q: "Ödeme yaptım ama erişimim açılmadı.",
        a: "Kart ödemelerinde erişim anında açılır; havale ödemelerinde ödemenin onaylanması gerekir. Siparişlerim sayfasında siparişinizin durumunu kontrol edin; “Ödendi” görünmesine rağmen erişiminiz yoksa sipariş numaranızla bize yazın.",
      },
      {
        q: "Bildirimleri nereden görebilirim?",
        a: "Ödeme onayları, grup dersi ödeme hatırlatmaları ve öğretmen yanıtları gibi tüm bildirimler hesabınızdaki bildirimler bölümünde listelenir.",
      },
    ],
  },
];

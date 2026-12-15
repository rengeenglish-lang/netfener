import { NETFENER_EBOOKS } from "@/lib/netfener-ebooks";

/**
 * Bundles are ordinary BOOK products whose slug is listed here. Buying one entitles the
 * buyer to every e-book in `books`, which is why hasPurchasedEbook reads this map.
 * List and sale prices live on the product row so they can be changed from the admin panel.
 */
export const NETFENER_BUNDLES = [
  {
    slug: "set-paragraf-serisi",
    title: "Paragraf Serisi",
    subtitle: "Paragrafın Işığını Yak 1 + 2",
    description:
      "Okuma bölümünün tamamı: temel paragraf becerilerinden iki metni karşılaştırmaya, varsayım ve argüman değerlendirmeye kadar 20 ünite, 80 özgün metin ve 400 soru.",
    books: ["paragrafin-isigini-yak", "paragrafin-isigini-yak-cilt-2"],
  },
  {
    slug: "set-yds-tam",
    title: "YDS Tam Set",
    subtitle: "Gramer + Kelime + Paragraf",
    description:
      "YDS'nin üç ayağını tek pakette toplar: cümle yapısını gören gramer kitabı, 125 kelime ailesi ve iki ciltlik paragraf serisi.",
    books: [
      "cumlenin-icini-gor",
      "kelimenin-izini-sur",
      "paragrafin-isigini-yak",
      "paragrafin-isigini-yak-cilt-2",
    ],
  },
  {
    slug: "set-yokdil-saglik",
    title: "YÖKDİL Sağlık Seti",
    subtitle: "Alan kitabı + Kelime + Paragraf",
    description:
      "Sağlık bilimleri alanına hazırlananlar için: alanın kendi kitabı, akademik kelime çalışması ve paragraf kararlarını öğreten okuma kitabı.",
    books: ["yokdil-saglik", "kelimenin-izini-sur", "paragrafin-isigini-yak"],
  },
  {
    slug: "set-yokdil-fen",
    title: "YÖKDİL Fen Seti",
    subtitle: "Alan kitabı + Kelime + Paragraf",
    description:
      "Fen bilimleri alanına hazırlananlar için: bilimsel metnin dili, akademik kelime çalışması ve paragrafta karar verme.",
    books: ["yokdil-fen", "kelimenin-izini-sur", "paragrafin-isigini-yak"],
  },
  {
    slug: "set-yokdil-sosyal",
    title: "YÖKDİL Sosyal Seti",
    subtitle: "Alan kitabı + Kelime + Paragraf",
    description:
      "Sosyal bilimler alanına hazırlananlar için: toplumsal metinde iddia ve kanıt, akademik kelime çalışması ve paragraf kararları.",
    books: ["yokdil-sosyal", "kelimenin-izini-sur", "paragrafin-isigini-yak"],
  },
  {
    slug: "set-yds-10-deneme",
    title: "10 Özgün YDS Denemesi",
    subtitle: "YDS Denemeleri Set 1 + Set 2",
    description:
      "YDS formatında 10 tam deneme, 800 özgün soru: iki setin tamamı, her deneme için cevap kâğıdı, cevap anahtarları ve her soru için Türkçe çözüm.",
    books: ["yds-denemeleri-set-1", "yds-denemeleri-set-2"],
  },
  {
    slug: "set-netfener-kutuphanesi",
    title: "Netfener Kütüphanesi",
    subtitle: "8 kitaplık çalışma seti",
    description:
      "Gramer, kelime, phrasal verbs, iki ciltlik paragraf serisi ve üç YÖKDİL alan kitabı bir arada. Toplam 1.204 sayfa.",
    // The books the library was priced with. Later books (the prepositions book, the deneme
    // sets) are sold on their own; adding them here would change an already-priced bundle.
    books: [
      "cumlenin-icini-gor",
      "kelimenin-izini-sur",
      "phrasal-verbs",
      "paragrafin-isigini-yak",
      "paragrafin-isigini-yak-cilt-2",
      "yokdil-saglik",
      "yokdil-fen",
      "yokdil-sosyal",
    ],
  },
] as const;

export type NetfenerBundle = (typeof NETFENER_BUNDLES)[number];

export function findNetfenerBundle(slug: string) {
  return NETFENER_BUNDLES.find((bundle) => bundle.slug === slug);
}

/** Bundle slugs whose purchase unlocks this e-book. */
export function bundlesContainingEbook(slug: string): string[] {
  return NETFENER_BUNDLES.filter((bundle) => (bundle.books as readonly string[]).includes(slug)).map(
    (bundle) => bundle.slug,
  );
}

export function bundleBooks(bundle: NetfenerBundle) {
  return bundle.books
    .map((slug) => NETFENER_EBOOKS.find((book) => book.slug === slug))
    .filter((book): book is (typeof NETFENER_EBOOKS)[number] => Boolean(book));
}

/** English title, subtitle and description for each bundle, for the site in English. */
export const BUNDLE_EN: Record<string, { title: string; subtitle: string; description: string }> = {
  "set-paragraf-serisi": { title: "Reading Series", subtitle: "Paragrafın Işığını Yak 1 + 2", description: "The whole reading section: from core paragraph skills to comparing two texts and evaluating assumptions and arguments, in 20 units, 80 original texts and 400 questions." },
  "set-yds-tam": { title: "Complete YDS Set", subtitle: "Grammar + Vocabulary + Reading", description: "The three pillars of YDS in one pack: the grammar book that shows sentence structure, 125 word families and the two-volume reading series." },
  "set-yokdil-saglik": { title: "YÖKDİL Health Set", subtitle: "Field book + Vocabulary + Reading", description: "For health sciences candidates: the field’s own book, academic vocabulary work and the reading book that teaches decisions in paragraph questions." },
  "set-yokdil-fen": { title: "YÖKDİL Science Set", subtitle: "Field book + Vocabulary + Reading", description: "For natural sciences candidates: the language of scientific texts, academic vocabulary work and deciding in reading questions." },
  "set-yokdil-sosyal": { title: "YÖKDİL Social Set", subtitle: "Field book + Vocabulary + Reading", description: "For social sciences candidates: claims and evidence in social texts, academic vocabulary work and reading decisions." },
  "set-yds-10-deneme": { title: "10 Original YDS Mocks", subtitle: "YDS Mocks Set 1 + Set 2", description: "10 full mocks in the YDS format and 800 original questions: both sets, with an answer sheet for each mock, answer keys and a Turkish solution for every question." },
  "set-netfener-kutuphanesi": { title: "Netfener Library", subtitle: "8-book study set", description: "Grammar, vocabulary, phrasal verbs, the two-volume reading series and three YÖKDİL field books together. 1,204 pages in total." },
};

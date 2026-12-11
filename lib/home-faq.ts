import { HELP_FAQ } from "@/content/help-faq";
import { helpFaq } from "@/content/help-faq.en";

/** Questions shown on the homepage, looked up by their exact text in the Yardım Masası data so the answers stay single-sourced. */
export const HOME_FAQ_QUESTIONS = [
  "Nasıl üye olurum?",
  "Konu anlatımları ücretli mi?",
  "Seviye tespit sınavı ücretli mi?",
  "Hangi ödeme yöntemlerini kullanabilirim?",
  "İade hakkım var mı?",
  "Bir gruba nasıl katılırım?",
  "Sonucum resmî bir sınav puanı mı?",
] as const;

export function homeFaqItems(source = HELP_FAQ, questions: readonly string[] = HOME_FAQ_QUESTIONS) {
  const all = source.flatMap((c) => c.items);
  return questions.flatMap((q) => {
    const hit = all.find((i) => i.q === q);
    return hit ? [hit] : [];
  });
}

/** The homepage questions in the site language: the same questions, from the English help data when the site is in English. */
export function homeFaqItemsFor(locale: "tr" | "en") {
  if (locale !== "en") return homeFaqItems();
  const english = helpFaq("en");
  return HOME_FAQ_QUESTIONS.flatMap((q) => {
    for (const [c, category] of HELP_FAQ.entries()) {
      const i = category.items.findIndex((item) => item.q === q);
      if (i >= 0) return english[c]?.items[i] ? [english[c].items[i]] : [];
    }
    return [];
  });
}

/** FAQPage structured data for exactly the questions rendered on the page. */
export function faqJsonLd(items: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((i) => ({ "@type": "Question", name: i.q, acceptedAnswer: { "@type": "Answer", text: i.a } })),
  };
}

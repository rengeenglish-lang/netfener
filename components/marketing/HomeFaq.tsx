import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { faqJsonLd, homeFaqItemsFor } from "@/lib/home-faq";
import { t, type Locale } from "@/lib/i18n";
import { jsonLdScript } from "@/lib/seo/publishing";
import styles from "./MaterialsHome.module.css";

/** Sık sorulan sorular. Answers come from the Yardım Masası data; the structured data mirrors the visible text exactly. */
export function HomeFaq({ locale = "tr" }: { locale?: Locale }) {
  const items = homeFaqItemsFor(locale);
  if (!items.length) return null;
  return (
    <section className={`${styles.section} ${styles.faq}`} aria-labelledby="home-faq-title">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(faqJsonLd(items)) }} />
      <div className={styles.faqIntro}>
        <p className={styles.eyebrow}>{t(locale, "Sık sorulanlar", "Frequently asked")}</p>
        <h2 id="home-faq-title" className={styles.heading}>{locale === "en" ? <>What people <span className={styles.accent}>ask before starting.</span></> : <>Başlamadan önce <span className={styles.accent}>merak edilenler.</span></>}</h2>
        <p className={styles.copy}>{t(locale, "Üyelik, ödeme ve iade hakkında kısa yanıtlar. Aradığını bulamazsan Yardım Masası’ndan bize yaz.", "Short answers about membership, payment and refunds. If you can’t find what you need, write to us from the Help Desk.")}</p>
        <Link href="/yardim" className="secondary-button mt-6 inline-flex">{t(locale, "Tüm sorular ve canlı destek", "All questions and live support")}</Link>
      </div>
      <div className={styles.faqList}>
        {items.map((item) => (
          <details key={item.q} className={styles.faqItem}>
            <summary>
              <span>{item.q}</span>
              <ChevronDown size={18} aria-hidden="true" className={styles.faqChevron} />
            </summary>
            <p>{item.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

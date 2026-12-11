import { test } from "node:test";
import assert from "node:assert/strict";
import { t, toLocale, intlLocale } from "../lib/i18n";
import { HELP_FAQ } from "../content/help-faq";
import { HELP_FAQ_EN, helpFaq } from "../content/help-faq.en";
import { HOME_FAQ_QUESTIONS, homeFaqItems, homeFaqItemsFor } from "../lib/home-faq";
import { statTiles } from "../lib/home-stats";

test("the site language defaults to Turkish and only accepts tr or en", () => {
  assert.equal(toLocale(undefined), "tr");
  assert.equal(toLocale("de"), "tr");
  assert.equal(toLocale("en"), "en");
  assert.equal(t("en", "Merhaba", "Hello"), "Hello");
  assert.equal(t("tr", "Merhaba", "Hello"), "Merhaba");
  assert.equal(intlLocale("en"), "en-GB");
});

test("the English help FAQ has every section and the same number of questions as the Turkish one", () => {
  for (const category of HELP_FAQ) {
    const en = HELP_FAQ_EN[category.key];
    assert.ok(en, `no English section for ${category.key}`);
    assert.equal(en.items.length, category.items.length, `${category.key}: question count differs`);
    for (const item of en.items) {
      assert.ok(item.q.length > 5 && item.a.length > 20);
      assert.equal(/[ğışĞİŞ]/.test(item.q), false, `Turkish letters in English question: ${item.q}`);
    }
  }
  assert.deepEqual(helpFaq("tr"), HELP_FAQ);
  assert.equal(helpFaq("en")[0].title, "Account and Membership");
});

test("the homepage FAQ shows the same questions in English, in the same order", () => {
  const tr = homeFaqItems();
  const en = homeFaqItemsFor("en");
  assert.equal(tr.length, HOME_FAQ_QUESTIONS.length);
  assert.equal(en.length, tr.length);
  assert.equal(en[0].q, "How do I sign up?");
  assert.deepEqual(homeFaqItemsFor("tr"), tr);
});

test("home stats are labelled and formatted in the site language", () => {
  const stats = { exams: 5, topics: 1287, questions: 12000, words: 0 };
  assert.deepEqual(statTiles(stats).map((s) => s.value), ["5", "1.250+", "12.000+"]);
  const en = statTiles(stats, "en");
  assert.deepEqual(en.map((s) => s.value), ["5", "1,250+", "12,000+"]);
  assert.equal(en[1].label, "lessons");
});

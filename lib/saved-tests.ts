import { CAMBRIDGE_TESTS, LEVELS, cambridgeTestHref, levelMeta } from "@/content/cambridge-tests/registry";
import { IELTS_LIBRARY, IELTS_TESTS, MODULE_META, ieltsTestHref } from "@/content/ielts-tests/registry";
import { SECTION_META, TOEFL_TESTS, testSections, toeflTestHref } from "@/content/toefl-tests/registry";
import { hasDeneme } from "@/lib/online-denemeler/catalog";
import { TRACK_NAME_EN, denemeTitle, isFreeDeneme, splitDenemeNo, startHref } from "@/lib/online-denemeler/tracks";
import { isFreePracticeTest } from "@/lib/practice-test-access";

/**
 * Testlerim: practice tests a student added with "Ekle". A ref names one test in any library:
 *   deneme:<no>  (YDS / YÖKDİL online deneme, global number) · ielts:<id> · toefl:<id> · cambridge:<id>
 *   cambridge:<level>  (a whole Cambridge level set, e.g. cambridge:starters = every Pre A1 Starters test)
 */
export type SavedTestLibrary = "deneme" | "ielts" | "toefl" | "cambridge";

export type SavedTestInfo = {
  ref: string;
  library: SavedTestLibrary;
  /** Shelf label, e.g. "YDS", "IELTS Academic", "A1 Movers". */
  shelf: string;
  title: string;
  /** The test's papers, modules or sections; a deneme has a single entry. */
  parts: { label: string; href: string }[];
  /** True when the test needs a plan (or a free pass) beyond the free previews. */
  premium: boolean;
  /** Set when the ref is a whole Cambridge level set rather than one test. */
  set?: { level: string; count: number };
};

export const savedTestRef = (library: SavedTestLibrary, id: string | number) => `${library}:${id}`;

const REF = /^(deneme|ielts|toefl|cambridge):([a-z0-9-]{1,40})$/;

export function isSavedTestRef(ref: string) {
  return REF.test(ref);
}

/** Everything Testlerim needs to show a saved test, or null if the ref no longer names a released test. */
export function resolveSavedTest(ref: string, locale: "tr" | "en" = "tr"): SavedTestInfo | null {
  const en = locale === "en";
  const m = REF.exec(ref);
  if (!m) return null;
  const [, library, id] = m;
  switch (library) {
    case "deneme": {
      const no = Number(id);
      const split = splitDenemeNo(no);
      if (!split || !hasDeneme(no)) return null;
      return { ref, library, shelf: en ? TRACK_NAME_EN[split.track.slug] ?? split.track.name : split.track.name, title: denemeTitle(no, locale), parts: [{ label: en ? "Start" : "Başla", href: startHref(no) }], premium: !isFreeDeneme(no) };
    }
    case "ielts": {
      const test = IELTS_TESTS.find((t) => t.id === id);
      if (!test) return null;
      const shelf = IELTS_LIBRARY.find((s) => s.track === test.track)?.name ?? "";
      return {
        ref, library, shelf: `IELTS ${shelf}`, title: `IELTS ${shelf} Practice Test ${test.no}`,
        parts: test.modules.map((mod) => ({ label: MODULE_META[mod.id].name, href: ieltsTestHref(test.id, mod.id) })),
        premium: !isFreePracticeTest(test.no),
      };
    }
    case "toefl": {
      const test = TOEFL_TESTS.find((t) => t.id === id);
      if (!test) return null;
      return {
        ref, library, shelf: "TOEFL iBT", title: `TOEFL iBT Practice Test ${test.no}`,
        parts: testSections(test).map((s) => ({ label: SECTION_META[s].name, href: toeflTestHref(test.id, s) })),
        premium: !isFreePracticeTest(test.no),
      };
    }
    case "cambridge": {
      const lv = LEVELS.find((l) => l.id === id);
      if (lv) {
        const count = CAMBRIDGE_TESTS.filter((t) => t.level === lv.id).length;
        return {
          ref, library, shelf: "Cambridge", title: `${lv.name} · ${count} test`,
          parts: [{ label: en ? "See the tests" : "Testleri gör", href: "/cocuk#testlerim" }],
          premium: false, set: { level: lv.id, count },
        };
      }
      const test = CAMBRIDGE_TESTS.find((t) => t.id === id);
      if (!test) return null;
      return {
        ref, library, shelf: levelMeta(test.level).name, title: test.title,
        parts: test.papers.map((p) => ({ label: p.name, href: cambridgeTestHref(test.id, test.papers.length > 1 ? p.id : undefined) })),
        // The Cambridge young learners' and Key/Preliminary practice tests are free for every visitor.
        premium: false,
      };
    }
  }
  return null;
}

export type SavedTestState = "open" | "plan";

/** Whether a saved test opens for this student now: free tests always do; premium ones need a plan or a free pass. */
export const savedTestState = (info: SavedTestInfo, hasPlan: boolean): SavedTestState => (!info.premium || hasPlan ? "open" : "plan");

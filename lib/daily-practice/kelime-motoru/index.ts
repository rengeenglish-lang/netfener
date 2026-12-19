import { setCount, setWords } from "@/lib/vocabulary/content";
import { LEXICON_LEVELS } from "@/lib/vocabulary/levels";
import type { PracticeLevel } from "../content";
import type { ExtendedVocabularyLesson } from "../learning-types";
import { KELIME_MOTORU_SET_TITLES } from "./set-titles";
import { KELIME_MOTORU_IDIOMS } from "./idioms";
import { KELIME_MOTORU_DEFINITIONS } from "@/content/vocabulary/definitions";
import { KELIME_MOTORU_MODULE, type PracticeIdiom } from "./practice";

export { KELIME_MOTORU_MODULE };

/**
 * Every Kelime Motoru word, as İngilizce pratik vocabulary topics: one topic per 20-word set, in the
 * same order and with the same Turkish meanings and examples. Kelime Motoru has no C2 level yet.
 */
export const kelimeMotoruByLevel: Record<PracticeLevel, (ExtendedVocabularyLesson & { idioms?: PracticeIdiom[] })[]> = {
  A1: [], A2: [], B1: [], B2: [], C1: [], C2: [],
};

for (const { code } of LEXICON_LEVELS) {
  kelimeMotoruByLevel[code] = Array.from({ length: setCount(code) }, (_, index) => {
    const n = index + 1;
    const title = KELIME_MOTORU_SET_TITLES[code][index]?.[0] ?? `Set ${n}`;
    const words = setWords(code, n);
    const definitions = KELIME_MOTORU_DEFINITIONS[code][n] ?? [];
    const idioms = (KELIME_MOTORU_IDIOMS[code]?.[n] ?? []).map(([idiom, meaningTr, example, translation, meaning]) => ({ idiom, meaning, example, meaningTr, translation }));
    const canDo = `I can understand and use ${words.length} ${code} words: ${title.toLocaleLowerCase("en")}.`;
    return {
      id: `${code.toLowerCase()}-km-${n}`,
      title: `Set ${n}: ${title}`,
      module: KELIME_MOTORU_MODULE,
      canDo,
      goal: canDo,
      task: "Write five sentences of your own, each using a different word from this set.",
      mode: "interaction",
      // English definitions drive the practice; the Turkish meaning, translation and tip are for Turkish-language cards.
      words: words.map((word, index) => ({ word: word.word, meaning: definitions[index]?.[1] ?? word.tr, meaningTr: word.tr, example: word.exampleEn, pos: word.pos, translation: word.exampleTr, ...(word.tip ? { tip: word.tip } : {}) })),
      ...(idioms.length ? { idioms } : {}),
    };
  });
}

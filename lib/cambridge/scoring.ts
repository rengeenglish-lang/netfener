import type { Task, Paper } from "@/content/cambridge-tests/types";
import { normalise } from "@/content/cambridge-tests/registry";
export type Answers = Record<string, string>;
const LETTERS = "ABCDEFGH";
const key = (p: number, i: number | string) => `${p}:${i}`;
export function order(n: number, seed: string) {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  const idx = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0;
    const j = h % (i + 1);
    [idx[i], idx[j]] = [idx[j], idx[i]];
  }
  return idx;
}

/** Marks every scored item: [correct?, the right answer to show]. */
export function mark(task: Task, p: number, answers: Answers, seed: string): { ok: boolean; right: string; given: string }[] {
  const a = (i: number | string) => answers[key(p, i)] ?? "";
  switch (task.kind) {
    case "listen-lines":
      return task.items.map((it, i) => ({ ok: a(i) === it.answer, right: `${it.name} → ${it.answer}`, given: a(i) ? `${it.name} → ${a(i)}` : "" }));
    case "listen-tick":
      return task.items.map((it, i) => ({ ok: a(i) === String(it.answer), right: `${LETTERS[it.answer]} ${it.pics[it.answer].e}`, given: a(i) ? `${LETTERS[Number(a(i))]} ${it.pics[Number(a(i))]?.e ?? "?"}` : "" }));
    case "listen-colour":
      return task.items.map((it, i) => ({ ok: a(i) === it.answer && a(`c${i}`) === it.colour, right: `${it.answer} – ${it.colour}`, given: a(i) || a(`c${i}`) ? `${a(i) || "?"} – ${a(`c${i}`) || "?"}` : "" }));
    case "picture-yesno":
    case "scene-yesno":
      return task.items.map((it, i) => ({ ok: a(i) === (it.answer ? "yes" : "no"), right: it.answer ? "yes ✔" : "no ✘", given: a(i) }));
    case "spell":
      return task.items.map((it, i) => ({ ok: normalise(a(i)) === it.answer, right: it.answer, given: a(i) }));
    case "word-bank": {
      const rows = task.answers.map((ans, i) => ({ ok: a(i) === ans, right: ans, given: a(i) }));
      if (task.titleQuestion) rows.push({ ok: a("t") === String(task.titleQuestion.answer), right: task.titleQuestion.options[task.titleQuestion.answer], given: a("t") ? (task.titleQuestion.options[Number(a("t"))] ?? a("t")) : "" });
      return rows;
    }
    case "short-answer":
      return task.items.map((it, i) => ({ ok: it.answers.map(normalise).includes(normalise(a(i))), right: it.answers[0], given: a(i) }));
    case "definitions":
      return task.items.map((it, i) => ({ ok: a(i) === it.answer, right: it.answer, given: a(i) }));
    case "dialogue":
    case "mcq":
      return task.items.map((it, i) => ({ ok: a(i) === String(it.answer), right: it.options[it.answer], given: a(i) ? (it.options[Number(a(i))] ?? a(i)) : "" }));
    case "cloze-mc":
      return task.gaps.map((g, i) => ({ ok: a(i) === String(g.answer), right: g.options[g.answer], given: a(i) ? (g.options[Number(a(i))] ?? a(i)) : "" }));
    case "open-cloze":
      return task.answers.map((acc, i) => ({ ok: acc.includes(normalise(a(i))), right: acc.join(" / "), given: a(i) }));
    case "matching":
      return task.items.map((it, i) => ({ ok: a(i) === String(it.answer), right: LETTERS[it.answer], given: a(i) ? (LETTERS[Number(a(i))] ?? a(i)) : "" }));
    case "gapped-text": {
      const pos = (orig: number) => LETTERS[order(task.sentences.length, `${seed}-${p}-sentences`).indexOf(orig)];
      return task.answers.map((ans, i) => ({ ok: a(i) === String(ans), right: `${pos(ans)} – ${task.sentences[ans]}`, given: a(i) ? (pos(Number(a(i))) ?? a(i)) : "" }));
    }
    case "writing":
      return [];
  }
}

export function scorePaper(paper: Paper, answers: Answers, seed: string) {
  const parts = paper.parts.map((part, p) => ({
    title: part.title,
    kind: part.task.kind,
    marks: mark(part.task, p, answers, seed).map((m, i) => {
      const item = "items" in part.task ? part.task.items[i] : undefined;
      const question = item && ("question" in item ? item.question : "text" in item ? item.text : "name" in item ? item.name : "");
      return { ...m, question: question ?? "" };
    }),
    writing: part.task.kind === "writing" ? answers[`${p}:w`] ?? "" : null,
  }));
  return { parts, correct: parts.reduce((n, p) => n + p.marks.filter(m => m.ok).length, 0), total: parts.reduce((n, p) => n + p.marks.length, 0) };
}

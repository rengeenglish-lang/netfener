"use client";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { t } from "@/lib/i18n";

import { useState } from "react";
import { ExamRunner, type RunnerApi } from "@/components/ap/ExamRunner";
import { AP_HOME, type ApSection } from "@/lib/ap";
import type { AnswerInput, RunnerState } from "@/server/services/ap.service";

const GRAPH = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="560" height="280" font-family="sans-serif"><rect width="560" height="280" fill="#fff"/><line x1="50" y1="240" x2="540" y2="240" stroke="#111"/><line x1="50" y1="20" x2="50" y2="240" stroke="#111"/><polyline fill="none" stroke="#2563eb" stroke-width="3" points="50,230 130,190 210,140 290,100 370,80 450,75 530,90"/><text x="270" y="270" font-size="14">Time (hours)</text><text x="58" y="34" font-size="14">Population (thousands)</text></svg>`,
)}`;

const SECTIONS: ApSection[] = [
  { title: "Part A: Multiple choice", directions: "Choose the best answer for each question. Try the answer eliminator, highlighting, the line reader and the calculator.", minutes: 6 },
  { title: "Part B: Free response", directions: "Write your answer in the box. Your answer is not saved or marked in the preview.", minutes: 4 },
];

const QUESTIONS: RunnerState["questions"][] = [
  [
    {
      id: "p1",
      type: "MCQ",
      prompt: "Based on the graph, during which interval did the population grow fastest?",
      choices: ["0 to 1 hours", "1 to 3 hours", "4 to 5 hours", "5 to 6 hours"],
      marks: 1,
      wordLimit: null,
      stimulus: "A biologist grows a population of bacteria in a closed container and records its size every hour. The graph shows the population over six hours. Nutrients in the container are limited.",
      stimulusImage: { id: "preview-graph", alt: "Graph of population against time, rising steeply and then levelling off", width: 560, height: 280, src: GRAPH },
      image: null,
    },
    { id: "p2", type: "MCQ", prompt: "Student ID numbers are stored in binary and go up by 1 for each new student. The last ID given out was `1001 0011`. What is the next ID?", choices: ["`1001 0100`", "`1001 0111`", "`1101 0100`", "`1101 0111`"], marks: 1, wordLimit: null, stimulus: null, stimulusImage: null, image: null },
    { id: "p2b", type: "MCQ", prompt: "What is the value of 3^{2} + 4^{2}?", choices: ["7", "12", "25", "49"], marks: 1, wordLimit: null, stimulus: null, stimulusImage: null, image: null },
  ],
  [{ id: "p3", type: "FRQ", prompt: "Explain why the population in the graph stops growing. Use the idea of limited resources.", choices: [], marks: 3, wordLimit: 80, stimulus: null, stimulusImage: null, image: null }],
];

/**
 * The test preview: a short sample mock that runs entirely in this browser, so students can try
 * every tool (timer, highlights and notes, answer eliminator, line reader, calculator, reference
 * sheet, break, review page) before a real mock. Nothing is sent to the server or marked.
 */
export type PreviewExam = {
  title: string;
  sections: ApSection[];
  questions: RunnerState["questions"][];
  reference: RunnerState["reference"];
  calculator: boolean;
  scratchNotes: boolean;
  breakMinutes: number;
  studentName?: string;
};

const SAMPLE: PreviewExam = {
  title: "Test preview",
  sections: SECTIONS,
  questions: QUESTIONS,
  reference: { text: "Area of a circle: A = πr²\nPythagoras: a² + b² = c²\nGrowth: N = N₀ · eʳᵗ", image: null },
  calculator: true,
  scratchNotes: true,
  breakMinutes: 1,
};

/** The sample preview for students, or (with `exam`) a teacher trying their own mock. */
export function ApPreview({ exam = SAMPLE, doneHref = `${AP_HOME}?preview=done`, label }: { exam?: PreviewExam; doneHref?: string; label?: string }) {
  const locale = useLocale();
  const shown = label ?? t(locale, "Test önizlemesi: araçları deneyin. Burada hiçbir şey kaydedilmez veya değerlendirilmez.", "Test preview: try the tools. Nothing here is saved or marked.");
  // Created once, when the preview opens (the clock starts then).
  const [{ initial, api }] = useState(() => createPreview(exam));
  return <ExamRunner initial={initial} api={api} doneHref={doneHref} banner={<p className="bg-sky-100 px-4 py-1.5 text-center text-xs font-bold text-sky-900">{shown}</p>} />;
}

/** A small in-browser exam: the same state machine as the server, without saving anything. */
function createPreview(exam: PreviewExam) {
    const SECTIONS = exam.sections;
    const QUESTIONS = exam.questions;
    const attemptId = "preview";
    const st = { section: 0, endsAt: Date.now() + SECTIONS[0].minutes * 60_000 as number | null, breakEndsAt: null as number | null, done: false };
    const answers: Record<string, { response: string | null; flagged: boolean }> = {};
    const snapshot = (): RunnerState => ({
      attemptId,
      mockTitle: exam.title,
      studentName: exam.studentName ?? "Test preview",
      subjectName: "Preview",
      status: st.done ? "SUBMITTED" : "IN_PROGRESS",
      sections: SECTIONS,
      sectionIndex: st.section,
      sectionEndsAt: st.endsAt ? new Date(st.endsAt).toISOString() : null,
      breakEndsAt: st.breakEndsAt ? new Date(st.breakEndsAt).toISOString() : null,
      serverNow: new Date().toISOString(),
      calculator: exam.calculator,
      scratchNotes: exam.scratchNotes,
      // The preview shows the read-aloud tool so everyone can try it.
      textToSpeech: true,
      extraTimePercent: 0,
      reference: exam.reference,
      questions: st.endsAt ? QUESTIONS[st.section] : [],
      answers: st.endsAt ? Object.fromEntries(QUESTIONS[st.section].filter((q) => answers[q.id]).map((q) => [q.id, answers[q.id]])) : {},
    });
    const save = (list: AnswerInput[]) => {
      for (const a of list) {
        const prev = answers[a.questionId] ?? { response: null, flagged: false };
        answers[a.questionId] = { response: a.response !== undefined ? a.response ?? null : prev.response, flagged: a.flagged ?? prev.flagged };
      }
    };
    const ok = async () => ({ ok: true as const, state: snapshot() });
    const preview: RunnerApi = {
      save: async (_id, list) => (save(list), { ok: true }),
      finishSection: async (_id, list) => {
        save(list);
        if (st.section >= SECTIONS.length - 1) st.done = true;
        else {
          st.section += 1;
          st.endsAt = null;
          st.breakEndsAt = exam.breakMinutes > 0 ? Date.now() + exam.breakMinutes * 60_000 : null;
        }
        return ok();
      },
      startNextSection: async () => {
        st.endsAt = Date.now() + SECTIONS[st.section].minutes * 60_000;
        st.breakEndsAt = null;
        return ok();
      },
      submit: async (_id, list) => {
        save(list);
        st.done = true;
        return ok();
      },
      refresh: async () => {
        if (!st.endsAt && st.breakEndsAt && Date.now() >= st.breakEndsAt) {
          st.endsAt = st.breakEndsAt + SECTIONS[st.section].minutes * 60_000;
          st.breakEndsAt = null;
        }
        return ok();
      },
      tab: async () => undefined,
      log: async () => undefined,
    };
    return { initial: snapshot(), api: preview };
}

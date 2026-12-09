/**
 * Routes where a student (or a teacher previewing a student's view) takes a timed exam.
 * On these the site chrome, the WhatsApp button and the live chat are hidden, and the exam
 * lockdown (components/exam/ExamLockdown.tsx) is mounted by the runner's page or layout.
 */
const EXAM_SCREEN_PATTERNS: RegExp[] = [
  /^\/ap\/(sinav|try)\/[^/]+\/?$/,
  /^\/dashboard\/sinav\/[^/]+\/?$/,
  /^\/dashboard\/yds-denemeleri\/oturum\/[^/]+\/?$/,
  /^\/dashboard\/ap\/deneme\/[^/]+\/?$/,
  /^\/ielts\/testler\/[^/]+\/[^/]+\/?$/,
  /^\/toefl\/testler\/[^/]+\/[^/]+\/?$/,
];

export function isExamScreenPath(path: string) {
  return EXAM_SCREEN_PATTERNS.some((re) => re.test(path));
}

/**
 * The AP dashboard tour opens by itself on a user's first three visits, then only when they ask.
 * A "visit" is a dashboard load at least VISIT_GAP_MS after the last automatic opening, so a
 * refresh or moving between pages does not use one up. Pure, so it is unit-tested.
 */
export const AP_TOUR_AUTO_VISITS = 3;
export const AP_TOUR_VISIT_GAP_MS = 30 * 60 * 1000;

export function shouldAutoStartTour(state: { apTourAutoCount: number; apTourAutoAt: Date | null }, now = new Date()) {
  if (state.apTourAutoCount >= AP_TOUR_AUTO_VISITS) return false;
  return !state.apTourAutoAt || now.getTime() - state.apTourAutoAt.getTime() >= AP_TOUR_VISIT_GAP_MS;
}

export type TourStep = {
  /** The `data-tour` value of the element to highlight; none, or not on the page, centres the card. */
  target?: string;
  title: string;
  body: string;
};

/** Steps whose element is missing (an empty report, a hidden sidebar on a phone) are skipped; untargeted steps stay. */
export function visibleSteps(steps: TourStep[], present: (target: string) => boolean) {
  return steps.filter((s) => !s.target || present(s.target));
}

export const STUDENT_TOUR: TourStep[] = [
  { title: "Welcome to your AP dashboard", body: "This short tour shows where everything is: your subjects, your mocks, your results and the tools to practise with. It takes about a minute." },
  { target: "ap-subjects", title: "Your AP exams", body: "These are the AP subjects on your account. Every published mock for a subject appears here automatically. Use Add AP exams to add another subject, or × to remove one." },
  { target: "ap-practice", title: "Get ready first", body: "Test your device checks your screen, sound and connection. Try the test preview is a short sample mock with every exam tool. Nothing you do in the preview is saved." },
  { target: "ap-mocks", title: "Your mocks", body: "Each card is a timed mock for one of your subjects. Click Open mock to read its sections and rules, then press Start when you can do it in one sitting." },
  { target: "ap-report", title: "Your report", body: "Once your teacher has marked a mock, your average, best score and trend for each subject show here." },
  { target: "ap-results", title: "Your results", body: "Every mock you have started or submitted is listed here. Continue an unfinished one, or click View to see your marks and answers once it is marked." },
  { target: "ap-links", title: "Materials and notifications", body: "Study materials for your subjects are under Materials. Notifications tells you when a new mock is ready and when your result is out; we email you too." },
  { target: "ap-tour", title: "Watch this again any time", body: "That’s the tour. Click Take the tour whenever you want to see it again." },
];

export const TEACHER_TOUR: TourStep[] = [
  { title: "Welcome to your AP teacher panel", body: "This tour shows how to build mocks, bring in your students, mark their work and read the results. It takes about a minute." },
  { target: "t-new", title: "Create a mock", body: "New mock opens the mock builder. Fill in the form, or drop a CSV file to create the whole mock, with every section and question, in one go." },
  { target: "t-students", title: "Add your students", body: "Add students creates accounts for your whole class from a pasted list or a CSV. Each student must verify their email before they can start, because that is where new mocks and results are sent." },
  { target: "t-marking", title: "Mark and see results", body: "The Marking queue lists submitted attempts with written answers to mark. Results shows every student’s final score, with filters and a CSV download." },
  { target: "t-exams", title: "Your AP exams", body: "One row per subject you teach: published mocks, students, attempts waiting to be marked, marked attempts and the average score. Add AP exams adds another subject." },
  { target: "t-mocks", title: "Your mocks", body: "Every mock you have written, with its status, questions and attempts. Open one to add questions, try it in the exam tool, send it for approval and mark its multiple-choice answers." },
  { target: "t-guide", title: "Step-by-step help", body: "The Teacher guide in the Help centre explains every step in detail." },
  { target: "ap-tour", title: "Watch this again any time", body: "That’s the tour. Click Take the tour whenever you want to see it again." },
];

import "server-only";
import { db } from "@/server/db";
import { t, type Locale } from "@/lib/i18n";

/** How far back a report looks. "all" means since the account was opened. */
export const REPORT_PERIODS = ["7", "30", "90", "365", "all"] as const;
export type ReportPeriod = (typeof REPORT_PERIODS)[number];

export function parseReportPeriod(value: string | undefined): ReportPeriod {
  return (REPORT_PERIODS as readonly string[]).includes(value ?? "") ? (value as ReportPeriod) : "30";
}

export const ACTIVITY_AREAS = ["account", "study", "exams", "practice", "courses", "live", "purchases", "achievements", "messages"] as const;
export type ActivityArea = (typeof ACTIVITY_AREAS)[number];

export type ActivityEvent = { at: Date; area: ActivityArea; title: string; detail?: string };

export type ActivityReport = {
  from: Date | null;
  to: Date;
  joinedAt: Date;
  lastActiveAt: Date | null;
  activeDays: number;
  pageViews: number;
  /** Area → headline figures, already worded for the page and the spreadsheet. */
  summary: { area: ActivityArea; count: number; facts: string[] }[];
  events: ActivityEvent[];
  /** True when a source had more rows than the report reads, so older rows in the period are left out. */
  truncated: boolean;
};

/** Rows read per source. Enough for a year of a busy student; the flag below says when it is not. */
const LIMIT = 400;
const DAY_MS = 86_400_000;
const TIMEZONE = "Europe/Istanbul";

const dayKey = (date: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: TIMEZONE, year: "numeric", month: "2-digit", day: "2-digit" }).format(date);
const percent = (part: number, whole: number) => (whole ? Math.round((part / whole) * 100) : 0);
const average = (values: number[]) => (values.length ? Math.round((values.reduce((sum, value) => sum + value, 0) / values.length) * 10) / 10 : null);
const money = (value: unknown) => Number(value ?? 0);

/** Everything one student did in the period, from every part of Netfener, as headline figures and one timeline. */
export async function getStudentActivityReport(userId: string, period: ReportPeriod, locale: Locale, now = new Date()): Promise<ActivityReport | null> {
  const L = (tr: string, en: string) => t(locale, tr, en);
  const user = await db.user.findUnique({ where: { id: userId }, select: { createdAt: true } });
  if (!user) return null;

  const from = period === "all" ? null : new Date(now.getTime() - Number(period) * DAY_MS);
  const range = { ...(from ? { gte: from } : {}), lte: now };
  const fromDay = from ? dayKey(from) : "0000-00-00";
  let truncated = false;
  const cap = <T>(rows: T[]) => {
    if (rows.length >= LIMIT) truncated = true;
    return rows;
  };
  const take = LIMIT;

  const [
    sessions, visits, diagnostics, roadmap, topicLessons, topicTime, tasks,
    denemes, cambridge, apAttempts, placements, lexicon,
    practiceDays, writing, speaking, vocabReviewed, mistakesMastered,
    lessons, submissions, completions, groupLessons, cohorts, clubVisits,
    orders, certificates, badges, messages,
    lexiconWords, practiceItems, topicNotes, explanationViews, checkIns, goals,
  ] = await Promise.all([
    db.authSession.findMany({ where: { userId, createdAt: range }, orderBy: { createdAt: "desc" }, take, select: { createdAt: true, deviceName: true } }),
    db.userVisit.findMany({ where: { userId, lastSeen: range }, orderBy: { day: "desc" }, take, select: { day: true, pageViews: true, lastSeen: true } }),
    db.diagnosticAttempt.findMany({
      where: { userId, OR: [{ completedAt: range }, { startedAt: range }] }, orderBy: { startedAt: "desc" }, take,
      select: { id: true, kind: true, status: true, startedAt: true, completedAt: true, mockSetNumber: true, examType: { select: { name: true } }, responses: { select: { isCorrect: true } } },
    }),
    db.studyRoadmapItem.findMany({ where: { userId, completedAt: range }, orderBy: { completedAt: "desc" }, take, select: { completedAt: true, topic: { select: { name: true } } } }),
    db.topicLessonProgress.findMany({ where: { userId, completedAt: range }, orderBy: { completedAt: "desc" }, take, select: { completedAt: true, topicLesson: { select: { title: true } } } }),
    db.topicStudyTime.findMany({ where: { userId, lastPingAt: range }, orderBy: { lastPingAt: "desc" }, take, select: { lastPingAt: true, seconds: true, topic: { select: { name: true } } } }),
    db.studyTask.findMany({ where: { userId, date: range }, orderBy: { date: "desc" }, take, select: { date: true, title: true, status: true, completedAt: true, minutes: true, selfMinutes: true, skipReason: true } }),
    db.onlineDenemeAttempt.findMany({ where: { userId, startedAt: range }, orderBy: { startedAt: "desc" }, take, select: { denemeNo: true, status: true, startedAt: true, completedAt: true, correct: true, wrong: true, blank: true, score: true, timedOut: true } }),
    db.cambridgeResult.findMany({ where: { userId, createdAt: range }, orderBy: { createdAt: "desc" }, take, select: { createdAt: true, level: true, paperId: true, testId: true, correct: true, total: true, grade: true, scaleScore: true } }),
    db.apAttempt.findMany({ where: { userId, startedAt: range }, orderBy: { startedAt: "desc" }, take, select: { startedAt: true, submittedAt: true, status: true, score: true, maxScore: true, tabSwitches: true, mock: { select: { title: true, subject: { select: { name: true } } } } } }),
    db.englishPlacement.findMany({ where: { userId, createdAt: range }, orderBy: { createdAt: "desc" }, take, select: { createdAt: true, cefr: true, correct: true, total: true } }),
    db.lexiconSetTest.findMany({ where: { userId, createdAt: range }, orderBy: { createdAt: "desc" }, take, select: { createdAt: true, level: true, setNumber: true, score: true, total: true } }),
    db.practiceDay.findMany({ where: { userId, day: { gte: fromDay } }, orderBy: { day: "desc" }, take, select: { day: true, xp: true } }),
    db.writingFeedback.findMany({ where: { userId, createdAt: range }, orderBy: { createdAt: "desc" }, take, select: { createdAt: true, kind: true, status: true } }),
    db.ieltsSpeakingSubmission.findMany({ where: { userId, submittedAt: range }, orderBy: { submittedAt: "desc" }, take, select: { submittedAt: true, testId: true, status: true, overall: true } }),
    db.vocabCard.count({ where: { userId, lastReviewedAt: range } }),
    db.mistakeEntry.count({ where: { userId, masteredAt: range } }),
    db.lessonProgress.findMany({ where: { enrollment: { userId }, completedAt: range }, orderBy: { completedAt: "desc" }, take, select: { completedAt: true, recordedLesson: { select: { title: true } }, enrollment: { select: { course: { select: { product: { select: { title: true } } } } } } } }),
    db.practiceSubmission.findMany({ where: { enrollment: { userId }, submittedAt: range }, orderBy: { submittedAt: "desc" }, take, select: { submittedAt: true, title: true, status: true, score: true } }),
    db.activityCompletion.findMany({ where: { enrollment: { userId }, completedAt: range, revokedAt: null }, orderBy: { completedAt: "desc" }, take, select: { completedAt: true, creditedMinutes: true, activity: { select: { title: true } } } }),
    db.groupLessonEnrollment.findMany({ where: { studentId: userId, enrolledAt: range }, orderBy: { enrolledAt: "desc" }, take, select: { enrolledAt: true, status: true, slot: { select: { title: true, startsAt: true } } } }),
    db.cohortEnrollment.findMany({ where: { studentId: userId, requestedAt: range }, orderBy: { requestedAt: "desc" }, take, select: { requestedAt: true, status: true, cohort: { select: { title: true } } } }),
    db.speakingClubVisit.findMany({ where: { userId, createdAt: range }, orderBy: { createdAt: "desc" }, take, select: { createdAt: true } }),
    db.order.findMany({ where: { userId, createdAt: range }, orderBy: { createdAt: "desc" }, take, select: { createdAt: true, status: true, total: true, items: { select: { titleSnapshot: true, quantity: true } } } }),
    db.certificate.findMany({ where: { userId, issuedAt: range }, orderBy: { issuedAt: "desc" }, take, select: { issuedAt: true, title: true } }),
    db.userBadge.findMany({ where: { userId, earnedAt: range }, orderBy: { earnedAt: "desc" }, take, select: { earnedAt: true, badgeKey: true } }),
    db.teacherMessage.findMany({ where: { studentId: userId, createdAt: range }, orderBy: { createdAt: "desc" }, take, select: { createdAt: true, body: true, repliedAt: true, sentById: true } }),
    // Kelime Motoru: each word the student marked, saw or noted, by its last change.
    db.lexiconWordState.findMany({ where: { userId, updatedAt: range }, orderBy: { updatedAt: "desc" }, take: LIMIT * 5, select: { updatedAt: true, level: true, status: true, note: true } }),
    // Practice studio: one row per lesson, game, reading or speaking item the student worked on.
    db.practiceProgress.findMany({ where: { userId, updatedAt: range }, orderBy: { updatedAt: "desc" }, take, select: { key: true, updatedAt: true } }),
    db.topicNote.findMany({ where: { userId, updatedAt: range }, orderBy: { updatedAt: "desc" }, take, select: { updatedAt: true, topic: { select: { name: true } } } }),
    db.mistakeExplanationView.findMany({ where: { userId, createdAt: range }, orderBy: { createdAt: "desc" }, take, select: { createdAt: true } }),
    db.coachingCheckIn.findMany({ where: { userId, createdAt: range }, orderBy: { createdAt: "desc" }, take, select: { createdAt: true, manageable: true } }),
    db.studyGoal.findMany({ where: { userId, OR: [{ reachedAt: range }, { failedAt: range }] }, orderBy: { periodEnd: "desc" }, take, select: { period: true, reachedAt: true, failedAt: true } }),
  ]);
  [sessions, visits, diagnostics, roadmap, topicLessons, topicTime, tasks, denemes, cambridge, apAttempts, placements, lexicon, practiceDays, writing, speaking, lessons, submissions, completions, groupLessons, cohorts, clubVisits, orders, certificates, badges, messages, practiceItems, topicNotes, explanationViews, checkIns, goals].forEach((rows) => cap(rows as unknown[]));
  if (lexiconWords.length >= LIMIT * 5) truncated = true;

  const events: ActivityEvent[] = [];
  const push = (at: Date | null | undefined, area: ActivityArea, title: string, detail?: string) => {
    if (at) events.push({ at, area, title, detail });
  };
  const kindLabel: Record<string, string> = {
    FULL_DIAGNOSTIC: L("Seviye tespit", "Diagnostic"), MASTERY_CHECK: L("Konu kontrolü", "Mastery check"),
    PRACTICE: L("Konu pratiği", "Topic practice"), MOCK_EXAM: L("Deneme sınavı", "Mock exam"),
  };

  // Account
  if (!from || user.createdAt >= from) push(user.createdAt, "account", L("Hesap açtı", "Created an account"));
  for (const session of sessions) push(session.createdAt, "account", L("Giriş yaptı", "Signed in"), session.deviceName);
  const pageViews = visits.reduce((sum, visit) => sum + visit.pageViews, 0);

  // Study: diagnostics, roadmap, topic lessons, study plan
  const diagnosticScores: number[] = [];
  for (const attempt of diagnostics) {
    const answered = attempt.responses.length;
    const correct = attempt.responses.filter((response) => response.isCorrect === true).length;
    const name = `${kindLabel[attempt.kind] ?? attempt.kind}${attempt.mockSetNumber ? ` ${attempt.mockSetNumber}` : ""} · ${attempt.examType.name}`;
    if (attempt.status === "COMPLETED" && attempt.completedAt) {
      diagnosticScores.push(percent(correct, answered));
      push(attempt.completedAt, attempt.kind === "MOCK_EXAM" ? "exams" : "study", L(`${name} tamamlandı`, `Completed ${name}`), `${correct}/${answered} · %${percent(correct, answered)}`);
    } else {
      push(attempt.startedAt, attempt.kind === "MOCK_EXAM" ? "exams" : "study", L(`${name} başladı`, `Started ${name}`), attempt.status === "ABANDONED" ? L("Yarım bıraktı", "Abandoned") : L(`${answered} soru yanıtladı`, `${answered} questions answered`));
    }
  }
  for (const item of roadmap) push(item.completedAt, "study", L("Yol haritası konusunu bitirdi", "Finished a roadmap topic"), item.topic.name);
  for (const lesson of topicLessons) push(lesson.completedAt, "study", L("Konu anlatımını bitirdi", "Finished a topic lesson"), lesson.topicLesson.title);
  const studySeconds = topicTime.reduce((sum, row) => sum + row.seconds, 0);
  for (const row of topicTime) push(row.lastPingAt, "study", L("Konu çalıştı", "Studied a topic"), `${row.topic.name} · ${L("toplam", "total")} ${Math.round(row.seconds / 60)} ${L("dk", "min")}`);
  const tasksDone = tasks.filter((task) => task.status === "DONE");
  const tasksSkipped = tasks.filter((task) => task.status === "SKIPPED");
  const tasksDue = tasks.filter((task) => task.date <= now);
  for (const task of tasksDone) push(task.completedAt ?? task.date, "study", L("Çalışma planı görevini tamamladı", "Completed a study-plan task"), task.title);
  for (const note of topicNotes) push(note.updatedAt, "study", L("Konu notu yazdı", "Wrote a topic note"), note.topic.name);
  for (const checkIn of checkIns) push(checkIn.createdAt, "study", L("Haftalık koçluk değerlendirmesi doldurdu", "Filled in the weekly coaching check-in"), checkIn.manageable);
  for (const goal of goals) push(goal.reachedAt ?? goal.failedAt, "study", goal.reachedAt ? L("Çalışma hedefine ulaştı", "Reached a study goal") : L("Çalışma hedefine ulaşamadı", "Missed a study goal"), goal.period);
  for (const task of tasksSkipped) push(task.date, "study", L("Çalışma planı görevini atladı", "Skipped a study-plan task"), `${task.title}${task.skipReason ? ` · ${task.skipReason}` : ""}`);

  // Exams
  const denemeScores = denemes.filter((attempt) => attempt.score !== null).map((attempt) => money(attempt.score));
  for (const attempt of denemes) {
    const finished = attempt.status === "COMPLETED";
    push(finished ? attempt.completedAt : attempt.startedAt, "exams", finished ? L(`Online deneme ${attempt.denemeNo} tamamlandı`, `Completed online mock ${attempt.denemeNo}`) : L(`Online deneme ${attempt.denemeNo} başladı`, `Started online mock ${attempt.denemeNo}`),
      finished ? `${L("Puan", "Score")} ${money(attempt.score)} · ${attempt.correct ?? 0}D ${attempt.wrong ?? 0}Y ${attempt.blank ?? 0}B${attempt.timedOut ? ` · ${L("süre doldu", "timed out")}` : ""}` : undefined);
  }
  for (const result of cambridge) push(result.createdAt, "exams", L(`Cambridge ${result.level} testi`, `Cambridge ${result.level} test`), `${result.testId} · ${result.paperId} · ${result.correct}/${result.total}${result.scaleScore ? ` · ${result.scaleScore}` : ""}${result.grade ? ` · ${result.grade}` : ""}`);
  for (const attempt of apAttempts) {
    const title = `AP ${attempt.mock.subject.name} · ${attempt.mock.title}`;
    push(attempt.submittedAt ?? attempt.startedAt, "exams", attempt.submittedAt ? L(`${title} teslim edildi`, `Submitted ${title}`) : L(`${title} başladı`, `Started ${title}`),
      [attempt.score !== null ? `${attempt.score}/${attempt.maxScore}` : attempt.status === "SUBMITTED" ? L("Notlandırma bekliyor", "Awaiting marking") : null, attempt.tabSwitches ? L(`${attempt.tabSwitches} sekme değişimi`, `${attempt.tabSwitches} tab switches`) : null].filter(Boolean).join(" · ") || undefined);
  }
  for (const placement of placements) push(placement.createdAt, "exams", L("İngilizce seviye testi", "English placement test"), `${placement.cefr} · ${placement.correct}/${placement.total}`);
  for (const test of lexicon) push(test.createdAt, "exams", L(`Kelime seti testi (${test.level} · set ${test.setNumber})`, `Word-set test (${test.level} · set ${test.setNumber})`), `${test.score}/${test.total}`);

  // Practice
  const practiceXp = practiceDays.reduce((sum, day) => sum + day.xp, 0);
  for (const day of practiceDays) push(new Date(`${day.day}T12:00:00+03:00`), "practice", L("İngilizce pratik yaptı", "Did English practice"), `${day.xp} XP`);
  // Practice studio items, one timeline row per item and day.
  const practiceSeen = new Set<string>();
  for (const item of practiceItems) {
    const label = practiceItemLabel(item.key, locale);
    const id = `${dayKey(item.updatedAt)}|${label}`;
    if (practiceSeen.has(id)) continue;
    practiceSeen.add(id);
    push(item.updatedAt, "practice", L("Pratik stüdyosunda çalıştı", "Worked in the practice studio"), label);
  }
  // Kelime Motoru words, grouped per day and level.
  const wordDays = new Map<string, { at: Date; level: string; words: number; known: number; learning: number; notes: number }>();
  for (const word of lexiconWords) {
    const id = `${dayKey(word.updatedAt)}|${word.level}`;
    const row = wordDays.get(id) ?? { at: word.updatedAt, level: word.level, words: 0, known: 0, learning: 0, notes: 0 };
    row.words += 1;
    if (word.status === "KNOWN") row.known += 1;
    if (word.status === "LEARNING") row.learning += 1;
    if (word.note) row.notes += 1;
    wordDays.set(id, row);
  }
  for (const row of wordDays.values()) push(row.at, "practice", L(`Kelime Motoru: ${row.words} kelime çalıştı (${row.level})`, `Kelime Motoru: studied ${row.words} words (${row.level})`), L(`${row.known} biliyorum, ${row.learning} öğreniyorum${row.notes ? `, ${row.notes} not` : ""}`, `${row.known} known, ${row.learning} learning${row.notes ? `, ${row.notes} notes` : ""}`));
  const wordsKnown = lexiconWords.filter((word) => word.status === "KNOWN").length;
  const wordsLearning = lexiconWords.filter((word) => word.status === "LEARNING").length;
  for (const view of explanationViews) push(view.createdAt, "practice", L("Hata açıklamasını açtı", "Opened a mistake explanation"));
  for (const feedback of writing) push(feedback.createdAt, "practice", L("Yazma geri bildirimi istedi", "Requested writing feedback"), `${feedback.kind} · ${feedback.status}`);
  for (const submission of speaking) push(submission.submittedAt, "practice", L("IELTS konuşma kaydı gönderdi", "Sent an IELTS speaking recording"), `${submission.testId}${submission.overall !== null ? ` · ${L("Bant", "Band")} ${submission.overall}` : ` · ${submission.status}`}`);

  // Courses
  for (const lesson of lessons) push(lesson.completedAt, "courses", L("Ders videosunu bitirdi", "Finished a recorded lesson"), `${lesson.enrollment.course.product.title} · ${lesson.recordedLesson.title}`);
  for (const submission of submissions) push(submission.submittedAt, "courses", L("Ödev gönderdi", "Submitted an assignment"), `${submission.title}${submission.score !== null ? ` · ${money(submission.score)}` : ` · ${submission.status === "PENDING" ? L("değerlendirme bekliyor", "awaiting review") : L("değerlendirildi", "reviewed")}`}`);
  const creditedMinutes = completions.reduce((sum, completion) => sum + completion.creditedMinutes, 0);
  for (const completion of completions) push(completion.completedAt, "courses", L("Müfredat etkinliği onaylandı", "Curriculum activity verified"), `${completion.activity.title} · ${completion.creditedMinutes} ${L("dk", "min")}`);

  // Live lessons
  for (const booking of groupLessons) push(booking.enrolledAt, "live", L("Grup dersine kaydoldu", "Booked a group lesson"), `${booking.slot.title} · ${booking.slot.startsAt.toLocaleString(locale === "tr" ? "tr-TR" : "en-GB", { timeZone: TIMEZONE, dateStyle: "short", timeStyle: "short" })} · ${booking.status}`);
  for (const enrollment of cohorts) push(enrollment.requestedAt, "live", L("Programa başvurdu", "Applied to a programme"), `${enrollment.cohort.title} · ${enrollment.status}`);
  for (const visit of clubVisits) push(visit.createdAt, "live", L("Konuşma kulübüne katıldı", "Joined the speaking club"));

  // Purchases
  const paidOrders = orders.filter((order) => order.status === "PAID");
  const spent = paidOrders.reduce((sum, order) => sum + money(order.total), 0);
  for (const order of orders) push(order.createdAt, "purchases", L(`Sipariş (${order.status})`, `Order (${order.status})`), `${order.items.map((item) => `${item.titleSnapshot}${item.quantity > 1 ? ` × ${item.quantity}` : ""}`).join(", ")} · ${money(order.total).toLocaleString("tr-TR")} TL`);

  // Achievements and messages
  for (const certificate of certificates) push(certificate.issuedAt, "achievements", L("Sertifika aldı", "Earned a certificate"), certificate.title);
  for (const badge of badges) push(badge.earnedAt, "achievements", L("Rozet kazandı", "Earned a badge"), badge.badgeKey);
  for (const message of messages) {
    const text = `${message.body.slice(0, 120)}${message.body.length > 120 ? "…" : ""}`;
    if (message.sentById) {
      push(message.createdAt, "messages", L("Netfener'den mesaj aldı", "Received a message from Netfener"), `${text}${message.repliedAt ? ` · ${L("öğrenci yanıtladı", "student replied")}` : ""}`);
      if (message.repliedAt) push(message.repliedAt, "messages", L("Netfener mesajını yanıtladı", "Replied to a Netfener message"));
    } else push(message.createdAt, "messages", L("Öğretmene mesaj yazdı", "Messaged a teacher"), `${text}${message.repliedAt ? ` · ${L("yanıtlandı", "answered")}` : ` · ${L("yanıt bekliyor", "awaiting reply")}`}`);
  }

  events.sort((a, b) => b.at.getTime() - a.at.getTime());

  const activeDays = new Set([...events.filter((event) => event.area !== "purchases").map((event) => dayKey(event.at)), ...visits.map((visit) => dayKey(visit.day))]).size;
  const lastActiveAt = [events[0]?.at, ...visits.map((visit) => visit.lastSeen)].filter((date): date is Date => Boolean(date)).sort((a, b) => b.getTime() - a.getTime())[0] ?? null;
  const count = (area: ActivityArea) => events.filter((event) => event.area === area).length;
  const completedDiagnostics = diagnostics.filter((attempt) => attempt.status === "COMPLETED" && attempt.kind !== "MOCK_EXAM").length;
  const completedMocks = diagnostics.filter((attempt) => attempt.status === "COMPLETED" && attempt.kind === "MOCK_EXAM").length + denemes.filter((attempt) => attempt.status === "COMPLETED").length;

  const summary: ActivityReport["summary"] = [
    { area: "account", count: count("account"), facts: [L(`${sessions.length} giriş`, `${sessions.length} sign-ins`), L(`${visits.length} ziyaret günü`, `${visits.length} visit days`), L(`${pageViews} sayfa görüntüleme`, `${pageViews} page views`)] },
    { area: "study", count: count("study"), facts: [
      L(`${completedDiagnostics} test tamamlandı`, `${completedDiagnostics} tests completed`),
      average(diagnosticScores) === null ? L("Ortalama doğruluk —", "Average accuracy —") : L(`Ortalama doğruluk %${average(diagnosticScores)}`, `Average accuracy ${average(diagnosticScores)}%`),
      L(`${topicLessons.length} konu anlatımı, ${roadmap.length} yol haritası konusu`, `${topicLessons.length} topic lessons, ${roadmap.length} roadmap topics`),
      L(`Konu çalışma süresi ${Math.round(studySeconds / 60)} dk`, `Topic study time ${Math.round(studySeconds / 60)} min`),
      L(`Plan görevleri: ${tasksDone.length}/${tasksDue.length} tamamlandı, ${tasksSkipped.length} atlandı`, `Plan tasks: ${tasksDone.length}/${tasksDue.length} done, ${tasksSkipped.length} skipped`),
    ] },
    { area: "exams", count: count("exams"), facts: [
      L(`${completedMocks} deneme tamamlandı`, `${completedMocks} mocks completed`),
      L(`Online deneme ortalaması ${average(denemeScores) ?? "—"}`, `Online mock average ${average(denemeScores) ?? "—"}`),
      L(`${cambridge.length} Cambridge, ${apAttempts.length} AP, ${placements.length} seviye, ${lexicon.length} kelime testi`, `${cambridge.length} Cambridge, ${apAttempts.length} AP, ${placements.length} placement, ${lexicon.length} word tests`),
    ] },
    { area: "practice", count: count("practice"), facts: [
      L(`${practiceDays.length} gün İngilizce pratik, ${practiceXp} XP`, `${practiceDays.length} days of English practice, ${practiceXp} XP`),
      L(`${writing.length} yazma, ${speaking.length} konuşma gönderimi`, `${writing.length} writing, ${speaking.length} speaking submissions`),
      L(`${vocabReviewed} kelime kartı tekrar edildi, ${mistakesMastered} hata öğrenildi`, `${vocabReviewed} vocab cards reviewed, ${mistakesMastered} mistakes mastered`),
      L(`Kelime Motoru: ${lexiconWords.length} kelime çalışıldı (${wordsKnown} biliyorum, ${wordsLearning} öğreniyorum), ${lexicon.length} set testi`, `Kelime Motoru: ${lexiconWords.length} words studied (${wordsKnown} known, ${wordsLearning} learning), ${lexicon.length} set tests`),
      L(`Pratik stüdyosu: ${practiceItems.length} öğe, ${explanationViews.length} hata açıklaması`, `Practice studio: ${practiceItems.length} items, ${explanationViews.length} mistake explanations`),
    ] },
    { area: "courses", count: count("courses"), facts: [
      L(`${lessons.length} ders videosu bitirildi`, `${lessons.length} recorded lessons finished`),
      L(`${submissions.length} ödev gönderildi`, `${submissions.length} assignments submitted`),
      L(`${completions.length} etkinlik onaylandı (${creditedMinutes} dk)`, `${completions.length} activities verified (${creditedMinutes} min)`),
    ] },
    { area: "live", count: count("live"), facts: [L(`${groupLessons.length} grup dersi kaydı`, `${groupLessons.length} group-lesson bookings`), L(`${cohorts.length} program başvurusu`, `${cohorts.length} programme applications`), L(`${clubVisits.length} konuşma kulübü günü`, `${clubVisits.length} speaking-club days`)] },
    { area: "purchases", count: count("purchases"), facts: [L(`${orders.length} sipariş, ${paidOrders.length} ödendi`, `${orders.length} orders, ${paidOrders.length} paid`), L(`Toplam ${spent.toLocaleString("tr-TR")} TL`, `Total ${spent.toLocaleString("tr-TR")} TL`)] },
    { area: "achievements", count: count("achievements"), facts: [L(`${certificates.length} sertifika, ${badges.length} rozet`, `${certificates.length} certificates, ${badges.length} badges`)] },
    { area: "messages", count: count("messages"), facts: [L(`${messages.length} mesaj, ${messages.filter((message) => !message.sentById && !message.repliedAt).length} yanıt bekliyor`, `${messages.length} messages, ${messages.filter((message) => !message.sentById && !message.repliedAt).length} awaiting reply`)] },
  ];

  return { from, to: now, joinedAt: user.createdAt, lastActiveAt, activeDays, pageViews, summary, events, truncated };
}

/** "grammar:B1:present-perfect" → "Grammar · B1 · present perfect"; "2026-12-18:A2" → "Daily practice · A2". */
export function practiceItemLabel(key: string, locale: Locale) {
  const [kind = "", ...rest] = key.split(":");
  const KINDS: Record<string, [string, string]> = {
    grammar: ["Dilbilgisi", "Grammar"], reading: ["Okuma", "Reading"], listening: ["Dinleme", "Listening"], writing: ["Yazma", "Writing"],
    speaking: ["Konuşma", "Speaking"], "speaking-notes": ["Konuşma notları", "Speaking notes"], vocab: ["Kelime", "Vocabulary"], words: ["Kelime oyunları", "Word games"],
    story: ["Hikâye", "Story"], lesson: ["Ders", "Lesson"], "cefr-reflection": ["CEFR değerlendirmesi", "CEFR reflection"], transfer: ["Aktarım görevi", "Transfer task"],
    ielts: ["IELTS", "IELTS"], toefl: ["TOEFL", "TOEFL"],
  };
  const name = /^\d{4}-\d{2}-\d{2}$/.test(kind) ? t(locale, "Günlük pratik", "Daily practice") : KINDS[kind] ? t(locale, ...KINDS[kind]) : kind.replace(/[-_]/g, " ");
  return [name, ...rest.map((part) => part.replace(/[-_]/g, " "))].filter(Boolean).join(" · ");
}

export function activityAreaLabel(area: ActivityArea, locale: Locale) {
  const labels: Record<ActivityArea, [string, string]> = {
    account: ["Hesap ve giriş", "Account and sign-ins"], study: ["Çalışma", "Study"], exams: ["Sınav ve denemeler", "Exams and mocks"],
    practice: ["Pratik", "Practice"], courses: ["Kurslar", "Courses"], live: ["Canlı dersler", "Live lessons"],
    purchases: ["Satın alma", "Purchases"], achievements: ["Başarılar", "Achievements"], messages: ["Mesajlar", "Messages"],
  };
  return t(locale, ...labels[area]);
}

export function reportPeriodLabel(period: ReportPeriod, locale: Locale) {
  if (period === "all") return t(locale, "Tüm zamanlar", "All time");
  return t(locale, `Son ${period} gün`, `Last ${period} days`);
}
